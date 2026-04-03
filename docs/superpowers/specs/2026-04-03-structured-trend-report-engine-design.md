# Structured Trend Report Engine Design

## Goal

Build the first production-oriented backend analysis engine for the market trend dashboard. The system should ingest product-side information and crawler-side market signals, calculate explainable momentum scores with a rule engine, let AI enrich sparse or conflicting signals, and return a structured trend report that future frontends can render directly.

## Scope

This first phase focuses on a single sub-project:

- Upgrade the current `/api/analyze` mock endpoint into a structured analysis pipeline
- Keep the current manual frontend entry point so results can be viewed immediately
- Return both chart-ready data and a structured report JSON
- Make AI enhancement optional so the engine still works without an API key

Out of scope for this phase:

- CSV upload UI
- Persistent storage
- Asynchronous job queues
- Multi-report history pages
- PDF/Word export

## Current State

- The frontend only submits `industry` and `description`
- The backend returns hard-coded chart data from `server.ts`
- There is no normalization layer, rule engine, AI enrichment layer, or structured report schema
- The workspace is not currently a Git repository, so commit-based workflow steps cannot be used

## Primary Users

- Factory owners and operators who need direction, not raw research
- Internal operators who want explainable structured outputs for later UI work

## Product Principles

- Explainability first: core scores must come from deterministic calculations
- AI is an enhancer, not the judge: AI may supplement weak signals and summarize findings, but it should not replace the formula
- Frontend-light, backend-heavy: the UI only needs to display results clearly
- Loose inputs, strict outputs: raw data can be messy, but the returned schema must be stable

## Architecture

The backend analysis flow should be split into five stages:

1. Ingest
2. Normalize
3. Rule engine
4. AI enricher
5. Report assembler

### Ingest

The endpoint accepts one of two shapes:

- Manual mode: `industry`, `description`, optional freeform notes
- Dataset mode: arrays of product entries and crawler signals

The system should support both without requiring the frontend to understand internal analysis details.

### Normalize

Raw inputs are converted into standard internal records.

Normalized product fields:

- `companyName`
- `productName`
- `productLine`
- `sellingPointsText`
- `productDescription`
- `sourceType`
- `sourceUrl`

Normalized crawler signal fields:

- `keyword`
- `searchGrowth`
- `mentionCount`
- `contentGrowth`
- `competitionCount`
- `platformCount`
- `capturedAt`

Normalization also handles empty values, trimming, fallback field aliases, and duplicate suppression.

### Rule Engine

The rule engine is the source of truth for scoring.

Required scores:

- `sparkScore`
- `fuelScore`
- `frictionScore`
- `momentumScore`
- `confidenceScore`

Required score behavior:

- `sparkScore` is derived from product novelty, technology markers, and differentiated selling points
- `fuelScore` is derived from crawler heat signals and text-level demand proxies when crawler data is missing
- `frictionScore` is derived from repetition, overlap, and competition density
- `momentumScore` is derived from weighted spark and fuel, adjusted by friction
- `confidenceScore` reflects signal coverage and data completeness

Every score must carry breakdown details so the result remains explainable.

### AI Enricher

AI has a constrained role:

- Fill weak or sparse signals with low-confidence hints
- Flag anomalies or conflicts between rule outputs
- Convert score results into structured management conclusions

AI must never overwrite the primary rule-engine scores. It can only add annotations, warnings, low-confidence estimates, and structured summaries.

If no AI key is configured, the pipeline should fall back to deterministic summaries so the endpoint still works.

### Report Assembler

The final output is a single `TrendReport` object with three layers:

- `inputSummary`
- `signals` and `scores`
- `report`

The response also includes chart-ready data derived from the same analysis output, so the existing dashboard can render immediately.

## Output Contract

The response shape should include:

```json
{
  "mode": "manual",
  "report": {
    "inputSummary": {},
    "signals": {},
    "scores": {},
    "report": {}
  },
  "charts": {
    "wordCloudData": [],
    "scatterData": [],
    "areaChartData": []
  },
  "debug": {
    "warnings": [],
    "missingSignalFlags": [],
    "scoreBreakdown": []
  }
}
```

### Report Fields

`inputSummary`

- `industry`
- `productCount`
- `companyCount`
- `crawlSignalCount`
- `dataCoverage`
- `sources`

`signals`

- `emergingFeatures`
- `heatTerms`
- `competitionClusters`
- `replacementTrend`

`scores`

- `sparkScore`
- `fuelScore`
- `frictionScore`
- `momentumScore`
- `confidenceScore`
- `scoreBreakdown`

`report`

- `marketStage`
- `topOpportunities`
- `topRisks`
- `recommendedDirections`
- `bossSummary`
- `anomalyReview`

## Error Handling

The system should prefer qualified output over hard failure when possible.

Expected warning classes:

- `data_insufficient`
- `signal_conflict`
- `normalization_warning`

If the payload is structurally invalid, the endpoint returns `400`.
If analysis fails unexpectedly, the endpoint returns `500`.
If data is sparse but usable, the endpoint returns `200` with warnings and lower confidence instead of rejecting the request.

## Frontend Requirements

The UI changes should stay minimal:

- Keep the current manual form
- Render `bossSummary`
- Render opportunities, risks, and recommended directions
- Continue rendering existing charts, but source them from the new `charts` response shape

No visual redesign is required in this phase.

## Testing Strategy

The implementation must be driven by tests:

- Normalization tests for loose inputs and alias handling
- Rule-engine tests for high-opportunity and high-friction scenarios
- Endpoint tests for response shape and fallback behavior

Three representative fixtures should exist:

- High novelty, low competition
- High heat, high competition
- Low heat, low differentiation

## Success Criteria

The phase is successful when:

- `/api/analyze` returns a deterministic structured report for manual input
- The returned scores are explainable and accompanied by warnings when data is weak
- The response includes chart-ready data and readable management conclusions
- The current frontend can display the structured result without requiring a redesign
