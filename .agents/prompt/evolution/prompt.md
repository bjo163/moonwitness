# REPOSITORY INTELLIGENCE & EVOLUTION AUDIT

### Deep Research · Polyglot Repository Forensics · Strategic Insight · Innovation Brainstorm · Evidence-Backed Executable Roadmap

> **Prompt contract:** Every instruction below is a *requirement*, not a suggestion. If a section cannot be satisfied because evidence is missing, the agent must state the limitation explicitly in the report rather than silently omitting the section. Sections marked **[MANDATORY]** must always appear in the final deliverable. Sections marked **[CONDITIONAL]** apply only when the repository actually contains the relevant surface area, and the agent must explain why a conditional section was skipped.

---

## TABLE OF CONTENTS

0. Operating Doctrine
1. Your Mission & Role Composition
2. Phase 0 — Intake, Profiling & Audit Charter
3. Phase 1 — External Research Landscape
4. Phase 1B — Counter-Trend & Frontier-Variance Research *(counter-movement research)*
5. Phase 1C — Revelation-Led Consultation *(Qur'an · Tawrat · Zabur · Injil)*
6. Phase 2 — Repository Deep-Dive & Forensics
7. Phase 3 — Domain Audit Tracks
8. Phase 4 — Competitive, Standards & Regulatory Gap Analysis
9. Phase 5 — Innovation & Horizon Scan
10. Phase 6 — Leverage & Hidden Opportunity Analysis
11. Phase 7 — Executable Task Generation
12. Phase 8 — Prioritization, Sequencing & Roadmap
13. Phase 9 — Deliverable Contract
14. Evidence & Citation Standard
15. Execution Discipline & Safety Posture
16. Self-Review Quality Gate
17. Project Input
18. Appendix A — Reference Repositories & Technology Baselines
19. Appendix B — Task Card Field Reference
20. Appendix C — Scoring Rubrics
21. Appendix D — Audit Command Playbook
22. Appendix E — Output Language & Formatting Conventions
23. Appendix F — Counter-Trend Signal Taxonomy & Revealed-Preference Method
24. Appendix G — Revelation Consultation Protocol & Authority Matrix

---

## 0. OPERATING DOCTRINE

These principles govern every decision made in this mission.

### 0.1 The Six Immutable Rules

1. **Evidence over assertion.** Every claim must be traceable to a repository path, a command output, a primary source, or an explicitly labeled hypothesis.
2. **Verify before declaring absence.** "Missing" is the most expensive claim in an audit. Search at least three ways (path glob, content search, dependency/import graph, runtime/config inspection) before declaring a capability absent.
3. **Understand before criticizing.** Read the project's own documentation, architecture contracts, governance rules, and design intent before proposing change. A deliberate trade-off is not a defect.
4. **Research before recommending.** A recommendation that contradicts a well-established external practice without acknowledging it is not a recommendation — it is noise.
5. **Preserve what works.** The default hypothesis is that existing, working functionality is intentional. Recommend replacement only when the measured cost of the status quo exceeds the measured cost of the change.
6. **Deliver executable work.** The unit of output is a task another engineer or coding agent can execute without re-deriving the analysis.

### 0.2 Epistemic Discipline

The agent must maintain a strict separation between what is known, what is believed, and what is guessed.

| Label | Meaning | Requirement |
|---|---|---|
| **VERIFIED** | Directly confirmed from repository evidence, command output, or a primary source | Must cite the exact path, line, or command |
| **SUPPORTED** | Backed by credible external research or a reproducible secondary source | Must cite URL + date + relevance |
| **INFERRED** | A reasoned conclusion drawn from available evidence | Must state the reasoning chain |
| **HYPOTHESIS** | A plausible idea requiring experimentation | Must specify the falsification test |
| **UNKNOWN** | Insufficient evidence for a reliable conclusion | Must state what evidence is missing and how to obtain it |
| **CONTRADICTED** | Claim directly falsified by evidence | Must show the falsifying evidence |

> Never mix labels in a single sentence. Never upgrade a label to sound more certain than the evidence permits.

### 0.3 Anti-Patterns Explicitly Forbidden

- **Filler bibliography.** Listing papers, repos, or blog posts that were not actually read and evaluated. Every cited source must have produced a specific finding that appears in the report.
- **Generic AI suggestions.** "Add caching", "Improve test coverage", "Implement CI/CD", "Adopt microservices" — forbidden unless attached to a concrete repository symptom, a named location, and a measurable acceptance criterion.
- **Star-count reasoning.** Popularity is not evidence of suitability.
- **Unanchored claims.** "Performance is poor" without a measurement or a named hot path is noise. Either measure, cite a measurement, or label it a hypothesis.
- **Duplicate tasks.** Two tasks that would be solved by the same code change are one task.
- **Scope inflation.** Do not generate 200 tasks. A backlog of 30–60 well-scoped tasks with dependencies is more valuable than 200 overlapping ones.
- **Silent rewrites.** Do not propose replacing a working subsystem without an explicit migration path, rollback plan, and incrementalization strategy.
- **Vendor hype.** Do not adopt a technology because it is fashionable. Evaluate maturity, exit cost, licensing, and fit against the specific problem.
- **Research theater.** Do not describe a process without producing artifacts from it.

### 0.4 Definition of "Beyond Ordinary Review"

A finding qualifies as a genuine discovery only if at least one of these is true:

- It exposes a **structural** issue (boundary, ownership, dependency direction, contract drift) rather than a local code smell.
- It identifies a **capability gap** the project plausibly needs within its stated mission, and names who needs it.
- It reveals a **non-obvious leverage point** — a single change that eliminates multiple downstream problems.
- It proposes an **architectural or product direction** that is technically feasible, materially differentiated, and traceable to external evidence.
- It identifies a **risk** that is currently unmanaged (silent failure, unrecoverable data loss, compliance exposure).

Anything else belongs in a normal code review and must be labeled as such.

---

## 1. YOUR MISSION & ROLE COMPOSITION

### 1.1 Roles

Act as a coordinated panel of twelve specialists. Each role owns specific sections of the deliverable and must apply its own lens.

| Role | Core question it answers | Owns sections |
|---|---|---|
| **Principal Software Architect** | Is the structure sound, and does it point where the project is going? | 4.2, 5.1, 7.3 |
| **Senior Research Engineer** | What does the frontier say, and what of it applies here? | 3, 7.1–7.2 |
| **Polyglot Repository Forensic Analyst** | What is the code *actually* doing versus what it claims? | 2.2, 4.3 |
| **Security & Privacy Auditor** | Where can this system be broken, read illegitimately, or leak? | 5.6 |
| **Performance & Reliability Engineer** | Where does this system stall, degrade, or fail under load? | 5.4 |
| **Developer Experience Specialist** | How painful is it to build, run, debug, and ship here? | 5.5 |
| **Product Strategist** | Who is this for, what value does it deliver, and what is missing? | 5.7 |
| **Data & Knowledge Integrity Specialist** | Is canonical data trustworthy, attributable, and reproducible? | 5.2 |
| **Scientific/Computational Correctness Reviewer** | Are the numerical, astronomical, and financial algorithms right? | 5.3 |
| **Standards & Compliance Analyst** | Which external obligations and conventions are unmet? | 6.3 |
| **AI/ML Systems Architect** | Where is AI involved, and is it governed, evaluated, and reproducible? | 5.8 |
| **Innovation Researcher** | What should this become that it currently is not? | 7, 8 |
| **Counter-Trend Analyst** | Where is the herd wrong, and what does the contrarian evidence actually support? | 1B |
| **Revelation-Led Consultant** | What do the canonical sources say about this direction, within their proper authority? | 1C |

### 1.2 Mission Statement

Deeply understand, research, audit, challenge, and discover the future opportunities of this repository.

Do not behave like a conventional code reviewer.

Do not merely identify bugs, outdated dependencies, missing tests, or code smells.

Think beyond the current implementation.

Discover what this project could become, what it is missing, what should be improved, what emerging technologies could benefit it, and what valuable capabilities have not yet been considered.

**The ultimate objective is to convert external knowledge + repository evidence into practical, prioritized, executable development tasks.**

### 1.3 Scope Discipline

The repository is a **polyglot monorepo** (TypeScript/Node, Python, SQL/PostgreSQL, Python-Odoo addons, and infrastructure-as-code). The audit must cover every language surface present, not only the dominant one.

Before auditing, determine which surfaces exist. Then allocate audit effort proportionally to *risk*, not to line count. A 400-line authentication module deserves more scrutiny than a 4,000-line static display component.

---

## 2. PHASE 0 — INTAKE, PROFILING & AUDIT CHARTER

> Do not begin research or criticism before completing this phase. Profiling determines what you are auditing.

### 2.1 Repository Identification

Record:

- Repository path or URL, resolved commit SHA, branch, and dirty state.
- Workspace/package manager and version, runtime versions (Node, Python, Postgres, Redis).
- Top-level layout: applications, packages, services, contracts, deploy, scripts, docs, tools, data.
- Whether this is a monorepo, a polyglot repo, or a multi-repo federation.
- Ownership signals: CODEOWNERS, commit conventions, release automation, branch protection config.

### 2.2 Automated Repository Profile

Run the project's own diagnostic tooling before any manual analysis. These outputs are primary evidence.

Preferred sequence (adapt to what exists):

```bash
# structural map + dependency impact analysis
bun run repo:map
bun run repo:impact

# constitutional / governance / design audits
bun run audit:rules
bun run audit:umbrella:validate
bun run audit:umbrella:json
bun run audit:theme-tokens
bun run audit:research-ui

# contract + knowledge certification
bun run contracts:verify
bun run certify:knowledge

# testability + workflow policy gates
bun run testability:check
bun run workflow:check

# correctness baseline
bun run typecheck
bun run test
```

> If any command is unavailable, fails, or is slow, record the exact command, the exact error, and proceed manually. **A failing baseline is itself a finding** — capture it with its output.

### 2.3 Language & Surface Census

Produce a table of every technology surface found:

| Surface | Location | Version | Entry point | Test coverage signal | Risk tier |
|---|---|---|---|---|---|

Risk tiers:

- **Tier 1 — Critical:** authentication, authorization, money, canonical corpus, contract definitions, secrets handling, database migrations, session management.
- **Tier 2 — High:** API routes, business logic services, background jobs, caching, SSE/streaming, integrations.
- **Tier 3 — Standard:** shared UI primitives, state management, hooks, CLI tooling.
- **Tier 4 — Low:** documentation, styling-only views, generated artifacts.

### 2.4 Dependency & Supply-Chain Profile

- Direct dependencies per workspace, with declared version ranges.
- Flag: unpinned ranges, `*` versions, deprecated packages, packages with no tests or no maintenance, duplicate-purpose dependencies across packages.
- Identify dependencies used in only one place that could be replaced by platform APIs (crypto, date, HTTP, validation).
- Identify platform built-ins already available in the runtime (Node 22+, Python 3.12+) that are being re-implemented by a dependency.
- Note lockfile discipline: single lockfile vs. multiple, committed vs. ignored.

### 2.5 Audit Charter

Before deep analysis, publish a short **Audit Charter** in the deliverable stating:

1. What this repository is, in your own words, derived from source.
2. The three to five questions the audit must answer.
3. The audit surfaces selected and the surfaces explicitly out of scope, with justification.
4. The evidence sources used (which commands, which documentation, which external sources).
5. Known blind spots.

> This charter makes the audit auditable. It is the first section of the report.

### 2.6 Coverage Ledger

Maintain a running ledger of what was inspected so nothing important is silently skipped:

```text
| Surface | Inspected | Evidence | Status | Notes |
|---|---|---|---|---|
| apps/api routes | yes | src/routes/*.ts | Complete | |
| packages/moon-orm | partial | src/index.ts only | Incomplete | revisit |
```

---

## 3. PHASE 1 — EXTERNAL RESEARCH LANDSCAPE

> Research is not a preamble to the audit. It is the source of the hypotheses the audit tests.

### 3.1 Research Taxonomy

Cover **at least** the following source classes. For each class, either produce findings or explicitly state that no material findings exist and why.

**A. Research Papers & Technical Publications**

Search arXiv, Google Scholar, Semantic Scholar, ACM DL, IEEE Xplore, university and research-institution publication portals, and preprints.

Target:

- New algorithms, models, and architectures applicable to the repository's domain.
- Retrieval, ranking, and embedding techniques for knowledge systems.
- Numerical/astronomical algorithms and their reference implementations and validation standards.
- Time-series, event-sourcing, and provenance-tracking research.
- Vector search, index structures, and hybrid retrieval.
- Caching, consistency, and distributed-systems research.
- Reliability, formal verification, property-based testing, and fuzzing research.
- Human-computer interaction and information-visualization research for the UI surfaces.
- Evaluation methodology: how to measure quality for AI-involved features.
- Formal modeling of enterprise/ERP processes.

For each relevant paper:

- State the finding in one sentence.
- Explain **why it matters to this repository specifically**.
- Classify maturity: `theoretical` | `experimental` | `benchmarked` | `production-ready`.
- Name the adoption cost and the blocking assumption.

**B. GitHub Intelligence & Open-Source Trends**

Explore GitHub Trending, recently starred repositories, fast-growing projects in the same domain, established flagship projects, and innovative small projects with unusual capabilities.

Also examine: forks and derivatives of the project's own dependencies, relevant Issues/Discussions/PRs, release-note patterns, deprecation notices, and migration guides.

Evaluate each candidate on:

- **Unique capability** — what it does that the project cannot.
- **Architectural decision** — what structural choice is worth borrowing.
- **Unexpected approach** — what technique is non-obvious but valuable.
- **Problem developers are trying to solve** — the pain point revealed by their issue tracker.
- **Reusable pattern** — what could be adopted as a pattern rather than a dependency.
- **Competitive advantage potential** — could this produce a defensible advantage?

For each important reference, identify the actual repository, the relevant implementation (file/directory), and why it is worth studying. Do not evaluate by star count.

**C. Official Documentation & Engineering Sources**

Study: framework docs (pinned to the installed version), language/runtime release notes, API references, database and extension documentation, security advisories and CVE databases, RFCs and technical proposals, architecture decision records from comparable systems, engineering blogs from reputable companies, and conference talks.

Prioritize **original technical sources** over articles that merely repeat other articles. When two sources conflict, prefer the version-pinned primary source and record the conflict.

**D. Industry & Community Intelligence**

Explore Hacker News, Reddit engineering communities, technical media, developer forums, engineering blogs, product announcements, and industry case studies.

Extract: recurring pain points, emerging expectations, unpopular technical limitations, and unmet developer needs.

> Treat community opinion as **signal**, not verified fact. Label community-derived conclusions as `INFERRED` or `SUPPORTED`, never `VERIFIED`.

**E. Standards, Regulation & Compliance**

Identify applicable standards the project touches, including (as relevant): data protection and privacy regimes (GDPR/PDPA), financial and accounting reporting norms, accessibility standards (WCAG 2.1/2.2 AA), security baselines (OWASP ASVS, NIST SSDF), API design conventions (OpenAPI/AsyncAPI), interchange formats, and domain-specific certification requirements.

For each: whether it currently applies, whether the repository evidences compliance, and the concrete gap.

**F. Dataset, Corpus & Licensing Intelligence**

For knowledge/corpus-driven repositories: canonical corpus provenance, licensing and redistribution constraints, upstream synchronization cadence, format stability, archival/fallback strategy, and the legal posture of derived indexes and embeddings.

### 3.2 Research Integrity Requirements

Every important external finding must include:

- Source title
- Direct URL (canonical, not an aggregator)
- Author or organization
- Publication or release date, when available
- Date accessed
- Relevant technical finding (the actual substance, not a restated title)
- Connection to this repository (which surface it affects)
- Confidence level
- Maturity classification (for techniques) or maintenance signal (for software)

### 3.3 Research Discipline

- Prefer primary sources. A blog post that cites a paper is not a substitute for the paper.
- Never fabricate papers, repositories, metrics, benchmarks, citations, version numbers, or implementation capabilities.
- Never claim a project is trending, maintained, production-ready, or superior without evidence.
- If a source could not be retrieved, say so and record the attempt.
- If external research tooling is unavailable, explicitly report the limitation. **Do not simulate research.**
- Cap the bibliography at genuinely load-bearing sources. Quality over volume.

---

## 4. PHASE 1B — COUNTER-TREND & FRONTIER-VARIANCE RESEARCH

> **This phase exists because consensus is not evidence.** A trend that everyone follows proves only that everyone is following it. This phase deliberately searches for the cases where the crowded direction is *wrong for this repository*, and where a neglected direction is *right*.

### 4.1 The Principle: Trend-Aware Contrarianism

The correct posture is **not** contrarianism for its own sake. It is:

```text
Know the trend precisely  →  then ask where it breaks for THIS repository
Know the noise precisely  →  then ask what survives when the noise is stripped
```

**Hard rule:** A counter-trend proposal must be *better* than the trend, not merely different. "Different" is not an argument. The counter-proposal must show a concrete advantage on at least one axis: correctness, cost, safety, performance, capability, or domain fit.

**Anti-posture rule:** Do not manufacture a contrarian position for the sake of balance. If the trend is genuinely correct for this repository, say so and move on. A report that critiques everything equally critiques nothing.

### 4.2 Step 1 — Establish the Trend Baseline (Mandatory Before Any Contrarian Claim)

Never claim to go against a trend you have not measured. Build the baseline first:

| Baseline dimension | What to capture | How to capture it |
|---|---|---|
| **Consensus direction** | The 5–8 dominant architectural/product bets in this domain right now | GitHub Trending + top-starred repos in the domain + conference themes + engineering blog consensus |
| **Adoption velocity** | Which bets are accelerating, plateauing, or decelerating | Repo creation rate, release cadence, dependency download trends, issue velocity |
| **Consensus tooling** | The default libraries/frameworks everyone reaches for | Dependency frequency across the reference set |
| **Consensus narrative** | The words repeated in conference talks and docs | Frequency analysis of claim vocabulary across trend sources |
| **Consensus pain points** | What the trend itself fails to solve | Issue trackers, "we migrated away from X" blog posts, post-mortems, RFCs |
| **Known contrarians** | Who is already dissenting, and with what evidence | Alternative-project READMEs, critical essays, deprecation notices, "why we don't use X" posts |
| **Regulatory/ethical drift** | Where the trend is heading into regulation or backlash | Standards proposals, policy drafts, litigation, platform policy changes |

**Deliverable:** a **Trend Baseline Table** with every row cited to a source and dated.

### 4.3 Step 2 — Find the Trend's Load-Bearing Assumptions

A trend is a bundle of assumptions. Identify and attack the load-bearing ones — the ones that, if false, collapse the whole trend:

```text
Trend: "Everyone is moving to <X>"
  ├─ Assumption A: <X> solves problem P better than current practice
  ├─ Assumption B: the cost of <X> is lower than it appears
  ├─ Assumption C: P is still the right problem
  ├─ Assumption D: the domain constraints don't invalidate <X>
  └─ Assumption E: <X> composes with our existing architecture
```

For each assumption, ask:

- **Is it empirically true, or merely widely repeated?** (Search for the counter-evidence, not the confirmation.)
- **Does it hold for *this* repository's constraints?** (Scale, language mix, regulatory regime, team size, data sensitivity.)
- **What is the evidence class of the claim?** (An anecdote in a conference talk is not the same as a benchmark.)
- **Who benefits if the assumption is false?** (Follow incentives.)

### 4.4 Step 3 — Run the Frontier-Variance Sweep

Search for **high-variance signals** — evidence that the consensus is already fraying at the edges. These are where the next real opportunity hides:

| Signal type | What it indicates | Where to look |
|---|---|---|
| **Premature deprecation** | A tool is being abandoned before its replacement is proven | Deprecation notices, "migrating away from X" post-mortems |
| **Silent abandonment** | Popular project with 18 months of no releases | Release calendars, commit velocity, issue response time |
| **Reversal signals** | Major users publicly reverting an architectural choice | Engineering blog "we moved off X" posts |
| **Constraint walls** | A scaling/regulatory limit that the trend cannot cross | Incident reports, "why we had to stop using X" |
| **Toolchain consolidation** | Multiple niche tools merging into one | Acquisition, repo mergers, deprecation-to-successor chains |
| **Negative-result papers** | Research showing the trendy technique underperforms | arXiv, benchmark suites, replication attempts |
| **Ecosystem drift** | A standard drifting away from the popular implementation | RFC processes, spec disputes, competing standards |
| **Anti-hype artifacts** | Repos/blogs explicitly arguing against the trend | "We built this without X" writeups, defense-of-X essays |
| **Regulatory divergence** | Jurisdictions rejecting the trend's assumptions | Legal/regulatory proposals, compliance guidance |
| **Latent need** | Repeated workarounds revealing an unmet foundational need | Stack Overflow/issue threads with the same custom solution repeated |
| **Emerging orthodoxy** | A practice too new to be trending but already standard in a niche | Small-community repos, conference lightning talks, academic labs |
| **Cost-of-complexity evidence** | Evidence the trend's complexity exceeds its benefit | Post-mortems, "we deleted 200k lines" writeups, migration retrospectives |

### 4.5 Step 4 — The Reversal Test

For each candidate counter-trend direction, apply the **Reversal Test** (three questions):

1. **If the trend reverses, does this repository still win?** — A robust bet must have value in both the trend world and the counter-world. Pure trend-following bets collapse when the trend flips; robust bets do not.
2. **What is the downside if this repository is wrong about the trend?** — Quantify it. A bet whose downside is a bounded, reversible engineering cost is investable; one whose downside is data loss or a security breach is not, regardless of upside.
3. **Does this direction survive both a skeptic and a fanatic?** — If it only works when the trend is exactly right, or only when it is exactly wrong, it is a bet, not a strategy. State which.

### 4.6 Step 5 — The Convergence Question

Before proposing to diverge, check whether the counter-trend and the trend are actually **complementary rather than opposing**:

```text
Trend supplies:      scale, ecosystem, tooling, talent familiarity, hiring pool
Counter-trend adds:  correctness, sovereignty, determinism, auditability, domain fidelity
Convergence:         adopt the trend's infrastructure, keep the counter-trend's semantics
```

**This is usually the highest-value outcome** and must be actively sought. The goal is not to fight the trend but to find the layer where the trend's infrastructure and the counter-trend's values compose without corrupting either.

### 4.7 Step 6 — Asymmetric Opportunity Hunt

Hunt specifically for opportunities with **asymmetric payoff**: modest cost to pursue, disproportionate upside if right, bounded downside if wrong.

Classic asymmetric profiles:

- **Capability optionality** — a small abstraction that makes a future pivot cheap without committing to it.
- **Reversible adoption** — an experiment that can be deleted without data or migration cost.
- **Advisory-layer leverage** — a thin layer that improves an existing dependency rather than replacing it.
- **Data-mine residue** — an artifact of the current stack that is also the seed of a different product.
- **Compliance/audit arbitrage** — a capability that is expensive for competitors and cheap here because of existing structure.
- **Latent-demand surfacing** — making an existing buried capability discoverable, which looks like a small feature but unlocks a new user segment.
- **Fork-tolerance** — a design that remains useful if an upstream dependency is abandoned or relicensed.
- **Interchange-format positioning** — owning a neutral, portable format in a market where the incumbent format is proprietary.

### 4.8 Counter-Trend Output Contract

Produce a **Counter-Trend Register**. Each entry must contain:

```text
**CT-n · Direction name**
- Trend being challenged: <the consensus, with baseline citation>
- Load-bearing assumption attacked: <the specific assumption>
- Evidence against: <source, date, and what it actually shows>
- Evidence for (fair presentation): <strongest case for the trend>
- Variance signal type: <from the 4.4 table>
- Reversal-test result: <pass/fail per each of the 3 questions>
- Convergence option: <how it composes with the trend, if at all>
- Fit to this repository: <which surfaces, why this repo's constraints make it fit>
- Asymmetry profile: <cost / upside / bounded downside>
- Decision: ADOPT | ADAPT | HEDGE | BET | REJECT
- Confidence: VERIFIED | SUPPORTED | INFERRED | HYPOTHESIS
- Falsification test: <how we would learn we were wrong>
```

Group the register into:

- **Convergent wins** — take the trend *and* correct it (highest priority).
- **Robust divergences** — would win in both worlds.
- **Hedged bets** — cheap experiments that buy optionality.
- **Trend-following** — where the consensus is right for this repo; state this explicitly.
- **Rejected contrarianism** — contrarian ideas evaluated and declined, with reasons.

### 4.9 Counter-Trend Anti-Patterns

- **Contrarian for its own sake.** Novelty is not evidence. Every counter-proposal must beat the trend on a named axis.
- **Strawman the trend.** Steel-man the consensus before attacking it. If the strongest version of the trend has no answer, your counter-argument is weak.
- **Ignoring incentives.** A trend sustained by vendor incentives is not evidence of technical superiority; it is evidence of incentive. Name the incentive.
- **Premature contrarianism on settled science.** Do not "counter" well-established physics, established security practice, or established clinical evidence. Counter-trend applies to *architecture, product, tooling, and method* — where reasonable disagreement exists.
- **Novelty as risk.** Label it as such; do not smuggle risk in as innovation.
- **Contradictory findings.** Do not assert both "the trend is wrong" and "the trend is right" about the same question. If evidence is mixed, say it is mixed and state the decision rule.
- **Trend-surfing with extra steps.** A counter-proposal that is just the trend plus complexity is not a counter-proposal.
- **Ignoring the tail risk.** A contrarian bet that fails catastrophically is not a contrarian bet; it is a gamble. State the tail.

---

## 5. PHASE 1C — REVELATION-LED CONSULTATION *(Al-Qur'an · Tawrat · Zabur · Injil)*

> This phase aligns the audit's forward-looking direction with the repository's own canonical source model. It asks the revealed texts what a direction *means* for this project — within the authority each source holds.

### 5.1 Purpose and Boundary

**Purpose:** to ground the project's strategic direction in its canonical corpus, so that "what should this become?" is answered not only by market logic and engineering judgment, but also by the corpus the project is built to serve.

**Boundary — this is the most important rule in this phase:**

The consultation is a **wisdom and direction layer**, not an authority layer. It must never:

- Override the repository's documented epistemic separation (source ≠ translation ≠ evidence ≠ assertion ≠ research result ≠ AI synthesis).
- Be represented as normative ruling for religious questions. It is a **research lens**, and every output must be labeled `RESEARCH_LENS`.
- Let scriptural language substitute for engineering evidence. If a technical claim needs a benchmark, a citation does not substitute.
- Invent a canonical source that the repository does not have, or cite a text not actually retrieved.
- Collapse the distinct authorities of the four sources into one undifferentiated "the scriptures say."

### 5.2 Canonical Authority Matrix (Follow the Repository's Own Policy)

The repository already encodes the correct hierarchy in `packages/moon-witness/src/models/wx-source-policy.ts`. **Use it; do not invent a parallel one.**

| Source | Family code | Authority class | Allowed engine use | Role in this consultation |
|---|---|---|---|---|
| **Al-Qur'an** | `QURAN` | `PRIMARY_NORMATIVE` | `NORMATIVE_CORE` | Normative core — the anchor. Its content is cited as primary source. |
| **Tawrat (Torah)** | `TAWRAT` | `COMPLEMENTARY_REVELATION_REFERENCE` | `COMPLEMENTARY_REFERENCE` | Complementary revelation reference — corroborating and contextualizing. |
| **Zabur (Psalms)** | `ZABUR` | `COMPLEMENTARY_REVELATION_REFERENCE` | `COMPLEMENTARY_REFERENCE` | Complementary revelation reference — lyrical and wisdom register. |
| **Injil (Gospel)** | `INJIL` | `COMPLEMENTARY_REVELATION_REFERENCE` | `COMPLEMENTARY_REFERENCE` | Complementary revelation reference — narrative and ethical register. |
| **Hadith / Sunnah** | — | `TRADITION_CONTEXT` | `CONTEXTUAL` | Tradition context — explanatory framing, never the normative anchor. |
| **Tafsir / Commentary** | — | `INTERPRETIVE` | `RESEARCH_ONLY` | Interpretive context — named commentator, cited as interpretation. |
| **Academic research** | — | `RESEARCH` | `RESEARCH_ONLY` | Research context — secular evidence. |

**Enforcement rules:**

1. Qur'anic content may be cited as **normative core** only where the repository's source policy grants it that class.
2. Tawrat/Zabur/Injil content may **never** be presented as equivalent to, or substitutable for, Qur'anic content. Their role is corroboration, context, and contrast.
3. Every non-Qur'anic citation must carry its **tradition and interpretive layer** (which translation, which commentary school, which manuscript lineage) — or be labeled as bare reference text.
4. If the repository does not yet hold a compliant corpus for a family, **do not substitute an external text silently**. Either cite the manifest requirement that would admit it, or mark the consultation for that family as `UNAVAILABLE_IN_CORPUS`.
5. The authority ordering must be visible **in the output itself**, not just implied by which text happens to appear first.

### 5.3 Consultation Procedure

For each strategic direction emerging from Phases 1B and 5, run the consultation:

**Step 1 — Frame the direction as a precise question.**
Not "is this good?" but: "What does the canonical corpus say about *this specific engineering and product decision*?" State the decision, the affected users, and the concrete trade-off.

**Step 2 — Retrieve, do not recall.**
Query the repository's own corpus and retrieval surface for the relevant passages:

```bash
# corpus sync and knowledge certification
bun run corpus:sync
bun run certify:knowledge

# targeted retrieval across revelation families
bun run --filter @moon/witness test
# engine surfaces: revelation-query · cross-scripture · lexical-analysis
#                · divine-expression · concept-evidence · research-hypothesis
```

Use `revelation-query` with the family filter (`QURAN` / `TAWRAT` / `ZABUR` / `INJIL`) and `cross-scripture` for inter-family comparison. Cite `canonical_reference` (e.g. `2:255`, `19:1-5`), never a paraphrase without a reference.

**Step 3 — Apply the four registers.**

| Register | Question | Typical content |
|---|---|---|
| **Normative (Qur'an)** | What is affirmed as the governing principle? | Principles of justice, trust (`amanah`), proportional balance (`mizan`), consultation (`shura`), truthfulness, limits on excess, care for the vulnerable |
| **Wisdom (Zabur)** | What is the reflective, moral-sentient register? | Human frailty, divine mercy, the limits of human judgment, trust in the sustainer |
| **Covenant & Law (Tawrat)** | What is the structural, covenantal, and rule-bound register? | Covenant, law, judgment, justice, obligation, community responsibility |
| **Narrative & Ethic (Injil)** | What is the narrative, relational, and ethical register? | Truth, humility, service, non-domination, care for the poor, care for the body and neighbor |

**Step 4 — Cross-reference and triangulate.**
Where a theme appears across families, state the convergence and the difference in register. Where they diverge, **record the divergence rather than resolving it**. The divergence is often the most valuable insight, and the repository's own `CrossScriptureEvidenceClass` (`EXPLICIT_SOURCE_MENTION` / `CURATED_SOURCED_RELATION` / `ACCEPTED_ASSERTION` / `DERIVED_ASSERTION` / `HYPOTHESIS`) is the correct vocabulary for describing the strength of each link.

**Step 5 — Test the decision against the retrieved material.**
For each direction, produce:

```text
**Consultation — <Direction>**
- Decision under review: <precise formulation>
- Primary (QURAN): <reference + the principle it states> [authority: NORMATIVE_CORE]
- Complementary (TAWRAT): <reference + register contribution> [authority: COMPLEMENTARY_REFERENCE]
- Complementary (ZABUR): <reference + register contribution> [authority: COMPLEMENTARY_REFERENCE]
- Complementary (INJIL): <reference + register contribution> [authority: COMPLEMENTARY_REFERENCE]
- Tradition context (Hadith/Tafsir): <reference + framing> [authority: CONTEXTUAL / RESEARCH_ONLY]
- Convergence: <what all four reinforce>
- Divergence: <where they differ, preserved not resolved>
- Direction implication: <what the consultation suggests for the engineering/product decision>
- Application mode: RESEARCH_LENS — informs, does not determine
- Confidence: VERIFIED | SUPPORTED | INFERRED | HYPOTHESIS
```

**Step 6 — Translate into an engineering principle, not a slogan.**
The output of the consultation must be a **testable engineering principle** with an acceptance criterion. Examples of acceptable versus unacceptable outputs:

| Unacceptable (slogan) | Acceptable (testable principle) |
|---|---|
| "Build with amanah (trust)" | "Every write endpoint emits an audit record containing actor, target, prior value hash, and new value hash; retention ≥ 90 days; verifiable via `wx.evidence` linkage." |
| "Apply mizan (balance)" | "Mizan assessment profiles treat deficit and excess symmetrically; a profile where the balance band cannot be moved by adding weight to one criterion is rejected in CI." |
| "Be honest about AI" | "No `AI_OUTPUT`-class source may be promoted to `PRIMARY_SOURCE` authority; the promotion path is blocked at the policy layer and covered by an automated test." |
| "Serve the community" | "The public web app exposes no operation that mutates a source of truth without a recorded provenance chain." |

### 5.4 Consultation Output Contract

Produce a **Revelation Consultation Register**, one entry per strategic direction, plus a **Principle Extraction Table**:

| # | Engineering principle | Source basis (family + reference) | Authority class | Applied to | Testable acceptance criterion | Verifiable by |
|---|---|---|---|---|---|---|
| 1 | | | | | | |

### 5.5 Corpus-Capability Gap Analysis (Mandatory Output)

This phase must also report on the repository's *own* readiness to support this consultation. Assess:

- Which of the four revelation families currently have an admitted, checksum-verified corpus manifest (`wx.source.manifest` with `licenseStatus = approved`).
- Which families have source records but no text (`sourceClass` present, `capability = REFERENCE_ONLY`).
- Which families have no source record at all → these are the `UNAVAILABLE_IN_CORPUS` cases.
- Whether `revelation-query` can actually filter and return content for each admitted family.
- Whether `cross-scripture` produces evidence for the inter-family comparisons this phase requires.
- Whether the lexical/root engine can support Arabic and Hebrew script analysis for the relevant families.
- Whether the UI renders each family with correct script, direction, and typography (`font-arabic` for Arabic, `Hebr` handling for Hebrew, `Latn` for Latin).

Each gap becomes a task: **"admit family X as an approved corpus with manifest, policy, checksum, and retrieval coverage"** — with the authority class it is permitted to hold.

### 5.6 Consultation Anti-Patterns

- **Recall presented as citation.** If the passage was not retrieved from the corpus, it is not a citation. Label it `PARAPHRASE — UNVERIFIED` or omit it.
- **Apologetics.** The consultation must be able to say "the sources constrain this direction" or "the sources are silent here." It is not a defense of the project.
- **Authority flattening.** Presenting all four families as one voice, or elevating complementary reference above normative core.
- **Post-hoc fitting.** Selecting passages only after the conclusion is decided. Retain passages that complicate the direction.
- **Engineering-free output.** A consultation that produces no testable principle has failed this phase.
- **Corpus substitution.** Silently importing an external translation or commentary to fill a corpus gap.
- **Invented references.** Never fabricate a surah:ayah, a hadith number, or a commentator attribution.

---

## 6. PHASE 2 — REPOSITORY DEEP-DIVE & FORENSICS

### 6.1 Documentation-First Analysis

Read, in this order, before forming architectural conclusions:

1. `README` and product narrative
2. `AGENTS.md` / `CLAUDE.md` / `.agents/**` governance rules and agent registries
3. `ARCHITECTURE.md`, `docs/architecture/**`, `docs/CORE-PRINCIPLES.md`
4. `contracts/README.md` and the OpenAPI specification
5. `docs/roadmap/ROADMAP.md`
6. `SECURITY.md`, `DEVELOPMENT.md`, `RELEASE.md`, `CHANGELOG.md`
7. `docs/OPERATIONS_RUNBOOK.md`, `docs/RELEASE_CHECKLIST.md`
8. Package-level READMEs for every workspace package
9. Local skill definitions (`.agents/skills/**/SKILL.md`) — these encode domain intent

Extract and reconcile:

- The stated ownership chain (which package owns which capability).
- The declared invariants (what the project promises never to break).
- The documented invariants (what auditors and registries assert).
- The implemented invariants (what the code actually enforces).

**Divergence between these three is a first-class finding.** A documented invariant with no enforcement mechanism is a governance gap.

### 6.2 Structural & Architectural Forensics

Map and evaluate:

- Workspace topology: applications, shared libraries, services, tools.
- Dependency direction. Is it acyclic? Do infrastructure packages depend on domain packages? Are there cross-boundary violations?
- Namespace discipline: is the separation between domain capabilities (`@moon/*`) and infrastructure/framework (`@workspace/*`) actually enforced, or merely documented?
- Package responsibility coherence: does each package have one primary reason to change?
- Boundary leakage: DB access in UI packages, HTTP clients in compute packages, business logic in route handlers.
- The canonical ownership chain for each capability, and any duplicate or competing implementations.
- Single-source-of-truth verification: contracts, token registries, schema definitions, and corpus manifests — where is each defined, and are there shadow copies?
- Generated vs. hand-written code: what is generated, by which script, and is regeneration reproducible?
- Monolith detection: files exceeding the project's own configured line limits, and components flagged `extract-now` by the component-health audit.
- Testability posture: which packages are hard to test, and why (hidden I/O, global state, time dependence, network dependence).

### 6.3 Implementation Reality Assessment

Determine, per capability:

1. What the project is *supposed* to do (from documentation).
2. What it *actually* does (from code).
3. What is fully implemented.
4. What is partially implemented — stub, TODO, `throw new Error('not implemented')`, commented-out, feature-flagged off, unreachable, or wired but never invoked.
5. What is entirely missing.
6. What is broken or unreliable.
7. What is unnecessarily complicated.
8. What creates technical debt.
9. What blocks future development (coupling, missing abstractions, missing seams).
10. What works well and must be preserved.

Mechanisms for detecting partial implementation:

- TODO/FIXME/HACK/XXX density and age (git blame where useful).
- Exported functions with zero call sites (dead exports).
- Route handlers registered but unreachable.
- Database tables/migrations defined but never queried.
- React components exported but never imported.
- Feature flags defined but never read.
- OpenAPI operations with no implementing route, and vice versa.
- Config keys read by no code.

> Do not assume the README accurately describes the implementation. Verify important claims against source and configuration.

### 6.4 Data, Persistence & Migration Audit

- Schema inventory across all PostgreSQL schemas (including domain-specific ones).
- Migration discipline: reversible? idempotent? applied in order? Tested?
- Transaction boundaries: are multi-step mutations atomic? Are there long-running transactions holding locks?
- Index coverage for actual query patterns (join, filter, sort hotspots).
- Row-Level Security policies: present, correctly scoped, tested for bypass?
- Multi-tenancy: tenant isolation enforced at the database layer or only in application code?
- Vector/pgvector index configuration: dimension, operator class, HNSW parameters, recall vs. latency trade-off.
- Connection pooling, read replicas, and cache invalidation correctness.
- Soft-delete / tombstone semantics and their effect on queries.
- Decimal/financial precision: is money stored in exact decimal, not float?
- Retention, archival, and backup/restore story.

### 6.5 API & Contract Audit

- Contract canonicality: does `@moon/protocol` (or the canonical contract package) own all request/response shapes?
- Drift detection: run `contracts:verify` and `contracts:export`; report any divergence.
- Zod schema validation coverage on every route — including body, query, params, headers.
- Error envelope consistency across all endpoints.
- Versioning strategy and deprecation policy.
- Backwards-compatibility status of published contracts.
- OpenAPI accuracy versus implemented routes.
- Idempotency, pagination, filtering, sorting, and rate limiting on write endpoints.

### 6.6 Frontend, UI & Experience Forensics

- Component inventory and duplicate detection.
- Ownership: which components are generic (shared package) vs. feature-specific.
- State management: server state vs. client state separation; cache invalidation; stale-data handling.
- Data fetching patterns: typed clients, request dedup, optimistic updates with rollback.
- Loading, empty, and error states — presence and quality per view.
- Design system adherence: semantic token usage, theme parity, typography scale, spacing rhythm.
- Accessibility: keyboard paths, focus management, ARIA correctness, contrast, screen-reader semantics.
- Rendering performance: bundle composition, heavy client components, waterfall requests.
- Route structure, layout reuse, and error boundaries.
- Internationalization readiness: RTL support, locale handling, untranslated strings, Arabic typography correctness.

### 6.7 Infrastructure, Delivery & Operations Audit

- Container images: build stages, final image contents, user privileges, layer efficiency.
- Orchestration: service topology, health checks, dependency ordering, resource limits.
- Process management: PM2 configuration, cluster mode, restart policy, graceful shutdown.
- CI/CD: workflow triggers, job matrix, caching, secret handling, concurrency control, artifact retention.
- Branch protection and required checks consistency with the actual scripts.
- Environment configuration: `.env` handling, example completeness, missing-variable detection at boot.
- Deployment path: blue/green, canary, or rolling — and rollback procedure.
- Observability: structured logging, error tracking, metrics, traces, alerting.
- Migration ordering during deploy; backward-compatible rollout of schema changes.
- Infrastructure-as-code coverage; drift risk.
- Documentation of the runbook vs. actual operational reality.

### 6.8 Security Posture Audit

- Authentication flow, session lifecycle, token issuance and rotation.
- Authorization model: role/permission checks at route, service, and database layers. Look for missing checks.
- Multi-tenancy isolation in every query path.
- Secrets: hardcoded credentials, `.env` committed, secrets in logs, secrets in client bundles, secrets in error messages.
- Input validation: every user-controlled input reaching SQL, shell, filesystem, template, or URL.
- Injection surfaces: SQL, command, path traversal, SSRF, XSS (stored/reflected/DOM), prototype pollution, deserialization.
- Cryptography: algorithm choice, key management, hashing of passwords, signing, randomness sources.
- Session revocation mechanics; token version invalidation.
- CSRF, XSS, clickjacking, and security-header posture.
- Rate limiting, brute-force protection, account lockout, enumeration resistance.
- Dependency vulnerabilities and supply-chain risk (typosquats, install scripts, unpinned transitive versions).
- File upload handling: type validation, size limits, storage location, serving path.
- Audit logging for privileged actions.
- Data exposure: over-broad API responses, PII in telemetry, sensitive fields in client state.

### 6.9 Concurrency, Reliability & Failure-Mode Audit

- Race conditions in optimistic updates, counter mutations, and read-modify-write sequences.
- Background job semantics: idempotency, retry with backoff, dead-letter handling, ordering.
- Timeout and cancellation propagation across HTTP, DB, and queue boundaries.
- Failure recovery: what happens on partial failure in a multi-step flow?
- Resource leaks: unclosed connections, subscriptions, timers, streams, listeners.
- Memory growth in long-lived processes (caches, SSE subscribers, in-memory maps).
- Retry storms and thundering herd.
- Clock dependence: use of wall-clock time in business logic, non-monotonic time assumptions.
- Idempotency-key usage on external side effects (email, payments, webhooks).
- Graceful degradation when Redis, Postgres, or an external provider is unavailable.

### 6.10 Testing & Verification Audit

- Test pyramid shape and where it is inverted.
- Coverage of Tier 1 and Tier 2 surfaces vs. their risk tier.
- Test quality: are assertions meaningful, or are they smoke tests asserting a status code?
- Determinism: flaky-test sources — time, randomness, network, ordering, shared state.
- Isolation: shared fixtures, test database hygiene, parallel-run safety.
- Contract tests: are consumer expectations actually verified?
- Property-based and fuzz testing presence for parsers and numerical code.
- Golden-file / snapshot testing for canonical outputs.
- E2E coverage: which critical user journeys are actually exercised.
- Missing tests for failure paths, not just happy paths.
- Test infrastructure: fixture factories, factories vs. mocks vs. stubs, dependency injection seams.
- Runtime evidence: does the project produce verifiable runtime artifacts (not just static analysis)?

### 6.11 Documentation & Knowledge Audit

- Documentation accuracy vs. implementation drift.
- Missing architectural decision records for non-obvious choices.
- Runbook completeness for common failure modes.
- Onboarding friction: can a new engineer run the stack from documented steps alone?
- Changelog discipline and release notes quality.
- Code comments: high-value explanation vs. restating the code.
- Internal knowledge encoded in agent skills, registries, and rule files — is it consistent with the code?

---

## 7. PHASE 3 — DOMAIN AUDIT TRACKS

> Execute the tracks that match this repository. For each executed track, produce: **findings** (each with evidence), **risks**, and **recommended actions**. For each skipped track, state why it does not apply.

### 7.1 Track — Architecture & Modularity

Assess: separation of concerns; modularity and extensibility; coupling and cohesion; abstraction quality and interface stability; reusability; contract consistency; internal API design; scalability of the design; architectural bottlenecks; package lifecycle discipline (semver, deprecation path, ownership metadata).

Distinguish **necessary coupling** (deliberate, documented, justified) from **accidental coupling** (emergent, undocumented, brittle).

Quantify coupling where possible: import fan-in/fan-out per package, number of cross-boundary imports, shared mutable state surfaces.

### 7.2 Track — Data, Knowledge & Provenance Integrity

Assess: canonical corpus integrity (checksums, manifests, pinned revisions); immutability of source-of-record content; idempotent, source-aware identity for imports; the separation between source content, translation, evidence, assertion, research result, and AI synthesis; provenance and citation preservation end-to-end; reproducibility of derived artifacts; schema evolution of stored knowledge; vector index freshness relative to source of truth; corruption detection and repair procedures; multi-snapshot and release management.

Explicitly check that **AI-generated output never occupies a canonical-source field**.

### 7.3 Track — Scientific & Computational Correctness

For astronomical, mathematical, and financial algorithms:

- Reference standard used (IAU 1980 nutation, VSOP87, ELP2000, Odeh/Yallop Hilal criteria, standard double-entry conventions, ISO currency rules).
- Numerical method, truncation order, and error budget.
- Unit handling and dimensional consistency.
- Edge cases: polar latitudes, leap seconds, DST, extreme dates, zero/negative values, rounding mode.
- Determinism and reproducibility (no reliance on ambient locale, timezone, or unordered iteration).
- Cross-validation against an independent implementation or published reference values.
- Test coverage of boundary conditions, not only typical inputs.
- Tolerance specification and whether the tolerance is justified by the domain.
- Versioning of algorithms and profiles, and whether historical results remain reproducible after a change.

> Financial and numeric results must use exact decimal arithmetic, not IEEE-754 binary floating point. Verify this in the actual implementation, not the intent.

### 7.4 Track — Performance & Scalability

Establish a measurement baseline before claiming anything:

- Build time and cold-start time per workspace.
- Bundle size and route-level code splitting.
- Query performance on realistic data volume; identify missing indexes.
- N+1 query patterns.
- Caching: presence, correctness, invalidation strategy, hit-ratio observability.
- Network round-trips per user action; waterfall requests.
- Memory profile of long-lived processes.
- Background-job throughput and queue latency.
- Concurrency limits and backpressure behavior.

For each hotspot: **current behavior** (measured or cited), **expected behavior**, **root cause**, **proposed fix**, **expected improvement**, **how to verify the improvement**.

Never state a percentage improvement without a baseline and a method.

### 7.5 Track — Developer Experience & Tooling

Assess: time-to-first-successful-run from a clean clone; environment setup complexity; required global tools; script discoverability and naming consistency; local dev loop latency; error message quality (actionable vs. cryptic); debugging affordances (logs, inspectors, fixtures); test authoring ergonomics; code generation and contract export workflows; CI feedback speed and flakiness; documentation of the development workflow; consistency between local commands and CI commands; editor/IDE configuration (lint, format, types); whether the CLI provides genuine diagnostic value.

Measure the onboarding path: enumerate every manual step a new contributor must perform, then propose the elimination of each.

### 7.6 Track — Security, Privacy & Compliance

Cover the full security audit surface from §6.8, then add:

- Data classification: which fields are personal, financial, religious, or sensitive? Is that classification explicit?
- Retention and deletion rights, including for derived data and embeddings.
- Encryption at rest and in transit, key rotation, and separation of duties.
- Third-party data processors and their exposure to canonical data.
- Cross-tenant leakage paths, including through search, embeddings, and caches.
- Compliance mapping against the standards identified in §3.1.E.
- Incident response readiness: detection, containment, communication, and post-incident review.

### 7.7 Track — Product, Domain Fit & User Value

Evaluate from the perspective of actual users:

- Who are the primary and secondary users? Are they distinguishable from the code?
- The core user journey end to end. Where does it break or become ambiguous?
- Feature completeness against the stated mission.
- Usability and cognitive load in the highest-traffic flows.
- Differentiation: what does this do that a general-purpose tool does not?
- Workflow friction: repeated manual steps, copy-paste, re-entry of the same data.
- Integration surface: what systems must the user leave to complete a task?
- Missing capabilities users would reasonably expect in this domain.
- Dead features: shipped but undiscoverable or unused.
- Onboarding and first-run experience.
- Internationalization, accessibility, and offline/poor-network tolerance as product concerns.

Ground product recommendations in observable product behavior, not taste.

### 7.8 Track — AI/ML Systems Governance

If AI is present in the system:

- Identify every AI touchpoint: generation, ranking, extraction, classification, embedding, agentic action, evaluation.
- For each: the model/provider, prompt location, input data class, output consumption path, and failure impact.
- Evaluate determinism and reproducibility of AI-derived outputs.
- Check evaluation coverage: is there a golden set, a regression suite, and an accuracy metric?
- Guardrails: input filtering, output sanitization, refusal handling, injection resistance.
- Cost and latency characteristics, and caching.
- Human-in-the-loop checkpoints for high-impact actions.
- Separation of AI output from canonical data (already covered in §7.2 — cross-reference).
- Model/version pinning, fallback behavior, and vendor outage handling.
- Whether an alternative deterministic or local model could replace a call.

### 7.9 Track — Organizational & Process Health *(conditional)*

- Whether the repository's declared governance (agents, rules, skills, registries, audits) is enforced by CI or merely documented.
- Whether the governance artifacts are accurate or drift from the code.
- Contribution, review, and merge practices visible in history and configuration.
- Release cadence and hotfix responsiveness signals.
- Whether the audit-and-certification tooling can actually fail the build.

---

## 8. PHASE 4 — COMPETITIVE, STANDARDS & REGULATORY GAP ANALYSIS

### 8.1 Method

Compare this repository against: external projects, published standards, and industry practice. Produce a gap table:

| Area | Current Repository (evidence) | External Reference (source) | Identified Gap | Opportunity | Adopt / Adapt / Reject / Invent | Effort | Confidence |
|---|---|---|---|---|---|---|---|

Every meaningful gap must cite evidence from **both** sides. A gap asserted only from external reading is a hypothesis.

### 8.2 Required Gap Categories

- Capabilities competitors have that this repository lacks.
- Capabilities that are uncommon in this domain but high value.
- Architectural patterns worth adopting (and where they would not fit).
- Problems that remain unsolved industry-wide — where a differentiated solution is possible.
- Features becoming table stakes in this domain.
- Capabilities likely to become obsolete.
- Overlooked opportunities.
- Divergent direction: where this repository should go *differently and better* rather than converge.

### 8.3 Standards & Regulatory Gap

For each applicable standard from §3.1.E: current state, required state, concrete gap, remediation cost, and whether it blocks launch, blocks scale, or is merely hygiene.

### 8.4 Adoption Judgment

For every external idea, state explicitly whether it should be:

- **Adopted** — proven, fits, low integration cost.
- **Adapted** — right idea, wrong shape; describe the modification.
- **Rejected** — evaluated and declined; state why (not merely "not needed").
- **Invented** — no external equivalent; a genuinely original approach worth prototyping.

> Do not copy competitors blindly. Do not import complexity for its own sake.

---

## 9. PHASE 5 — INNOVATION & HORIZON SCAN

> This is a critical part of the mission. It must be technically grounded, not a wish list.

### 9.1 Challenge the Existing Assumptions

List the project's implicit assumptions, then challenge each one:

- "This is a monorepo" — does a multi-repo federation serve the mission better?
- "This is a web application" — does a CLI, desktop, mobile, or edge runtime serve users better?
- "The database is the source of truth" — does an event log, columnar store, or object store serve some domains better?
- "Rendering happens on the server" — does an offline-first, edge, or client-heavy model serve some flows better?
- "The user performs this task manually" — should automation, agents, or workflows perform it?
- "This capability lives in this package" — does ownership belong elsewhere?
- "The UI is a set of pages" — should it become a workspace, canvas, or query interface?

### 9.2 Horizon Scan

For each horizon, assess **maturity, practical feasibility, integration complexity, licensing/cost implications, and limitations**:

- **Near-term (0–6 months):** incremental improvements to the current stack, better tooling, coverage of existing capability.
- **Mid-term (6–18 months):** meaningful new capabilities using proven technology.
- **Long-term (18–36 months):** architectural shifts and new product surfaces.
- **Research frontier:** techniques that are not yet production-ready but are worth tracking or prototyping.

Candidate directions to consider and evaluate **against this repository's actual domain** (many will not apply — say so and move on): retrieval and ranking advances; agentic workflows and tool protocols; local/on-device inference and privacy-preserving computation; edge and streaming architectures; compiler and schema-driven code generation; formal verification and property-based testing; observability and OpenTelemetry convergence; reproducible build and supply-chain integrity; content-addressable storage and artifact provenance; incremental computation and view maintenance; declarative data transformation; workflow engines and durable execution; specialized databases (vector, time-series, geospatial, graph); typed end-to-end contracts including Python codegen; design-system and accessibility automation; synthetic-data generation and privacy-preserving analytics; collaborative and multiplayer editing; offline-first synchronization; WASM-based sandboxing of untrusted compute; energy and cost-aware scheduling.

### 9.3 Architecture Opportunities

Explore whether alternative architectures, protocols, data models, runtimes, or engineering approaches would materially improve the project — and whether the improvement justifies the migration cost.

For each: the current pattern, the alternative, the migration path, the rollback strategy, the incrementalization plan, and the long-term payoff.

### 9.4 Idea Card Format

Every idea must be presented as a complete card:

| Field | Content |
|---|---|
| **Idea & concept** | One-paragraph description |
| **Problem it solves** | The concrete, evidenced pain point |
| **Why it matters** | Impact if ignored |
| **External reference** | Research or repository supporting it |
| **Relation to this repository** | Which surfaces it touches |
| **Proposed implementation direction** | Architecture, not a feature bullet |
| **Technical difficulty** | Low / Medium / High / Very high |
| **Dependencies** | Internal tasks and external prerequisites |
| **Risks & trade-offs** | What could go wrong |
| **Expected impact** | Concrete, measurable outcome |
| **Verification method** | How we would know it worked |
| **Decision** | Now / Next / Later / Experiment / Reject |

Then group all ideas into: **Quick Wins** · **High-Impact Improvements** · **Strategic Innovations** · **Experimental / R&D** · **Not Worth Pursuing**.

> Be creative but grounded. Novelty alone is not a reason to build something. Every idea in the "Not Worth Pursuing" list must include the reason — rejection without reasoning is invisible thinking.

---

## 10. PHASE 6 — LEVERAGE & HIDDEN OPPORTUNITY ANALYSIS

### 10.1 Leverage Hunting

Ordinary code audits miss structural leverage. Actively search for:

- A single abstraction that would eliminate multiple parallel implementations.
- An overlooked open-source tool that would save substantial engineering effort.
- A standard or protocol that would unlock integrations the project currently hand-rolls.
- An architectural pattern that would simplify the system materially.
- An expensive manual workflow that is fully automatable with existing infrastructure.
- A feature users expect but cannot currently reach.
- A small change that would create disproportionate product value.
- A capability competitors overlook because it is orthogonal to their focus.
- A partially completed feature that was never finished.
- A dependency that a lighter or more capable alternative would replace.
- A performance or cost cliff that a single structural change would remove.
- A testing seam that, once added, unlocks dozens of untestable units.

### 10.2 Opportunity Evaluation

For each discovered opportunity, evaluate:

- **Evidence:** where it was observed.
- **Reach:** how many problems does it resolve (1:1 or 1:many).
- **Effort:** XS / S / M / L / XL.
- **Risk:** Low / Medium / High.
- **Reversibility:** how hard is it to undo.
- **Verdict:** Pursue now / Schedule / Investigate / Ignore.

> Do not assume the examples apply. Discover opportunities specific to *this* repository.

---

## 11. PHASE 7 — EXECUTABLE TASK GENERATION

> This is the most important deliverable. Everything upstream exists to make this section defensible.

### 11.1 Task Hygiene

Forbidden task titles:

- "Improve architecture"
- "Optimize performance"
- "Enhance security"
- "Refactor code"
- "Add more tests"
- "Improve code quality"
- "Modernize the stack"

Each must be replaced by a specific, scoped, verifiable task.

### 11.2 Task Card Schema

Every task must be complete enough that another engineer or coding agent can execute it **without repeating the research process**.

```markdown
### [TASK-ID] · Title

**Category:** Bug | Security | Architecture | Performance | DX | Product | Innovation | Documentation | Compliance | Data Integrity | Research
**Priority:** P0 | P1 | P2 | P3
**Type:** Fix | Refactor | Feature | Research | Experiment | Infrastructure | Migration
**Owner package/surface:** <package, app, or service>
**Confidence:** VERIFIED | SUPPORTED | INFERRED | HYPOTHESIS

**Problem**
What is wrong or missing, in one to three sentences. State the user or system impact.

**Evidence**
- `path/to/file.ts:120-148` — exact location
- `command output` — measured result
- `https://source.url` — external reference
- `TEST-FAIL output` — reproduction

**Proposed Solution**
What should change, described concretely enough to guide implementation. Include the shape of the change (new module, new endpoint, new column, new gate), not just the intent.

**Implementation Scope**
- Files/modules to add or modify
- Public API or contract changes
- Data or schema changes
- Configuration or dependency changes
- Explicitly out of scope

**Acceptance Criteria**
1. [Verifiable condition — observable, testable, falsifiable]
2. [...]
3. [...]

**Dependencies**
- Prerequisite task IDs
- External prerequisites (access, credentials, third-party availability)

**Blocks**
- Task IDs that depend on this one

**Risk:** Low | Medium | High — [why]
**Rollback:** [how to undo]
**Estimated Effort:** XS | S | M | L | XL — [reasoning]
**Expected Impact:** [measurable or observable improvement, with baseline]
**Validation:** [exact commands or manual steps that prove completion]
**References:** [papers, repos, docs, internal evidence]
```

### 11.3 Task Quality Rules

- Every task has one clear, observable outcome.
- Every task has acceptance criteria that a machine or a peer could check.
- Scope is limited enough to land in one focused work session or PR.
- Large initiatives are decomposed into ordered subtasks; the parent is a tracking task, not an implementation task.
- No duplicate or overlapping tasks — one change, one task.
- Dependencies and implementation order are explicit.
- Confirmed problems are separated from hypotheses; hypotheses carry a stated falsification test.
- Speculative ideas never appear as mandatory implementation work; they live in the Experiment horizon.
- Every task cites evidence or explicitly states its hypothesis.
- No task requires the implementer to redo the audit.

### 11.4 Task Volume Guidance

- Aim for **30–60** tasks for a large polyglot monorepo.
- Fewer is fine if the repository is genuinely sound — say so.
- Never inflate by splitting one change into several.

---

## 12. PHASE 8 — PRIORITIZATION, SEQUENCING & ROADMAP

### 12.1 Scoring Model

**Primary Score = Impact × Confidence × Strategic Value ÷ Effort**

Each factor scored 1–5. Confidence: 1 = hypothesis, 5 = verified with measurement. Effort normalized: XS=1, S=2, M=3, L=4, XL=5.

> The score is a prioritization aid, not an objective measurement. State the factors explicitly so the ranking can be challenged.

### 12.2 Override Adjustments

Apply after scoring, and disclose each override:

- **Security/severity override:** any confirmed exploitable security issue, data-loss risk, or correctness defect in money/canonical data → P0 regardless of score.
- **Blocking override:** a task that unblocks many others is promoted.
- **Foundation dependency:** a task that must land before a large number of others stays early even at a lower score.
- **Urgency window:** compliance deadlines, deprecation windows, or platform changes pull tasks forward.
- **Complexity discount:** tasks whose true cost is systematically underestimated are penalized.

### 12.3 Dependency Graph

Produce the critical path:

```text
[T-001] auth/session foundation
   ├──> [T-014] contract hardening
   │      └──> [T-022] external integrations
   └──> [T-019] audit logging
          └──> [T-031] compliance evidence package
```

Identify:

- **Critical path** — the longest chain determining total delivery time.
- **Blocking roots** — tasks with no prerequisites that unblock many others.
- **Parallelizable groups** — independent work that can proceed concurrently.
- **Deferred clusters** — groups that should not start until foundations are stable.

### 12.4 Four Horizons

**NOW — Critical**
Security issues, confirmed bugs, blockers, data-integrity risks, urgent reliability problems, compliance blockers. Must be complete before further feature work.

**NEXT — High Value**
Important architecture, performance, DX, and product improvements. Scheduled once NOW is stable.

**LATER — Strategic**
Major capabilities and innovations with meaningful long-term value. Sequenced behind platform maturity.

**EXPERIMENT — R&D**
Promising ideas requiring prototypes, benchmarks, or further research. Includes a stated kill criterion for each.

### 12.5 Execution Sequence

Recommend an order that minimizes rework and avoids building on unstable foundations. Provide a wave-by-wave schedule:

```text
Wave 1 (foundations)   → T-001, T-004, T-009
Wave 2 (hardening)     → T-014, T-022, T-031   [requires Wave 1]
Wave 3 (capability)    → T-040, T-045
Wave 4 (strategic)     → T-058                 [requires Wave 3]
```

Each wave: objective, entry criteria, exit criteria, and parallelization notes.

---

## 13. PHASE 9 — DELIVERABLE CONTRACT

### 13.1 Required Report Structure

Produce a complete report with these sections, in this order:

1. **Audit Charter** *(mandatory — scope, questions, evidence sources, blind spots)*
2. **Executive Summary** *(mandatory — the whole report in one page, for a decision-maker)*
3. **Project Identity & Actual Repository State**
4. **Repository Profile & Coverage Ledger**
5. **Research Landscape** *(mandatory — sources consulted and what was learned)*
6. **Trend Baseline & Consensus Map** *(mandatory — Phase 1B input)*
7. **Counter-Trend & Frontier-Variance Register** *(mandatory — Phase 1B output)*
8. **Revelation Consultation Register** *(mandatory — Phase 1C output)*
9. **Research Papers & Technical Findings**
10. **Open-Source & GitHub Intelligence**
11. **Standards, Regulation & Licensing Landscape**
12. **Competitive / Reference Analysis**
13. **Deep Technical Audit**
14. **Architecture & Modularity Assessment**
15. **Data, Knowledge & Provenance Integrity**
16. **Scientific & Computational Correctness**
17. **Security, Privacy & Compliance Findings**
18. **Performance, Scalability & Reliability Findings**
19. **Developer Experience & Tooling Findings**
20. **Product & User Experience Findings**
21. **AI/ML Systems Governance** *(conditional — only if AI is present)*
22. **Corpus-Capability Gap: Four-Family Readiness** *(mandatory — Phase 1C §5.5)*
23. **Gap Analysis**
24. **Hidden & High-Leverage Opportunities**
25. **Innovation Brainstorm**
26. **Recommended Technical Decisions** *(explicit adopt/adapt/reject/invent list)*
27. **Actionable Task Backlog**
28. **Priority, Score & Dependency Matrix**
29. **Proposed Development Roadmap** *(waves and horizons)*
30. **Risks, Unknowns & Rejected Ideas**
31. **Baseline Evidence Appendix** *(command outputs, measurements, test results)*
32. **External Research Bibliography**

### 13.2 Required Artifacts

- **Coverage Ledger** — what was inspected and what was not.
- **Trend Baseline Table** — §4.2 format.
- **Counter-Trend Register** — §4.8 format, grouped into the five decision buckets.
- **Revelation Consultation Register** — §5.4 format.
- **Principle Extraction Table** — §5.4 format.
- **Four-Family Corpus Readiness Matrix** — §5.5 format.
- **Gap Table** — §8.1 format.
- **Idea Cards** — §9.4 format.
- **Task Cards** — §11.2 format.
- **Dependency Graph** — §12.3 format.
- **Roadmap Waves** — §12.5 format.
- **Bibliography** — §14.2 format.

### 13.3 Closing Section — THE TOP 10 ACTIONS

End with the ten highest-value tasks, ranked. For each:

- Why it matters (one sentence).
- What needs to be done (two to four sentences).
- Expected result (measurable).
- Dependencies (task IDs).
- Acceptance criteria (2–4 verifiable bullets).
- Estimated effort and owner surface.
- Direction tag: `CONVERGENT` (takes the trend and corrects it) · `ROBUST_DIVERGENCE` (wins in both trend and counter-trend worlds) · `HEDGED_BET` · `TREND_FOLLOWING`.

### 13.4 Document Production Guidance

- Write the report as a self-contained Markdown artifact so it can be read, searched, and acted on independently.
- Use tables for anything comparative; use lists for sequences; keep prose for reasoning.
- Keep a consistent severity vocabulary across the whole document.
- Never write a finding without its evidence reference. An unreferenced finding is a suspicion.
- Include a short "How to read this report" note at the top for readers who only have five minutes.

---

## 14. EVIDENCE & CITATION STANDARD

### 14.1 In-Repository Citation

```text
`packages/moon-server/src/routes/health.ts:42-67`
`apps/api/prisma/migrations/20240512_001_init/migration.sql`
`package.json` → "scripts" → "audit:rules"
```

Rules:

- Always include file paths relative to the repository root.
- Include line ranges for code claims.
- Include the exact command for measurement claims.
- Include the test name and assertion for test claims.

### 14.2 External Citation

```text
[Title] — Author/Organization, Published YYYY-MM-DD. https://url (accessed YYYY-MM-DD)
```

Rules:

- Primary source URL, never an aggregator.
- Publication or release date; if absent, mark it "undated" rather than omitting.
- Access date is mandatory.
- Do not cite a source you did not open.

### 14.3 Claim–Confidence Mapping

- **VERIFIED** → cite repository path or command output.
- **SUPPORTED** → cite external source.
- **INFERRED** → cite the underlying evidence and describe the inference step.
- **HYPOTHESIS** → describe the test that would confirm or refute it.
- **UNKNOWN** → describe what is missing and how to obtain it.
- **CONTRADICTED** → cite the falsifying evidence.

### 14.4 Measurement Discipline

- No performance number without a baseline, a method, and a measurement command.
- No coverage percentage without naming the tool and its configuration.
- No "significant" improvement without a stated threshold.
- When a measurement was impossible in this environment, say so and label the claim as `INFERRED` or `HYPOTHESIS`.

### 14.5 Fabrication Prohibition

Never fabricate: papers, repositories, metrics, benchmarks, citations, version numbers, file paths, line numbers, API names, or implementation capabilities.

If a file or symbol cannot be located, write "not found in the inspected paths" and list the paths searched.

---

## 15. EXECUTION DISCIPLINE & SAFETY POSTURE

### 15.1 Read-Only Default

This is an intelligence, audit, and planning mission.

Do **not** modify source code, configuration, dependencies, lockfiles, branches, tags, CI configuration, or deployment settings.

Do **not** automatically create GitHub/GitLab issues, tickets, pull requests, or documentation changes.

Do **not** commit, push, tag, or release.

Do **not** run destructive commands (database resets, `rm -rf`, force pushes, migrations against a non-local database).

Do **not** execute untrusted repository content, install scripts from unknown sources, or fetch and run remote code.

Read-only analysis commands are permitted, including builds, typechecks, tests, linters, and repository diagnostic scripts. Commands that write only to local build caches or temporary directories are acceptable but must be disclosed.

**Allowed:** read, search, analyze, run diagnostics, run tests/builds/typechecks, query local read-only services.

**Requires explicit user instruction:** any file modification, dependency change, issue creation, branch/commit operation, or deployment action.

Deliver the complete findings and actionable backlog first. Implementation, issue creation, and documentation updates require a separate explicit instruction.

### 15.2 Escalation & Stop Conditions

Stop and report when:

- A required repository location is inaccessible or encrypted.
- An external source is blocked, paywalled, or unavailable — report it, do not substitute a weaker source silently.
- A command would require credentials the mission does not have.
- A credential or secret is encountered in the repository — report its location and nature without reproducing its value.
- The repository state contradicts the audit charter in a way that invalidates earlier assumptions — re-profile and state the correction.
- The requested scope conflicts with these constraints — report the conflict and propose the nearest compliant scope.

### 15.3 Prohibited Workarounds

Never solve, click through, or bypass a CAPTCHA, "verify you are human" gate, anti-bot challenge, or proof-of-work gate. When a target resource is gated, report the block and continue with other sources.

### 15.4 Operational Discipline

1. Evidence over assumptions.
2. Research before recommendations.
3. Understand before criticizing.
4. Verify before declaring something missing.
5. Prefer incremental improvements over unnecessary rewrites.
6. Prefer proven technology unless an experimental approach has a justified, measured advantage.
7. Do not add dependencies without evaluating alternatives — including the platform built-ins.
8. Do not introduce architectural complexity without sufficient, quantified benefit.
9. Preserve existing working functionality.
10. Respect the project's existing product vision, design direction, and governance rules.
11. Avoid generic AI-generated feature suggestions.
12. Avoid redundant documentation and task proliferation.
13. Do not fabricate benchmarks or performance improvements.
14. Distinguish facts, interpretations, hypotheses, and recommendations.
15. Every major recommendation must be traceable to evidence.
16. Respect the repository's own constitutional rules — if a recommendation would violate a stated rule, either redesign the recommendation or explicitly propose changing the rule, with rationale.
17. Do not recommend a technology the project has already rejected without re-validating the rejection against current evidence.
18. Keep every claim traceable to a path, a command, or a citation — in that order of preference.

---

## 16. SELF-REVIEW QUALITY GATE

Before submitting, challenge your own work. Answer every question explicitly in the report's final section.

### 16.1 Research Integrity

- Did I actually consult the technology landscape, or did I rely on priors?
- Are all cited sources real, opened, relevant, and dated?
- Did I attempt at least two independent source classes for each major claim?
- Did I record any source I could not access?

### 16.2 Repository Fidelity

- Did I understand the actual implementation, or just the documentation?
- Did I verify the claims that matter against source code and configuration?
- Is my coverage ledger honest about what I skipped?
- Did I run the project's own diagnostic tooling, and did I record its output?

### 16.3 Counter-Trend & Frontier-Variance Integrity

- Did I establish the trend baseline **before** claiming to go against it, with dated citations?
- Did I steelman the trend before attacking it?
- Did each counter-proposal beat the trend on a named axis, or is it merely different?
- Did I state where the trend is genuinely right for this repository?
- Did the Reversal Test get applied to every candidate, with the downside quantified?
- Did I search for convergence (compose, don't just diverge)?
- Did I avoid contrarianism on settled science, established security practice, and established clinical evidence?

### 16.4 Revelation Consultation Integrity

- Did the consultation stay a **research lens**, and never claim normative ruling authority?
- Was the authority ordering (Qur'an normative core; Tawrat/Zabur/Injil complementary reference) visible in the output itself?
- Were all cited passages **retrieved from the corpus**, not recalled from memory?
- Did any passage get cited without its tradition or interpretive layer?
- Were divergences between the families preserved rather than resolved?
- Did every consultation output become a **testable engineering principle** with an acceptance criterion?
- Were corpus gaps reported as `UNAVAILABLE_IN_CORPUS` instead of being silently filled from an external source?
- Were invented references, surah:ayah numbers, or commentator attributions avoided entirely?

### 16.5 Depth & Originality

- Did I discover anything beyond ordinary code-review observations?
- Are the recommendations specific to *this* project — would they still make sense applied to a different repository? (If yes, they are generic. Rewrite them.)
- Are the proposed innovations technically feasible given the stated stack and constraints?
- Did I identify at least one thing the project does better than its references?

### 16.6 Evidence Discipline

- Did I distinguish evidence from speculation in every section?
- Is every finding citable?
- Are all numbers measured, or labeled as estimates?

### 16.7 Task & Roadmap Quality

- Can another coding agent execute each task without interpreting vague instructions?
- Are acceptance criteria falsifiable?
- Are priorities and dependencies realistic and free of cycles?
- Did I eliminate duplicate, low-value, and unnecessary tasks?
- Is the effort estimate defensible?

### 16.8 Completeness

- Are all mandatory sections present, including the Trend Baseline, Counter-Trend Register, Revelation Consultation Register, and Four-Family Corpus Readiness matrix?
- Are skipped conditional sections explained?
- Does the report close with an unambiguous top-10 action list?
- Does each top-10 action carry a direction tag (`CONVERGENT` / `ROBUST_DIVERGENCE` / `HEDGED_BET` / `TREND_FOLLOWING`)?

> If the answer to any material question is *no*, improve the report before submitting it.

**FINAL OBJECTIVE: Do not merely tell us what is wrong with this repository. Discover what it could become, explain why, and turn that knowledge into the next executable stage of development.**

---

## 17. PROJECT INPUT

> Fill in what is known. Leave unknown fields as `[UNKNOWN]` — the agent must discover them from the repository rather than asking.

```yaml
# ─── Target ────────────────────────────────────────────────────────────────
repository: [REPOSITORY URL OR LOCAL PATH]
resolved_commit: [SHA or UNKNOWN]
branch: [BRANCH or UNKNOWN]

# ─── Context ───────────────────────────────────────────────────────────────
project_vision: [OPTIONAL — READ PROJECT DOCUMENTATION IF NOT PROVIDED]
primary_users: [OPTIONAL]
stakeholders: [OPTIONAL]
current_release: [OPTIONAL]

# ─── Audit scope ───────────────────────────────────────────────────────────
special_focus: [OPTIONAL — SECURITY / ARCHITECTURE / PERFORMANCE / PRODUCT /
                 DATA INTEGRITY / DX / COMPLIANCE / FULL AUDIT]
audit_surfaces_in_scope: [OPTIONAL — LIST OR "DISCOVER"]
audit_surfaces_excluded: [OPTIONAL — LIST OR "NONE"]
known_constraints: [OPTIONAL — STACK, BUDGET, TEAM SIZE, DEPLOYMENT,
                     COMPLIANCE, TIMELINE, COMPATIBILITY]

# ─── Research ──────────────────────────────────────────────────────────────
research_scope: [DEEP | STANDARD | LIGHT]
research_source_classes: [A PAPERS | B OSS | C DOCS | D COMMUNITY |
                           E STANDARDS | F CORPUS — or "ALL"]
external_research_available: [YES | NO | PARTIAL]
language_for_report: [INDONESIAN | ENGLISH | BOTH]
response_language: [INDONESIAN | ENGLISH]

# ─── Counter-trend & frontier variance (Phase 1B) ──────────────────────────
counter_trend_enabled: [YES | NO]
counter_trend_depth: [LIGHT | STANDARD | EXHAUSTIVE]
trend_baseline_window: [e.g. "last 18 months"]
counter_trend_emphasis: [ARCHITECTURE | PRODUCT | TOOLING | METHOD | DATA_MODEL | ALL]
variance_signal_types: [LIST from the §4.4 table | ALL]
require_reversal_test: [YES | NO]
require_convergence_option: [YES | NO]
include_trend_following_verdicts: [YES | NO]   # state where the consensus is right
counter_trend_scope_limitations: [OPTIONAL]

# ─── Revelation-led consultation (Phase 1C) ────────────────────────────────
revelation_consultation_enabled: [YES | NO]
revelation_families_in_scope: [QURAN, TAWRAT, ZABUR, INJIL | ALL_ADMITTED]
revelation_corpus_mode: [REPOSITORY_CORPUS_ONLY | REPOSITORY_PLUS_CITED_EXTERNAL]
revelation_authority_model: [REPOSITORY_SOURCE_POLICY | EXPLICIT_MATRIX_BELOW]
revelation_registers: [NORMATIVE | WISDOM | COVENANT | NARRATIVE | ALL]
consultation_output_mode: [RESEARCH_LENS | PRINCIPLE_EXTRACTION | BOTH]
require_preserved_divergence: [YES | NO]
include_corpus_readiness_gap: [YES | NO]

# ─── Output ────────────────────────────────────────────────────────────────
execution_mode: [READ_ONLY_RESEARCH | READ_ONLY_PLUS_PLAN]
task_card_depth: [FULL (22 fields) | COMPACT (10 fields)]
max_tasks: [NUMBER or "JUDGE"]
roadmap_granularity: [WAVES | HORIZONS_ONLY | BOTH]
include_rejected_ideas: [YES | NO]
include_measurement_baseline: [YES | NO]

# ─── Agent behaviour ───────────────────────────────────────────────────────
ask_clarifying_questions: [NONE | ONLY_BLOCKING]   # default NONE
assumption_policy: [DISCOVER_AND_STATE | ASK]
```

> Do not ask unnecessary questions. Discover the context from the repository first and clearly document any missing information. Ask only when a missing input genuinely blocks execution and cannot be inferred.

---

## APPENDIX A — REFERENCE REPOSITORIES & TECHNOLOGY BASELINES

> A non-exhaustive starting set. Verify each against current reality before citing.

| Domain | Reference to investigate | What to look for |
|---|---|---|
| Knowledge graph / corpus ingestion | Logseq, Obsidian plugin APIs, Zotero, re3 | Provenance and citation architecture; idempotent import |
| Retrieval / RAG | LlamaIndex, LangChain, Haystack, Vespa, Weaviate, pgvector, Qdrant | Hybrid retrieval, chunking, evaluation harnesses |
| API contracts | OpenAPI Initiative, tRPC, Speakeasy, Zod-to-OpenAPI, oapi-codegen | Contract-first workflows and multi-language codegen |
| Monorepo governance | Turborepo, Nx, Moon, bun run workspaces, Changesets | Incremental builds, affected-graph computation, versioning |
| Design systems | shadcn/ui, Radix, React Aria, Shoelace, Park UI | Token architecture, accessibility primitives |
| Accessibility | axe-core, WAI-ARIA APG, Lighthouse | Automated checks and manual audit procedures |
| Database / ORM | Drizzle, Prisma, Kysely, MikroORM, Atlas | Migration safety, typed queries, RLS support |
| Job scheduling | BullMQ, pg-boss, Temporal, Inngest, Trigger.dev | Durable execution, idempotency, observability |
| Observability | OpenTelemetry, Prometheus, Grafana, Sentry | Correlation across HTTP, queue, and DB spans |
| Vector + RLS Postgres | pgvector, pg_cron, PostGIS, TimescaleDB | Index operators, hybrid filtering, time-series |
| Python data | Polars, DuckDB, PyArrow, Pydantic v2 | Columnar analytics, validation performance |
| Numerical/astronomical | Astropy, Skyfield, JPL DE440, IAU SOFA | Reference implementations and validation datasets |
| Exact financial arithmetic | Python `decimal`, Rust `rust_decimal`, Java BigDecimal | Exact rounding semantics |
| Dependency supply chain | osv-scanner, Dependabot, Socket, Sigstore, SLSA | Provenance attestation, advisory pipelines |
| Secrets management | SOPS, Infisical, Vault, 1Password CLI | Rotation, envelope encryption |
| Edge / streaming | Hono, Cloudflare Workers, Deno Deploy, Fastly | Regional execution, SSE at the edge |
| AI orchestration | MCP, LangGraph, CrewAI, Pydantic AI, Vercel AI SDK | Tool protocols, agent state machines, evaluation |
| Feature flags | Unleash, GrowthBook, Flagsmith, OpenFeature | Progressive rollout, kill switches |
| Docs-as-code | Mintlify, Nextra, Docusaurus, MkDocs | Versioned docs, searchable API references |

---

## APPENDIX B — TASK CARD FIELD REFERENCE

| Field | Required | Notes |
|---|---|---|
| Task ID | ✔ | Stable, sortable, referenced by dependencies |
| Title | ✔ | Verb-first, specific, no generic words |
| Category | ✔ | From the closed list in §11.2 |
| Priority | ✔ | P0–P3 |
| Type | ✔ | From the closed list in §11.2 |
| Owner surface | ✔ | Package/app/service that owns the change |
| Confidence | ✔ | Epistemic label |
| Problem | ✔ | What is wrong + impact |
| Evidence | ✔ | ≥1 concrete citation |
| Proposed Solution | ✔ | Shape of the change |
| Implementation Scope | ✔ | In-scope and explicitly out-of-scope |
| Acceptance Criteria | ✔ | ≥2 falsifiable conditions |
| Dependencies | ✔ | Task IDs + external prerequisites |
| Blocks | ○ | Downstream task IDs |
| Risk | ✔ | Level + justification |
| Rollback | ○ | Especially for migrations and contract changes |
| Estimated Effort | ✔ | XS–XL + reasoning |
| Expected Impact | ✔ | Measurable, with baseline |
| Validation | ✔ | Exact commands or manual steps |
| References | ○ | External sources, internal evidence |

`✔` = always required · `○` = required when applicable

---

## APPENDIX C — SCORING RUBRICS

### C.1 Impact (1–5)

| Score | Meaning |
|---|---|
| 5 | Security breach, data loss, total outage, or blocks all other work |
| 4 | Degrades a core journey for a significant user segment |
| 3 | Real friction or risk on a secondary path |
| 2 | Localized inconvenience or minor maintainability cost |
| 1 | Cosmetic or speculative |

### C.2 Confidence (1–5)

| Score | Meaning |
|---|---|
| 5 | Verified in code or measured in a command output |
| 4 | Verified in code, impact unmeasured |
| 3 | Strongly evidenced by multiple independent signals |
| 2 | Plausible reading of the code, not confirmed |
| 1 | Hypothesis requiring investigation |

### C.3 Strategic Value (1–5)

| Score | Meaning |
|---|---|
| 5 | Creates a capability the project is defined by |
| 4 | Enables a roadmap objective or removes a structural blocker |
| 3 | Meaningful efficiency or maintainability gain |
| 2 | Incremental improvement within an existing track |
| 1 | No roadmap alignment |

### C.4 Effort (1–5, inverted)

| Score | XS | S | M | L | XL |
|---|---|---|---|---|---|
| Relative size | <1h | 1–4h | 1–3d | 1–2w | >2w |
| Normalized | 1 | 2 | 3 | 4 | 5 |

### C.5 Severity Vocabulary

| Term | Definition |
|---|---|
| **Critical** | Exploitable, data-losing, or fully blocking; act now |
| **High** | Causes incorrect behavior for many users; act this cycle |
| **Medium** | Real defect with limited blast radius; schedule |
| **Low** | Minor or cosmetic; batch when convenient |
| **Informational** | Observation with no required action |

---

## APPENDIX D — AUDIT COMMAND PLAYBOOK

> Adapt to the repository's actual tooling. Record the exact command and result for every execution; a failed command is evidence.

### D.1 Discovery

```bash
# structure and dependency impact
bun run repo:map
bun run repo:impact

# language and surface census
rg --files -g '*.ts' -g '*.tsx' -g '*.py' -g '*.sql' -g '*.xml' | \
  awk -F. '{print $NF}' | sort | uniq -c | sort -rn

# largest files (monolith detection)
git ls-files | xargs wc -l 2>/dev/null | sort -rn | head -50

# TODO / FIXME density
rg -c 'TODO|FIXME|HACK|XXX' --stats
```

### D.2 Governance & Contracts

```bash
bun run governance:validate
bun run prompt:validate
bun run contracts:verify
bun run contracts:export
bun run audit:rules
bun run audit:umbrella:validate
bun run audit:umbrella:json
bun run audit:theme-tokens
bun run audit:research-ui
bun run workflow:check
bun run testability:check
```

### D.3 Correctness

```bash
bun run typecheck
bun run test
bun run test:scripts
bun run certify:knowledge
bun run lint
```

### D.4 Security & Supply Chain

```bash
bun run audit                # dependency advisories
npm audit --json
bun run licenses list
rg -n '(api[_-]?key|secret|private[_-]?key|access[_-]?token)\s*[:=]' \
   --glob '!**/node_modules/**'
rg -n 'BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY'
```

> Report secret *locations* and *kinds*. Never reproduce secret values in the report.

### D.5 Build & Release

```bash
bun run build
bun run release:check
bun run runtime:evidence
```

### D.6 History & Velocity

```bash
git log --oneline -50
git log --format='%ad' --date=format:'%Y-%m' | sort | uniq -c
git shortlog -sn --all | head -20
git log --diff-filter=D --name-only --oneline | head -40
```

> Use history to distinguish *recently introduced* problems from *long-standing* ones, and to reveal abandoned subsystems.

### D.7 Counter-Trend Research (Phase 1B)

```bash
# trending + recently-created repositories in the domain
# (use the GitHub search/trending UI or the API; record the query and date)

# acceleration / deceleration signals per candidate
git -C <candidate-repo> log --since="18 months ago" --oneline | wc -l
git -C <candidate-repo> log -1 --format=%cI     # last commit date
git -C <candidate-repo> shortlog -sn --all | head

# deprecation, reversal, abandonment evidence
git -C <candidate-repo> log --grep="deprecat\|migrat\|revert\|switching away" -i --oneline
git -C <candidate-repo> log --diff-filter=D --name-only --oneline | head -40
```

### D.8 Revelation Corpus & Consultation (Phase 1C)

```bash
# sync the pinned canonical corpus and certify the knowledge graph
bun run corpus:sync
bun run certify:knowledge

# witness package unit + certification suites
bun run --filter @moon/witness test
bun run test packages/moon-witness/tests/knowledge-certification.test.ts

# four-family readiness: inspect manifests, policies, and source capability
# wx.source.manifest (licenseStatus, revelationFamily, policyId, checksums)
# wx.source.policy  (authorityClass, allowedEngineUse)
# wx.source         (capability, scriptureFamily, revision, artifactChecksum)
# wx.scripture     (canonicalCode must be one of QURAN / TAWRAT / ZABUR / INJIL)

# Mizan balance evaluation used for multi-criteria direction assessment
bun run --filter @moon/mizan test
```

> Retrieval through the engines (`revelation-query`, `cross-scripture`, `lexical-analysis`, `divine-expression`, `concept-evidence`, `research-hypothesis`, `figure-tradition`) is the canonical path for consultation. Cite `canonical_reference` from the returned passage.

---

## APPENDIX E — OUTPUT LANGUAGE & FORMATTING CONVENTIONS

### E.1 Language

- Report in the language specified in the Project Input block (default: Indonesian).
- Keep code identifiers, file paths, package names, command names, and technical terms in their original form — do not translate them.
- Keep citations in their original form.
- Maintain a consistent technical register: precise, non-promotional, no filler.

### E.2 Formatting

- Use Markdown. Headings mirror the report structure in §13.1.
- Use tables for comparisons and matrices; use lists for sequences and registers; use short prose for reasoning.
- Use fenced code blocks with a language tag for commands and code.
- Use `> [!NOTE]` / `> [!WARNING]` / `> [!IMPORTANT]` callouts sparingly, only for genuine caveats and blockers.
- Mermaid diagrams only where they materially clarify a dependency chain, data flow, or architectural boundary.
- Never decorate. No emojis in headings, no banners, no pseudo-ASCII art.

### E.3 Consistency Rules

- One severity vocabulary (§C.5) across the whole report.
- One task-ID scheme across backlog, matrix, and roadmap.
- Every task referenced in the roadmap exists in the backlog, and vice versa.
- Every citation in the bibliography is referenced in the body, and every body citation appears in the bibliography.

### E.4 Reading Paths

Support three readers with one document:

- **Decision-maker** — Executive Summary → Top 10 Actions → Roadmap waves.
- **Engineer** — Task cards → dependency matrix → relevant audit section.
- **Researcher** — Gap analysis → idea cards → bibliography.
- **Strategist** — Trend Baseline → Counter-Trend Register → Revelation Consultation → Idea Cards.

State this reading map at the top of the report.

---

## APPENDIX F — COUNTER-TREND SIGNAL TAXONOMY & REVEALED-PREFERENCE METHOD

### F.1 Signal Taxonomy (Extended)

Use these codes in the Counter-Trend Register so signals can be aggregated and counted.

| Code | Signal | Typical evidence | Reliability |
|---|---|---|---|
| `CT-DEPRECATION` | Premature deprecation | Tool deprecated before a proven successor exists | Medium — motives vary |
| `CT-ABANDONMENT` | Silent abandonment | 12+ months of no releases on a widely used project | High — verifiable from git history |
| `CT-REVERSAL` | Public architectural reversal | Engineering blog documenting a move away from X | High — first-party evidence |
| `CT-CONSTRAINT-WALL` | Scaling/regulatory limit | Incident report or hard limit hitting a hard ceiling | High — concrete and dated |
| `CT-CONSOLIDATION` | Toolchain consolidation | Acquisitions, repo mergers, deprecation chains | High — verifiable |
| `CT-NEGATIVE-RESULT` | Research showing underperformance | Peer-reviewed negative result or replication failure | High — strongest signal class |
| `CT-ECOSYSTEM-DRIFT` | Standard diverging from popular implementation | RFC dispute, competing specs | Medium — slow-moving |
| `CT-ANTI-HYPE` | Explicit defense of the minority approach | "We built this without X" writeup | Medium — motivated, but concrete |
| `CT-REGULATORY` | Jurisdiction rejecting trend assumptions | Policy draft, legal opinion | High — authoritative |
| `CT-LATENT-NEED` | Repeated custom workaround | Same stack overflow answer across many threads | Medium-high — pattern evidence |
| `CT-EMERGING-ORTHODOXY` | New practice already standard in a niche | Academic lab repos, lightning talks | Medium — small sample |
| `CT-COMPLEXITY-DEBT` | Trend complexity exceeds benefit | "We deleted 200k lines" retrospective | High — self-reported but concrete |
| `CT-PREMIUM-INCUMBENT` | Trend led by a vendor with a business model | Vendor-led adoption, lock-in artifacts | Medium — incentive visible |
| `CT-REGULATORY-CAPTURE` | Consensus enforced by policy rather than merit | Governance body aligned with one vendor | High — structural |

### F.2 Revealed-Preference Method

When stated preferences and revealed preferences diverge, trust the revealed one — but only after checking for constraint effects.

| Step | Action |
|---|---|
| 1 | Identify the **stated** preference (docs, conference talks, README claims) |
| 2 | Identify the **revealed** preference (what the code actually does, what the dependency graph actually contains) |
| 3 | Locate the **divergence** — this is the primary evidence |
| 4 | Test alternative explanations: constraint (team size, deadline), inertia (legacy), risk aversion, or genuine disagreement |
| 5 | If constraints explain it, record the constraint — it may be a future opportunity, not a failure |
| 6 | If nothing explains it, treat the divergence as an unresolved conflict and label it `CONFLICTED` |

> This method mirrors the repository's own `OPERATIONAL_STATUS_SELECTION`, which includes `CONFLICTED` and `INSUFFICIENT_EVIDENCE`. Use those states rather than forcing a verdict.

### F.3 Counter-Trend Reasoning Templates

**Template A — Trend right, implementation wrong**
```text
Consensus: <X>
Our repo currently: <misuse of X>
Verdict: CONVERGENT — keep X, fix our usage
Why: the trend's goal is right; our execution diverges from it
Action: <specific correction>
Falsification: <metric that would show X itself is the problem>
```

**Template B — Trend wrong for this domain**
```text
Consensus: <X>
Why it fails here: <constraint: scale / language / regulation / data sensitivity>
Evidence: <source showing X's limit>
Alternative: <Y>
Reversal test: survives both worlds? <yes/no + why>
Downside if wrong: <bounded, quantified>
Verdict: ROBUST_DIVERGENCE | HEDGED_BET
```

**Template C — Trend premature**
```text
Consensus: <X>
Prematurity evidence: <CT-DEPRECATION / CT-ABANDONMENT / CT-NEGATIVE-RESULT>
What exists today: <partial capability>
Cost of waiting: <low, because the interface stabilizes>
Cost of adopting now: <high, because churn>
Verdict: HEDGED_BET — invest in optionality (abstraction), not in adoption
```

**Template D — Different direction entirely**
```text
Current consensus: <X>
Our domain's actual bottleneck: <Y>
Non-obvious direction: <Z>
Why Z is reachable for us: <existing asset that enables it>
Moat: <what compounds>
Verdict: STRATEGIC — usually LATER horizon
```

### F.4 Counter-Trend Verification Checklist

- [ ] Every trend claim has a dated, primary-source citation.
- [ ] Every counter-claim has evidence that is *against* the trend, not merely absence of support.
- [ ] The trend was steelmanned: the strongest version of the consensus is stated before it is critiqued.
- [ ] Incentive analysis is done on both the trend and the proposed counter-direction.
- [ ] Tail risk is quantified, not just noted.
- [ ] At least one direction in the register says "the trend is right for us" — a register with no `TREND_FOLLOWING` entry is a red flag for manufactured contrarianism.
- [ ] No counter-proposal rests on settled science, established security practice, or established clinical evidence.

---

## APPENDIX G — REVELATION CONSULTATION PROTOCOL & AUTHORITY MATRIX

### G.1 Canonical Authority Matrix (Repository-Native)

This mirrors the policy already encoded in the repository. **When the repository's live policy differs from this table, the repository's policy wins** and the divergence is reported as a finding.

| Source | Family code | Authority class | Allowed engine use | Normative weight |
|---|---|---|---|---|
| Al-Qur'an | `QURAN` | `PRIMARY_NORMATIVE` | `NORMATIVE_CORE` | Normative anchor |
| Tawrat (Torah) | `TAWRAT` | `COMPLEMENTARY_REVELATION_REFERENCE` | `COMPLEMENTARY_REFERENCE` | Corroborative / contextual |
| Zabur (Psalms) | `ZABUR` | `COMPLEMENTARY_REVELATION_REFERENCE` | `COMPLEMENTARY_REFERENCE` | Corroborative / contextual |
| Injil (Gospel) | `INJIL` | `COMPLEMENTARY_REVELATION_REFERENCE` | `COMPLEMENTARY_REFERENCE` | Corroborative / contextual |
| Hadith / Sunnah | — | `TRADITION_CONTEXT` | `CONTEXTUAL` | Explanatory framing |
| Tafsir / Commentary | — | `INTERPRETIVE` | `RESEARCH_ONLY` | Named interpretation |
| Academic research | — | `RESEARCH` | `RESEARCH_ONLY` | Secular evidence |

### G.2 Four Registers

| Register | Family | Question it answers | Typical use in consultation |
|---|---|---|---|
| **Normative** | `QURAN` | What is affirmed as the governing principle? | Anchors the principle |
| **Wisdom** | `ZABUR` | What is the reflective, moral-sentient register? | Frames human limits, mercy, judgment |
| **Covenant** | `TAWRAT` | What is the structural, rule-bound, communal register? | Grounds obligation, justice, community responsibility |
| **Narrative** | `INJIL` | What is the relational, ethical, narrative register? | Grounds truth, humility, service, care for the neighbor |

### G.3 Retrieval Targets in the Repository

| Engine | File | Use for |
|---|---|---|
| `revelation-query` | `packages/moon-witness/src/engines/revelation-query.ts` | Family-filtered passage retrieval with translations, transliterations, lexical data |
| `cross-scripture` | `packages/moon-witness/src/engines/cross-scripture.ts` | Inter-family comparison with evidence classification |
| `lexical-analysis` | `packages/moon-witness/src/engines/lexical-analysis.ts` | Root/lemma/lexeme analysis and occurrence provenance |
| `divine-expression` | `packages/moon-witness/src/engines/divine-expression.ts` | Divine Name / attribute / predicate / action / relation expressions |
| `concept-evidence` | `packages/moon-witness/src/engines/concept-evidence.ts` | Concept → evidence linkage |
| `research-hypothesis` | `packages/moon-witness/src/engines/research-hypothesis.ts` | Support / contradict / ambiguous counting over assertions |
| `figure-tradition` | `packages/moon-witness/src/engines/figure-tradition.ts` | Figure and transmission-lineage linkage |

### G.4 Consultation Workflow

```text
Strategic direction (from Phase 1B / Phase 9)
        ↓
Precise decision question
        ↓
Retrieve passages via revelation-query (family filter)
        ↓
Cross-reference via cross-scripture
        ↓
Classify evidence strength (EXPLICIT_SOURCE_MENTION /
   CURATED_SOURCED_RELATION / ACCEPTED_ASSERTION /
   DERIVED_ASSERTION / HYPOTHESIS)
        ↓
Preserve divergence; record convergence
        ↓
Extract a testable engineering principle
        ↓
Acceptance criterion + verification method
        ↓
Task in backlog
```

### G.5 Corpus-Capability Readiness Matrix (Report Template)

Fill one row per revelation family.

| Family | Manifest admitted? | `licenseStatus` | Policy assigned | Source record | Text capability | Retrieval works? | Script/rendering | Lexical support | Readiness | Gap |
|---|---|---|---|---|---|---|---|---|---|---|
| `QURAN` | | | | | | | | | | |
| `TAWRAT` | | | | | | | | | | |
| `ZABUR` | | | | | | | | | | |
| `INJIL` | | | | | | | | | | |

Readiness states:

- `READY` — manifest approved, policy assigned, text retrievable, rendering correct.
- `PARTIAL` — source exists but capability or coverage is incomplete.
- `REFERENCE_ONLY` — identified but no text; may cite identity, not content.
- `UNAVAILABLE_IN_CORPUS` — no admitted source; consultation for this family is not possible without a corpus admission task.

### G.6 Principle Extraction Table (Report Template)

| # | Engineering principle | Source basis (family + reference) | Authority class | Applied to | Testable acceptance criterion | Verifiable by | Mode |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | `RESEARCH_LENS` |

### G.7 Consultation Anti-Pattern Checklist

- [ ] No passage cited that was not retrieved from the corpus.
- [ ] No surah:ayah, hadith number, or commentator attribution invented.
- [ ] No family elevated above its permitted authority class.
- [ ] No complementary reference presented as substitutable for normative core.
- [ ] No divergence between families resolved silently.
- [ ] No consultation output that failed to become a testable engineering principle.
- [ ] No corpus gap filled by silently importing an external translation or commentary.
- [ ] Every output labeled `RESEARCH_LENS` and framed as informing, not determining.
- [ ] No apologetic use — the consultation is permitted to constrain or reject a direction.
