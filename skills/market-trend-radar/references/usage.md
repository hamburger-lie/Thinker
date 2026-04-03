# Usage

## Repo-Local Runner

Run a JSON payload through the engine:

```bash
npm run analyze:run -- examples/pet-grooming-slicker.json
```

## Local API

Start the app:

```bash
npm install
npm run dev
```

Then POST to:

```text
http://localhost:3000/api/analyze
```

## Recommended Interpretation Pattern

Read results in this order:

1. `confidenceScore`
2. `momentumScore`
3. `sparkScore`
4. `fuelScore`
5. `frictionScore`
6. `warnings`
7. `missingSignalFlags`

If confidence is weak, treat the result as a lead to investigate, not a direction to commit to.

## Example Questions This Skill Helps Answer

- Is this direction showing enough novelty to keep tracking?
- Is the category hot but already too crowded?
- Are repeated selling points making the market hard to enter?
- What should a factory owner study next before investing?
