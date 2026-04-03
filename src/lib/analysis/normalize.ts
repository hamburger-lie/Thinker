import type {
  AnalyzeRequest,
  LooseRecord,
  NormalizedAnalyzeInput,
  NormalizedCrawlSignal,
  NormalizedProductRecord,
} from "./types.ts";

const PRODUCT_FIELD_ALIASES = {
  companyName: ["companyName", "company_name", "company", "企业", "企业名称"],
  productName: ["productName", "product_name", "product", "主推产品", "主营产品", "产品名称"],
  productLine: ["productLine", "product_line", "productLineName", "产品线", "品类"],
  sellingPointsText: ["sellingPointsText", "selling_points", "核心卖点", "卖点", "推广点", "主推卖点"],
  productDescription: ["productDescription", "product_description", "description", "产品描述", "介绍", "详情"],
  sourceType: ["sourceType", "source_type"],
  sourceUrl: ["sourceUrl", "source_url", "链接", "url"],
} as const;

const CRAWL_FIELD_ALIASES = {
  keyword: ["keyword", "关键词", "term"],
  searchGrowth: ["searchGrowth", "search_growth", "搜索增长"],
  mentionCount: ["mentionCount", "mention_count", "提及次数"],
  contentGrowth: ["contentGrowth", "content_growth", "内容增长"],
  competitionCount: ["competitionCount", "competition_count", "竞品数量"],
  platformCount: ["platformCount", "platform_count", "平台数量"],
  capturedAt: ["capturedAt", "captured_at", "采集时间"],
} as const;

function readString(record: LooseRecord, aliases: readonly string[]): string {
  for (const alias of aliases) {
    const value = record[alias];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
}

function readNumber(record: LooseRecord, aliases: readonly string[]): number {
  for (const alias of aliases) {
    const value = record[alias];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim()) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return 0;
}

export function normalizeProducts(
  products: LooseRecord[] | undefined,
  industry: string,
  description: string,
): NormalizedProductRecord[] {
  const normalizedProducts = (products ?? [])
    .map((record) => {
      const companyName = readString(record, PRODUCT_FIELD_ALIASES.companyName);
      const productName = readString(record, PRODUCT_FIELD_ALIASES.productName);
      const productLine = readString(record, PRODUCT_FIELD_ALIASES.productLine);
      const sellingPointsText = readString(record, PRODUCT_FIELD_ALIASES.sellingPointsText);
      const productDescription = readString(record, PRODUCT_FIELD_ALIASES.productDescription);

      return {
        companyName,
        productName,
        productLine,
        sellingPointsText,
        productDescription,
        sourceType: readString(record, PRODUCT_FIELD_ALIASES.sourceType) || "manual",
        sourceUrl: readString(record, PRODUCT_FIELD_ALIASES.sourceUrl),
      };
    })
    .filter((product) =>
      Boolean(
        product.companyName ||
          product.productName ||
          product.sellingPointsText ||
          product.productDescription,
      ),
    );

  if (normalizedProducts.length > 0) {
    return normalizedProducts;
  }

  if (!industry && !description) {
    return [];
  }

  const fallbackText = [description, industry].filter(Boolean).join(" ");

  return [
    {
      companyName: "手动输入样本",
      productName: industry ? `${industry}机会样本` : "机会样本",
      productLine: "",
      sellingPointsText: fallbackText,
      productDescription: fallbackText,
      sourceType: "manual",
      sourceUrl: "",
    },
  ];
}

export function normalizeCrawlSignals(
  crawlSignals: LooseRecord[] | undefined,
): NormalizedCrawlSignal[] {
  return (crawlSignals ?? [])
    .map((record) => ({
      keyword: readString(record, CRAWL_FIELD_ALIASES.keyword),
      searchGrowth: readNumber(record, CRAWL_FIELD_ALIASES.searchGrowth),
      mentionCount: readNumber(record, CRAWL_FIELD_ALIASES.mentionCount),
      contentGrowth: readNumber(record, CRAWL_FIELD_ALIASES.contentGrowth),
      competitionCount: readNumber(record, CRAWL_FIELD_ALIASES.competitionCount),
      platformCount: readNumber(record, CRAWL_FIELD_ALIASES.platformCount),
      capturedAt: readString(record, CRAWL_FIELD_ALIASES.capturedAt),
    }))
    .filter((signal) => Boolean(signal.keyword));
}

export function normalizeAnalyzeRequest(input: AnalyzeRequest): NormalizedAnalyzeInput {
  const industry = typeof input.industry === "string" ? input.industry.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";

  return {
    industry,
    description,
    products: normalizeProducts(input.products, industry, description),
    crawlSignals: normalizeCrawlSignals(input.crawlSignals),
  };
}
