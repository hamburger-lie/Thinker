# Pre-Skill Packaging Tests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the final test layers needed before packaging the market trend engine as a reusable skill.

**Architecture:** Protect the system at two boundaries: the machine-facing engine contract and the business-facing regression meaning. Add a thin runner contract only after the engine, fallback, and fixture tests are stable. This workspace is not currently a Git repository, so verification steps replace commit steps.

**Tech Stack:** TypeScript, Node test runner, `tsx`, Express, Vite

---

### File Map

**Create:**

- `tests/analysis/analyzeMarket.contract.test.ts`
- `tests/analysis/business-fixtures.test.ts`
- `tests/analysis/fallback.test.ts`
- `tests/runner/runTrendAnalysis.test.ts`
- `scripts/run-trend-analysis.ts`

**Modify:**

- `tests/analysis/fixtures.ts`
- `src/lib/analysis/aiEnricher.ts`
- `package.json`
- `README.md`

### Task 1: Add engine contract coverage

**Files:**

- Create: `tests/analysis/analyzeMarket.contract.test.ts`
- Test: `tests/analysis/analyzeMarket.test.ts`

- [ ] **Step 1: Write the failing contract test**

Create `tests/analysis/analyzeMarket.contract.test.ts` with:

```ts
import test from "node:test";
import assert from "node:assert/strict";

import { analyzeMarket } from "../../src/lib/analysis/analyzeMarket.ts";
import { petGroomingSlickerProducts } from "./fixtures.ts";

test("analyzeMarket always returns the full engine contract", async () => {
  const result = await analyzeMarket({
    industry: "pet grooming slicker brush",
    description: "contract check",
    products: petGroomingSlickerProducts,
  });

  assert.equal(result.mode, "dataset");
  assert.ok(result.report.inputSummary);
  assert.ok(result.report.signals);
  assert.ok(result.report.scores);
  assert.ok(result.report.report);
  assert.ok(result.charts.wordCloudData);
  assert.ok(result.charts.scatterData);
  assert.ok(result.charts.areaChartData);
  assert.ok(Array.isArray(result.debug.warnings));
  assert.ok(Array.isArray(result.debug.missingSignalFlags));
  assert.ok(Array.isArray(result.debug.scoreBreakdown));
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
```

- [ ] **Step 2: Run the contract test to verify failure**

Run: `npm test -- tests/analysis/analyzeMarket.contract.test.ts`

Expected: FAIL because `tests/analysis/analyzeMarket.contract.test.ts` does not exist yet.

- [ ] **Step 3: Save the test file without changing production code**

Use the exact code from Step 1 and do not modify `src/` in this task unless the test reveals a real contract mismatch.

- [ ] **Step 4: Run the contract test to verify pass**

Run: `npm test -- tests/analysis/analyzeMarket.contract.test.ts`

Expected: PASS

- [ ] **Step 5: Re-run the existing analysis suite**

Run: `npm test -- tests/analysis/analyzeMarket.test.ts tests/analysis/analyzeMarket.contract.test.ts`

Expected: PASS for both files

### Task 2: Add business regression fixtures

**Files:**

- Modify: `tests/analysis/fixtures.ts`
- Create: `tests/analysis/business-fixtures.test.ts`

- [ ] **Step 1: Extend fixture coverage**

Append these fixtures to `tests/analysis/fixtures.ts`:

