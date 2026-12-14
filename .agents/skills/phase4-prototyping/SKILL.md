---
name: phase4-prototyping
description: Build and document the smallest working slice needed to validate architecture assumptions.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase4-prototyping/SKILL.md) and [output template](../../../.claude/skills/phase4-prototyping/output-template.md).
3. From the repository root, run `node .claude/scripts/check-step-gates.mjs phase4-prototyping --codex --preflight` before starting.
4. Use the Phase 3 architecture. Use the build skill if the app needs scaffolding. Record a working code reference and the assumptions the prototype tested.
5. Write prototype-report.md under `phases/phase4-prototyping/output/`. Run `node .claude/scripts/check-step-gates.mjs phase4-prototyping --codex` to validate the deliverables.
6. Report which checks passed and any blocker or pending human action.
