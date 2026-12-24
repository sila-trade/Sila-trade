# 06 · Customs and agency desks, banks, billing and platform services (GOV)

Part of the UAE blueprint. It works to the fixed scope, [`docs/uae/SCOPE.md`](../SCOPE.md) (agreed 24–25 December 2026). Anything the scope leaves out is in "Outside the scope, noted" at the end, not in the design.

## Overview

This section covers the government side of Sila and the services every party relies on:

- **Customs.** One organisation per emirate administration. Each one has:
  - a pre-arrival desk, ranked by fixed-rule signals;
  - the file pack, look-up by any number, and questions to the broker or importer;
  - the deposits and guarantees it holds;
  - a monthly integrity brief;
  - its officers and its centre settings.

  Customs is free in every phase. Phase: Core.
- **The federal layer.** ICP and NAIC see only what a federal instrument gives them. Nothing is shown to them by default. Phase: Core.
- **Agencies.** Each municipality's food control, MOCCAE, MoIAT, EDE and others. This covers:
  - their desks;
  - routing from post to emirate to agency;
  - plans and outcomes, each recorded with the body's own reference;
  - the food-transfer certificate between emirates.

  Agencies are free. Phase: Agencies, after the commercial core. The documents their law asks of the trader are on the checklist from Core (RUL).
- **Banks.** This covers:
  - the importer's bank as issuing or collecting bank, under UCP 600, eUCP and URC 522;
  - trust receipts, Murabaha, shipping guarantees, and customs guarantees given by the bank;
  - the UAE bank list.

  The seller's bank is set aside. Phase: Core.
- **Payments and billing.** This covers:
  - payments in AED through Tap;
  - a Sila account per company;
  - one fee per file, charged to whoever opens it;
  - the MPCI fee per bill of lading;
  - VAT on Sila's own fees, with tax invoices and receipts.

  Phase: Core.
- **Sanctions screening and due diligence.** The UAE Local Terrorist List (EOCN) is added, and this section sets what Sila does on a confirmed match. Phase: Core.
- **Records.** Retention, signatures and the ledger. Phase: Core. (A public verification page, GOV-048, is outside the scope: the owner removed it.)
- **Sila's own consoles.** Organisations, verification, document rules and the regulation watcher, analytics, platform health, audit, and staff permissions. Phase: Core.

**Principles held throughout:**

- **Decisions stay with whoever owns them.** Customs, the agencies, banks and carriers decide in their own systems. Sila carries the request and records the decision with that body's reference.
- **Every check and signal is a fixed rule** on codes and confirmed fields, and cites its law.
- **Names come from UAE practice**, in English and Arabic.
- **No text lives on a screen.** Every sentence is a catalogue message, and every value is typed.

## Conventions in this section

| Term | Meaning |
|---|---|
| Administration | One emirate's customs body: Dubai Customs, Abu Dhabi's General Administration of Customs, Sharjah (SPCFZA), Ajman's Department of Ports & Customs, Umm Al Quwain's ports, customs and free zone body, RAK Customs Department, Fujairah Customs. It is pack data (ARC, RUL): an id, its names in English and Arabic, its centres, its official e-mail domains, and the name it uses for its units. |
| Centre | A customs unit at a port, airport, land crossing, inland depot or free zone. Each centre is owned by one administration. Today's code calls it a *post* (`POSTS`, `Person.post`); the code keeps that identifier. On screens it carries the administration's own name for its units, from pack data `unitName`. The default is "Customs centre / مركز جمركي". |
| Desk head | A head at an administration with no centre. They see every centre of that administration. |
| Centre head | A head placed at one centre. |
| Commands | Each command has an entry in `server/src/core/registry.ts`, a function in `web/src/lib/sila/actions.ts`, and a rule in `web/src/lib/sila/policy.ts`. Every new command below names its rule. |
| Text | New sentences go under `gov.*` in `msg-catalogue.ts`. Screen words go in the `*-ui.ts` module named in each item. The labels below give the English and the Arabic term from UAE practice. |
| Money | Integers in the currency's minor unit, from ISO 4217 in the pack. AED has two decimals (fils, 1/100). |
| Time | UAE time, from the pack. Deadlines are in hours or days (RUL calendar, FIL deadlines). |
| Walks, live suites | Walks are the generated server walks. Live suites are in `web/tests/e2e-live`. Both run in CI's release run. |

## What this section assumes from the others

| Section | What GOV takes from it |
|---|---|
| ARC | The UAE deployment profile, with administrations, centres and zones. Authority scoping in `projection`, `bus`, `kept` and `persist`: a column or channel per administration on files, events and notices. Sign-in with a second factor for government seats. Feeds and timers that run on a schedule. The connector framework. Status checks. Hosting. |
| FIL | The file with legs, flows and several declarations. The administrations its legs touch (ARC-004's `administrationsOf(s)`, from FIL's legs). ETA and ATA per leg. The re-export file linked to the file that brought the goods in. Goods shipped in parts. The deposit and guarantee ledger (FIL-008's securities): kinds, states, deadlines per administration (FIL-006 obligations), evidence and closure, with the commands that record them. |
| RUL | `administrations[]`, `posts[]` and `zones[]`. The calendar (weekend, holidays, UAE time). The tax engine (duty, excise, VAT) in AED. CBUAE exchange rates. The 12-digit tariff and its HS6 cut. The requirements and the agency map (which body approves which goods). Agreements and proof of origin. Measures. The EOCN controlled-goods list by HS code. The measures, including the Iran suspension (RUL-036). The library of document types. |
| DEC | Declarations per administration, each with its number from the emirate's system and its states. Identities per administration: importer codes, broker licences and per-person cards. Self-clearance. Obligations after filing (MOFA attestation, supporting documents) with their deadlines. |
| CAR | The MPCI filing per bill of lading, with its CONTRL and CUSRES statuses. Recording the delivery order. Carriers' ETAs with times. |
| UXD | Navigation, the full screen map, the shell and the UAE glossary. This section gives each screen's sections and controls only. |

## Items

| ID | Title | Verdict | Size | Phase |
|---|---|---|---|---|
| GOV-001 | Customs administrations as organisations, with their centres | Generalise | M | Core |
| GOV-002 | A file reaching an administration: consent and reach per administration | Generalise | M | Core |
| GOV-003 | Who at customs sees what: visibility per administration | Generalise | L | Core |
| GOV-004 | The pre-arrival desk | Generalise | M | Core |
| GOV-005 | The UAE signal rules | Generalise | M | Core |
| GOV-006 | Declared value against benchmarks | Configure | M | Core |
| GOV-007 | Document reuse across files and administrations | Generalise | S | Core |
| GOV-008 | Re-export and bonded-transfer signals | New | M | Core |
| GOV-009 | The Iran suspension signal | New | S | Core |
| GOV-010 | The file pack | Generalise | M | Core |
| GOV-011 | Reviewed before arrival | Configure | S | Core |
| GOV-012 | Look-up and verification by any number | Generalise | S | Core |
| GOV-013 | Questions and document requests to the broker or importer | Configure | S | Core |
| GOV-014 | Deposits, guarantees and proof of exit, as customs sees them | New | M | Core |
| GOV-015 | The monthly integrity brief per administration | Generalise | M | Core |
| GOV-016 | Officers and access: heads, officers, join links | Configure | M | Core |
| GOV-017 | Centre settings | Generalise | S | Core |
| GOV-018 | After-filing records from the customs desk | Configure | S | Core |
| GOV-019 | The federal layer: ICP and NAIC | New | M | Core |
| GOV-020 | Agency bodies as organisations, with a switch per body | Generalise | M | Agencies |
| GOV-021 | Routing from post to emirate to agency | Generalise | M | Agencies |
| GOV-022 | Desk records for the UAE bodies | Configure | L | Agencies |
| GOV-023 | The agency desk and the agency file | Configure | M | Agencies |
| GOV-024 | Agency measures from circulars | Configure | S | Agencies |
| GOV-025 | The municipality food-transfer certificate between emirates | New | M | Core (document) and Agencies (desk) |
| GOV-026 | Agency settings, team and questions | Configure | S | Agencies |
| GOV-027 | The UAE bank list | Configure | S | Core |
| GOV-028 | Letters of credit with the importer's bank as issuing bank | Configure | M | Core |
| GOV-029 | Documentary collections with the importer's bank as collecting bank | Reuse | S | Core |
| GOV-030 | Trust receipts and Murabaha | Configure | S | Core |
| GOV-031 | Shipping guarantees | Configure | S | Core |
| GOV-032 | Customs guarantees given by the importer's bank | New | M | Core |
| GOV-033 | The seller's bank set aside | Configure | S | Core |
| GOV-034 | Payments in AED through Tap | Configure | S | Core |
| GOV-035 | The Sila account (wallet) of every company that pays | Generalise | M | Core |
| GOV-036 | The file fee, charged to whoever opens the file | Generalise | S | Core |
| GOV-037 | The MPCI fee per bill of lading | New | S | Core |
| GOV-038 | VAT on Sila's fees, tax invoices, receipts and credit notes | New | M | Core |
| GOV-039 | Billing screens for companies, and Sila's billing console | Generalise | M | Core |
| GOV-040 | Sanctions screening with the UAE Local Terrorist List (EOCN) | Generalise | M | Core |
| GOV-041 | What Sila does on a confirmed match | Generalise | M | Core |
| GOV-042 | Screening every party, vessel and flow on a file | Generalise | M | Core |
| GOV-043 | Due diligence for UAE and foreign companies | Generalise | M | Core |
| GOV-044 | Company verification for the UAE | Generalise | M | Core |
| GOV-045 | Retention periods | Configure | S | Core |
| GOV-046 | Signatures | Reuse | S | Core |
| GOV-047 | The ledger and the file record | Reuse | S | Core |
| GOV-048 | The public verification page | New | M | Outside the scope (removed by the owner, audit 2 B8.4); not built unless the owner reinstates it |
| GOV-049 | Organisations console | Generalise | M | Core |
| GOV-050 | Document rules and the regulation watcher | Configure | M | Core |
| GOV-051 | Sila analytics | Generalise | S | Core |
| GOV-052 | Platform health | Configure | S | Core |
| GOV-053 | Audit log and desk previews | Configure | S | Core |
| GOV-054 | Staff seats and permissions | Configure | S | Core |
| GOV-055 | Requests to UAE authorities under Arkan Labs: the register | New | S | Core |

---

## A. Customs administrations and the pre-arrival desk

### GOV-001 · Customs administrations as organisations, with their centres

**Purpose.** Each emirate administration is its own organisation on Sila and owns its centres. This replaces the single customs organisation.

**Who.** Sila staff create the organisations (admin workspace, permission `companies`). Each administration's officers work in the customs workspace.

**Today in the code.**

- `CUSTOMS = "kgac"`, `web/src/lib/sila/gov.ts:24`, with about 88 references (`docs/uae/research/code-core.md`).
- `isGov` tests `org === CUSTOMS` (`gov.ts`).
- Notices to customs go to `n.to === CUSTOMS` with a `post` (`actions.ts:752`).
- `POSTS` is a fixed record of name, customs name, mode, pilot, locode and faces (`catalog.ts:318`).
- `Person.post` (`types.ts:201`).
- `addOrg` (`registry.ts:413`) has no customs kind.

Verdict: **generalise.**

**Mechanism.**

- **Data.**
  - An organisation of kind `customs` takes its administration's pack id as its own id (`dxb`, `auh`, `shj`, `ajm`, `uaq`, `rak`, `fuj`; federal `icp`, `naic`: ARC-004, RUL-002), so one organisation per administration holds by construction. It gains `domains: string[]` (its official e-mail domains, used in GOV-016).
  - A centre is a pack post (RUL-047; ARC-005): its administration, its kind (`sea`, `air`, `land`, `inland`, `zone`), modes, LOCODE, names and `active`.
  - `Person.post` keeps its name and now means the centre. No centre means a desk head.
  - New: `Person.nominated?: { ref: string; on: string; file: sha256 }`. This is the administration's letter that names a head. A head can't be added without it.
- **Lookups.**
  - `administrationOf(st, centre) → org`, through the pack (ARC-005).
  - `administrationsOf(s)` gives the customs organisations of a file's legs (ARC-004, from FIL's legs).
  - These replace every use of `CUSTOMS`.
  - `isGov(st, org)` reads the kind: `customs` (the seven administrations, ICP and NAIC) or `agency` (ARC-004, ARC-011).
- **Database.**
  - No new organisation column: the id is the administration's.
  - `people.post` stays.
  - A migration moves today's customs organisation and its people to one administration's organisation. Their posts map to that administration's centres.
- **Commands.**

  | Command | Inputs | Rule (policy.ts) |
  |---|---|---|
  | `addOrg` (extended) | `{ kind: "customs", admin, email, domains[] }` | `canAddOrg`: staff with `companies` (`policy.ts:1177`). The administration must be in the pack and not yet on Sila. |
  | `addPersonAt` (extended) | `(org, { name, email, title, post?, admin?, nominated? })` | `canAddPersonAt` (`policy.ts:1168`). New condition: a head at customs carries `nominated` with the letter's reference, date and file. |

- **Audit and ledger.**
  - Audit (admin workspace): "Sila added {org} with {count} centres." and "Sila added {person} as head at {org}."
  - Ledger: the organisation's creation event, and the person's seat with the letter's fingerprint.

**Screens and controls.** Admin › Organisations › "Add customs administration" (see GOV-049):

| Control | English | Arabic | States |
|---|---|---|---|
| Select | Administration | الإدارة الجمركية | Lists the pack's administrations. One already on Sila is disabled, with "Already on Sila / مضافة في صلة". |
| Field | Contact e-mail | البريد الإلكتروني للتواصل | Required. |
| List | Official e-mail domains | نطاقات البريد الرسمية | At least one is required. Each is checked as a domain name. |
| Group | First head: name, e-mail, centre ("All centres / كل المراكز", or one centre) | المسؤول الأول: الاسم، البريد، المركز | All required. |
| Fields | Nomination letter: its reference, its date, the letter uploaded | كتاب الترشيح: رقمه، تاريخه، الكتاب مرفقاً | Required. "Add" is disabled until all three are given. The reason shows under the button: "Add the administration's letter naming its head / أرفقوا كتاب الإدارة بتسمية المسؤول". |
| Button | Add | إضافة | Pending while saving. An error shows its catalogue message. |

**Edge cases.**

- A centre the pack marks `retired`: its people keep their seats, and the desk's centre filter shows it as "No longer in use / لم يعد مستخدماً".
- An administration that publishes no domain: Sila staff can't add it. Health shows "Administration without official domains" (GOV-052).

**Legal basis.**

- Federal Constitution Art. 11, Art. 120(6) and Art. 122: customs law and policy are federal; operations stay with each emirate.
- The local laws for each body: Dubai Law 1/2001; Abu Dhabi Law 1/2025; Sharjah Decree-Law 5/2020; Ajman Emiri Decree 15/2011; UAQ Ruler's decree. RAK's and Fujairah's were not found (`research/legal.md`).
- Scope §5: one organisation per emirate administration.
- Who may nominate a head: to confirm with each administration.

**Size.** M.

**Dependencies.** ARC (administrations and centres in the deployment profile), RUL (`posts[]`). Phase: **Core**.

**Acceptance.**

- A `check-facts` rule fails the build on any `CUSTOMS` or `"kgac"` literal in `web/src/lib/sila` or `server/src`.
- Every customs organisation has exactly one pack administration. Every centre has exactly one administration. Every customs head carries a nomination.
- Walks open files at centres of each of the seven administrations.
- A live suite: Sila staff add an administration with its head, and the head signs in to a desk showing only that administration's centres.

### GOV-002 · A file reaching an administration: consent and reach per administration

**Purpose.** What puts a file on one administration's desk: consent from the file's side, and the documents that administration's declaration uses.

**Who.**

- The importer gives the consent.
- Its broker can give it where the importer consented in the appointment, as today.
- The opener (broker or forwarder) can give it where the importer is not on Sila. See "Open questions" for the owner.

All of these work in the trade or broker workspace.

**Today in the code.**

- `CustomsSide` is one per file (`types.ts:812`): `shared`, `sharedAt`, `reachedAt`, `withdrawnAt`, `agencies`, `reviewed`, `questions` and `views`.
- `setShared` (`registry.ts:197`); `canShare` in `policy.ts`, "the importer, or its broker where the importer consented".
- `atCustoms` (`policy.ts:295`).
- `createShipment` takes `share: boolean` (`registry.ts:158`).

Verdict: **generalise.**

**Mechanism.**

- **Data.**
  - `Shipment.customs` becomes `Shipment.customsBy: Partial<Record<AdminId, CustomsSide>>`, with one side per administration in `administrationsOf(s)` (ARC-004).
  - A migration moves `customs` into the side of the administration that owns the file's post.
  - Database: ARC-006's columns `shipments.authorities text[]` (the administrations of the legs) and `shipments.customs_orgs text[]` (consented, reached and not withdrawn), both with GIN indexes.
- **Consent.**
  - At opening, the single choice "Share with customs before arrival" applies to every administration on the file's route.
  - A leg added later (a re-route, FIL) creates that administration's side with the file's consent. The importer is told, "The file now goes to {org} too; it is shared there as you chose," and can withdraw.
  - `setShared(file, on, admin?)`: without `admin` it sets every side; with it, one side.
  - Rule: `canShare` (generalised), meaning `actsAsImporter`, or the broker with consent in its appointment, or `opensForAbsentImporter` (new: the opener, where the importer is not a member, by a signed statement that it acts with the importer's authority; decided by the owner's answer).
- **Reach.**
  - `reachedAt[admin]` is set when the first documents that administration's declaration uses are sent to it. These are computed per administration by `govNeeds` (`gov.ts`), with the regime of its leg.
  - Consent alone puts nothing on a desk, as today.
- **Withdrawal.**
  - `setShared(file, false, admin)` sets `withdrawnAt` on that side.
  - The desk then keeps only the file's number and companies, under "Access withdrawn" (projection `noAccessFiles`, `projection.ts:159`, scoped per administration).
- **Notices.** None go to customs on reach; the morning e-mail counts it (GOV-004). The importer and broker see "Shared with {org}" and "Access withdrawn for {org}" in the file's history.
- **Ledger.** The consent and the withdrawal are events with `audience: "gov"` and `admin`.

**Screens and controls.** The file's "Customs" card on the trade and broker side (placed by UXD), one row per administration:

| Control | English | Arabic | States |
|---|---|---|---|
| Row status | Shared · Reached {date} / Not shared / Access withdrawn {date} | تمت المشاركة · وصل الملف {date} / غير مُشارك / سُحب الإذن بالاطلاع {date} | Plain text. No badge. |
| Button | Withdraw access | سحب الإذن بالاطلاع | Shown while shared. A confirm step reads: "{org} will see only the file's number and companies." |
| Button | Share | مشاركة | Shown while not shared or withdrawn. Disabled for someone who may not consent, with the reason: "The importer decides who sees its file / يقرر المستورد من يطّلع على ملفه." |
| Opening wizard checkbox | Share with customs before arrival | مشاركة الملف مع الجمارك قبل الوصول | On by default only where the importer's appointment consents. |

**Edge cases.**

- A cancelled file leaves every desk.
- A re-export file (FIL) has its own consent.
- Withdrawal after the declaration is filed still removes Sila's pack. The declaration in the emirate's system is customs' own.

**Legal basis.**

- PDPL (Decree-Law 45/2021): a private platform's trader data is probably covered, and government data is excluded (`research/legal.md`).
- GCC Common Customs Law Art. 127: customs may access records. Sila's sharing before arrival is voluntary.

**Size.** M.

**Dependencies.** FIL (legs), ARC (`administrationsOf`, scoping columns), GOV-001. Phase: **Core**.

**Acceptance.**

- For every file and administration, the administration's desk lists the file if and only if the administration is on the file's legs, its consent stands and `reachedAt` is set.
- Withdrawal removes the file from that administration's projection and bus at once, and from no other.
- A walk dimension covers consent at opening (yes or no) × withdrawal (none, one administration, all) × route (one administration, two-administration bonded transfer).

### GOV-003 · Who at customs sees what: visibility per administration

**Purpose.** Each administration sees only its own files, and within a file shared by several administrations, only what its own procedure needs.

**Who.** Officers and heads of each administration. The rules are enforced by the server.

**Today in the code.**

- `projection.ts:187`: `if (v.ws === "customs") return ["shared and not cancelled", []]`. Every officer sees every shared file.
- `customsSees` (`policy.ts:299`).
- `deskPosts` (`projection.ts:65`).
- `lookupFiles` (`projection.ts:142`).
- `noAccessFiles` (`projection.ts:159`).
- The bus: every customs desk hears every customs change (`code-server.md`).

Verdict: **generalise.** This is security-critical and comes before any UAE desk.

**Mechanism.**

