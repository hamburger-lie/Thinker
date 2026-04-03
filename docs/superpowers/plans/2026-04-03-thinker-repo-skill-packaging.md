# Thinker Repo And Skill Packaging Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development for implementation and verification checkpoints.

**Goal:** Turn the tested market trend engine into a reproducible GitHub repository with a repo-local reusable skill.

**Architecture:** Keep the application as the primary artifact and package the skill as a thin guidance layer around the tested engine, runner, and documentation.

**Target remote:** `https://github.com/hamburger-lie/Thinker.git`

---

### Task 1: Add repo-local skill assets

**Create:**

- `skills/market-trend-radar/SKILL.md`
- `skills/market-trend-radar/references/engine.md`
- `skills/market-trend-radar/references/input-contract.md`
- `skills/market-trend-radar/references/usage.md`

- [ ] Document the skill trigger conditions and guardrails
- [ ] Point the skill to the existing thin runner and engine docs
- [ ] Keep the skill honest about confidence limits and non-predictive scope

### Task 2: Improve reproducibility docs

**Create:**

- `examples/pet-grooming-slicker.json`

**Modify:**

- `README.md`
- `package.json`

- [ ] Add a sample JSON payload for the thin runner
- [ ] Expand the README with quick start, verification, runner usage, and skill usage
- [ ] Clean up package metadata/scripts where needed to better match a shareable repo

### Task 3: Prepare GitHub-ready repository state

**Modify:**

- initialize `.git` in the current workspace if absent
- attach `origin` to the target remote

- [ ] Create a local Git repository from the current workspace
- [ ] Configure the default branch and remote
- [ ] Stage the project contents for commit

### Task 4: Verify and attempt publish

- [ ] Run `npm test`
- [ ] Run `npm run lint`
- [ ] Run `npm run build`
- [ ] Sanity-check the sample runner input with `npm run analyze:run -- examples/pet-grooming-slicker.json`
- [ ] Commit locally
- [ ] Attempt push to the target remote
- [ ] If push is blocked by auth, report the exact blocker and leave the local repository ready

### Self-Review

- Scope stays focused on packaging, not new product features
- Skill contents reference the tested engine rather than duplicating logic
- Verification includes both code health and runner usability
