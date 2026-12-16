---
name: repository-evolution-audit
description: >-
  Use this skill to run a deep repository intelligence and evolution audit, producing evidence-backed
  findings and machine-executable task cards that import directly into the development plan lifecycle.
---

# Repository Evolution Audit Skill

Runs a structured, evidence-first audit of the repository and converts the result
into task cards that the development lifecycle can execute.

## Mission

Read the repository, gather external evidence, find real gaps, and emit tasks
that another engineer or coding agent can execute without repeating the
research. The audit is read-only; it never mutates the repository.

## Phase Shape

| Phase | Purpose | Output |
| --- | --- | --- |
| 0 | Intake | repository, resolved commit, focus areas |
| 1 | Research | external sources, papers, upstream trends |
| 1B | Counter-trend | evidence that challenges the current direction |
| 1C | Domain consultation | domain-specific correctness review |
| 2 | Deep dive | measured findings with exact locations |
| 3 | Domain tracks | per-domain audit passes |
| 4 | Gap analysis | competitive and architectural gaps |
| 5 | Innovation | candidate improvements worth testing |
| 6 | Leverage | reuse and consolidation opportunities |
| 7 | Task generation | task cards (§11.2 shape) |
| 8 | Roadmap | ordering: now, next, later, experiment |
| 9 | Deliverable | one self-contained report |

## Evidence Standard

Every claim carries its source. A finding without an exact location, a measured
result, or an external reference is not a finding; it is a hypothesis.

```text
path/to/file.ts:120-148   exact location
command output            measured result
https://source.url        external reference
TEST-FAIL output         reproduction
```

Unknown values stay explicitly marked as unknown rather than guessed.

## Task Card Shape

```markdown
### [TASK-ID] · Title

**Category:** Bug | Security | Architecture | Performance | DX | Product | ...
**Priority:** P0 | P1 | P2 | P3
**Type:** Fix | Refactor | Feature | Research | Experiment | Infrastructure
**Owner package/surface:** <package, app, or service>
**Confidence:** VERIFIED | SUPPORTED | INFERRED | HYPOTHESIS

**Problem**
What is wrong or missing, and the user or system impact.

**Evidence**
- exact locations and measured results

**Proposed Solution**
The concrete shape of the change.

**Implementation Scope**
Files, contracts, data, configuration, and what is explicitly out of scope.

**Acceptance Criteria**
Verifiable, falsifiable conditions.

**Dependencies**
Prerequisite task identifiers and external prerequisites.

**Validation**
The commands that prove completion.
```

## Running the Audit

The audit prompt lives at `.agents/prompt/evolution/prompt.md`. It is a
one-shot research mission prompt with a fixed section order and a self-review
gate. Use it as the execution protocol, not as a task template.

## Converting Findings Into Executable Work

The task card shape is richer than the plan contract, so the import maps the
executable fields and keeps the rest as context:

| Task card field | Plan packet field |
| --- | --- |
| `TASK-ID` | `todos[].code` |
| `Title` | `todos[].title` |
| `Owner package/surface` | `todos[].target_file` |
| `Evidence` (first line) | `todos[].evidence_required` |
| `Validation` | `todos[].validation` |
| `Dependencies` | `todos[].depends_on[]` |
| `Category`, `Priority` | `todos[].category`, `todos[].priority` |

Import the report:

```bash
node cli/mw.mjs dev plan import --file report.md --title "Audit findings"
```

The importer writes a plan that satisfies the canonical packet contract, so
the imported work is immediately executable:

```bash
bun run prompt:validate:dev        # the plan satisfies the contract
node cli/mw.mjs dev ready          # what can start now
node cli/mw.mjs dev done <task_id> # verify against the card's validation command
```

The task identifier is the one the report used, for example `T-001`. The
importer keeps it so the report and the plan stay readable together.

A validation command outside the repository allowlist is not accepted as
closing evidence, so an imported card can only close against a command the
repository actually owns. A card whose validation command is outside the
allowlist is imported without one, and the plan reports that it needs a
command before it can close.

## Canonical Source Files

- `.agents/prompt/evolution/prompt.md` — the audit execution protocol
- `cli/dev/import.mjs` — task card to plan packet conversion
- `tools/packet-schema.mjs` — canonical packet contract
- `cli/dev/checks.mjs` — validation allowlist

## Verification Command

```bash
bun run prompt:validate:dev
bun run governance:validate
bunx vitest run cli/tests/dev-import.test.ts
```