- **The rule.** `customsSees(st, a, s)` = kind `customs` ∧ the person is active ∧ `a.org` ∈ the administrations the file reached (`customs_orgs`, ARC-006) ∧ the file is not cancelled.
- **Projection scope.**
  - Files: `$1 = any(customs_orgs) and not cancelled`, where `$1` is the viewer's administration (ARC-006).
  - The same scope applies to look-up and to the post counts.
  - `noAccess`: `$1 = any(authorities) and not ($1 = any(customs_orgs))` (ARC-006, through ARC-010's function).
- **Inside a shared file, the view model per administration:**

  | Part | Own administration | Another administration on the same file |
  |---|---|---|
  | Its legs: places, centre, regime, ETA, ATA | Full | Places, centre, regime, ETA and ATA |
  | Declarations (DEC) | Full: number, type, state, the sheet's values | Type, number and state only |
  | Endorsements (arrival endorsed, exit certified) | Full | The reference and date only, where its own security needs them (FIL) |
  | Commercial documents the declaration uses | As `govNeeds` gives them | The same set (one shipment, one set) |
  | Questions, answers, review mark, access log, signals, notes | Its own | Never |
  | Deposits and guarantees | Its own securities (FIL-008) | None |

- **Events.**
  - Ledger events with `audience: "gov"` carry `admin`. A reader sees only its own; the step before is shown by fingerprint (`prev`) so the history still checks.
  - Notices and e-mail to customs go to the file's administrations only.
  - The bus publishes per administration channel (ARC).
- **Access log.** `viewPack` (`registry.ts:352`, quiet) appends to that administration's `views`. The importer reads "Viewed by {org} on {date}".

**Screens and controls.** No controls of its own. Every customs screen draws from the scoped projection.

**Edge cases.**

- An officer moving to another administration gets a new seat there. The old one ends, and the person record stays for the history.
- The same company's files at two administrations are seen separately.

**Legal basis.** Scope §5, "Each sees only its own files"; operations stay with each emirate (`research/legal.md`).

**Size.** L.

**Dependencies.** GOV-001, GOV-002, ARC (authority scoping in `projection`, `bus`, `kept` and `persist`), FIL. Phase: **Core**.

**Acceptance.**

- A property over every generated walk, at every step: each customs seat's projection holds exactly the files whose `customs_orgs` contain its administration.
- No event, notice, e-mail or bus message about a file reaches a seat of an administration not on it. Database lane.
- ARC's penetration test includes one administration's seat reading another's file by id. It must return the same answer as for a file that doesn't exist.

### GOV-004 · The pre-arrival desk

**Purpose.** An administration's list of files arriving at its centres, ranked so that what needs an officer comes first.

**Who.** Officers, centre heads and desk heads of one administration (customs workspace).

**Today in the code.**

- `web/src/app/customs/page.tsx`:
  - tabs: All, Look closely, Worth a check, No signals, Reviewed, Arriving with no access;
  - the location picker and an arrival window (any date, 3 days or 7 days);
  - quick look-up and the morning e-mail checkbox.
- `customsDesk` (`desk-groups.ts:46`), `isOpenForCustoms` (`brief.ts:132`), `CUSTOMS_DESK_UI` (`customs-ui.ts`).
- `/customs/arrivals` points to the same page.

Verdict: **generalise.**

**Mechanism.**

- **What is listed.** Files the officer's administration sees (GOV-003) that are not done and whose goods are not yet in at that administration's centre. The arrival is the ETA of the administration's own leg (FIL).
  - A bonded transfer arriving from another emirate is listed by its arrival at this administration's centre.
  - A file leaving under bond is listed by its departure from this administration's centre.
- **Order.** Highest signal level (GOV-005), then unreviewed before reviewed, then arrival time ascending (with hours where the carrier gave them, CAR), then duty at stake descending, then file id.
- **Desk model.** `customsDesk(st, files, now, admin)`. Groups by arrival day, as today.
- **Morning e-mail.** `setDigest(on, "arrivals"|"daily")` (`registry.ts:357`): per centre of the person's scope, the counts arriving in the next 24 hours and 3 days, with a link. It never carries a file's contents.

**Screens and controls.** Customs › Pre-arrival (`customs-ui.ts` `CUSTOMS_DESK_UI`):

| Control | English | Arabic | States |
|---|---|---|---|
| Location picker | Centre: {centre} / All centres | المركز: {centre} / كل المراكز | Lists the administration's centres with each one's open count (`postCounts`). Opens on the person's own centre, or on all centres for a desk head. |
| Select | Arriving: Any time / In the next 24 hours / In the next 3 days / In the next 7 days | الوصول: أي وقت / خلال 24 ساعة / خلال 3 أيام / خلال 7 أيام | Remembered on the device. |
| Select (new) | Flow: All / Import for home use / Bonded transfer arriving / Bonded transfer leaving / Re-export / Free-zone move | نوع الحركة: الكل / استيراد للاستهلاك المحلي / نقل بالعبور الجمركي وارد / نقل بالعبور الجمركي صادر / إعادة تصدير / حركة منطقة حرة | The labels are FIL's regime names. |
| Search | File, container, bill or declaration number | رقم الملف أو الحاوية أو البوليصة أو البيان | "Look up" is disabled while the box is empty. |
| Tabs | All · Look closely · Worth a check · No signals · Reviewed · Arriving, no access | الكل · يستحق التدقيق · يستحق التحقق · لا مؤشرات · رُوجع · تصل دون إذن بالاطلاع | Each has a count. A tab is toned where files in it are still to review. |
| Sub-tabs (no access) | All · Not granted · Access withdrawn | الكل · لم يُمنح الإذن · سُحب الإذن بالاطلاع | |
| Row | File number · importer · broker, or "Self-clearance / تخليص ذاتي" · goods · origin · "Arriving at {centre} {date, time}" · leg ("Entry / دخول", "From {org} under bond / وارد بالعبور من {org}", "Clearance / تخليص", "Leaving under bond / صادر بالعبور") · top signal · duty at stake · review tick | | Opens the pack (GOV-010). |
| Checkbox | E-mail me each morning what arrives at {centre} | أرسلوا لي كل صباح ما يصل إلى {centre} | |
| Empty | Nothing here | لا شيء هنا | The Reviewed tab reads "Nothing reviewed here." |

**Edge cases.**

- An unknown ETA reads "Arrival not known" and sorts last within its level.
- When an ETA moves, the list re-ranks live.
- An ETA with a date only shows the date.

**Legal basis.**

- GCC Unified Guide, 4th edition (2025): pre-arrival clearance "according to the electronic clearance system of each customs authority".
- Dubai Notice 19/2026 on ACI, 2 to 48 hours before arrival (`research/benchmarks.md`). Sila's desk informs; customs decides in its own system.

**Size.** M.

**Dependencies.** GOV-003, GOV-005, FIL (legs, ETA per leg, regimes), DEC (the self-clearance mark), CAR (ETA times), RUL (calendar). Phase: **Core**.

**Acceptance.**

- Every listed file satisfies `customsSees` and is open at its administration's leg.
- The order is total and follows the key above.
- Each tab's count equals the length of its list under the same filters.
- A live suite on one bonded walk: two administrations' desks list the same file with their own leg and see different signals.

### GOV-005 · The UAE signal rules

**Purpose.** The fixed rules that rank a file for customs, each with its level, its reason and its law, counted the same way on the desk and in the brief.

**Who.** Sila computes them. Officers of the administration read them. They are never shown to the trade.

**Today in the code.**

- `signalsOf` (`signals.ts:118`): levels high, medium and low, each with a `why`. The kinds are check, measure, supplier, anti-dumping, overvalue, valuation, approval and notice. Duty at stake is in the deployment's currency.
- The brief's `SIGNALS` and `PROBLEMS` (`brief.ts`) name the country in their text.

Verdict: **generalise** into a registry, with AED and the new rules.

**Mechanism.**

- **Data.**
  - `SIGNAL_RULES: Record<SignalKey, { level | levelOf(file), why: MsgKey, brief: MsgKey, cites: Cite[], stake: "duty" | "none", scope: "file" | "leg" }>`.
  - A `leg` signal is raised only at the administration of that leg. A `file` signal (reuse, sanctions, the Iran suspension) is raised at every administration of the file.
- **Thresholds and windows** are pack data: `LOOK_CLOSELY`, `FAR_ABOVE`, the approval window in hours, and the re-export tolerances.
- **The rules:**

  | Key | Level | Fires when | Basis |
  |---|---|---|---|
  | `valuation` | High | A line's CIF value per kilo is under `LOOK_CLOSELY` × the benchmark (GOV-006), with duty at stake above 0 | WTO Valuation Agreement; GCC CCL Art. 26–27 |
  | `overvalue` | Medium | Far above the benchmark (`FAR_ABOVE`), not on goods of no commercial value | Same |
  | `origin` | High (claim not met) / Medium (not shown yet) | A preference is claimed (GCC, GAFTA or a CEPA, from RUL agreements) and the proof the agreement asks is missing or doesn't back it. Also free-zone goods claiming GCC origin | RUL agreements; GCC CCL |
  | `export` | High | The invoice is under the exporting country's export declaration, where one is on the file | Existing check |
  | `reuse` | High | GOV-007 | GCC CCL Art. 143 (false documents) |
  | `reexport-*`, `transit-*` | See GOV-008 | GOV-008 | GOV-008 |
  | `restricted` | High | GOV-009 | GOV-009 |
  | `sanctions` | High | A party on the file is confirmed on a list by Sila's reviewer (GOV-040, GOV-041) | Cabinet Decision 74/2020 |
  | `registry` | High | The supplier's registry record changed and nobody has cleared it | Existing |
  | `measure` | High (whole ban) / Medium (part) | A body's ban covers the goods or the origin (RUL measures; GOV-024) | The body's circular |
  | `antidumping` | Medium | A GCC anti-dumping duty in force covers the goods from this origin | GCC instruction (existing) |
  | `approval` | Medium | An approval the checklist asks is still missing within the window (hours) before arrival at the clearance centre, and no inspection is booked | RUL requirements |
  | `notice` | Low | The file reached the centre later than the centre asks (hours, GOV-017) | The centre's setting |
  | `check` | Medium / High | A check failed (RUL checks). High where it bars the goods or duty is at stake | The check's own law |

- **Stake.** Customs duty and excise as RUL's tax engine computes them, in whole dirhams. VAT is the Federal Tax Authority's and is not added to the stake.
- **Privacy.** A signal never names another trader, another file or another administration.

**Screens and controls.** The pack's Review tab, "Signals / المؤشرات" card: each row shows its text, then "Why it is listed / سبب إدراجه" (opens), then the law (opens). Levels show only as the desk's tabs. There are no other badges.

**Edge cases.**

- With no benchmark there is no `valuation` signal. The value card says why (GOV-006).
- With no CBUAE rate for a currency there is no CIF comparison, and the card says "No exchange rate for {currency}".
- A file with no shipment yet raises only the rules marked `early` (bars, bans, sanctions, the Iran suspension), as today.

**Legal basis.** As in the table. Scope §8: fixed rules that cite their law; people decide.

**Size.** M.

**Dependencies.** RUL (tax engine, agreements, measures, calendar, checks), GOV-006 to GOV-009, FIL. Phase: **Core**.

**Acceptance.**

- A guard: every `SignalKey` has a `why`, a brief name and a citation that resolves, and fires in at least one generated walk.
- No signal text carries a company that isn't on the file.
- The brief's counts are the registry's keys.
- The catalogue tests pass with `{home}` typed, never the country written as a word.

### GOV-006 · Declared value against benchmarks

**Purpose.** Compare each line's declared CIF value per kilo with UAE import prices of the same product from the same origin, for customs only.

**Who.** Sila computes it. Customs reads it, and so does Sila's admin. Traders never see the reference prices.

**Today in the code.**

- `valueReview` (`signals.ts:66`).
- `valuation.ts`: `LOOK_CLOSELY` and `FAR_ABOVE`.
- `server/src/reference/comtrade.ts`, with one reporter code written into the code (`code-server.md`).
- Benchmarks are kept out of traders' projections (`projection.ts:384-390`).

Verdict: **configure**, adding the mirror and AED.

**Mechanism.**

- **Sources, in order (pack data):**
  1. UN Comtrade imports reported by the UAE (reporter 784), by HS6 and partner, CIF.
  2. Where (1) has none: the partner's reported exports to the UAE (mirror, FOB), uplifted by the file's own CIF uplift.
  3. Where the line's country has none: all partners ("from any country", as `v.world` does today).
- **Data.** `ref_benchmarks(reporter, partner, hs6, year, flow, value_usd, kg, source, fetched_at)`. Values are converted to AED at the CBUAE rate on the file's date (RUL FX). The last three available years are used (`yearsSaid`).
- **Job.** A monthly refresh (ARC scheduler), with per-key states (`none`, `failed`, `fetching`) as today, and a status check (GOV-052).
- **Thresholds** are pack data.

**Screens and controls.** The pack, "Goods and value" tab, Value card:

- per line: "Declared {money} per kilo against {money} per kilo, UAE imports of the product from {country}, {years}";
- the state: in line / under the level worth a close look / far above;
- "What Sila compared it with / ما قارنته صلة به" opens the source and years.

**Edge cases.**

- No net weight on the invoice or the packing list: "No net weight to compare a price per kilo."
- An FOB or EXW price with no freight invoice yet: "Compared once the freight invoice is in."
- Comtrade unreachable: the last benchmark is kept with its date, and health shows the feed late.

**Legal basis.** WTO Valuation Agreement; GCC Common Customs Law Art. 26–27. The benchmark is advisory, and the customs value is decided in the emirate's system. Comtrade's coverage of reporter 784 by year: to confirm at build time.

**Size.** M.

**Dependencies.** RUL (CBUAE FX, tariff HS6 cut), ARC (feeds and scheduler). Phase: **Core**.

**Acceptance.**

- Every line with a net weight, a rate and a benchmark gets exactly one finding state.
- A projection guard: reference prices appear in no projection but customs' and Sila staff's.
- The feed's status check is green on Test.

### GOV-007 · Document reuse across files and administrations

**Purpose.** Catch a document issued for one consignment appearing on another file, in any emirate, without revealing the other file.

**Who.** Sila computes it. Customs reads it at every administration of either file. The trade sees the check on its own document, as today.

**Today in the code.**

- The check `duplicate` ("Documents reused from another file", `brief.ts` `PROBLEMS`).
- `goneWith` in `registry.ts` compares `paperNumberSql` across files for `ONCE_KINDS` (`@core/engine`), by number or by PDF.

Verdict: **generalise.**

**Mechanism.**

- **What is compared.** Documents of kinds issued for one consignment (RUL's list: invoice, packing list, certificate of origin, bill of lading, house bill, air waybill, health certificate, the MOFA attestation reference) across all files on Sila, in any administration.
- **How.** By normalised number with the same issuer, or by the same SHA-256.
- **What doesn't count:**
  - legs of the same file;
  - a re-export file linked to its inbound file (FIL);
  - invoices shipped in parts, where the parts' quantities add up to no more than the invoice (`shippedInvoice`);
  - a master bill shared by LCL files under one consolidation.
- **What customs reads.** "{document} is also on another file on Sila, registered {date}." It never shows the other file's number, administration or parties.

**Screens and controls.** A signal row (GOV-005), and the check row on the Checks tab.

**Edge cases.** A corrected version of a document on the same file is not reuse.

**Legal basis.** GCC Common Customs Law Art. 143 (false documents).

**Size.** S.

**Dependencies.** RUL (the once-kinds list), FIL (linked files and parts). Phase: **Core**.

**Acceptance.**

- Over every pair of files in the walks, the signal fires if and only if the same once-kind document is on two files not linked as legs, re-export or parts.
- No projection carries the other file's id.

### GOV-008 · Re-export and bonded-transfer signals

**Purpose.** Fixed rules for the flows the UAE adds: re-export and bonded transfer between emirates.

**Who.** Sila computes them. Customs at the administration that holds the security reads them.

**Today in the code.** Nothing. Re-export and transit regimes don't exist yet (`code-workflows.md`). Verdict: **new.**

**Mechanism.**

- **Rules over FIL's regime data:**

  | Key | Level | Fires when |
  |---|---|---|
  | `reexport-mismatch` | Medium | A re-export file's outbound lines differ from the linked inbound file's: a different HS6, a quantity beyond tolerance, or a value per unit beyond tolerance. Tolerances are pack data |
  | `reexport-controlled` | High | An outbound line is on the EOCN controlled-goods list (RUL, by HS code) and the file holds no EOCN permit |
  | `reexport-destination` | High | The destination or the consignee's country is under the Iran suspension (GOV-009), or under an arms embargo for the goods' class (RUL embargo data) |
  | `transit-overdue` | High | A bonded leg is past its deadline (FIL, per administration) without the arrival endorsement. Raised at the administration holding the security |
  | `transit-route` | Medium | The bonded leg's destination centre differs from the place of delivery on the bill of lading or the delivery order |

- **Ranking.** Leg-scoped rules count only at their own administration (GOV-005).
- **What the inbound file's pack shows.** "Re-exported: {n} of {m} lines, file {number}." The re-export file is the same importer's, so the link shows. Customs sees both only where both were shared with it.

**Screens and controls.** Signal rows; the "Route and declarations" tab (GOV-010).

**Edge cases.**

- An inbound file not on Sila: `reexport-mismatch` cannot run, and the re-export pack reads "Inbound file not on Sila."
- A deadline extended by the administration (recorded with its reference, FIL): the timer follows the new date.

**Legal basis.**

- GCC Common Customs Law Art. 143: bypassing the first port of entry is smuggling.
- EOCN control of dual-use goods (`research/legal.md`).
- Deposits and deadlines per emirate (`research/free-zones.md`).
- The re-export fraud patterns (`research/free-zones.md`, Iran, sanctions, fraud).

**Size.** M.

**Dependencies.** FIL (regimes, the linked re-export file, legs, deadlines, the deposit ledger), RUL (the EOCN list, embargo data), GOV-005, GOV-009. Phase: **Core**.

**Acceptance.**

- Each rule fires in at least one generated walk of its regime, and never on an import for home use.
- `transit-overdue` appears at exactly the administration holding the security, from the first minute after the deadline.

### GOV-009 · The Iran suspension signal

**Purpose.** Show customs any file touching Iran while the UAE's suspension of trade with Iran stands.

**Who.** Sila computes it. Every administration of the file reads it.

**Today in the code.** No such rule. The boycott requirement (`requirements.ts:176`) is reversed for the UAE by RUL. Verdict: **new.**

**Mechanism.**

- **Pack data: RUL-036's measure `ae-iran-suspension`** (kind `suspension`, `full: true`, from 2026-08-19, `when`: origin, shipped from, party or destination `IR`, `procedures: all`). This item keeps no second record of it.
- **The signal rule `restricted`** reads that measure and fires high where any field its `when` names holds the country:
  - a line's origin;
  - the country of the place of loading or transhipment (UN/LOCODE);
  - the country of a party: supplier, forwarder, bank, or consignee abroad;
  - a re-export destination.
- It is early: it fires from the file's opening.
- **The bar is RUL's.** The bar on the goods is RUL's requirement and check. This item puts the signal on the desk and counts it in the brief.
- **Why.** "The UAE suspended trade with Iran from {date}" (the measure's instrument record, RUL-036).

**Screens and controls.** A signal row.

**Edge cases.** A transhipment not stated on the documents is not inferred.

**Legal basis.** The suspension of all trade and financial transactions with Iran on 18–19 August 2026 (`research/pains.md`, citing Gulf News and MOFA). The instrument's reference: to confirm with MOFA.

**Size.** S.

**Dependencies.** RUL-036 (the measure and the bar), GOV-005. Phase: **Core**.

**Acceptance.** It fires on every walk on which RUL-036's measure holds, and on no other. Its `why` resolves to the measure's instrument record.

### GOV-010 · The file pack

**Purpose.** Customs' reading of one file at its administration: where it stands, the signals, the documents, the goods and value, the route and declarations, deposits, questions and history.

**Who.** Officers of an administration that sees the file.

**Today in the code.**

- `web/src/app/customs/pack/page.tsx`, with tabs review, documents, goods, checks, questions and history (`:44`).
- `customsFilePage` (`customs-page.ts:18`).
- `viewPack` (`registry.ts:352`, quiet).
- `WcoDownload` (the WCO data model, `wco.ts`).
- `PACK_UI` (`customs-ui.ts`).

Verdict: **generalise.**

**Mechanism.** `customsFilePage(st, s, a, admin)` gives every card of every tab with its shown-rule:

| Tab | English / Arabic | Cards |
|---|---|---|
| Review | Review / المراجعة | **Where it stands at this administration:** the leg's role and centre, arrival, this administration's declaration state (DEC), the review mark. **Signals** (GOV-005). **Approvals the goods need here:** in Core, the checklist's approvals; in Agencies, each body's state (GOV-023). **Key facts:** importer and its importer code at this administration (DEC); broker and its licence here, or "Self-clearance"; supplier; origin; mode; carrier; bill or air waybill; containers; Incoterm; value in AED; VAT treatment (reverse charge under the importer's TRN, or paid at entry; RUL) |
| Documents | Documents / المستندات | The checklist as customs uses it. The MOFA attestation state of each invoice after filing (DEC): attested with its reference, or due by {date}. Other documents sent in answer to this administration's questions |
| Goods and value | Goods and value / البضاعة والقيمة | Value and benchmarks (GOV-006); the invoice against the proforma; origin and the preference claimed (RUL agreements); the export declaration |
| Checks | Checks / الفحوصات | The file's checks as customs reads them |
| Route and declarations (new) | Route and declarations / المسار والبيانات | The legs in order: place, centre, administration, regime, ETA or ATA, the declaration at each (type, number, state), endorsements. Other administrations' legs are limited as GOV-003 sets |
| Deposits and guarantees (new) | Deposits and guarantees / التأمينات والضمانات | GOV-014. Shown where the file has a security at this administration |
| Questions | Questions / الأسئلة | GOV-013 |
| History | History / السجل | Timeline (audience `gov` and this administration), on the chain, access log |

- Header actions: "Download WCO data / تنزيل بيانات WCO" and "Mark reviewed before arrival" (GOV-011).

**Screens and controls.** As the table. Every word comes from the page model and `PACK_UI`. A card with nothing to say is not shown, and finished items collapse to one line.

**Edge cases.**

- Access is withdrawn while the pack is open: the page reloads to the number alone, reading "Access withdrawn {date}".
- The file is cancelled: "The importer cancelled this file / ألغى المستورد هذا الملف", and it leaves the desk.

**Legal basis.** As each card's own rule.

**Size.** M.

**Dependencies.** GOV-003, GOV-005, GOV-006, GOV-011, GOV-013, GOV-014, FIL, DEC, RUL, UXD. Phase: **Core**.

**Acceptance.**

- The page model is the only source of the page's words (`check-wording`).
- Each card's shown-rule holds at every step of every walk: the screen checks in the walks.
- A guard: no element of another administration's private side (GOV-003 table) is in the model.

### GOV-011 · Reviewed before arrival

**Purpose.** An officer marks a file as reviewed before its goods arrive at the administration's centre. Each administration marks its own.

**Who.** An officer of an administration that sees the file.

**Today in the code.**

- `markReviewed` and `undoReview` (`registry.ts:353-354`).
- `canReview` (`policy.ts:243`).
- `canUndoReview` (`policy.ts:245`): the same officer, the same day (`kwDay`), and the declaration not yet filed.
- `CustomsSide.reviewed`.

Verdict: **configure.**

**Mechanism.**

- **Data.** `customsBy[admin].reviewed = { by, at }`.
- **Rules.**
  - `canReview(s, admin)`: not yet reviewed at this administration ∧ not cancelled ∧ goods not arrived at this administration's leg ∧ this administration's declaration not filed (DEC).
  - `canUndoReview(s, a)`: the same officer ∧ the same calendar day in UAE time (RUL calendar, `homeDay`, which replaces `kwDay`) ∧ this administration's declaration not filed ∧ no release recorded.
- **Notices.** The importer and the broker are told "Reviewed by {org} before arrival". There is no e-mail.
- **Ledger.** One event, with `audience: "gov"` and `admin`.

**Screens and controls.**

| Control | English | Arabic | States |
|---|---|---|---|
| Button | Mark reviewed before arrival | تعليم الملف كمراجَع قبل الوصول | Disabled with the reason: "The goods have arrived / وصلت البضاعة", "The declaration is filed / قُدّم البيان", or "Reviewed by {person} {date} / رُوجع من {person} في {date}" |
| Button | Take back the review mark | سحب علامة المراجعة | Shown only to the officer who marked it, on the same day |

**Edge cases.** On a bonded file, each administration marks its own leg.

**Legal basis.** Scope §6: the customs pre-arrival desk is in.

**Size.** S.

**Dependencies.** GOV-003, DEC. Phase: **Core**.

**Acceptance.**

- Each review mark sits at exactly one administration.
- The brief counts only reviews made before that administration's arrival (GOV-015).
- Walks cover marking, undoing the same day, and an undo refused the next day.

### GOV-012 · Look-up and verification by any number

**Purpose.** An officer types any number, or pastes a fingerprint, and finds the files their administration sees that carry it, and the documents registered on Sila under it.

**Who.** Officers. The agency desks use the same look-up (GOV-023).

**Today in the code.**

- `lookupPage` (`lookup.ts:27`).
- `carries` matches the file id, the invoice, bill of lading, air waybill, road consignment note, delivery order, container, plate, the declaration's temporary and final numbers, and every document number.
- `registered` matches by number or fingerprint.
- `lookupFiles` (`projection.ts:142`).
- `/customs/lookup` and the desk's quick look-up.

Verdict: **generalise.**

**Mechanism.**

- **Numbers matched.** Each number is normalised by `paperNumber`:
  - the file number;
  - master and house bills of lading; air waybill and house air waybill; road consignment note;
  - container; truck plate;
  - delivery order (CAR);
  - the MPCI filing reference (CAR);
  - every declaration number at any administration on the file (DEC);
  - invoice; certificate of origin; the MOFA attestation reference;
  - any certificate's number;
  - the receipt number of a customs deposit (FIL);
  - a SHA-256.
- **Scope.** Files `customsSees` allows (GOV-003). A document registered under the number on a file not sent to this administration shows as "Registered on Sila. File not sent to {org}", with the document's name, its issuer and the day. The file itself is not shown.
- **Audit.** Each look-up is written to the officer's activity and to the administration's access log as "Looked up {number}".
- **Rate limit.** Per seat, the server's `LIMITS` (ARC).

**Screens and controls.** Customs › Look up:

- Search box "File, container, bill or declaration number / رقم الملف أو الحاوية أو البوليصة أو البيان".
- "Look up / بحث", disabled while empty.
- Results: "{n} files carry this number", then the file rows, then "Registered on Sila" rows.
- Empty: "No file sent to {org} carries this number."

**Edge cases.** A number on files at two administrations: each sees only its own.

**Legal basis.** Scope §6. The GCC Unified Guide (2025) allows electronic documents if originals are kept and produced on request.

**Size.** S.

**Dependencies.** GOV-003, DEC (declaration numbers), CAR (MPCI reference, delivery order), FIL (receipt numbers). Phase: **Core**.

**Acceptance.**

- A file is returned if and only if `customsSees` holds and the file carries the normalised number.
- A registered document never returns a file id the viewer can't see.
- Each number type recorded in a walk is found by every administration that sees the file, and by no other.

### GOV-013 · Questions and document requests to the broker or importer

**Purpose.** Customs asks a question, or asks again for documents, on a file. The answer comes back to the administration that asked.

**Who.**

- An officer of an administration that sees the file (and an agency, in GOV-023) asks.
- The file's broker and the importer answer. Under self-clearance (DEC), the importer alone answers.

**Today in the code.**

- `askQuestion` and `askDocuments` (`registry.ts:355-356`; workspaces customs and agency). `askDocuments` takes an optional due day.
- `replyQuestion` (`:212`) and `answerQuestion` (`:209`).
- `Question` on `CustomsSide`.
- `canAnswerQuestion` and `canReplyQuestion` (`policy.ts`).
- The `/customs/questions` page.
- `passOn` lets the importer pass a request on to its supplier.

Verdict: **configure.**

**Mechanism.**

- **Data.** `Question.org` is the asking administration's organisation, so the reply goes back there alone (`answersFor`, `gov.ts`). New: `Question.by?: string`, a date and time to reply by.
- **Commands.**

  | Command | Inputs | Rule |
  |---|---|---|
  | `askQuestion` | `(file, text: Bi, docType?, by?: iso)` | `customsSees` (or `agencyActs`) |
  | `askDocuments` | `(file, [{ type, text }], by?: iso)`, extended to a date with time | Same |
  | `replyQuestion` | `(file, question, text, doc?)` | `canReplyQuestion` (as today) |

- **Checklist.** Each document asked becomes one checklist item. The importer decides who sends it, as today.
- **Reminders.** The daily round (`remindDue`) tells the importer and the broker when 24 hours are left and when the time has passed. Reminders are hours-aware (ARC scheduler).
- **Ledger.** Asked and answered, as events (`audience: "gov"`, `admin`).

**Screens and controls.** The pack's Questions tab and Customs › Questions (`customs-ui.ts`):

| Control | English | Arabic | States |
|---|---|---|---|
| Button | Ask a question | طرح سؤال | Opens the form |
| Button | Ask for documents | طلب مستندات | Opens a picker from the library (one name per document) |
| Field | Question | السؤال | Required |
| Field | Reply by (date, time) | الرد قبل (التاريخ والوقت) | Optional. It can't be in the past |
| Button | Send | إرسال | Pending, then done. An error shows its message |
| Tabs (Questions page) | Waiting for reply · Answered | بانتظار الرد · تمت الإجابة | With counts. A centre filter |
| Badge | Overdue | متأخر | Real status only: past the reply-by time with no answer |

**Edge cases.**

- A cancelled file: the question closes (`canAnswerQuestion`).
- A broker's appointment ended: the importer answers.

**Legal basis.** GCC Common Customs Law Art. 127: customs may access records.

**Size.** S.

**Dependencies.** GOV-003, DEC (self-clearance), RUL (calendar). Phase: **Core**.

**Acceptance.**

- Every question belongs to one administration and is read only there and on the file's importer side.
- Reminders fire at the hours stated, over every walk that has a reply-by time.

### GOV-014 · Deposits, guarantees and proof of exit, as customs sees them

**Purpose.** Customs sees, at its administration, the deposits and guarantees a file lodged with it (FIL-008's securities: cash deposit, bank or documentary guarantee, undertaking, standing cover), their deadlines, the evidence received and how they closed. Customs decides the refund in its own system.

**Who.** Officers of the administration holding the security. The broker or importer records each step (FIL). An officer may record the administration's decision.

**Today in the code.** Nothing. A customs bank guarantee is not possible, and the `GUARANTEE` document type is "not carried yet" (`code-workflows.md`). Verdict: **new.** This is a view on FIL's ledger.

**Mechanism.**

- **Data: FIL-008's `Security`.** This item reads the ledger as FIL defines it and adds nothing to its shape: kinds `deposit`, `bank_guarantee`, `standing`, `documentary`, `undertaking`, `credit_facility`, `waived_by_notice`, `none_required`; states `required` → `lodged` → `claimed` → `refunded`, or `lodged` → `released` | `forfeited` | `applied`, or `closed_none`; amounts in fils; each step a record with the administration's reference. The deadlines that close a suspense procedure are FIL's obligations (`transit_limit`, `arrival_proof`, `exit_proof`, `certificate_return`: FIL-028), on RUL-051's periods (for example: Dubai 45 days plus 45 with a fine; RAK 30 days to return the exit/entry certificate; Sharjah one month; transit up to 90 days). An administration's extension is FIL-006's `recordExtension`.
- **This item adds:**
  - the customs seat to FIL's rules `canRecordSecurity` and `canRecordObligation`, so an officer may record the administration's own act on its desk (`recordRefunded`, `recordSecurityReleased`, `recordSecurityForfeited`, `recordExtension`), allowed where `customsSees` ∧ the security's `admin` is the officer's organisation (ARC-004);
  - the desk view;
  - the brief's figures.
- **Timers.** FIL-029's reminders tell the importer and broker. Customs reads a security as overdue once its obligation's due has passed (signal `transit-overdue`, GOV-008).

**Screens and controls.**

- The pack's "Deposits and guarantees" tab: one row per security, showing kind, amount in AED, basis, lodged, the obligation's due, evidence (each with its reference), state, and the decision with the administration's reference.
- A new desk tab, "Deposits / التأمينات": the administration's open securities, overdue first, then by due. Filters: Centre; Kind (All / Cash deposit / Bank guarantee / Documentary guarantee / Undertaking / Standing cover / "الكل / تأمين نقدي / ضمان بنكي / ضمان مستندي / تعهد / ضمان عام" (AR to confirm for standing cover)); State.
- Button "Record the administration's decision / تسجيل قرار الإدارة": a form with Decision (Refunded / Released / Forfeited / Extended / "رُدّ / أُفرج / صودر / مُدّد"), Reference (required), Date (required, not in the future) and New deadline (for Extended).

**Edge cases.**

- Evidence from another administration (an arrival endorsement) shows its reference and date only.
- A security with no evidence after the grace period: "Past the deadline and its grace period / تجاوز المهلة وفترة السماح". Customs decides.

**Legal basis.**

- Scope §4: deposits and guarantees through to their refund or release.
- `research/free-zones.md`: 5% deposits; the Dubai 10–50% deductions and the 120-day rejection (tiers unconfirmed); RAK's 30 days; Sharjah's one month.

**Size.** M.

**Dependencies.** FIL (the ledger and its commands), DEC, GOV-003, GOV-008. Phase: **Core**.

**Acceptance.**

- Each open security appears on exactly one administration's Deposits tab.
- No security reaches `refunded`, `released` or `forfeited` without the authority's reference (a guard on the state machine).
- Walks cover every kind × every closing state.

### GOV-015 · The monthly integrity brief per administration

**Purpose.** Each month, each administration gets a sealed brief of what the files that reached it showed: problems caught, signals, deposits, notice given and stages. It also has a live page.

**Who.**

- Desk heads read the whole administration.
- Centre heads read their centre's section.
- Sila makes the brief (system).

**Today in the code.**

- `briefOf` (`brief.ts:73`).
- `makeBriefs` (`server/src/ops/briefs.ts:22`): per `POSTS` entry with a head; a PDF (`pdf/brief.ts`), sealed; `recordBrief` (`registry.ts:289`) into the ledger.
- `Brief { post, month }` (`types.ts:230`).
- `/customs/brief`, with tabs overview, files, problems and months.
- `PROBLEMS` and `SIGNALS` name the country.

Verdict: **generalise.**

**Mechanism.**

- **Data.** `Brief { id, admin, month, at, figures, pdf, centres: Record<PostId, BriefFigures> }`. `briefId(admin, month)`.
- **Figures.** The existing ones (files, reviewed, notice, problems, signals, stake in AED, origins, products, invoices by verified suppliers, stages), plus:
  - files by flow (FIL regimes);
  - files by entry route: direct, or bonded from {administration};
  - securities lodged, closed and overdue, and the AED open (GOV-014);
  - questions asked and answered, and the median reply in hours;
  - obligations after filing that are past due: MOFA attestation and supporting documents (DEC).
- **Job.** `makeBriefs` loops over administrations, with desk heads found through each administration's organisation (its id is the administration's, ARC-004). The month is counted in UAE time. It is made once (idempotent by id), and the PDF is sealed (GOV-046), its fingerprint in the ledger (GOV-047).
- **Notices.** The desk heads read "The {month} brief is ready."
- **Ledger.** The brief's fingerprint.

**Screens and controls.** Customs › Integrity brief (`BRIEF_UI`):

- Tabs: Overview · Files sent in · Problems and signals · Deposits (new) · Monthly briefs ("نظرة عامة · الملفات المرسلة · المشكلات والمؤشرات · التأمينات · التقارير الشهرية").
- Centre filter: All centres / each centre.
- Buttons: "Print / طباعة" and "Save as PDF / حفظ بصيغة PDF". "Preparing…" while the PDF is fetched, and on failure "The PDF couldn't be fetched. Try again."
- Empty: "No monthly brief yet."
- Seen by heads only. An officer reads "The brief is for the heads of the administration."

**Edge cases.**

- A month with no files: no brief.
- An administration with no head yet: none is made, and health lists it (GOV-052).

**Legal basis.** Scope §6: analytics and the integrity brief, in, per emirate administration.

**Size.** M.

**Dependencies.** GOV-001, GOV-003, GOV-005, GOV-014, FIL, DEC, GOV-046. Phase: **Core**.

**Acceptance.**

- The live page and the PDF compute the same figures with one function (`check-facts`).
- Every brief's fingerprint is in the ledger.
- The figures count only files visible to that administration (a guard).
- A live suite: a head opens the brief and the centre filter.

### GOV-016 · Officers and access: heads, officers, join links

**Purpose.** Who works at each administration, how colleagues join, and the log of what each officer opened.

**Who.** Officers, centre heads, desk heads. Sila staff add the first head (GOV-001).

**Today in the code.**

- `/customs/officers`: tabs officers, activity and log for heads; `JoinCards` and `TeamCard`.
- `openJoinLink`, `closeJoinLink`, `askToJoin` and `decideJoin` (`registry.ts:442-445`).
- `customsHead` (`policy.ts:509`), `joinLinkOpen` (`:514`), `canOpenJoinLink` (`:516`), `canCloseJoinLink` (`:518`), `canDecideJoin` (`:523`).
- `JoinLink.domain` is optional (`types.ts:237`).
- `ACCESS.customs` (`roles.ts`): "Officer" and "Head of post".
- `/api/customs/join-link` and `/join`.

Verdict: **configure.**

**Mechanism.**

- **Roles.**

  | Role | English | Arabic | What they do |
  |---|---|---|---|
  | Officer | Officer | موظف جمركي | Looks up, reviews, asks |
  | Centre head | Head of centre | رئيس المركز | Also sets the centre's settings, decides who joins, gives and removes access, and reads the centre's brief |
  | Desk head | Head of the pre-arrival desk | رئيس مكتب ما قبل الوصول | As a centre head, for every centre of the administration |

  A person's job title is their own text, as the administration gives it.
- **Join links.**
  - Any officer makes one, valid for 1 to 30 days.
  - In the UAE the domain is **required**: one of the administration's `domains`.
  - The asker confirms their address with an e-mailed code (`askToJoin`, system).
  - A head of the same administration approves or refuses once (`decideJoin`), choosing where to place the person: one of the administration's centres, or none.
- **Access.**
  - A head changes others' access, never their own (`setAccess`, `othersSeat`).
  - A head removes an officer (`removeMember`).
  - The last head can't remove their own access.
- **Second factor.** A second factor at sign-in is required for every customs and agency seat (ARC).
- **Logs.**
  - The access log: every pack opened and every look-up, with who and when.
  - The activity tab: per officer this month, files opened, reviewed, and questions asked.

**Screens and controls.** Customs › Officers and access (`OFFICERS_UI`):

| Control | English | Arabic | States |
|---|---|---|---|
| Tabs (heads) | Officers · Activity · Access log | الموظفون · النشاط · سجل الاطلاع | An officer who isn't a head sees the Officers card only |
| Card | Invite colleagues | دعوة الزملاء | |
| Select | Valid for: 1 / 7 / 14 / 30 days | صالح لمدة | |
| Select | E-mail domain | نطاق البريد | Lists the administration's domains. Required |
| Buttons | Make a link · Copy link · Send by e-mail · Switch off | إنشاء رابط · نسخ الرابط · إرسال بالبريد · إيقاف | "Switch off" shows for the link's maker, or for a head |
| Ask row | {name} · {email} · {title} · asked {date} | | Shown to heads |
| Select | Place at: {centres} / No centre | التعيين في: {centres} / دون مركز | |
| Buttons | Approve · Refuse | قبول · رفض | Once |
| Team row | Name · title · centre · access | | |
| Buttons | Give head access · Remove head access · Remove | منح صلاحية الرئيس · سحب صلاحية الرئيس · إزالة | Disabled on one's own row, reading "Nobody changes their own access" |

**Edge cases.**

- An expired link: the join page reads "This link has ended / انتهت صلاحية هذا الرابط".
- An address outside the domain is refused when the person asks.
- When the last head leaves, Sila staff add the next one on a new letter.

**Legal basis.** Scope §6. Who may nominate and approve officers is each administration's: to confirm with each.

**Size.** M.

**Dependencies.** GOV-001, ARC (sign-in, second factor). Phase: **Core**.

**Acceptance.**

- An officer belongs to exactly one administration.
- An ask is decided once, by a head of the same administration.
- The join route refuses any address outside the administration's domains (a guard over the route).
- A live suite: an officer joins from a link, the head approves, and the new officer's desk shows only their own administration.

### GOV-017 · Centre settings

**Purpose.** A centre's notice before arrival, and the document rules in force there, read-only.

**Who.** A head of that centre, or a desk head of its administration.

**Today in the code.**

- `/customs/post`: notice in days (0 to 30) and rules by layer.
- `setPostConfig` (`registry.ts:360`), which reloads the post's open files.
- `headsPost` (`policy.ts:227`).
- `postPage` (`post-page.ts:13`).

Verdict: **generalise** to hours, and to rules per administration.

**Mechanism.**

- **Data.** `Post config { noticeHours: 0..720, by, at }`. An administration-wide default can be set by a desk head.
- **Command.** `setPostConfig(centre, { noticeHours })`. Rule `headsCentre(st, a, centre)` = admin ∧ (the person's centre is this one, or the person has no centre at the same administration).
- **Effect.** The `notice` signal (GOV-005) compares the hours between `reachedAt` and the ETA at the centre. The centre's open files are reloaded.
- **Rules shown.** Those in force at the centre, from RUL: the administration's requirements, the centre's modes and zone. Each is shown with its source. Sila writes rules from the law, and they are read-only here.

**Screens and controls.** "Centre settings / إعدادات المركز":

- Tabs: Overview, then one tab per rule layer.
- Notice card: "Hours before arrival a file should reach the centre / عدد الساعات قبل الوصول التي ينبغي أن يصل فيها الملف إلى المركز". A number field with the placeholder "None / لا شيء". Disabled for anyone who isn't a head of this centre.
- Rules card: layers with counts. Each rule shows its name, when it applies, its note and its source.

**Edge cases.** 0 means none, and no file is flagged.

**Legal basis.** No rule sets a pre-arrival notice; each administration sets its own. Dubai's ACI asks for 2 to 48 hours (Notice 19/2026).

**Size.** S.

**Dependencies.** GOV-001, RUL. Phase: **Core**.

**Acceptance.**

- The `notice` signal fires if and only if the hours from reaching the centre to arrival are fewer than the centre's setting.
- Only heads of that centre or of its administration can set it: a policy guard over every seat in the walks.

### GOV-018 · After-filing records from the customs desk

**Purpose.** An officer may record, with the reference from the emirate's system, the examination result or the release of a declaration filed at their administration. The broker usually records these (DEC).

**Who.** An officer of the administration where the declaration was filed.

**Today in the code.**

- `recordAfterFiling` (`registry.ts:349`; customs and broker).
- `canRecordAfterFiling` (`policy.ts:315`), behind `afterFilingOn()`, which is off (`env.ts:77`).
- `actions.ts:6989`: the date is not in the future and is on or after filing; a result is required.

Verdict: **configure.** `afterFiling` is on in the UAE (scope §4). `recordAfterFiling` becomes DEC-013's `recordDeclarationStatus`; examination and release are two of its status kinds.

**Mechanism.**

- Command: DEC-013's `recordDeclarationStatus(file, decl, status, { on, ref, note, amount })`. This item adds the customs seat to its rule `recordsDeclarationStatus`: `customsSees` ∧ the declaration is at the seat's administration ∧ state `filed`.
- The status is one of the profile's statuses (DEC-002, DEC-013), for example `inspected_matches`, `inspected_differs`, `released`. The reference is required from a customs seat for every kind.
- The days are in UAE time.
- Ledger: an event with `audience: "gov"` and the administration.

**Screens and controls.** On the file pack's declarations section (UXD-046), on this administration's declaration row: "Record a status / سجّلوا حالة البيان", DEC-013's form (status from the profile's list, day, reference, note where the kind requires it).

**Edge cases.** A record already made by the broker: the button is hidden and the line shows "{org} recorded {date} · {ref}".

**Legal basis.** The decision is the administration's own; Sila records it with its reference (the principle).

**Size.** S.

**Dependencies.** DEC (declarations and their records), GOV-003. Phase: **Core**.

**Acceptance.**

- Every after-filing record names exactly one declaration, which is at the recorder's administration.
- No record is in the future (a guard).

---

## B. The federal layer

### GOV-019 · The federal layer: ICP and NAIC

**Purpose.** Give the federal bodies exactly what a federal instrument gives them, and nothing by default.

**Who.**

- ICP: the Federal Authority for Identity, Citizenship, Customs and Port Security, "الهيئة الاتحادية للهوية والجنسية والجمارك وأمن المنافذ".
- NAIC: its pre-loading centre (MPCI). Its Arabic name is to be taken as NAIC publishes it.

**Today in the code.** No federal organisation kind exists. Verdict: **new.**

**Mechanism.**

- **Data.** ICP and NAIC are organisations of kind `customs` whose pack record has `kind: "federal"` (RUL-002; ARC-004, ARC-011), with ids `icp` and `naic`. Their seats work in the federal workspace (`/federal`, UXD-048).
- **Access is data per instrument.**
  - The organisation's `grants: Grant[]` (ARC-004): `{ sees: "aggregate" | "files", instrument: { ref, date, url? }, what?, from, until? }`. No grant means none.
  - The default is `none`. The federal seat sees an empty desk that reads "Sila shows ICP what a federal instrument provides. None is recorded."
  - `aggregate`: a federal brief across administrations of counts only (no files, no company names), from the same figures as GOV-015. It is made only where the instrument provides it and each administration's figures are covered by it.
  - `files`: not designed until an instrument names the fields.
- **NAIC** gets the MPCI filings through the MPCI exchange (CAR). It needs no desk: NAIC's own portal handles registration and monitoring (`research/benchmarks.md`).
- **Rule.** `federalSees(st, a, grant)` reads the organisation's `grants` only.

**Screens and controls.** A federal seat sees the desk shell with the empty state above. Where `aggregate` is recorded, it sees a "Federal brief / التقرير الاتحادي" page with the same tabs as GOV-015, minus files and deposits.

**Edge cases.** An instrument is withdrawn: its scope ends that day, and every federal projection drops it.

**Legal basis.**

- Decree-Law 14/2021: ICP's Art. 5 powers (national database, risk rules, statistics) are exercised "in coordination with" the local bodies.
- MPCI under the NAIC instruments (Decree-Law 22/2018, Res. 15/2019, Cabinet Res. 23/2023, per `research/benchmarks.md`).
- What ICP may receive from a private platform: to confirm with ICP.

**Size.** M.

**Dependencies.** GOV-003, GOV-015, CAR (MPCI), ARC. Phase: **Core** (design and default none).

**Acceptance.**

- A federal seat's projection is empty unless its organisation's `grants` name an instrument.
- With `aggregate`, the projection holds no file id and no company (a guard).

---

## C. Agency desks (after the commercial core)

The documents an agency's law asks of the trader are on the checklist from Core: RUL's requirements and agency map. What follows is the agencies' own desks. They open only once a body agrees in writing (GOV-020), and they are free.

### GOV-020 · Agency bodies as organisations, with a switch per body

**Purpose.** Each UAE body that approves goods is its own organisation on Sila, federal or emirate. Each desk is switched on only with that body's written agreement.

**Who.** Sila staff (`companies`) add the bodies. Each body's inspectors and heads work in the agency workspace.

**Today in the code.**

- `Org.agencies?: number[]`: an agency keyed to the tariff's per-line agency numbers (`types.ts`).
- `BODIES` and `authority()` (`law.ts:48`, `:141`).
- `addOrg` with `{ kind: "agency", body, email }` (`registry.ts:413`).
- `env.agencyDesks: Record<string, "preview"|"act">` (`env.ts:72`), plus the switches `agencies`, `agenciesAct`, `agencyPreview` and `agencySideShared`.
- `deskOn`, `deskActs` and `deskPreview` (`env.ts`).

Verdict: **generalise.** The UAE tariff carries no agency numbers (`code-workflows.md`, risk 7), so a body is keyed by its pack body id.

**Mechanism.**

- **Data.** `Org { kind: "agency", body: BodyId, jurisdiction: { level: "federal" | "emirate", emirates?: string[] } }`: ARC-004's `jurisdiction` (emirates as ISO 3166-2:AE codes, each mapped to its administration through RUL-002).
  - A federal body (MOCCAE, MoIAT, EDE) has one organisation acting in every emirate.
  - An emirate body (a municipality's food control) has one organisation per municipality.
  - `Org.agencies` (numbers) is retired in the UAE pack.
- **The UAE bodies with a desk design (GOV-022):**

  | Body | English | Arabic | Level |
  |---|---|---|---|
  | Dubai Municipality, Food Safety Department | Dubai Municipality | بلدية دبي | Emirate (Dubai) |
  | ADAFSA | Abu Dhabi Agriculture and Food Safety Authority | هيئة أبوظبي للزراعة والسلامة الغذائية | Emirate (Abu Dhabi) |
  | Sharjah City Municipality, Food Control | Sharjah City Municipality | بلدية مدينة الشارقة | Emirate (Sharjah) |
  | Ajman Municipality | Ajman Municipality and Planning Department | دائرة البلدية والتخطيط - عجمان | Emirate (Ajman) |
  | RAK Municipality, Public Health (Food Control) | Ras Al Khaimah Municipality | بلدية رأس الخيمة | Emirate (RAK) |
  | Umm Al Quwain and Fujairah food control | As each municipality publishes it | As published | Emirate. The body is to confirm |
  | MOCCAE | Ministry of Climate Change and Environment | وزارة التغير المناخي والبيئة | Federal |
  | MoIAT | Ministry of Industry and Advanced Technology | وزارة الصناعة والتكنولوجيا المتقدمة | Federal |
  | EDE | Emirates Drug Establishment | مؤسسة الإمارات للدواء | Federal |

- **Bodies with no desk.** Their permit is a checklist document only (RUL): TDRA, MOI, EOCN, FANR, and in Dubai the cosmetics registration (Montaji) and alcohol (Dubai Police).
- **Switch.** `agencyDesks[body]`: `"preview"` (sees its files, view only) or `"act"`. It is set only on the body's written agreement, recorded as `Org.agreement { ref, on, file }`.
  - `deskOn(body)` and `deskActs(body)` keep their meaning.
  - While a body is off, the trade's path waits on nothing at that body: today's rule, `env.ts:41-71`.
- **Commands.** `addOrg` is extended with `{ kind: "agency", body, emirates, email, domains }`. `editOrg` sets the agreement.

**Screens and controls.** Admin › Organisations › "Add agency":

- Body: a select from the pack.
- Emirates: preset for an emirate body.
- Contact e-mail.
- Official domains.
- Agreement: reference, date, file. Required before the desk is set to Preview or Act.
- Desk: Off / Preview / Act ("متوقف / معاينة / فعّال").

**Edge cases.** A body that merges or is renamed: the pack's body record changes. The organisation stays, and the history keeps the old name.

**Legal basis.** The approving agencies (`research/legal.md`): MOCCAE (Federal Law 6/2025, 7/2025), EDE (medicines), MoIAT (ECAS, EQM, halal), TDRA, MOI, EOCN, FANR. Food is federal law but inspected locally (Federal Law 10/2015): Dubai Municipality, ADAFSA, Sharjah Municipality and others (`research/emirates.md`).

**Size.** M.

**Dependencies.** RUL (bodies and the agency map), GOV-049. Phase: **Agencies**.

**Acceptance.**

- No desk reads "preview" or "act" without an agreement on its organisation (a guard).
- With every desk off, every walk's trade path is the same as with no agencies on Sila: today's rule, kept as a property.

### GOV-021 · Routing from post to emirate to agency

**Purpose.** Decide which body's desk gets a file's goods. Food goes to the food control of the emirate where the goods are cleared for home use. Plants, animals, conformity and medicines go to the federal body.

**Who.** Sila computes it from the file and the pack.

**Today in the code.**

- `agenciesOf` (`agency.ts:98`) reads the tariff's agency numbers per line.
- `forAgency` and `agencyGoods` (`agency.ts:110`, `:117`).
- `lawAsks` (`gov.ts`).

Verdict: **generalise** (`code-screens.md`: "Agency routing post → emirate → agency, M").

**Mechanism.**

- **Data (pack).** `agencyRoutes: [{ scheme: "food" | "vet" | "plant" | "conformity" | "medicines" | …, body, level, emirates?, posts?, zones?, leg: "entry" | "clearance" }]`.
- **Rule.**
  - A line's scheme comes from RUL's requirements (the requirement's issuer).
  - The deciding body is the route whose emirate is the administration of the file's `leg` for that scheme.
  - Food is decided at **clearance**: the leg where the goods enter home use.
  - A federal body is decided at the entry leg, unless its route says otherwise.
- **Result.** `deciders(st, s)` (`agency.ts:126`) returns `{ body, org, leg, lines[] }`. `customsBy[admin].agencies` lists the bodies the file reached at each administration.
- **Transfers between emirates.** Food landed in emirate A and cleared in emirate B. The food-transfer certificate rule fires (RUL requirement, GOV-025), and the desk of B's food control gets the file.

**Screens and controls.** None of its own. The file's "Approvals" card (UXD) and the customs pack's approvals card show each line's deciding body.

**Edge cases.**

- A free-zone move (FIL): the routes may name zones where the food rule does not apply until the goods leave for the mainland. That is pack data, to confirm per zone.
- A line with no route: "No body on Sila decides this here." The checklist's document still applies.

**Legal basis.** Federal Law 10/2015: food is federal law, inspected locally. ZAD handles national registration and transfers between emirates (`research/emirates.md`).

**Size.** M.

**Dependencies.** RUL (requirements, the agency map, zones), FIL (legs, regimes), GOV-020. Phase: **Agencies**.

**Acceptance.**

- Every line whose requirement names an issuing body has exactly one deciding body per leg role.
- Walks with food cleared in another emirate route to that emirate's body.

### GOV-022 · Desk records for the UAE bodies

**Purpose.** Each UAE desk as data: what it reads, the plans its law allows, the rules that choose a plan, its checks, its decisions in its own terms, and where it decides.

**Who.** Sila writes them from each body's law. The bodies' desks run on them.

**Today in the code.**

- `DESK` (`desk.ts:92`): six records (food, conformity, veterinary and agricultural quarantine, medicines, chemicals, telecom), each citing its law.
- `agency.ts` runs any desk from its record: `agencyScope`, `suggestPath` (`:730`), `agencyChecks` (`:559`), the outcomes.
- `AGENCY_PATHS` (documents, inspection, sample, quarantine) and `OUTCOMES` (`types.ts:1741`).

Verdict: **configure.** The model stays; the UAE records are new data.

**Mechanism.**

- **One `Desk` record per UAE scheme and body:**

  | Record | Scheme | `uses` (beyond invoice and packing list) | Paths | Law (to cite) |
  |---|---|---|---|---|
  | Municipal food control (one per municipality; ADAFSA in Abu Dhabi) | `food` | Health certificate, halal certificate, certificate of origin, product registration, laboratory report, delivery order | Documents · Inspection · Samples | Federal Law 10/2015 and each body's own regulation (RAK: Law 2/2019) |
  | MOCCAE veterinary | `quarantine` | Import permit, veterinary health certificate | Documents · Inspection · Samples · Quarantine | Federal Law 6/2025 |
  | MOCCAE agricultural | `quarantine` | Import permit (issued before shipment), phytosanitary certificate | Documents · Inspection · Samples | Federal Law 7/2025 |
  | MoIAT | `conformity` | ECAS certificate of conformity, EQM, halal certificate (where the goods need one) | Documents · Inspection | ECAS and EQM rules |
  | EDE | `medicines` | Import permit (valid 60 days) | Documents · Inspection | EDE's rules (`research/emirates.md`: permit valid 60 days; clearance 2 days, AED 100) |

- **Outcomes.** Each desk's outcomes are named in the body's own terms, from its published procedure, as data. The generic `OUTCOMES` keys stay. A name not yet taken from the body's text reads "Released / Refused" until confirmed, and every specific name is to confirm with the body.
- **Plan rules** (`Step`) cite the article that sets them. A step whose article Sila has not read is not written.
- **Checks** (`DeskCheck`):
  - `in-force`: the permit is valid on the arrival date;
  - `before-shipping`: a MOCCAE permit issued before the shipment date;
  - `covers-batches`: the health certificate covers the packing list's batches;
  - `on-file`.
  - Each cites its rule.

**Screens and controls.** None of its own. GOV-023 reads the records.

**Edge cases.** A body whose procedure is not yet in Sila's corpus: its desk record has no plan steps. `canPlanAgency` is false (`policy.ts:323`), and the desk records outcomes only.

**Legal basis.** As the table. Every value not settled by the research is to confirm with the body.

**Size.** L: the content, its law corpus entries (RUL), and the walks per desk.

**Dependencies.** RUL (law corpus, requirements), GOV-020, GOV-021. Phase: **Agencies**.

**Acceptance.**

- The existing guard holds for every UAE desk record: every step and check cites an article that resolves.
- Every outcome has a name in English and Arabic.
- Each record's plan is reached in at least one walk.

### GOV-023 · The agency desk and the agency file

**Purpose.** A body's inspectors see the files whose goods are theirs. They:

- check the certificates;
- plan the check on arrival;
- record the booking made in their own system, then the samples, results and outcome, each with the body's reference.

**Who.** Inspectors and the head of a body (agency workspace).

**Today in the code.**

- `/agency`: tabs to do, planned and finished (`agency/page.tsx:70`).
- `/agency/file`: tabs review, documents, goods, questions and history (`agency/file/page.tsx:28`).
- `viewAgencyFile`, `markAgencyChecked`, `planAgency`, `recordSample`, `recordResults` and `recordOutcome` (`registry.ts:365-370`).
- `agencySees` (`policy.ts:318`), `agencyActs` (`:321`), `canPlanAgency` (`:323`), `canRecordSamples` (`:327`), `canRecordResults` (`:329`).
- `AgencySide` (`types.ts:843`).
- `deskTab` (`agency.ts:256`).
- A refusal goes on the supplier's record (`Org.refused`).

Verdict: **configure.**

**Mechanism.**

- **Visibility.** `agencySees`: the body is a decider on the file at one of its emirates (GOV-021) ∧ the file reached it (consent for that administration ∧ documents its desk uses sent) ∧ not cancelled. The projection scope is `$1 = any(agency_orgs)`, where `agency_orgs` is filled from the deciders (ARC).
- **Commands (unchanged names; new or changed arguments marked):**

  | Command | Inputs | Rule | State change |
  |---|---|---|---|
  | `viewAgencyFile` | `(file)` | `agencySees` | `views` (quiet) |
  | `markAgencyChecked` | `(file)` | `agencyActs` | `checked` |
  | `planAgency` | `(file, path, { on, place, ref?, units?, inspector?, cold?, until? })` | `canPlanAgency` | `plan`, `booked`. `on` becomes a date and time |
  | `recordSample` | `(file, { line, batch?, qty, seal, drawnBy, on, lab })` | `canRecordSamples` | `samples[]` |
  | `recordResults` | `(file, sample \| null, report, on, [{ test, pass }])` | `canRecordResults` | `results[]` |
  | `recordOutcome` | `(file, kind, ref, note?)` | `agencyActs` ∧ the goods arrived | `outcome`. A refusal is added to the supplier's `refused` |

- **The reference.** Every booking and outcome carries the body's own reference (required for an outcome). Sila never shows itself granting the release.
- **What the trade sees.** The importer, its broker and the customs of that administration see the plan, the booking and the outcome only where `sideShared(body)` is on (`env.agencySideShared`, per body in the UAE). Otherwise they stay on the agency's desk.
- **Places.** These are the centre's inspection yards and the importer's warehouse, from pack data per centre (`PLACES`, `agency.ts:86`, becomes per centre).
- **Ledger.** Events with `audience: "desk"`, or `"gov"` where shared.

**Screens and controls.**

| Screen | Control | English | Arabic | States |
|---|---|---|---|---|
| Desk | Tabs | To check and plan · Planned · Decided | للفحص والتخطيط · مخطط لها · صدر القرار | In preview: "Arriving · Arrived · Decided" |
| Desk | Filters | Emirate (federal bodies) · Centre · Arriving | الإمارة · المركز · الوصول | |
| File | Tabs | Review · Documents · Goods · Questions · History | المراجعة · المستندات · البضاعة · الأسئلة · السجل | Questions show only where the desk acts |
| File | Button | Mark the documents checked | تعليم المستندات كمفحوصة | Once |
| File | Select | Plan: Document check / Inspection / Samples for the laboratory / Quarantine | الخطة: فحص المستندات / معاينة / عينات للمختبر / حجر | Only the plans the desk record allows, with Sila's suggestion and its reason (`suggestPath`) |
| File | Fields | Day and time · Place · Your reference · Containers · Inspector · Cold storage · Quarantine until | اليوم والوقت · المكان · مرجعكم · الحاويات · المفتش · تخزين مبرّد · الحجر حتى | The reference is optional at booking |
| File | Button | Record the sample | تسجيل العينة | Under a sampling plan |
| File | Button | Record the results | تسجيل النتائج | Under any plan |
| File | Select and fields | Decision (the body's names) · Your reference · Note | القرار · مرجعكم · ملاحظة | The reference is required. Disabled before arrival: "The goods have not arrived / لم تصل البضاعة" |

**Edge cases.**

- Food cleared in another emirate: the desk shows the food-transfer certificate's state (GOV-025).
- A decision recorded in error: no undo. A new decision with its own reference supersedes it, and the history keeps both.

**Legal basis.** Each desk record's law (GOV-022). The principle: the body decides in its own system.

**Size.** M.

**Dependencies.** GOV-020, GOV-021, GOV-022, GOV-003 (consent per administration), ARC. Phase: **Agencies**.

**Acceptance.**

- Every outcome carries the body's reference.
- No agency act changes the trade's path while `sideShared` is off for that body (a property over walks).
- The live suites cover each desk's screens in English on a laptop and in Arabic on a phone.

### GOV-024 · Agency measures from circulars

**Purpose.** A body's ban, or its "sample every consignment" measure, recorded by Sila's reviewer from the body's own circular, shows on every file it covers and as a customs signal.

**Who.** Sila's reviewer (`approve`, `rules`) records it. The body's desk, the importer, the broker and customs read it.

**Today in the code.**

- `publishBan` and `liftBan` (`registry.ts:572`, `:580`).
- `Measure` (`types.ts:1718`).
- `measuresFor` (`agency.ts:380`).
- `/agency/measures`.
- The `measure` signal (`signals.ts`).

Verdict: **configure** for the UAE bodies.

**Mechanism.**

- `publishBan({ body, ref, issued, url?, change?, product, hazard, hs[], countries[], action, issuer?, instrument?, regions?, except?, exceptOn?, conditions? })`. The rule is `canEditRules` (`policy.ts:1183`). The `body` is a UAE pack body.
- **Scope per emirate.** A municipality's measure covers files whose food is decided by that municipality (GOV-021). A federal body's measure covers every emirate.
- **From the regulation watcher.** A change found at a body's source (GOV-050) can be turned into a measure, citing that change.

**Screens and controls.** "Precautionary measures / الإجراءات الاحترازية" on the agency desk: In force · Lifted ("سارية · رُفعت"), each with its circular link. Admin › Document rules › "Record a ban from a circular / تسجيل حظر من تعميم".

**Edge cases.** A measure covering part of a country (regions): it shows as a condition, not a ban (existing).

**Legal basis.** The body's circular. Sila records it with the circular's reference.

**Size.** S.

**Dependencies.** GOV-020, GOV-021, GOV-050, RUL (measures). Phase: **Agencies**. Measures that bar goods for the trade are recorded from Core, through RUL.

**Acceptance.** Every measure has a circular reference. Each one is shown on exactly the files its body decides.

### GOV-025 · The municipality food-transfer certificate between emirates

**Purpose.** Food landed in one emirate and cleared or released in another needs the receiving municipality's certificate. Its deposit, where one is taken, is refunded on proof. Sila asks for it, carries it, and tracks its deadline.

**Who.**

- The importer or broker obtains it in the municipality's system (ZAD or the municipality's own) and puts it on the file. This is Core.
- The municipality's desk records the certificate number on Sila once the desk is on. This is Agencies.

**Today in the code.** Nothing. Verdict: **new** (`code-workflows.md` N9: "Food certificate for moves between emirates, M, after N1").

**Mechanism.**

- **Library document.** `FOODTRANSFER`. The name shown is the issuing body's own for it (pack data per body). For example:
  - Sharjah: the no-objection certificate through ZAD;
  - Ajman: the certificate for goods landed in another emirate's port.
  - The exact titles are to confirm with each municipality.
- **Requirement (RUL).** It fires where a file's food lines are landed at a centre in administration A and their food decider (GOV-021) is in emirate B, B ≠ A, and B's body requires it (pack data per body). It is due before release at B.
- **Data recorded.** `{ number, issuer: body, on, validUntil?, deposit?: { amount, receipt, refundDue } }`.
- **Deposit.** Where the body takes a deposit (Ajman: refunded on proof), a security is opened in FIL-008's ledger (kind `deposit`, administration none, holder the municipality) with its refund evidence. The rule for who may record its decision: the municipality's seat (Agencies), or the importer with the municipality's reference (Core).
- **Timers.**
  - "Apply for it {n} working days before the goods move." `n` is pack data per body; Sharjah's is 4 working days, per `research/emirates.md`.
  - The municipality's working week comes from the RUL calendar (Sharjah's government week differs).
- **Commands.**
  - Core: the existing `submitDocument` and `addDocument` take `FOODTRANSFER`.
  - Agencies: `recordFoodTransfer(file, { number, on, validUntil?, ref })`. The rule is `agencyActs` ∧ the body is B's food control.

**Screens and controls.**

- The checklist row: "{issuer's name for it}". Due: "Before release at {centre}". Fields on its form: number (required), date, valid until.
- On the agency desk, a "Transfers / التحويلات بين الإمارات" filter. On the file, "Record the certificate / تسجيل الشهادة".

**Edge cases.** The certificate refused by the municipality: the importer records the refusal with its reference. The food stays unreleased, and customs' pack shows it.

**Legal basis.** `research/emirates.md`:

- Sharjah: transfers to or from other emirates go through ZAD, 4 working days, about AED 200 + 20.
- Ajman: shipments landed in another emirate, AED 200, 4 days, deposit refunded on proof.
- ZAD (MOCCAE with Dubai Municipality) handles transfers between emirates.

The fees, the titles and the deadlines are pack data, to confirm with each municipality.

**Size.** M.

**Dependencies.** RUL (the requirement and the calendar), FIL (legs, the deposit ledger), GOV-021, GOV-023. Phase: **Core** for the document and its deadline; **Agencies** for the desk's record.

**Acceptance.** Over every walk with food landed in one emirate and cleared in another, exactly one food-transfer certificate is on the checklist, naming the receiving body. On no other walk is there one.

### GOV-026 · Agency settings, team and questions

**Purpose.** The head sets how early files reach the desk. The team is managed. The desk asks questions as customs does.

**Who.** The head of the body; its inspectors.

**Today in the code.**

- `setBackstop` (`registry.ts:364`); `canSetBackstop` (`policy.ts:128`).
- `/agency/settings`: days before arrival, 0 to 30.
- `/agency/questions`.
- `askQuestion` and `askDocuments` take the agency workspace.

Verdict: **configure.**

**Mechanism.**

- **Backstop.** `setBackstop(hours)`, 0 to 720, in hours as GOV-017. The default is pack data (`PERIODS.agencyBackstopDays` in hours).
- **Team.** Sila adds the first head on the body's letter (as GOV-001). The head adds inspectors (`addMember`), or uses join links restricted to the body's domains (the GOV-016 mechanism, extended to the agency workspace: `canOpenJoinLink` adds `agency`).
- **Questions.** As GOV-013, with `org` being the body.

**Screens and controls.** "Desk settings / إعدادات المكتب": "Hours before arrival the file reaches your desk at the latest / عدد الساعات قبل الوصول التي يصل فيها الملف إلى مكتبكم كحد أقصى". The officers and questions pages as for customs.

**Edge cases.** In preview, the settings page shows only when files reach the desk.

**Legal basis.** The body's own way of working.

**Size.** S.

**Dependencies.** GOV-016, GOV-020. Phase: **Agencies**.

**Acceptance.** Only the body's heads set the backstop (a policy guard). Every join ask is decided by a head of the same body.

---

## D. Banks

The existing bank set stays as built. Its screens carry no country wording, and Murabaha exists already (`code-screens.md`). The importer's bank acts on the file through its exchange space, by link or account (`byLink`, `policy.ts:33`), in the trade workspace (`actions.ts:892`). Every bank act carries the bank's own reference (`recordBankAct`, `registry.ts:240`). The items below are the UAE adjustments.

### GOV-027 · The UAE bank list

**Purpose.** When the importer names its bank, it picks from the banks licensed by the Central Bank of the UAE. The bank's e-mail must be at one of that bank's own domains.

**Who.** The importer (trade workspace) names the bank. Sila staff keep the list.

**Today in the code.**

- `KW_BANKS` (`banks.ts:12`): one deployment's licensed banks, with their domains.
- `banksHere` (`:41`), with the sandbox's test bank.
- `kwBank`, `atBank` and `bankEmailDomain`.
- Used in `actions.ts:2457` and `:4183` (`licensedBank`).

Verdict: **configure.** Today the code holds one country's list; the UAE needs the CBUAE register.

**Mechanism.**

- **Data.** Pack `banks: [{ id, name: Bi, domains: string[], islamic: boolean, windows?: "islamic", swift?: BIC8[] }]`, taken from the CBUAE register of licensed banks (national banks and branches of foreign banks). Banks the research names include Emirates NBD, First Abu Dhabi Bank, Mashreq, RAKBANK, Sharjah Islamic Bank, United Arab Bank, Bank of Sharjah and Ajman Bank. The full list is taken from the CBUAE register at build time.
- **Renames.** `KW_BANKS` becomes `BANKS` from the pack, and `kwBank` becomes `licensedBank`.
- **Islamic flag.** `islamic` (or an Islamic window) is what GOV-030 offers Murabaha on.
- **Command.** `nameBank(file, bank | newParty)` (`registry.ts:227`). The rule is `canNameBank` (`policy.ts:788`), unchanged. The domain check is unchanged.

**Screens and controls.** "Your bank / بنككم": a select from the list, with Arabic names. "Bank's e-mail / بريد البنك", with the domain hint "An address at {domain} / عنوان على {domain}". In a sandbox, Sila's test bank is added.

**Edge cases.**

- A bank leaves the register: it is marked `retired`. It can't be named, and files naming it already keep it.
- A bank with several domains: any one is accepted.

**Legal basis.** The CBUAE register of licensed banks: the list's contents are to confirm at build time.

**Size.** S.

**Dependencies.** RUL (the pack holds it). Phase: **Core**.

**Acceptance.**

- Every bank named on a file in the UAE deployment is on the pack list, or is Sila's test bank in a sandbox.
- The domain rule holds over every naming in the walks.

### GOV-028 · Letters of credit with the importer's bank as issuing bank

**Purpose.** The importer's bank issues the documentary credit on the file, and examines the seller's presentation under UCP 600 (eUCP for electronic presentation), with ISBP. Sila's pre-check helps the seller, and the bank decides.

**Who.** The importer applies. The issuing bank issues, amends, cancels, examines and pays. The seller presents.

**Today in the code.**

- Credits as `LC` documents from the bank.
- `recordBankAct` with `BANK_ACTS` (`types.ts:1689`): complying, discrepant, presented, released, accepted, unpaid, returned, paid, dishonoured, remitted, delivered.
- `declineCredit`, `declineAmendment`, `answerAmendment`, `answerWaiver`, `sendCreditCancel`, `answerCreditCancel`, `recordCreditCancel`, `makeBankSet`, `presentBankSet`, `presentAsTheyAre`, `sendSetOriginals`, `receiveOriginals` (`registry.ts:225-287`).
- `canDeclineCredit` (`policy.ts:908`), `canPresentSet` (`:823`), `canActOnSet` (`:829`), `canAnswerWaiver` (`:862`).
- The examination period is 5 banking days (`periods.ts:14`, UCP 600 Art. 14(b)).
- Banking days skip the deployment's weekend and holidays (`bank.ts:88`, `:293`, `:308`), with one deployment's weekend in `home.ts:14`.
- eUCP presentations exist (`eucp`, `bank.ts`).

Verdict: **configure.**

**Mechanism.**

- **Banking days.** These come from the bank calendar in RUL's pack: the UAE weekend and the UAE official holidays. UCP 600 Art. 2 and Art. 29(a) apply as built. The examination limit is 5 banking days from the day after presentation, as built.
- **Currency.** A credit is in any ISO 4217 currency (as built). Amounts on Sila's screens show the credit's own currency, and AED equivalents use the CBUAE rate where a screen shows a total.
- **Nominated banks outside Sila.** The seller's bank is set aside (GOV-033). A presentation that comes to the issuing bank from a nominated bank outside Sila is recorded by the issuing bank as "Received from {bank name} under its reference {ref}". This is a new optional `from: { name, bic?, ref }` on `receiveOriginals`, with the rule `canReceiveOriginals` unchanged.
- **Pre-check.** The bank-set pre-check stays (ISBP 821). Customs' price benchmarks are not shown to banks; that is customs' alone (`projection.ts:384-390`). See "Open questions for the owner".
- **Ledger.** Acts with `audience: "banks"`, as built.

**Screens and controls.** As built: `trade/bank-set`, `request/bank-set`, and the components `bank-acts`, `bank-present`, `bank-set`, `bank-space`, `credit-request`, `credit-cancel`. The labels are the existing UCP terms: "Letter of credit / اعتماد مستندي", "Issuing bank / البنك فاتح الاعتماد", "Complying presentation / تقديم مطابق", "Discrepancies / مخالفات", "Waive the discrepancies / التنازل عن المخالفات". The UAE glossary review (UXD) settles each Arabic term against UAE banks' usage.

**Edge cases.**

- A last day for presentation that falls on a UAE bank holiday moves to the next banking day (UCP 600 Art. 29(a)), as built.
- Credits under eUCP: the electronic records are presented on Sila, and the paper originals rule doesn't apply (as built).

**Legal basis.**

- ICC UCP 600, eUCP Version 2.1, ISBP 821.
- CBUAE guidance on trade-based money laundering (November 2025): compare documents, spot over- and under-invoicing, cover transshipment (`research/pains.md`). The bank does this in its own process.

**Size.** M (the calendar, the nominated-bank record, the walks re-based on UAE days).

**Dependencies.** RUL (the bank calendar, FX), GOV-027, GOV-033. Phase: **Core**.

**Acceptance.**

- The existing UCP guards hold with the UAE calendar: every last day is a banking day at the issuing bank's place.
- Walks cover every act under a credit, with and without a nominated bank outside Sila.

### GOV-029 · Documentary collections with the importer's bank as collecting bank

**Purpose.** Documents against payment or acceptance under URC 522, with the importer's bank as collecting and presenting bank. The banks act on the seller's instructions and examine no amounts.

**Who.** The seller is the principal. The importer's bank is the collecting bank. The importer is the drawee.

**Today in the code.**

- `COLLECTIONS = ["dp", "da"]` (`types.ts:320`).
- `answerCollection`, `setCollectionTerms`, `instructCollection`, `refuseCollection`, `honourCollection`, `recordBankRelease`, `releaseGoods`, `instructBankOnGoods` (`registry.ts:239-285`).
- `canAnswerCollection` (`policy.ts:914`), `canSetCollectionTerms` (`:934`), `canReleaseGoods` (`:1017`).
- URC 522 Art. 12 on shortfalls (`receiveOriginals`).

Verdict: **reuse.**

**Mechanism.**

- No change to the acts.
- Collection charges and interest are in the collection's currency.
- Days come from the UAE calendar (as GOV-028).
- The remitting bank (the seller's) is named by its name only on the instruction (`remitting`), as built. It acts outside Sila (GOV-033).

**Screens and controls.** As built: "Documentary collection / تحصيل مستندي", "Documents against payment / المستندات مقابل الدفع", "Documents against acceptance / المستندات مقابل القبول", "Collecting bank / البنك المحصِّل".

**Edge cases.** Goods consigned to the collecting bank (as built: `bankHoldsGoods`, `canReleaseGoods`).

**Legal basis.** ICC URC 522.

**Size.** S (the calendar, re-based walks).

**Dependencies.** GOV-027, RUL. Phase: **Core**.

**Acceptance.** The existing URC guards hold over every walk in the UAE deployment.

### GOV-030 · Trust receipts and Murabaha

**Purpose.** The importer's bank finances the goods. It does so by trust receipt, or for an Islamic bank by Murabaha: the bank buys the goods and sells them to the importer, and the documents go to the importer only after the sale.

**Who.** The importer asks. The bank grants or declines, with its reference, and records the Murabaha sale.

**Today in the code.**

- `FINANCING = ["trust_receipt", "murabaha"]` (`types.ts:317`).
- `askFinancing`, `answerFinancing` and `recordMurabahaSale` (`registry.ts:258-260`).
- `canAskFinancing` (`policy.ts:66`), `canAnswerFinancing` (`:69`), `canRecordSale` (`:95`), `saleBeforeRelease` (`:99`).

Verdict: **configure.**

**Mechanism.** One new fixed rule: `financingOffered(s)` offers Murabaha only where the named bank is `islamic` or has an Islamic window (GOV-027), and a trust receipt only where it does not. Both are offered where the bank's record has both. The rest is as built.

**Screens and controls.** "Finance the goods / تمويل البضاعة", with "Trust receipt / إيصال أمانة" and "Murabaha / مرابحة". A choice not offered for the named bank is hidden. If the bank is changed, a pending request is withdrawn with a notice.

**Edge cases.** A bank's record changes after the request: the request stands, and the bank decides.

**Legal basis.** Murabaha under the Islamic bank's own Sharia board and the CBUAE Higher Sharia Authority's standards. Sila records the bank's acts and decides nothing.

**Size.** S.

**Dependencies.** GOV-027. Phase: **Core**.

**Acceptance.** Murabaha is never offered for a bank that is neither Islamic nor has an Islamic window. The existing rule that documents go only after the sale holds over every walk.

### GOV-031 · Shipping guarantees

**Purpose.** The goods are delivered before the original bills arrive, against the importer's bank's shipping guarantee to the carrier. The guarantee is returned once an original bill is handed in.

**Who.**

- The importer records the guarantee, with the bank's reference.
- The carrier's agent records that an original bill was handed in for it.
- The importer records the guarantee returned to the bank.
- The bank records it cancelled.

**Today in the code.**

- `recordGuarantee`, `returnGuarantee`, `returnGuaranteeToBank` and `cancelGuarantee` (`registry.ts:264-267`).
- `canRecordGuarantee` (`policy.ts:1030`), `canCancelGuarantee` (`:1114`), `guaranteeKeeps`.

Verdict: **configure.**

**Mechanism.**

- As built.
- The carrier's charge for release against a letter of indemnity or a guarantee is CAR's charge data.
- Release without an original bill is misdelivery under the UAE Maritime Law, and Art. 278 voids clauses excluding that liability (`research/pains.md`). So the shipping guarantee stays the path for release before the originals arrive. Sila's step list says the guarantee is the bank's and the carrier's to accept.

**Screens and controls.** As built: "Shipping guarantee / ضمان ملاحي", "Bank's reference / مرجع البنك", "Original bill handed in / سُلّمت البوليصة الأصلية", "Returned to the bank / أُعيد إلى البنك".

**Edge cases.** An eBL on the file: no shipping guarantee is needed, because surrender works through the eBL. This is as built, and the eBL stays off in the UAE (scope §6).

**Legal basis.** The UAE Maritime Law 43/2023, Art. 278 (`research/pains.md`, `research/competition.md`).

**Size.** S.

**Dependencies.** CAR (delivery order and charges), GOV-027. Phase: **Core**.

**Acceptance.** The existing lifecycle guards hold over every walk with a guarantee.

### GOV-032 · Customs guarantees given by the importer's bank

**Purpose.** A bank guarantee in favour of a customs administration, standing in for the cash deposit on a bonded transfer, a re-export, a free-zone move, or a broker's documentary guarantee. Its issue, amount, expiry and release are recorded on the file's security.

**Who.**

- The importer, or its broker, asks.
- The importer's bank issues the guarantee and records it, with its reference.
- The administration releases it in its own system. The broker records the release (FIL), or an officer does (GOV-014).
- The bank records that its liability ended.

**Today in the code.** None. A "customs bank guarantee" is listed as not possible (`code-workflows.md`). Verdict: **new.**

**Mechanism.**

- **Data.** On FIL-008's security of kind `bank_guarantee`: `guarantee: { bank, ref, amount, currency: "AED", beneficiary: AdminId, issued, expires, form?: file, released?: { ref, on, by }, ended?: { on, by } }`.
- **Commands:**

  | Command | Inputs | Rule |
  |---|---|---|
  | `askCustomsGuarantee` | `(file, security, bank)` | `onImporterSide` ∧ security kind `bank_guarantee` ∧ not asked yet |
  | `issueCustomsGuarantee` | `(file, security, { ref, amount, issued, expires, form? })` | `canActAsBank(st, a, s.bank)`: the named bank's own people or its link |
  | `declineCustomsGuarantee` | `(file, security, ref, reason)` | The same |
  | `endCustomsGuarantee` | `(file, security, on)` | The bank, once the security is `released` or `refunded` with the administration's reference |

- **Timers.** At the guarantee's expiry minus 14 days, while the security is open, the importer and the bank are told "The guarantee to {org} ends {date}, and the security is still open."
- **Ledger.** Events with `audience: "banks"` for the bank's acts, and `"gov"` for the security.

**Screens and controls.**

- On the file's security row: "Ask your bank for a customs guarantee / اطلبوا من بنككم ضماناً جمركياً".
- On the bank's space: "Issue the customs guarantee / إصدار الضمان الجمركي", with fields Reference, Amount (AED), Issued, Expires, and the guarantee form (upload). Also "Decline / رفض", with Reference and Reason.
- On customs' Deposits tab: the guarantee's bank, reference and expiry.

**Edge cases.**

- The guarantee expires before the security closes: the security shows "Guarantee expired {date} / انتهى الضمان", and customs decides.
- An amount below the security's amount: refused at issue, reading "The guarantee is less than the security ({money})."

**Legal basis.**

- GCC Unified Guide (2025): transit is filed electronically, with a guarantee and seals.
- RAK Circular 4/2026: a broker's documentary guarantee instead of cash (`research/brokers.md`).
- The amounts and forms per administration are to confirm with each.

**Size.** M.

**Dependencies.** FIL-008 (the securities ledger), GOV-014, GOV-027. Phase: **Core**.

**Acceptance.**

- Every `bank_guarantee` security that reaches `released` or `refunded` has a guarantee with the bank's reference.
- No guarantee ends before its security closes (a guard).

### GOV-033 · The seller's bank set aside

**Purpose.** Advising, confirming and negotiating banks don't act on Sila for now. The seller presents directly to the importer's bank, or through its own bank outside Sila.

**Who.** —

**Today in the code.**

- `nameSellerBank` (`registry.ts:328`); `canNameSellerBank` (`policy.ts:810`).
- The seller's bank is passive (`code-workflows.md`, assumption 13).

Verdict: **configure.**

**Mechanism.**

- A switch in the deployment profile, `sellerBank: false` (ARC-001 `switches`). `canNameSellerBank` returns false where it is off.
- The eBL endorsement to a seller's bank is not offered. This is moot while the eBL is off.
- A credit "available with" a nominated bank is recorded as its text says. The presentation from that bank is recorded by the issuing bank (GOV-028).

**Screens and controls.** The "Your bank / بنككم" control on the seller's side is hidden.

**Edge cases.** Files from before, naming a seller's bank, keep it, read-only.

**Legal basis.** Scope §5: "The seller's bank (advising, confirming, negotiating) is set aside for now."

**Size.** S.

**Dependencies.** GOV-028. Phase: **Core**.

**Acceptance.** No command names a seller's bank in the UAE deployment: a policy guard over every seat in the walks.

---

## E. Payments and billing

The rules from scope §9:

- one fee per file, paid by whoever opens it, whatever the flow;
- one shipment with several legs is one file;
- a re-export is its own file;
- deposit tracking, deadlines and proof of exit are included;
- the MPCI filing is charged per bill of lading to the forwarder that files: US$15 (AED 55);
- customs and government agencies are free;
- the price per file is AED 100 (SCOPE §9, confirmed by the owner on 25 December 2026).

### GOV-034 · Payments in AED through Tap

**Purpose.** Companies pay Sila in AED by card, and by Apple Pay where Tap offers it, through Tap's hosted page. Sila reads every payment back from Tap before crediting it.

**Who.** A person at a company that pays (GOV-035). The server reads and credits.

**Today in the code.**

- `Gateway` (`server/src/pay/gateway.ts`).
- `tapGateway` (`pay/tap.ts`):
  - currency `"KWD"` and three decimals (`dinars`, `:16`);
  - `SOURCE: { knet: "src_kw.knet", card: "src_card" }` (`:13`).
- `payRoutes` (`routes/pay.ts`):
  - `credit` refuses any currency other than `"KWD"` (`:30`);
  - the largest payment is KD 5,000 (`:21`);
  - `/api/pay/start` authorises with `canSetCustomsCode` (`policy.ts:374`), which only allows trading companies.
- `toppedUp` (`registry.ts:400`): `method: "knet" | "card"`.
- The simulator (`pay/sim.ts`) on Test.
- `A_BILLING_UI` (`billing-ui.ts`), with KNET labels.

Verdict: **configure.**

**Mechanism.**

- **Currency** comes from the pack: `{ code: "AED", decimals: 2 }`. `tap.ts` sends `amount` at the currency's minor unit and `currency` from the pack. `credit` accepts only the pack's currency.
- **Methods.** `Method = "card" | "applepay"`, with sources `src_card` and `src_apple_pay` (Tap's references). KNET is removed. Whether Apple Pay is offered on Tap's hosted page for a UAE merchant is to confirm with Tap. Until then, `card` only.
- **Limit.** `PAY_MAX` is pack data: the owner sets it.
- **Rule.** A new `canPay(st, a)`: a member company of kind `trading`, `broker` or `carrier` ∧ an active person there ∧ the company is not frozen (GOV-041). It replaces `canSetCustomsCode` on `/api/pay/start`.
- **Credit.** As built: read from Tap, credited once per payment (`PAY-{id}`). The receipt number is Tap's.
- **Exchange.** Tap Charges API `POST /charges`, `GET /charges/{id}`; `post` (notify) and `redirect` URLs, as built.

**Screens and controls.**

- "Pay by / الدفع عبر": Card / Apple Pay ("بطاقة / Apple Pay").
- "Amount to add (AED) / المبلغ المراد إضافته (درهم)".
- "Pay {money} / ادفع {money}".
- The states as built: received, being processed, didn't go through, couldn't be started.

**Edge cases.**

- A payment in another currency comes back: it is not credited, and an alert is raised for Sila staff (GOV-052).
- Tap is unreachable at start: "The payment couldn't be started: try again in a moment."

**Legal basis.** Tap's Charges API supports AED and `src_card` (Tap's developer reference). Tap's licence to process payments for UAE merchants (a CBUAE retail payment services licence is reported) is to confirm with Tap.

**Size.** S.

**Dependencies.** RUL (currency in the pack), GOV-035. Phase: **Core**.

**Acceptance.**

- No payment is credited unless Tap reports it paid, in AED, for the company it was started for (a guard on `credit`).
- The simulator walks cover paid, pending and failed.
- A live suite covers top-up on Tap's sandbox.

### GOV-035 · The Sila account (wallet) of every company that pays

**Purpose.** A prepaid balance per company, from which file fees and MPCI fees are taken. It is held for every kind of company that may open a file or file MPCI.

**Who.** Importers, customs brokers, forwarders and NVOCCs, shipping lines and agents. Government bodies never have one.

**Today in the code.**

- `Org.billing { files, balance }` (`types.ts:78`).
- `accountOf`, `fileFee`, `freeLeft`, `chargeFile` and `topUp` (`billing.ts:15-50`).
- `Charge { kind: "free" | "file" | "topup", amount, balance, shipment?, pay? }` (`types.ts:1533`); append-only `charges` (`code-server.md`).
- `BillingCard` is shown only to importers (`components/sila/billing.tsx:63`, `me.org.profile !== "importer"`).

Verdict: **generalise.**

**Mechanism.**

- **Data.**
  - `Org.billing { files, balance, frozen?: { at, ref } }`.
  - `Charge.kind` gains `"mpci"`, `"adjustment"` and `"reversal"`, and the fields `bl?: string` and `invoice?: string` (GOV-038).
  - Amounts are in fils (AED/100).
- **Who has one.** `paysSila(o)` = member ∧ kind ∈ {`trading`, `broker`, `carrier`}. It is never `customs` (ICP and NAIC included), `agency` or `operator` (a guard).
- **Balance rules.**
  - A charge never takes the balance below zero; the act it pays for waits instead.
  - A top-up adds.
  - An adjustment by Sila staff (GOV-039) adds or takes, with its reason.
- **Low balance.** When the balance falls below 3 × the file fee (pack data), the company's admins are told once: "Your Sila balance is {money}."

**Screens and controls.** Settings › Billing (GOV-039).

**Edge cases.**

- A company frozen under GOV-041: no charge, no top-up, no adjustment, until Sila records EOCN's decision.
- A company closing its account with a balance left: see "Open questions for the owner".

**Legal basis.** Scope §9.

**Size.** M (the kinds, the guard, and the screens for every paying kind).

**Dependencies.** GOV-034, GOV-041. Phase: **Core**.

**Acceptance.**

- For every company, the balance equals the sum of its charges (a property over the `charges` table in the database lane).
- No government organisation has a charge.

### GOV-036 · The file fee, charged to whoever opens the file

**Purpose.** One fee per shipment file, charged once to the company that opens it, whatever the flow.

**Who.** The opener: an importer, its customs broker, or a forwarder.

**Today in the code.**

- `payerOf` (`billing.ts:33`): the importer where it is on Sila, else the opener.
- `createShipment` checks `fileFee` (`actions.ts:1195-1198`, `payment_needed`, with the draft kept) and calls `chargeFile` (`actions.ts:1281`).
- No refund when a file is closed or deleted (`billing.ts` header, OD-42).
- `env.billing { fee, free }` (`env.ts:88`).

Verdict: **generalise.**

**Mechanism.**

- **Payer.** `payerOf(st, opener) = opener`. The importer's own membership no longer matters (scope §5: "Whoever opens the file pays for it").
- **One charge per file id.**
  - A file's legs, a re-route, its corrections and its several declarations are never charged again.
  - A re-export file (FIL) is its own file and is charged when opened.
  - A file opened by splitting (FIL, if any) is a new file.
- **Free files.** `free` is pack data: the first N files of each paying company.
- **Fee.** Pack data in fils: AED 100 per file (SCOPE §9, confirmed by the owner on 25 December 2026).
- **Short balance.** The file stays a draft, with the error "This file costs {money}; your balance is {money}." The wizard's last step offers "Add funds".
- **Ledger.** The charge row (append-only), and a history line on the opener's file, "Charged {money} to {org}", seen by the opener only.

**Screens and controls.** The new-file wizard's last step (UXD):

| Line | English | Arabic |
|---|---|---|
| Fee | This file: {money} from your balance | هذا الملف: {money} من رصيدكم |
| Free file | Free file {n} of {m} | ملف مجاني {n} من {m} |
| Short | Your balance is {money}. Add funds to open this file. | رصيدكم {money}. أضيفوا رصيداً لفتح هذا الملف. |
| Button | Add funds | إضافة رصيد |

**Edge cases.** A file opened by a broker for an importer that later joins: the charge stays the broker's.

**Legal basis.** Scope §9.

**Size.** S.

**Dependencies.** FIL (re-export file, legs), GOV-035. Phase: **Core**.

**Acceptance.**

- Over every walk, each file has at most one `file` or `free` charge, on its opener's company.
- No file is opened past a short balance.

### GOV-037 · The MPCI fee per bill of lading

**Purpose.** Charge the forwarder that files the federal pre-loading filing through Sila, once per bill of lading.

**Who.** The filing forwarder or NVOCC, through CAR's filing. Sila charges.

**Today in the code.** None. Verdict: **new.**

**Mechanism.**

- **When.** On CAR's first accepted submission of a bill's CUSCAR: NAIC's CONTRL reports the interchange accepted. A charge `{ kind: "mpci", bl, amount }` is made on the filer.
  - Amendments and resubmissions of the same bill: no new charge. This is the default design. See "Open questions for the owner".
  - A submission rejected at CONTRL for Sila's own syntax: no charge.
- **Before submission.** The balance must cover the fee. Otherwise the filing waits, with "Add funds". The deadline countdown (CAR: 24 hours before loading for a house bill, 6 hours for a master bill) stays visible, so the forwarder sees the time left.
- **Bundle.** Pack data `bundles: [{ with: "do", amount }]` for when Sila also issues the delivery order. This is off until delivery-order issuing exists (scope §6, later).
- **Fee.** Pack data: US$15 (AED 55) per bill of lading, charged to the forwarder that files, below the carriers' charges (US$17–35) (SCOPE §9, confirmed by the owner on 25 December 2026).

**Screens and controls.** On CAR's MPCI sheet: "Filing fee: {money} from your balance / رسوم التقديم: {money} من رصيدكم", or "Add funds / إضافة رصيد" when short.

**Edge cases.** NAIC answers DNL or RFI: the fee stands, because the filing was made.

**Legal basis.** Scope §9. Carriers' per-bill charges: CMA CGM US$35, RCL US$17 (`research/benchmarks.md`).

**Size.** S.

**Dependencies.** CAR (the MPCI filing and CONTRL), GOV-035. Phase: **Core**.

**Acceptance.** Over every MPCI walk, each bill number has at most one `mpci` charge, made only after an accepted CONTRL.

### GOV-038 · VAT on Sila's fees, tax invoices, receipts and credit notes

**Purpose.** Sila's fees carry UAE VAT once Arkan Labs is registered. Each payer gets the tax documents UAE law requires.

**Who.** Arkan Labs issues them. Paying companies receive them. Sila staff (`billing`) view them and issue credit notes.

**Today in the code.** None. `Charge` has no tax. The deployment's statement is the only record (`components/sila/billing.tsx`). Verdict: **new.**

**Mechanism.**

- **Data.**
  - Sila's own VAT registration is the operator entity's, in the deployment profile (ARC-001 `entity`): `entity.vat: { registered: boolean, trn?: string, rate: 500 }` (basis points: 5%), with the supplier's legal name and address (Arkan Labs).
  - The company's billing details: `Org.billingDetails { legalName, address, trn?, emirate }`. The TRN is entered by the company and checked by hand by Sila staff (GOV-043).
- **Documents** (table `tax_documents`, append-only):
  - `{ id, kind: "tax_invoice" | "receipt" | "credit_note", number, org, issued, lines: [{ desc, qty, unit, net, vat }], net, vat, gross, currency: "AED", refersTo?, pdf: { sha256, pages } }`.
  - Numbering: one gapless sequence per kind per year, from the database.
- **When each is issued:**
  - **Receipt.** At each top-up credited: amount, Tap's reference, the method.
  - **Tax invoice.** At the point the tax law sets. A wallet top-up is an advance payment for Sila's services, so by default the tax invoice is issued on the top-up. Charges are then drawn from the prepaid value on the monthly statement. Whether VAT falls due on the top-up or on each charge is to confirm with a tax adviser. The point is a pack switch, `vatPoint: "topup" | "charge"`.
  - **Credit note.** On a reversal of a charge (GOV-039), referring to the tax invoice it corrects.
  - **Before Arkan Labs is registered.** An "Invoice / فاتورة" with no VAT and no TRN, never called a tax invoice.
- **Contents of a tax invoice.** As the VAT Executive Regulation lists them:
  - the words "Tax Invoice";
  - the supplier's name, address and TRN;
  - the recipient's name, address and TRN where registered;
  - a sequential number; the date of issue; the date of supply if different;
  - a description; quantity; unit price; the rate and amount of VAT; the total in AED.

  The current list is to confirm against the regulation's current text.
- **PDF.** Bilingual and sealed (GOV-046). Stored as a blob, its fingerprint in the ledger (GOV-047).
- **E-invoicing.** UAE e-invoicing runs on Peppol through an accredited service provider (Ministerial Decisions 243 and 244 of 2025). The invoice model maps to the UAE's approved schema. Transmission through a provider is a connector (ARC) switched on when Arkan Labs falls in scope. The date is to confirm with the Ministry of Finance.

**Screens and controls.** Settings › Billing › "Invoices and receipts / الفواتير والإيصالات" (GOV-039). Settings › Billing › "Billing details / بيانات الفوترة": Legal name, Address, Emirate, TRN (15 digits; optional; its state reads "Checked by Sila {date}" or "Not checked yet").

**Edge cases.**

- A company gives its TRN after invoices were issued: new invoices carry it, and earlier ones are not reissued.
- The rate changes: the pack's rate has a `from` date.

**Legal basis.**

- Federal Decree-Law 8/2017 on VAT: the standard rate is 5%. Registration is mandatory above AED 375,000 of taxable supplies.
- The VAT Executive Regulation (Cabinet Decision 52/2017, as amended) on tax invoices.
- Ministerial Decisions 243 and 244 of 2025 on e-invoicing.
- The date of supply on advance payments, and the e-invoicing dates for Arkan Labs, are to confirm with a tax adviser and the Ministry of Finance.

**Size.** M.

**Dependencies.** GOV-035, GOV-036, GOV-037, GOV-046, GOV-047, ARC (sequences, connector framework). Phase: **Core** (invoices). The e-invoicing transmission comes when in scope.

**Acceptance.**

- Every credited top-up has exactly one receipt.
- Every VAT-bearing amount has exactly one tax invoice (or one per charge, by `vatPoint`).
- Numbers are gapless per kind and year (a database guard).
- Net plus VAT equals gross, to the fil, on every document.

### GOV-039 · Billing screens for companies, and Sila's billing console

**Purpose.** Each paying company sees its balance, adds funds, reads its statement and downloads its tax documents. Sila staff see every account and correct errors.

**Who.**

- People at paying companies. The company's admins edit the billing details.
- Sila staff with `billing` (GOV-054).

**Today in the code.**

- `BillingCard` (`components/sila/billing.tsx:63`): balance, amount, pay button, statement. Importers only.
- `/trade/settings`.
- `/pay/simulated`.

Verdict: **generalise.**

**Mechanism.**

- **Commands:**

  | Command | Inputs | Rule |
  |---|---|---|
  | `setBillingDetails` (new) | `({ legalName, address, emirate, trn? })` | `isTeamAdmin` at a paying company |
  | `checkTrn` (new, staff) | `(org, { valid, name?, on, note })` | `staffCan("billing")`. A by-hand check at the FTA's public TRN verification service, recorded with what it showed |
  | `adjustBalance` (new, staff) | `(org, amount, reason, reverses?: chargeId)` | `staffCan("billing")`. A reversal names the charge it reverses and issues a credit note |

- **Audit.** Every staff act goes to the admin audit with its reason.
- **Ledger.** Every charge and tax document.

**Screens and controls.**

Company › Settings › Billing (`billing-ui.ts`):

| Section | Controls (English / Arabic) | States |
|---|---|---|
| Balance | "Your balance: {money} / رصيدكم: {money}"; "Free files left: {n} / الملفات المجانية المتبقية: {n}" | Low balance: plain text "Below {money}" |
| Add funds | Amount (AED) · Pay by · Pay {money} | Pay is disabled below the fee or above `PAY_MAX`, with the reason |
| Statement | Tabs: All · File fees · MPCI fees · Payments ("الكل · رسوم الملفات · رسوم MPCI · المدفوعات"); each row: date, what (file {id} / bill {number} / payment {ref}), amount, balance | Empty: "Nothing yet" |
| Invoices and receipts | Rows: number, kind, date, gross, "Download / تنزيل" | |
| Billing details | Legal name · Address · Emirate · TRN · "Save / حفظ" | Admins only. Others see it read-only |

Admin › Billing (new):

- Tabs: Accounts · Payments · Tax documents · Adjustments.
- Filters: company kind, emirate.
- Each account row: balance, files charged, MPCI charges, last payment.
- Buttons: "Record a TRN check / تسجيل التحقق من الرقم الضريبي" and "Adjust the balance / تعديل الرصيد". Reason is required; "Reverses" picks a charge.

**Edge cases.**

- A payment pending at Tap for more than 24 hours shows on Payments as "Pending at Tap", for staff to read again.
- A reversal of a charge on a file already used: allowed, with its reason. No file state changes.

**Legal basis.** Scope §9; GOV-038.

**Size.** M.

**Dependencies.** GOV-034 to GOV-038, GOV-054, UXD. Phase: **Core**.

**Acceptance.**

- Every paying kind (importer, broker, forwarder, line) sees Billing; no government seat does.
- A live suite: a broker tops up, opens a file and downloads its receipt and tax invoice.

---

## F. Sanctions screening and due diligence

### GOV-040 · Sanctions screening with the UAE Local Terrorist List (EOCN)

**Purpose.** Screen every party against the UAE's own list, alongside the UN, EU, US and UK lists already screened.

**Who.** The server screens. Sila's reviewer (`screening`, GOV-054) decides each possible match.

**Today in the code.**

- `LISTS` and `ListId = "un" | "eu" | "ofac" | "uk" | "us"` (`server/src/screening/lists.ts:12`, `:24`), with parsers per list (`PARSE`, `:200`).
- `refreshLists`, `screenDue` and `matchesOf` (`screening.ts`), with Arabic transliteration in the matcher (`match.ts`).
- `screened` (`registry.ts:465`, system).
- `SanctionList` (`types.ts:125`).
- Admin › Monitoring.
- No national list (`code-core.md`).

Verdict: **generalise.**

**Mechanism.**

- **List.**
  - `ListId` gains `"eocn"` (ARC-035): the UAE Local Terrorist List published by the Executive Office for Control & Non-Proliferation, "المكتب التنفيذي للرقابة وحظر الانتشار".
  - `LISTS.eocn = { name, url }`, with the URL from the pack's list registry (RUL-039) and the feed of ARC-035.
  - A parser for the format EOCN publishes. A secondary source says PDF and Excel on uaeiec.gov.ae; the format, its fields and a stable address are to confirm with EOCN.
  - Fields kept: names (Arabic and Latin), kind, nationality, the listing decision's reference and date.
- **Refresh.**
  - A daily fetch (ARC scheduler), retried 30 minutes after a failure (`RETRY_FAILED_MINUTES`).
  - A forced refresh on EOCN's notice of a listing change. Sila subscribes its operations mailbox to EOCN's notification alerts, and a staff member presses "Check the lists now" (`/api/screening/run`).
  - Every change re-screens every party (as built for the other lists).
- **UN list.** Already screened. The Cabinet Decision applies it in the UAE as well.
- **Ledger.** The list's version (published date and fingerprint) at each screening.

**Screens and controls.** Admin › Monitoring: list rows with each list's name, published date and fetched date ("UAE Local Terrorist List / القائمة المحلية للإرهاب"; the Arabic as EOCN publishes it), its state, and "Check the lists now / فحص القوائم الآن".

**Edge cases.**

- The list can't be read: its last version stays in use. Health shows it late after 48 hours, and a "screening incomplete" alert goes to staff.
- A name only in Arabic: it is matched by the Arabic matcher, as built.

**Legal basis.** Cabinet Decision 74/2020 on terrorism lists and the implementation of UN Security Council resolutions (Ministry of Justice and CBUAE copies). Scope §6: add the UAE (EOCN) list.

**Size.** M.

**Dependencies.** ARC (feeds), GOV-054. Phase: **Core**.

**Acceptance.**

- Every list in `LISTS` has a parser, a status check and a published date.
- A listed name planted in the fixture (Test only) raises an alert on the party carrying it, from every list.

### GOV-041 · What Sila does on a confirmed match

**Purpose.** When Sila's reviewer confirms a party is listed:

- stop the party acting;
- hold anything of theirs Sila keeps;
- tell the files they are on;
- record what is reported to the authorities.

**Who.** Sila's reviewer (`screening`) confirms. The server applies the effects.

**Today in the code.**

- `decideAlert` (`registry.ts:463`): `canDecideAlert` with `companies` (`policy.ts:1181`).
- `suspendOrg` (`:475`, `remove`).
- `KybAlert` (`types.ts`): open, cleared or confirmed.
- The customs signal on a confirmed match (`signals.ts`, supplier).

Verdict: **generalise.**

**Mechanism.**

- **Confirming** (`decideAlert(org, alert, true, note)`, rule `staffCan("screening")`) does all of this in one transaction:
  1. The organisation is suspended (`suspended.reason = "sanctions"`).
  2. Its wallet is frozen (`billing.frozen`, GOV-035): no charge, no top-up, no adjustment. `/api/pay/start` refuses it.
  3. Every file it is on gets a "sanctions" signal at every administration (GOV-005). Its own open files can't be acted on by its people.
  4. The importer and the broker of each file it is on are told: "{org} can't act on Sila." The reason is not given to them.
  5. A task is opened for staff: "Record the report to the authority."
- **Recording the report.** A new command, `recordSanctionsReport(org, { to, channel, ref, on, note })`, rule `staffCan("screening")`.
  - Who Sila reports to, by which channel and how fast: to confirm with counsel and EOCN. That depends on whether Sila, holding prepaid balances, counts as holding funds under the Decision.
  - Health shows the task as overdue after 24 hours, a value to confirm.
- **Lifting.** `recordSanctionsLift(org, { ref, on })`, on the authority's decision or a de-listing. It unfreezes and reinstates, with the reason recorded.
- **Ledger.** Each act. The audit records who confirmed, and why.

**Screens and controls.**

- Admin › Monitoring › the alert: "Confirm the match / تأكيد التطابق" and "Clear / استبعاد", each with a required note.
- Admin › the organisation: a "Sanctions / العقوبات" card with "Record the report / تسجيل البلاغ" (To, Channel, Reference, Date) and "Record the lifting / تسجيل الرفع" (Reference, Date).
- The suspended company sees: "Your company can't act on Sila. Contact Sila." Nothing else.

**Edge cases.**

- A match on a signatory, not the company: the same effects on the company, by the reviewer's choice ("The company is controlled by the listed person").
- A party known only by link: its links stop working.

**Legal basis.** Cabinet Decision 74/2020. Sila's own obligations under it are to confirm with counsel and EOCN.

**Size.** M.

**Dependencies.** GOV-035, GOV-040, GOV-005, GOV-054. Phase: **Core**.

**Acceptance.**

- After a confirmation, no command by the organisation's people succeeds, and no charge or credit touches its wallet (a guard over walks with a confirmed match).
- Every confirmation has a report recorded, or an open task.

### GOV-042 · Screening every party, vessel and flow on a file

**Purpose.** Screen everyone a UAE file names, including the parties that re-export and transit bring in, and the vessel.

**Who.** The server. Sila's reviewer decides.

**Today in the code.**

- `screenDue` (`screening.ts:179`) screens companies and their signatories.
- `Listed.kind` includes `vessel` (`lists.ts:12`), but vessels are not screened.
- EOCN's control covers import, export, re-export and transit; today only the import side is checked (`code-core.md`, risk 12).

Verdict: **generalise.**

**Mechanism.**

- **Subjects.** Every organisation on a file:
  - importer, suppliers, forwarder, NVOCC or line, agent, banks, broker;
  - the buyer and consignee abroad on a re-export (FIL);
  - the haulier or bonded operator where FIL names one.
- **Signatories** named in a company's papers.
- **Vessels.** By IMO number, and by name with flag, as the bill of lading or CAR's filing gives them. They are matched against list entries of kind `vessel`.
- **When.**
  - On naming: before the party is told anything, so a confirmed party is never sent a link.
  - Daily, against list updates.
  - On every list change.
- **Flows.** Screening is the same for every regime. The `reexport-destination` signal (GOV-008) adds the destination's country rules.
- **Alerts.** One alert per subject, not per file. A vessel's alert carries the files it is on.

**Screens and controls.** Admin › Monitoring: tabs "Companies · People · Vessels / الشركات · الأشخاص · السفن", each with Possible matches · Confirmed · Cleared.

**Edge cases.**

- A vessel without an IMO number: matched by name and flag, and the alert says "Matched by name only".
- A party abroad known only by e-mail: screened by its name as given.

**Legal basis.** Cabinet Decision 74/2020. EOCN's remit over dual-use goods across import, export, re-export and transit (`research/legal.md`).

**Size.** M.

**Dependencies.** GOV-040, FIL (re-export parties), CAR (vessel data). Phase: **Core**.

**Acceptance.**

- Every organisation on every file in the walks has a screening record dated no later than its naming.
- Every vessel on a bill is screened.

### GOV-043 · Due diligence for UAE and foreign companies

**Purpose.** The fixed-rule checks Sila's reviewer reads before verifying a company:

- registry;
- politically exposed people;
- ownership;
- domain;
- papers;
- the UAE's own registries, checked by hand where they offer no machine access.

**Who.** The server runs the checks. Sila's reviewer (`companies`) decides.

**Today in the code.**

- `diligenced` (`registry.ts:479`), `reviewFinding` (`:493`), `checkByHand` (`:462`).
- Sources: Wikidata (PEPs), GLEIF, RDAP, DNS and VIES (`server/src/diligence/sources.ts`); FATF lists (`reference/country-risk.ts`).
- `privacy.md` says Sila never sends personal details abroad, while Wikidata receives names in the US (`code-server.md`).

Verdict: **generalise.**

**Mechanism.**

- **PEPs.** Checked against a **local mirror** of Wikidata's holders of public positions. The data is fetched in bulk, and no name is sent out (PDPL). The query moves from `peps()` to a table `ref_peps(qid, names[], positions[])`, refreshed monthly.
- **Registries.**
  - For UAE companies, these are by hand, with the source recorded: the National Economic Register for mainland licences, and each free zone authority's register.
  - `checkByHand(verification, source)` records "Checked at {source} on {date}: {what it showed}".
  - For foreign companies: GLEIF and VIES, as built.
- **TRN.** By hand at the FTA's public TRN verification service (GOV-039 `checkTrn`). The FTA offers no machine access found.
- **Customs identities.** Importer codes and broker licences or cards per emirate (DEC): the paper is uploaded. A by-hand check is recorded where the administration offers a public check (to confirm per administration).
- **FATF.** As built.

**Screens and controls.** Admin › Verifications › the application: checks in order of weight. For each by-hand check: "Record the check / تسجيل التحقق", with Source (a select from the pack's registries), Result, and a Note (required).

**Edge cases.**

- A source unreachable: the check reads "Couldn't be read {date}", and the reviewer decides on the rest.
- The mirror out of date: health shows it late (GOV-052).

**Legal basis.** PDPL (Decree-Law 45/2021). Due diligence under `docs/adr/0021`. Free-zone and mainland registries: which offer machine access is to confirm per authority.

**Size.** M.

**Dependencies.** ARC (feeds), GOV-044. Phase: **Core**.

**Acceptance.**

- No outbound request carries a person's name to a source outside the UAE (a guard on the `Getter` allow-list, ARC).
- Every by-hand check names its source and date.

### GOV-044 · Company verification for the UAE

**Purpose.** Sila verifies each UAE company from the papers its role needs, including its customs identities per emirate, before it acts on files.

**Who.** The company gives its papers. Sila's reviewer (`companies`) decides.

**Today in the code.**

- `registerCompany` (`registry.ts:152`): kind trading or broker; `cr`, `licence`, `customsCode`.
- `PAPER_TYPES` (`catalog.ts:164`): CR, IL, SIG, KCCI, CBL, EXTRACT, UBO, AUTH, BANKLIC, KPALIC, AGENTAPPT, CARRIAGE.
- `papersFor` (`:179`).
- `decideVerification` (`:461`).
- `/admin/verifications`.
- `isHome` decides who registers as a local company (20 call sites, `code-screens.md`).

Verdict: **generalise.** Today the code holds one country's papers; the UAE needs its own.

**Mechanism.**

- **Papers by role (pack data, RUL library names):**

  | Role | Papers |
  |---|---|
  | Every UAE company | Trade licence (issuing authority: the emirate's economic department or a free zone authority; number; expiry) · authorised signatory (the licence's manager, or a power of attorney) · beneficial owners declaration |
  | Importer | Importer code per emirate where it clears (DEC identities) · TRN certificate where registered |
  | Customs broker | Customs broker licence per emirate · each licensed person's card per emirate where the emirate issues cards per person (DEC) |
  | Forwarder / NVOCC | Trade licence with the activity · MPCI party code where it has one (CAR) |
  | Shipping agent | Agency appointment by the line |
  | Bank | Its CBUAE licence (from the register, GOV-027) |
  | Foreign supplier | As built: registry extract, signatory, account (KYB) |

- **Retired papers.** KCCI, KPALIC and IL are retired in the UAE pack.
- **Command.** `registerCompany` takes `{ kind, name, tradeLicence: { authority, number, expires? }, emirate, zone?, email, person }` (ARC-011), kept in `Org.ids.tradeLicence[]`. Customs identities are added after, per emirate (DEC).
- **Expiry.** A paper past its expiry reopens the check (as built for licences: `licenceLapsed`, `policy.ts:286`).

**Screens and controls.**

- Registration: "Trade licence number / رقم الرخصة التجارية", "Issued by / جهة الإصدار" (a select of economic departments and free zone authorities, pack data), "Expires / تاريخ الانتهاء".
- Admin › Verifications: "Verify / توثيق" and "Refuse / رفض", with reasons, as built.

**Edge cases.**

- A free-zone company importing to the mainland: its own importer code at the emirate (DEC). The free-zone licence alone is not enough to clear for home use (FIL regimes).
- A company with licences in two emirates: one company, papers per emirate.

**Legal basis.**

- Scope §5: codes and cards are held per emirate, and per person where the emirate issues them.
- `research/brokers.md`: the importer code fees per emirate, the Dubai broker licence and its representatives.
- The UAE's beneficial-owner rules: the instrument is to confirm.

**Size.** M.

**Dependencies.** DEC (identities per administration), RUL (library, authorities), GOV-043. Phase: **Core**.

**Acceptance.**

- Every verified UAE company holds every paper its role's list requires, each unexpired at verification (a guard).
- The live suites register an importer and a broker in the UAE deployment.

---

## G. Records, signatures, the ledger and verification

### GOV-045 · Retention periods

**Purpose.** Keep each kind of record as long as UAE law requires and no longer, then destroy it, provably.

**Who.** The server, in the daily sweep.

**Today in the code.**

- `KEPT = { mailMonths: 12, personalYears: 5, tradeYears: 10, suggestionYears: 5 }` (`server/src/ops/retention.ts:14`), set from one deployment's law.
- `sweepRetention`: key destruction per year (`auth/yearly.ts`) and ledger events for deletions.

Verdict: **configure.**

**Mechanism.**

- The periods are ARC-045's: `KEPT` comes from the deployment profile, trade records counted from the file's closing (`closed_at`, FIL-032), at or above the floor of 5 years (GCC Common Customs Law Art. 127); whether the UAE keeps 5 years or today's 10 is the owner's question in ARC.
- This item adds Sila's own tax documents (GOV-038), kept for the period the tax law sets (to confirm with a tax adviser), and the holds below.
- The periods for personal data and tax documents are to confirm with counsel and a tax adviser. Until confirmed, the profile keeps today's longer values.
- A record under a hold: an open question from customs, an unclosed deposit (FIL-008), or a sanctions case. Its sweep waits, and the reason is recorded.

**Screens and controls.** None. Health shows the last sweep (GOV-052).

**Edge cases.** Blobs de-duplicated across companies (`code-server.md`, risk 13): a blob goes only when no record referring to it is kept.

**Legal basis.** GCC Common Customs Law Art. 127 (5 years). PDPL (Decree-Law 45/2021).

**Size.** S.

**Dependencies.** ARC-045 (periods, `closed_at`), ARC (hosting, keys), FIL-032. Phase: **Core**.

**Acceptance.** No record is swept before its period plus its holds (a property over the sweep in the database lane). Every sweep leaves its ledger events.

### GOV-046 · Signatures

**Purpose.** Consequential acts are signed by the person taking them, with evidence the ledger names, and Sila's own PDFs are sealed.

**Who.** Every party's people, for the signed acts. The server, for seals.

**Today in the code.**

- `server/src/auth/signing.ts`: a digest of the statement shown.
  - Seats prove it by signing in again (the ID token as evidence).
  - Links prove it by an e-mailed code.
  - Each is used once and named in the ledger.
- 34 signed acts (`isSigned`, `SIGNED` in `@core/actions`).
- The CMS seal needs `SEAL_KEY` and carries no timestamp (`pdf/seal.ts`).

Verdict: **reuse.** UAE PASS comes later (scope §8).

**Mechanism.**

- **As built.** The statement is shown and signed in the language the person reads, with both languages kept.
- **The seal.** It is kept with an RFC 3161 timestamp added where a time-stamping authority is configured (ARC).
- **A signing-method interface.** `method: "reauth" | "code" | "uaepass"`, where `uaepass` is a stub off until UAE PASS (later).
- **Customs and agency acts** (review, questions, outcomes) are not signed, as today. A review is an officer's mark, not a decision.

**Screens and controls.** As built: "Sign / توقيع"; re-sign-in, or the e-mailed code.

**Edge cases.** An expired code: "The code has expired; send a new one."

**Legal basis.**

- Decree-Law 46/2021: Art. 9 (an electronic document as original, with reliable integrity assurance) and Art. 18 (qualified signatures).
- Whether a Director General accepts Sila's records as originals (Art. 9(3)) is to confirm with each administration.
- A TDRA trust-service licence or partner is needed for qualified signatures (Art. 15) (`research/legal.md`).

**Size.** S.

**Dependencies.** ARC (time-stamping, later UAE PASS). Phase: **Core**. UAE PASS signing is **Later**.

**Acceptance.** Every signed act's ledger event names its evidence. No signed act runs from an API key (as built).

### GOV-047 · The ledger and the file record

**Purpose.** Every change to a file is chained and batched, so any holder can check it without trusting Sila. Each party can export its own record of a file.

**Who.** The file's parties; Sila's operations staff (batches); anyone (proofs).

**Today in the code.**

- The hash chain per history.
- RFC 6962 Merkle batches.
- EVM anchoring, off unless configured.
- `/api/ledger/proof`, `/event/:hash`, `/batches`, `/history/:chain` and `/check` (`server/src/routes/ledger.ts:29-143`).
- The file record PDF (`/api/files/:id/record`).
- `LedgerEvent.audience` (`types.ts`).

Verdict: **reuse.**

**Mechanism.**

- Events gain `admin` for the `gov` audience (GOV-003). A reader's view shows a hidden step by its fingerprint (`prev`), as built.
- The file record carries the reader's own view only, in English and Arabic, sealed (GOV-046), its fingerprint in the ledger.
- No change to the chain or the batches.

**Screens and controls.** As built: the History tab's "On the chain / على السلسلة", and "Download the file's record / تنزيل سجل الملف".

**Edge cases.** An administration's events are hidden from another administration's reader, and the chain still verifies (`prev`).

**Legal basis.** GCC Common Customs Law Art. 127 (records kept and accessible). Decree-Law 46/2021 Art. 9 (integrity assurance).

**Size.** S.

**Dependencies.** GOV-003, GOV-046. Phase: **Core**.

**Acceptance.** The existing ledger check passes over every walk. Every reader's history verifies from its first event to its last, with hidden steps present only as fingerprints.

### GOV-048 · The public verification page

**Status: outside the scope.** Today's platform has no public verification page: the owner removed it (`docs/audit/2/PLAN.md` B8.4, round 3, Q10), and SCOPE §6 keeps today's records, signatures and verification (the customs desk's look-up by number, GOV-012; company verification, GOV-044). The design below is kept only as a note for the owner's decision ("Open questions for the owner"); nothing depends on it and it is not built.

**Purpose.** Anyone holding a document can check it on Sila's site with no account:

- a document Sila made, by the code printed on it;
- any file, by its fingerprint, computed in the browser.

The page is never used to look a trade document up by its number.

**Who.** Anyone: a bank, an officer without a seat, a buyer, an auditor.

**Today in the code.**

- No public verify page. It was removed, and the wording check still lists it (`code-screens.md`).
- Public proofs exist: `/api/ledger/proof?file=<sha256>`.
- Rate limits (`LIMITS.proof`).

Verdict: **new.**

**Mechanism.**

- **Verification codes.** Every PDF Sila makes carries a verification code (128-bit random, base32) and its QR. These are the filing package, the bank set, the integrity brief, the file record, the tax invoice, the receipt and the credit note.
  - Table `verify_codes(code, kind, ref, issued, sha256)`.
  - `GET /api/verify/:code` returns `{ kind, number, issued, issuer: "Sila (Arkan Labs)", sha256, batch?, anchored? }`: what the document's first page states, never more.
- **Fingerprints.** The browser computes the SHA-256 of a dropped file (the file is never uploaded) and calls `/api/ledger/proof`. It shows "This exact file is recorded on Sila since {date}", and the batch and anchor where present. It shows no name, file or party.
- **Rate limit.** Per address (ARC).

**Screens and controls.** `/verify` (public site, UXD):

| Control | English | Arabic | States |
|---|---|---|---|
| Field | Verification code | رمز التحقق | Must be 26 characters |
| Button | Check | تحقق | Pending, then a result |
| Drop zone | Or drop the document here: it stays on your device | أو أفلتوا المستند هنا: يبقى على جهازكم | |
| Result: found | Issued by Sila on {date}: {kind} {number}. Fingerprint {sha} | أصدرته صلة في {date}: {kind} {number}. البصمة {sha} | |
| Result: file recorded | This exact file is recorded on Sila since {date} | هذا الملف بعينه مسجّل في صلة منذ {date} | |
| Result: none | Not found on Sila | غير موجود في صلة | The same answer whether a code is malformed or unknown |

**Edge cases.** A modified PDF: its fingerprint differs, and it reads "Not found". A code of a superseded document (a credit note's invoice) reads "Superseded by {kind} {number} on {date}."

**Legal basis.** Decree-Law 46/2021 Art. 9 (integrity assurance). The certificate-of-origin QR rules show the practice (`research/free-zones.md`).

**Size.** M.

**Dependencies.** GOV-038, GOV-046, GOV-047, UXD (public site). Phase: **Core**.

**Acceptance.**

- Every PDF Sila makes has exactly one code that resolves to its fingerprint (a guard over the PDF builders).
- The public answers carry no party, file or person (a guard on the route's schema).

---

## H. Sila's own consoles

### GOV-049 · Organisations console

**Purpose.** Sila staff keep the directory: administrations and centres, agencies, federal bodies, banks, carriers and agents, and the trade's companies, with the seats Sila places at government bodies.

**Who.** Sila staff with `companies`. Removal needs `remove`.

**Today in the code.**

- `/admin/organisations`.
- `addOrg`, `editOrg`, `suspendOrg`, `removeOrg`, `addPersonAt`, `removePersonAt` and `renamePersonAt` (`registry.ts:413`, `530`, `475`, `477`, `418`, `436`, `437`).
- `canAddOrg`, `canEditOrg`, `canSuspendOrg` and `canRemoveOrg` (`policy.ts:1177-1255`).
- `canAddPersonAt` (`:1168`).

Verdict: **generalise.**

**Mechanism.**

- `addOrg` takes the kinds of GOV-001 (customs), GOV-020 (agency), GOV-019 (federal), a bank from the register (GOV-027), and carrier and agent.
- Every government organisation keeps its `domains` and its letter or agreement.
- `addPersonAt` places a government seat at a centre, for customs, or an emirate, for a federal agency.
- Public bodies can never be removed by Sila, only their seats (as built, `policy.ts:1255`).
- Audit: every act, with its reason.

**Screens and controls.**

- Tabs: Companies · Brokerages · Customs · Agencies · Federal · Banks · Carriers ("الشركات · المخلّصون · الجمارك · الجهات · الاتحادية · البنوك · الناقلون").
- Filters: Emirate, State (Verified / Pending / Suspended).
- Buttons: "Add customs administration", "Add agency", "Add federal body", "Add bank", "Add carrier", "Add person", "Suspend", "Remove". Each is disabled without its permission, with the reason "Your seat's permissions don't include this."
- An administration's page: centres (from the pack, read-only), domains, heads with their letters, officers.

**Edge cases.** Adding a second organisation for an administration is refused: "{org} is already on Sila."

**Legal basis.** Scope §2 and §5.

**Size.** M.

**Dependencies.** GOV-001, GOV-019, GOV-020, GOV-027, GOV-054. Phase: **Core**.

**Acceptance.** Each government organisation kind appears on its tab with its letter or agreement. The policy guard over every staff seat in the walks holds.

### GOV-050 · Document rules and the regulation watcher

**Purpose.** Sila staff keep the rules every checklist comes from, per administration, and review every change the watcher finds at a UAE source.

**Who.** Sila staff: `rules` edits rules; `approve` decides changes.

**Today in the code.**

- `/admin/rules`.
- `addRule`, `toggleRule` and `publishRules` (`registry.ts:536-552`); `when.posts` exists.
- `regulationChanged`, `decideRegChange` and `loadResearch` (`:561-568`).
- `publishBan` and `liftBan` (`:572`, `:580`).
- `canEditRules` (`policy.ts:1183`), `canReviewRegulation` (`:1258`).
- The watcher is off on Render, and its sources are one country's (`code-server.md`).

Verdict: **configure.**

**Mechanism.**

- **Rules.** Rules gain `when.admins: AdminId[]` beside `posts`. The rule content is RUL's. This item is the console and the commands.
- **Watcher sources (pack data):**
  - each administration's notices or decisions page;
  - ICP and NAIC;
  - MOFA (attestation);
  - the FTA and the Ministry of Finance (VAT, e-invoicing);
  - MoIAT, MOCCAE and EDE;
  - each municipality's food control;
  - CBUAE (TBML guidance);
  - EOCN (lists and the control list);
  - the UAE legislation portal.
- **Unreachable sources.** UAE sources may refuse requests from abroad (`code-core.md`, risk 11). The watcher fetches through the in-country egress once hosted in the UAE (ARC). Until then, a source refused is shown as "Can't be read from here", never as unchanged.
- **The review.** `decideRegChange(change, "no_change" | "rules_changed", why, rules[])`, as built. A change turned into a ban runs through `publishBan` with `change` (GOV-024).

**Screens and controls.**

- Admin › Document rules: tabs per layer; an administration filter ("All administrations / كل الإدارات"); each rule's source; "Add rule", and "Turn on / Turn off".
- Admin › Regulation changes: Waiting · Decided ("بانتظار القرار · تم البتّ"), each with the source, what was added and what was removed, and "No change to Sila's rules / Rules changed".

**Edge cases.** A source that changes its address: the watcher marks it "Moved", and staff update the pack.

**Legal basis.** ADR 0016: the watcher only notices; the publisher decides.

**Size.** M (the sources, the fetch path, the per-administration filter).

**Dependencies.** RUL (rules content), ARC (egress, feeds). Phase: **Core**.

**Acceptance.** Every rule's citation resolves (existing guard). Every watcher source has a status check, and no refused fetch reads as "no change".

### GOV-051 · Sila analytics

**Purpose.** Sila's own figures across every file, for its staff: by administration, by flow, in AED.

**Who.** Sila staff with `ops`.

**Today in the code.**

- `/api/admin/analytics` (`server/src/routes/ops.ts:63`): duty by month, files by supplier, clearance time, the last 12 months. The SQL writes one fixed time-zone literal.
- `/admin/analytics`.

Verdict: **generalise.**

**Mechanism.**

- The time zone comes from the deployment profile (ARC-001).
- Every figure can be grouped by administration (DEC declarations), by flow (FIL regimes) and by centre.
- **New figures:**
  - securities lodged and closed, and the value open, per administration (FIL);
  - MPCI filings and their CUSRES answers (CAR);
  - Sila's revenue by charge kind, net and VAT (GOV-038);
  - files by opener kind (importer, broker, forwarder).
- Duty is in AED, from the declarations' duty records (DEC).

**Screens and controls.** Admin › Analytics:

- Filters: Administration, Flow, Months (12 / 24).
- Cards: Duty by month · Clearance time · Files by supplier · Deposits · MPCI · Revenue.

**Edge cases.** A month with no duty recorded reads "Not recorded yet", not zero (as built).

**Legal basis.** Scope §6.

**Size.** S.

**Dependencies.** DEC, FIL, CAR, GOV-038. Phase: **Core**.

**Acceptance.** Every figure is one SQL function, used by the screen and nowhere duplicated. Figures are in the pack's time zone.

### GOV-052 · Platform health

**Purpose.** Sila staff see whether everything Sila does by itself keeps up. That includes the UAE's feeds and the government-side tasks.

**Who.** Sila staff with `ops`.

**Today in the code.**

- `/admin/health`; `/api/health/jobs` and `/api/ops` (`routes/ops.ts:41-54`).
- 17 status checks (`server/src/ops/status.ts`).
- Alerts (`ops/alerts.ts`, `opsAlert` system command).

Verdict: **configure.**

**Mechanism.** New checks, each with its threshold as pack data:

| Check | Late after |
|---|---|
| UAE Local Terrorist List (and each other list) fetched | 48 h |
| CBUAE exchange rates | 1 banking day |
| Comtrade benchmarks (reporter 784) | 45 days |
| Tariff version current | On a new version published |
| Tap reachable; payments pending at Tap | 24 h pending |
| Monthly briefs made, per administration with a head | The 3rd of the month |
| Administrations without a head or without domains | At once |
| Sanctions reports open (GOV-041) | 24 h |
| PEP mirror refreshed | 45 days |
| Watcher sources readable | 3 failed days |
| Connectors (ARC; CAR's MPCI) | ARC's thresholds |

The existing checks stay: e-mail, outbox, retention, ledger batches and anchoring, storage.

**Screens and controls.** As built: one row per check, with its state, last run and next run. A failing check shows its message.

**Edge cases.** A check that can't run: "Couldn't run / تعذّر التشغيل", never green.

**Legal basis.** —

**Size.** S.

**Dependencies.** GOV-006, GOV-015, GOV-034, GOV-040, GOV-041, GOV-043, GOV-050, ARC. Phase: **Core**.

**Acceptance.** Every scheduled job has a status check (existing guard), including every job this section adds.

### GOV-053 · Audit log and desk previews

**Purpose.** Every consequential act, by whom and where, searchable by Sila staff. A desk can be opened as one of its officers, read-only, with the opening logged where that administration sees it.

**Who.** Sila staff: the audit for every seat; previews with `preview`.

**Today in the code.**

- `/admin/audit`: workspace filter (trading, broker, customs, agencies, admin) and search.
- `/admin/desks` and `/api/preview/desks` (`routes/api.ts:184`): open a desk as an officer.
- Append-only audit (`code-server.md`).

Verdict: **configure.**

**Mechanism.**

- The audit gains filters by administration and by agency.
- A desk preview is scoped to the officer's administration (GOV-003).
- Each preview opening is written to the admin audit **and** to that administration's access log, as "Sila staff ({person}) opened the desk as {officer}". The administration sees that Sila looked.

**Screens and controls.** Admin › Audit log: Workspace · Administration · Search ("المساحة · الإدارة · بحث"). Admin › Desks: rows per administration and agency, each with "Open as them / افتحوا كما يراه".

**Edge cases.** A preview never acts: every command from a preview session is refused (as built).

**Legal basis.** —

**Size.** S.

**Dependencies.** GOV-003, GOV-016. Phase: **Core**.

**Acceptance.** Every preview opening appears in both logs. No command succeeds in a preview session (a guard).

### GOV-054 · Staff seats and permissions

**Purpose.** Each of Sila's own acts is shown only to a seat holding its permission.

**Who.** Sila's owner, and seats with `admins`.

**Today in the code.**

- `PERMS = ["admins", "companies", "remove", "accounts", "partners", "mail", "ops", "preview", "rules", "approve"]` (`types.ts:15`).
- `permsOf` (`roles.ts`); `staffCan` (`policy.ts:133`).
- `setPerms` and `handOwnership` (`registry.ts:423-424`).
- `/admin/team`.

Verdict: **configure.**

**Mechanism.**

- Two permissions are added:
  - `billing`: GOV-039's staff acts.
  - `screening`: deciding sanctions alerts and recording reports (GOV-041).
- `decideAlert` moves from `companies` to `screening`.
- ARC-020 adds a third, `connections` (the connector framework's partners and exchanges); GOV-055 uses `rules` and `approve`.
- A seat without a list (`EVERYDAY`) does not get any of them.

**Screens and controls.** Admin › Team: each seat's permissions as checkboxes, with "Billing / الفوترة" and "Sanctions screening / فحص العقوبات" added. Nobody changes their own (as built).

**Edge cases.** The owner holds both.

**Legal basis.** —

**Size.** S.

**Dependencies.** —. Phase: **Core**.

**Acceptance.** Every staff command's rule names one permission (existing guard), now including the new ones.

---

### GOV-055 · Requests to UAE authorities under Arkan Labs: the register

**Purpose.** Every approval, specification or agreement Sila needs from a UAE authority is asked under Arkan Labs' name (SCOPE §1) and tracked to its answer, so what each answer unblocks (an upload-file specification, the MPCI accreditation, a federal grant, an administration's values still to confirm) moves on its record, never by memory.

**Who.** Sila staff with `rules` record requests and answers; a second seat with `approve` marks an answer as the basis of a change (RUL-003). Arkan Labs signs the letters outside Sila.

**Today in the code.** None. The to-confirm values are listed per authority in RUL-056's "To confirm" register (export for the authority); nothing records that a request was sent, its reference or the answer. Verdict: **new.**

**Mechanism.**

- **Data.** Table `authority_requests`: `{ id, authority: BodyId | AdminId, subject: "upload_spec" | "accreditation" | "grant" | "to_confirm" | "agreement" | "connection", asks: { item: string; ref?: string }[] /* RUL-056 to-confirm rows, DEC-011 spec ids, CAR-007, GOV-019, ARC-020 partners */, sent?: { on, ref, letter: sha256, by }, answer?: { on, ref, file: sha256, summary: Bi }, state: "draft" | "sent" | "answered" | "closed" | "withdrawn" }`.
- **Commands** (staff, Admin workspace):

  | Command | Inputs | Rule (policy.ts) |
  |---|---|---|
  | `recordAuthorityRequest` | authority, subject, asks[], sent (reference, date, the letter) | `staffCan(st, a, "rules")` |
  | `recordAuthorityReply` | request, reference, date, the answer's file, summary | `staffCan(st, a, "rules")`; the reference is required |
  | `closeAuthorityRequest` | request, reason | `staffCan(st, a, "rules")` |

- **Effects.** An answer never changes data by itself. It is attached as the source of the changes it supports: a pack change (RUL-003, approved by another reviewer), an `UploadSpec` moving from `requested` to `received` (DEC-011), the accreditation record (CAR-007, `recordAccreditation`), a federal grant (GOV-019), a partner moving to `testing` (ARC-020). Each of those records names the request it rests on.
- **Ledger and audit.** Each request and answer: an audit line in the Admin workspace and a ledger event with the letter's and the answer's fingerprints.

**Screens and controls.** Admin › Rules › "Requests to authorities" (الطلبات إلى الجهات), beside RUL-056's "To confirm" tab:

| Control | English | Arabic | States |
|---|---|---|---|
| List | Authority, subject, sent on, reference, state, what it unblocks | الجهة، الموضوع، تاريخ الإرسال، المرجع، الحالة، ما يتوقف عليه | Open first; answered and closed collapse to one line |
| Button | Record a request | تسجيل طلب | `rules` only; the letter and its reference required |
| Button | Record the answer | تسجيل الرد | on a sent request; the reference required |
| Link | From the To confirm register: "Ask the authority" | اطلبوا من الجهة | opens a request with the selected rows |
| Empty | No request recorded yet | لا توجد طلبات مسجلة بعد | — |

**Edge cases.** An authority answers part of a request: the answer is recorded; the rows it does not answer stay open on the request. A request superseded by a newer one: closed with the newer one's id.

**Legal basis.** SCOPE §1 (approvals and requests go under Arkan Labs), §6 (MPCI accreditation), §7 (Arkan Labs asks SPCFZA and RAK Customs for their specifications). The answers' content is each authority's.

**Size.** S.

**Dependencies.** RUL-003, RUL-056, DEC-011, CAR-007, GOV-019, ARC-020, GOV-054. Phase: **Core**.

**Acceptance.**

- Every `UploadSpec` past `requested`, every accreditation record, every federal grant and every pack change whose source is an authority's letter names a recorded request with its answer (a guard over the pack and the records).
- No answer is recorded without the authority's reference.

---

## Existing functions in this area

Every existing command and screen in this section's area, and what the UAE does with it. Nothing in today's platform is lost: what is not kept is replaced, as stated.

### Commands

| Command (`registry.ts`) | UAE | How |
|---|---|---|
| `viewPack` | Keep, change | Per administration (GOV-003, GOV-010) |
| `markReviewed`, `undoReview` | Keep, change | Per administration; the day in UAE time (GOV-011) |
| `askQuestion`, `askDocuments` | Keep, change | Reply-by date and time; per administration (GOV-013) |
| `replyQuestion`, `answerQuestion`, `passOn` | Keep | GOV-013 |
| `setDigest` | Keep, change | Counts per centre for 24 hours and 3 days (GOV-004) |
| `setPostConfig` | Keep, change | Notice in hours; heads of centre or administration (GOV-017) |
| `recordAfterFiling` | Change | Becomes DEC-013's `recordDeclarationStatus` per declaration; the customs seat added to its rule; `afterFiling` on (GOV-018) |
| `openJoinLink`, `closeJoinLink`, `askToJoin`, `decideJoin` | Keep, change | Domain required, from the administration's domains; extended to agencies (GOV-016, GOV-026) |
| `recordBrief` | Keep, change | Per administration, with centre sections (GOV-015) |
| `setShared` | Keep, change | Optional administration (GOV-002) |
| `setBackstop` | Keep, change | Hours (GOV-026) |
| `viewAgencyFile`, `markAgencyChecked`, `planAgency`, `recordSample`, `recordResults`, `recordOutcome` | Keep | UAE desk records; booking with time; the reference is required on an outcome (GOV-023) |
| `publishBan`, `liftBan` | Change | Proposals with scope and regimes (RUL-038, RUL-003); UAE bodies (GOV-024) |
| `nameBank`, `askAnotherBank` | Keep, change | The CBUAE list (GOV-027) |
| `makeBankSet`, `presentBankSet`, `presentAsTheyAre`, `sendSetOriginals`, `recordBankAct`, `sendAdvice`, `answerAmendment`, `answerWaiver`, `declineCredit`, `declineAmendment`, `sendCreditCancel`, `answerCreditCancel`, `recordCreditCancel`, `recordSetPdf`, `shareWithBank`, `closeBankSpace` | Keep | UAE banking days (GOV-028) |
| `receiveOriginals` | Keep, change | Optional `from` for a nominated bank outside Sila (GOV-028) |
| `answerCollection`, `setCollectionTerms`, `instructCollection`, `refuseCollection`, `honourCollection`, `recordBankRelease`, `releaseGoods`, `instructBankOnGoods` | Keep | GOV-029 |
| `askFinancing`, `answerFinancing`, `recordMurabahaSale` | Keep, change | Murabaha offered by the bank's Islamic flag (GOV-030) |
| `recordGuarantee`, `returnGuarantee`, `returnGuaranteeToBank`, `cancelGuarantee` | Keep | GOV-031 |
| `nameSellerBank` | Retire in the UAE (pack flag off) | GOV-033; the seller's bank is set aside |
| `toppedUp` | Keep, change | Methods card and Apple Pay; AED (GOV-034) |
| `screened` | Keep, change | The `eocn` list (ARC-035); vessels (GOV-040, GOV-042) |
| `decideAlert` | Keep, change | Permission `screening`; the effects of GOV-041 |
| `suspendOrg`, `removeOrg` | Keep | GOV-041, GOV-049 |
| `diligenced`, `reviewFinding`, `checkByHand`, `giveKyb`, `kybCarried` | Keep, change | Local PEP mirror; UAE registries by hand (GOV-043) |
| `decideVerification` | Keep | UAE papers (GOV-044) |
| `registerCompany` | Keep, change | Trade licence fields (GOV-044) |
| `addOrg`, `editOrg`, `addPersonAt`, `removePersonAt`, `renamePersonAt` | Keep, change | Government kinds, domains, letters, centres (GOV-049) |
| `setPerms`, `handOwnership`, `fillOwner`, `deleteAccountOf`, `clearFiles` | Keep | Two new permissions (GOV-054) |
| `addRule`, `toggleRule`, `publishRules` | Change | `addRule` and `toggleRule` become proposals (RUL-003), `publishRules` part of `publishPack` (RUL-001); `when.admins` (GOV-050) |
| `regulationChanged`, `decideRegChange`, `loadResearch` | Keep, change | UAE sources (GOV-050) |
| `opsAlert`, `sendDigests`, `remindDue` | Keep, change | Hours-aware reminders (GOV-013); new alerts (GOV-052) |

### New commands this section adds

| Command | Rule | Item |
|---|---|---|
| FIL-008's `recordRefunded`, `recordSecurityReleased`, `recordSecurityForfeited` and FIL-006's `recordExtension` (customs seat added) | `customsSees` ∧ the security at the seat's administration | GOV-014 |
| `askCustomsGuarantee`, `issueCustomsGuarantee`, `declineCustomsGuarantee`, `endCustomsGuarantee` | `onImporterSide` / `canActAsBank` | GOV-032 |
| `recordFoodTransfer` | `agencyActs` ∧ the receiving emirate's food body | GOV-025 |
| `setBillingDetails` | `isTeamAdmin` at a paying company | GOV-039 |
| `checkTrn` | `staffCan("billing")` | GOV-039 |
| `adjustBalance` | `staffCan("billing")` | GOV-039 |
| `recordSanctionsReport`, `recordSanctionsLift` | `staffCan("screening")` | GOV-041 |
| `recordAuthorityRequest`, `recordAuthorityReply`, `closeAuthorityRequest` | `staffCan("rules")` | GOV-055 |

### Screens

| Screen | UAE | How |
|---|---|---|
| `/customs` (pre-arrival desk), `/customs/arrivals` | Keep, change | Per administration; flow filter; 24-hour window; new Deposits tab (GOV-004, GOV-014) |
| `/customs/pack` | Keep, change | Two new tabs: Route and declarations, and Deposits and guarantees (GOV-010) |
| `/customs/lookup` | Keep, change | More numbers; per administration (GOV-012) |
| `/customs/questions` | Keep | GOV-013 |
| `/customs/brief` | Keep, change | Per administration, with a centre filter and a Deposits tab (GOV-015) |
| `/customs/officers` | Keep, change | Domains required; roles (GOV-016) |
| `/customs/post` | Keep, change | Renamed Centre settings; hours (GOV-017) |
| `/customs/library` | Keep | The UAE library (RUL) |
| `/agency`, `/agency/file`, `/agency/lookup`, `/agency/measures`, `/agency/questions`, `/agency/settings` | Keep, change | UAE bodies and routing; Agencies phase (GOV-020 to GOV-026) |
| `/trade/bank-set`, `/request/bank-set`, bank components | Keep | GOV-028 to GOV-031 |
| `/trade/settings` Billing card | Keep, change | Every paying kind; invoices and receipts; billing details (GOV-039) |
| `/pay/simulated` | Keep | Test only (GOV-034) |
| `/admin` and `/admin/organisations`, `verifications`, `monitoring`, `rules`, `analytics`, `health`, `audit`, `desks`, `team` | Keep, change | GOV-049 to GOV-054, GOV-040 to GOV-044 |
| `/admin/reviews` (reading performance), `/admin/help`, `/admin/suggestions`, `/admin/reset` | Keep | Unchanged by the UAE |
| `/join` | Keep | GOV-016 |
| `/verify` (public) | Not built: removed by the owner (audit 2 B8.4); GOV-048 is outside the scope | GOV-048 |
| Admin › Billing | New | GOV-039 |
| Federal desk (empty by default) | New | GOV-019 |

---

## To confirm with authorities

| With | What | Item |
|---|---|---|
| Each customs administration | Who may nominate a head and approve officers; its official e-mail domains; the name of its units in English and Arabic; whether it accepts Sila's records as originals (Decree-Law 46/2021 Art. 9(3)); whether it offers a public check of importer codes and broker cards; the guarantee forms and amounts it accepts | GOV-001, GOV-016, GOV-032, GOV-043, GOV-046 |
| Each customs administration | Deposit deadlines, grace periods and deductions as they apply today (FIL holds them; the customs view reads them) | GOV-014 |
| ICP | What a federal instrument lets ICP receive from a private platform: none, aggregate figures, or named fields | GOV-019 |
| NAIC | Its name in Arabic as published | GOV-019 |
| MOFA | The reference of the instrument suspending trade with Iran, and its scope (origin, transhipment, parties, payment) | GOV-009 |
| EOCN | The Local Terrorist List's publication format, fields and stable address; its notification alert system; whether Sila, holding prepaid balances, holds funds under Cabinet Decision 74/2020; to whom, how and how fast Sila reports a confirmed match | GOV-040, GOV-041 |
| Each municipality and ADAFSA | The title in English and Arabic of its certificate for food landed in another emirate; its fee, deposit and processing days; its outcomes' names; its working week | GOV-022, GOV-025 |
| UAQ and Fujairah | Which body releases food at their ports | GOV-020 |
| MOCCAE, MoIAT, EDE | Their published procedures for each plan and decision; the articles to cite | GOV-022 |
| Free zone authorities and the National Economic Register | Whether their registers offer machine access | GOV-043 |
| FTA and a tax adviser | Whether VAT on Sila's fees falls due on the wallet top-up or on each charge; the current list of tax invoice contents; the retention period for Sila's tax documents | GOV-038, GOV-045 |
| Ministry of Finance | The e-invoicing dates that apply to Arkan Labs | GOV-038 |
| Counsel | Retention periods for trade records and personal data; the UAE beneficial-owner instrument | GOV-044, GOV-045 |
| Tap | Its licence for UAE merchants; Apple Pay on the hosted page; AED settlement | GOV-034 |
| CBUAE | The current register of licensed banks, with Islamic banks and Islamic windows marked | GOV-027 |
| UN Comtrade | Coverage of reporter 784 by year | GOV-006 |

## Open questions for the owner

1. **Consent by an opener for an absent importer.** A broker or forwarder may open a file for an importer that is not on Sila. Should it be able to consent to customs seeing the file before arrival, by a signed statement that it acts with the importer's authority? If not, such files never reach a customs desk until the importer joins. (GOV-002)
2. **Billing amounts the scope leaves open.** The file fee (AED 100) and the MPCI fee (US$15, AED 55, per bill of lading) are fixed by SCOPE §9 (owner, 25 December 2026). Still open:
   - the free files each company starts with, if any;
   - the largest single payment;
   - the low-balance threshold.

   (GOV-034 to GOV-037)
3. **MPCI amendments.** Is each bill charged once, with amendments and resubmissions free (the default designed), or is each accepted submission charged? (GOV-037)
4. **Unused balance.** When a company closes its account, or a payment was made in error, is its unused balance refunded to the card? (GOV-035, GOV-039)
5. **Price checks for banks.** Should banks examining a set see Sila's price finding against benchmarks, as CBUAE's trade-based money laundering guidance asks banks to spot over- and under-invoicing? Today reference prices are customs' alone. (GOV-028)
6. **Sila's own prices as a benchmark.** Should customs' benchmark use, beside Comtrade, the median of confirmed invoice prices across Sila's files (aggregate, other traders never named)? It would be sharper, and it uses traders' data for customs. (GOV-006)

7. **A public verification page.** You removed it from today's platform (audit 2, B8.4). GOV-048 keeps a design for one (a code printed on every PDF Sila makes, and a fingerprint check in the browser) as a note only. Do you want it back for the UAE deployment? Until you say so it is not built. (GOV-048)

## Outside the scope, noted

- Advising, confirming and negotiating banks' acts on Sila (the seller's bank is set aside, scope §5 and §10).
- UAE PASS sign-in, signing and eSeal, and UAE hosting (later, scope §8). GOV-046 leaves the hook.
- AI reading of documents (later, scope §8). No signal here uses it.
- Desks for agencies before the commercial core is done (scope §2). GOV-020 to GOV-026 are built after it. Their documents are on the checklist from Core.
- Land transit to Oman and Saudi Arabia (next phase), export of UAE-made goods and temporary admission (later): no customs signal, deposit view or brief figure for them is designed.
- Issuing delivery orders (later, port by port). Only the MPCI-with-DO bundle switch is designed, and it is off.
- Machine-to-machine links to emirate customs systems, MOFA eDAS, ZAD, ECAS and bank networks (MT7xx, Komgo, haifin) (later, scope §7). Every reference they would carry is recorded by hand now.
- A federal brief or federal file access beyond what an instrument provides (GOV-019 stays empty by default).
- A public verification page (GOV-048): removed by the owner from today's platform (audit 2, B8.4); not in SCOPE §6; kept as a note and an open question only.
