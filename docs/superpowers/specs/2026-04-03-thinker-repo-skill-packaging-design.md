# Thinker Repo And Skill Packaging Design

## Goal

Package the current market trend analysis project as a reproducible GitHub repository named `Thinker`, with the runnable application and the reusable skill living in the same codebase.

## Decision

Use a single-repository structure:

- application code stays in the repo root
- the reusable skill lives under `skills/market-trend-radar/`
- documentation explains both how to run the program and how to use the skill against this workspace

## Why This Shape

This project's value is not only the prompt surface. It also includes:

- the deterministic analysis engine
- the test suite
- the runner contract
- the sample inputs and documentation

If only the skill is uploaded, future users cannot reproduce or validate the results. A single repo preserves the whole system.

## Scope

This packaging pass includes:

1. repository-facing README improvements
2. a first-class `skills/market-trend-radar/` directory
3. reference docs for engine behavior, input contract, and usage
4. a sample JSON input for the thin runner
5. local Git initialization and remote alignment to `https://github.com/hamburger-lie/Thinker.git`

## Non-Goals

This pass does not:

- redesign the scoring engine
- add CSV ingestion
- add new crawler integrations
- change the frontend visuals
- add CI/CD unless required to complete packaging

## Repo Shape

The repository should end up with this top-level intent:

- `src/`, `server.ts`, `scripts/`, `tests/`: runnable program
- `skills/market-trend-radar/`: reusable skill shell
- `examples/`: sample inputs for demo and verification
- `docs/`: deeper design and plan history

## Skill Design

The skill should be explicit that it is:

- deterministic-first
- report-oriented
- confidence-aware
- not a sales forecast oracle

The skill should tell future users:

- what minimum data is needed
- how to run the local runner
- how to interpret `spark`, `fuel`, `friction`, `momentum`, and `confidence`
- when to refuse strong conclusions

## Success Criteria

This packaging phase is complete when:

- the repo can be cloned and understood without prior chat context
- the thin runner has a documented sample input
- the skill directory is present and usable as repo-local guidance
- README explains setup, verification, and skill entry points
- the project is locally initialized as a Git repository pointing at the target remote

## Risks

- GitHub push may still be blocked by expired local GitHub authentication
- the frontend bundle size warning may still exist after packaging
- the skill will be repo-local first, not a fully standalone marketplace artifact

## Decision Summary

Ship `Thinker` as a complete reproducible application repository with an embedded skill, not as a prompt-only shell.
