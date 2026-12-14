# Common Harness for Codex

Use [the Codex quick start](docs/CODEX.md) and the workflow that matches the request. The [standards](.claude/standards/) and [implementation guides](.claude/guides/) apply to application work. Files under `.claude/` referenced by the Codex workflows are repository resources.

## Lifecycle

1. Use the corresponding [Codex phase skill](.agents/skills/) for the phase the user requested. Read its linked methodology and template. The Codex instructions govern invocation and review.
2. Run `node .claude/scripts/check-step-gates.mjs <phase> --codex --preflight` before phase work. For deployment, review the genuine sign-off, satisfy its conditions, collect Phase 8 defensive review evidence, then run preflight.
3. Write the phase deliverables under `phases/<phase>/output/`. Run `node .claude/scripts/check-step-gates.mjs <phase> --codex` and fix failures within scope or report the blocker and its evidence.
4. Advance only after the upstream deliverable and its required checks are complete. A test plan or a UAT script alone is a partial handoff. Human test results, stakeholder approvals, and deployment verification must reflect actual events.
5. Use the [defensive review skill](.agents/skills/defensive-review/SKILL.md) for development and release gates. Use the build and sync-docs skills for scaffolding and documentation drift.

For harness changes, run `node --test .agents/checks/phase-gates.test.mjs` and `node .claude/scripts/validate-active-steps.mjs --codex`.
