---
slug: dev-console-consolidation
title: Dev console consolidation
created: 2026-12-16
tags: dev-console,observatory,tooling
status: active
---

One console UI: apps/dev-console (Next.js + shadcn) on port 3002. Observatory (packages/moon-fleet-observatory) is API-only on 3012; every console read goes through a proxy route. Fixed: missing /api/fleet/graph proxy route broke the whole overview (Promise.all rejected on a 404 HTML page). Fixed: turbo ran three Next.js builds in parallel and exhausted memory; build now runs with --concurrency 1. Fixed: vitest had no testTimeout so a dynamically-importing test flaked at the 5s default; budget is now 15s. Contract drift came from the auth MFA contract and was fixed by exporting openapi.json.
