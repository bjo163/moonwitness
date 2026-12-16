---
slug: release-pipeline-entry-points
title: Release pipeline entry points
created: 2026-12-16
tags: ci,release,pipeline
status: active
---

GitHub only activates a workflow_run trigger from the default branch. The automatic promotion lived in dev while main still carried the tag-triggered release, so the trigger never fired and the release workflow on main would have lost the verification and the publish step on the next promotion. The workflow now answers to both: the workflow_run trigger promotes dev into main, bumps the patch version, and pushes the tag; that tag push re-enters the workflow through the tag trigger, so the verification and the publish dry run happen against the released commit. A tag pushed by hand releases the same way, and a manual dispatch releases a tag without promoting. Promoting dev into main once is what makes the trigger live.
