---
name: phase8-deployment
description: Prepare a release handoff and verify a deployment when the user authorizes it.
---

1. Use the [Codex lifecycle rules](../../../AGENTS.md#lifecycle).
2. Read the upstream [phase guidance](../../../.claude/skills/phase8-deployment/methodology.md) and [output template](../../../.claude/skills/phase8-deployment/output-template.md).
3. Read the Phase 7 sign-off and the [release notes template](../../../.claude/skills/phase8-deployment/output-template-release.md).
4. Confirm actual approval, resolve every release prerequisite, and gather fresh evidence with defensive-review for Phase 8 before running preflight. Prepare the release and rollback handoff. Run deployment only when the user explicitly authorizes the target and action. Record actual outcomes and any pending steps.
5. Run `node .claude/scripts/check-step-gates.mjs phase8-deployment --codex --preflight` before deployment.
6. Write runbook.md and release-notes.md under `phases/phase8-deployment/output/`. Run `node .claude/scripts/check-step-gates.mjs phase8-deployment --codex` to validate the deliverables.
7. Report which checks passed and any blocker or pending human action.