```ts
import type { NormalizedAnalyzeInput } from "../../src/lib/analysis/types.ts";

export const highNoveltyLowCompetitionInput: NormalizedAnalyzeInput = {
  industry: "home therapy device",
  description: "fixture",
  products: [
    {
      companyName: "A",
      productName: "AI cold-therapy wrap",
      productLine: "therapy",
      sellingPointsText: "AI检测 冷疗 静音 便携 定制",
      productDescription: "智能冷疗和个性化反馈",
      sourceType: "fixture",
      sourceUrl: "",
    },
    {
      companyName: "B",
      productName: "Smart recovery patch",
      productLine: "therapy",
      sellingPointsText: "智能 感温 自动 恢复 便携",
      productDescription: "面向家庭恢复的新型设备",
      sourceType: "fixture",
      sourceUrl: "",
    },
  ],
  crawlSignals: [
    {
      keyword: "AI cold therapy",
      searchGrowth: 42,
      mentionCount: 28,
      contentGrowth: 36,
      competitionCount: 3,
      platformCount: 4,
      capturedAt: "",
    },
  ],
};

export const highHeatHighFrictionInput: NormalizedAnalyzeInput = {
  industry: "portable beauty device",
  description: "fixture",
  products: [
    {
      companyName: "A",
      productName: "Portable beauty wand A",
      productLine: "beauty",
      sellingPointsText: "爆款 热卖 低价 同款 提拉紧致",
      productDescription: "热门便携美容棒",
      sourceType: "fixture",
      sourceUrl: "",
    },
    {
      companyName: "B",
      productName: "Portable beauty wand B",
      productLine: "beauty",
      sellingPointsText: "爆款 热卖 低价 同款 提拉紧致",
      productDescription: "热门便携美容棒",
      sourceType: "fixture",
      sourceUrl: "",
    },
  ],
  crawlSignals: [
    {
      keyword: "portable beauty wand",
      searchGrowth: 50,
      mentionCount: 40,
      contentGrowth: 32,
      competitionCount: 25,
      platformCount: 6,
      capturedAt: "",
    },
  ],
};

export const lowSignalSparseInput: NormalizedAnalyzeInput = {
  industry: "misc niche category",
  description: "",
  products: [],
  crawlSignals: [],
};
```

- [ ] **Step 2: Write the failing business regression tests**

Create `tests/analysis/business-fixtures.test.ts` with:

```ts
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
```

- [ ] **Step 3: Run the fixture tests to verify failure**

Run: `npm test -- tests/analysis/business-fixtures.test.ts`

Expected: FAIL because the file does not exist yet.

- [ ] **Step 4: Save the fixture file and regression tests**

Use the exact snippets from Steps 1 and 2. Do not tune score thresholds after the fact unless the current deterministic engine genuinely fails business directionality.

- [ ] **Step 5: Run the fixture tests to verify pass**

Run: `npm test -- tests/analysis/business-fixtures.test.ts`

Expected: PASS

### Task 3: Add fallback and failure-path tests

**Files:**

- Create: `tests/analysis/fallback.test.ts`
- Modify: `src/lib/analysis/aiEnricher.ts`

- [ ] **Step 1: Write failing fallback tests**

Create `tests/analysis/fallback.test.ts` with:

```ts
import test from "node:test";
import assert from "node:assert/strict";

import { analyzeMarket } from "../../src/lib/analysis/analyzeMarket.ts";
import { petGroomingSlickerProducts } from "./fixtures.ts";

test("analyzeMarket falls back cleanly when GEMINI_API_KEY is absent", async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const result = await analyzeMarket({
      industry: "pet grooming slicker brush",
      description: "fallback check",
      products: petGroomingSlickerProducts,
    });

    assert.ok(result.report.report.bossSummary.length > 0);
    assert.ok(Array.isArray(result.report.report.anomalyReview));
  } finally {
    if (previous) process.env.GEMINI_API_KEY = previous;
  }
});

test("analyzeMarket survives malformed AI JSON and uses deterministic fallback", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const previousFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = "test-key";
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: "{not valid json" }] } }],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );

  try {
    const result = await analyzeMarket({
      industry: "pet grooming slicker brush",
      description: "bad ai payload",
      products: petGroomingSlickerProducts,
    });

    assert.ok(result.report.report.bossSummary.length > 0);
    assert.ok(result.report.report.anomalyReview.length > 0);
  } finally {
    if (previousKey) process.env.GEMINI_API_KEY = previousKey;
    else delete process.env.GEMINI_API_KEY;
    globalThis.fetch = previousFetch;
  }
});
```

- [ ] **Step 2: Run the fallback tests to verify failure**

Run: `npm test -- tests/analysis/fallback.test.ts`

Expected: FAIL because the file does not exist yet.

- [ ] **Step 3: Keep the AI layer explicitly test-safe**

If the malformed-JSON test reveals hidden coupling, keep `src/lib/analysis/aiEnricher.ts` minimal by preserving the current public API and only clarifying the fallback path. The only acceptable production change in this task is a small refactor that still exports:

