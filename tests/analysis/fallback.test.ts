import test from "node:test";
import assert from "node:assert/strict";

import { analyzeMarket } from "../../src/lib/analysis/analyzeMarket.ts";
import { petGroomingSlickerProducts } from "./fixtures.ts";

const fallbackInput = {
  industry: "pet grooming slicker brush",
  description: "fallback check",
  products: petGroomingSlickerProducts,
};

async function runFallbackWithoutKey() {
  const hadKey = Object.prototype.hasOwnProperty.call(process.env, "GEMINI_API_KEY");
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    return await analyzeMarket(fallbackInput);
  } finally {
    if (hadKey) process.env.GEMINI_API_KEY = previous ?? "";
    else delete process.env.GEMINI_API_KEY;
  }
}

async function runFallbackWithMalformedJson() {
  const hadKey = Object.prototype.hasOwnProperty.call(process.env, "GEMINI_API_KEY");
  const previousKey = process.env.GEMINI_API_KEY;
  const previousFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = "test-key";
  let fetchCalled = false;
  globalThis.fetch = async (...args) => {
    fetchCalled = true;
    void args;
    return new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: "{not valid json" }] } }],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    const result = await analyzeMarket(fallbackInput);

    return { result, fetchCalled };
  } finally {
    if (hadKey) process.env.GEMINI_API_KEY = previousKey ?? "";
    else delete process.env.GEMINI_API_KEY;
    globalThis.fetch = previousFetch;
  }
}

test("analyzeMarket falls back deterministically without GEMINI_API_KEY", async () => {
  const result = await runFallbackWithoutKey();

  assert.ok(result.report.report.bossSummary.length > 0);
  assert.ok(Array.isArray(result.report.report.anomalyReview));
});

test("analyzeMarket uses the same deterministic fallback for malformed AI JSON", async () => {
  const noKeyResult = await runFallbackWithoutKey();
  const { result, fetchCalled } = await runFallbackWithMalformedJson();

  assert.ok(fetchCalled);

  const fallbackFields = [
    "bossSummary",
    "topOpportunities",
    "topRisks",
    "recommendedDirections",
    "anomalyReview",
  ] as const;

  for (const field of fallbackFields) {
    assert.deepEqual(result.report.report[field], noKeyResult.report.report[field]);
  }

  assert.ok(result.report.report.bossSummary.length > 0);
  assert.ok(result.report.report.anomalyReview.length > 0);
});
