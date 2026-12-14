---
name: phase3-architecture
description: Map the delivery plan and requirements to architecture, ADRs, and information architecture.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase3-architecture/SKILL.md) and [output template](../../../.claude/skills/phase3-architecture/output-template.md).
3. From the repository root, run `node .claude/scripts/check-step-gates.mjs phase3-architecture --codex --preflight` before starting.
4. Read the Phase 1 requirements and Phase 2 plan. Record architecture decisions and the information architecture using the upstream templates.
5. Write architecture.md under `phases/phase3-architecture/output/`. Run `node .claude/scripts/check-step-gates.mjs phase3-architecture --codex` to validate the deliverables.
6. Report which checks passed and any blocker or pending human action.
