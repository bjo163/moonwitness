# Mission UI guidelines

MoonWitness OS presents itself as an instrument console. This is the visual
specification for the shared design system and the public surfaces.

This specification replaces the earlier publication-style guidance. The console
is the product surface now, and the reading surfaces are a mode inside it.

## The palette

The platform is dark-first. The default surface is deep space, and the
instrument panels are lit by a single cyan signal.

| Role | Token | Dark | Light |
| --- | --- | --- | --- |
| Background | `--background` | `#05090F` | `#FFFFFF` |
| Panel | `--card` | `#0A1620` | `#F7FAFC` |
| Primary signal | `--primary` | `#00DEFF` | `#0B5C6E` |
| Secondary signal | `--secondary` | `#40DFA3` | `#0F7A55` |
| Accent | `--accent` | `#A100C0` | `#7A0093` |
| Warning | `--warning` | `#F5B924` | `#8A5D00` |
| Danger | `--destructive` | `#FF4444` | `#C81E1E` |
| Muted text | `--muted-foreground` | `#94A5BE` | `#5A6B7D` |
| Foreground | `--foreground` | `#E8F0F8` | `#0A1620` |

Four surface levels carry elevation: `--surface-1` through `--surface-4`. Use
them instead of stacking translucent overlays.

Every foreground and background pairing must clear 4.5:1 in both modes. The
accent purple is a border and glow colour, never a foreground pair, because it
does not reach that ratio against the deep surface.

## Typography

Four faces carry four roles.

| Role | Face | Use |
| --- | --- | --- |
| Display | Orbitron | Section titles, instrument labels, the wordmark |
| Technical | JetBrains Mono | Identifiers, codes, endpoints |
| Numeric | IBM Plex Mono | Live counters, measurements, timestamps |
| Interface | Inter | Body copy, form labels, buttons |
| Arabic | Amiri | Scriptural Arabic, through `.arabic-text` |

Instrument labels are uppercase and tracked. Display type may be large:
`text-2xl` through `text-4xl` is normal for a section title. Reading copy is
never larger than `text-lg`, never tighter than `leading-relaxed`, and never
wider than a readable measure.

## The twelve layout templates

Every page is built from one of these. A new page that invents its own frame
is a defect.

| # | Template | Shape |
| --- | --- | --- |
| A | Numbered header, three columns | header, left rail, centre, right rail, bottom row, status strip |
| B | Centre canvas | header, left rail, large canvas, right rail, telemetry strip |
| C | Filter rail and scroller | header, filter chips, left rail, horizontal card scroller |
| D | Search centric | header, source rail, search and results, insight rail, wide strip |
| E | Dense dashboard | icon bar, stat row, three stacked tiers, footer |
| F | Canvas with dual rail | icon bar, filter rail, large canvas, detail rail, stat tiles |
| G | Card grid and banner | icon bar, hero, filter row, card grid, four columns, banner |
| H | Rail and table | icon bar, left rail, data table, insight charts |
| I | ERP shell | 230px sidebar, content, 300px right rail |
| J | Numbered matrix | ERP shell, hero band, cards numbered 01..N, status rail |
| K | Master and detail | ERP shell, tab row with counts, list and detail pane |
| L | Consumer shell | top navigation, status chips, centred hero, columns |

## The chrome

Every public page opens and closes the same way.

**The header** carries the section number in a bracketed chip, the title in the
display face, and the quotation in the middle. The right side carries the live
readout, usually a clock.

**The quotation** shows the Arabic, its translation, and the citation. The
Arabic keeps its own direction and a line height of at least 2 so the
diacritics stay readable. Verify every citation against a canonical source
before it ships.

**The status strip** closes the page with the live counters, the system
identifier, and the synchronisation state.

## The eight card archetypes

| Archetype | Carries |
| --- | --- |
| Information | A specification table of label and value pairs |
| Metric | A counter with an optional delta and sparkline |
| Module | An icon, a description, a progress rail, and a stat footer |
| Command | A numbered instruction with an action |
| Timeline | An axis with dated nodes |
| Issue | A problem with its severity and measured impact |
| Task | Tracked work with its code, status, and completion |
| Research | A study with its discipline, age, and progress |

