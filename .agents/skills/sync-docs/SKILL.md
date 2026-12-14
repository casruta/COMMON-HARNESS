---
name: sync-docs
description: Check the app's routes, OpenAPI, README, and migration documentation for drift.
---

Follow the [documentation audit](../../../.claude/skills/sync-docs/SKILL.md). Run `node .claude/skills/sync-docs/check-docs-sync.mjs --root ./app` from the repository root. Correct evidence-backed drift within the requested scope and rerun the check. Report any withheld change or unresolved failure.
