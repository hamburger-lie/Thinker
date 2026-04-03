import test from "node:test";
import assert from "node:assert/strict";

import { calculateTrendReport } from "../../src/lib/analysis/ruleEngine.ts";
import {
  highHeatHighFrictionInput,
  highNoveltyLowCompetitionInput,
  lowSignalSparseInput,
} from "./fixtures.ts";

test("high novelty low competition fixture stays directionally strong", () => {
  const report = calculateTrendReport(highNoveltyLowCompetitionInput);
  assert.ok(report.scores.sparkScore > 60);
  assert.ok(report.scores.frictionScore < 55);
  assert.ok(report.scores.momentumScore > 60);
});

test("high heat high friction fixture shows both demand and crowding", () => {
  const report = calculateTrendReport(highHeatHighFrictionInput);
  assert.ok(report.scores.fuelScore > 55);
  assert.ok(report.scores.frictionScore >= 70);
  assert.ok(report.report.topRisks.some((item) => item.includes("同质")));
});

test("low signal sparse fixture stays low-confidence", () => {
  const report = calculateTrendReport(lowSignalSparseInput);
  assert.ok(report.scores.confidenceScore < 50);
  assert.ok(report.warnings.includes("data_insufficient"));
});