Shared primitives live in `packages/ui`: `MissionCard`, `MissionCardHeader`,
`InformationCard`, `MetricTile`, `ModuleCard`, `CommandCard`, `IssueCard`,
`TaskCard`, `ResearchCard`, `Chip`, `Scanline`, `GlowPulse`, `BinaIndicator`,
`RadarSweep`, `MissionHeader`, `MissionStatusStrip`, and `ArabicQuote`.

Build a new primitive only when none of these carries the behaviour.

## Accessibility

Keep Light, Dark, and System modes selectable at runtime. The console is dark
by default, not by force: the theme must still respond to the reader's
preference.

Use semantic tokens only. A raw hex value or a palette utility such as
`bg-gray-500` is a finding, because the platform must restyle as one system.

Keep visible keyboard focus, a 44px touch target on interactive controls, and
readable Arabic harakat. Check the reflow at 320px and at 200% zoom. Never
compress a reading line height and never disable the reader's text scaling.

## Verification and scope

```bash
bun run audit:rules
bun run typecheck
bun run test
```

`scripts/audit-research-ui.mjs` guards the public surfaces. It checks the
properties a reader depends on: display type that outgrows its panel, arbitrary
tracking, compressed leading and an over-wide measure inside a reading
surface, a decorative bounce on a structural element, and an interactive
control that is too small to reach.

Those checks are regression guards, not a visual audit. Review the composed
page, its hierarchy, its contrast, its responsiveness, and its focus in the
browser against the blueprint.

The canonical reference images live in `apps/web/public/blueprint/`.

## Blueprint coverage

The reference images live in `apps/web/public/blueprint/`. This table is the
completion ledger: it names every reference and where it is served. A row
marked as a gap is a screen that exists in the reference and not in the
product yet.

### Public surface

| Reference | Served by | State |
|---|---|---|
| `00-DESIGN` | `packages/ui/src/styles/globals.css`, `mission-archetypes`, `mission-hud`, `mission-layout` | done |
| `01-home` | `/` and `/home` | partial — the hero reads live state, the lower sections do not |
| `02-section-knowledgeframework` | home section 03 | gap — static module cards |
| `03-section-missioncontroloverview` | home section 07 | gap — literal counters |
| `04-section-knowledge-modules` | home section 07 | gap — literal counters |
| `05-section-missioncontrolobservatory` | home section 02 | done |
| `06-section-history` | home section 04 | gap — literal history |
| `07-section-astronomy` | home section 05 | gap — literal readings |
| `08-section-scricupture` | home section 03 | gap — literal search results |
| `09-section-analitics` | home section 06 | gap — literal progress |
| `10-section-AIKHIDIR` | built, not routed | gap — the dashboard exists and no route reaches it |
| `11-section` | home section 07 | gap — literal community numbers |
| `12-section` | none | gap |
| `13-section` | built, not routed | gap |
| `14-section` | built, not routed | gap |
| `15-section` | built, not routed | gap |
| `16a-section` | none | gap |
| `16b-section` | home section 10 | gap — literal task rows |
| `18-section` | none | gap |
| `19-section` | none | gap |
| `20-section-footer` | home section 08 | gap — the reference landing is far richer |
| `021-AUTHFLOW` | `/auth/login` | done |

### Command centre

| Reference | Served by | State |
|---|---|---|
| `ERP00-section` | `/dashboard` | partial — the layout differs from the reference |
| `ERP01-section-myprofile` | `/profile` | partial — seven of eleven panels |
| `ERP02-section` | none | gap |
| `ERP03-section` | none | gap |
| `ERP04-section` | `/auth/notifications` | partial — a list, not a master and detail |
| `ERP05-section` | none | gap |
| `ERP06-section` | none | gap |
| `ERP07-section-dailytransmisition` | `/observatory/daily-transmission` | partial — a history list, not the mission terminal |
| `ERP09-section-crud-users` | `/users` | partial — the table, not the full CRUD |
| `console` | `/terminal` | partial — a terminal, not the developer centre |

A screen counts as done when it is reachable from a route, reads its state
from the domain, and carries the chrome the reference shows. A screen that
renders a literal number is a gap, however close the layout looks.
