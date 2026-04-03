import test from "node:test";
import assert from "node:assert/strict";

import { calculateTrendReport } from "../../src/lib/analysis/ruleEngine.ts";
import type { NormalizedAnalyzeInput } from "../../src/lib/analysis/types.ts";
import { petGroomingSlickerProducts } from "./fixtures.ts";

function buildInput(overrides: Partial<NormalizedAnalyzeInput> = {}): NormalizedAnalyzeInput {
  return {
    industry: "宠物护理",
    description: "测试样本",
    products: [
      {
        companyName: "妙尾工厂",
        productName: "智能冷疗梳",
        productLine: "护理",
        sellingPointsText: "AI检测 冷疗 静音 便携",
        productDescription: "AI检测皮肤状态并冷疗舒缓",
        sourceType: "manual",
        sourceUrl: "",
      },
      {
        companyName: "毛球实验室",
        productName: "感温按摩梳",
        productLine: "护理",
        sellingPointsText: "智能感温 柔和护理 低噪",
        productDescription: "强调智能护理体验",
        sourceType: "manual",
        sourceUrl: "",
      },
    ],
    crawlSignals: [
      {
        keyword: "智能冷疗",
        searchGrowth: 38,
        mentionCount: 24,
        contentGrowth: 32,
        competitionCount: 6,
        platformCount: 4,
        capturedAt: "",
      },
    ],
    ...overrides,
  };
}

test("calculateTrendReport gives stronger momentum to novel products with moderate competition", () => {
  const report = calculateTrendReport(buildInput());

  assert.ok(report.scores.sparkScore > 60);
  assert.ok(report.scores.fuelScore > 50);
  assert.ok(report.scores.frictionScore < 55);
  assert.ok(report.scores.momentumScore > 60);
  assert.equal(report.report.marketStage, "growth");
});

test("calculateTrendReport raises friction when selling points are highly repetitive", () => {
  const report = calculateTrendReport(
    buildInput({
      products: [
        {
          companyName: "A厂",
          productName: "智能按摩仪A",
          productLine: "",
          sellingPointsText: "爆款 同款 热卖 低价",
          productDescription: "爆款 同款 热卖 低价",
          sourceType: "manual",
          sourceUrl: "",
        },
        {
          companyName: "B厂",
          productName: "智能按摩仪B",
          productLine: "",
          sellingPointsText: "爆款 同款 热卖 低价",
          productDescription: "爆款 同款 热卖 低价",
          sourceType: "manual",
          sourceUrl: "",
        },
      ],
      crawlSignals: [
        {
          keyword: "爆款同款",
          searchGrowth: 5,
          mentionCount: 3,
          contentGrowth: 4,
          competitionCount: 25,
          platformCount: 6,
          capturedAt: "",
        },
      ],
    }),
  );

  assert.ok(report.scores.frictionScore >= 70);
  assert.ok(report.report.topRisks.some((item) => item.includes("同质")));
});

test("calculateTrendReport lowers confidence and emits warnings for sparse data", () => {
  const report = calculateTrendReport({
    industry: "测试行业",
    description: "",
    products: [],
    crawlSignals: [],
  });

  assert.ok(report.scores.confidenceScore < 50);
  assert.ok(report.warnings.includes("data_insufficient"));
  assert.ok(report.missingSignalFlags.length > 0);
});

test("calculateTrendReport does not infer AI novelty from unrelated substrings like hair", () => {
  const report = calculateTrendReport({
    industry: "pet grooming slicker brush",
    description: "real scraped sample",
    products: petGroomingSlickerProducts,
    crawlSignals: [],
  });

  assert.ok(report.signals.emergingFeatures.every((item) => item.name !== "ai"));
  assert.ok(report.report.topOpportunities.every((item) => !item.includes("ai")));
});

test("calculateTrendReport raises friction for repeated grooming motifs across real scraped products", () => {
  const report = calculateTrendReport({
    industry: "pet grooming slicker brush",
    description: "real scraped sample",
    products: petGroomingSlickerProducts,
    crawlSignals: [],
  });

  assert.ok(report.scores.frictionScore >= 40);
  assert.ok(report.report.topRisks.some((item) => item.includes("同质")));
});
