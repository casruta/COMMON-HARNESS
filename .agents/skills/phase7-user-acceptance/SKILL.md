---
name: phase7-user-acceptance
description: Prepare user acceptance tests and capture genuine stakeholder sign-off.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase7-user-acceptance/SKILL.md) and [output template](../../../.claude/skills/phase7-user-acceptance/output-template.md).
3. From the repository root, run `node .claude/scripts/check-step-gates.mjs phase7-user-acceptance --codex --preflight` before starting.
4. Use the upstream generation or capture steps. Treat the UAT script as a partial deliverable. Record only actual decisions and approval evidence, and resolve release prerequisites before handing off.
5. Write uat-script.md and, when signed approvals are supplied, sign-off.md under `phases/phase7-user-acceptance/output/`. Run `node .claude/scripts/check-step-gates.mjs phase7-user-acceptance --codex` to validate the deliverables.
6. Report which checks passed and any blocker or pending human action.
