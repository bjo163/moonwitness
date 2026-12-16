---
slug: ci-pipeline-repair
title: CI pipeline repair
created: 2026-12-16
tags: ci,tooling,contract
status: active
---

The bun migration broke the pipeline in four ways, all fixed. actions/setup-node does not support cache: bun, so every job failed at setup before running; the bun setup action already caches, so setup-node only supplies the runtime. The command line directory was not a workspace member, so the observatory package was not linked where the tests import it; it is a member now and declares its dependency. The audit and lint jobs ran before the workspace packages were built, so the contract verification could not resolve the protocol package; both build the packages first. The observatory package declared a lint script without the linter installed. The aggregate verify:foundation gate had the same ordering problem as the pipeline and now builds the packages before the contract verification too. The baseline migration now folds in the migrations it supersedes instead of leaving a fresh timestamped file behind on every bootstrap.
