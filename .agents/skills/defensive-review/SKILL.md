---
name: defensive-review
description: Review the local app's security controls and record evidence for Phase 5 or Phase 8.
---

1. Follow the [security standard](../../../.claude/standards/02-security.md) and the [evidence format](../../../docs/CODEX.md#defensive-review-evidence).
2. Review the app source, its dependency and advisory evidence, secret handling, and deployment configuration. Use static code review and normal project tests. Keep findings focused on remediation and record the evidence behind each check.
3. Fix and retest confirmed problems within scope. Record all remaining findings. A High or Critical finding blocks handoff until resolved.
4. Run `node .agents/checks/phase-gates.mjs --fingerprint` from the root after the review. Write `defensive-review.json` in the requested phase's output directory. Use actual source references or check results and report incomplete checks.
