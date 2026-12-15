# Common Harness for Codex

Before editing or regenerating any writing, apply [Protect my words](docs/analysis/data-analysis-harness.md#protect-my-words). Respect passages between `#!#` and `\#!#` and human-written front matter even when a general rewrite is requested.

Use [the Codex quick start](docs/CODEX.md) and the workflow that matches the request. The [standards](.claude/standards/) and [implementation guides](.claude/guides/) apply to application work. Files under `.claude/` referenced by the Codex workflows are repository resources.

## Lifecycle

1. Use the corresponding [Codex phase skill](.agents/skills/) for the phase the user requested. Read its linked methodology and template. The Codex instructions govern invocation and review.
2. Run `node .claude/scripts/check-step-gates.mjs <phase> --codex --preflight` before phase work. For deployment, review the genuine sign-off, satisfy its conditions, collect Phase 8 defensive review evidence, then run preflight.
3. Write the phase deliverables under `phases/<phase>/output/`. Run `node .claude/scripts/check-step-gates.mjs <phase> --codex` and fix failures within scope or report the blocker and its evidence.
4. Advance only after the upstream deliverable and its required checks are complete. A test plan or a UAT script alone is a partial handoff. Human test results, stakeholder approvals, and deployment verification must reflect actual events.
5. Use the [defensive review skill](.agents/skills/defensive-review/SKILL.md) for development and release gates. Use the build and sync-docs skills for scaffolding and documentation drift.

For harness changes, run `node --test .agents/checks/phase-gates.test.mjs` and `node .claude/scripts/validate-active-steps.mjs --codex`.

## Data analysis and charts

For analysis tasks, use the [data analysis harness](docs/analysis/data-analysis-harness.md) and [Velocity chart guide](docs/analysis/DATA_VISUALIZATION_STYLE.md#aligned-bar-values) from [the reviewed revision](https://github.com/casruta/data-analysis-harness/tree/b060d5377baee7f234b2b7e739c6b9d2d7bb5b0d). Keep clean chart inputs separate from source data. Use Python for charts and align values under categories or in a right-hand column. Check the full image and a 375 px preview. Run `python -B docs/analysis/tools/check_release.py` with Matplotlib installed when changing the analysis tools.