```ts
export async function enrichTrendReport(report: RuleEngineResult): Promise<AiEnhancementResult>
```

Do not change scoring logic in this task.

- [ ] **Step 4: Save the fallback test file**

Use the exact test code from Step 1 unless the runtime requires a tiny compatibility adjustment.

- [ ] **Step 5: Run fallback tests plus the AI-adjacent orchestrator test**

Run: `npm test -- tests/analysis/fallback.test.ts tests/analysis/analyzeMarket.test.ts`

Expected: PASS

### Task 4: Add a thin runner contract

**Files:**

- Create: `scripts/run-trend-analysis.ts`
- Create: `tests/runner/runTrendAnalysis.test.ts`
- Modify: `package.json`
- Modify: `README.md`

- [ ] **Step 1: Write the failing runner contract tests**

Create `tests/runner/runTrendAnalysis.test.ts` with:

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { runTrendAnalysis } from "../../scripts/run-trend-analysis.ts";

test("runTrendAnalysis accepts a parsed object and returns AnalyzeResponse", async () => {
  const result = await runTrendAnalysis({
    input: {
      industry: "home therapy device",
      description: "runner object input",
    },
  });

  assert.ok(result.report);
  assert.ok(result.charts);
  assert.ok(result.debug);
});

test("runTrendAnalysis reads JSON input from file path", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "trend-runner-"));
  const filePath = path.join(dir, "input.json");
  await writeFile(
    filePath,
    JSON.stringify({
      industry: "pet grooming slicker brush",
      description: "runner file input",
    }),
    "utf8",
  );

  const result = await runTrendAnalysis({ inputFile: filePath });
  assert.equal(result.mode, "manual");
});

test("runTrendAnalysis throws a clear error when no input is provided", async () => {
  await assert.rejects(
    () => runTrendAnalysis({}),
    /Either input or inputFile must be provided/,
  );
});
```

- [ ] **Step 2: Run the runner tests to verify failure**

Run: `npm test -- tests/runner/runTrendAnalysis.test.ts`

Expected: FAIL because `scripts/run-trend-analysis.ts` does not exist yet.

- [ ] **Step 3: Implement the thin runner**

Create `scripts/run-trend-analysis.ts`:

```ts
import { readFile } from "node:fs/promises";

import { analyzeMarket } from "../src/lib/analysis/analyzeMarket.ts";
import type { AnalyzeRequest, AnalyzeResponse } from "../src/lib/analysis/types.ts";

interface RunTrendAnalysisOptions {
  input?: AnalyzeRequest;
  inputFile?: string;
}

export async function runTrendAnalysis(
  options: RunTrendAnalysisOptions,
): Promise<AnalyzeResponse> {
  if (!options.input && !options.inputFile) {
    throw new Error("Either input or inputFile must be provided");
  }

  if (options.input) {
    return analyzeMarket(options.input);
  }

  const raw = await readFile(options.inputFile!, "utf8");
  const parsed = JSON.parse(raw) as AnalyzeRequest;
  return analyzeMarket(parsed);
}

if (import.meta.url === new URL(process.argv[1] ?? "", "file:").href) {
  const inputFile = process.argv[2];

  runTrendAnalysis({ inputFile })
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown runner error";
      console.error(message);
      process.exit(1);
    });
}
```

- [ ] **Step 4: Add a script entry and document it**

Update `package.json` scripts:

```json
"analyze:run": "tsx scripts/run-trend-analysis.ts"
```

Update `README.md` with:

```md
### Thin runner

Run a local JSON payload through the engine:

`npm run analyze:run -- path/to/input.json`
```

- [ ] **Step 5: Run runner tests and end-to-end verification**

Run:

- `npm test -- tests/runner/runTrendAnalysis.test.ts`
- `npm test`
- `npm run lint`
- `npm run build`

Expected: PASS for all four commands

### Self-Review

- Spec coverage: engine contract, business fixtures, fallback behavior, and runner contract each map to one task
- Placeholder scan: removed placeholder language and replaced it with exact files, commands, and code
- Type consistency: the plan consistently uses `AnalyzeRequest`, `AnalyzeResponse`, `RuleEngineResult`, `runTrendAnalysis`, and the existing `analyzeMarket` entrypoint
