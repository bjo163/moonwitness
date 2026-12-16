---
slug: ci-cache-and-build-concurrency
title: CI cache and build concurrency
created: 2026-12-16
tags: ci,tooling,nextjs
status: active
---

Two failures found while pushing on 2026-12-16. First, actions/setup-node does not support cache: bun and fails the job before it runs; the bun setup action already handles the cache, so setup-node only needs the runtime. Second, turbo ran three Next.js builds in parallel and exhausted memory, so the build script now runs with --concurrency 1. Also found that next dev and next build share the .next directory: a dev server alive during a build leaves stale .next/dev/types that TypeScript resolves to a wrong path and the build fails. Stop the dev server before building. The API writes a 276KB baseline migration into apps/api/migrations when db:bootstrap runs; it is a generated snapshot, not a curated migration.
