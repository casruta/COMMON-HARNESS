# Quick start for Codex

1. Open this repository or your project copy in a Codex cloud task. Make Node.js available in the environment. The GitHub workflow uses Node.js 24.
2. Place a project brief and other requirements inputs in `phases/phase1-requirements/inputs/` in the task checkout.
3. Send the following message in Codex.

> Follow `.agents/skills/phase1-requirements/SKILL.md`. Read the available requirements inputs, produce the Phase 1 report, and run the Codex phase gate. Stop after Phase 1 and report the result.

The first deliverable is `phases/phase1-requirements/output/requirements.md`. Save reviewed artifacts in your project branch so the next Codex task can read them. Keep internal documents and credentials in the appropriate private project workspace. This public reference repo ignores `app/` by default. For an application project, set up version control for its application source before relying on cloud tasks or CI to reproduce it.

If your Codex interface offers repository skills, select the matching skill or mention it by name. In a browser task you can always name its file as in the example.

## Phase entry points

| Phase | Codex workflow | Main deliverables under the phase's `output/` |
| --- | --- | --- |
| 1 | [Requirements](../.agents/skills/phase1-requirements/SKILL.md) | `requirements.md` |
| 2 | [Planning](../.agents/skills/phase2-planning/SKILL.md) | `plan.md` |
| 3 | [Architecture](../.agents/skills/phase3-architecture/SKILL.md) | `architecture.md` |
| 4 | [Prototyping](../.agents/skills/phase4-prototyping/SKILL.md) | `prototype-report.md` |
| 5 | [Development](../.agents/skills/phase5-development/SKILL.md) | `development-report.md`, `defensive-review.json` |
| 6 | [User testing](../.agents/skills/phase6-user-testing/SKILL.md) | `test-plan.md`, then `test-results.md` after sessions |
| 7 | [User acceptance](../.agents/skills/phase7-user-acceptance/SKILL.md) | `uat-script.md`, then `sign-off.md` after stakeholder decisions |
| 8 | [Deployment](../.agents/skills/phase8-deployment/SKILL.md) | `runbook.md`, `release-notes.md`, `defensive-review.json` |

The [supporting skills](../.agents/skills/) cover template scaffolding, documentation drift, code review, defensive security review and prose review.

## Checks and hooks

Run the phase gate from the repository root and replace the phase name as needed.

```sh
node .claude/scripts/check-step-gates.mjs phase1-requirements --codex --preflight
node .claude/scripts/check-step-gates.mjs phase1-requirements --codex
```

The preflight verifies the previous handoff or the initial input. Phase 8 preflight also runs the deployment readiness checks. The full phase gate returns a failing exit code if a check fails. Use `--json` for automation. Later application checks may need the app's dependencies and services.

The [GitHub Actions workflow](../.github/workflows/codex-harness.yml) runs the harness tests, checks the structure of committed phase outputs, and runs the full gates for deliverables changed in a pull request. It also checks documentation drift when `app/` is present. Use the workflow's manual phase selection to rerun a phase against a branch with the required files. To enforce the check at merge, require the **Codex harness checks** status on the protected branch.

For trusted local Codex projects, the [Stop hook](../.codex/hooks.json) checks output structure and reports failures back to Codex. The explicit phase commands and GitHub workflow provide the browser and CI entry points.

## Defensive review evidence

Phases 5 and 8 require a separate defensive review of the current app snapshot. Complete the [review workflow](../.agents/skills/defensive-review/SKILL.md), then run `node .agents/checks/phase-gates.mjs --fingerprint` and record the returned value in that phase's `output/defensive-review.json`. The value covers app files and excludes local environment files, key files, and common generated directories. Review fresh evidence after app files change.

The evidence file has these fields.

| Field | Required content |
| --- | --- |
| `appSha256` | Current fingerprint printed by the command |
| `reviewer` | Person or agent that performed the review |
| `checks` | Entries for `application-controls`, `dependencies`, `secret-handling`, and `deployment-config`. Each contains a `status` and an `evidence` string with references to actual checks. Use `pass` or a justified `not-applicable`. Application controls must pass. |
| `findings` | Array of findings with `id`, `severity` (`low`, `medium`, `high`, or `critical`), `status` (`open` or `resolved`), and `evidence`. Use an empty array if the review found none. |

The gate checks the report's structure and fingerprint and blocks outstanding high or critical findings. The reviewer is responsible for the accuracy of the evidence.
