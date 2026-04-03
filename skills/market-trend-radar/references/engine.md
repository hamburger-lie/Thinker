# Trend Engine

## Positioning

The Thinker engine is an explainable market-signal scoring pipeline.

It turns product descriptions, selling points, and optional crawl signals into a structured trend report. It does not predict exact revenue, exact market size, or guaranteed commercial success.

## Core Principle

The engine follows a deterministic-first flow:

1. normalize loose input
2. score the dataset with rule heuristics
3. attach warnings and missing-signal flags
4. optionally let AI rewrite the report into a more readable management summary
5. return both report data and chart-ready payloads

AI is an enhancer, not the scoring authority.

## Score Layers

### `sparkScore`

Signals product novelty and upgrade pressure.

Current heuristic uses:

- novelty keywords
- differentiated product count
- feature diversity in product text

### `fuelScore`

Signals outside attention and heat.

Current heuristic uses:

- `searchGrowth`
- `mentionCount`
- `contentGrowth`
- `platformCount`
- a conservative text-level fallback when external signals are absent

### `frictionScore`

Signals competition density and sameness.

Current heuristic uses:

- repeated selling-point strings
- repeated cross-product motifs
- competition-heavy keywords
- external competition counts

### `momentumScore`

The top-line directional opportunity score.

Current implementation is a weighted heuristic, not a pure forecasting formula.

### `confidenceScore`

Signals how much trust to place in the current result.

Confidence drops when:

- sample counts are too small
- crawl signals are absent
- text coverage is thin
- warning conditions fire

## Output Layers

### `report`

The structured business-facing analysis.

### `charts`

Chart-friendly views of the same report:

- `wordCloudData`
- `scatterData`
- `areaChartData`

### `debug`

Audit-friendly machine details:

- `warnings`
- `missingSignalFlags`
- `scoreBreakdown`

## What The Engine Is Good For

- ranking product directions
- spotting repeated market language
- warning about crowded categories
- producing explainable reports from noisy inputs

## What It Cannot Honestly Promise

- exact future sales
- exact market-size forecasts
- strong trend-timing claims without timestamped history
- strong heat conclusions without outside attention signals

## Code References

- `src/lib/analysis/normalize.ts`
- `src/lib/analysis/ruleEngine.ts`
- `src/lib/analysis/analyzeMarket.ts`
- `src/lib/analysis/aiEnricher.ts`
- `src/lib/analysis/types.ts`
