# Structured Trend Report Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the mock analysis endpoint with a tested, explainable trend-report pipeline that powers both chart data and a structured management report.

**Architecture:** Extract the backend logic from `server.ts` into focused analysis modules. Build the pipeline in deterministic stages first, then add optional AI enhancement and finally wire the frontend to the new response contract.

**Tech Stack:** TypeScript, Express, Vite, React, Node built-in test runner with `tsx`

---

### File Map

**Create:**

- `docs/superpowers/specs/2026-04-03-structured-trend-report-engine-design.md`
- `src/lib/analysis/types.ts`
- `src/lib/analysis/normalize.ts`
- `src/lib/analysis/ruleEngine.ts`
- `src/lib/analysis/aiEnricher.ts`
- `src/lib/analysis/buildCharts.ts`
- `src/lib/analysis/analyzeMarket.ts`
- `tests/analysis/normalize.test.ts`
- `tests/analysis/ruleEngine.test.ts`
- `tests/analysis/analyzeMarket.test.ts`

**Modify:**

- `server.ts`
- `src/components/Dashboard.tsx`
- `package.json`
- `.env.example`
- `README.md`

### Task 1: Add test infrastructure and shared analysis types

**Files:**

- Modify: `package.json`
- Create: `src/lib/analysis/types.ts`

- [ ] **Step 1: Add a test script**

Add a `test` script:

```json
"test": "node --import tsx --test tests/**/*.test.ts"
```

- [ ] **Step 2: Define shared analysis types**

Create interfaces for:

- `AnalyzeRequest`
- `NormalizedProductRecord`
- `NormalizedCrawlSignal`
- `TrendReport`
- `TrendCharts`
- `AnalyzeResponse`

- [ ] **Step 3: Verify type-check remains healthy**

Run: `npm run lint`
Expected: TypeScript completes without new errors from the type module.

### Task 2: Build normalization with TDD

**Files:**

- Create: `tests/analysis/normalize.test.ts`
- Create: `src/lib/analysis/normalize.ts`

- [ ] **Step 1: Write a failing normalization test**

Cover:

- alias fields like `company`, `company_name`, `企业`
- alias fields like `product`, `product_name`, `主推产品`
- fallback text assembly from partial fields
- empty row filtering

- [ ] **Step 2: Run the normalization test to verify failure**

Run: `npm test -- tests/analysis/normalize.test.ts`
Expected: FAIL because normalization functions do not exist yet.

- [ ] **Step 3: Implement minimal normalization**

Add functions:

- `normalizeAnalyzeRequest`
- `normalizeProducts`
- `normalizeCrawlSignals`

- [ ] **Step 4: Run the normalization test to verify pass**

Run: `npm test -- tests/analysis/normalize.test.ts`
Expected: PASS

- [ ] **Step 5: Run full lint**

Run: `npm run lint`
Expected: PASS

### Task 3: Build the rule engine with TDD

**Files:**

- Create: `tests/analysis/ruleEngine.test.ts`
- Create: `src/lib/analysis/ruleEngine.ts`

- [ ] **Step 1: Write failing rule-engine tests**

Cover:

- high novelty, low competition produces stronger momentum
- repeated similar selling points increase friction
- weak input lowers confidence and emits warnings

- [ ] **Step 2: Run the rule-engine tests to verify failure**

Run: `npm test -- tests/analysis/ruleEngine.test.ts`
Expected: FAIL because rule-engine functions do not exist yet.

- [ ] **Step 3: Implement minimal deterministic scoring**

Add:

- keyword dictionaries for novelty and competition
- score normalization helpers
- score breakdown generation
- replacement trend summary derived from product mix and crawler activity

- [ ] **Step 4: Run rule-engine tests to verify pass**

Run: `npm test -- tests/analysis/ruleEngine.test.ts`
Expected: PASS

- [ ] **Step 5: Run lint**

Run: `npm run lint`
Expected: PASS

### Task 4: Build optional AI enrichment and report assembly with TDD

**Files:**

- Create: `tests/analysis/analyzeMarket.test.ts`
- Create: `src/lib/analysis/aiEnricher.ts`
- Create: `src/lib/analysis/buildCharts.ts`
- Create: `src/lib/analysis/analyzeMarket.ts`

- [ ] **Step 1: Write a failing orchestration test**

Cover:

- no AI key still returns structured report
- response includes `report`, `charts`, and `debug`
- warnings propagate to output

- [ ] **Step 2: Run orchestration test to verify failure**

Run: `npm test -- tests/analysis/analyzeMarket.test.ts`
Expected: FAIL because orchestration modules do not exist yet.

- [ ] **Step 3: Implement orchestration and fallback AI summaries**

Add:

- deterministic summary builder
- optional Gemini REST caller gated by `GEMINI_API_KEY`
- chart builders sourced from the report output

- [ ] **Step 4: Run orchestration test to verify pass**

Run: `npm test -- tests/analysis/analyzeMarket.test.ts`
Expected: PASS

- [ ] **Step 5: Run all tests**

Run: `npm test`
Expected: PASS

### Task 5: Wire the Express endpoint

**Files:**

- Modify: `server.ts`

- [ ] **Step 1: Replace inline mock calculations with the analysis pipeline**

The route should:

- validate request payload
- call `analyzeMarket`
- return the new `AnalyzeResponse`

- [ ] **Step 2: Add request error handling**

Return `400` for invalid requests and `500` for unexpected failures.

- [ ] **Step 3: Run endpoint-related tests and lint**

Run: `npm test`
Expected: PASS

Run: `npm run lint`
Expected: PASS

### Task 6: Update the dashboard to render the structured report

**Files:**

- Modify: `src/components/Dashboard.tsx`

- [ ] **Step 1: Update response typing**

Map the component state to the new response shape.

- [ ] **Step 2: Render the report summary**

Show:

- boss summary
- market stage
- top opportunities
- top risks
- recommended directions
- warnings when present

- [ ] **Step 3: Continue rendering charts from the new `charts` object**

Adjust the chart helpers to read from `result.charts`.

- [ ] **Step 4: Run lint**

Run: `npm run lint`
Expected: PASS

### Task 7: Update environment and docs

**Files:**

- Modify: `.env.example`
- Modify: `README.md`

- [ ] **Step 1: Add optional AI configuration docs**

Document `GEMINI_API_KEY` as optional and describe fallback behavior without it.

- [ ] **Step 2: Update README run instructions**

Explain that the app now returns a structured report and that the current UI is a minimal viewer.

- [ ] **Step 3: Run final verification**

Run:

- `npm test`
- `npm run lint`

Expected: PASS for both

### Self-Review

- Spec coverage: normalization, deterministic scoring, AI enhancement, response contract, minimal frontend rendering, and docs are all covered
- Placeholder scan: removed TODO-style filler and named all target files explicitly
- Type consistency: all tasks reference the same `AnalyzeResponse`, `TrendReport`, and chart contract
