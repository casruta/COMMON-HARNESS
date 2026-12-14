---
name: phase2-planning
description: Turn validated requirements into a delivery plan with milestones and dependencies.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase2-planning/SKILL.md) and [output template](../../../.claude/skills/phase2-planning/output-template.md).
3. From the repository root, run `node .claude/scripts/check-step-gates.mjs phase2-planning --codex --preflight` before starting.
4. Confirm required external dependencies with the upstream dependency check before planning. Use the validated Phase 1 requirements and preserve their IDs in the plan.
5. Write plan.md under `phases/phase2-planning/output/`. Run `node .claude/scripts/check-step-gates.mjs phase2-planning --codex` to validate the deliverables.
6. Report which checks passed and any blocker or pending human action.
