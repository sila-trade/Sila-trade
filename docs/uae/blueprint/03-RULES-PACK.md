# 03 · The UAE rules pack: tariff, taxes, requirements, documents and places

Section 03 of the UAE blueprint. It works to [`docs/uae/SCOPE.md`](../SCOPE.md) and builds on the research in [`docs/uae/research/`](../research/). Item IDs are `RUL-nnn`. Other sections are cited by prefix: ARC (01, architecture and platform), FIL (02, the file and the regimes), DEC (04, declarations, the broker desk and self-clearance), CAR (05, carriage, MPCI and delivery orders), GOV (06, customs and agency desks, banks, billing and platform services), UXD (07, screens, navigation, controls and wording).

## Overview

The rules pack is everything Sila must know about the UAE to put the right documents on a file, check them, estimate what the goods will cost at the border, and say which body decides what. It covers the tariff, the levies, origin and preference, each authority's requirements, prohibitions, the document library, places, calendars, periods, the law behind each rule, and the sources the watcher reads.

The rules core today (`web/src/lib/sila`, about 50.7k lines) already works on this pattern. A requirement registry with a trigger language, a 12-digit tariff, a duty estimate, a law corpus with citations, about 39 fixed-rule checks, a document library, and a regulation watcher. But it holds one country, and several of its shapes are closed TypeScript unions or module constants. This section does two things:

1. **The engine changes** that let the core hold a country with seven customs administrations and a federal layer as data. These are pack keying, administrations, authority marks keyed by body, the trigger extensions, a levy engine in place of `dutyLine`, periods in hours, and per-administration calendars.
2. **The UAE content**, each value with its source, its confidence, and the rule that cites it.

What this section does not design, and what it assumes from the others:

| From | What this section assumes |
|---|---|
| ARC | One deployment per country, with the pack chosen at build and start. One organisation per customs administration, each seeing only its own files. The connector framework. The timer and queue service that runs deadlines counted in hours. Feed jobs (the `Getter`, status checks). The catalogue's per-deployment overlay (`profiles/ae/msg-catalogue.ts`) |
| FIL | The file's flow and end, and each leg's procedure (FIL-002: `Flow`, `Procedure`), legs, direction and several declarations per file. Each leg has a post of entry or exit. The ledger of deposits and guarantees. The after-filing obligations framework, which runs the MOFA, supporting-document and exit-proof items until closure. The link from a re-export file to the file that brought the goods in |
| DEC | Declaration profiles per emirate system, and the sheet's boxes and their mapping. Self-clearance. Importer codes and broker cards held per administration, and which administration a declaration is filed with. Code confirmation by the declarant |
| CAR | The manifest and pre-loading filings (MPCI, ACI, UCI) and the delivery order. This section supplies their periods and their document names |
| GOV | The customs and agency desks, which read the requirements and marks defined here. The screening engine, which reads the list registry defined here. Billing, signatures and analytics (including price benchmarks) |
| UXD | The full screen map, navigation and the UAE Arabic glossary. This section names each control and its term. UXD places it and settles the glossary entry |

**Principles held throughout.**

- Customs, the agencies, banks and carriers decide in their own systems. Every estimate is labelled an estimate. Every approval is recorded with the body's own reference. Sila never shows itself granting anything.
- Every check and suggestion is a fixed rule on codes and confirmed fields.
- Every value in the pack carries its source and its confidence.
- An unsettled value is held as data in the state `toConfirm`, naming the authority to confirm it with. Nothing in the code depends on the value being known.

## Items

| ID | Title | Verdict | Size | Phase |
|---|---|---|---|---|
| RUL-001 | The UAE country pack and pack-keyed registries | Generalise | L | Core |
| RUL-002 | Customs administrations and the federal layer as rules data | New | M | Core |
| RUL-003 | Pack changes: propose, approve, publish | New | M | Core |
| RUL-004 | Trigger language for the UAE | Generalise | M | Core |
| RUL-005 | Authority marks keyed by body | Generalise | M | Core |
| RUL-006 | The UAE 12-digit tariff from Dubai Customs' HS Code Master | Configure | M | Core |
| RUL-007 | Old code to 12-digit code mapping | New | S | Core |
| RUL-008 | Restriction, prohibition and controlling-authority marks per line | New | L | Core |
| RUL-009 | Emirate overlays on a tariff line | New | M | Core |
| RUL-010 | Tariff refresh, versions and re-rating open files | Generalise | M | Core |
| RUL-011 | Tariff search and the goods card | Configure | M | Core |
| RUL-012 | AED, fils and exchange rates | Configure | M | Core |
| RUL-013 | Customs value to the first point of entry | Reuse | S | Core |
| RUL-014 | The levy engine | New | L | Core |
| RUL-015 | Customs duty: ad valorem, specific, mixed and postponed rates | Generalise | M | Core |
| RUL-016 | GCC trade remedies as the UAE applies them | Configure | M | Core |
| RUL-017 | Duty exemptions and reliefs on UAE bases | Generalise | M | Core |
| RUL-018 | Import VAT estimate: TRN, reverse charge, payment at customs, designated zones | New | M | Core |
| RUL-019 | Excise estimate | New | M | Core |
| RUL-020 | Customs and port service fees per emirate | New | M | Core |
| RUL-021 | Deposits, guarantees and payment facilities as data | New | M | Core |
| RUL-022 | Agreement registry: GCC, GAFTA and the CEPAs | New | L | Core |
| RUL-023 | Preferential schedules per agreement | New | L | Core |
| RUL-024 | Preference claim per line and its proof of origin | Generalise | L | Core |
| RUL-025 | Origin of goods out of a free zone and of re-exported goods | Generalise | M | Core |
| RUL-026 | Requirement shape for seven administrations | Generalise | M | Core |
| RUL-027 | Customs requirements | New | M | Core |
| RUL-028 | MOCCAE requirements: animals, plants, fish, seeds, pesticides, fertilisers, veterinary products | New | L | Core |
| RUL-029 | Food requirements: federal law and each emirate's food authority | New | L | Core |
| RUL-030 | MoIAT requirements: ECAS, EQM, halal; Dubai's cosmetics registration | New | L | Core |
| RUL-031 | Medicines and medical products: EDE and MOHAP | New | M | Core |
| RUL-032 | Telecommunications and radio equipment: TDRA | New | S | Core |
| RUL-033 | Controlled goods: MOI, EOCN, FANR, the UAE Media Council, the Kimberley Process office | New | M | Core |
| RUL-034 | Free-zone authorities' requirements | New | M | Core |
| RUL-035 | Federal prohibitions, and the UN measures kept | Generalise | M | Core |
| RUL-036 | Country measures: the UAE's trade suspension with Iran | New | S | Core |
| RUL-037 | Rules reversed: no ban on Israel; the free-zone rule | Retire | S | Core |
| RUL-038 | Measures from circulars | Generalise | M | Core |
| RUL-039 | Sanctions lists in the pack | Configure | S | Core |
| RUL-040 | MOFA commercial invoice attestation | New | M | Core |
| RUL-041 | Document library in UAE names and issuers | Generalise | L | Core |
| RUL-042 | What each UAE document must state | Generalise | M | Core |
| RUL-043 | UAE company papers: trade licence, importer code, broker card, TRN certificate | Generalise | M | Core |
| RUL-044 | Fixed-rule checks for UAE documents | Generalise | L | Core |
| RUL-045 | Reading rules for UAE layouts | Generalise | L | Core |
| RUL-046 | The AI reading hook | New | S | Later |
| RUL-047 | Customs posts by administration and operator | New | M | Core |
| RUL-048 | Free zones by emirate | New | M | Core |
| RUL-049 | UN/LOCODE places for the UAE | Configure | S | Core |
| RUL-050 | Calendars: holidays, weekends, government weeks, banking days | Generalise | M | Core |
| RUL-051 | Periods and deadlines per administration, in days and hours | Generalise | M | Core |
| RUL-052 | The emergency measures layer | New | M | Core |
| RUL-053 | The UAE law corpus | Generalise | XL | Core |
| RUL-054 | Regulation watcher: UAE sources | Configure | M | Core |
| RUL-055 | Research records into pack changes | Reuse | S | Core |
| RUL-056 | The rules workspace for Sila's reviewers | Generalise | M | Core |
| RUL-057 | The rules where the parties meet them | Generalise | M | Core |
| RUL-058 | Pack guards and re-baselined tests | Generalise | L | Core |

Sizes, for one engineer who knows the codebase: 13 L, 35 M, 9 S and 1 XL. That is about 35 to 80 engineer-months; the midpoint, about 55, is the planning figure. RUL-053 (the law corpus) and the requirement content (RUL-027 to RUL-034) carry most of the content effort, and depend on what the authorities confirm ("To confirm with authorities", at the end).

## Conventions used in this section

**Confidence of a value.** Every pack value carries a `basis`, extending today's `Requirement.basis` (`web/src/lib/sila/regulation/requirements.ts:58`) to all pack data:

| `basis` | Meaning | What the screen shows |
|---|---|---|
| `text` | The article is in the corpus (RUL-053) | The citation, which opens the article |
| `list` | An official list or data file Sila holds (the tariff, an authority's published list) | The list's name and its date read |
| `service` | The authority's own service page | The page and the date read |
| `secondary` | A reliable secondary source, named | "Source:" with the name |
| `practice` | The trade's workflow as research found it, no text behind it | `rules.basis.practice` |
| `toConfirm` | Not settled. Names the authority to confirm with | `rules.basis.toConfirm` ("To confirm with {body}"). A `toConfirm` value never blocks a party. It is shown as information, and a check on it only flags |

**Pack data change.** Every change to pack data goes through the propose-approve flow of RUL-003, with an instrument or source. This covers marks, overlays, periods, fees, holidays, agreements, measures, posts and zones. Checklist rules keep `addRule` and `toggleRule` as today, moved under the same flow.

**Words.** Every sentence named below is a catalogue message (`msg-catalogue.ts`, with the UAE overlay `profiles/ae/msg-catalogue.ts` from ARC-003). Keys are given as `area.key`. Every value is typed: `{ org }`, `{ docType }`, `{ date }`, `{ n }`, `{ code }`, `{ key }`. Body names come from the bodies registry (RUL-053) and document names from the library (RUL-041), never from a word module. Arabic terms below are from UAE practice. Where the authorities' own Arabic pages differ, UXD's glossary settles the entry and this section's term is replaced, never duplicated.

**Policy.** Every new command gets a predicate in `web/src/lib/sila/policy.ts`, used by the store, the screens and the server alike. Sila's staff predicates build on `staffCan(st, a, perm)` (`policy.ts:133`): `"rules"` for proposing (today `canEditRules`, `policy.ts:1183`), and `"approve"` for approving (today `canReviewRegulation`, `policy.ts:1258`).

---

## Part A. The pack and its foundations

### RUL-001 The UAE country pack and pack-keyed registries

**Purpose.** Hold everything country-specific as one pack of data, chosen per deployment, so the UAE deployment runs the same engine with UAE content.

**Who.** Sila's engineers (build), and Sila's staff (operator workspace). No party sees the pack as such: they see its effects.

**Today in the code.**

- `HOME` is a build-time constant: country, time zone, weekend, currency with 3 decimals (`web/src/lib/sila/home.ts:8`).
- `HOLIDAYS` is a fixed list ending February 2027 (`home.ts:26`).
- `CONTACT` is one address (`home.ts:46`).
- The tariff is a module-level singleton loaded from `/data/kw-tariff.json` (`tariff.ts:105`), with a core copy in `tariff-core.ts:5`.
- `BodyId` is a closed union (`law.ts:20`), and `BODY_BY_KGAC` maps a tariff's agency numbers to bodies (`law.ts:110`).
- `POSTS` is a constant (`catalog.ts:318`). `GCC` and `GAFTA` are constants (`catalog.ts:390`, `catalog.ts:392`).
- `CUSTOMS = "kgac"` (`gov.ts:25`).
- `PERIODS` is a constant (`periods.ts:7`).
- The server reads the same singletons (`server/src/reference/tariff.ts:12`, `server/src/reference/fx.ts`).

The code-core review counts about 88 references to the single customs organisation and 37 sentences naming the country (`docs/uae/research/code-core.md`).

**Verdict: generalise.**

**Mechanism.**

*Data.* A `Pack` record, one per deployment, loaded at start on the server and baked into the browser bundle, as `HOME` is today:

| Field | Type | UAE value |
|---|---|---|
| `country`, `currency`, `timeZone`, `locale` | — | Not held by the pack: read from the deployment profile (ARC-001: `AE`; AED with 2 decimals, RUL-012; `Asia/Dubai`; `en-GB` and `ar-AE-u-nu-latn`, UXD-001), so one value has one home |
| `administrations` | `Administration[]` | RUL-002 |
| `bodies` | `Body[]` | RUL-053 |
| `instruments` | `Instrument[]` | RUL-053 |
| `tariff` | `TariffRef` (file, version, checksum) | RUL-006 |
| `marks`, `overlays` | per line | RUL-008, RUL-009 |
| `agreements` | `Agreement[]` | RUL-022 |
| `levies` | `Levy[]` | RUL-014 |
| `fees` | `Fee[]` | RUL-020 |
| `securities` | `SecurityKind[]` | RUL-021 |
| `requirements` | `Requirement[]` | RUL-026 to RUL-034 |
| `measures` | `Measure[]` | RUL-035 to RUL-038 |
| `lists` | `ScreeningList[]` | RUL-039 |
| `library` | `LibraryOverlay` | RUL-041 to RUL-043 |
| `posts`, `zones` | `Post[]`, `Zone[]` | RUL-047, RUL-048 |
| `calendars` | `Calendar[]` | RUL-050 |
| `periods` | `Period[]` | RUL-051 |
| `emergency` | `EmergencyMeasure[]` | RUL-052 |
| `sources` | `WatchSource[]` | RUL-054 |
| `fx`, `comtradeReporter` | — | Not held by the pack: the profile's `feeds` (ARC-001; CBUAE rates ARC-034, RUL-012; Comtrade reporter 784 ARC-037, which GOV reads for benchmarks) |
| `version` | string | `ae-YYYY.MM.DD-n`, set by `publishPack` |

*Engine changes.*

1. Closed unions become pack data with a type-level guard. `BodyId`, the post ids and the zone ids become `string` keyed by pack, and a generated `ae.ids.ts` (built from the pack by a script) keeps compile-time checking of ids used in code. `BODY_BY_KGAC` is retired (RUL-005).
2. Every registry reads `PACK` instead of its module constant: `REQUIREMENTS`, `BODIES`, `INSTRUMENTS`, `POSTS`, `RULES`, `HOLIDAYS` and `PERIODS`.
3. `isHome(country)` (`home.ts:49`) stays, reading the profile's country (ARC-001).
4. The server's reference tables gain a `pack` column (`ref_tariff_versions`, `ref_fx_rates`, rules, measures, posts). The column named `kwd` in `ref_fx_rates` is renamed to `rate` with a `base` column.

*Commands.*

| Command | Inputs | Policy | Effect |
|---|---|---|---|
| `publishPack` (system) | none | system only | On start, the server publishes the pack version it carries, as `publishRules` does today (`server/src/core/registry.ts:552`). The ledger records `pack.published` with the version and the SHA-256 of the pack file |

*Audit and ledger.* Each file keeps the pack version it was last rated under (`s.packVersion`), as `KeptRates` keeps the rate table (`tariff.ts:1014`). A declaration approved under one version is shown at that version.

**Screens and controls.** The operator's Platform health (منصة صلة: سلامة النظام) shows "Rules pack" (حزمة القواعد) with its version and date published (`rules.pack.version`), and the count of `toConfirm` values (`rules.pack.toConfirm`, a count message). No action on this screen.

**Edge cases.**

- A file opened under one pack version and re-rated under the next keeps a history line: `history.pack.rerated`, typed values `{ code: version }`.
- A build whose pack fails validation (a requirement citing an instrument the corpus lacks) does not start. The status check `pack` reads failed with the first error. The deploy script already refuses a commit without a passed release run.

**Basis.** Architecture, not law. The code-core review lists what a pack needs (`docs/uae/research/code-core.md`, "What a country pack needs").

**Size.** L: the unions, the registries, the server columns, and the test re-keying in RUL-058.

**Dependencies.** ARC (the deployment per country, the catalogue overlay). Every other RUL item reads the pack.

**Phase.** Core.

**Acceptance.**

- No module in `web/src/lib/sila` or `server/src` reads a country constant except through `PACK`. A guard (`server/test/pack-keyed.test.ts`) greps for the retired identifiers (`HOME.country` literals, `"kgac"`, `BODY_BY_KGAC`, `POSTS[`) and fails on any.
- The UAE pack validates: every id it references resolves.
- The walks run on the UAE pack (RUL-058).

### RUL-002 Customs administrations and the federal layer as rules data

**Purpose.** Name each body that runs customs in the UAE, and what the rules need to know of each: its legal basis, its systems, its posts, its calendar, its fees, periods and overlays.

**Who.** Read by every rule. Seen by every party through the post and the administration named on a file and its legs. Edited by Sila's staff through RUL-003.

**Today in the code.** One customs organisation (`gov.ts:25`, `CUSTOMS = "kgac"`). One body record for customs in `law.ts:48`. Today the code holds one customs administration; the UAE needs seven plus the federal layer.

**Verdict: new.** The organisations themselves and their visibility are ARC's. This item is the rules data each organisation points to.

**Mechanism.**

*Data.* `Administration`:

| Field | Type | Notes |
|---|---|---|
| `id` | string | `dxb`, `auh`, `shj`, `ajm`, `uaq`, `rak`, `fuj`; federal: `icp`, `naic` |
| `emirate` | ISO 3166-2 | `AE-DU`, `AE-AZ`, `AE-SH`, `AE-AJ`, `AE-UQ`, `AE-RK`, `AE-FU`; none for federal |
| `kind` | `"customs" \| "federal"` | |
| `name` | Bi | From the body registry (RUL-053): Dubai Customs (جمارك دبي); General Administration of Customs, Abu Dhabi (الإدارة العامة للجمارك – أبوظبي); Sharjah Ports, Customs and Free Zones Authority (هيئة موانئ وجمارك ومناطق الشارقة الحرة); Department of Ports and Customs, Ajman (دائرة الموانئ والجمارك – عجمان); Ports, Customs and Free Zone Corporation, Umm Al Quwain; Customs Department, Ras Al Khaimah (دائرة جمارك رأس الخيمة); Fujairah Customs (جمارك الفجيرة); Federal Authority for Identity, Citizenship, Customs and Port Security (الهيئة الاتحادية للهوية والجنسية والجمارك وأمن المنافذ); National Advance Information Centre. UXD's glossary settles the Arabic of UAQ and NAIC |
| `body` | BodyId | Its entry in the bodies registry |
| `law` | Cite[] | Dubai Law 1/2001; Abu Dhabi Law 1/2025; Sharjah Decree-Law 5/2020; Ajman Emiri Decree 15/2011; UAQ Ruler's decree (`toConfirm`); RAK `toConfirm`; Fujairah `toConfirm`; ICP DL 14/2021 (`docs/uae/research/legal.md`) |
| `systems` | `{ id, name, kind }[]` | Dubai: Mirsal 2, Dubai Trade. Abu Dhabi: CustomsGX, ATLP. Sharjah: SILS. Ajman: Enjaz. RAK: Al Saqr. Fujairah: AlFajr. UAQ: `toConfirm` (`docs/uae/research/emirates.md`, `ports.md`). DEC's declaration profile points here |
| `posts` | PostId[] | RUL-047 |
| `zones` | ZoneId[] | RUL-048 |
| `calendar` | CalendarId | RUL-050 (Sharjah's government week differs) |
| `feeSchedule` | FeeScheduleId | RUL-020 |
| `periods` | overrides | RUL-051 |
| `foodAuthority` | BodyId | RUL-029. Dubai Municipality; ADAFSA; Sharjah City Municipality; Ajman Municipality; RAK Municipality Public Health; Fujairah Municipality and UAQ Municipality (`toConfirm`) |
| `brokerRule` | `{ ownBroker: boolean; basis }` | RAK and Fujairah require their own approved broker (`docs/uae/research/pains.md`). DEC reads it |
| `importerCode` | `{ name: Bi; issuer; format?: RegExp; validity?: PeriodId; feeIds }` | RUL-043 |
| `sees` | `"own" \| "federal"` | Visibility rule name, applied by ARC |

*Commands.* No command of its own. Changes go through `proposePackChange` with `kind: "administration"` (RUL-003).

*Rules.* `administrationOf(post)` replaces `customsAt(post)` (`catalog.ts:355`). A leg's administration is its post's (FIL). The federal layer never owns a post. It has requirements of its own (MPCI in CAR) and reads what federal law gives it (ARC).

**Screens and controls.** Rules workspace, tab "Administrations" (الإدارات الجمركية): one row per administration, with name, emirate, systems, posts count, food authority and calendar, and "Open" (فتح) showing the record with every field's source. States: empty (never, since the pack ships seven plus two); a `toConfirm` field shows `rules.basis.toConfirm`.

**Edge cases.**

- An administration that moves its system (Abu Dhabi from Dhabi to CustomsGX, in phases) holds both, with `from`/`to` dates. DEC's profile chooses by the declaration's day.
- An emirate that transfers its customs powers to ICP (DL 14/2021 Art. 13, `legal.md`) is a pack change: its administration gets `delegatedTo: "icp"` from a date, and its posts keep their ids.

**Basis.** UAE Constitution Arts. 11, 120(6), 122; ICP DL 14/2021 Art. 5 and Art. 13; each emirate's law above (`docs/uae/research/legal.md`).

**Size.** M.

**Dependencies.** RUL-001, RUL-053. ARC (organisations per administration).

**Phase.** Core.

**Acceptance.**

- Every post belongs to exactly one customs administration.
- Every administration has a calendar, a fee schedule and a food authority, or a `toConfirm` naming the body to confirm with.
- Every field shows its source.

### RUL-003 Pack changes: propose, approve, publish

**Purpose.** One way to change any pack value: proposed by one of Sila's staff with its source, approved by another, then applied to every open file it touches.

**Who.** Sila's staff in the operator workspace, with `rules` to propose and `approve` to approve. Parties see only the effect: a recheck notice on their files.

**Today in the code.**

- `addRule` and `toggleRule` change checklist rules directly (`server/src/core/registry.ts:536`, `:550`; `canEditRules`, `policy.ts:1183`).
- `decideRegChange` records a reviewer's decision on a watcher change (`registry.ts:565`; `canReviewRegulation`, `policy.ts:1258`).
- `publishBan` and `liftBan` record measures (`registry.ts:572`, `:580`).

Approval is one person's act, except the regulation review.

**Verdict: new.** It wraps the existing commands.

**Mechanism.**

*Data.* `PackChange`:

| Field | Type |
|---|---|
| `id` | string |
| `kind` | `"tariff" \| "mark" \| "overlay" \| "rule" \| "requirement" \| "measure" \| "agreement" \| "schedule" \| "levy" \| "fee" \| "security" \| "period" \| "calendar" \| "holiday" \| "post" \| "zone" \| "administration" \| "body" \| "instrument" \| "list" \| "source" \| "emergency"` |
| `op` | `"add" \| "change" \| "retire"` |
| `target` | id of the value, absent for `add` |
| `payload` | the value, validated by the kind's Zod schema (the same schema the pack file is validated with) |
| `source` | `{ instrument?: string; url?: string; basis; read: date }` |
| `regChange` | the watcher change it answers, optional (`decideRegChange`) |
| `proposedBy`, `proposedAt` | person, time |
| `state` | `proposed → approved → applied`, or `proposed → rejected`, or `proposed → withdrawn` |
| `decidedBy`, `decidedAt`, `reason` | person, time, text |
| `impact` | `{ files: n; lines: n; requirements: string[] }`, worked out on proposal by `impactOf` (generalising `regulation/impact.ts`) |

*Commands.*

| Command | Inputs | Policy | Transition |
|---|---|---|---|
| `proposePackChange` | kind, op, target?, payload, source, regChange? | `canProposePackChange = staffCan(st, a, "rules")` | → `proposed` |
| `withdrawPackChange` | id | the proposer, while `proposed` | `proposed → withdrawn` |
| `approvePackChange` | id | `canApprovePackChange = staffCan(st, a, "approve") && change.proposedBy !== a.person` | `proposed → approved → applied` (one transaction). The pack's live table is updated, its version incremented, and files touched are rechecked as by `recheckFiles` and `retariffFiles` (`registry.ts:408`, `:410`) |
| `rejectPackChange` | id, reason | as approve | `proposed → rejected` |

`addRule`, `toggleRule`, `publishBan` and `liftBan` become `proposePackChange` with their kind. Their screens keep their forms and submit a proposal. A sandbox (Test) setting `PACK_SELF_APPROVE=on` lets one person approve their own change, for tests only. It is refused on production, and a status check reports it.

*Rules.*

- A change citing an instrument the corpus lacks is refused (`pack_unknown_instrument`), unless its basis is `secondary`, `practice` or `toConfirm` with a source given.
- A `toConfirm` value names the authority (`confirmWith: BodyId`).

*Notifications.* Each party with an open file the change touches gets the existing recheck notice, with the change's message (`notice.pack.changed`, typed `{ msg }` of the change's summary).

*Audit and ledger.* `audit.packChange.proposed`, `.approved`, `.rejected`, `.withdrawn`. The ledger entry `pack.changed` records the change id, kind, target, the payload's SHA-256, proposer, approver and new pack version.

**Screens and controls.** Rules workspace, tab "Changes" (التغييرات):

| Control | Label (EN / AR) | States |
|---|---|---|
| Filter | Proposed / Applied / Rejected (مقترح / مطبّق / مرفوض) | default Proposed |
| Row | kind, target, summary, source, proposer, date, impact count | |
| Button | Approve (اعتماد) | disabled for the proposer (`policy.packOwnChange`) or without `approve` |
| Button | Reject (رفض) | opens a reason field, required |
| Button | Withdraw (سحب) | proposer only |
| Link | Files affected (الملفات المتأثرة) | opens the list from `impact` |

Empty state: `rules.changes.none`.

**Edge cases.**

- Two proposals on the same target: the second is refused while the first is `proposed` (`pack_target_busy`).
- An approval after the target changed by a release: refused (`pack_stale`), and the proposer re-proposes.

**Basis.** Sila's own control, with two people on every rule change: decisions stay recorded with the instrument.

**Size.** M: commands, policy, the screen tab, the migration of four existing commands, walks for propose, approve, reject and withdraw.

**Dependencies.** RUL-001, RUL-053.

**Phase.** Core.

**Acceptance.**

- No pack value changes except through an applied `PackChange`. A guard holds that every row of every pack table carries the id of the change that set it, or `release` for values shipped in the pack file.
- No change is applied by its proposer outside a sandbox.

### RUL-004 Trigger language for the UAE

**Purpose.** Let a requirement, a rule, a fee or a period say when it applies in terms of the UAE's facts: the emirate and administration, the zone, the regime, the leg, the direction, the agreement claimed, a value threshold, and a party's registration.

**Who.** Read by the rules everywhere. Written by Sila's staff in requirements and rules (RUL-003).

**Today in the code.** The `Trigger` union (`regulation/trigger.ts:10`) holds:

- line facts: `kgac`, `hs`, `prohibited`, `decree`;
- origin facts: `origin`, `country`, `shippedFrom`, `party`;
- file facts: `from`, `mode`, `firstImport`;
- combinators: `all`, `any`, `not`.

It has one evaluator, `meets` (`trigger.ts:51`), and `fileMeets` (`trigger.ts:106`). `FileFacts` holds origin group, origin, from, parties, mode, firstImport and day.

**Verdict: generalise.** The evaluator's three-valued logic stays as is.

**Mechanism.**

*Data.* Trigger cases added (each an object key; the evaluator gets one branch each):

| Case | Reads | Example |
|---|---|---|
| `{ mark: BodyId[] }` | the line's authority marks (RUL-005), replacing `kgac` | `{ mark: ["moccae"] }` |
| `{ markKind: ("approval" \| "prohibited" \| "conformity")[] }` | the kind of mark | |
| `{ admin: AdminId[] }` | the administration of the leg being evaluated (FIL) | `{ admin: ["dxb"] }` for Dubai's cosmetics registration |
| `{ emirate: string[] }` | the emirate of the leg's post (ISO 3166-2) | |
| `{ postKind: ("sea" \| "air" \| "land" \| "inland" \| "zone")[] }` | the post's kind | |
| `{ zone: ZoneId[] \| "any" }` | the leg's free zone, origin or destination | |
| `{ designatedZone: true }` | the zone is a VAT designated zone (RUL-048) | |
| `{ flow: Flow[] }` | the file's flow (FIL-002: `import`, `bonded`, `reexport`, `zone`) | `{ flow: ["import", "zone"] }` |
| `{ procedure: Procedure[] }` | the declaration's or leg's procedure (FIL-002: `home_use`, `transit`, `zone_in`, `zone_out`, `zone_to_zone`, `warehouse_in`, `warehouse_out`, `reexport`, `statistical`) | `{ procedure: ["home_use"] }` (home use, from abroad or out of a zone) |
| `{ leg: ("entry" \| "transit" \| "exit") }` | the leg's role | |
| `{ direction: ("in" \| "out") }` | into or out of the customs territory | |
| `{ agreement: AgreementId[] }` | the preference claimed on the line (RUL-024) | |
| `{ destination: string[] }` | country the goods leave for (re-export) | Iran suspension (RUL-036) |
| `{ valueOver: { aed: number; of: "invoice" \| "line" \| "file" } }` | a value in AED at the day's rate | MOFA's AED 10,000 per invoice (RUL-040) |
| `{ partyHas: ("trn" \| "trnLinked" \| "importerCode" \| "aeo")[] }` | the importer's (or declarant's) papers, for the leg's administration | reverse charge (RUL-018) |
| `{ on: { from?: date; to?: date } }` | the arrival or declaration day; replaces `from` with a range | emergency measures (RUL-052) |

`FileFacts` gains `admin`, `emirate`, `postKind`, `zone`, `flow`, `procedure`, `leg`, `direction`, `agreements` (per line), `destination`, `values` and `partyPapers`. These are filled by `factsOf` (`engine.ts:121`), extended to evaluate per leg: a file with three legs evaluates each leg's requirements with that leg's facts. FIL gives the legs.

*Rules.* `readsLines` and `readsOrigin` (`trigger.ts`) grow cases for `mark`, `markKind` and `agreement`. A trigger with `admin` or `emirate` on a file with no leg yet is `undefined`: shown as possible, never asked.

*Words.* `regulation/words.ts` gives each new case its sentence for the rules page: `trigger.admin`, `trigger.procedure` and so on, with typed values.

**Screens and controls.** The rule and requirement editor (RUL-056) gets a field per case:

- Administration (الإدارة الجمركية): multi-select.
- Regime (النظام الجمركي): multi-select from FIL's list.
- Leg (المرحلة): entry, transit or exit (دخول / عبور / خروج).
- Direction (الاتجاه): in or out.
- Zone (المنطقة الحرة).
- Agreement (الاتفاقية).
- Value over, in AED (قيمة تتجاوز بالدرهم).
- Party has (لدى الطرف): TRN, TRN linked to customs code, importer code, AEO.

**Edge cases.**

- A file whose regime is not chosen yet: regime triggers are `undefined`.
- A requirement with both `admin` and `mark` holds on one leg's line: a Dubai-only rule on a line marked for MOCCAE.

