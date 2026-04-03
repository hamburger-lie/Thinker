---
name: market-trend-radar
description: Use when analyzing product datasets, competitor selling points, or crawl signals to produce an explainable trend report with spark, fuel, friction, momentum, confidence, risks, and recommended directions.
---

# Market Trend Radar

## Overview

This skill is a repo-local operating guide for the Thinker market trend engine.

Use it to turn messy product information and optional crawl signals into a structured trend report. The engine is deterministic-first, confidence-aware, and designed to rank directions, not to promise future sales.

## When To Use

- When the user asks whether a product direction is worth entering
- When the input is a list of products, selling points, or competitor notes
- When crawl or search-growth signals need to be folded into one explainable score
- When the user wants risks, opportunities, and suggested next moves instead of raw rows

Do not use this skill to claim exact revenue forecasts or guaranteed market outcomes.

## Minimum Input

Best-effort analysis can start with:

- `industry`
- `description`
- `products[]`

High-confidence analysis benefits from:

- `crawlSignals[]`
- timestamps or collection dates
- repeated observations across more than one company

See [input-contract.md](./references/input-contract.md) for the input shape.

## Workflow

1. Normalize the incoming records into the engine input contract.
2. Run the local engine with the thin runner:
   `npm run analyze:run -- <input.json>`
3. Read `spark`, `fuel`, `friction`, `momentum`, and `confidence` together.
4. If warnings or missing-signal flags are present, lower certainty in the final recommendation.
5. Present the result as a trend report, not as a hard forecast.

## Guardrails

- Treat the output as direction ranking, not prophecy.
- If `confidenceScore` is low, say so plainly.
- If crawl signals are missing, avoid strong claims about market heat.
- If timestamps are missing, avoid strong claims about trend acceleration.
- Keep deterministic scores as the source of truth; AI wording is secondary.

## References

- [engine.md](./references/engine.md)
- [input-contract.md](./references/input-contract.md)
- [usage.md](./references/usage.md)
