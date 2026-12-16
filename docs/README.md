# MoonWitness Documentation

Canonical documentation index. Every document below is actively maintained.
Stale drafts, superseded blueprints, and generated migration artifacts are not
kept in this tree.

## Engineering foundations

| Document | Purpose |
| --- | --- |
| [CORE-PRINCIPLES.md](./CORE-PRINCIPLES.md) | Model-first engineering principles and ownership rules. |
| [PROMOTION_PATH.md](./PROMOTION_PATH.md) | Canonical `feature -> dev -> main -> release` branch strategy. |
| [GITHUB_BRANCH_PROTECTION.md](./GITHUB-BRANCH_PROTECTION.md) | Required branch protection and review rules. |
| [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md) | Pre-release, release, and post-release verification gates. |

## Architecture

| Document | Purpose |
| --- | --- |
| [architecture/ADDON-SPEC.md](./architecture/ADDON-SPEC.md) | Canonical addon package contract. |
| [architecture/ADDON-AUDIT.md](./architecture/ADDON-AUDIT.md) | Addon boundary compliance matrix. |
| [architecture/COSMIC-SERVICE-BOUNDARY.md](./architecture/COSMIC-SERVICE-BOUNDARY.md) | Optional Cosmic enrichment boundary and Mizan operating modes. |
| [architecture/X-NOMENCLATURE.md](./architecture/X-NOMENCLATURE.md) | Canonical domain naming dictionary. |
| [architecture/UI-COMPONENT-OWNERSHIP.md](./architecture/UI-COMPONENT-OWNERSHIP.md) | Shared UI primitive ownership register. |

## Operations

| Document | Purpose |
| --- | --- |
| [OPERATIONS_RUNBOOK.md](./OPERATIONS_RUNBOOK.md) | Production topology, deployment, and incident procedures. |
| [PUBLIC_CONTENT_ACCEPTANCE.md](./PUBLIC_CONTENT_ACCEPTANCE.md) | Public route data/provenance acceptance matrix. |

## Design system

| Document | Purpose |
| --- | --- |
| [MISSION-UI.md](./MISSION-UI.md) | MoonWitness OS mission console visual specification. |
| [RESEARCH-UI.md](./RESEARCH-UI.md) | Superseded by MISSION-UI.md. Retained for the reading-surface history. |

## Mizan

| Document | Purpose |
| --- | --- |
| [MIZAN-IMPLEMENTATION-CHECKLIST.md](./MIZAN-IMPLEMENTATION-CHECKLIST.md) | Mizan specification and implementation reconciliation checklist. |
| [MIZAN-REVIEW.md](./MIZAN-REVIEW.md) | Revelation-Mizan method review with scope and supersession notices. |

## Roadmap

| Document | Purpose |
| --- | --- |
| [roadmap/ROADMAP.md](./roadmap/ROADMAP.md) | Canonical high-level product and platform roadmap. |

## Time systems

| Document | Purpose |
| --- | --- |
| [TIME/AEQ.md](./TIME/AEQ.md) | Three time systems reference (global, Hijri, AEQ). |

## Repository root contracts

`AGENTS.md`, `ARCHITECTURE.md`, `DEVELOPMENT.md`, `RELEASE.md`, `SECURITY.md`,
and `CHANGELOG.md` remain at the repository root because tooling and GitHub
surface them there.