**Basis.** Architecture; each case's use cites its own law in the requirement.

**Size.** M: the evaluator branches, `FileFacts` per leg, words, editor fields, and guards that every case is exercised by at least one pack value.

**Dependencies.** RUL-001, RUL-005. FIL (regimes, legs, direction).

**Phase.** Core.

**Acceptance.**

- Every trigger case is used by at least one requirement, rule, fee or period in the UAE pack, or is marked `reserved` with a reason.
- For every requirement and every leg of every generated walk, `meets` returns the same value whichever order its `all` and `any` members are listed in. A property guard holds this.

### RUL-005 Authority marks keyed by body

**Purpose.** Say on each tariff line which bodies must approve, condition or bar its import, by the body's id in the registry, with the source of each mark.

**Who.** Read by the requirements (RUL-026 to RUL-034), the checks, the goods card (RUL-011), and the customs and agency desks (GOV).

**Today in the code.**

- `KwLine.agencies: number[]` and `prohibited: number[]` hold one customs system's agency numbers (`tariff.ts:46`).
- `BODY_BY_KGAC` maps them to bodies (`law.ts:110`), and `DESKS` maps desks to numbers (`law.ts:151`).
- The trigger case `{ kgac: number[] }` reads them (`trigger.ts`).
- About 59 triggers and 14 checks embed the numbers (`docs/uae/research/code-core.md`).

Today the code holds one administration's numbering; the UAE needs marks by body, because no single UAE numbering is published.

**Verdict: generalise.**

**Mechanism.**

*Data.* `LineMark`:

