---
name: phase5-development
description: Build planned milestones and gather defensive review evidence for the tested app.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase5-development/methodology.md) and [output template](../../../.claude/skills/phase5-development/output-template.md).
3. From the repository root, run `node .claude/scripts/check-step-gates.mjs phase5-development --codex --preflight` before starting.
4. Use the upstream methodology for milestones and test evidence. Follow the build, sync-docs and defensive-review skills for scaffolding, documentation drift and security review. Link the phase-specific evidence under a Defensive Review heading with a Markdown table.
5. Write development-report.md under `phases/phase5-development/output/`. Run `node .claude/scripts/check-step-gates.mjs phase5-development --codex` to validate the deliverables.
6. Report which checks passed and any blocker or pending human action.
