# Pre-Skill Packaging Test Design

## Goal

Define the final test scope that must pass before packaging the market trend analysis engine as a reusable skill.

This phase is not about adding new analysis features. It is a test-focused hardening pass that protects two things:

- skill-call stability
- business-result credibility

## Why This Exists

Current tests already cover:

- normalization behavior
- rule-engine scoring behavior
- real-sample regression for a crowded grooming category
- `/api/analyze` HTTP integration

That is a strong base, but it still leaves one pre-packaging gap:

- the future skill wrapper may call the engine incorrectly or inconsistently
- rule changes may preserve structure while drifting away from business intent

The purpose of this design is to close those gaps before the tool is wrapped as a skill.

## Scope

This pre-packaging test pass adds four focused test layers:

1. engine contract tests
2. business regression fixtures
3. runner contract tests
4. fallback and failure-path tests

## Non-Goals

This phase does not:

- build the final skill
- redesign the frontend
- introduce new scoring dimensions
- replace the current heuristic scoring model
- require live third-party API success

## Test Layer 1: Engine Contract

**Purpose:** protect the machine-facing output contract that the future skill will depend on.

**Suggested file:**

- `tests/analysis/analyzeMarket.contract.test.ts`

**What it must verify:**

- the response always contains `mode`, `report`, `charts`, and `debug`
- `scores` always contains `sparkScore`, `fuelScore`, `frictionScore`, `momentumScore`, and `confidenceScore`
- missing-data conditions produce `warnings` and `missingSignalFlags`
- chart payloads remain present and structurally usable

**Why it matters:**

The skill wrapper should rely on a stable analysis contract, not on incidental object shape.

## Test Layer 2: Business Regression Fixtures

**Purpose:** protect direction-level business meaning, not exact floating-point scores.

**Suggested file:**

- `tests/analysis/business-fixtures.test.ts`

**Required fixture families:**

- `high-novelty-low-competition`
- `high-heat-high-friction`
- `low-signal-sparse-data`

**Assertion style:**

Use directional assertions instead of exact-score pinning.

Examples:

- high novelty plus low competition should produce relatively stronger momentum
- high heat plus high friction should show both strong fuel and meaningful competitive resistance
- sparse inputs should reduce confidence and emit warnings

**Why it matters:**

This layer catches silent semantic drift where the JSON shape still looks valid but the conclusions stop matching business intuition.

## Test Layer 3: Runner Contract

**Purpose:** validate the thin callable shell that will eventually become the skill entry point.

**Suggested file:**

- `tests/runner/runTrendAnalysis.test.ts`

**Target behavior:**

- accepts JSON input or a file-path-based input mode
- routes input into the engine correctly
- returns structured JSON on success
- returns clear machine-readable errors on failure

**Important boundary:**

This is not the final skill implementation test. It is a contract test for the future runner interface.

**Why it matters:**

The biggest packaging risk is often not the engine itself, but the wrapper that feeds data into it.

## Test Layer 4: Fallback and Failure Paths

**Purpose:** ensure the system degrades honestly when inputs or AI support are incomplete.

**Suggested file:**

- `tests/analysis/fallback.test.ts`

**Required scenarios:**

- no `GEMINI_API_KEY`
- malformed AI output
- missing crawl signals
- description-only inputs with no structured products

**Expected behavior:**

- no crashes
- no fake certainty
- warnings and confidence reflect weaker evidence
- deterministic fallback summary remains available

**Why it matters:**

The packaged skill must be robust in imperfect environments. Graceful degradation is a core product requirement.

## File Layout

The expected additions from this test phase are:

- `tests/analysis/analyzeMarket.contract.test.ts`
- `tests/analysis/business-fixtures.test.ts`
- `tests/analysis/fallback.test.ts`
- `tests/runner/runTrendAnalysis.test.ts`

If the runner ultimately needs a thin script entry point, that supporting file may be introduced during implementation, but it is not part of this design scope.

## Passing Criteria

This phase is complete when:

- all four test layers exist
- all tests run locally without live external dependencies
- the engine contract is stable enough for a skill wrapper to depend on
- business-direction fixture assertions pass
- fallback behavior is explicitly protected

## Recommended Execution Order

1. add engine contract tests
2. add business fixture tests
3. add fallback tests
4. add runner contract tests last

This order keeps the engine protected before testing the shell around it.

## Risks and Tradeoffs

### If this phase is skipped

- the future skill may wrap the engine against unstable assumptions
- scoring changes may silently alter business conclusions
- fallback behavior may break only after packaging

### If this phase is made larger than this design

- testing will sprawl into premature skill implementation
- feature work will get blocked by unnecessary scaffolding
- the test suite will become harder to understand and maintain

## Decision

Use the dual-protection strategy:

- test the engine like a stable machine contract
- test the business behavior like a regression baseline

That is the smallest useful scope before skill packaging.
