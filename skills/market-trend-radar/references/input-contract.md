# Input Contract

## Accepted Top-Level Shape

The runner and API accept a JSON payload shaped like:

```json
{
  "industry": "pet grooming slicker brush",
  "description": "self-cleaning grooming category review",
  "products": [],
  "crawlSignals": []
}
```

All fields are optional, but analysis quality depends on coverage.

## `products[]`

Each product row can be loose input. The normalization layer maps aliases into the standard internal fields.

High-value fields:

- `companyName`
- `productName`
- `productLine`
- `sellingPointsText`
- `productDescription`
- `sourceType`
- `sourceUrl`

Common loose aliases already handled include company names, product names, and selling-point text fields.

## `crawlSignals[]`

Each crawl signal row can contain:

- `keyword`
- `searchGrowth`
- `mentionCount`
- `contentGrowth`
- `competitionCount`
- `platformCount`
- `capturedAt`

These values strengthen `fuelScore`, `frictionScore`, and `confidenceScore`.

## Minimum Viable Input

Lowest acceptable starting point:

- `industry`
- `description`

Better directional analysis:

- multiple product rows from more than one company

Best current input:

- multiple product rows
- multiple crawl signals
- source URLs and timestamps

## Failure Semantics

If the payload is too weak, the engine should still return a report, but:

- `warnings` should appear
- `missingSignalFlags` should appear
- `confidenceScore` should fall

That is expected behavior, not a bug.
