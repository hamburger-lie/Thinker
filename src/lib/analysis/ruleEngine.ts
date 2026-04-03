import type {
  NormalizedAnalyzeInput,
  NormalizedCrawlSignal,
  NormalizedProductRecord,
  RuleEngineResult,
  ScoreBreakdownItem,
} from "./types.ts";

const NOVELTY_KEYWORDS = [
  "ai",
  "智能",
  "冷疗",
  "感温",
  "检测",
  "升级",
  "静音",
  "便携",
  "自动",
  "定制",
];

const COMPETITION_KEYWORDS = [
  "爆款",
  "同款",
  "低价",
  "热卖",
  "平替",
  "引流",
  "价格战",
];

const TOKEN_STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "all",
  "coat",
  "coats",
  "dogs",
  "cats",
  "pets",
  "pet",
  "tool",
  "types",
  "type",
  "feature",
  "features",
  "series",
  "professional",
]);

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s,.;:，。；：、/|()]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasKeyword(text: string, keyword: string): boolean {
  const lower = text.toLowerCase();

  if (/^[a-z0-9-]+$/i.test(keyword)) {
    const boundaryPattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}([^a-z0-9]|$)`, "i");
    return boundaryPattern.test(lower);
  }

  return lower.includes(keyword);
}

function countKeywordHits(text: string, keywords: string[]): number {
  return keywords.reduce((count, keyword) => count + (hasKeyword(text, keyword) ? 1 : 0), 0);
}

function normalizeToken(token: string): string {
  if (token.length <= 1) {
    return "";
  }

  const stripped = token.replace(/^[-_]+|[-_]+$/g, "");
  if (!stripped) {
    return "";
  }

  if (/^[a-z-]+$/i.test(stripped)) {
    const singular = stripped.endsWith("s") && stripped.length > 4 ? stripped.slice(0, -1) : stripped;
    return TOKEN_STOPWORDS.has(singular) || singular.length < 4 ? "" : singular;
  }

  return stripped.length >= 2 ? stripped : "";
}

function calculateSharedMotifPressure(products: NormalizedProductRecord[]): number {
  if (products.length <= 1) {
    return 0;
  }

  const tokenFrequency = new Map<string, number>();
  const tokensPerProduct = products.map((product) => {
    const tokens = new Set(
      tokenize(`${product.sellingPointsText} ${product.productDescription}`)
        .map(normalizeToken)
        .filter(Boolean),
    );

    for (const token of tokens) {
      tokenFrequency.set(token, (tokenFrequency.get(token) ?? 0) + 1);
    }

    return tokens;
  });

  const repeatedTokens = new Set(
    [...tokenFrequency.entries()]
      .filter(([, count]) => count >= 2)
      .map(([token]) => token),
  );

  if (repeatedTokens.size === 0) {
    return 0;
  }

  const overlapRatio =
    tokensPerProduct.reduce((total, tokens) => {
      if (tokens.size === 0) {
        return total;
      }

      const repeatedCount = [...tokens].filter((token) => repeatedTokens.has(token)).length;
      return total + repeatedCount / tokens.size;
    }, 0) / tokensPerProduct.length;

  return clamp(round(overlapRatio * 100));
}

function buildProductCorpus(products: NormalizedProductRecord[]): string {
  return products
    .map((product) => [product.productName, product.sellingPointsText, product.productDescription].join(" "))
    .join(" ");
}

function calculateSpark(products: NormalizedProductRecord[]): { score: number; breakdown: ScoreBreakdownItem[] } {
  const corpus = buildProductCorpus(products);
  const noveltyHits = countKeywordHits(corpus, NOVELTY_KEYWORDS);
  const uniqueTerms = new Set(
    products.flatMap((product) => tokenize(`${product.sellingPointsText} ${product.productDescription}`)),
  ).size;
  const differentiatedProducts = products.filter((product) => countKeywordHits(product.sellingPointsText, NOVELTY_KEYWORDS) > 0).length;

  const score = clamp(25 + noveltyHits * 7 + uniqueTerms * 0.4 + differentiatedProducts * 8);

  return {
    score: round(score),
    breakdown: [
      {
        label: "novelty_keywords",
        score: round(clamp(noveltyHits * 10)),
        detail: `识别到 ${noveltyHits} 个新奇/升级关键词`,
      },
      {
        label: "feature_diversity",
        score: round(clamp(uniqueTerms * 1.2)),
        detail: `累计 ${uniqueTerms} 个差异化词项`,
      },
    ],
  };
}

function calculateFuel(
  products: NormalizedProductRecord[],
  crawlSignals: NormalizedCrawlSignal[],
): { score: number; breakdown: ScoreBreakdownItem[] } {
  const crawlComposite = crawlSignals.reduce((total, signal) => {
    return (
      total +
      signal.searchGrowth * 0.9 +
      signal.mentionCount * 1.4 +
      signal.contentGrowth * 0.8 +
      signal.platformCount * 6
    );
  }, 0);
  const textProxy = products.reduce((total, product) => total + countKeywordHits(product.sellingPointsText, NOVELTY_KEYWORDS) * 4, 0);
  const score = clamp(20 + crawlComposite * 0.45 + textProxy);

  return {
    score: round(score),
    breakdown: [
      {
        label: "crawl_heat",
        score: round(clamp(crawlComposite * 0.5)),
        detail: `外部热度综合值 ${round(crawlComposite)}`,
      },
      {
        label: "text_heat_proxy",
        score: round(clamp(textProxy)),
        detail: `文本热词代理值 ${round(textProxy)}`,
      },
    ],
  };
}

function calculateFriction(
  products: NormalizedProductRecord[],
  crawlSignals: NormalizedCrawlSignal[],
): { score: number; breakdown: ScoreBreakdownItem[] } {
  const sellingPointTexts = products.map((product) => product.sellingPointsText.trim()).filter(Boolean);
  const uniqueSellingPoints = new Set(sellingPointTexts);
  const repetitionRatio =
    sellingPointTexts.length === 0 ? 1 : 1 - uniqueSellingPoints.size / Math.max(sellingPointTexts.length, 1);
  const competitionSignal = crawlSignals.reduce(
    (total, signal) => total + signal.competitionCount * 2 + signal.platformCount * 1.5,
    0,
  );
  const keywordPressure = countKeywordHits(buildProductCorpus(products), COMPETITION_KEYWORDS);
  const motifPressure = calculateSharedMotifPressure(products);
  const score = clamp(
    18 + repetitionRatio * 55 + motifPressure * 1.1 + competitionSignal * 0.8 + keywordPressure * 9,
  );

  return {
    score: round(score),
    breakdown: [
      {
        label: "homogeneity_pressure",
        score: round(clamp(repetitionRatio * 100)),
        detail: `卖点重复率 ${round(repetitionRatio * 100)}%`,
      },
      {
        label: "shared_motifs",
        score: round(motifPressure),
        detail: `跨商品重复卖点强度 ${round(motifPressure)}`,
      },
      {
        label: "competition_density",
        score: round(clamp(competitionSignal)),
        detail: `外部竞争密度 ${round(competitionSignal)}`,
      },
    ],
  };
}

function calculateConfidence(
  input: NormalizedAnalyzeInput,
  warnings: string[],
  missingSignalFlags: string[],
): number {
  const productCoverage = Math.min(input.products.length / 3, 1);
  const crawlCoverage = Math.min(input.crawlSignals.length / 2, 1);
  const descriptionCoverage =
    input.products.length === 0
      ? 0
      : input.products.filter((product) => product.productDescription || product.sellingPointsText).length /
        input.products.length;
  const coverage = productCoverage * 40 + crawlCoverage * 35 + descriptionCoverage * 25;
  const warningPenalty = warnings.length * 8 + missingSignalFlags.length * 4;
  return round(clamp(coverage - warningPenalty));
}

function deriveSignals(products: NormalizedProductRecord[], crawlSignals: NormalizedCrawlSignal[]) {
  const emergingFeatures = NOVELTY_KEYWORDS.map((keyword) => ({
    name: keyword.toUpperCase() === keyword ? keyword : keyword,
    value: countKeywordHits(buildProductCorpus(products), [keyword]) * 12,
  })).filter((item) => item.value > 0);

  const heatTerms = crawlSignals
    .map((signal) => ({
      name: signal.keyword,
      value: round(signal.searchGrowth + signal.mentionCount + signal.contentGrowth),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const competitionClusters = COMPETITION_KEYWORDS.map((keyword) => ({
    name: keyword,
    value: countKeywordHits(buildProductCorpus(products), [keyword]) * 15,
  })).filter((item) => item.value > 0);

  const replacementTrend = [
    { label: "传统方案", value: clamp(70 - emergingFeatures.length * 6) },
    { label: "升级方案", value: clamp(30 + emergingFeatures.length * 6) },
  ];

  return {
    emergingFeatures: emergingFeatures.slice(0, 8),
    heatTerms,
    competitionClusters: competitionClusters.slice(0, 6),
    replacementTrend,
  };
}

function deriveMarketStage(momentumScore: number, frictionScore: number): string {
  if (momentumScore >= 65 && frictionScore < 60) {
    return "growth";
  }
  if (momentumScore >= 45) {
    return "contested";
  }
  return "early";
}

export function calculateTrendReport(input: NormalizedAnalyzeInput): RuleEngineResult {
  const warnings: string[] = [];
  const missingSignalFlags: string[] = [];

  if (input.products.length < 2) {
    warnings.push("data_insufficient");
    missingSignalFlags.push("limited_product_samples");
  }

  if (input.crawlSignals.length === 0) {
    warnings.push("data_insufficient");
    missingSignalFlags.push("missing_crawl_signals");
  }

  const spark = calculateSpark(input.products);
  const fuel = calculateFuel(input.products, input.crawlSignals);
  const friction = calculateFriction(input.products, input.crawlSignals);
  const momentumScore = round(
    clamp(spark.score * 0.42 + fuel.score * 0.46 - friction.score * 0.18 + 18),
  );
  const confidenceScore = calculateConfidence(input, warnings, missingSignalFlags);
  const signals = deriveSignals(input.products, input.crawlSignals);
  const scoreBreakdown = [...spark.breakdown, ...fuel.breakdown, ...friction.breakdown];
  const marketStage = deriveMarketStage(momentumScore, friction.score);

  const topOpportunities: string[] = [];
  const topRisks: string[] = [];
  const recommendedDirections: string[] = [];
  const anomalyReview: string[] = [];

  if (signals.emergingFeatures.length > 0) {
    topOpportunities.push(`重点关注 ${signals.emergingFeatures[0].name} 相关升级卖点`);
  }
  if (fuel.score >= 60) {
    topOpportunities.push("外部热度信号正在积累，可优先验证样品和投放素材");
  }
  if (friction.score >= 40) {
    topRisks.push("同质卖点集中，容易快速卷入价格战");
  }
  if (warnings.includes("data_insufficient")) {
    topRisks.push("当前样本偏少，结论需要更多产品和爬虫数据验证");
  }
  if (friction.score > fuel.score) {
    anomalyReview.push("竞争阻力高于热度增量，建议先找差异化切口再扩量。");
  }
  if (fuel.score >= 55 && friction.score < 55) {
    recommendedDirections.push("可以先围绕高热词做小批量试产和渠道测试");
  } else {
    recommendedDirections.push("先补充外部热度和竞品数据，再决定是否扩大投入");
  }
  recommendedDirections.push("把主推卖点按新奇度和重复度分层，优先保留差异化表达");

  const uniqueCompanies = new Set(input.products.map((product) => product.companyName).filter(Boolean));
  const dataCoverage = round(
    clamp(
      ((Math.min(input.products.length, 5) / 5) * 50 +
        (Math.min(input.crawlSignals.length, 4) / 4) * 30 +
        (confidenceScore / 100) * 20),
      0,
      100,
    ) / 100,
  );

  return {
    inputSummary: {
      industry: input.industry,
      productCount: input.products.length,
      companyCount: uniqueCompanies.size,
      crawlSignalCount: input.crawlSignals.length,
      dataCoverage,
      sources: input.crawlSignals.length > 0 ? ["manual", "crawler"] : ["manual"],
    },
    signals,
    scores: {
      sparkScore: spark.score,
      fuelScore: fuel.score,
      frictionScore: friction.score,
      momentumScore,
      confidenceScore,
      scoreBreakdown,
    },
    report: {
      marketStage,
      topOpportunities,
      topRisks,
      recommendedDirections,
      bossSummary:
        momentumScore >= 65
          ? "这个方向已经出现明显增量信号，可以先做差异化样品验证和小规模市场测试。"
          : "这个方向目前更适合继续补数据和找差异化，不建议直接重投入。",
      anomalyReview,
    },
    warnings: [...new Set(warnings)],
    missingSignalFlags,
  };
}