| Field | Type |
|---|---|
| `code` | the 12-digit line, or a shorter prefix covering every line under it |
| `body` | BodyId |
| `kind` | `"approval" \| "conformity" \| "prohibited" \| "registration" \| "permit"` |
| `scope` | `{ admins?: AdminId[]; procedures?: Procedure[]; direction?: "in" \| "out" }` (absent: everywhere; `Procedure` is FIL-002's) |
| `only` | Bi: what the mark covers beyond the code ("for human consumption"), shown, never decided |
| `source` | as RUL-003 |
| `from`, `to` | dates |

The tariff line read by the rules (`TariffLine`, `trigger.ts`) becomes `{ code, marks: LineMark[], origin?, originGroup? }`. The `kgac`, `prohibited` and `decree` trigger cases are retired in the UAE pack. `{ mark }` and `{ markKind }` replace them (RUL-004).

*Rules.* `marksOn(line, leg)` returns the marks whose scope holds for the leg. `approvalsOf(codes)` (`tariff.ts:938`) and `agencyNames` (`tariff.ts:965`) read marks.

*Migration.* The retired number fields are kept in the other deployment's pack, mapped to marks by a one-off script, so both packs run on one engine.

**Screens and controls.** On the goods card (RUL-011), each line shows "Approval needed: {body}" (موافقة مطلوبة: {body}) per approval mark, opening the requirement it brings in and the mark's source. The rules workspace tab "Tariff" shows marks per line, and "Propose a mark" (اقتراح علامة) opens a proposal (RUL-003).

**Edge cases.**

- A prefix mark and a line mark on the same line, of the same body: the line's wins for `only`, and both sources show.
- A mark scoped to one administration on a file whose leg is in another: not shown on that leg.

**Basis.** GCC Common Customs Law Art. 24: restricted goods need the competent authority's approval (`docs/uae/research/legal.md`). Abu Dhabi Customs' list of restricted goods names each category's regulatory authority (adcustoms.gov.ae, "Restricted and Banned Commodities", read 24 Dec 2026).

**Size.** M.

**Dependencies.** RUL-001, RUL-006, RUL-008.

**Phase.** Core.

**Acceptance.**

- No trigger in the UAE pack reads an agency number.
- Every mark cites a source.
- Every requirement of kind approval, permit, registration or conformity fires on at least one marked line (the registry test, `server/test/regulation.test.ts`, re-keyed).

---

## Part B. The tariff

### RUL-006 The UAE 12-digit tariff from Dubai Customs' HS Code Master

**Purpose.** Hold the UAE's 12-digit customs tariff as data: every line's code, its description in English and Arabic, its statistical unit and its duty rate, with the HS 2022 names above it.

**Who.** Read by every party on a file (goods lines, code confirmation, estimates). Built by Sila's engineers. Refreshed through RUL-010.

**Today in the code.**

- `scripts/tariff/build.py` already downloads the GCC Integrated Customs Tariff from Dubai Customs: `GCC_FILE` = `HSCodeMaster-v3.3customers.xlsx` (`scripts/tariff/build.py:33`), retrieved 20 Oct 2026 (`:34`). `gcc_lines` reads it (`:116`).
- The build uses that file only for the code set and descriptions. Duty, unit and agency marks come from one country's own copy (`build.py:1-21`, `:163`).
- The output is `web/public/data/kw-tariff.json`, shaped as `TariffData` (`tariff.ts:22`) and loaded in the browser (`tariff.ts:105`). The server imports it as a version by checksum (`server/src/reference/tariff.ts:12`).
- The cached HS Code Master v3.3, read for this section, has 13,449 rows and seven columns: `OldHSCode` (8 digits), `NewHSCode` (12 digits), `LongDescAr`, `LongDescEn`, `StatisticalQtyUnit`, `DutyPercentage`, `VGNMat`.
- Duty values in the file:

  | Duty | Lines |
  |---|---|
  | 5% | 11,770 |
  | 0% | 1,596 |
  | 100% | 48 |
  | 10% | 18 |
  | 50% | 17 |

- Units in the file:

  | Unit | Lines |
  |---|---|
  | Kilograms | 10,278 |
  | Pieces/Units | 2,724 |
  | Square Meters | 182 |
  | Cubic Meters | 130 |
  | Liters | 62 |
  | Pairs | 47 |
  | Meters | 12 |
  | Carat | 10 |
  | Packs | 2 |
  | 1000 Kilowatt hours | 1 |
  | 1000 Pieces/Units | 1 |

- `VGNMat` takes three values: `New Sub` (6,520), `Existing Matching` (5,980), `non existing` (949).

**Verdict: configure.** For the UAE the HS Code Master is the primary source for duty and unit as well.

**Mechanism.**

*Data.* `web/public/data/ae-tariff.json`, the same `TariffData` shape with these changes:

- `lines[i]` = `[code, en, ar, rate, unit, marksRef, note, old]`. `rate` is the duty percentage from `DutyPercentage`. `null` marks a specific or mixed duty from RUL-015's table, never from this file. `old` is the 8-digit `OldHSCode`.
- `source.tariff` names "GCC Integrated Customs Tariff, 12-digit on HS 2022, as published by Dubai Customs (HS Code Master v3.3), retrieved {date}".
- `source.hs` keeps the WCO's HS 2022 names for headings, groups and subheadings (`scripts/tariff/wco.py`).
- `agencies`, `decrees`, `added`, `marked` and `unlisted` are dropped from the UAE file. Marks are their own file (RUL-008).
- `units` maps `StatisticalQtyUnit` to Sila's unit names. The eleven values above are all mapped. A new value fails the build.

*Build.* `scripts/tariff/build.py --pack ae --cache DIR`:

- Reads the HS Code Master and the WCO PDFs.
- Writes `ae-tariff.json`.
- Prints counts by duty and unit.
- Refuses to run if:
  - a code is not 12 digits;
  - a code repeats;
  - a duty is not a number;
  - a unit is unmapped;
  - the row count falls by more than 1% against the active version without `--accept-shrink`.

The Arabic and English descriptions stay as published. The existing tidy rules apply to typography only (`tariff.ts:88` `tidy`, and wording rule 7 of `docs/build/WORDING-ARCHITECTURE.md`).

*Rules.*

- `lineOf(hs)` (`tariff.ts:149`) answers from the UAE file.
- Until the whole file is loaded in a browser, the core copy (`tariff-core.ts`) answers. It is rebuilt from the UAE lines the walks use.
- A code that is not a line of the active version fails the `hs` check (RUL-044), with RUL-007's suggestion where its 8 digits match an old code.

*Each administration's adoption.* Cabinet Resolution 119/2024 sets the 12-digit tariff. Each emirate sets its own rollout (`docs/uae/research/legal.md`). Mainland imports are reported from August 2026 to January 2027, with full implementation in February 2027 (`benchmarks.md`, `pains.md`). Each administration carries `tariffCodes: { digits: 8 | 12; from: date; procedures?: Procedure[] }[]`. The values are `toConfirm` with each administration. DEC's declaration profile prints the code at the digits its system takes, using RUL-007's mapping where it takes 8.

**Screens and controls.** No screen of its own. Rules workspace tab "Tariff" (التعرفة الجمركية) shows the active version:

- source, date read, checksum, lines;
- counts by duty;
- "Versions" (الإصدارات), listing earlier versions with their diffs (RUL-010).

**Edge cases.**

- The HS Code Master states one duty for all of the UAE. A line whose duty an administration charges differently is not expected under the common tariff. If an authority publishes one, it is an overlay (RUL-009), never an edit to the line.
- Lines whose duty is 100% or 50% (alcohol, tobacco, per `docs/uae/research/free-zones.md`) may carry a specific alternative in the GCC tariff. RUL-015's table holds those, `toConfirm` with ICP until a source gives them.

**Basis.**

- Cabinet Resolution 119/2024 (12-digit tariff).
- GCC Common Customs Law, applied in the UAE under Federal Decree 15/2022 (`docs/uae/research/legal.md`).
- The GCC Integrated Customs Tariff as Dubai Customs publishes it (HS Code Master v3.3).
- Duty 5% (`legal.md`).

**Size.** M: the build path, the file shape, the loader by pack, the server import keyed by pack, and the core copy.

**Dependencies.** RUL-001, RUL-005, RUL-008.

**Phase.** Core.

**Acceptance.**

- Every line of the active HS Code Master is a line of `ae-tariff.json`, with the same code, duty, unit and descriptions as published. A guard re-reads the cached workbook and compares every row.
- Every line's heading, group and subheading names resolve.

### RUL-007 Old code to 12-digit code mapping

**Purpose.** Turn the 8-digit codes suppliers and older documents still print into the 12-digit lines under them, so a party picks the right line. Print the 8-digit code where an administration's system still takes it.

**Who.** Importers, brokers and forwarders typing or reading codes (trade and broker workspaces). DEC's declaration sheet, where a profile takes 8 digits.

**Today in the code.** None. The `hs` check refuses a code that is not a 12-digit line. The tariff search finds lines by words and by code prefix (`tariff.ts:463`).

**Verdict: new.**

**Mechanism.**

*Data.* From the HS Code Master's `OldHSCode` and `VGNMat` columns: `old[8-digit] → { lines: code12[]; kind: VGNMat }`. The meaning of each `VGNMat` value is `toConfirm` with Dubai Customs. Sila shows the value as printed and decides nothing on it.

*Rules.*

- `linesForOld(code8)` returns the 12-digit lines whose `OldHSCode` it is.
- A document line with an 8-digit code gets the check flag `hs.oldCode`, listing those lines. It never picks one.
- The party confirms the line on the goods card. That is the existing code confirmation (`confirmCodes`, `actions.ts:2924`), which DEC extends to a self-clearing declarant.
- `oldOf(code12)` returns the 8-digit code for a profile that prints 8.

**Screens and controls.** On the goods card and in the tariff search (RUL-011), typing 8 digits shows "Lines under {code}" (البنود تحت {code}): one row per 12-digit line, with its description, duty and marks, and "Use this line" (اعتماد هذا البند). Empty state: `tariff.oldCode.none` ("No 12-digit line lists this code").

**Edge cases.**

- An 8-digit code mapped to one line: still shown for confirmation, never applied silently.
- An 8-digit code the file lacks: the existing "not a tariff line" flag.

**Basis.** HS Code Master v3.3 (`OldHSCode`); Cabinet Resolution 119/2024.

**Size.** S.

**Dependencies.** RUL-006, RUL-011. DEC (profiles with 8-digit codes).

**Phase.** Core.

**Acceptance.**

- For every 8-digit code in the workbook, `linesForOld` returns exactly the rows that carry it.
- No line's code is ever set by the mapping without the party's confirmation. A guard over the walks checks that a line's code changes only through a party's own act.

### RUL-008 Restriction, prohibition and controlling-authority marks per line

**Purpose.** Mark each tariff line with the bodies whose approval it needs, the prohibitions on it and the conformity schemes it falls under. Each mark has its source, because the HS Code Master carries none.

**Who.**

- Built and kept by Sila's staff (RUL-003).
- Read by every party (the goods card), the requirements (RUL-026 to RUL-034), the checks (RUL-044), and the customs and agency desks (GOV).

**Today in the code.** Marks are the agency numbers on each line, read from one country's copy of its tariff (`build.py:1-21`). Sila adds marks the law sets where that copy lacks them (`MARKED`, `build.py`; `TariffData.marked`, `tariff.ts:22`). The HS Code Master has no mark column.

**Verdict: new.** The data and the build. Marks are read by RUL-005.

**Mechanism.**

*Sources, in order of confidence:*

| Source | What it gives | Basis |
|---|---|---|
| An authority's list by HS code, where published: EOCN's Control List (consolidated, amended by Resolution 50/2020), MoIAT's regulated products by scheme, TDRA's, MOCCAE's | Codes | `list` |
| Dubai Customs' "Prohibited and Restricted Goods" guide (Open Data publication) | Categories with authorities | `list` for categories, `practice` for the codes Sila maps them to |
| Abu Dhabi Customs' "Restricted and Banned Commodities" page. Read 24 Dec 2026: about 30 categories, each with its regulatory authority, plus 13 prohibited items | Categories with authorities | as above |
| Abu Dhabi's Smart HS Classification Tool on TAMM, which the page says gives a code's approvals | Per code, if it can be read as data | `service`. Reading it as data is `toConfirm` with Abu Dhabi Customs |
| The law: a requirement's own scope (RUL-026 to RUL-034) | Codes the text names | `text` |

The authorities on Abu Dhabi Customs' list:

- Ministry of Climate Change and Environment;
- Ministry of Interior;
- Abu Dhabi Agriculture and Food Safety Authority;
- Telecommunications and Digital Government Regulatory Authority;
- Ministry of Industry and Advanced Technology;
- Ministry of Health and Prevention;
- UAE Media Council;
- Kimberley Process / Dubai Multi Commodities Centre;
- Executive Office for Control and Non-Proliferation;
- Federal Authority for Nuclear Regulation.

*Data.* `scripts/tariff/marks/ae/*.tsv`, one file per body, with columns:

| Column | Holds |
|---|---|
| `code` | the line, or a prefix |
| `kind` | the mark's kind |
| `scope` | where it applies |
| `only` | what it covers beyond the code |
| `basis` | per the conventions |
| `source` | URL or instrument |
| `read` | date read |
| `note` | free text |

Built into `web/public/data/ae-marks.json`, `LineMark[]` (RUL-005). After the first build, marks change only through RUL-003.

*Rules.*

- A mark of basis `practice` (a category mapped to codes by Sila) brings its requirement onto the file as a flag: "May need approval from {body}" (`rules.mark.practice`, قد تحتاج موافقة {body}). It is never a blocking item.
- A mark of basis `list` or `text` brings the requirement in as an item.
- A prohibited mark of basis `list` or `text` holds the file as a full ban does today (`Requirement.full`, `requirements.ts:58`).
- A prohibited mark of basis `practice` flags only.

**Screens and controls.** Rules workspace tab "Tariff", "Marks" view (العلامات):

| Control | Label (EN / AR) | Behaviour |
|---|---|---|
| Filter | Body (الجهة) | |
| Filter | Kind (approval, conformity, prohibited, registration, permit / موافقة، مطابقة، محظور، تسجيل، تصريح) | |
| Filter | Basis | |
| Filter | Administration | |
| Search | Code or words (رمز أو كلمات) | |
| Row | code, line's description, body, kind, scope, basis, source, read | |
| Button | Propose a mark (اقتراح علامة) | Opens the proposal form |
| Button | Retire (إيقاف) | Per row |

States: no marks for a body (`rules.marks.noneForBody`); a `toConfirm` source shows the authority to confirm with.

**Edge cases.**

- Two bodies mark the same line, such as MoIAT and Dubai Municipality for cosmetics in Dubai: both show; each brings its own requirement.
- A category word that matches lines outside the category's sense ("toys" in a chapter of sports goods): mapping is reviewed per line in the proposal. A guard fails a category-mapped mark set that covers whole chapters without a `note`.

**Basis.**

- GCC Common Customs Law Art. 24 (`legal.md`).
- Abu Dhabi Customs, Restricted and Banned Commodities (read 24 Dec 2026).
- Dubai Customs, Prohibited and Restricted Goods guide.
- EOCN Control List under Federal Decree-Law 43/2021 on commodities subject to non-proliferation controls (secondary: Morgan Lewis, 2025; PwC on Resolution 50/2020).

**Size.** L: the build, the first content pass across ten bodies, the screen, and the guards. The content research is the main cost.

**Dependencies.** RUL-003, RUL-005, RUL-006, RUL-053.

**Phase.** Core.

**Acceptance.**

- Every category on the two customs lists maps to at least one mark, or to a note saying why none.
- Every mark names a body in the registry, a basis and a source.
- No `practice` mark blocks a file. A guard over the walks holds this.

### RUL-009 Emirate overlays on a tariff line

**Purpose.** Hold what one emirate adds to a line, without changing the federal tariff. Examples: Dubai Municipality's cosmetics registration, alcohol approvals in Dubai, the emirate's own food authority, a local dual-use rule.

**Who.** Sila's staff (RUL-003). Read by the rules on a leg in that administration.

**Today in the code.** None. One administration, one line.

**Verdict: new.**

**Mechanism.**

*Data.* An overlay is a `LineMark` with `scope.admins` set (RUL-005), plus *role bodies*: a mark may name a role instead of a body (`body: "@foodAuthority"`). The role resolves per leg to `Administration.foodAuthority` (RUL-002). One federal food mark thus brings in Dubai Municipality on a Dubai leg and ADAFSA on an Abu Dhabi leg.

Roles defined:

- `@foodAuthority`;
- `@municipality`;
- `@zoneAuthority` (the leg's free-zone authority, RUL-048).

Overlays recorded at the start:

| Administration | Overlay | Body | Basis |
|---|---|---|---|
| Dubai | Cosmetics and personal care registration (Montaji) | Dubai Municipality | `secondary` (`legal.md`); codes `practice` |
| Dubai | Alcohol import approval | Dubai Police | `secondary` (`legal.md`); codes `practice` |
| Dubai | Dual-use commodities in the emirate (Decree 25/2021) | `toConfirm` (the decree names the competent authority) | `text`, once in the corpus |
| Each | Food release | `@foodAuthority` | Federal Law 10/2015; each emirate's own law where held (RAK Law 2/2019, `emirates.md`) |

**Screens and controls.** Rules workspace tab "Tariff", "Overlays" view (الإضافات المحلية): filter by administration. Each row shows the line or prefix, body or role, what it adds, basis and source. The goods card names the resolved body, never the role.

**Edge cases.**

- A role that resolves to `toConfirm` (UAQ's food authority): the line shows "Food release by the emirate's food authority" (`rules.role.foodAuthority`) and a `toConfirm` note.
- A leg in a free zone: `@foodAuthority` resolves to the zone authority's food control where the zone has one (RUL-048), else the emirate's.

**Basis.**

- Federal Law 10/2015 on food safety: federal law, local inspection (`legal.md`).
- Dubai's additions (`legal.md`).
- Dubai Decree 25/2021 on dual-use commodities (dlp.dubai.gov.ae).

**Size.** M.

**Dependencies.** RUL-002, RUL-005, RUL-008, RUL-048.

**Phase.** Core.

**Acceptance.**

- Every role resolves, for every administration, to a body or a `toConfirm`.
- A leg never shows a role name. A guard renders every goods card of every walk and finds no `@`.

### RUL-010 Tariff refresh, versions and re-rating open files

**Purpose.** Take a new tariff file when Dubai Customs publishes one, show what changed, and re-rate open files under it once a reviewer approves. Declared files keep the lines they were rated on.

**Who.** Sila's staff (operator workspace). Parties on open files see a recheck notice. The watcher reads the source.

**Today in the code.**

- `importTariff` keeps versions by SHA-256 and marks one active (`server/src/reference/tariff.ts:12`).
- `retariffFiles` (system) re-rates undeclared files (`server/src/core/registry.ts:410`; `retariff`, `engine.ts:584`).
- `KeptRates.lines` keeps the lines a declaration was rated on (`tariff.ts:1014`).
- The watcher can compare a file by its bytes (`server/src/regulation/sources.ts`, `kind: "file"`).

**Verdict: generalise.** It adds a diff and a reviewer's approval.

**Mechanism.**

*Data.* `TariffDiff`:

```
{ from, to,
  added: code[],
  retired: code[],
  duty: { code, was, now }[],
  unit: { code, was, now }[],
  words: { code, en?, ar? }[] }
```

*Flow.*

1. The watcher's source `dxb-hs-code-master` (RUL-054) reads the workbook weekly and compares bytes. A change raises `regulationChanged` with `file: true`.
2. An engineer or the server job runs the build into a candidate version. The candidate is imported inactive and its `TariffDiff` worked out.
3. `proposePackChange({ kind: "tariff", payload: { version } })`.
4. On approval, the version is made active and `retariffFiles` runs. Files whose lines are retired get the `hs` flag with RUL-007's suggestions. Files whose duty changed get re-estimated, with a history line `history.tariff.rerated`.

*Notifications.* Each party on a re-rated file gets `notice.tariff.changed` ("The tariff changed for {n} of this file's lines").

*Audit and ledger.* `ledger: tariff.activated` with the version's checksum.

**Screens and controls.** Rules workspace tab "Tariff", "Versions":

| Control | Label (EN / AR) |
|---|---|
| Row per version | date read, lines, checksum, state (active, candidate, earlier / نافذ، مرشح، سابق) |
| Button on a candidate | Show changes (عرض التغييرات) |
| Button | Propose this version (اقتراح هذا الإصدار) |

The diff view has tabs Added, Retired, Duty, Unit, Words (مضافة، ملغاة، الرسوم، الوحدة، الوصف), each a table. Retired lines show the open files they are on.

**Edge cases.**

- A candidate that drops more than 1% of lines: refused by the build without `--accept-shrink` (RUL-006).
- A file declared under the old version: untouched, and its sheet shows the kept lines (`atRates`, `tariff.ts:1019`).

**Basis.** The publisher's file. GCC Common Customs Law Art. 47–49: no amendment after registration. A declaration's lines stand as declared (`legal.md`).

**Size.** M.

**Dependencies.** RUL-003, RUL-006, RUL-054.

**Phase.** Core.

**Acceptance.**

- For every pair of versions, the diff's sets partition every code of both.
- After activation, no undeclared file is rated on the old version, and no declared one on the new.

### RUL-011 Tariff search and the goods card

**Purpose.** Let a party find a line by words in English or Arabic, by code or by old code, and see on each goods line what the tariff and the pack say: the duty, the marks, the requirements, the preference claimed and the estimate.

**Who.**

- Importer, broker, forwarder (trade and broker workspaces): search and pick.
- The declarant (broker or self-clearing importer, DEC): confirms codes.
- Customs (GOV desk): read-only.

**Today in the code.**

- `searchTariff` (`tariff.ts:463`), `lineName` (`:638`), `goodsName` (`:724`), `approvalsOf` (`:938`).
- Components `components/sila/goods.tsx`, `tariff-codes.tsx`, `lookup.tsx`.
- `confirmCodes` is broker only (`actions.ts:2924`).
- The block message names one country's tariff (`actions.ts:2930`).

**Verdict: configure.** The words follow the pack. The card gains the levy breakdown (RUL-014) and the preference claim (RUL-024).

**Mechanism.**

- Search adds 8-digit codes (RUL-007).
- The card's line shows, in this order:
  1. code (dotted, `tariff.ts:146`);
  2. the official description as published;
  3. unit;
  4. duty rate;
  5. marks (resolved per the file's entry leg, RUL-009);
  6. the requirements they bring;
  7. the preference claim;
  8. the line's estimated levies.
- `confirmCodes` refuses while a code is not a line of the active UAE version or carries a prohibited mark of basis `list` or `text`. Its message names the tariff by the pack's instrument (`rules.codes.blocked`, `{ text: tariff short name }`).

**Screens and controls.** The goods card (البضاعة), one row per line:

| Control | Label (EN / AR) | States |
|---|---|---|
| Field | Code (رمز النظام المنسق) | empty; not a line (red, with the `hs` flag); old code (RUL-007 list); confirmed (who, when) |
| Text | Description (الوصف) | as published; whole description where the line's own words say little (`tariff.ts:577`) |
| Text | Duty (الرسوم الجمركية) | rate, or "specific duty" (رسم نوعي) with its amount (RUL-015) |
| List | Approvals (الموافقات) | one per approval mark: body, and the item it brings |
| Select | Preference (المعاملة التفضيلية) | RUL-024 |
| Text | Estimate (تقدير) | RUL-014 breakdown, opens on demand |
| Button | Confirm codes (تأكيد الرموز) | declarant only; disabled with the reason while a code blocks |

**Edge cases.**

- A line under a prohibited mark: red, with the instrument, and the file holds as a full ban does.
- The tariff not loaded in the browser: the core copy answers, and other codes are checked by format until the whole file loads (`tariff.ts:105`, existing).

**Basis.** HS 2022 and the GCC Integrated Customs Tariff. The declarant classifies the goods; customs decides.

**Size.** M: words, the card's new parts, page models, live suites in English and Arabic.

**Dependencies.** RUL-006 to RUL-009, RUL-014, RUL-024. DEC (declarant), UXD (card placement).

**Phase.** Core.

**Acceptance.**

- On every goods line of every walk, the card shows each mark the line carries for the leg, and no other.
- Its estimate equals the levy engine's for the same line.
- Live suites cover search by English words, Arabic words, 12-digit and 8-digit codes, on a laptop in English and a phone in Arabic.

---

## Part C. Value, money and levies

### RUL-012 AED, fils and exchange rates

**Purpose.** Count money in dirhams to the fils. Convert invoice currencies at the Central Bank of the UAE's published rates for Sila's estimates. Record the rate customs applied when the declaration is filed.

**Who.** Every party that sees an amount. Sila's feeds (server).

**Today in the code.**

- `HOME.currency` = 3 decimals (`home.ts:8`). `roundTo(currency, n)` rounds per currency (`format.ts:161`).
- The rate table is keyed as units of the home currency per foreign unit (`tariff.ts:1001` `setRates`, `:1032` `toKwd`).
- The server feed reads one central bank's page and a mirror (`server/src/reference/fx.ts`), stored in `ref_fx_rates` with a column `kwd`.
- `KeptRates` keeps a declaration's table (`tariff.ts:1014`). The source is named `FX_CBK` (`tariff.ts:992`).
- The payment route refuses any currency but the home one (`docs/uae/research/code-server.md`).

**Verdict: configure.** Plus renaming the home-currency identifiers (`toKwd` → `toHome`, column `kwd` → `rate`).

**Mechanism.**

*Data.*

- `PACK.currency = { code: "AED", ar: "د.إ", decimals: 2 }`.
- `PACK.fx = { source: "CBUAE", page: "https://www.centralbank.ae/en/forex-eibor/exchange-rates/", minCurrencies: 60, mirror?: none }`.
- The Central Bank publishes mid rates for more than 70 currencies against the dirham. They are updated Monday to Friday on the rates prevailing at 6 pm UAE time. A closed market's rate is the previous day's (search of the Central Bank's page, 24 Dec 2026, secondary).
- The page says its rates are published for calculating VAT obligations to the FTA. Sila uses them for every estimate and says so.

*Feed.* `refreshRates` gains a `cbuae` reader:

- Reads the page for the day's date, or the date asked.
- Parses the table and refuses a table shorter than `minCurrencies`.
- Stores the result by day with `source = "Central Bank of the UAE"`.
- On failure, keeps the last good table and its day. Status check `fx` reads stale after two banking days (RUL-050's banking calendar).

No mirror is used unless one names the Central Bank as its provider (`toConfirm`).

*Rules.*

- Every estimate shows the rate's day and source (`levy.rateOf`).
- A declaration's sheet converts at the table kept on it (existing).
- The rate customs applied is recorded with the declaration by DEC (its filing record). The gap against Sila's rate is never a check: customs decides its rate.
- Which rate each administration converts at is `toConfirm` with each administration.
- USD is pegged. The Central Bank's intervention rates are 3.672 buying and 3.673 selling (centralbank.ae, domestic market operations). Sila uses the published mid rate and never a peg constant.

**Screens and controls.** Amounts print with the currency code (AED) or the Arabic symbol per locale, through `money` values in the catalogue. The operator's Platform health shows "Exchange rates" (أسعار الصرف): day, source, currencies, and "stale since {date}" when stale.

**Edge cases.**

- An invoice in a currency the table lacks: no estimate (existing `hasRate`, `tariff.ts:1030`). The line says `levy.noRate`.
- A holiday: the previous day's table is the day's (per the page).

**Basis.** Central Bank of the UAE, Exchange Rates page (centralbank.ae, read through search 24 Dec 2026). The VAT-purpose statement is on that page.

**Size.** M: the reader, renames across core and server, rounding to 2 places across about 30 call sites, payments in AED (GOV wires the gateway).

**Dependencies.** RUL-001, RUL-050. GOV (payments in AED).

**Phase.** Core.

**Acceptance.**

- Every amount Sila computes in the home currency has exactly two decimals. A guard runs `roundTo` over every levy, fee and deposit of every walk.
- No estimate shows without its rate's day and source.

### RUL-013 Customs value to the first point of entry

**Purpose.** Work out the value customs charges duty on: the transaction value plus the freight and insurance to the place of import, from actual documents.

**Who.** Read by the levy engine (RUL-014) and the declaration sheet (DEC).

**Today in the code.** `value.ts` adds freight and insurance by the invoice's Incoterm, from actual figures on documents, never percentages. `cifsTo` spreads the total over lines to the fils (`tariff.ts:1113`).

**Verdict: reuse.** The place of import becomes the file's first point of entry into the UAE.

**Mechanism.**

- The value's "place of import" is the post of the file's entry leg (FIL): Khor Fakkan for goods landed there and cleared under bond at Jebel Ali.
- Freight on the bonded inland leg is not part of the customs value under that reading. That is `toConfirm` with ICP and each administration. Until confirmed, the inland leg's freight, where a document states it, shows as a separate amount and is not added.
- Valuation follows the WTO basis (GCC Common Customs Law Art. 26–27). The original invoice is required, or an undertaking to produce it within 90 days (Art. 26–27, `legal.md`). RUL-027 asks for the undertaking where the invoice is a copy.

**Screens and controls.** On the goods card's estimate: "Customs value" (القيمة الجمركية), with its parts: price, freight, insurance. Each part says "in the price", "from {docType}" or "owed".

**Edge cases.** Goods landed outside the UAE and trucked in (land transit is next phase; imports by land in scope): the entry leg's post is the land crossing. Freight to it is from the road consignment note.

**Basis.** GCC Common Customs Law Art. 26–27 and its rules on customs value (`legal.md`).

**Size.** S.

**Dependencies.** FIL (entry leg), RUL-047.

**Phase.** Core.

**Acceptance.** For every walk, the customs value equals the invoice price plus every freight and insurance amount its Incoterm leaves out, up to the entry leg's post, to the fils. Totals per line add to the declaration's total.

### RUL-014 The levy engine

**Purpose.** Estimate, per goods line and per declaration, every levy the import may carry, each with its base, rate, amount, status and the body that assesses it. It replaces the duty-only estimate.

The levies are:

- customs duty;
- anti-dumping, countervailing and safeguard duties;
- excise;
- VAT.

**Who.**

- The importer, the broker or declarant, and the forwarder see estimates on the goods card and the sheet.
- Customs sees them on its desk (GOV).
- The bank sees none.

**Today in the code.**

- `dutyLine` (`tariff.ts:1055`) and `dutyEstimate` (`tariff.ts:1103`) give duty and anti-dumping per line, in the home currency, with GCC and Arab claims and failed claims.
- `dutyGap` compares customs' duty with the estimate (`tariff.ts:1128`).
- The sheet's VAT and excise boxes are marked `notLevied` (`declaration-form.ts:58`, `filing.ts:363-366`). The WCO export leaves them null (`wco.ts:146`).

There is no VAT, excise or fee in the code today (`docs/uae/research/code-core.md`).

**Verdict: new.** It replaces `dutyLine` and `dutyEstimate`. `cifsTo` and the rounding rules stay.

**Mechanism.**

*Data.* `Levy` (pack data):

| Field | Type | Notes |
|---|---|---|
| `id` | `duty`, `antidumping`, `countervailing`, `safeguard`, `excise`, `vat` | |
| `name` | Bi | Customs duty (الرسوم الجمركية); Anti-dumping duty (رسم مكافحة الإغراق); Countervailing duty (رسم تعويضي); Safeguard duty (رسم وقائي); Excise tax (الضريبة الانتقائية); Value added tax (ضريبة القيمة المضافة) |
| `assessedBy` | BodyId | customs administration of the leg (duty, trade remedies); FTA (excise, VAT) |
| `base` | expression | `customsValue`; `customsValue + duty`; `customsValue + duty + trade remedies + excise` (VAT, RUL-018); per litre (excise on sweetened drinks) |
| `rate` | source | tariff line (duty); measure (trade remedies); category (excise); 5% (VAT) |
| `order` | number | evaluation order, so a later base reads earlier amounts |
| `when` | Trigger | RUL-004 |
| `rounding` | `"line-half-up"` | to the fils per line, as today (audit DT-06, `tariff.ts:1075-1081`) |

`LevyLine` (computed, never stored except kept on a declaration):

```
{ levy, line, base, rate | perUnit, amount,
  status: "payable" | "reverseCharge" | "suspended" | "exempt" | "preference" | "outsideScope" | "unknown",
  why: Msg, cite: Cite[] }
```

*Regimes.* FIL's regime sets the status:

- Home use: duty payable.
- Transit, re-export from a free zone or bonded store, free-zone entry: duty `suspended`, with the deposit of RUL-021.
- Free zone to mainland: duty payable at that move (RUL-025).

*Rules.*

- `levies(file, leg)` evaluates every levy whose `when` holds on each line, in `order`.
- An amount is never shown without its status.
- Totals per status: payable at customs, accounted for on the VAT return, suspended under security.
- `unknown` carries what is missing: no rate, no TRN status, no sugar content, a specific duty not in the table.
- `levyGap(customs, estimate)` generalises `dutyGap` per levy. DEC records customs' assessed amounts. A gap over 25% is shown to the importer and declarant as a point to look at (existing rule), never as a finding against customs.

*Words.* Each status has its message (`levy.status.*`). The estimate always carries `levy.estimateNote`: "Sila's estimate. Customs assesses duty in its system and the FTA assesses VAT and excise". Typed values: `{ org }` for the administration, `{ text }` for the FTA's name from the registry.

*Audit and ledger.* None per estimate. The estimate kept on an approved declaration is part of its record (existing `KeptRates`, extended with `levies`).

**Screens and controls.** The goods card's "Estimate" (تقدير), opening on demand:

| Row | EN / AR | Shows |
|---|---|---|
| Customs value | القيمة الجمركية | AED, parts (RUL-013) |
| One row per levy that applies | the levy's name | base, rate or per-unit, amount, status |
| Total payable at customs | الإجمالي المستحق لدى الجمارك | sum of `payable` with customs |
| On your VAT return | في إقراركم الضريبي | `reverseCharge` amounts |
| Under security | بضمان | `suspended` amounts |

The sheet (DEC) maps each `LevyLine` to its profile's boxes.

**Edge cases.**

- A line with an unknown levy and others known: totals show "and amounts Sila can't estimate" (`levy.partial`), never a partial total presented as whole.
- A file with goods of several origins: each line by its own claim (existing, audit 4 RL-03).

**Basis.** GCC Common Customs Law. Federal Decree-Law 8/2017 on VAT. Federal Decree-Law 7/2017 on excise. Each levy cites its own (RUL-015 to RUL-019).

**Size.** L: the engine, the replacement of every `dutyLine` call site (sheet, filing package, WCO export, signals, briefs), words, kept levies, and guards.

**Dependencies.** RUL-012, RUL-013, RUL-015 to RUL-019. FIL (regime), DEC (sheet mapping, customs' amounts).

**Phase.** Core.

**Acceptance.**

- For every line of every walk, the sum of the `LevyLine` amounts by status equals the card's totals and the sheet's.
- Every `LevyLine` has a status and a citation.
- No screen shows a levy amount without `levy.estimateNote` on the same card. A guard checks the page models.

### RUL-015 Customs duty: ad valorem, specific, mixed and postponed rates

**Purpose.** The duty line of the levy engine: the tariff's ad valorem rate, the specific or mixed duties the tariff sets in amounts, the rates an authority postpones, and the zero rate of each preference.

**Who.** As RUL-014.

**Today in the code.**

- `rate` comes from the line; `null` means a specific duty described in `note`, estimated at 5% (`tariff.ts:1063-1065`).
- `POSTPONED` lists lines whose rate customs postponed (`tariff.ts:1047`).
- GCC origin is free; Arab origin is free with its certificate (`tariff.ts:1058-1062`).

**Verdict: generalise.**

**Mechanism.**

*Data.*

`SpecificDuty`:

```
{ code, form: "specific" | "higherOf" | "mixed",
  percent?, amount?: AED, per: unit,
  basis, source }
```

The HS Code Master gives percentages only (RUL-006). The specific or mixed alternatives on tobacco and alcohol lines are `toConfirm` with ICP. Until confirmed, the estimate uses the percentage and says a specific alternative may apply (`levy.duty.specificMaybe`).

`RateNote`, which generalises `POSTPONED`:

```
{ code, admin?, rate, instrument, from, to? }
```

*Rules.*

1. A preference claimed and backed (RUL-024) sets the agreement's rate for the year (RUL-023). Status `preference`, with the agreement named.
2. A preference claimed but failing its proof: the tariff rate, status `payable`, and the claim's failure shown (existing pattern, `tariff.ts:1059-1062`).
3. GCC national origin: zero under the customs union, with its proof (RUL-022, RUL-024).
4. An exemption recorded (RUL-017): status `exempt`, with the body's reference.

**Screens and controls.** As RUL-014. The rate cell shows "5%", "Specific duty may apply" (قد يُطبق رسم نوعي), or the preference's name and rate.

**Edge cases.** A line at 0% in the tariff: no exemption or preference is offered on it. The existing rule that only a dutiable line can be exempted stays (`policy.ts:364`).

**Basis.**

- The 5% general rate (`legal.md`).
- 50% on alcohol and 100% on tobacco (`free-zones.md`, citing the RAK free-zone customs manual).
- The HS Code Master's percentages.

**Size.** M.

**Dependencies.** RUL-006, RUL-014, RUL-017, RUL-022 to RUL-024.

**Phase.** Core.

**Acceptance.** For every tariff line, the duty estimate's rate equals, in order of precedence: the backed preference's, then the exemption's, then the rate note's, then the line's. A property guard runs every line under every claim state.

### RUL-016 GCC trade remedies as the UAE applies them

**Purpose.** Add to the estimate the GCC's anti-dumping, countervailing and safeguard duties in force on a line's code, origin and producer, from the day the UAE applies each.

**Who.** As RUL-014.

**Today in the code.**

- `regulation/antidumping.ts` holds the GCC's final anti-dumping measures with lines, countries, producers and margins (`:13` `AntiDumping`, `:260` `antiDumping`).
- `noInstruction` marks a measure one administration had not yet instructed. The estimate shows it beside the duty, not in the total (`tariff.ts:1070-1074`).
- GCC origin is outside the measures. Arab origin is not exempt (`tariff.ts:1066-1070`).

**Verdict: configure.** The measures are GCC-wide. What changes is each measure's application in the UAE.

**Mechanism.**

- Each measure gains `appliedIn: { admin: AdminId | "all"; from: date; instrument?: string }[]`.
- Until an application is recorded for the UAE, a measure is `toConfirm` with ICP: shown beside the duty with "applied from the GCC decision's date unless the UAE set another" (`levy.remedy.unconfirmedApplication`), and kept out of the total, as `noInstruction` is today.
- Countervailing and safeguard measures use the same shape with `kind`.
- The GCC-TSAIP bulletin number stays for the sheet's box where the profile has one (DEC).

**Screens and controls.** The estimate row "Anti-dumping duty", with the measure, the producer named or "all others", the margin, and its application status.

**Edge cases.**

- Goods of UAE or other GCC origin: no measure, as today.
- Goods exported from a third country (`exportedFrom`): the measure reads both, as today.

**Basis.** GCC Common Law on Anti-Dumping, Countervailing and Safeguard Measures. The UAE's instrument applying it and the authority that instructs each measure are `toConfirm` with ICP.

**Size.** M.

**Dependencies.** RUL-014, RUL-053.

**Phase.** Core.

**Acceptance.**

- Every measure has a UAE application or a `toConfirm`.
- No unconfirmed application enters a total. A guard checks every walk's levies.

### RUL-017 Duty exemptions and reliefs on UAE bases

**Purpose.** Let the importer record an exemption a body granted, with its reference, for the lines it covers. Estimate those lines' duty at zero, marked with the body and reference.

**Who.** The importer (trade workspace), before the declaration is approved. The broker or declarant sees it on the sheet.

**Today in the code.**

- `DUTY_BASIS` holds the bases with their body, reference name and law (`exemptions.ts:13`): industry, investment, military, diplomatic, charity, returned, repaired.
- `recordDutyExempt` (`server/src/core/registry.ts:269`) is guarded by `canRecordDutyExempt` (`policy.ts:369`).
- `setIndustry` records an industrial certificate on the account (`registry.ts:404`).

Today the bases name one country's bodies; the UAE needs its own.

**Verdict: generalise.** The bases become pack data.

**Mechanism.**

*Data.* `DutyBasis` per pack:

| Basis | Body (UAE) | Law | Basis of the body |
|---|---|---|---|
| Industrial exemption (الإعفاء الصناعي) | `toConfirm` with MoIAT | GCC Unified Industrial Regulation Art. 17(1) | `toConfirm` |
| Military (الإعفاء العسكري) | `toConfirm` | GCC Common Customs Law Art. 102 | text once in corpus |
| Diplomatic (الإعفاء الدبلوماسي) | Ministry of Foreign Affairs | Art. 99–101 | `toConfirm` for the UAE procedure |
| Charities (إعفاء الجمعيات الخيرية) | `toConfirm` | Art. 104 and its rules | |
| Goods returned (البضائع المعادة) | customs, on the export declaration | Art. 105.1–2 | |
| Returned after repair (المعادة بعد الإصلاح) | customs | Art. 105.3 | |

The investment basis is retired from the UAE pack, since its body is another country's. A UAE equivalent, if research finds one, is added through RUL-003.

*Rules.* As today: only dutiable lines, once per file, before declaration. The estimate shows `exempt` with `{ org }` or `{ text }` for the body and `{ code }` for the reference. Customs decides on the declaration.

*Payment facilities.* Abu Dhabi's instalments and Dubai's instalments are not exemptions. They are payment facilities (RUL-021).

**Screens and controls.** On the file, "Exemption from duty" (الإعفاء من الرسوم), offered while `canRecordDutyExempt` holds:

- basis (select);
- the body's reference (text);
- day (date);
- lines covered (multi-select of dutiable lines);
- "Record" (تسجيل).

Done state: one line, with basis, reference and who recorded it when.

**Edge cases.** An exemption recorded and the code later changed to a 0% line: the exemption drops from that line, and the history says so (existing pattern).

**Basis.** GCC Common Customs Law Section VIII (`legal.md`, corpus RUL-053).

**Size.** M.

**Dependencies.** RUL-014, RUL-053.

**Phase.** Core.

**Acceptance.** Every basis in the UAE pack names a body or a `toConfirm`, and a law in the corpus. No exemption shows without its reference.

### RUL-018 Import VAT estimate: TRN, reverse charge, payment at customs, designated zones

**Purpose.** Show the 5% import VAT a file's goods carry, and how it will be accounted for. Either the importer accounts for it on its VAT return under the reverse charge, or it is paid at customs before release, or the movement is outside VAT. Always an estimate; the FTA and customs decide.

**Who.**

- Importer (trade workspace): sees the VAT line and its status, and confirms its TRN link (RUL-043).
- Broker or declarant: sees it on the sheet. A clearing company registered with the FTA pays where the importer cannot account for it.
- Customs (GOV): read-only.

**Today in the code.** None. Boxes 48A and 48B are `notLevied` (`declaration-form.ts:58`).

**Verdict: new.**

**Mechanism.**

*Data needed.*

- The importer's TRN (company paper, RUL-043).
- Whether the customs code the leg is declared under is linked to that TRN: a fact the importer confirms per administration (`trnLinked` on its importer code, DEC-022).
- The regime and direction (FIL).
- The leg's zone and whether it is a designated zone (RUL-048).
- The levies before VAT (RUL-014).

*The VAT `Levy`.*

- `order` last.
- `base = customsValue + duty + trade remedies + excise`. The base is from secondary sources; the article of Federal Decree-Law 8/2017 is `toConfirm`, and the corpus entry (RUL-053) settles the citation.
- `rate = 5%`.
- `assessedBy = FTA`.

*Status rules,* in order:

| Status | When |
|---|---|
| `suspended` | The leg's regime suspends customs duty (transit, bonded, re-export, free-zone entry). The movement is not an import for VAT (secondary). Shown as "Not due on this movement" (لا تستحق على هذه الحركة) |
| `outsideScope` | Goods move between designated zones under customs suspension, or enter a designated zone from abroad (Cabinet Decision 59/2017 as amended; FTA guide; secondary). The FTA may ask for a guarantee where the conditions are not met. That is the FTA's; Sila shows it as information |
| `reverseCharge` | Home use or free zone to mainland, the importer has a TRN on its account, and has confirmed its customs code for the leg's administration is linked to it. Shown as "On your VAT return" (في إقراركم الضريبي), with the amount. The FTA's return shows imports declared under the linked customs code in its own box (secondary) |
| `payable` | Home use, and no TRN or no confirmed link. Shown as "Paid at customs before release" (تُدفع لدى الجمارك قبل الإفراج) |
| `unknown` | The regime is not chosen, or the importer has not said whether it is registered. Shown as `levy.vat.unknown`, with the action that settles it |

*Rules.* The status is derived, never typed. A change to the TRN paper or the link recomputes every open file of the importer (existing recheck pattern).

*Checks.*

- `vat.trnFormat` (RUL-044): a TRN that is not 15 digits flags.
- `vat.consignee`: the importer on the transport document is the TRN holder, flagged where the names differ (existing consignee pattern).

*Who pays at customs.* Where `payable`, the sheet (DEC) shows who pays. The research says that without a linked customs code, the clearing company registered with the FTA pays the VAT (`docs/uae/research/brokers.md`). The registration names (TINCO, TINCE) are as the research found them, `toConfirm` with the FTA.

**Screens and controls.** The estimate's VAT row (RUL-014). On the importer's company papers (RUL-043): "Tax registration number (TRN)" (رقم التسجيل الضريبي) and, per administration it declares in, "Our customs code here is linked to our TRN" (رمزنا الجمركي هنا مرتبط برقم التسجيل الضريبي). This is a check field with the date confirmed and who confirmed it.

**Edge cases.**

- An importer with a TRN that has not confirmed the link: status `payable`, with the hint "Confirm your customs code is linked to your TRN to account for VAT on your return" (`levy.vat.linkHint`). Sila never assumes the link.
- A free zone that is not a designated zone: its goods' movements are treated as the mainland's for VAT (`toConfirm` with the FTA per zone, RUL-048).
- VAT conversions: the Central Bank's rates are published for VAT (RUL-012). Customs value conversions may differ: `toConfirm`.

**Basis.**

- Federal Decree-Law 8/2017 on VAT: 5%; Art. 48 on the reverse charge for imported goods (secondary: Chambers Indirect Tax 2026, and others).
- Cabinet Decision 59/2017 on designated zones, as amended, and the FTA's Designated Zones VAT guide (u.ae).
- Executive Regulation Art. 51, as amended by Cabinet Decision 88/2021 (secondary).
- The customs-code link condition and the clearing company's payment: `docs/uae/research/brokers.md`. Both `toConfirm` with the FTA.

**Size.** M.

**Dependencies.** RUL-014, RUL-043, RUL-048. FIL (regime), DEC (sheet boxes, who pays).

**Phase.** Core.

**Acceptance.**

- For every walk's leg, the VAT status is exactly one of the five, derived by the table's order.
- `reverseCharge` appears only with a TRN on the account and a confirmed link for that administration. A property guard runs every combination of TRN, link, regime and zone.

### RUL-019 Excise estimate

**Purpose.** Estimate excise tax on excise goods, by category, from the facts the documents give: excise price, litres and sugar content. Always an estimate; the FTA decides.

**Who.** As RUL-018.

**Today in the code.** None.

**Verdict: new.**

**Mechanism.**

*Data.* `ExciseCategory`:

| Category | Rate | Basis |
|---|---|---|
| Tobacco and tobacco products (التبغ ومنتجات التبغ) | 100% of the excise price | `toConfirm` under Cabinet Decision 197/2025. One secondary source states 100% |
| Energy drinks (مشروبات الطاقة) | 100% of the excise price | secondary (FTA pages via PwC, KPMG) |
| Sweetened drinks, 8 g or more of total sugar and sweeteners per 100 ml (المشروبات المحلاة) | AED 1.09 per litre | secondary, from 1 Jan 2026 |
| Sweetened drinks, 5 g or more and under 8 g per 100 ml | AED 0.79 per litre | secondary |
| Sweetened drinks, under 5 g, or artificially sweetened | AED 0 | secondary |
| Electronic smoking devices and their liquids | `toConfirm` | `toConfirm` with the FTA |

- Each category's codes are a list of tariff prefixes. Sila's mapping is basis `practice` until the FTA's own list is read.
- Drinks of 100% natural fruit or vegetable juice with no added sugar or sweeteners are not sweetened drinks.
- Carbonated drinks are no longer a category of their own; their excise follows their sugar content.

*Facts needed per line.*

- The excise price, for ad valorem categories. Its definition is `toConfirm` with the FTA.
- Litres, from the packing list.
- Sugar content per 100 ml. The FTA says a certified laboratory report or an approved conformity certificate is needed to register a sweetened drink; without it the product may be classed high-sugar (FTA news page, read through search).

*Rules.*

- An excise line without its facts is `unknown`, showing the highest band's amount as "up to" (`levy.excise.upTo`).
- A line with a laboratory report or conformity certificate on file (RUL-041) reads the sugar content from it as the sender confirmed it.
- Whether excise is paid at import or through the importer's excise registration, and the digital tax stamps on tobacco, are `toConfirm` with the FTA. The status shows `payable` until confirmed, with the note.

**Screens and controls.** The estimate's excise row: category, band, litres or excise price, amount, status. On the packing list's form (RUL-042), a drink line asks "Sugar content per 100 ml" (محتوى السكر لكل 100 مل) where the line's code is in a sweetened-drinks category. It is optional, and marked "good to add" with what it gets the importer: the right band instead of the highest.

**Edge cases.** A line in two categories: not expected. The guard fails a code mapped to two.

**Basis.**

- Federal Decree-Law 7/2017 on excise tax.
- Cabinet Decision 197/2025, replacing Cabinet Decision 52/2019 and its amendments (secondary: PwC, KPMG; FTA's "Calculating excise tax according to a tiered-volumetric model for sweetened drinks", tax.gov.ae).

**Size.** M.

**Dependencies.** RUL-014, RUL-041, RUL-042.

**Phase.** Core.

**Acceptance.**

- Every excise category has a rate or a `toConfirm`.
- Every line in a category gets an excise `LevyLine`.
- No sweetened drink gets a band below the highest without a sugar content its sender confirmed.

### RUL-020 Customs and port service fees per emirate

**Purpose.** List the service fees a file will meet, as data per administration and per port operator, so a party sees what to expect: declaration, transit, re-export, refund, certificate, code, card, gate pass, late documents, attestation, port documents. Sila never collects them.

**Who.** Importer, broker, forwarder: read on the file. Sila's staff: kept through RUL-003. Billing (GOV) is Sila's own fee and is separate.

**Today in the code.** None.

**Verdict: new.**

**Mechanism.**

*Data.* `Fee`:

```
{ id, admin: AdminId | "federal",
  operator?: string, service: FeeService,
  amount?: AED, band?: { min, max },
  per: "declaration" | "vehicle" | "document" | "day" | "container" | "invoice" | "year" | "vessel" | "truck",
  cap?: AED, when?: Trigger,
  collectedBy, basis, source, read }
```

Seeded from the research (each a pack row with its source):

| Service | Where | AED | Source |
|---|---|---|---|
| Import declaration, dutiable | federal schedule | 70 | Cabinet Resolution 45/2009 as Abu Dhabi Customs publishes it (`brokers.md`, `free-zones.md`) |
| Import declaration, exempt, sea or land | federal | 80 | as above |
| Transit declaration | federal | 50 | as above |
| Re-export declaration | federal | 100 | as above |
| Deposit refund | federal | 50 | as above |
| Exit/entry certificate | federal | 20, plus 10 for issuance | as above |
| Amendment; cancellation | federal | 25 each | as above |
| Importer code, new / renewal | federal | 100 / 25 | as above |
| Clearing company licence | federal | 700 | as above |
| Clearing agent card | federal | 150 a year | as above |
| Escort | federal band, set locally | 300–1,000 | `legal.md` |
| Inspection outside the customs zone | federal band, set locally | 500–1,500 | `legal.md` |
| Business code, new / renewal | Dubai (Dubai Trade) | 120 / 25 | `brokers.md` |
| Supporting documents late | Dubai | 5 a day, at most 300 | `brokers.md` |
| Importer code, new / renewal | Sharjah | 125 / 25 (other figures found: 100, 150) | `brokers.md`, `ports.md`; `toConfirm` with SPCFZA |
| Importer code | Ajman | 100 | `brokers.md` |
| Broker card; late fee | Ajman | 150; 50 | `brokers.md` |
| Declaration: import / export / free-zone entry or exit | Ajman | 70 / 100 / 20 | `brokers.md` |
| Importer code, new / renewal | RAK | 100 / 25 | `brokers.md` |
| Representative card; clearance company | RAK | 150; 700 | `brokers.md` |
| Gate pass | RAK | 20 per vehicle | `brokers.md`, RAK free-zone customs manual |
| Refund reclaim; cheque issuance | RAK | 50; 20 | `free-zones.md` |
| Vessel registration, e-manifest | RAK (Notice 11/2025) | 100 per vessel | `ports.md` |
| Importer code, new / renewal | Abu Dhabi (TAMM) | 100 / 25 | `brokers.md` |
| E-token | Gulftainer, Khor Fakkan | 25 per truck | KCT tariff 1 Jun 2026 (`ports.md`) |
| Document processing | Gulftainer, Khor Fakkan | 60 per document | as above |
| DO-validity monitoring; container release | Gulftainer, Khor Fakkan | 16; 10.5 | as above |
| Infrastructure fee | Gulftainer, Khor Fakkan | 25–50 per TEU | as above |
| Scan move | Sharjah | 175 (20') / 225 (40') | `brokers.md` |
| Invoice attestation | MOFA | 150 per invoice | RUL-040 |

UAQ and Fujairah fees are not found. They are `toConfirm` with each administration, and the federal schedule is assumed meanwhile (`brokers.md`). Delivery-order charges are CAR's, in the same `Fee` table.

*Rules.*

- `feesFor(file)` lists the fees whose `when` holds for the file's legs, regime and documents, each with its amount or band and source.
- A fee with a `toConfirm` amount shows "Amount to confirm with {org}".
- The list is "charges you can expect", never an invoice.
- A late-document fee counts days with RUL-051's period, from the declaration day.

**Screens and controls.** On the file, "Charges you can expect" (رسوم متوقعة), opening on demand: one row per fee, with the body or operator, the service, the amount or band, per what, and the source. Empty state: `fees.none`. A file with any `toConfirm` amount says so once at the top.

**Edge cases.** Fees that change: a pack change with its new source. Files keep no fee history; the list always reads the pack now.

**Basis.** Cabinet Resolution 45/2009, the federal fee schedule, with some fees set locally within bands (`legal.md`). Each emirate's own fees as the research found them, and the operators' published tariffs.

**Size.** M.

**Dependencies.** RUL-002, RUL-003, RUL-051. CAR (DO charges), GOV (Sila's own billing, separate).

**Phase.** Core.

**Acceptance.** Every fee row has an amount, a band or a `toConfirm`, plus a source. For every walk, the charges list equals the set of fees whose triggers hold. A guard evaluates them independently.

### RUL-021 Deposits, guarantees and payment facilities as data

**Purpose.** Hold, per administration and regime, the security customs takes when duty is suspended, the forms it accepts, how long it runs, what closes it and what its refund costs. Also hold the payment facilities an administration offers. FIL's ledger reads these to open, track and close each security.

**Who.** Read by FIL's ledger and DEC's sheet. Seen by the importer, broker and forwarder on the file. Kept by Sila's staff.

**Today in the code.** None in the rules. The shipping guarantee lifecycle exists for banks, and FIL reuses it as a template (`docs/uae/research/code-workflows.md`, N1 and N5).

**Verdict: new.** The rules data. The ledger is FIL's.

**Mechanism.**

*Data.*

`SecurityRule`:

| Field | Type |
|---|---|
| `admin` | AdminId |
| `procedure` | `Procedure` (FIL-002) |
| `mode?` | Mode |
| `load?` | `"fcl" \| "lcl"` |
| `zone?` | ZoneId |
| `rate` | percent of customs value |
| `forms` | `SecurityKind[]` |
| `validity` | PeriodId |
| `closesOn` | `EvidenceKind[]` |
| `refundFee` | FeeId[] |
| `deductions?` | `{ after: PeriodId; percent }[]` |
| `rejectAfter?` | PeriodId |
| `basis`, `source` | per the conventions |

`SecurityKind`:

- cash deposit (تأمين نقدي);
- cheque (شيك);
- bank guarantee (ضمان بنكي);
- broker's documentary guarantee (ضمان مستندي);
- Virtual Stock Guarantee (Dubai; an undertaking);
- credit facility (Abu Dhabi);
- none (where an instrument waives it).

`EvidenceKind`, per the RAK free-zone customs manual (`free-zones.md`):

- the exit office's stamped re-export declaration;
- the free-zone or warehouse admission declaration;
- the local import declaration;
- a discharge certificate from the destination country;
- the out-transit declaration with a signed and stamped exit/entry certificate (Dubai CN 18/2026).

Seeded rows (from `free-zones.md`, `brokers.md`, `pains.md`):

| Administration | Regime | Rate | Forms | Validity / deadline | Closes on | Notes |
|---|---|---|---|---|---|---|
| All | free zone to another customs zone or free zone | 5% | cash, guarantee | per administration | the receiving office's endorsement of arrival | RAK manual |
| Dubai | export out of JAFZA, Dubai Logistics District, DAFZ | none | none | export within 30 days; proof of exit within 45, plus 45 with a fine | out-transit declaration plus signed and stamped exit/entry certificate | CN 18/2026, in force 30 Sep 2026 |
| Dubai | re-export from free zones and customs warehouses | per undertaking | Virtual Stock Guarantee | — | — | Dubai Customs VSG page |
| Dubai | transit | `toConfirm` | `toConfirm` | 90 days (CN 05/2026; was 30 under Policy 35/2011) | arrival endorsement | |
| Sharjah | re-export | 5% | cash or cheque | 6 months | DO, original invoice, attested certificate of origin, BL, packing list, exit/entry certificate | Sharjah Customs re-export page (snippet) |
| Sharjah | transit | 5% | `toConfirm` | one month | the entry office's approval of original documents | Sharjah Customs transit page |
| RAK | transit, FCL from Khor Fakkan or Fujairah | none at discharge | none | — | clearance at Hutchison Ports RAK | Circular 3/2026 |
| RAK | transit, LCL | cash deposit or full duty at entry | cash | — | — | Circular 3/2026 |
| RAK | transit to Oman | — | broker's documentary guarantee | — | — | Circular 4/2026 |
| RAK | free-zone transit | 5% | cash | certificate returned within 30 days; goods leave within 72 hours | evidence list above | RAK manual |
| Abu Dhabi | Khalifa Port to free zone | none for credit-facility holders | credit facility | — | — | GAC note, May 2022 |

Dubai's deductions are 10% of the deposit for a claim within 30 days after expiry, rising to 50%, and rejection after 120 days (`free-zones.md`, tiers unconfirmed). They are `toConfirm` with Dubai Customs.

`PaymentFacility`:

```
{ admin, kind: "instalments" | "releaseBeforePayment",
  max?: PeriodId, instrument, from, to? }
```

- Abu Dhabi: instalments over up to 365 days (Decision 28/2026); release before payment (Decision 12/2026).
- Dubai: instalments (CN 14/2026).

These are shown, never applied by Sila.

*Rules.*

- `securityFor(leg)` returns the rule whose fields hold, most specific first. None found means `toConfirm`.
- The amount = rate × customs value (RUL-013), in AED to the fils.
- Whether the deposit also covers VAT is `toConfirm` with each administration.

**Screens and controls.** FIL's ledger screen shows each security. This item supplies its words: "Security for suspended duty" (ضمان الرسوم المعلقة), the form, the amount, "runs to {date}", "closes on {evidence}", "refund fee {amount}". On the file before filing: "Security expected" (الضمان المتوقع), one line per leg.

**Edge cases.** An emergency measure that extends a period (CN 12/2026: 120 extra days, then 60 more, for suspended-duty cases expiring up to 31 Oct 2026) is an RUL-052 layer over the period, never an edit to the rule.

**Basis.** GCC Common Customs Law, transit with a guarantee and seals (`legal.md`). Each administration's notice or circular as listed. Skipping the first port of entry counts as smuggling (Art. 143, `legal.md`).

**Size.** M.

**Dependencies.** RUL-013, RUL-020, RUL-051, RUL-052. FIL (the ledger, legs, regimes).

**Phase.** Core.

**Acceptance.**

- For every leg of every walk with a suspending regime, `securityFor` returns a rule or a `toConfirm`.
- Every rule's `closesOn` names at least one evidence kind from the library (RUL-041).

---

## Part D. Origin and preference

### RUL-022 Agreement registry: GCC, GAFTA and the CEPAs

**Purpose.** Hold every agreement that gives goods a lower duty on entering the UAE: its partners, when it entered into force, its schedule, its rules of origin, and the proof of origin each partner issues.

**Who.**

- Read by the preference claim (RUL-024) and the duty estimate (RUL-015).
- Seen by the importer and the declarant on the goods card.
- Kept by Sila's staff (RUL-003).

**Today in the code.**

- Two groups are constants: `GCC` (`catalog.ts:390`) and `GAFTA` (`catalog.ts:392`), with `originGroup` (`catalog.ts:394`).
- The origin claim reads the group from the line's origin (`engine.ts:2922` `originClaims`, `:2913` `cooIn`, with `form: "gcc" | "arab"`).
- The `gcc-origin` requirement states the GCC's national-product rule (`requirements.ts:146`).

Today the code holds two groups as constants; the UAE needs an agreement registry, because the UAE's CEPAs each set their own schedule and proof.

**Verdict: new.**

**Mechanism.**

*Data.* `Agreement`:

| Field | Type | Notes |
|---|---|---|
| `id` | string | `gcc`, `gafta`, `cepa-in`, `cepa-il`, `cepa-id`, `cepa-tr`, and one per CEPA |
| `name` | Bi | GCC Customs Union (الاتحاد الجمركي لدول مجلس التعاون); Greater Arab Free Trade Area (منطقة التجارة الحرة العربية الكبرى); "UAE–{partner} Comprehensive Economic Partnership Agreement" (اتفاقية الشراكة الاقتصادية الشاملة بين الإمارات و{partner}) |
| `kind` | `"customsUnion" \| "fta" \| "cepa" \| "epa"` | |
| `partners` | ISO 3166 codes | the EAEU's agreement covers Armenia, Belarus, Kazakhstan, Kyrgyzstan and Russia |
| `inForce` | `{ from: date; to?: date }` | |
| `instrument` | id in the corpus (RUL-053) | the agreement and the UAE's ratifying instrument |
| `schedule` | `ScheduleRef` | RUL-023 |
| `origin` | `{ chapter: Cite[]; directConsignment: Cite[] \| toConfirm; tolerance?; cumulation? }` | |
| `proofs` | `ProofForm[]` | below |
| `retroactiveClaim` | `{ allowed: boolean; within?: PeriodId } \| toConfirm` | a claim after release is outside the scope (noted at the end); recorded for information |
| `basis`, `source` | per the conventions | |

`ProofForm`:

```
{ id, docType: "COO", form: agreementId,
  name: Bi, issuedBy: { country, bodies: BodyId[] | toConfirm },
  electronic: boolean | toConfirm,
  validity: PeriodId | toConfirm,
  mustState: FieldRule[]  // RUL-042
}
```

*Seeded agreements.* Each entry date is as the source states it; a `toConfirm` date names MoFT:

| Agreement | In force | Source |
|---|---|---|
| GCC customs union | the GCC Economic Agreement 2001 | corpus; national-product rule of 40% value added and 51% GCC ownership, with a certificate from the producing state's competent government agency (`requirements.ts:146`) |
| GAFTA | `toConfirm` with MoFT | corpus |
| CEPA India | May 2022 | secondary (search, 24 Dec 2026) |
| CEPA Israel | 1 April 2023 | secondary |
| CEPA Indonesia | 1 September 2023 | secondary (one search result; MoET headline announcing it with Türkiye) |
| CEPA Türkiye | 1 September 2023 | secondary |
| CEPA Cambodia | 31 January 2024 | secondary |
| CEPA Georgia | June 2024 | secondary |
| CEPA Costa Rica | 1 April 2025 | secondary |
| CEPA Mauritius | 2 April 2025 | secondary |
| CEPA Serbia | 1 June 2025 | secondary |
| CEPA Jordan, Malaysia, New Zealand | in force; dates `toConfirm` | Abu Dhabi Customs, International Agreements page (secondary) |
| CEPA Vietnam | February 2026 | WAM |
| CEPA Azerbaijan | 15 April 2026 | WAM |
| CEPA Korea | 1 May 2026 | WAM |
| CEPA Ukraine | 1 July 2026 | WAM |
| EPA with the Eurasian Economic Union | 2026; date `toConfirm` | WAM |
| CEPA Democratic Republic of Congo | 30 October 2026 | WAM |

- The minister's count is 20 CEPAs in force (Khaleej Times, late 2026). The remaining ones are `toConfirm` with MoFT.
- Signed but not in force: the Philippines (January 2026). Concluded but not ratified: Canada (July 2026). These are recorded with `inForce` empty, so a claim is never offered on them.
- Kenya's status is `toConfirm`.

*Rules.*

- `agreementsFor(origin, day)` returns the agreements whose partners include the origin and that are in force on the leg's entry day.
- GCC national origin and GAFTA origin are offered as today. Each CEPA is offered where the origin is its partner's.
- An agreement without a loaded schedule is offered, but its rate is `unknown` (RUL-023).

**Screens and controls.** Rules workspace tab "Agreements" (الاتفاقيات): a row per agreement with partners, in force, schedule loaded (yes, no or partly), proof forms, and source. "Open" shows the agreement's chapters in the corpus. "Propose a change" (اقتراح تعديل) opens a proposal. States: an agreement not in force shows "Signed, not in force" (موقعة، غير نافذة).

**Edge cases.**

- Jordan is both a GAFTA member and a CEPA partner. Both are offered. The claim names one (RUL-024).
- Israel is a CEPA partner. Nothing in the pack bars goods from Israel or dealings with parties there (RUL-037).

**Basis.** Each agreement's text and the UAE's ratifying instrument (RUL-053). MoFT's announcements as reported by WAM. The GCC Economic Agreement (corpus).

**Size.** L: the registry, the proof forms per partner, and the corpus entries for each agreement's origin chapter.

**Dependencies.** RUL-003, RUL-053. RUL-023 and RUL-024 read it.

**Phase.** Core.

**Acceptance.**

- Every agreement in force names its partners, its instrument and at least one proof form, or a `toConfirm` naming MoFT.
- No agreement is offered on a day outside its `inForce`. A guard evaluates every walk's entry day.

### RUL-023 Preferential schedules per agreement

**Purpose.** Hold, per agreement, the UAE's preferential duty rate for each tariff line and year, as the agreement's schedule of tariff commitments sets it, so a backed claim is estimated at the right rate.

**Who.** As RUL-022.

**Today in the code.** None. A preference is all or nothing (zero for GCC or Arab origin, `tariff.ts:1058-1065`).

**Verdict: new.**

**Mechanism.**

*Data.*

`Schedule`:

```
{ agreement, hsVersion: "HS2017" | "HS2022" | ...,
  lines: { code, category, base?: %, rates: { from: date, rate: % }[] }[],
  source, read }
```

- `code` is at the digits the schedule prints. It is matched to UAE 12-digit lines by prefix, through the WCO's correlation tables where the HS versions differ (`scripts/tariff/wco.py`).
- A line the schedule leaves out keeps the general rate.

*Build.* `scripts/agreements/build.py --agreement cepa-in` reads the annex the agreement publishes (PDF or spreadsheet) into `web/public/data/ae-schedules/<agreement>.json`. The script refuses:

- a code that matches no UAE line;
- a year without a rate;
- a rate above the general rate.

Content enters the pack only through RUL-003.

*Rules.*

- `preferentialRate(agreement, line, day)` returns the schedule's rate for the year containing the day. Whether a year runs from 1 January or from the anniversary of entry into force is per agreement, `toConfirm` from each text.
- No schedule loaded: `unknown`, shown as "Preferential rate to confirm" (المعدل التفضيلي للتأكيد). The estimate keeps the general rate in its total and the claim's possible saving beside it, never zero.

**Screens and controls.**

- Rules workspace tab "Agreements": "Schedule" (جدول الالتزامات) per agreement, searchable by code, showing the rate path by year.
- On the goods card, the preference select shows each agreement's rate for the line ("0% under {agreement}", "3% under {agreement} in 2027").

**Edge cases.**

- A schedule in an older HS version whose code split in HS 2022: the rate applies to every 12-digit line under the split, and a note on the row says so.
- A schedule that excludes a line: no preference is offered on it.

**Basis.** Each agreement's annex of tariff commitments. Not yet read. Each is `toConfirm` with MoFT, with its publication URL as the source.

**Size.** L: the machinery and the first agreements. Each further schedule is S–M of content work.

**Dependencies.** RUL-006, RUL-022.

**Phase.** Core. Agreements are loaded in order of trade volume: India, Türkiye, Indonesia, then the rest.

**Acceptance.**

- For every loaded schedule, every row matches at least one UAE line, and every year has a rate no higher than the general rate.
- No estimate shows a preferential rate from an agreement without a loaded schedule.

### RUL-024 Preference claim per line and its proof of origin

**Purpose.** Let the importer or its declarant say, per goods line, which agreement the line is claimed under (or none). Check the proof of origin on the file against that agreement by fixed rules. Estimate accordingly. Customs decides the claim.

**Who.**

- Importer (trade workspace) and declarant (broker, or the importer self-clearing, DEC): claim.
- Supplier: sends the certificate by link.
- Customs (GOV): sees the claim and its checks.

**Today in the code.**

- The claim is implied by the origin group (`tariff.ts:1058`).
- `originClaim` checks a certificate in the group's form (`engine.ts:2922-2935`), feeding `claimsUnmet` (`filing.ts:114`) and the check `origin` (`engine.ts:1754`).
- The `origin` check cites its law (`check-law.ts`).

**Verdict: generalise.**

**Mechanism.**

*Data.* `Line.claim?: { agreement: AgreementId | "none"; by: person; at; auto?: true }`.

GCC national origin is claimed by default (`auto: true`), as today, and can be withdrawn. Every other agreement is claimed by a party's act.

*Commands.*

| Command | Inputs | Policy | Effect |
|---|---|---|---|
| `claimPreference` | file, line indexes, agreement or `"none"` | `canClaimPreference(st, s, a)`: `a.org` is the file's importer or its declarant (DEC); the person is active; the file is live; no declaration on the lines' leg is approved; the agreement is in `agreementsFor(line.origin, entryDay)` | Sets `claim`. The checklist gains the agreement's proof item (`COO` with `form: agreementId`), owed by the exporter before shipping. Re-estimates. History `history.claim.set` |

*Rules and checks.* The origin check (`CHECK.origin`) per claim:

1. A proof in the agreement's form is on the file (`cooIn(st, s, agreementId)`, generalised from `"gcc" | "arab"`).
2. Its issuer is one of the partner's issuing bodies, or a `toConfirm` issuer list, which flags only.
3. It covers the claimed lines: code at the digits it prints, quantity and description consistent with the invoice (existing line matching, `engine.ts:1275`).
4. It is within its validity on the entry day.
5. Its consignee and exporter agree with the invoice.
6. Where the agreement requires direct consignment, the transport document's route names no non-party port of transhipment, or one the agreement allows. Flag only: customs decides.
7. The producer named, where the form asks for one.

A failed rule fails the claim. That line's duty is estimated at the general rate (status `payable`), with the failure's reason.

*Information shown with every CEPA claim.* "If customs rejects the certificate after release, duty is due for the period" (`claim.postClearance`), citing the 5-year look-back (`pains.md`; GCC Common Customs Law Art. 127 on records, `legal.md`).

*Notifications.* A claim set or withdrawn tells the declarant, and the supplier when its certificate item is added (existing `tellParties`).

*Audit and ledger.* `audit.claimPreference`. The claim is part of the file's history.

**Screens and controls.** The goods card's "Preference" (المعاملة التفضيلية) per line:

| Control | Label (EN / AR) | States |
|---|---|---|
| Select | None (general rate) / GCC customs union / GAFTA / each CEPA available (بدون / الاتحاد الجمركي الخليجي / منطقة التجارة الحرة العربية الكبرى / ...) | disabled after the leg's declaration is approved, with the reason `policy.claim.declared` |
| Text | Proof needed (الإثبات المطلوب) | the proof form's name from the library, its issuer, its validity |
| Status | Proof (الإثبات) | missing; on file and checked; failed with the reason (badge only for checked or failed) |
| Link | Ask the supplier (طلب من المورد) | opens the existing request for the certificate item |

Several lines claimed together: "Apply to lines" (تطبيق على البنود) with a multi-select.

**Edge cases.**

- Goods of mixed origins on one file: each line has its own claim, and the checklist holds one proof per agreement claimed (existing per-group items, generalised).
- A GAFTA and CEPA partner: one claim per line. Changing it moves the proof item to the new form.
- A claim on goods stored in a UAE free zone and then moved to the mainland: whether direct consignment holds through a free zone is `toConfirm` per agreement. The check flags and never fails on it.

**Basis.**

- GCC Common Customs Law Art. 25: proof of origin for preference (corpus; cited by the existing `origin-proof` requirement).
- Each agreement's rules-of-origin chapter (RUL-022).

**Size.** L: the command and policy, generalised checks across agreements, the card's control, page models, walks with each claim state, and live suites.

**Dependencies.** RUL-022, RUL-023, RUL-041, RUL-044. DEC (declarant). FIL (entry leg and day).

**Phase.** Core.

**Acceptance.**

- On every line of every walk, the duty estimate's status is `preference` only when its claim's every proof rule passes.
- Every proof rule cites the agreement's article or a `toConfirm`.
- Walks cover claim, withdraw, failed proof and corrected proof, for GCC, GAFTA and at least two CEPAs.

### RUL-025 Origin of goods out of a free zone and of re-exported goods

**Purpose.** Hold the origin and duty rules for goods leaving a UAE free zone for the mainland, and for foreign goods re-exported from the UAE, replacing a rule written for another country's view of free zones.

**Who.** Importer, free-zone company, broker and forwarder on FIL's free-zone and re-export files.

**Today in the code.**

- The `free-zone` requirement (`requirements.ts:179`) says goods taken out of a free zone are treated as foreign, even when made there, triggered on GCC origin.
- `Org.freeZone` (`types.ts:98`) and `Shipment.origin.freeZone` (`types.ts:948`) mean a supplier or goods from a free zone abroad.

The code-screens review notes these fields mean the opposite of what the UAE needs (`docs/uae/research/code-screens.md`).

**Verdict: generalise.** The old requirement is retired (RUL-037). The fields are renamed `foreignZone`, and the UAE zone of a leg is FIL's.

**Mechanism.**

*Rules for free zone to mainland* (FIL's flow `zone` with end `home_use`: procedures `zone_out` and `home_use`; a domestic regime):

- Duty is charged on entering the customs territory. Goods leaving a free zone for the local market are treated as foreign goods and pay duty, even if duty was paid before (GCC Common Customs Law Arts. 85 and 88, as quoted in the RAK free-zone customs manual, `free-zones.md`).
- The goods' origin for preference is their own origin, as the inbound file's certificate states it. Whether a CEPA preference survives storage in a free zone is per agreement (RUL-024's direct-consignment note).
- Goods made in a UAE free zone are not of UAE origin for the GCC national-product rule. KEZAD's domestic zone can give UAE origin and its free zone cannot (`free-zones.md`, Abu Dhabi Media Office). The zone's `originEligible` field (RUL-048) holds this, `toConfirm` per zone.
- Documents: the invoice, the original certificate of origin, and the free-zone bill of entry (`free-zones.md` flow table). RUL-034 holds the zone's own.

*Rules for re-export* (FIL's flow `reexport`, procedure `reexport`):

- The goods keep their original origin, taken from the file that brought them in (FIL's link).
- A re-export certificate of origin is issued by a chamber for foreign goods re-exported (Cabinet Resolution 43/2022, `free-zones.md`). It must state the goods' original origin. That is `toConfirm` with MoE or the chambers.
- Dubai Chambers issues online for AED 100 in about 2 hours, valid 6 months, with an electronic register kept 3 years (Dubai Chambers Resolution 7/2024, `free-zones.md`).
- The destination ban on Iran applies (RUL-036).
- The quantity re-exported is checked against the quantity entered on the linked file (FIL's reconciliation; this item supplies the check's rule and citation).

**Screens and controls.** None of its own. The goods card on these regimes shows "Origin: {country}, from {file}" (المنشأ: {country}، من {file}), linking the inbound file.

**Edge cases.**

- Goods made in a free zone from inputs of several origins: origin is what the certificate the zone or chamber issues states. Sila reads it; Sila does not determine origin.
- A destination country's own rule on goods from free zones is the destination's. Sila does not apply it (noted at the end).

**Basis.** GCC Common Customs Law Arts. 85, 88 (corpus). Cabinet Resolution 43/2022. Dubai Chambers Resolution 7/2024 (`free-zones.md`).

**Size.** M.

**Dependencies.** RUL-024, RUL-036, RUL-037, RUL-048. FIL (regimes, link, reconciliation).

**Phase.** Core.

**Acceptance.**

- No requirement in the UAE pack treats a UAE free zone's goods as imported from abroad when they move to the mainland.
- Every re-export line's origin equals the origin on the linked inbound line. A guard over every re-export walk checks this.

---

## Part E. Requirements

The requirement items share one form. Each body's requirements are a table with these columns:

| Column | Holds |
|---|---|
| `id` | the requirement's id |
| Trigger | in RUL-004's language |
| Kind | the requirement's kind |
| What | what it asks |
| Document | from the library, RUL-041 |
| By | who gives it |
| Stage | when it is due |
| Basis | per the conventions |

Each requirement also cites its law. Where the instrument is named but not yet in the corpus, the citation is to the instrument, and its articles are `toConfirm` until RUL-053 holds the text. Where an approval is the body's own decision in its own system, the requirement says so. Sila asks for the document or the body's reference, and records the decision with that reference. The body's desk comes in the Agencies phase (GOV).

### RUL-026 Requirement shape for seven administrations

**Purpose.** Let one requirement say where it holds (federal, one emirate, one zone), on which regime, leg and direction, who decides it, and the name of that body's reference, so each leg of a file gets exactly its own requirements.

**Who.** Sila's staff write requirements (RUL-003). Every party sees their effect on the checklist.

**Today in the code.**

- `Requirement` (`requirements.ts:58`) has `body`, `when`, `kind`, `what`, `doc`, `by`, `stage`, `unmet`, `cite`, `basis`, `ask`, `waivable`, `onList`, `maxAge` and `full`.
- `Ask` (`requirements.ts:37`) has `rule`, `owner`, `due` (a milestone), `note`, `label`, `optional`, `goods`, `source`, `issuer` and `modes`.
- The checklist builder turns asks into rules (`regulation/checklist.ts`).
- Milestones run before shipping, before arrival, before declaration and before release (`catalog.ts:190`).
- `approval()` holds the pattern for a body with no desk: its decision is the document (`requirements.ts:120`).

**Verdict: generalise.**

**Mechanism.**

*Fields added to `Requirement`.*

| Field | Type | Meaning |
|---|---|---|
| `scope` | `{ level: "federal" \| "emirate" \| "zone"; admins?: AdminId[]; zones?: ZoneId[] }` | where it holds; a federal requirement holds on every leg its trigger reads |
| `procedures` | `Procedure[]` (FIL-002) | absent: home use only (today's single regime) |
| `leg`, `direction` | as RUL-004 | |
| `decidedBy` | BodyId or role | the body whose decision it is. Shown as "{body} decides" (`req.decidedBy`) |
| `refName` | Bi | the name of that body's reference ("ECAS certificate number", "release number") |
| `stage` | adds `"before-loading"` and `"after-declaration"` | |
| `period` | PeriodId | for `after-declaration` items (RUL-051): MOFA's 14 days, Dubai's 30 days for supporting documents |
| `agencyDesk` | boolean | the body has a desk on Sila; false until the Agencies phase (GOV) |

*Fields added to `Ask`.*

- `due` gains `after_declaration`.
- `issuer` may be a role (RUL-009).

*Rules.*

- The checklist is built per leg: each leg's items carry the leg's id (FIL).
- A federal requirement that holds on two legs of one file is asked once, on the first leg it holds on, and shown on both.
- Today's one-time-document rule stays (`issuedOnce`, `engine.ts:2585`).

*After-declaration items.* An item with `due: after_declaration` is created with the requirement's `period` and handed to FIL's after-filing obligations framework, which runs its timer and reminders.

**Screens and controls.** The checklist shows each item with:

- the document's name;
- who owes it and by when ("within 14 days of the declaration", typed `{ n }` days and `{ date }`);
- the body that decides it, where not customs;
- the citation, on demand.

**Edge cases.**

- A requirement scoped to one administration on a file whose entry leg is in another and whose clearance leg is in it: it holds on the clearance leg only.
- A body that issues before shipment and decides on arrival (MOCCAE's permit and release): two requirements with two stages, one document each.

**Basis.** Architecture. Each requirement cites its law.

**Size.** M: the fields, per-leg checklist building, the new milestone, words, and the registry test re-keyed (RUL-058).

**Dependencies.** RUL-004, RUL-005, RUL-009, RUL-051. FIL (legs, after-filing framework).

**Phase.** Core.

**Acceptance.**

- On every leg of every walk, the checklist holds exactly the asks of the requirements whose trigger, scope, regime, leg and direction hold there.
- Every requirement with a body other than customs names `decidedBy` and `refName`.

### RUL-027 Customs requirements

**Purpose.** What customs itself asks of an import and of each movement under customs control: the declaration and its documents, the importer's registration with that administration, restricted and prohibited goods, the after-declaration documents, and the records kept.

**Who.** Importer, supplier, forwarder, carrier and declarant. Customs decides (GOV desk reads).

**Today in the code.** The requirements `declaration`, `invoice`, `origin-proof`, `restricted` and `prohibited` (`requirements.ts:136-144`) cite the GCC Common Customs Law. `import-licence` (`requirements.ts:134`) is another country's import-licence law.

**Verdict: new.** UAE content on the existing shape.

**Mechanism.** The requirements, all `scope: federal` unless said:

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `ae-declaration` | always | document | A customs declaration (bill of entry) for the regime, filed in the administration's system by the owner of the goods or its licensed broker | Bill of entry | declarant | before-release | text: GCC CCL Art. 47–48, 110 |
| `ae-invoice` | always | document | The original commercial invoice, or an undertaking to produce it within 90 days | Commercial invoice | exporter | with-documents | text: Art. 26–27 |
| `ae-invoice-undertaking` | the invoice on file is a copy | document | The undertaking to produce the original invoice within 90 days | Undertaking (RUL-041) | importer | before-release | text: Art. 27 |
| `ae-packing-list` | always | document | A packing list | Packing list | exporter | with-documents | `toConfirm` per administration (on Sharjah's re-export list; practice elsewhere) |
| `ae-transport` | per mode | document | The bill of lading, air waybill or road consignment note | from the library | carrier | with-documents | text: Art. 30–45 (manifest); practice |
| `ae-do` | sea or air, home use or regimes that clear at the port | document | The carrier's delivery order to the consignee | Delivery order | carrier or agent | before-declaration | practice: Dubai's flow puts the DO before the bill of entry; Khalifa Port's upload list includes it (`brokers.md`). CAR issues and records it |
| `ae-importer-code` | always | registration | The importer is registered with the leg's administration and holds its code for that emirate | Importer code (company paper, RUL-043) | importer | before-import | service: each administration (`brokers.md`) |
| `ae-trade-licence` | always | registration | The importer holds a valid trade licence | Trade licence (company paper) | importer | before-import | service |
| `ae-coo-preference` | a preference claimed (RUL-024) | origin | The agreement's proof of origin | Certificate of origin, agreement's form | exporter | with-documents | text: Art. 25; the agreement |
| `ae-restricted` | `{ markKind: ["approval", "permit", "conformity", "registration"] }` | approval | Restricted goods enter only with the competent authority's approval | the body's document | body | before-release | text: Art. 24 |
| `ae-prohibited` | `{ markKind: ["prohibited"] }` with basis list or text | prohibition | Prohibited goods are not admitted | — | — | before-import | text: Art. 24; `full: true` |
| `ae-mofa` | RUL-040 | document | Attestation of the commercial invoice by MOFA | MOFA attestation | importer or declarant | after-declaration (14 days) | RUL-040 |
| `ae-supporting-dubai` | `{ admin: ["dxb"] }`, home use | document | The supporting documents submitted within 30 days of the declaration; AED 5 a day late, at most AED 300 | the declaration's documents | declarant | after-declaration (30 days) | practice (`brokers.md`); `toConfirm` with Dubai Customs for the notice |
| `ae-exit-proof` | re-export, transit, free-zone out-transit | document | Proof of exit within the administration's period | Exit/entry certificate (RUL-041) | declarant | after-declaration (RUL-051) | Dubai CN 18/2026; RAK manual; Sharjah pages (`free-zones.md`) |
| `ae-aeo` | importer holds one | document (optional) | The authorised economic operator certificate | AEO certificate | importer | before-declaration | `toConfirm` per administration |

*Retired from the UAE pack:* `import-licence` (another country's law), `boycott` and `free-zone` (RUL-037).

*Records.* Records are kept 5 years (Art. 127). That is GOV and ARC's retention. This item supplies the citation.

**Screens and controls.** As RUL-026, on the checklist.

**Edge cases.**

- A self-clearing importer (DEC): `ae-declaration`'s `by` is the importer, and the broker's appointment is not asked.
- An administration whose system takes documents only after filing (RAK since December 2025, `ecosystem-map.md`): the stage of `with-documents` items stays. DEC's profile says when they go into the system.

**Basis.** GCC Common Customs Law Arts. 24–27, 30–49, 108–115, 110, 127 (`legal.md`). Each administration's service pages as cited.

**Size.** M.

**Dependencies.** RUL-026, RUL-040, RUL-041, RUL-043, RUL-051. DEC, CAR, FIL.

**Phase.** Core.

**Acceptance.**

- Every walk's leg has a declaration item, an invoice item and a transport item.
- Every item cites an article or a `toConfirm`.
- No retired requirement fires in the UAE pack.

### RUL-028 MOCCAE requirements: animals, plants, fish, seeds, pesticides, fertilisers, veterinary products

**Purpose.** What the Ministry of Climate Change and Environment asks before and on arrival: import permits issued before shipment, the exporting country's certificates, and release after inspection.

**Who.** Importer (permit), exporter (certificates), declarant. MOCCAE decides.

**Today in the code.** Another country's agriculture authority's requirements (`requirements.ts:247-291`: veterinary and plant permits, certificates, quarantine) cite that country's law and the GCC veterinary and agricultural quarantine laws. The GCC laws carry over. The bodies and the national law do not.

**Verdict: new.** The UAE content. The GCC quarantine laws' citations are reused where the UAE applies them (`toConfirm` with MOCCAE).

**Mechanism.**

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `moccae-permit-animal` | `{ mark: ["moccae"] }` on live animals, animal products, live fish, veterinary vaccines and serums, veterinary diagnostics | permit | MOCCAE's import permit, before the goods ship | MOCCAE import permit | importer | before-shipment | list: Abu Dhabi Customs' restricted list; research: permits issued before shipment, release after inspection (`emirates.md`) |
| `moccae-permit-plant` | mark on seedlings and seeds, agricultural amendments, fertilisers, pesticides, bees and queen bees | permit | as above | MOCCAE import permit | importer | before-shipment | as above |
| `moccae-health-cert` | animal products, live animals | document | A veterinary health certificate from the exporting country's competent authority | Veterinary certificate | exporter | with-documents | `toConfirm` (FL 6/2025 or 7/2025; GCC veterinary quarantine law) |
| `moccae-phyto` | plants and plant products | document | A phytosanitary certificate from the exporting country's plant protection organisation, naming the UAE as destination | Phytosanitary certificate | exporter | with-documents | `toConfirm`; research: certificates tied to the original destination stranded rerouted fruit (`free-zones.md`) |
| `moccae-release` | the permits' marks | approval | MOCCAE's release after inspection on arrival | MOCCAE release | MOCCAE | before-release | `toConfirm` |
| `moccae-cites` | species CITES lists (`onList`) | permit | A CITES permit | CITES permit | exporter | with-documents | `onList`: the body applies it; Sila shows it |
| `moccae-pesticide-reg` | pesticides | registration | The product registered with MOCCAE | MOCCAE registration | importer | before-import | `toConfirm` |

*Edge rule.* A phytosanitary certificate whose stated destination is another country flags (`check.phyto.destination`). It is a fixed rule on the certificate's destination field. MOCCAE decides whether it accepts it.

**Screens and controls.** Checklist items, each naming MOCCAE as the decider, with the permit's number as `refName` ("MOCCAE permit number", رقم تصريح وزارة التغير المناخي والبيئة).

**Edge cases.** Goods under both MOCCAE and the food authority (meat): both bodies' items show. Each body decides its own.

**Basis.** Federal Laws 6/2025 and 7/2025 (`legal.md`). Abu Dhabi Customs' restricted list (read 24 Dec 2026). Both laws' articles are `toConfirm` until in the corpus (RUL-053).

**Size.** L: content, including code mapping for every category.

**Dependencies.** RUL-008, RUL-026, RUL-041, RUL-053.

**Phase.** Core. MOCCAE's desk is GOV's, in Agencies.

**Acceptance.** Every MOCCAE category on Abu Dhabi Customs' list fires at least one requirement on at least one line. Every requirement names MOCCAE as the decider.

### RUL-029 Food requirements: federal law and each emirate's food authority

**Purpose.** What food imports need under the federal food safety law, released by the food authority of the emirate where the goods clear: product registration, the exporting country's health certificate, halal where meat, labelling, shelf life, and the certificate for food moving between emirates.

**Who.** Importer, exporter, declarant. The emirate's food authority decides (`@foodAuthority`, RUL-009).

**Today in the code.** Another country's food authority's 20-odd requirements (`requirements.ts:185-240`): health certificate, halal, label, shelf life, packing list with batches and expiry. Several cite GCC standards (GSO 9, GSO 150) and carry over by content.

**Verdict: new.** UAE content. GSO-based checks are reused where the UAE applies the standard (`toConfirm` with MoIAT for each UAE.S adoption).

**Mechanism.**

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `food-registration` | `{ mark: ["@foodAuthority"] }` | registration | The product registered with the national system or the emirate's (ZAD; municipality systems such as RAK's) | Product registration | importer | before-import | research: ZAD national registration (`legal.md`); RAK products registered on the municipality's e-system (`emirates.md`); `toConfirm` per emirate |
| `food-health-cert` | food lines | document | A health certificate from the exporting country's competent authority | Health certificate | exporter | with-documents | `toConfirm` (FL 10/2015). ADAFSA cites missing health documentation among return causes (`pains.md`) |
| `food-halal` | meat and meat products | document | A halal certificate from a body MoIAT recognises | Halal certificate | exporter | with-documents | `toConfirm` with MoIAT |
| `food-label` | food lines | document | Labels as the UAE's standard requires, in Arabic | — (shown, checked by the authority) | exporter | before-shipment | `toConfirm` (GSO 9 as adopted in the UAE) |
| `food-shelf-life` | food lines with expiry | document | Remaining shelf life on arrival as the standard sets | Packing list (batches and expiry) | exporter | with-documents | `toConfirm` (GSO 150 as adopted) |
| `food-release` | food lines | approval | The food authority's release after inspection | Food release (RUL-041) | `@foodAuthority` | before-release | FL 10/2015: federal law, local inspection (`legal.md`) |
| `food-lab-new` | first import of a product | sampling | New products are tested by the authority's laboratory | — | `@foodAuthority` | on-arrival | research: new products lab-tested; registration 10–15 working days (`pains.md`) |
| `food-transfer` | food cleared in one emirate and delivered to another, or landed in one and cleared in another | document | The certificate for food moving between emirates | Food transfer certificate | importer | before-release | research: Sharjah via ZAD, 4 working days, about AED 200 + 20; Ajman, AED 200, 4 days, deposit refunded on proof (`emirates.md`) |
| `feed-lab` | animal feed, Sharjah | sampling | Laboratory results for feed | — | Sharjah City Municipality | on-arrival | research: 5 days, free (`emirates.md`) |

*Pre-arrival release.* Abu Dhabi's food authority releases trusted products before arrival, and trusted products get a document check only (`competition.md`, the "Golden Food List"). That is the authority's decision in its own system. Sila records it with its reference, and the item's state reads "released before arrival" (أُفرج عنها قبل الوصول).

**Screens and controls.** Checklist items naming the resolved food authority. The packing list's form asks each food line's batch and expiry (existing `doc-fields.ts` rows, kept).

**Edge cases.**

- Food bonded from Khor Fakkan to Jebel Ali: Dubai Municipality is the food authority on the clearance leg. `food-transfer` does not fire, because the goods are cleared once, in Dubai. Whether Sharjah's authority acts on the entry leg is `toConfirm` with SPCFZA: research found no answer on who releases food at Khor Fakkan (`emirates.md`).
- Food in a free zone: the zone's food control where the zone has one (RUL-048), `toConfirm` per zone.

**Basis.** Federal Law 10/2015 on food safety (`legal.md`). Each emirate's own law where held, such as RAK Law 2/2019 (`emirates.md`).

**Size.** L.

**Dependencies.** RUL-009, RUL-026, RUL-041, RUL-048, RUL-053.

**Phase.** Core. The food authorities' desks are GOV's, in Agencies.

**Acceptance.** On every food walk, the release item names the food authority of the clearance leg's administration. `food-transfer` fires exactly when the delivery emirate differs from the clearance emirate.

### RUL-030 MoIAT requirements: ECAS, EQM, halal; Dubai's cosmetics registration

**Purpose.** What the Ministry of Industry and Advanced Technology asks of regulated products: conformity under ECAS, the Emirates Quality Mark where a scheme requires it, the halal national mark, and the GCC conformity marks the UAE recognises. Also Dubai Municipality's cosmetics registration on Dubai legs.

**Who.** Importer and exporter. MoIAT decides. Dubai Municipality decides on Dubai legs.

**Today in the code.** Another country's conformity rules (`conformity.ts`), the G-mark requirement (`requirements.ts:350`), and documents `GTEC`, `COC`, `DOCONF` (`library.ts:175-184`). G-mark and the declaration of conformity carry over.

**Verdict: new.** UAE content. `conformity.ts`'s shape (scheme → proof → missing) is reused.

**Mechanism.**

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `moiat-ecas` | `{ mark: ["moiat"], markKind: ["conformity"] }` | conformity | An ECAS certificate of conformity for the product, before import | ECAS certificate of conformity | importer | before-import | list: Abu Dhabi Customs' restricted list (MoIAT categories); `toConfirm` per scheme |
| `moiat-eqm` | products a scheme requires the mark for (`onList`) | conformity | The Emirates Quality Mark | EQM certificate | importer | before-import | `toConfirm` |
| `moiat-halal` | products under the halal scheme (`onList`) | conformity | The halal national mark certificate | Halal certificate (national mark) | exporter | with-documents | `toConfirm` |
| `gso-gmark` | low-voltage equipment and toys under GCC technical regulations | conformity | The Gulf type-examination certificate (G-mark) | Gulf type-examination certificate | exporter | with-documents | GCC technical regulations (corpus, carried over) |
| `dxb-cosmetics` | `{ admin: ["dxb"] }` on cosmetics and personal care | registration | The product registered with Dubai Municipality (Montaji) | Montaji registration | importer | before-import | `legal.md`; overlay RUL-009 |

*Excise link.* A sweetened drink's conformity certificate or laboratory report states its sugar content (RUL-019). The form asks it where the line is excise-mapped.

*Holds.* ECAS holds run 4–12 weeks (`pains.md`, vendor source). They are shown as information: "Allow for MoIAT's conformity process before shipping" (`req.moiat.lead`).

**Screens and controls.** Checklist items. On the goods card, a regulated line shows "Conformity: ECAS" (المطابقة: نظام الإمارات لتقييم المطابقة).

**Edge cases.** Tobacco, vehicles and tyres are under MoIAT on Abu Dhabi Customs' list. Their own technical regulations decide the proof. Each is a scheme row, `toConfirm`.

**Basis.** Abu Dhabi Customs' restricted list (MoIAT categories, read 24 Dec 2026). ECAS and EQM, MoIAT halal (`legal.md`). Dubai's cosmetics registration (`legal.md`).

**Size.** L.

**Dependencies.** RUL-008, RUL-009, RUL-019, RUL-026, RUL-041.

**Phase.** Core.

**Acceptance.** Every MoIAT category on the customs lists maps to a scheme row with its proof, or a `toConfirm`.

### RUL-031 Medicines and medical products: EDE and MOHAP

**Purpose.** What medicines, medical devices, laboratory and sterilisation equipment, blood products and controlled medicines need before release.

**Who.** Importer (licensed for the product), exporter, declarant. EDE or MOHAP decides.

**Today in the code.** Another country's health ministry's requirements (`requirements.ts:299-333`).

**Verdict: new.**

**Mechanism.**

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `ede-permit` | medicines | permit | EDE's import permit for the consignment | EDE import permit | importer | before-release | research: about 2 days, AED 100, valid 60 days (`air-land.md`, `emirates.md`); EDE for medicines (`legal.md`) |
| `ede-controlled` | narcotic and psychotropic medicines (`onList`) | permit | The controlled-medicine import permit | Controlled medicine permit | importer | before-shipment | `toConfirm` |
| `mohap-devices` | medical devices, laboratory and sterilisation equipment, blood and its components | approval | Approval before release | MOHAP approval | importer | before-release | list: Abu Dhabi Customs' restricted list names MOHAP. The split between EDE and MOHAP is `toConfirm` with both |

*Validity check.* An EDE permit past its 60 days on the arrival day flags (`check.permit.validity`, reusing the existing `validity` check with the permit's period).

**Screens and controls.** Checklist items with the permit number as `refName`.

**Edge cases.** A permit issued for one consignment and presented on another file: the existing duplicate check (`CHECK.duplicate`) flags it.

**Basis.** Abu Dhabi Customs' restricted list. Research notes as cited. EDE's founding instrument is `toConfirm`.

**Size.** M.

**Dependencies.** RUL-008, RUL-026, RUL-041, RUL-044.

**Phase.** Core.

**Acceptance.** Every medicine line on every walk has an EDE permit item. No permit is accepted past its validity without the flag.

### RUL-032 Telecommunications and radio equipment: TDRA

**Purpose.** Type approval for wired and wireless communication devices, radio and TV transmitters and receivers, and radio navigation and GPS devices.

**Who.** Importer or exporter (type approval holder), declarant. TDRA decides.

**Today in the code.** Another country's telecom type approval (`requirements.ts:394-399`; document `TYPE`, `library.ts:181`).

**Verdict: new.** UAE content. Document `TYPE` is reused with the UAE issuer.

**Mechanism.**

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `tdra-type` | `{ mark: ["tdra"] }` | approval | The device's TDRA type approval | Type approval (TDRA) | importer | before-import | list: Abu Dhabi Customs' restricted list |
| `tdra-dealer` | the same lines | registration | The importer registered with TDRA as a dealer | TDRA dealer registration | importer | before-import | `toConfirm` |

*Name.* The research reports the regulator was renamed in December 2026 (`ecosystem-map.md`). The body registry (RUL-053) holds its names with dates, and screens read the current one.

**Screens and controls.** Checklist items. A model on the invoice that the approval does not list flags (existing model match on conformity documents, `entry-rules.ts` `coversOn`).

**Edge cases.** None beyond the shared ones.

**Basis.** Abu Dhabi Customs' restricted list.

**Size.** S.

**Dependencies.** RUL-008, RUL-026, RUL-053.

**Phase.** Core.

**Acceptance.** Every TDRA-marked line has a type approval item whose models are matched to the invoice's.

### RUL-033 Controlled goods: MOI, EOCN, FANR, the UAE Media Council, the Kimberley Process office

**Purpose.** The permits for controlled goods: weapons and explosives, dual-use and non-proliferation items, nuclear and radioactive materials, publications and media, and rough diamonds.

**Who.** Importer, exporter, declarant. Each body decides.

**Today in the code.** Another country's interior, defence and environment rules (`requirements.ts:420-447`). The arms list is a code list held by a guard over the whole tariff (`regulation/lists.ts`; `server/test/arms-list.test.ts`). The arms list's method carries over.

**Verdict: new.**

**Mechanism.**

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `moi-weapons` | arms list (`lists.ts` method, UAE tariff) | permit | MOI's permit for weapons and ammunition | MOI permit | importer | before-shipment | list: Abu Dhabi Customs' restricted list |
| `moi-explosives` | fireworks and explosives | permit | MOI's permit | MOI permit | importer | before-shipment | as above |
| `eocn-control` | lines on the UAE Control List | permit | EOCN's permit, required for import, export, re-export and transit of listed items | EOCN permit | importer | before-shipment | secondary: Federal Decree-Law 43/2021 on commodities subject to non-proliferation controls; the Control List, consolidated, amended by Resolution 50/2020 (Morgan Lewis 2025; PwC 2022); `regimes: all` |
| `fanr-permit` | radioactive materials and nuclear items | permit | FANR's import permit | FANR permit | importer | before-shipment | list; FANR's NuTech system is linked to Abu Dhabi clearance (`legal.md`) |
| `media-approval` | publications, recorded media, photographic and cinematic products, broadcasting devices | approval | The UAE Media Council's approval | Media Council approval | importer | before-release | list |
| `kp-certificate` | rough diamonds | document | A Kimberley Process certificate, through the UAE's Kimberley Process office at DMCC | Kimberley Process certificate | exporter | with-documents | list |
| `dxb-dualuse` | `{ admin: ["dxb"] }` on dual-use commodities | permit | As Dubai Decree 25/2021 requires | `toConfirm` | importer | before-release | text once in the corpus (dlp.dubai.gov.ae) |

*EOCN on every regime.* EOCN's control covers import, export, re-export and transit. The code-core review notes only the import side is checked today (`code-core.md`, risk 12). `eocn-control` carries `procedures: ["home_use", "transit", "reexport", "zone_in", "zone_out", "zone_to_zone", "warehouse_in", "warehouse_out", "statistical"]` (FIL-002's ids).

**Screens and controls.** Checklist items. A full prohibition never comes from these: they are permits. A line under both a permit and a prohibited mark shows the prohibition.

**Edge cases.** The Control List's mapping to tariff codes: `list` where EOCN publishes codes, else `practice` (flag only, RUL-008).

**Basis.** Abu Dhabi Customs' restricted list (read 24 Dec 2026). Federal Decree-Law 43/2021 (secondary; text to the corpus). Dubai Decree 25/2021.

**Size.** M.

**Dependencies.** RUL-008, RUL-026, RUL-035, RUL-053. FIL (regimes).

**Phase.** Core.

**Acceptance.** Every listed body's category fires on at least one line. `eocn-control` fires on every regime of a walk carrying a Control List line.

### RUL-034 Free-zone authorities' requirements

**Purpose.** What a free-zone authority asks of goods entering, leaving or moving between zones, beside customs': the zone company's licence, the zone's gate pass, its permits for regulated goods, and the zone's inventory record.

**Who.** The free-zone company (as importer or exporter), the declarant, the forwarder. The zone authority decides its own.

**Today in the code.** None.

**Verdict: new.**

**Mechanism.**

| id | Trigger | Kind | What | Document | By | Stage | Basis |
|---|---|---|---|---|---|---|---|
| `fz-licence` | `{ zone: "any" }` | registration | The company holds the zone's licence | Free-zone licence (company paper, RUL-043) | zone company | before-import | service per zone |
| `fz-gate-pass` | zone legs | document | The zone's gate pass per vehicle | Gate pass (RUL-041) | zone company or declarant | before-release | research: AED 20 per vehicle (RAK manual, `free-zones.md`); Dubai Trade issues JAFZA's (`free-zones.md`) |
| `fz-in-transit` | `{ admin: ["dxb"], zone: ["jafza", "dld", "dafz"], direction: "in" }` | document | Entry declared as "In Transit FZ" | Bill of entry (regime) | declarant | before-release | Dubai CN 18/2026 |
| `fz-out-transit` | as above, `direction: "out"` | document | Exit declared as "Out Transit FZ", with proof of exit (RUL-027) | Bill of entry (regime) | declarant | before-release | Dubai CN 18/2026 |
| `fz-inventory` | `{ zone: ["jafza"] }` | document | The zone company keeps an auditable inventory based on its free-zone and internal-transfer bills of entry | — (shown) | zone company | after-declaration | secondary (Thomson Reuters, `free-zones.md`) |
| `fz-cross-emirate` | free zone to free zone across emirates | document | A transit declaration with a 5% deposit, closed when the receiving office endorses arrival | Transit declaration | declarant | before-release | RAK manual (`free-zones.md`) |
| `fz-sharjah-code` | Dubai free-zone goods moving through Sharjah | registration | A Sharjah importer code and a guarantee | Importer code (Sharjah) | importer | before-import | research (`brokers.md`) |

*Zone permits for regulated goods* (dangerous goods, food in a zone): per zone, `toConfirm` with each authority. Fujairah's dangerous goods need authority approval (`ports.md`).

**Screens and controls.** Checklist items on the zone's legs.

**Edge cases.** A zone in two jurisdictions (KEZAD: a free zone and a domestic economic zone). The zone record (RUL-048) splits them, and the requirements read which one a leg is in.

**Basis.** Dubai CN 18/2026 (confirmed text, Emarat Alyoum, `free-zones.md`). The RAK free-zone customs manual. Each zone's own rules, `toConfirm`.

**Size.** M.

**Dependencies.** RUL-026, RUL-041, RUL-043, RUL-048. FIL (zone regimes).

**Phase.** Core.

**Acceptance.** Every free-zone leg of every walk carries `fz-licence` and `fz-gate-pass`, plus each zone-specific requirement whose trigger holds.

---

## Part F. Prohibitions, restrictions and sanctions

### RUL-035 Federal prohibitions, and the UN measures kept

**Purpose.** Hold the goods the UAE bars outright, and the UN Security Council's measures every member state applies, as data with their codes and instruments. Bar a file on them only where the codes come from a list or a text, and flag where Sila maps a category itself.

**Who.** Every party (the goods card and the file's hold). Customs decides (GOV desk).

**Today in the code.**

- Prohibitions are requirements of kind `prohibition`, with `full: true` for full bans (`requirements.ts:58`).
- The UN's measures on Somali charcoal, North Korea, Iran arms, and Iraqi and Syrian cultural property (`requirements.ts:150-174`) read code lists in `regulation/lists.ts`, including the arms list held by a guard.
- The tariff's own prohibition marks (`requirements.ts:144`).

**Verdict: generalise.** The UN measures carry over. The federal list is UAE content.

**Mechanism.**

*The federal prohibited goods.* As Abu Dhabi Customs' list gives them (read 24 Dec 2026), each a `Measure` of kind `prohibition`, `scope: federal`, `procedures: all`:

| Goods | Codes | Full ban |
|---|---|---|
| Narcotics of all types, including cannabis, opium, heroin, cocaine and qat | `practice` mapping | where list-coded; else flag |
| Counterfeit currency | — (not a tariff matter: shown on the library's currency entries) | flag |
| Publications and artworks that contradict Islamic teachings or public morals, or incite corruption or sedition | — (`onList`: customs and the Media Council judge) | never: shown |
| Three-layer nylon fishing nets | `practice` | flag |
| Gambling tools and machines | `practice` | flag |
| Ozone-depleting substances | `list` once the federal schedule is read; `toConfirm` | where list-coded |
| Radioactive-contaminated materials | — (`onList`) | shown |
| Asbestos sheets and pipes | `practice` | flag |
| Red-light laser pens | `practice` | flag |
| Hazardous waste | `list` once read; `toConfirm` | where list-coded |
| Naswar and betel leaves | `practice` | flag |
| Used or refurbished tyres | `practice` | flag |

The list's line "goods from boycotted countries" is handled by RUL-037.

*UN measures kept.* These carry over unchanged in trigger and citation:

- `unsc-somali-charcoal`;
- `unsc-dprk`;
- `unsc-iran-arms`;
- `unsc-iraq-heritage`;
- `unsc-syria-heritage`.

The UAE's instrument implementing UN measures is `toConfirm` with EOCN, and is added to each citation once in the corpus. Each gains `procedures: all`, so re-exports and transits are held as imports are.

*Rules.*

- A full ban met holds the file: it is not opened on it, and the declarant's approval waits while it is met. That is the existing behaviour (`Requirement.full`).
- A flag shows "Customs may refuse these goods: {measure}" (`measure.flag`) and blocks nothing.

**Screens and controls.** On the goods card, a line under a measure shows the measure's name and instrument. A full ban reads "Not admitted" (لا تُقبل) in red, with the instrument. The file's header shows the hold once (existing).

**Edge cases.** A category flag on a line that is plainly outside it: the party reads the flag, and the declarant proceeds. Sila's staff narrow the mapping (RUL-003).

**Basis.**

- GCC Common Customs Law Art. 24 (`legal.md`).
- Abu Dhabi Customs, Restricted and Banned Commodities (read 24 Dec 2026).
- Dubai Customs, Prohibited and Restricted Goods guide.
- The UN Security Council resolutions as cited today.

**Size.** M.

**Dependencies.** RUL-008, RUL-026, RUL-053.

**Phase.** Core.

**Acceptance.**

- No measure of basis `practice` holds a file.
- Every full ban has codes from a list or text.
- The UN measures fire on every regime.

### RUL-036 Country measures: the UAE's trade suspension with Iran

**Purpose.** Hold the UAE's suspension of all trade and financial transactions with Iran as a full ban: on goods of Iranian origin, goods shipped from Iran, dealings with parties there, and goods leaving for Iran. It stays in force until lifted.

**Who.**

- Every party: a file is not opened on it.
- The screening engine (GOV) reads the party side.
- Banks (GOV) read it for the bank set.

**Today in the code.** The trigger cases `country`, `shippedFrom` and `party` exist (`trigger.ts:10`). Today's full ban on a country (`requirements.ts:176`) is the pattern. It is reversed for its own country (RUL-037), and reused here with the UAE's instrument.

**Verdict: new.** Content on the existing mechanism, plus the `destination` case (RUL-004).

**Mechanism.**

*Data.* A `Measure`:

| Field | Value |
|---|---|
| `id` | `ae-iran-suspension` |
| `kind` | `"suspension"` |
| `when` | `{ any: [{ country: ["IR"] }, { shippedFrom: ["IR"] }, { party: ["IR"] }, { destination: ["IR"] }] }` |
| `procedures` | all |
| `full` | true |
| `from` | `2026-08-19` |
| `to` | none (until lifted) |
| `instrument` | the UAE's announcement of 18–19 August 2026 suspending all trade and financial transactions with Iran "until further notice". The instrument's form and number are `toConfirm` with MOFA |

*Rules.*

- A file meeting it is held as a full ban.
- A re-export file whose destination is Iran is held at opening.
- A party registered in Iran is held by the same measure, through the `party` case.
- Transhipment through a third country is caught only where a document shows Iran as origin, place of loading or destination. Sila decides nothing beyond the documents' own fields.
- Lifting is a pack change (`liftBan` via RUL-003) with the lifting instrument.

*Goods already in transit on the day.* No public guidance was found (`free-zones.md`). Such files are held, with the measure's note "Customs decides on goods shipped before {date}" (`measure.inTransitBefore`, typed `{ date }`).

**Screens and controls.** As RUL-035: "Not admitted" with the instrument and the day it took effect.

**Edge cases.** The UN's Iran arms measure (RUL-035) stays its own entry, so lifting the UAE suspension never lifts the UN measure.

**Basis.** The UAE's suspension of 18–19 August 2026 (Gulf News, MOFA, Al Jazeera, as in `pains.md` and `free-zones.md`). The instrument is `toConfirm`.

**Size.** S.

**Dependencies.** RUL-004, RUL-035, RUL-039. GOV (screening and banks read it).

**Phase.** Core.

**Acceptance.** Every walk with Iran as origin, place of loading, party country or destination is held from opening, on every regime. Every other walk is not.

### RUL-037 Rules reversed: no ban on Israel; the free-zone rule

**Purpose.** Remove two inherited rules that are wrong in the UAE: the ban on goods from Israel and on dealings with parties there, and the rule treating free-zone goods as foreign on the way to the mainland. A guard keeps them out.

**Who.** All parties. The screening engine (GOV) must not flag a party for being in Israel.

**Today in the code.**

- `boycott` (`requirements.ts:176`) bans goods made in Israel, goods shipped from there, and goods bought from anyone resident there, as a full ban.
- `free-zone` (`requirements.ts:179`) treats goods out of a free zone as foreign.
- Both are named in the scope as rules to reverse (`docs/uae/SCOPE.md` §6).

**Verdict: retire** in the UAE pack. They stay in the other deployment's pack.

**Mechanism.**

1. Both requirements are left out of the UAE pack's `requirements`.
2. Their checklist rules, check paths and catalogue messages are not in the UAE overlay (`profiles/ae/msg-catalogue.ts`, ARC-003). The check-law entries are dropped.
3. Abu Dhabi Customs' prohibited list still carries the line "goods from boycotted countries". Sila holds no country measure from that line. Which countries, if any, it now covers is `toConfirm` with ICP. Any it names enters as a measure with its instrument through RUL-003.
4. A guard (`server/test/pack-reversals.test.ts`) fails the UAE pack if:
   - any requirement, measure, mark, list or screening rule names `IL` in a `country`, `shippedFrom`, `party` or `destination` case;
   - any requirement treats a UAE free zone's goods as imported from abroad on the move to the mainland.

**Screens and controls.** None.

**Edge cases.** A supplier or eBL platform registered in Israel is screened like any other: against the lists, never against its country.

**Basis.**

- Federal Decree-Law 4/2021, which repealed the boycott law (`competition.md`).
- The UAE–Israel CEPA, in force 1 April 2023 (RUL-022).
- The scope's ruling (`SCOPE.md` §6).
- The free-zone rule: RUL-025.

**Size.** S.

**Dependencies.** RUL-001, RUL-025, RUL-058.

**Phase.** Core.

**Acceptance.** The guard passes. A walk with Israeli origin and an Israeli supplier opens, claims the CEPA, and proceeds like any other partner's.

### RUL-038 Measures from circulars

**Purpose.** Record a body's measure from its circular, such as a ban or mandatory testing on goods from named countries, with the body's reference, scoped to the emirate or zone it covers. Lift it when the body lifts it.

**Who.** Sila's staff record. Every party with an open file under the measure sees it. The body decides.

**Today in the code.**

- `publishBan` and `liftBan` (`server/src/core/registry.ts:572`, `:580`; `actions.ts:7952`, `:8013`) record a measure with goods, countries, regions, exceptions and conditions. They load every unreleased file.
- `regulation/circular.ts` reads a circular into a measure by fixed rules.
- `regulation/scope.ts` works out what a partial lift leaves.
- Measures show on files through `measuresOn` (`engine.ts:1630`).

**Verdict: generalise.** It adds scope, regimes and the propose-approve flow.

**Mechanism.**

- `Measure` gains `scope: { admins?: AdminId[]; zones?: ZoneId[] }` and `procedures` (FIL-002).
- A MOCCAE ban is federal. A municipality's measure holds in its emirate only. A zone authority's holds in its zone.
- `publishBan` and `liftBan` become `proposePackChange({ kind: "measure" })` with the same payload. Approval loads the files as today.
- The circular reader learns the UAE bodies' circular forms: their numbering ("Circular No. 3 of 2026", "Customs Notice No. 18/2026"), issuers by source, and Arabic and English dates. These are fixed rules, each tested on the circulars the watcher found (RUL-054).

**Screens and controls.** Rules workspace tab "Measures" (الإجراءات الاحترازية):

| Control | Label (EN / AR) |
|---|---|
| Filter | Body, administration, in force / lifted (سارٍ / مرفوع), action (ban / test; حظر / فحص) |
| Row | body, reference, issued, goods, countries, regions, scope, files affected |
| Button | Record a measure (تسجيل إجراء), opening the existing form plus scope fields |
| Button | Record its lifting (تسجيل الرفع) |

**Edge cases.**

- A measure with regions inside a country (a bird-flu ban on named provinces): kept, as today, with the regions shown. Customs decides on the goods' provenance.
- A partial lift: `scope.ts` as today.

**Basis.** Each measure's circular. GCC Common Customs Law Art. 24.

**Size.** M.

**Dependencies.** RUL-003, RUL-053, RUL-054, RUL-055.

**Phase.** Core.

**Acceptance.** Every measure in force shows on every unreleased file whose goods, origin, scope and regime it covers, and on no other. A guard evaluates every walk.

### RUL-039 Sanctions lists in the pack

**Purpose.** Name the sanctions and restricted-party lists that apply in the UAE, which are binding and which are informational, so the screening engine (GOV) screens against the UAE's set.

**Who.** GOV's screening engine and Sila's reviewers. Parties see the outcome on verification.

**Today in the code.** `LISTS` (`server/src/screening/lists.ts:24`) holds five lists: the UN Security Council's consolidated list, the EU's, OFAC's SDN list, the UK's and the US Consolidated Screening List. There is no national list (`code-core.md`, item 14).

**Verdict: configure.**

**Mechanism.**

*Data.* `ScreeningList`:

```
{ id, name: Bi, publisher: BodyId, url, format, parser,
  binding: boolean, covers: ("person" | "entity" | "vessel" | "aircraft")[],
  basis, source }
```

| List | Binding in the UAE | Notes |
|---|---|---|
| UN Security Council consolidated list | yes | kept |
| UAE Local Terrorist List (EOCN) | yes | new. Its publication format and URL are `toConfirm` with EOCN. Parser per format |
| EU, OFAC SDN, UK, US CSL | informational (banks' and counterparties' diligence) | kept, flagged as information, never a hold |

*Rules.*

- A match on a binding list is a hold for Sila's reviewer, as today.
- A match on an informational list is a finding the reviewer weighs.
- The engine and the review flow are GOV's.

**Screens and controls.** GOV's verification screens. This item supplies each list's name and its binding mark.

**Edge cases.** A list that cannot be fetched keeps its last good copy with its date, and a status check reads it stale (existing).

**Basis.** UAE implementation of UN measures and the local list (instrument `toConfirm` with EOCN). The scope's "add the UAE (EOCN) list" (`SCOPE.md` §6).

**Size.** S. The parser for EOCN's format is S–M once the format is known.

**Dependencies.** GOV (screening).

**Phase.** Core.

**Acceptance.** The UAE pack screens against the two binding lists, every day, and reports each list's date.

---

## Part G. MOFA attestation

### RUL-040 MOFA commercial invoice attestation

**Purpose.** Know when a commercial invoice must be attested by the Ministry of Foreign Affairs. Carry the obligation on the file within its period, and record the attestation's reference. MOFA attests in its own system (eDAS); Sila records and reminds.

**Who.**

- The importer, or the declarant on its behalf (trade and broker workspaces): attest in eDAS and record the reference.
- Customs (GOV desk): read.

**Today in the code.** None.

**Verdict: new.** The obligation runs on FIL's after-filing framework. This item is its rules.

**Mechanism.**

*Data.* The requirement `ae-mofa`:

| Field | Value |
|---|---|
| Trigger | per invoice: `{ all: [{ procedure: ["home_use"] }, { valueOver: { aed: 10000, of: "invoice" } }] }`. Home use out of a free zone (flow `zone`) is `toConfirm` with MOFA |
| Kind | document |
| What | "The commercial invoice attested by the Ministry of Foreign Affairs: AED 150 per invoice of AED 10,000 or more" |
| Document | `MOFA` (RUL-041: "MOFA attestation of the commercial invoice", تصديق الفاتورة التجارية من وزارة الخارجية) |
| By | importer |
| Stage | `after-declaration` |
| Period | `mofa-attest`: 14 days from the declaration (RUL-051). Calendar or working days is `toConfirm` with MOFA |
| Fee | `mofa-150` (RUL-020): AED 150 per invoice |
| Late | `mofa-late`: AED 500 after 14 days (secondary, not re-confirmed on MOFA's site, `pains.md`). `toConfirm` with MOFA |
| Exemptions | free-zone discharge and goods of GCC origin (`brokers.md`). Both `toConfirm` with MOFA. Held as `not` cases on the trigger, marked `toConfirm`: the item still shows, as "May not be needed: {reason}" |

*Recording.* The obligation is FIL-026's (kind `mofa_attestation`, one per invoice, on FIL-006's engine). It is recorded by FIL-006's `recordObligation(file, ob, { ref, on, doc?, note? })` with the eDAS reference required and the fee paid as an optional note, and corrected by `correctObligationRecord`; the rule is FIL's `canRecordObligation` (the importer or the file's declarant; the person active; the file not cancelled). This item adds no command of its own.

*Rules.*

- The invoice's value in AED is at the Central Bank's rate on the declaration day (RUL-012). Which rate MOFA or customs uses for the threshold is `toConfirm`.
- An invoice in parts (existing `inParts`) counts per invoice issued, not per part.
- The attestation reference may be recorded before the declaration. Dubai Customs Notice 11/2022 lets the declarant enter it before the declaration or pay within 14 days after (secondary, PwC 2022). Recorded before: the declaration sheet shows it (DEC's box map).

*Timers.* FIL's framework starts the period on the declaration's day, recorded by DEC, and reminds at FIL-029's thresholds for a day period (3 days before, 1 day before, on the last day, then daily while overdue). The reminders go to the importer and the declarant.

*Notifications.*

- `notice.mofa.due` ("Attest invoice {doc} at MOFA by {date}").
- `notice.mofa.overdue`.
- `notice.mofa.recorded` to the other party.

*Audit and ledger.* The record is a file event in the hash-chained history.

*Outside systems.* None at launch. The eDAS link is a plain link to MOFA's service page. An integration that reads the attestation from eDAS is a connector (ARC), once MOFA agrees.

**Screens and controls.** On the checklist, under the invoice:

| Control | Label (EN / AR) | States |
|---|---|---|
| Item | MOFA attestation (تصديق الفواتير التجارية) | not needed: under threshold (shown once, collapsed); due by {date}; recorded (who, when, reference); overdue (badge) |
| Button | Record attestation (تسجيل التصديق) | FIL-026's control; disabled with the reason when `canRecordObligation` fails |
| Field | eDAS reference (رقم مرجع التصديق) | required |
| Field | Day attested (تاريخ التصديق) | required; not after today |
| Field | Fee paid, AED (الرسوم المدفوعة بالدرهم) | optional |
| Link | Open MOFA's attestation service (خدمة تصديق الفواتير التجارية) | external link |

**Edge cases.**

- An invoice replaced after attestation (a corrected version): the record stays on the version attested, and the new version's item opens again, with "The invoice changed after it was attested" (`mofa.changedAfter`).
- A declaration cancelled: the item closes with the cancellation.

**Basis.**

- MOFA's "Commercial Invoice Attestation via eDAS 2.0" page: AED 150 per invoice or certificate of origin; the service attests invoices and certificates of origin issued in the UAE or abroad (mofa.gov.ae, read 24 Dec 2026).
- Dubai Customs Notice 11/2022: from 1 February 2023, invoices of imported goods valued at AED 10,000 or more; attestation reference before the declaration, or payment within 14 days after (secondary, PwC 2022).
- The fine and exemptions: `toConfirm` (`pains.md`, `brokers.md`).
- The scope's §4.

**Size.** M: the requirement and its values, words, the item's states, walks for due, recorded, overdue, corrected and not needed, and live suites (the recording is FIL-026's).

**Dependencies.** RUL-012, RUL-020, RUL-026, RUL-041, RUL-051. FIL (after-filing framework and timers), DEC (declaration day, sheet box).

**Phase.** Core.

**Acceptance.**

- On every walk with a home-use declaration, every invoice of AED 10,000 or more has exactly one MOFA item, due 14 days after the declaration day. Every invoice under it has none.
- No item closes without a reference or the file's cancellation.

---

## Part H. Documents

### RUL-041 Document library in UAE names and issuers

**Purpose.** Give every document a UAE file can meet its one name, as UAE practice names it in English and Arabic, with its issuer, family and handling. Each name is used everywhere the document appears.

**Who.** Every party, every screen, every message that names a document (`{ docType }` values).

**Today in the code.**

- `LIBRARY` (`library.ts:39`): 107 types, each with family, handling, name, short name, description and the field `kuwait?` (where it shows up).
- Some names carry another country's issuers: "Food release (PAFN)", "Import permit (PAAF)", "Gate pass (KPA)", "Type approval (CITRA)", "Chamber membership (KCCI)" (`library.ts:160-321`).
- The type code `BOE` is the bill of *exchange* (`library.ts:221`).
- The code-screens review notes "سند الشحن" is written into about 169 entries while UAE practice says "بوليصة الشحن" (`docs/uae/research/code-screens.md`).

**Verdict: generalise.** It adds a library overlay per pack: rename, add and retire entries, plus `issuer` and `where`.

**Mechanism.**

*Data.*

- `LibraryEntry` gains:
  - `issuer: BodyId | role | "party"`;
  - `where: Bi`, replacing `kuwait`;
  - `perAdmin?: boolean`, true where each administration issues its own: importer code, broker card.
- `LibraryOverlay = { rename: Record<DocType, { name; short; desc }>; add: LibraryEntry[]; retire: DocType[] }`.
- The bill of entry is not the type `BOE`. It is `DECL`, renamed. New types get codes that clash with no existing type.

The UAE library's entries for this section, new or renamed:

| Type | Name (EN) | Name (AR) | Issuer | Family | Handling |
|---|---|---|---|---|---|
| `DECL` | Bill of entry | بيان جمركي | the administration's system | customs | signed (record of the body's) |
| `TRANSITDECL` | Transit declaration | بيان عبور | the administration | customs | signed |
| `REEXPORTDECL` | Re-export declaration | بيان إعادة تصدير | the administration | customs | signed |
| `STATDECL` | Statistical declaration | بيان إحصائي | the administration | customs | signed |
| `ENTRYDECL` | Customs declaration at the first point of entry (kept) | البيان الجمركي في منفذ الدخول الأول | the administration of the entry leg | customs | signed |
| `EXITCERT` | Exit/entry certificate | شهادة خروج / دخول | the exit or entry office | customs | checked |
| `DISCHARGE` | Discharge certificate from the destination country | شهادة تفريغ من بلد المقصد | the destination's customs | customs | checked |
| `DEPOSIT` | Customs deposit receipt | إيصال التأمين الجمركي | the administration | customs | signed |
| `REFUND` | Deposit refund | استرداد التأمين | the administration | customs | signed |
| `VSG` | Virtual Stock Guarantee undertaking | تعهد ضمان المخزون الافتراضي | the declarant, accepted by Dubai Customs | customs | signed |
| `DOCGUAR` | Documentary guarantee | ضمان مستندي | the broker | customs | signed |
| `UNDERTAKING` | Undertaking to produce the original invoice | تعهد بتقديم الفاتورة الأصلية | the importer | customs | signed |
| `GATE` | Gate pass (renamed; issuer per post or zone) | تصريح بوابة | the customs office, port operator or zone authority | customs | signed |
| `DO` | Delivery order (kept; issuer per CAR) | إذن تسليم | the carrier or its agent | transport | checked |
| `TL` | Trade licence | رخصة تجارية | the emirate's economic department, or the free-zone authority | company | checked |
| `ICODE` | Importer code (per administration) | الرمز الجمركي للمستورد | the administration | company | checked |
| `CBL` | Customs broker licence (renamed; per administration) | رخصة مخلص جمركي | the administration | company | checked |
| `BCARD` | Customs broker card (per person, per administration) | بطاقة مخلص جمركي | the administration | company | checked |
| `TRN` | Tax registration certificate | شهادة التسجيل الضريبي | Federal Tax Authority | company | checked |
| `AEOCERT` | Authorised economic operator certificate | شهادة المشغل الاقتصادي المعتمد | the issuing customs | company | checked |
| `COO` | Certificate of origin (kept; forms per RUL-022: foreign chamber or authority, GCC national product, Arab, each CEPA, UAE re-export) | شهادة منشأ | per form: the exporting country's body, or a UAE chamber for re-exports (Dubai Chambers, Abu Dhabi Chamber, Sharjah Chamber, Ajman Chamber, RAK Chamber, Fujairah Chamber, UAQ Chamber) | origin | checked |
| `MOFA` | MOFA attestation of the commercial invoice | تصديق الفاتورة التجارية من وزارة الخارجية | Ministry of Foreign Affairs | customs | checked |
| `COC` | ECAS certificate of conformity (renamed) | شهادة المطابقة | MoIAT | certificates | signed |
| `EQM` | Emirates Quality Mark certificate | شهادة علامة الجودة الإماراتية | MoIAT | certificates | signed |
| `HALAL` | Halal certificate (kept; national mark form added) | شهادة حلال | the certifier MoIAT recognises | certificates | signed |
| `HEALTH`, `PHYTO`, `VET` | kept | شهادة صحية / شهادة صحة نباتية / شهادة بيطرية | the exporting country's authority | certificates | signed |
| `FOOD` | Food release (renamed; issuer the leg's food authority) | الإفراج عن الأغذية | `@foodAuthority` | certificates | signed |
| `FOODNOC` | Food transfer no-objection certificate | شهادة عدم ممانعة لنقل الأغذية | `@foodAuthority` (via ZAD where used) | certificates | signed |
| `FOODREG` | Food product registration | تسجيل منتج غذائي | ZAD or the emirate's system | certificates | signed |
| `MOCCAEP` | MOCCAE import permit | تصريح استيراد من وزارة التغير المناخي والبيئة | MOCCAE | certificates | signed |
| `MOCCAER` | MOCCAE release | إفراج وزارة التغير المناخي والبيئة | MOCCAE | certificates | signed |
| `EDEP` | EDE import permit | تصريح استيراد من مؤسسة الإمارات للدواء | EDE | certificates | signed |
| `MOHAPA` | MOHAP approval | موافقة وزارة الصحة ووقاية المجتمع | MOHAP | certificates | signed |
| `TYPE` | Type approval (TDRA) (renamed) | اعتماد الطراز | TDRA | certificates | signed |
| `EOCNP` | EOCN permit | تصريح المكتب التنفيذي للرقابة وحظر الانتشار | EOCN | certificates | signed |
| `FANRP` | FANR permit | تصريح الهيئة الاتحادية للرقابة النووية | FANR | certificates | signed |
| `MOIP` | MOI permit | تصريح وزارة الداخلية | MOI | certificates | signed |
| `MEDIAA` | UAE Media Council approval | موافقة مجلس الإمارات للإعلام | UAE Media Council | certificates | signed |
| `KPC` | Kimberley Process certificate | شهادة عملية كيمبرلي | the exporting country's KP authority; UAE KP office at DMCC | certificates | signed |
| `MONTAJI` | Cosmetics product registration (Montaji) | تسجيل منتجات التجميل (منتجي) | Dubai Municipality | certificates | signed |
| `FZL` | Free-zone licence | رخصة المنطقة الحرة | the zone authority | company | checked |

*Retired from the UAE library* (other deployments keep them):

- `IL` (import licence);
- `KCCI` (another country's chamber membership);
- `KPALIC` (another country's ship-agent registration; CAR defines the UAE's);
- `KTIR` (another country's inspection report);
- `PAAF`, `MOH`, `RELREQ`, `CHEM`;
- `CR` (replaced by `TL`);
- `PRE` (land pre-clearance reference: CAR or FIL replaces it with the UAE's land pre-arrival declaration, `toConfirm`).

*Arabic for carriage documents.* "بوليصة الشحن" for the bill of lading is the UAE practice term. The catalogue term is set per deployment by UXD's override mechanism. The core's own Arabic in other deployments is untouched.

*Rules.* `docOn(type)` reads the overlay. A document's issuer is named on its row by `{ org }` where it is a party on Sila, else by `{ text }` from the bodies registry.

**Screens and controls.** The library pages (`trade/library`, `broker/library`, `customs/library`) list the UAE library by family, each entry with its name, issuer, what it is and where it shows up. A filter by family; search by name.

**Edge cases.**

- A per-administration document (importer code) on a file with two administrations: one item per administration the file declares in.
- A document known by two names in practice: the library holds one. The other is an alias for search and for reading (RUL-045), never shown as a name.

**Basis.** Each document's issuer's own name for it, as cited in RUL-018 to RUL-040. The Arabic terms are as the authorities' pages give them, settled in UXD's glossary.

**Size.** L: the overlay mechanism, about 45 entries, the Arabic term overrides, the one-name guard (`ui-words.test.ts`) per pack.

**Dependencies.** RUL-001. UXD (glossary, override catalogue). CAR (carriage document names).

**Phase.** Core.

**Acceptance.**

- Every document type a UAE requirement, check or regime names is in the UAE library with one name and an issuer.
- No two types share a name.
- No word module writes a document's name. The guard exists; it runs per pack.

### RUL-042 What each UAE document must state

**Purpose.** For each UAE document, list the fields it must state, which its form requires and its reader reads. This lets signing refuse what the law requires and is missing, with the reason and the article.

**Who.** The sender of each document (form), the reader (server), the checks.

**Today in the code.** `doc-fields.ts` is one table per type. Each row has the field, widget, label, when it shows, when signing needs it, what its sender is told, and how the reader reads it. Signing marks and refuses by these rows (`entry-rules.ts`), and the reader reads exactly them (`server/src/reader/fields.ts`).

**Verdict: generalise.** It adds UAE rows. Rows can be scoped by pack.

**Mechanism.** Rows for the UAE types. "Required" means signing refuses without the field, citing the rule. Fields marked `toConfirm` are optional until confirmed.

| Type | Fields (required unless marked) | Rule |
|---|---|---|
| `TL` | licence number; issuer (choice from the issuers of RUL-043); legal name; expiry; activities (optional, text) | the issuer's licence |
| `ICODE` | administration; code (format per administration, `toConfirm`); holder's legal name; expiry where the administration sets one (Sharjah: valid 1 year, `brokers.md`) | each administration |
| `CBL`, `BCARD` | administration; number; holder (company, or person for a card); expiry | each administration |
| `TRN` | TRN (15 digits); legal name; effective date | FTA. The 15-digit length is the check; any check digit is `toConfirm` with the FTA |
| `DECL` and the regime declarations | administration; number; date; regime; declarant's code; importer's code; customs value; levies assessed (optional, as customs printed them) | recorded from the administration's system (DEC) |
| `EXITCERT` | number; issuing office; the declaration it closes (number); date of exit; signed and stamped (check, Dubai CN 18/2026) | CN 18/2026; RAK manual |
| `DISCHARGE` | destination country; issuing office; date; the consignment's reference | RAK manual |
| `COO` (per form) | issuer (from the form's issuer list); number; date; exporter; consignee; lines (code at the digits printed, description, quantity); origin per line; form-specific fields from the agreement (producer, criteria), `toConfirm` per agreement | Art. 25; each agreement |
| `COO` (UAE re-export form) | chamber; number; date; original origin per line; QR code reference where the chamber prints one | Cabinet Resolution 43/2022; Dubai Chambers Resolution 7/2024 |
| `MOFA` | eDAS reference; invoice number; invoice date; amount; day attested | RUL-040 |
| `COC` (ECAS) | certificate number; holder; product; model(s); scheme or standard; valid until | MoIAT, `toConfirm` per scheme |
| `HEALTH`, `PHYTO`, `VET` | issuing authority; number; date; consignment description; quantity; destination country (checked against the UAE, RUL-028) | `toConfirm` per law |
| `MOCCAEP`, `EDEP`, `EOCNP`, `FANRP`, `MOIP` | number; holder; goods covered; quantity where stated; valid until | each body |
| `FOODNOC` | number; from emirate; to emirate; goods; date | `emirates.md` |
| `UNDERTAKING` | invoice number; the importer's commitment; due date (90 days) | Art. 27 |
| `DEPOSIT`, `REFUND` | administration; declaration number; amount AED; form; date | RUL-021 |

The existing rows for invoices, packing lists, transport documents and certificates are kept. Food lines keep batch and expiry where a food requirement fires (RUL-029). Drink lines gain the optional sugar content (RUL-019).

**Screens and controls.** The document form (`components/sila/entry.tsx`) draws the rows as today. A required field is starred, and red with the reason and its citation while empty. `toConfirm` fields are not starred.

**Edge cases.** A field required by one administration only (Sharjah's code expiry): the row's `when` reads the administration.

**Basis.** As cited per row.

**Size.** M.

**Dependencies.** RUL-041. DEC (declaration records). CAR (carriage rows).

**Phase.** Core.

**Acceptance.**

- Every UAE type has rows.
- Every required row cites a rule.
- The form, signing and the reader read the same rows. The existing single-table guard holds, per pack.

### RUL-043 UAE company papers: trade licence, importer code, broker card, TRN certificate

**Purpose.** The papers a UAE company gives once, on its account, by role. Checks and the sheet read them from the account, and each carries its per-administration detail.

**Who.**

- Importer, broker, forwarder and free-zone company (trade and broker workspaces: Papers).
- Sila's reviewers (verification, GOV).

**Today in the code.**

- `PAPER_TYPES` (`catalog.ts:164`) and `partyPapers(role, country)` (`parties.ts:81`). An importer gives its commercial registration, import licence, signatures and chamber membership. A broker gives its registration, broker licence, signatures and membership.
- `Org.ids` holds one `customsCode` and one `brokerLicence` (`types.ts:42-44`).
- `setCustomsCode` takes one code (`server/src/core/registry.ts:398`; `canSetCustomsCode`, `policy.ts:374`).

**Verdict: generalise.** It adds per-administration papers and the TRN link. The identities held per administration and their use in filing are DEC's. This item is the papers and their rules.

**Mechanism.**

*Papers by role, UAE pack:*

| Role | Papers |
|---|---|
| Importer (mainland) | `TL`; `ICODE` per administration it declares in; `TRN` where registered; `AUTH` (who signs); `AEOCERT` optional |
| Importer (free zone) | `FZL` (as its trade licence); `ICODE` per administration where it declares to the mainland; `TRN` where registered |
| Broker | `TL`; `CBL` per administration; `BCARD` per person per administration where the emirate issues cards per person (scope §5); `TRN` |
| Forwarder or NVOCC | `TL`; the carrier papers CAR defines |
| Foreign supplier | unchanged (`EXTRACT`, `AUTH`) |

*Fields on the account:*

```
ids.tradeLicence: { authority, number, expires? }[]   // with the TL or FZL paper (ARC-011, GOV-044)
ids.trn?: string                                      // with the TRN paper
```

The importer codes, clearing licences and representative cards are DEC's credentials (`credentials` table, kinds `importer_code`, `clearing_licence`, `representative_card`: DEC-020 to DEC-022), each backed by its paper here (`ICODE`, `CBL`, `BCARD`). Whether an importer code is linked to the TRN is DEC-022's `trnLinked` on that credential.

*Commands.*

| Command | Inputs | Policy | Effect |
|---|---|---|---|
| `addPaper` / `renewPaper` (existing) | type, file, fields | existing | kept; a per-administration paper carries `admin` |
| (`trnLinked`) | set with the code by DEC-022's `setCustomsCode(administration, code, validUntil?, trnLinked?)` | `canSetCustomsCode`, and the account holds a `TRN` paper | sets or clears `trnLinked` for the administration. Rechecks the importer's open files (RUL-018). History on each file, audit `audit.setCustomsCode` |

*Rules and checks.*

- `paper.validity`: a paper past its expiry flags on every file that reads it (existing pattern, `PERIODS.paperExpiryWarnDays`).
- `icode.present`: a leg in an administration without the importer's code there flags `ae-importer-code` (RUL-027).
- `icode.dubaiInactive`: Dubai suspends a business code after 6 months with no customs transaction (`brokers.md`). Sila cannot see the importer's transactions outside Sila, so this is shown as information, not a check.
- `trn.format` (RUL-044).

**Screens and controls.** Trade workspace, Papers (أوراق الشركة):

| Control | Label (EN / AR) | States |
|---|---|---|
| Card per paper | name from the library; issuer; number; expiry | to give; given; expiring (60 days); expired |
| Per administration list | Importer codes (الرموز الجمركية), one row per administration with code and expiry; "Add a code" (إضافة رمز) | |
| Field | TRN (رقم التسجيل الضريبي) | |
| Check per administration | "Our customs code here is linked to our TRN" (رمزنا الجمركي هنا مرتبط برقم التسجيل الضريبي) | unchecked; checked (who, when); disabled without both the TRN and that administration's code, with the reason |

**Edge cases.** A Dubai-licensed importer clearing in RAK still needs a RAK code (`brokers.md`). The code list shows which administrations its files use and lack a code for.

**Basis.**

- Each administration's code registration (`brokers.md`).
- Cabinet Resolution 62/2019 on the unified national number for customs users (`brokers.md`). Codes are still issued per emirate in practice.
- The FTA for the TRN.

**Size.** M.

**Dependencies.** RUL-041, RUL-042, RUL-018. DEC (identities per administration). GOV (verification).

**Phase.** Core.

**Acceptance.**

- Every role's papers in the UAE pack exist in the library.
- `trnLinked` is never set for an administration without a code and a TRN on the account. A guard holds this over every walk's accounts.

### RUL-044 Fixed-rule checks for UAE documents

**Purpose.** The checks Sila runs on a UAE file's documents, each a fixed rule on codes and confirmed fields, each citing its law. Some are reused, some generalised and some new.

**Who.**

- Every party sees the checks on the documents released to it. The importer sees all.
- Customs sees them on its desk (GOV).

**Today in the code.**

- About 39 checks keyed by `CHECK` (`engine.ts:1754`), run by `runChecks` (`engine.ts:1775`), each citing its rule in `check-law.ts`.
- The `place` check requires the transport document to bring the goods in at the file's port of entry (`check-law.ts:44`). It fails a Khor Fakkan discharge declared at Jebel Ali by design (`code-core.md`, risk 1).
- The `licence` check reads an import licence (`check-law.ts:30`).
- `vehicle-age` applies another country's rule (`check-law.ts:20`).
- The origin claim's `zone` proof fails a certificate whose producer is in a free zone (`engine.ts:2991`).

**Verdict: generalise.**

**Mechanism.**

| Check | Verdict | UAE rule |
|---|---|---|
| `weights`, `math`, `duplicate`, `terms`, `consignee`, `references`, `validity`, `certificate-cover`, `certificate-goods`, `shelf-life`, `halal-dates`, `export`, `delivery-order`, `landed`, `packing-codes`, `analysis-batches`, `inspection-report`, `issued`, `issuer`, `maker`, `producer`, `invoice-maker`, `proforma`, `credit`, `transfer`, `added`, `insurance-clauses`, `form`, `declared`, `conditions`, `measures` | reuse | as today, citing GCC law where they did, and each cite re-pointed to the UAE corpus |
| `hs` | generalise | each line's code is a 12-digit line of the active UAE tariff (RUL-006); an 8-digit code suggests its lines (RUL-007); a prohibited mark of basis list or text fails |
| `place` | generalise | the transport document's port of discharge is the post of the file's **entry leg**, and each later leg's post is reached under its declaration (FIL). A discharge at Khor Fakkan with clearance at Jebel Ali passes |
| `origin` | generalise | per agreement claimed (RUL-024). The `zone` proof is kept for goods from another GCC state's free zone (GCC Common Customs Law Arts. 85, 88), reading `foreignZone` |
| `licence` | replace | `tl.valid`: the importer's trade licence is in force on the arrival day; `icode.present` per administration (RUL-043) |
| `gmark`, `type-approval` | reuse | issuer TDRA for type approval |
| `entry` | generalise | live animals enter only at a post with veterinary quarantine. Each post's quarantine is `toConfirm` with MOCCAE (RUL-047) |
| `vehicle-age`, `model-year` | retire in the UAE pack | unless a UAE rule is found (`toConfirm` with MoIAT) |
| `permit-issuer` | generalise | a permit's issuer is the body its requirement names (RUL-028 to RUL-033) |
| new `trn.format` | new | a TRN is 15 digits |
| new `mofa.needed` | new | an invoice of AED 10,000 or more on a home-use leg carries a MOFA item (RUL-040); a recorded reference is not blank |
| new `exit.evidence` | new | the exit/entry certificate names the declaration it closes; its date of exit is within the period (RUL-051); "signed and stamped" is ticked where CN 18/2026 asks it |
| new `phyto.destination` | new | the phytosanitary certificate names the UAE as destination (RUL-028) |
| new `permit.validity` | new | a permit is in force on the arrival or release day (EDE's 60 days, RUL-031) |
| `balance` (FIL-024) | new | the re-exported quantity per line is no more than the quantity entered on the linked file: FIL-024's `balance` check on FIL-011's reconciliation, with RUL-025's origin rule; no second check here |
| new `measure.destination` | new | a re-export to a country under a full measure is held (RUL-036) |
| new `coo.reexport` | new | a UAE re-export certificate states the same origin per line as the inbound file |

*States.* As today: pass, warn, fail, pending. A check on a `toConfirm` rule can only warn.

*Words.* Each check's rule sentence is in `check-law.ts`, keyed by pack, with its citation. The finding's sentence is a catalogue message with typed values.

**Screens and controls.** The checks card (`components/sila/checks.tsx`), as today. Passing checks collapse to a count, and findings show first.

**Edge cases.** A check that reads a paper the importer has not given (no TRN): pending, saying what it waits for.

**Basis.** As per row. Each check's citation resolves in the corpus or is a `toConfirm`.

**Size.** L: about 12 new or generalised checks, their words and citations, the walks that exercise each state.

**Dependencies.** RUL-006, RUL-007, RUL-018, RUL-024, RUL-028, RUL-031, RUL-036, RUL-040, RUL-043, RUL-047, RUL-051. FIL (legs, link).

**Phase.** Core.

**Acceptance.**

- Every check in the UAE pack cites a rule.
- Every check reaches each of its states in at least one generated walk (the existing coverage guard, per pack).
- No check reads a value its sender has not confirmed.

### RUL-045 Reading rules for UAE layouts

**Purpose.** Read UAE documents by OCR and fixed rules, so their forms start filled from what the document prints, with every uncertain value left for the sender to confirm. The documents are bills of entry, delivery orders, exit/entry certificates, trade licences, TRN certificates, UAE chambers' certificates of origin, MOFA attestations, conformity certificates and permits.

**Who.** Senders of documents (by link or account). The reader on the server.

**Today in the code.**

- `server/src/reader/rules.ts` (2,139 lines, `RULES_VERSION = "r53"`, `:23`) reads text from PDFs or from OCR (Tesseract, Arabic and English) by labels, table headings, and values with their own checks (container check digits, AWB check digit, dates, currency codes, Incoterms).
- Each value says how sure it is. The sender confirms what is below the check bar (`READER_CHECK_BELOW`, 0.9).
- A document type is read onto forms only at 98% accuracy (`docs/uae/research/code-server.md`).
- Manual packs are built with `scripts/packs/kit.cjs`.

**Verdict: generalise.** It adds UAE layouts and labels, and the AED and TRN value checks.

**Mechanism.**

*Labels.* Each UAE type's fields get their English and Arabic labels as UAE issuers print them, in `reader/fields.ts`, from samples. Examples:

- "Trade Licence No." / "رقم الرخصة";
- "TRN" / "رقم التسجيل الضريبي";
- "Bill of Entry No." / "رقم البيان".

These are collected from real samples, never invented. Until a type has samples, it is not read and its sender types it.

*Value checks.*

- A TRN reads only as 15 digits.
- An AED amount reads to 2 decimals.
- Dates follow UAE print order (day first), and a date that could be read two ways is marked to confirm (existing).
- Arabic-Indic digits are read (existing).

*Layouts.* Bill of entry prints per administration's system (Mirsal 2, CustomsGX or ATLP, SILS, Al Saqr, Enjaz, AlFajr) are each a layout variant with its own title words. Their samples are `toConfirm`: obtained from brokers' own declarations, with consent. A chamber certificate with a QR code: the QR's content is read where it is a plain reference, and the verification itself is GOV's.

*Accuracy gate.* A UAE type is read onto forms only once it reaches 98% field accuracy on its pack set. Packs are built with `kit.cjs`, which refuses one without its README, its "00 What to select.pdf", documents numbered in sending order, and each planted defect beside its corrected copy. Below the gate, the type's form starts empty.

*Version.* Each change bumps `RULES_VERSION`. A reading keeps the version it was read under (existing).

**Screens and controls.** The sender's form (existing Autofill): values read are laid over the form, and those below the bar are marked "Check this" (تحقق من هذا). Nothing changes on the screen.

**Edge cases.**

- A scan without OCR available: unreadable, and the sender types it (existing).
- A layout the rules do not know: fields found by label only, every value marked to confirm.

**Basis.** The owner's ruling for the UAE: OCR and fixed rules now (`SCOPE.md` §8).

**Size.** L: about 15 UAE types, samples, packs, labels, the gate per type. The samples' collection is the main dependency.

**Dependencies.** RUL-041, RUL-042. ARC (OCR service).

**Phase.** Core.

**Acceptance.**

- Every UAE type is either read onto forms with 98% or better accuracy on its pack, or not read at all.
- No value below the bar reaches a form unconfirmed. The existing guard holds, per pack.

### RUL-046 The AI reading hook

**Purpose.** A slot where an AI reader can later propose values for a document. Every value it proposes is marked for the sender to confirm, and nothing it reads feeds a rule until confirmed.

**Who.** Senders of documents. Off until a server runs it (`SCOPE.md` §8).

**Today in the code.** The reader takes strategy interfaces: OCR, engine (`server/src/reader/engine.ts`, `ocr.ts`). No AI reader is in code. The privacy record still lists one (`code-server.md`, risk 5).

**Verdict: new.** An interface only.

**Mechanism.**

- `Reader` strategy `aiRead(doc, type) → Reading`.
- Every value carries `way: "ai"`, which `proven` (`reader/rules.ts:981`) never counts as sure, so every value is below the bar.
- A flag `READER_AI=off` (default), with a status check.
- The hook runs only where the fixed rules found nothing for a field. It never overrides a value the rules read with their own check.
- Checks and rules read only confirmed values (existing). The privacy record is corrected to say what runs (GOV).

**Screens and controls.** None until on. When on, values show as today's uncertain values.

**Edge cases.** Not applicable while off.

**Basis.** `SCOPE.md` §8: AI reading later, the sender confirms every value read.

**Size.** S.

**Dependencies.** RUL-045. ARC (the server to run it).

**Phase.** Later.

**Acceptance.** With the flag off, no code path calls `aiRead`. With it on, every AI-read value is below the check bar.

---

## Part I. Places

### RUL-047 Customs posts by administration and operator

**Purpose.** List every place goods enter, leave or clear in the UAE: sea ports, airports, land crossings, inland depots and free-zone gates. Each has its customs administration, its operator, its systems, and what the rules need of it.

**Who.** Every party, through the file's legs (FIL). Customs organisations see their own posts' files (ARC).

**Today in the code.** `POSTS` holds one country's seven posts with name, customs, mode, pilot, LOCODE and the neighbour a land border faces (`catalog.ts:318`). `postTakes` reads the neighbour (`catalog.ts:335`) and `postNamed` matches a document's words (`catalog.ts:344`).

**Verdict: new.** The data. `postTakes` and `postNamed` become FIL-003's `placeTakes` and `placeNamed`, reading this list.

**Mechanism.**

*Data.* `Post`:

```
{ id, name: Bi, admin: AdminId,
  kind: "sea" | "air" | "land" | "inland" | "zone",
  mode, locode?,
  operator?: { name, body? },
  systems?: string[],
  faces?: ISO,
  counters?: PostId[],
  quarantine?: boolean | toConfirm,
  zone?: ZoneId,
  basis, source }
```

`counters` covers one administration's customs counters where a bill of entry can be filed for goods held elsewhere: Sharjah Customs at KCT, SICD, Sajaa and SCT (`ports.md`).

*Seeded posts.* The research names these (`ports.md`, `air-land.md`, `emirates.md`, `free-zones.md`); LOCODEs from `web/public/data/locode/AE.json` where it lists them:

| Administration | Post | Kind | LOCODE | Operator, system |
|---|---|---|---|---|
| Dubai | Jebel Ali Port | sea | AEJEA | DP World; Dubai Trade |
| Dubai | Dubai International Airport | air | AEDXB | dnata |
| Dubai | Al Maktoum International Airport (DWC) | air | AEDWC | Dubai South |
| Dubai | Hatta | land, faces OM | AEHAT | Dubai Customs; bonded operators |
| Dubai | Jebel Ali Free Zone gates | zone | AEQWE | JAFZA; Dubai Trade |
| Dubai | Mina Rashid; Dubai Creek wharfage | sea | `toConfirm` | `toConfirm` |
| Abu Dhabi | Khalifa Port | sea | AEKHL | AD Ports; ATLP |
| Abu Dhabi | Zayed Port | sea | AEMZD | `toConfirm` |
| Abu Dhabi | Zayed International Airport | air | AEAUH | ATLP airfreight |
| Abu Dhabi | Al Ain International Airport | air | AEAAN | `toConfirm` |
| Abu Dhabi | Ghuwaifat | land, faces SA | AEGTT | Abu Dhabi Customs |
| Abu Dhabi | Khatm Al Shiklah; Mezyad | land, faces OM | none in the file | Abu Dhabi Customs |
| Abu Dhabi | ICAD | inland | `toConfirm` | Fujairah–ICAD rail clearance at ICAD (`ports.md`) |
| Sharjah | Port Khalid (Sharjah Container Terminal) | sea | AEMKH | Gulftainer; SILS |
| Sharjah | Khor Fakkan (KCT) | sea | AEKLF | Gulftainer; SILS; UCI |
| Sharjah | Hamriyah Port | sea | `toConfirm` | SPCFZA |
| Sharjah | Sharjah International Airport | air | AESHJ | Sharjah Aviation Services |
| Sharjah | Sajaa (inland container depot) | inland | AEASJ | Gulftainer |
| Sharjah | SICD; Al Dhaid | inland | `toConfirm` | Gulftainer |
| Sharjah | Khatmat Malaha; Al Madam | land, faces OM | none in the file | SPCFZA |
| Ajman | Ajman Port | sea | AEAJM | Hutchison Ports (HAJT); Enjaz |
| Umm Al Quwain | Ahmed bin Rashid Port | sea | AEQIW | Hutchison Ports |
| RAK | Saqr Port | sea | AEMSA | RAK Ports; Hutchison container terminal; Al Saqr |
| RAK | Al Jazeera Port | sea | AEJAZ | RAK Ports |
| RAK | RAK Port; Al Jeer Port | sea | `toConfirm` | RAK Ports |
| RAK | Ras Al Khaimah International Airport | air | AERKT | `toConfirm` |
| RAK | Saqr export centres (Notice 8/2026) | inland | `toConfirm` | RAK Customs |
| RAK | land crossing to Oman | land, faces OM | `toConfirm` | `toConfirm` |
| Fujairah | Port of Fujairah, incl. Fujairah Terminals | sea | AEFJR | FPA; AD Ports (Fujairah Terminals; ATLP); MarHub |
| Fujairah | Fujairah International Airport | air | AEFJR (air) | `toConfirm` |
| Fujairah | Dibba | sea or land | `toConfirm` | `toConfirm` |

`postsMissing` (`places.ts:28`) adds posts the LOCODE file lacks as places, and is generalised by pack (RUL-049).

*Rules.*

- `administrationOf(post)` (RUL-002).
- `placeTakes` (FIL-003) reads `faces`: goods by road from Saudi Arabia enter at Ghuwaifat; from Oman, at one of the Oman-facing crossings.
- `entry` check: live animals only where `quarantine` is true (RUL-044).

**Screens and controls.** Rules workspace tab "Places" (المنافذ), "Posts" view: filter by administration and kind. A row shows name, kind, LOCODE, operator, systems and counters. The new-file wizard's post picker (`components/sila/place-picker.tsx`) groups posts by emirate, then kind.

**Edge cases.**

- Fujairah's one LOCODE (AEFJR) serves port and airport. The post's kind and mode tell them apart.
- A container moved off-dock (Al Hayl, Sajaa) under the same customs office: not a new leg. FIL decides legs, and the inland depot is a place on the leg's events.

**Basis.** The research notes as cited; UN/LOCODE.

**Size.** M.

**Dependencies.** RUL-002, RUL-049. FIL (legs), CAR (operators' systems).

**Phase.** Core.

**Acceptance.**

- Every post has an administration, a kind and a mode.
- Every land post faces a neighbour.
- Every LOCODE given exists in the AE file.
- Every `toConfirm` names its authority.

### RUL-048 Free zones by emirate

**Purpose.** List the UAE's free zones that handle goods, with their emirate, authority, customs administration, gates, VAT designated-zone status and origin rule, for FIL's free-zone regimes and the levies.

**Who.** As RUL-047, plus the free-zone companies (trade workspace).

**Today in the code.** None. `freeZone` fields mean a zone abroad (RUL-025).

**Verdict: new.**

**Mechanism.**

*Data.* `Zone`:

```
{ id, name: Bi, emirate, admin, authority: BodyId,
  operator?, kind: "freeZone" | "domesticZone",
  posts: PostId[],
  designated: boolean | toConfirm,   // Cabinet Decision 59/2017 as amended
  originEligible: boolean | toConfirm,
  vsg?: boolean,                     // Dubai's Virtual Stock Guarantee
  noGuaranteeExport?: Cite,          // Dubai CN 18/2026
  foodControl?: BodyId,
  licenceIssuer: BodyId,
  basis, source }
```

*Seeded zones* (from `free-zones.md`; designated-zone status `toConfirm` with the FTA for each, whose list numbers 27):

| Emirate | Zone | Authority or operator | Notes |
|---|---|---|---|
| Dubai | Jebel Ali Free Zone (JAFZA) | DP World | CN 18/2026: no guarantee for exports; Dubai Trade gate passes; auditable inventory |
| Dubai | Dubai Airport Free Zone (DAFZ) | DIEZ | CN 18/2026; exports via DXB |
| Dubai | Dubai Logistics District (Dubai South) | Dubai South | CN 18/2026 |
| Dubai | Dubai Silicon Oasis; Dubai CommerCity | DIEZ | |
| Dubai | DMCC | DMCC | Kimberley Process office |
| Abu Dhabi | KEZAD: free zone, and its domestic economic zone (two records) | AD Ports | domestic zone `originEligible: true`, free zone `false` |
| Sharjah | SAIF Zone; Hamriyah Free Zone (HFZA) | SPCFZA | |
| Ajman | Ajman Free Zone | Ajman Free Zones | internal transfer between free-zone companies is its own service (`free-zones.md`) |
| Umm Al Quwain | UAQ Free Trade Zone | UAQ FTZ | |
| RAK | RAKEZ; RAK Maritime City | RAKEZ; RAK Ports | |
| Fujairah | Fujairah Free Zone (FFZA); Fujairah Oil Industry Zone (FOIZ) | FFZA; FOIZ | |

Financial free zones that do not handle goods (ADGM, DIFC) are not zones in the pack.

*Rules.*

- `designatedZone` (RUL-004) reads `designated`. A `toConfirm` value makes the VAT status `unknown`, never `outsideScope` (RUL-018).
- `@zoneAuthority` (RUL-009) resolves to `authority`.

**Screens and controls.** Rules workspace tab "Places", "Free zones" (المناطق الحرة) view: filter by emirate. A row shows name, authority, administration, designated (yes, no or to confirm), origin eligible and gates. The trade workspace's company papers offer `FZL` with the zone picked from this list.

**Edge cases.** A company licensed in one zone with goods in another zone's warehouse: the leg's zone is where the goods are (FIL); the licence is its paper.

**Basis.** `free-zones.md`. Cabinet Decision 59/2017 on designated zones as amended (FTA guide). Dubai CN 18/2026.

**Size.** M.

**Dependencies.** RUL-002, RUL-047. FIL (zone regimes).

**Phase.** Core.

**Acceptance.** Every zone has an authority, an administration, at least one post, and a designated-zone value or `toConfirm`.

### RUL-049 UN/LOCODE places for the UAE

**Purpose.** Let transport documents' places in the UAE be matched to Sila's list: every emirate as a region, every post findable by the names documents print.

**Who.** The reader and the forms (place pickers), all parties.

**Today in the code.**

- `web/public/data/locode/AE.json` holds 71 places. Its regions are Abu Dhabi, Dubai, Fujairah, RAK and Sharjah only.
- Ajman (AEAJM), Umm Al Quwain (AEQIW), Jebel Ali (AEJEA), Khor Fakkan (AEKLF) and Khalifa Port (AEKHL) have no region (read 24 Dec 2026).
- `postsMissing` adds missing posts for one country only (`places.ts:28`).
- `CARRIER_PORTS` holds carriers' codes for ports UN/LOCODE lists otherwise (`places.ts:167`).

**Verdict: configure.**

**Mechanism.**

- The refresh (`npm run ref:locations`) adds the regions Ajman (AE-AJ) and Umm Al Quwain (AE-UQ) from ISO 3166-2. Each post's region comes from its administration's emirate.
- `postsMissing(country)` reads the pack's posts for any country.
- Aliases, per post, as documents print them:
  - Khor Fakkan, Khorfakkan, Khawr Fakkan;
  - Port Khalid, Mina Khalid;
  - Saqr Port, Mina Saqr;
  - Zayed Port, Mina Zayed;
  - Khalifa Port, Mina Khalifa.

  Each is added only where a document sample prints it. The guard rejects an alias that names two places.

**Screens and controls.** The place picker groups UAE places by emirate, land crossings first by road (existing `placeGroups`).

**Edge cases.** "Al Hamriyah" in the file has no region. Sharjah and Dubai each have a Hamriyah, so it is held with no region until its post is confirmed.

**Basis.** UN/LOCODE (UNECE); ISO 3166-2.

**Size.** S.

**Dependencies.** RUL-047.

**Phase.** Core.

**Acceptance.** Every UAE post is found by its name and every alias, and every UAE place with a region names one of the seven emirates.

---

## Part J. Calendars and periods

### RUL-050 Calendars: holidays, weekends, government weeks, banking days

**Purpose.** Count working days, banking days and hours the UAE's way. The federal weekend is Saturday and Sunday, with a Friday half day for federal government. Sharjah's government works Monday to Thursday. Official holidays follow the Cabinet's resolution, with the Hijri-dated ones added when announced. Ports and customs systems run around the clock.

**Who.** Every deadline (RUL-051), every reminder, credit expiry and presentation (UCP 600 banking days, GOV's banks).

**Today in the code.**

- `HOME.weekend = [5, 6]` (`home.ts:8`).
- `HOLIDAYS` is a fixed list for another country, ending February 2027 (`home.ts:26`).
- `format.ts:140-143` says whether a day is closed.
- Every deadline counts in days in the home time zone (`kwDay`, `format.ts:119`; 164 uses, `code-workflows.md`).

**Verdict: generalise.** One calendar becomes calendars per administration and per purpose.

**Mechanism.**

*Data.* `Calendar`:

```
{ id, weekend: number[],
  hours?: { day, from, to }[],
  holidays: { day, name: Bi, announced: boolean, source }[],
  basis, source }
```

| Calendar | Weekend | Hours | Used for |
|---|---|---|---|
| `ae-federal` | Saturday, Sunday | Friday 7:30–12:00 for federal government | federal bodies' working days |
| `ae-shj-gov` | Friday, Saturday, Sunday | Monday to Thursday | Sharjah government bodies, including SPCFZA where its notices count working days (`toConfirm` with SPCFZA) |
| `ae-business` | Saturday, Sunday | — | the default for a party's working days |
| `ae-banks` | `toConfirm` with CBUAE | — | UCP 600 banking days (RUL-051) |
| `ae-24x7` | none | all hours | ports and customs systems, for hour-counted deadlines |

*Holidays.* The 2027 list per Cabinet Resolution 27/2024, which applies to the public and private sectors (search of u.ae and news, 24 Dec 2026):

| Holiday | 2027 | State |
|---|---|---|
| New Year's Day | 1 January | announced |
| Eid al-Fitr | three days, plus a day if Ramadan runs 30 days. Ramadan expected from 8 February | expected, by moon sighting |
| Arafat Day and Eid al-Adha | expected 15–18 May | expected |
| Hijri New Year | expected 6 June | expected |
| The Prophet's Birthday | expected 14 August | expected |
| Eid Al Etihad (National Day) | 2–3 December | announced |

An expected holiday counts as a holiday, and a deadline computed over it shows "may move" (`period.mayMove`) until the announcement is recorded. Emirate governments announce their own breaks, such as Sharjah's for National Day. These are overlays on `ae-shj-gov`, recorded per announcement.

*Rules.*

- `isClosed(day, calendar)` replaces `format.ts`'s one rule.
- `addWorking(start, n, calendar)`, `addBanking(start, n)` and `addHours(start, h)` (on `ae-24x7`) are the only counters, called only by ARC-017's `dueFrom`. A guard fails any other day arithmetic in `web/src/lib/sila` (existing `check-facts` style).
- The time zone is `Asia/Dubai` for all (RUL-001).

**Screens and controls.** Rules workspace tab "Calendars" (التقويم):

- one list per calendar;
- "Record an announcement" (تسجيل إعلان): holiday, days, source, as a pack change;
- expected holidays marked "expected" (متوقع).

**Edge cases.** A holiday on a weekend is not moved to another day (search, 24 Dec 2026). The Cabinet can move non-Eid holidays by resolution, recorded as an announcement.

**Basis.**

- Cabinet Resolution 27/2024 on official holidays (u.ae).
- The federal working week since 1 January 2022 (u.ae, "Working hours in the public sector").
- Sharjah's four-day week (Gulf News, Khaleej Times, 2026).

**Size.** M: calendars, counters, replacing every day count, guards, walks across holidays.

**Dependencies.** RUL-001, RUL-002, RUL-051. GOV (banks' banking days).

**Phase.** Core.

**Acceptance.** Every deadline Sila shows is computed by `dueFrom` (ARC-017) on one of these counters and a named calendar. A guard over every walk recomputes each with an independent date library and compares.

### RUL-051 Periods and deadlines per administration, in days and hours

**Purpose.** Hold every period a UAE rule sets as data: its length, unit, calendar, start event, administration and source, so FIL's and CAR's timers count each deadline the way its rule does.

**Who.** FIL (after-filing obligations, securities), CAR (pre-loading and arrival filings), DEC (declaration periods). Every party sees the resulting dates.

**Today in the code.** `PERIODS` (`periods.ts:7`) holds Sila's own periods and some a rule sets, in days. Milestones are counted in days (`dueAt`, `engine.ts:56`). There are no hours (`code-workflows.md`, G6).

**Verdict: generalise.**

**Mechanism.**

*Data.* `Period`:

```
{ id, value: number | { min, max },
  unit: Unit,   // ARC-017: "minutes" | "hours" | "days" (calendar days) | "working_days" | "banking_days" | "months" | "years"
  before?: boolean, count?: "from_anchor" | "from_next_day",   // ARC-017 Period
  calendar, from: EventId,
  admin?: AdminId, procedure?: Procedure, when?: Trigger,   // Procedure: FIL-002
  then?: { fee?: FeeId; state?: "late" },
  basis, source }
```

`from` names the event it counts from: declaration day, arrival, departure from last port, loading, exit, the deposit's day. FIL, CAR and DEC define the events.

*Seeded periods* (each a pack row):

| id | What | Value | Unit | From | Where | Source |
|---|---|---|---|---|---|---|
| `mofa-attest` | MOFA attestation | 14 | days (`toConfirm`) | declaration | federal | RUL-040 |
| `invoice-original` | original invoice under undertaking | 90 | days | declaration | federal | GCC CCL Art. 27 |
| `records` | records kept | 5 | years | declaration | federal | Art. 127 |
| `dxb-supporting` | supporting documents | 30 | days | declaration | Dubai | `brokers.md`; then AED 5 a day, at most 300 |
| `dxb-fz-export` | export out of JAFZA, DLD, DAFZ | 30 | days | free-zone entry | Dubai | CN 18/2026 |
| `dxb-fz-exit-proof` | proof of exit | 45, then 45 more with a fine | days | export | Dubai | CN 18/2026 |
| `dxb-transit` | transit declaration | 30; 90 while CN 05/2026 applies (RUL-052) | days | declaration | Dubai | Policy 35/2011; CN 05/2026 |
| `dxb-refund-late` | refund claim after expiry: 10% deducted within 30 days, rising to 50%, rejected after 120 | 30 / 120 | days | expiry | Dubai | `free-zones.md`, tiers unconfirmed: `toConfirm` |
| `dxb-not-exported` | goods not exported: AED 1,000 per bill of entry, then 2,000 | 180 | days | entry | Dubai | `free-zones.md`, `toConfirm` |
| `dxb-code-inactive` | business code suspended after no customs transaction | 6 | months | last transaction | Dubai | `brokers.md` (information only, RUL-043) |
| `rak-exit-cert` | exit/entry certificate returned | 30 | days | exit | RAK | RAK manual |
| `rak-transit-leave` | transit goods leave | 72 | hours | declaration | RAK | RAK manual |
| `rak-line-notice` | the line told to change the place of delivery | 24 | hours | before arrival | RAK | Circular 3/2026 (CAR) |
| `shj-transit-deposit` | transit deposit valid | 1 | months | deposit | Sharjah | Sharjah Customs transit page |
| `shj-reexport-deposit` | re-export deposit valid | 6 | months | deposit | Sharjah | Sharjah Customs re-export page |
| `shj-code-validity` | importer code valid | 1 | years | issue | Sharjah | `brokers.md` |
| `shj-dwell` | containers left more than 3 days moved to Sajaa or SICD at the owner's cost | 3 | days | discharge | Sharjah | `brokers.md` (CAR) |
| `fuj-manifest` | manifest before ETA | 96 | hours | before arrival | Fujairah | `brokers.md`, `ports.md` (CAR) |
| `mpci-house`, `mpci-master` | MPCI filing | 24 / 6 | hours | before loading | federal | `benchmarks.md` (CAR) |
| `uci` | Gulftainer UCI manifest | 2 | hours | departure from last port | Khor Fakkan | `pains.md` (CAR) |
| `aci` | Dubai ACI | 2–48 | hours | before arrival | Jebel Ali | `pains.md` (CAR) |
| `ede-permit` | EDE permit valid | 60 | days | issue | federal | `air-land.md` |
| `dc-coo` | Dubai Chambers re-export certificate valid | 6 | months | issue | Dubai | `free-zones.md` |
| `ad-instalments` | instalments, at most | 365 | days | declaration | Abu Dhabi | Decision 28/2026 |

Information periods are shown, never timed. They include food registration (10–15 working days), food transfer (4 working days) and ECAS (4–12 weeks). They are marked `info: true`.

Sila's own choices in `PERIODS` (reminder windows, the daily round's hour) stay as pack data, set for the UAE.

*Rules.*

- A deadline is `dueFrom(start(event), period, calendar)` (ARC-017), counted by its unit on its calendar (RUL-050).
- A period with `then` hands FIL the late state and fee.
- An emergency measure overrides a period's value for its scope and dates (RUL-052), never its row.

**Screens and controls.** Rules workspace tab "Periods" (المهل): filter by administration, unit and the section that uses it. A row shows what, value, unit, from, where and source.

**Edge cases.** A period whose unit is `toConfirm` (calendar or working days): counted in calendar days, the shorter reading, and shown with `period.unitToConfirm`.

**Basis.** As per row.

**Size.** M.

**Dependencies.** RUL-050, RUL-052. FIL, CAR, DEC (events and timers). ARC (the hour-scale timer service).

**Phase.** Core.

**Acceptance.**

- Every period has a unit, a calendar, an event and a source or `toConfirm`.
- Every timer in FIL and CAR reads a period id, never a number. A guard greps for day and hour literals in those modules.

### RUL-052 The emergency measures layer

**Purpose.** Hold the measures an administration issues for a time, as a layer over the normal rules that can be added and removed quickly and expires on its own. These include extended periods, waived securities, new routes, instalments, fine reductions and redirected clearance.

**Who.** Sila's staff (RUL-003). Every party sees a measure's effect, with its name, on the files it touches.

**Today in the code.** None. A decision recorded from a circular is a ban or a test (RUL-038).

**Verdict: new.**

**Mechanism.**

*Data.* `EmergencyMeasure`:

```
{ id, admin: AdminId | "federal", instrument, from, to?,
  effects: (
    { period: PeriodId; value }
    | { security: SecurityRuleId; override }
    | { facility: PaymentFacility }
    | { fee: FeeId; percent }
    | { note: Bi; when: Trigger }
  )[],
  basis, source, reviewedAt }
```

*Seeded 2026 measures* (`brokers.md`, `free-zones.md`, `ports.md`, `legal.md`):

| Administration | Instrument | Effect |
|---|---|---|
| Dubai | CN 03/2026 | note: bonded transfer from Khor Fakkan or Fujairah to Jebel Ali; DP World handles the manifest integration and the BL must show Jebel Ali (CAR) |
| Dubai | CN 04/2026, CN 06/2026 | note: the Green Corridor to Oman via Hatta (land transit: next phase, note only) |
| Dubai | CN 05/2026 | period `dxb-transit` 90 days |
| Dubai | CN 12/2026 | 120 extra days on suspended-duty cases, then 60 more (180 in all) for cases expiring up to 31 Oct 2026 |
| Dubai | CN 14/2026 | facility: duty instalments |
| Dubai | CN 15/2026 | fines cut by 80%, ending 31 Dec 2026 |
| Abu Dhabi | Decision 28/2026 | facility: instalments up to 365 days |
| Abu Dhabi | Decision 12/2026 | facility: release before payment |
| RAK | Circular 3/2026 | security: FCL in bond without deposit at discharge; LCL excluded |
| RAK | Circular 4/2026 | security: documentary guarantee for Oman cargo |
| Sharjah (via Gulftainer advisory GT/26/036) | — | note: from 15 Dec 2026, cargo for Ajman terminates at Khor Fakkan and clears in Sharjah |

*Rules.*

- A measure applies between `from` and `to`. One past `to` stops applying on its own, with a history line on files it touched.
- A measure with no `to` ("until further notice") is reviewed: a status check lists measures not reviewed in 90 days. That is Sila's own choice, held in `PERIODS`.
- Where two measures override one value, the later `from` wins, and both show.

**Screens and controls.** Rules workspace tab "Emergency measures" (الإجراءات الاستثنائية): filter by administration and in force or ended. A row shows instrument, effects, from, to and last reviewed, with "Mark reviewed" (تأكيد المراجعة). On a file, an affected deadline or security shows "Extended by {instrument}" (ممددة بموجب {instrument}).

**Edge cases.** A measure ends while a file's deadline is still counted under it: the deadline stays as computed while the measure applied. Whether an administration honours that is `toConfirm`, and the file shows the instrument.

**Basis.** Each instrument as cited. The research notes that all 2026 emergency measures were issued locally (`legal.md`).

**Size.** M.

**Dependencies.** RUL-003, RUL-021, RUL-051.

**Phase.** Core.

**Acceptance.**

- On every day, every deadline and security equals the base rule with exactly the measures in force for its scope that day applied.
- A guard recomputes them for days before, during and after each measure.

---

## Part K. Law and watching

### RUL-053 The UAE law corpus

**Purpose.** Hold every body and instrument the UAE rules rest on, with the text of the articles they cite, so every rule, check, period, fee and requirement opens its source. The instruments include federal laws and decree-laws, the GCC Common Customs Law and its rules, Cabinet resolutions, executive regulations, each emirate's laws, and each administration's decisions, notices and circulars.

**Who.**

- Every party sees citations.
- Sila's staff keep the corpus.
- The watcher reads the sources (RUL-054).

**Today in the code.**

- `law.ts` holds `BODIES` (`:48`) and `INSTRUMENTS` (`:220`): 51 bodies and 153 instruments, about 125 of them another country's (`code-screens.md`).
- `Instrument` (`:178`) has kind, title, short, issued, status, text (full, partial or reference), source, `kuwaitOnly`, via, note, relays and amends.
- `cite()` (`:558`).
- `scripts/law/build.py` builds `web/public/law/<id>.json` from `scripts/law/sources.json` (43 entries).
- The corpus test checks every citation resolves (`server/test/law-corpus.test.ts`).

**Verdict: generalise.** The UAE corpus is the content. `kuwaitOnly` becomes `localOnly`, and `BodyId` becomes pack data (RUL-001).

**Mechanism.**

*Bodies (UAE pack), each with name, short name, role, systems and site:*

- **Federal:**
  - ICP; NAIC;
  - Ministry of Foreign Affairs; Ministry of Finance; Federal Tax Authority;
  - Ministry of Economy; Ministry of Foreign Trade;
  - MOCCAE; MoIAT; EDE; MOHAP; TDRA (names with dates, RUL-032); FANR; EOCN; Ministry of Interior;
  - UAE Media Council; Central Bank of the UAE; Ministry of Energy and Infrastructure.
- **Dubai:**
  - Dubai Customs; Ports, Customs and Free Zone Corporation (PCFC);
  - Dubai Municipality; Dubai Police; Dubai Chambers;
  - DMCC (Kimberley Process office);
  - Dubai Trade as a system of DP World;
  - JAFZA; DIEZ; Dubai South.
- **Abu Dhabi:** General Administration of Customs; ADDED; ADAFSA; AD Ports Group (ATLP, KEZAD); Abu Dhabi Chamber.
- **Sharjah:** SPCFZA; Sharjah City Municipality; SEDD; Sharjah Chamber (SCCI); SAIF Zone; HFZA.
- **Ajman:** Department of Ports and Customs; Ajman Municipality; Ajman Chamber; Ajman Free Zones.
- **Umm Al Quwain:** Ports, Customs and Free Zone Corporation; UAQ Municipality; UAQ Chamber; UAQ FTZ.
- **Ras Al Khaimah:** Customs Department; RAK Municipality Public Health; RAK DED; RAK Chamber; RAK Ports; RAKEZ.
- **Fujairah:** Fujairah Customs; Fujairah Ports Authority; Fujairah Municipality (`toConfirm`); Fujairah Chamber (FCCI); FFZA; FOIZ.
- **GCC and international bodies:** kept (GCC Secretariat, GCC Customs Union Authority, GSO, WCO, UN, ICC, DCSA).

*Instruments, seeded.* From `legal.md`, `brokers.md`, `free-zones.md`, `ports.md`, `benchmarks.md`, `competition.md`, and the searches of 24 Dec 2026. Text state `reference` until each is read in.

| Instrument | Kind | Cited by |
|---|---|---|
| UAE Constitution, Arts. 11, 120(6), 122 | constitution | RUL-002 |
| Federal Law 1/2003; Federal Decree-Law 14/2021 (ICP) | law | RUL-002 |
| GCC Common Customs Law and its Rules of Implementation; Federal Decree 15/2022 (UAE application, as `legal.md` states) | gcc-law | RUL-013, RUL-015, RUL-017, RUL-024, RUL-025, RUL-027, RUL-035 |
| GCC amendments of 2026 (Arts. 29 bis, 30(e), 47 bis, 48 bis, 141 bis); UAE ratification not found | gcc-law, status `unverified` | noted only |
| GCC Unified Guide, 4th edition (2025) | guideline | RUL-027 |
| GCC Economic Agreement (2001); GAFTA instruments; each CEPA and its ratifying instrument | agreement | RUL-022 |
| GCC Common Law on Anti-Dumping, Countervailing and Safeguard Measures | gcc-law | RUL-016 |
| GCC Unified Industrial Regulation | gcc-law | RUL-017 |
| Federal Law on customs duty at 5% (`legal.md`: FL 19/2002), `toConfirm` | law | RUL-015 |
| Cabinet Resolution 119/2024 (12-digit tariff) | decision | RUL-006 |
| Cabinet Resolution 45/2009 (customs service fees) | decision | RUL-020 |
| Cabinet Resolution 62/2019 (unified national number) | decision | RUL-043 |
| Cabinet Resolution 95/2021 (truck tracking) | decision | CAR, RUL-021 |
| Cabinet Resolution 43/2022 (certificates of origin) | decision | RUL-025 |
| Cabinet Resolution 27/2024 (official holidays) | decision | RUL-050 |
| Federal Decree-Law 8/2017 on VAT; its Executive Regulation; Cabinet Decision 59/2017 (designated zones) and amendments; Cabinet Decision 88/2021 | law, regulation, decision | RUL-018 |
| Federal Decree-Law 7/2017 on excise tax; Cabinet Decision 197/2025 | law, decision | RUL-019 |
| Federal Law 10/2015 on food safety | law | RUL-029 |
| Federal Laws 6/2025 and 7/2025 (MOCCAE) | law | RUL-028 |
| Federal Decree-Law 43/2021 (commodities subject to non-proliferation controls); the Control List (Resolution 50/2020 amendment) | law, list | RUL-033 |
| Federal Decree-Law 4/2021 (repealing the boycott law) | decree-law | RUL-037 |
| Federal Decree-Law 46/2021 (electronic transactions); Federal Decree-Law 45/2021 (PDPL) | decree-law | ARC, GOV |
| Dubai Law 1/2001 (Dubai Customs); Dubai Decree 25/2021 (dual-use); Dubai Chambers Resolution 7/2024 | law, decree, decision | RUL-002, RUL-033, RUL-025 |
| Dubai Customs Policy 35/2011; Notices 11/2022, 03, 04, 05, 06, 12, 14, 15, 16, 18 and 19 of 2026 | instruction | RUL-021, RUL-040, RUL-051, RUL-052, CAR |
| Abu Dhabi Law 1/2025; Abu Dhabi Customs Decisions of 23 June 2026 (including 12/2026, 14/2026, 28/2026) | law, decision | RUL-002, RUL-021, RUL-052, DEC |
| Sharjah Decree-Law 5/2020 (SPCFZA) | decree-law | RUL-002 |
| Ajman Emiri Decree 15/2011 | decree | RUL-002 |
| RAK Law 2/2019 (food control); RAK Customs Notices 11/2025, 17/2025, 8/2026; Circulars 3/2026 and 4/2026; Notice 9/2026 (issuing authority not stated in research) | law, instruction | RUL-029, RUL-020, RUL-047, RUL-052, RUL-051 |
| Fujairah Emiri Decree 2/2026 (Fujairah Ports Authority) | decree | RUL-047 |
| RAK free-zone customs manual (RAKEZ, 2020) | guideline | RUL-021, RUL-025, RUL-034 |

*Sources.* Federal legislation from uaelegislation.gov.ae (its download pages). Dubai from dlp.dubai.gov.ae. Each administration's notices from its own site. The FTA from tax.gov.ae. MOFA from mofa.gov.ae. ICP from icp.gov.ae. GCC from gcc-sg.org. Arabic is the authentic text where both are published (the existing convention).

*Sites that answer only from the UAE.* Dubai Customs' site returned 503 or reset on every attempt from abroad (`free-zones.md`), and the code-core review expects others to block requests from abroad (risk 11). Such sources carry `localOnly: true` (renamed from `kuwaitOnly`). They are read once a server runs in the UAE (hosting is later, `SCOPE.md` §8), or through a mirror (`REGULATION_MIRROR`, existing), or by hand with the file kept and fingerprinted.

*Build.* `scripts/law/build.py --pack ae` with `scripts/law/sources.ae.json`. Each entry names its source kind, URL, segmentation scheme, language and whether it is official, as today.

**Screens and controls.** Rules workspace tab "Law" (التشريعات), the existing `LawCorpus` component, filtered by level (federal, GCC, emirate) and body. An instrument opens with its articles, its source and its state (full, partial or reference). Parties reach articles from a citation (`components/sila/law.tsx`).

**Edge cases.**

- An instrument cited before its text is read: the citation names it and says "text not yet held" (existing `reference`).
- Two texts in conflict (Federal Law 13/2007 still cited by some sources, Decree-Law 43/2021 by others): the corpus holds both with status. The rule cites the one in force, and the other is marked `superseded` with the instrument that repealed it, once confirmed.

**Basis.** The instruments themselves.

**Size.** XL. The mechanism is S (renames, pack keying). The content is about 80 instruments, of which perhaps 30 are needed with full text for Core, plus each agreement's origin chapter.

**Dependencies.** RUL-001, RUL-054.

**Phase.** Core.

**Acceptance.**

- Every citation in the UAE pack resolves to an instrument.
- Every instrument with text `full` has every article a rule cites.
- The existing corpus guard runs per pack.

### RUL-054 Regulation watcher: UAE sources

**Purpose.** Read, on a schedule, each UAE source the rules rest on, and send a change to Sila's reviewer with what the page now says and no longer says. The sources are notices pages, the tariff file, fee guides, restricted lists, VAT and excise pages, MOFA's service page, holidays and the CEPA page.

**Who.** Sila's staff (review). The watcher runs on the server.

**Today in the code.**

- `server/src/regulation/sources.ts`: `Source` has publisher, title, url, rules, kind (page or file), from/until markers, ignore and `kuwaitOnly`. There are ten sources.
- `watch.ts` compares the content region line by line weekly, keeps the last good text on failure, and raises `regulationChanged` (`server/src/core/registry.ts:561`). The reviewer decides by `decideRegChange` (`:565`).
- Off on Render (`code-server.md`).

**Verdict: configure.** The UAE sources, plus `kuwaitOnly` → `localOnly`.

**Mechanism.**

*Sources (UAE pack).* Markers are set when each is first read:

| id | Publisher | URL | Kind | Rules it feeds |
|---|---|---|---|---|
| `dxb-hs-code-master` | Dubai Customs | `https://www.dubaicustoms.gov.ae/en/PoliciesAndNotices/Documents/HSCodeMaster-v3.3customers.xlsx` | file | RUL-006, RUL-010 |
| `dxb-notices` | Dubai Customs | the Policies and Notices index, `toConfirm` exact page; `localOnly` | page | RUL-051, RUL-052, RUL-040 |
| `dxb-prohibited` | Dubai Customs | `https://www.dubaicustoms.gov.ae/en/OpenData/Publications/Prohibited_Restricted_Guide_En.pdf` | file | RUL-008, RUL-035 |
| `auh-fees` | Abu Dhabi Customs | `https://www.adcustoms.gov.ae/Policies-and-Regulations/Customs-Services-Fees-Guide` | page | RUL-020 |
| `auh-restricted` | Abu Dhabi Customs | `https://www.adcustoms.gov.ae/Policies-and-Regulations/Restricted-Banned-Commodities` | page | RUL-008, RUL-035 |
| `auh-agreements` | Abu Dhabi Customs | `https://www.adcustoms.gov.ae/International-Agreements/Bilateral-Customs-Agreements` | page | RUL-022 |
| `shj-reexport`, `shj-transit` | Sharjah Customs | `https://sharjahcustoms.gov.ae/en/re-export`, `https://www.sharjahcustoms.gov.ae/en/transit` | page | RUL-021, RUL-051 |
| `rak-customs` | RAK Customs | `https://rakcustoms.rak.ae/` publications, `toConfirm` exact page | page | RUL-020, RUL-051, RUL-052 |
| `rakez-advisory` | RAKEZ | `https://rakez.com/en/logistics-support-advisory` | page | RUL-021, RUL-052 |
| `icp-customs` | ICP | `https://icp.gov.ae/en/customs-affair` | page | RUL-002, RUL-022 |
| `mofa-edas` | MOFA | `https://www.mofa.gov.ae/Services/EDAS-Attestation-v2` | page | RUL-040 |
| `fta-excise-sweetened` | FTA | `https://www.tax.gov.ae/en/taxes/excise.tax/excise.tax.topics/calculating.excise.tax.according.aspx` | page | RUL-019 |
| `fta-designated-zones` | FTA | `toConfirm` | page | RUL-048, RUL-018 |
| `uae-holidays` | UAE Government portal | `https://u.ae/information-and-services/public-holidays-and-religious-affairs/public-holidays` | page | RUL-050 |
| `uae-legislation` | Federal legislation portal | `toConfirm` (new legislation listing) | page | RUL-053 |
| `moft-cepa` | MoFT | `toConfirm` | page | RUL-022 |
| `eocn-lists` | EOCN | `toConfirm` | page | RUL-039, RUL-033 |
| Ajman, UAQ and Fujairah customs | each administration | `toConfirm` | page | RUL-020, RUL-051 |

*Rules.*

- A `localOnly` source waits until the server runs in the UAE or a mirror is set (existing `waiting` set, `watch.ts`), and its rules show "Source not yet read from the UAE" on the rules page.
- A change goes to the reviewer with the rules it feeds. The reviewer decides with `decideRegChange`, and any rule change goes through RUL-003.

**Screens and controls.** The existing "Sources" view (`RegSources`) and "Changes" view (`RegChanges`), with the UAE list. Each source shows last read, state (read, failed, waiting for the UAE) and the rules it feeds.

**Edge cases.** A page whose markers are gone: reported as a layout change, as today.

**Basis.** ADR 0016 (the watcher), unchanged.

**Size.** M.

**Dependencies.** RUL-003, RUL-053. ARC (hosting, mirror).

**Phase.** Core.

**Acceptance.** Every rule whose basis is `list` or `service` names a watched source. Every source is read, waiting, or failed with its error shown.

### RUL-055 Research records into pack changes

**Purpose.** Turn research records gathered from UAE primary sources (a decision, its issuer, number, dates, scope, exceptions) into proposed pack changes for Sila's reviewers, by fixed rules.

**Who.** Sila's staff.

**Today in the code.**

- `loadResearch` (`server/src/core/registry.ts:568`) reads records into decisions waiting as changes (`regulation/research.ts`), each published by `publishBan` or `liftBan` once approved.
- `canReviewRegulation` (`policy.ts:1258`).

**Verdict: reuse.** Its output becomes RUL-003 proposals of any kind, not only measures.

**Mechanism.**

- Records gain a `kind` (`measure`, `period`, `fee`, `security`, `emergency`, `holiday`, `agreement`).
- The research prompt's record shape gains the UAE fields: administration, regime and instrument number as the issuer prints it.
- Each record becomes a `PackChange` in state `proposed`, with `proposedBy` the loader and `source` the record's.
- An unreadable record is kept with its reason, as today.

**Screens and controls.** The existing "Load research" control in the rules workspace's "Changes" tab, listing the proposals made and the records set aside with reasons.

**Edge cases.** A record duplicating an applied change: left out by id, as today.

**Basis.** The audit's R0 loader (existing).

**Size.** S.

**Dependencies.** RUL-003.

**Phase.** Core.

**Acceptance.** Every loaded record becomes exactly one proposal or one set-aside with a reason.

---

## Part L. Operating the pack

### RUL-056 The rules workspace for Sila's reviewers

**Purpose.** One place where Sila's staff see, search and change every part of the UAE pack, each value with its source, and the register of values still to confirm with each authority.

**Who.** Sila's staff in the operator workspace. Proposing needs `rules`; approving needs `approve`; viewing needs either.

**Today in the code.** `web/src/app/admin/rules/page.tsx` has views Rules, Sources and Law, with `RegChanges`, `RegSources`, `Circulars` and `LawCorpus`. It adds and toggles checklist rules (`addRule`, `toggleRule`), guarded by `canEditRules`. Its comment calls the rules one country's.

**Verdict: generalise.**

**Mechanism.** The page becomes "Rules" (القواعد) with these tabs. Each tab has search, a filter by administration where it applies, rows that open the record with its source and basis, and "Propose a change" (RUL-003).

| Tab | EN / AR | Item |
|---|---|---|
| Changes | التغييرات | RUL-003, RUL-055 |
| To confirm | للتأكيد | the register: every `toConfirm` value grouped by the authority to confirm with, with the value's item, what is asked, and since when; "Export for the authority" (تصدير للجهة) as CSV and PDF |
| Administrations | الإدارات الجمركية | RUL-002 |
| Tariff | التعرفة الجمركية | RUL-006 to RUL-010 (versions, marks, overlays, old codes) |
| Agreements | الاتفاقيات | RUL-022, RUL-023 |
| Requirements | المتطلبات | RUL-026 to RUL-034, with the trigger in words (`regulation/words.ts`) |
| Checklist rules | قواعد قائمة المستندات | existing rules view |
| Measures | الإجراءات الاحترازية | RUL-035 to RUL-038 |
| Levies and fees | الرسوم والضرائب | RUL-014 to RUL-020 |
| Securities | الضمانات | RUL-021 |
| Periods | المهل | RUL-051 |
| Emergency measures | الإجراءات الاستثنائية | RUL-052 |
| Calendars | التقويم | RUL-050 |
| Places | المنافذ | RUL-047 to RUL-049 |
| Lists | القوائم | RUL-039 |
| Law | التشريعات | RUL-053 |
| Sources | المصادر | RUL-054 |

Empty states have their own messages. The To confirm tab, when empty, says `rules.toConfirm.none`. A tab the person may view but not change shows no Propose buttons, and gives the reason once.

*Policy.*

- `canViewRules = staffCan(st, a, "rules") || staffCan(st, a, "approve")`.
- Proposing and approving per RUL-003.

**Screens and controls.** As the table. UXD places them in the operator workspace's navigation.

**Edge cases.** A reviewer with `approve` only: sees the Approve and Reject buttons, and no Propose.

**Basis.** Sila's own operations.

**Size.** M: about 16 tabs on shared table and record components, page models, live suites in English and Arabic.

**Dependencies.** RUL-003 and every data item. UXD.

**Phase.** Core.

**Acceptance.**

- Every pack table has a tab that lists every row with its source.
- The To confirm register lists every `toConfirm` value in the pack. A guard compares its count with a scan of the pack.

### RUL-057 The rules where the parties meet them

**Purpose.** Show each party, on its own screens, what the rules ask of it and why, in the order the design rules set: what needs attention first, with citations and evidence on demand. Also show the estimates, charges and securities with what they are and who decides.

**Who.** Importer, supplier (by link), forwarder, broker or declarant, carrier: trade and broker workspaces and links. Customs and agencies see the same rules on GOV's desks.

**Today in the code.**

- Checklist rows with `ruleNote` (`engine.ts:412`).
- Document explainers (`guide.ts`), the law page (`components/sila/law.tsx`), checks (`checks.tsx`), the goods card (`goods.tsx`).
- The new-file wizard's goods and post choices (`wizard-page.ts`).
- The design rules: passing checks and legal references open on demand (CLAUDE.md, Design).

**Verdict: generalise.** The words follow the pack. New elements come from RUL-014, RUL-018 to RUL-021, RUL-024 and RUL-040.

**Mechanism.** Each element and where it appears (UXD assembles the screens):

| Element | EN / AR | Where | Rule |
|---|---|---|---|
| "Why is this asked?" | لماذا يُطلب هذا؟ | each checklist item, on demand | the requirement's `what`, `decidedBy`, citation and basis |
| Body that decides | {body} تقرر | each item whose body is not customs | `req.decidedBy` |
| Estimate | تقدير | goods card, sheet | RUL-014, always with `levy.estimateNote` |
| Charges you can expect | رسوم متوقعة | file, on demand | RUL-020 |
| Security expected | الضمان المتوقع | file, per leg, before filing | RUL-021 |
| Preference | المعاملة التفضيلية | goods card | RUL-024 |
| MOFA attestation | تصديق الفواتير التجارية | checklist, after declaration | RUL-040 |
| "Extended by {instrument}" | ممددة بموجب {instrument} | any deadline under an emergency measure | RUL-052 |
| "To confirm with {body}" | للتأكيد مع {body} | any value of basis `toConfirm`, as plain text, never a badge | conventions |

*Wizard.* On choosing the goods and the post of entry, the wizard lists the approvals the goods' marks bring for that post's administration: "These goods need: {list}" (تحتاج هذه البضاعة إلى: {list}), each with its body and when it is due, so the importer starts permits before shipping. This is the same function as the checklist, never a copy.

**Screens and controls.** As above. States follow the design rules: what needs attention leads, and finished work collapses to one line (who, when, reference).

**Edge cases.** A party who sees a document's checks but not its levies (a supplier by link): the estimate is not on its screens. Who sees what follows `seesDoc` and GOV's rules (existing `view.ts`).

**Basis.** The design rules (CLAUDE.md, Design). The wording architecture (`docs/build/WORDING-ARCHITECTURE.md`).

**Size.** M: words, page models and live suites for the new elements.

**Dependencies.** RUL-014, RUL-018 to RUL-021, RUL-024, RUL-040, RUL-052. UXD.

**Phase.** Core.

**Acceptance.**

- Every element's text is a catalogue message with typed values. `check-wording`, `check-values` and `check-facts` pass on the UAE overlay.
- The live suites open each element on a laptop in English and a phone in Arabic.

### RUL-058 Pack guards and re-baselined tests

**Purpose.** Hold every rule of the UAE pack over every case, by guards that fail the build, and re-base the existing tests and walks on UAE scenarios, so nothing of the national data leaks into the UAE deployment and nothing UAE-specific goes untested.

**Who.** Sila's engineers. Runs in `scripts/check.sh`, the preflight and CI's release run, as today.

**Today in the code.**

- 573 server test files with about 3,300 tests in two lanes.
- The guards include:
  - every requirement fires, building `docs/build/REQUIREMENTS-TABLE.md` (`server/test/regulation.test.ts`);
  - every citation resolves (`server/test/law-corpus.test.ts`);
  - the arms list (`server/test/arms-list.test.ts`);
  - the walks checked against about 60 ordering rules;
  - the wording checks.
- Tests encode one country's outcomes (`code-core.md`, `code-server.md`).

**Verdict: generalise.** Every guard runs per pack, and the UAE pack has its own scenarios.

**Mechanism.**

*Guards added* (each holds a rule over every case, never an example):

| Guard | Holds | Item |
|---|---|---|
| `pack-keyed` | no country constant read outside `PACK` | RUL-001 |
| `pack-valid` | every id the pack references resolves | RUL-001 |
| `pack-provenance` | every row carries a source and a basis, or `release` | RUL-003 |
| `trigger-order` | `meets` is independent of `all` and `any` member order | RUL-004 |
| `tariff-source` | `ae-tariff.json` equals the HS Code Master row by row | RUL-006 |
| `old-codes` | `linesForOld` equals the workbook's own mapping | RUL-007 |
| `marks` | every mark has a body, basis and source; no practice mark holds a file | RUL-008 |
| `roles` | every role resolves for every administration; no role name renders | RUL-009 |
| `levies` | statuses partition amounts, totals agree, every line has its levies | RUL-014 |
| `duty-precedence` | preference, then exemption, then rate note, then line rate | RUL-015 |
| `vat-status` | exactly one status per leg, derived in order | RUL-018 |
| `aed-2dp` | every home-currency amount has two decimals | RUL-012 |
| `preference-proof` | `preference` status only when every proof rule passes | RUL-024 |
| `reversals` | no `IL` in any country case; no free-zone-as-foreign rule for UAE zones | RUL-037 |
| `full-bans` | every full ban is list- or text-coded | RUL-035 |
| `measures-scope` | measures show exactly on the files their scope covers | RUL-038 |
| `mofa` | one item per qualifying invoice, none below threshold | RUL-040 |
| `library-one-name` | one name per type, none written in word modules | RUL-041 |
| `reader-gate` | only types past 98% are read onto forms | RUL-045 |
| `posts` | every post has an administration, kind and mode; land posts face a neighbour | RUL-047 |
| `counters` | every deadline is computed by the four counters on a named calendar | RUL-050 |
| `periods` | timers read period ids, never literals | RUL-051 |
| `emergency` | deadlines equal base plus measures in force | RUL-052 |
| `corpus` (existing, per pack) | every citation resolves | RUL-053 |
| `to-confirm` | the register lists every `toConfirm` value | RUL-056 |

*UAE walks.* The walk generator's choices gain:

- administration of entry and of clearance (seven each);
- regime (FIL's);
- mode;
- preference claim (none, GCC, GAFTA, two CEPAs);
- goods kind (general, food, MOCCAE-regulated, MoIAT-regulated, medicine, controlled);
- importer VAT status (no TRN, TRN unlinked, TRN linked);
- a Dubai emergency-measure day.

Walks run pairwise in the release run and on a fixed fifth in `check.sh`, as today. Each walk's every screen is checked by the existing page models.

*Re-baselining.* Tests that encode the other deployment's outcomes stay on that pack. Tests of the generic engine run on both packs. No example test is added for a fix (CLAUDE.md, working rules): a defect is fixed at its rule and the guard covers it.

*Live suites.* `web/tests/e2e-live`, for:

- the rules workspace tabs;
- the goods card with estimate and preference;
- the MOFA item;
- the company papers with the TRN link;
- the wizard's approvals list.

Each runs in English on a laptop and Arabic on a phone.

**Screens and controls.** None.

**Edge cases.** A guard that cannot run because a source workbook is missing from the cache: it fails, naming the missing file, never passes silently.

**Basis.** The repository's working rules (CLAUDE.md).

**Size.** L: the guards, the generator's new choices, re-keying about 3,300 tests by pack, and the live suites.

**Dependencies.** Every RUL item. ARC (CI).

**Phase.** Core.

**Acceptance.**

- Every guard above exists and passes on the UAE pack.
- The release run covers every pair of the UAE walk choices.
- No test reads the other pack's data when run under the UAE pack.

---

## Existing functions in this area

Each existing command, module and screen in this section's area, and what the UAE deployment does with it. "Keep" means it runs unchanged on the UAE pack. "Change" means it runs with the change named. "Retire" means it is left out of the UAE pack only; the other deployment keeps it. Nothing is deleted from the code.

**Commands** (`server/src/core/registry.ts`):

| Command | Line | UAE | Item |
|---|---|---|---|
| `addRule` | 536 | Change: submits a proposal | RUL-003 |
| `toggleRule` | 550 | Change: submits a proposal | RUL-003 |
| `publishRules` | 552 | Change: becomes part of `publishPack` | RUL-001 |
| `regulationChanged` | 561 | Keep | RUL-054 |
| `decideRegChange` | 565 | Keep; a rule change it leads to is a proposal | RUL-003, RUL-054 |
| `loadResearch` | 568 | Change: outputs proposals of any kind | RUL-055 |
| `publishBan` | 572 | Change: proposal, with scope and regimes | RUL-038 |
| `liftBan` | 580 | Change: as `publishBan` | RUL-038 |
| `retariffFiles` | 410 | Keep; runs on a tariff version's approval | RUL-010 |
| `recheckFiles` | 408 | Keep; runs on every applied change | RUL-003 |
| `recordDutyExempt` | 269 | Change: bases from the pack | RUL-017 |
| `recordExemption` (a body's waiver of a document) | 192 | Keep; `waivable` read from UAE requirements | RUL-026 |
| `setIndustry` | 404 | Change: issuing body `toConfirm` (MoIAT) | RUL-017 |
| `setAeo` | 402 | Keep; per administration in DEC | DEC, RUL-043 |
| `setCustomsCode` | 398 | Change: per administration (DEC); paper rules here | RUL-043 |
| `confirmCodes` | 213 | Change: the declarant confirms (DEC); the block reads the UAE tariff | RUL-011 |
| `editOrg` | 530 | Change: per-administration ids | RUL-043, ARC |

New commands: `publishPack`, `proposePackChange`, `withdrawPackChange`, `approvePackChange`, `rejectPackChange`, `claimPreference`. (The TRN link is set by DEC-022's `setCustomsCode`.) (The MOFA attestation is recorded by FIL-006's `recordObligation`.)

**Rules core** (`web/src/lib/sila`):

| Module | UAE | Item |
|---|---|---|
| `home.ts` (`HOME`, `HOLIDAYS`, `CONTACT`, `isHome`) | Change: read from the pack | RUL-001, RUL-050 |
| `periods.ts` | Change: pack periods with units and calendars | RUL-051 |
| `format.ts` (closed days, day counts, rounding) | Change: four counters, calendars, 2 decimals | RUL-050, RUL-012 |
| `tariff.ts` (loader, search, names, FX, `dutyLine`, `dutyEstimate`, `dutyGap`, `POSTPONED`) | Change: loader by pack; FX renamed; levy engine replaces `dutyLine` and `dutyEstimate`; `dutyGap` → `levyGap`; `POSTPONED` → rate notes | RUL-006, RUL-012, RUL-014, RUL-015 |
| `tariff-core.ts` | Change: rebuilt from UAE lines | RUL-006 |
| `regulation/trigger.ts` | Change: new cases; `kgac` retired in the UAE pack | RUL-004, RUL-005 |
| `regulation/requirements.ts` | Change: shape generalised; UAE content; `boycott`, `free-zone` and `import-licence` retired | RUL-026 to RUL-037 |
| `regulation/lists.ts` | Keep the method; lists re-derived on the UAE tariff (arms list re-run) | RUL-033, RUL-035 |
| `regulation/antidumping.ts` | Change: UAE application per measure | RUL-016 |
| `regulation/circular.ts`, `impact.ts`, `scope.ts`, `research.ts`, `words.ts`, `checklist.ts`, `index.ts` | Keep, with UAE circular forms and new trigger words | RUL-038, RUL-055, RUL-004 |
| `regulation/tests.ts` (another country's agencies' tests) | Retire; UAE tests are requirements of kind sampling | RUL-029 |
| `law.ts` | Change: bodies and instruments from the pack; `kuwaitOnly` → `localOnly`; `BODY_BY_KGAC` and `DESKS` retired in the UAE pack (GOV defines UAE desks) | RUL-053, RUL-005 |
| `exemptions.ts` | Change: bases from the pack | RUL-017 |
| `value.ts` | Keep; place of import is the entry leg's post | RUL-013 |
| `valuation.ts` (benchmarks) | Keep; Comtrade reporter 784 (GOV) | RUL-001 |
| `catalog.ts` (`POSTS`, `GCC`, `GAFTA`, `RULES`, `PAPER_TYPES`, milestones) | Change: posts from the pack; agreements registry; milestone `after_declaration`; UAE papers | RUL-047, RUL-022, RUL-026, RUL-043 |
| `places.ts` | Change: `postsMissing` by pack; UAE aliases | RUL-049 |
| `library.ts` | Change: overlay per pack | RUL-041 |
| `doc-fields.ts`, `entry-rules.ts`, `form-reading.ts` | Change: UAE rows | RUL-042 |
| `check-law.ts` | Change: keyed by pack; UAE citations | RUL-044 |
| `engine.ts` (`runChecks`, `originClaims`, `cooIn`, `factsOf`, `retariff`, `buildChecklist`, `measuresOn`) | Change: per-leg facts and checklists, agreements, generalised checks | RUL-004, RUL-024, RUL-026, RUL-044 |
| `conformity.ts` | Change: UAE schemes (ECAS, EQM, halal, G-mark) | RUL-030 |
| `parties.ts` (`partyPapers`) | Change: UAE papers by role | RUL-043 |
| `declaration-form.ts`, `filing.ts`, `wco.ts` | DEC's: VAT and excise boxes leave `notLevied` and read `LevyLine`s | RUL-014, DEC |
| `gov.ts` (`CUSTOMS`) | ARC and GOV's: customs per administration | RUL-002 |

**Server** (`server/src`):

| Module | UAE | Item |
|---|---|---|
| `reference/tariff.ts` | Keep; versions keyed by pack | RUL-010 |
| `reference/fx.ts` | Change: the Central Bank of the UAE's reader | RUL-012 |
| `reference/comtrade.ts` | Keep; reporter 784 | GOV |
| `regulation/sources.ts`, `watch.ts` | Change: UAE sources; `localOnly` | RUL-054 |
| `screening/lists.ts` | Change: adds the UAE list; binding marks | RUL-039 |
| `reader/rules.ts`, `fields.ts` | Change: UAE labels and layouts behind the accuracy gate | RUL-045 |

**Scripts:**

| Script | UAE | Item |
|---|---|---|
| `scripts/tariff/build.py` | Change: `--pack ae` path, HS Code Master primary | RUL-006 |
| `scripts/tariff/wco.py` | Keep | RUL-006, RUL-023 |
| `scripts/tariff/kgac-search.py`, `en-from-ar.py` | Retire for the UAE (another administration's copy) | RUL-006 |
| `scripts/law/build.py` | Change: `sources.ae.json` | RUL-053 |
| New: `scripts/tariff/marks/ae/*.tsv`, `scripts/agreements/build.py` | New | RUL-008, RUL-023 |

**Screens:**

| Screen or component | UAE | Item |
|---|---|---|
| `web/src/app/admin/rules/page.tsx`, `components/sila/regulation.tsx`, `circulars.tsx`, `law-corpus.tsx` | Change: the tabs of RUL-056 | RUL-056 |
| `components/sila/law.tsx` (articles), `guide.tsx` (explainers) | Keep | RUL-057 |
| `components/sila/goods.tsx`, `tariff-codes.tsx`, `lookup.tsx` | Change: old codes, marks, estimate, preference | RUL-011, RUL-024 |
| `components/sila/industry.tsx` (exemption) | Change: bases from the pack | RUL-017 |
| `components/sila/checks.tsx` | Keep | RUL-044 |
| `components/sila/entry.tsx`, `autofill.tsx` | Keep; UAE rows | RUL-042, RUL-045 |
| `components/sila/place-picker.tsx` | Keep; grouped by emirate | RUL-047, RUL-049 |
| `trade/library`, `broker/library`, `customs/library` | Keep; UAE overlay | RUL-041 |
| `trade/papers`, `broker/papers` | Change: UAE papers, codes per administration, TRN link | RUL-043 |
| `agency/measures` | GOV's; reads measures with scope | RUL-038 |

## To confirm with authorities

Every value below is held in the pack as `toConfirm`, naming the authority. The register (RUL-056) lists them live. Requests go under Arkan Labs' name (`SCOPE.md` §1).

**ICP**

- Whether a per-line table of controlling authorities and restrictions for the 12-digit tariff is published as data (RUL-008).
- The specific or mixed duty alternatives on tobacco and alcohol lines (RUL-015).
- The UAE's application dates for each GCC trade-remedy measure, and who instructs them (RUL-016).
- Whether freight on a bonded inland leg is excluded from the customs value (RUL-013).
- Which countries, if any, the "goods from boycotted countries" line on customs' prohibited lists covers (RUL-037).
- The federal law setting the 5% duty, as cited (RUL-053).

**Dubai Customs**

- The meaning of the HS Code Master's `VGNMat` values (RUL-007).
- Its 12-digit adoption dates by regime (RUL-006).
- The supporting-documents notice (30 days, AED 5 a day, at most AED 300) (RUL-027).
- The refund-deduction tiers and the 120-day rejection (RUL-021, RUL-051).
- The AED 1,000 and 2,000 fines for goods not exported after 180 days (RUL-051).
- The transit security's form (RUL-021).
- The exact notices index page for the watcher (RUL-054).
- Which rate it converts at (RUL-012).

**Abu Dhabi Customs**

- Whether the TAMM Smart HS Classification Tool's approvals per code can be read as data (RUL-008).
- Zayed Port's and Al Ain airport's operators (RUL-047).
- Its 12-digit adoption dates (RUL-006).

**SPCFZA (Sharjah)**

- The importer code fee, with AED 100, 125 and 150 all found (RUL-020).
- Who releases food at Khor Fakkan, and whether any release happens before arrival (RUL-029).
- The transit security's form (RUL-021).
- Hamriyah Port's and SICD's LOCODEs (RUL-047).
- Whether its notices count working days on the four-day week (RUL-050).

**RAK Customs**

- The administration's founding instrument (RUL-002).
- The land crossing to Oman (RUL-047).
- The exact notices page (RUL-054).
- The issuing authority of Notice 9/2026 (RUL-053).

**Ajman, UAQ and Fujairah**

- Each administration's founding instrument where not found (UAQ, Fujairah) (RUL-002).
- Fees, where the federal schedule is assumed (RUL-020).
- UAQ's customs system (RUL-002).
- Fujairah Municipality's and UAQ Municipality's role as food authority (RUL-002, RUL-029).
- Dibba's post (RUL-047).
- Each one's notices page (RUL-054).

**FTA**

- The article of Federal Decree-Law 8/2017 setting the import VAT base (RUL-018).
- That the reverse charge on imports needs the customs code linked to the TRN (RUL-018).
- The clearing company's registration names and role when the importer pays at customs (RUL-018).
- The designated-zones list, all 27 (RUL-048).
- Any check digit in the TRN (RUL-042).
- The excise rate on tobacco under Cabinet Decision 197/2025 (RUL-019).
- The excise category for electronic smoking devices and liquids (RUL-019).
- The excise price's definition (RUL-019).
- Whether excise is paid at import or through registration (RUL-019).
- Digital tax stamps (RUL-019).
- Its excise goods' tariff list (RUL-019).

**MOFA**

- Whether the 14-day attestation window counts calendar or working days (RUL-040).
- The AED 500 late fine (RUL-040).
- The exemptions: free-zone discharge and GCC goods (RUL-040).
- Whether the free-zone-to-mainland move needs attestation (RUL-040).
- The rate the AED 10,000 threshold is converted at (RUL-040).
- The suspension of trade with Iran: the instrument's form and number (RUL-036).

**MoFT and MoE**

- The full list of CEPAs in force with their dates, against the count of 20 (RUL-022).
- GAFTA's in-force date as recorded (RUL-022).
- Kenya's status (RUL-022).
- Each agreement's schedule publication and year convention (RUL-023).
- Direct-consignment rules through UAE free zones (RUL-024).
- Whether a re-export certificate must state the original origin (RUL-025).

**MOCCAE**

- The articles of Federal Laws 6/2025 and 7/2025 behind each requirement (RUL-028).
- Pesticide and fertiliser registration (RUL-028).
- Which posts hold veterinary quarantine (RUL-044, RUL-047).

**MoIAT**

- ECAS and EQM schemes by product and code (RUL-030).
- The halal scheme's scope (RUL-030).
- The UAE adoptions of GSO 9 and GSO 150 (RUL-029).
- The issuer of the industrial exemption (RUL-017).
- Whether any vehicle-age rule applies (RUL-044).

**EDE and MOHAP**

- The split of medicines, devices and blood products between them (RUL-031).
- The controlled-medicine permit (RUL-031).
- EDE's founding instrument (RUL-031).

**TDRA**

- Dealer registration (RUL-032).
- Its new name and the date of the change (RUL-032).

**EOCN**

- The Control List mapped to tariff codes (RUL-033).
- The UAE Local Terrorist List's publication format (RUL-039).
- The UAE instrument implementing UN measures (RUL-035).

**Food authorities** (Dubai Municipality, ADAFSA, Sharjah City Municipality, Ajman Municipality, RAK Municipality, Fujairah, UAQ)

- Product registration systems (ZAD and their own) (RUL-029).
- The food transfer certificate's form and fees (RUL-029).
- Food control in free zones (RUL-029, RUL-048).

**Free-zone authorities**

- Each zone's permits for regulated goods (RUL-034).
- Whether goods made in the zone can be of UAE origin (RUL-048).

**CBUAE**

- The banking calendar for UCP banking days (RUL-050).
- Any mirror of its rates (RUL-012).

**Chambers**

- Re-export certificate fields and QR verification, Dubai Chambers first (RUL-042).

## Open questions for the owner

1. **CEPA claims by default.** Sila claims GCC origin by default, as today, and asks the importer or declarant to choose any other agreement. Should Sila instead pre-select the agreement with the lowest rate where one applies? Recommended: keep the claim the party's act, since each CEPA's proof is its own and a failed claim costs duty later.
2. **Marks Sila maps itself.** Where an authority publishes categories but no codes, Sila maps the category to codes and shows the result as a flag only. Should these flags show to parties from launch, or only once an authority's own codes are in hand? Recommended: show them, worded as "may need approval", because missing a permit costs more than a flag.
3. **Port operators' charges on files.** Show the operators' published charges (Gulftainer's e-token and document fees, and the like) beside customs' service fees in "Charges you can expect" from launch, or customs' and federal fees only? Recommended: both, each with its source.
4. **Order of CEPA schedules.** Load the schedules in order of trade volume: India, Türkiye, Indonesia, then the rest. Confirm, or name the agreements your first customers trade under.

## Outside the scope, noted

- The rules for exporting UAE-made goods: export declarations, UAE origin certificates for UAE-made goods, export permits beyond EOCN's control on re-exports. Later (`SCOPE.md` §3).
- Temporary admission and ATA carnets. Later.
- Land transit to Oman and Saudi Arabia: Saudi pre-transit declarations, Oman's manifests, the GCC full and split consignment rules on transit. Next phase. Posts and measures that mention the corridors are held as notes only.
- The destination country's rules on re-exported goods, such as its treatment of goods documented by free zones. These are the destination's; Sila applies the UAE's.
- Claims for preference after release, and refunds of duty paid. The GCC's voluntary disclosure and advance rulings (Arts. 141 bis, 29 bis) are not ratified in the UAE as found.
- E-commerce parcels and their exemption up to AED 1,000 (Dubai CN 16/2026); passenger and personal effects allowances.
- Reading from sources that answer only from the UAE: waits for UAE hosting (later) or a mirror.
- AI-based classification suggestions of the kind some emirate systems offer: no AI in rules or suggestions.
- The seller's bank's acts (`SCOPE.md` §5).
