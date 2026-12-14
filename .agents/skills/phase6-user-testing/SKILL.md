---
name: phase6-user-testing
description: Prepare the user test plan and turn actual tester feedback into a handoff decision.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase6-user-testing/SKILL.md) and [output template](../../../.claude/skills/phase6-user-testing/output-template.md).
3. From the repository root, run `node .claude/scripts/check-step-gates.mjs phase6-user-testing --codex --preflight` before starting.
4. Use the upstream generation or ingestion steps. Treat the test plan as a partial deliverable. Advance to acceptance only after validating test-results.md and confirming that its decision permits advancement.
5. Write test-plan.md and, after real test sessions, test-results.md under `phases/phase6-user-testing/output/`. Run `node .claude/scripts/check-step-gates.mjs phase6-user-testing --codex` to validate the deliverables.
6. Report which checks passed and any blocker or pending human action.
