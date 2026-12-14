---
name: phase1-requirements
description: Turn project briefs into traceable functional and non-functional requirements.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase1-requirements/SKILL.md) and [output template](../../../.claude/skills/phase1-requirements/output-template.md).
3. From the repository root, run `node .claude/scripts/check-step-gates.mjs phase1-requirements --codex --preflight` before starting.
4. Read every source in the inputs directory. Record source traceability and external dependency status using the upstream requirements template.
5. Write requirements.md under `phases/phase1-requirements/output/`. Run `node .claude/scripts/check-step-gates.mjs phase1-requirements --codex` to validate the deliverables.
6. Report which checks passed and any blocker or pending human action.
