import test from "node:test";
import assert from "node:assert/strict";

import { analyzeMarket } from "../../src/lib/analysis/analyzeMarket.ts";
import { petGroomingSlickerProducts } from "./fixtures.ts";

function assertHasKeys(object: object, expectedKeys: string[]) {
  for (const key of expectedKeys) {
    assert.ok(key in object, `expected key ${key} to be present`);
  }
}

function assertAnalyzeResponseContract(result: Awaited<ReturnType<typeof analyzeMarket>>) {
  assert.equal(result.mode, "dataset");

  assertHasKeys(result, ["mode", "report", "charts", "debug"]);
  assertHasKeys(result.report, [
    "inputSummary",
    "signals",
    "scores",
    "report",
    "warnings",
    "missingSignalFlags",
  ]);
  assertHasKeys(result.report.inputSummary, [
    "industry",
    "productCount",
    "companyCount",
    "crawlSignalCount",
    "dataCoverage",
    "sources",
  ]);
  assertHasKeys(result.report.signals, [
    "emergingFeatures",
    "heatTerms",
    "competitionClusters",
    "replacementTrend",
  ]);
  assertHasKeys(result.report.report, [
    "marketStage",
    "topOpportunities",
    "topRisks",
    "recommendedDirections",
    "bossSummary",
    "anomalyReview",
  ]);
  assertHasKeys(result.report.scores, [
    "sparkScore",
    "fuelScore",
    "frictionScore",
    "momentumScore",
    "confidenceScore",
    "scoreBreakdown",
  ]);
  assertHasKeys(result.charts, ["wordCloudData", "scatterData", "areaChartData"]);
  assertHasKeys(result.debug, ["warnings", "missingSignalFlags", "scoreBreakdown"]);

  assert.equal(typeof result.report.inputSummary.industry, "string");
  assert.equal(typeof result.report.inputSummary.productCount, "number");
  assert.ok(Array.isArray(result.report.inputSummary.sources));
  assert.ok(Array.isArray(result.report.signals.emergingFeatures));
  assert.ok(Array.isArray(result.report.signals.heatTerms));
  assert.ok(Array.isArray(result.report.signals.competitionClusters));
  assert.ok(Array.isArray(result.report.signals.replacementTrend));
  assert.equal(typeof result.report.report.marketStage, "string");
  assert.equal(typeof result.report.report.bossSummary, "string");
  assert.ok(Array.isArray(result.report.report.topRisks));
  assert.ok(Array.isArray(result.report.report.recommendedDirections));
  assert.ok(Array.isArray(result.report.report.anomalyReview));
  assert.ok(Array.isArray(result.report.scores.scoreBreakdown));
  assert.ok(Array.isArray(result.charts.wordCloudData));
  assert.ok(Array.isArray(result.charts.scatterData));
  assert.ok(Array.isArray(result.charts.areaChartData));
  assert.ok(Array.isArray(result.debug.warnings));
  assert.ok(Array.isArray(result.debug.missingSignalFlags));
  assert.ok(Array.isArray(result.debug.scoreBreakdown));
}

test("analyzeMarket always returns the full engine contract", async () => {
  const result = await analyzeMarket({
    industry: "pet grooming slicker brush",
    description: "contract check",
    products: petGroomingSlickerProducts,
  });

  assertAnalyzeResponseContract(result);
  assert.equal(typeof result.report.scores.sparkScore, "number");
  assert.equal(typeof result.report.scores.fuelScore, "number");
  assert.equal(typeof result.report.scores.frictionScore, "number");
  assert.equal(typeof result.report.scores.momentumScore, "number");
  assert.equal(typeof result.report.scores.confidenceScore, "number");
});

test("analyzeMarket emits warnings and missing flags for weak manual-only input", async () => {
  const result = await analyzeMarket({
    industry: "home storage",
    description: "folding storage cabinet with slim gap use",
  });

  assert.equal(result.mode, "manual");
  assert.ok(result.debug.warnings.includes("data_insufficient"));
  assert.ok(result.debug.missingSignalFlags.includes("missing_crawl_signals"));
});
