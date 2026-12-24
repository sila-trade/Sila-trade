# 04 · Declarations, the broker desk and self-clearance (DEC)

Part of the UAE blueprint. Works to [`docs/uae/SCOPE.md`](../SCOPE.md) (fixed 24–25 December 2026). Research behind it: [`docs/uae/research/`](../research/).

## Overview

This section covers the declaration as Sila prepares it in the UAE, and the people who prepare it.

- **One shipment file can hold several declarations.** Each leg that FIL marks as needing one gets a declaration in that leg's customs administration (DEC-001). Each declaration is prepared to a **declaration profile**: the data that describes one emirate's customs system (DEC-002). There are seven profiles: Dubai Mirsal 2, Abu Dhabi ATLP/CustomsGX, Sharjah SILS, Ajman Enjaz, Umm Al Quwain, Ras Al Khaimah Al Saqr and Fujairah AlFajr.
- **The declaration type follows the regime and the profile** (DEC-003). The values come from one dataset in which every field names its source document and the checked value behind it (DEC-004 to DEC-006).
- **The declaration sheet** shows those values with their sources and any conflicts (DEC-007, DEC-008). A team member prepares it and a person holding a valid representative card in that administration approves and signs it (DEC-009).
- **Filing at launch has three paths:**
  - the declarant keys the values into the emirate's system from the sheet, using the filing package (DEC-010);
  - for Sharjah (SILS) and Ras Al Khaimah (Al Saqr), the declarant uploads a file that Sila produces in the system's own format (DEC-011);
  - in Sharjah, the declarant files at the counter with the printed package.
- **After filing, Sila records what the customs system did, under its own references.** That covers the declaration number (DEC-012), the status (DEC-013), correction requests (DEC-014), cancellations (DEC-015), and fees and refund claims (DEC-016). Machine-to-machine filing comes later, on ARC's connector framework (DEC-017).
- **An importer may declare its own goods without a broker** where the administration allows it (DEC-018, DEC-019).
- **The broker desk covers every emirate a brokerage works in:**
  - clearing licences per emirate (DEC-020) and representative cards per person and per emirate (DEC-021);
  - importer codes per emirate (DEC-022);
  - appointments per administration, and a broker named on each declaration (DEC-023);
  - the desk filtered and grouped by administration (DEC-024), the clients (DEC-025), the team of clerks and licensed brokers (DEC-026), the office papers (DEC-027) and questions from customs (DEC-028);
  - opening a file for a client and paying for it (DEC-029), the broker's register of transactions (DEC-030), and a watch on licences, cards and codes as they near expiry (DEC-031).

**Customs decides in its own system.** Sila prepares the declaration, carries it to the declarant and records what the system shows, with that system's reference. Every check is a fixed rule on codes and confirmed fields. A UAE fact the research does not settle is held as data and listed under "To confirm with authorities".

### What this section assumes from the others

| Prefix | Assumed |
|---|---|
| ARC | The UAE deployment knows its **administrations** (the seven emirate customs administrations plus the federal layer), each with an id, its names in English and Arabic, its posts and its customs organisation. Data is scoped per administration: a customs organisation sees only its own declarations. ARC also provides the **connector framework** (partners, exchanges, outbox, transports, simulators), the projection mechanism on which this section defines its `declarations` and `credentials` tables, the time arithmetic and scheduler (ARC-017, ARC-018), the signing service and the ledger. Consent to customs per administration is GOV-002's. |
| FIL | The file has **legs** (FIL-004: `Leg { id, kind, mode, from, to, procedure, cover, decl, … }`; a leg's post and administration come from its places, FIL-003) and **flows** (FIL-002: import for home use, bonded transfer, re-export, the free-zone moves). FIL says which legs need a declaration (`declarationsDue(file)`). It holds the deposit and guarantee ledger and the obligations after filing: MOFA attestation within 14 days, supporting documents, the deadlines for exit proof, release and closure of the file. FIL also defines the generic "open a file" command, who may open (importer, broker, forwarder) and which documents each party sees. |
| RUL | The UAE rules pack: 12-digit tariff, the **tax engine** (5% duty, 5% import VAT with the TRN and the reverse charge, excise, anti-dumping), the fee schedule (Cabinet Res 45/2009 and local fees), preferences (GCC, GAFTA, CEPAs), requirements and documents, places (posts, airports, land crossings, free zones by emirate), AED, holidays and the weekend. RUL also provides the pack mechanism that carries this section's profile data, the **library overlay** that gives each document its UAE name, and the importer's papers: trade licence and TRN certificate. |
| CAR | The delivery order recorded with its number and issuer; the MPCI filing and its CUSRES status; the arrival; the transport documents and their numbers; the manifest or voyage references the carrier's agent gives. |
| GOV | The customs pre-arrival desk per administration. Sila staff verification of papers, licences and cards. **Billing:** one fee per file, charged to whoever opens it. Payments in AED. Notices and e-mail. |
| UXD | The full screen map, navigation, shared components and the UAE glossary. This section names each screen's sections, controls, labels and states; UXD assembles them. |

## Items

| ID | Title | Verdict | Size | Phase |
|---|---|---|---|---|
| DEC-001 | Declarations per leg and per administration | Generalise | L | Core |
| DEC-002 | Declaration profiles, one per emirate's system | New | M | Core |
| DEC-003 | Declaration types per regime and per profile | New | M | Core |
| DEC-004 | The declaration dataset: every field, its source, its checked value | Generalise | L | Core |
| DEC-005 | Taxes, fees and claims on the declaration | Generalise | M | Core |
| DEC-006 | Linked declarations and previous-document references | New | M | Core |
| DEC-007 | Readiness: what holds the approval and what only flags, per profile | Generalise | M | Core |
| DEC-008 | The declaration sheet screen | Generalise | L | Core |
| DEC-009 | Two-step approval: a team member prepares, a card holder approves | Generalise | M | Core |
| DEC-010 | The filing package PDF per profile | Generalise | M | Core |
| DEC-011 | Upload files in the system's own format (SILS, Al Saqr) | New | L | Core |
| DEC-012 | Recording the system's declaration number | Generalise | S | Core |
| DEC-013 | Recording the declaration's status in the system | Generalise | M | Core |
| DEC-014 | Corrections (amendment requests) | New | M | Core |
| DEC-015 | Cancellations | New | M | Core |
| DEC-016 | Customs fees paid and refund claims | New | M | Core |
| DEC-017 | Machine-to-machine filing through the connector framework | New | XL | Later |
| DEC-018 | Self-clearance: who may, and what the importer must hold | New | M | Core |
| DEC-019 | Self-clearance screens in the trade workspace | Generalise | M | Core |
| DEC-020 | A brokerage's clearing licences, per emirate | New | M | Core |
| DEC-021 | Representative cards, per person and per emirate | Generalise | M | Core |
| DEC-022 | Importer codes, per emirate | Generalise | M | Core |
| DEC-023 | Appointments per administration, and the broker of each declaration | Generalise | L | Core |
| DEC-024 | The broker desk across emirates, filtered and grouped by administration | Generalise | M | Core |
| DEC-025 | Clients, per emirate | Generalise | S | Core |
| DEC-026 | Team: clerks and licensed brokers; who handles which client and declaration | Generalise | M | Core |
| DEC-027 | A brokerage's office papers | Configure | S | Core |
| DEC-028 | Questions from customs, by administration | Generalise | S | Core |
| DEC-029 | A broker opens a file for a client, and pays for it | Generalise | M | Core |
| DEC-030 | The broker's register of customs transactions (GCC CCL Art. 115) | New | S | Core |
| DEC-031 | Expiry watch on licences, cards and codes | New | S | Core |

## The model in one view

```
Shipment file (FIL) ──< Leg (FIL) ──1 Declaration (DEC-001) ──> Profile (DEC-002, pack data) ──> Type (DEC-003)
                                        │   ├── declarant: brokerage | importer (self, DEC-018)
                                        │   ├── links ──> other declarations (DEC-006)
                                        │   ├── dataset @ approval, @ filing (DEC-004, sha256)
                                        │   ├── package PDF, upload file (DEC-010, DEC-011)
                                        │   ├── number, statuses[] (DEC-012, DEC-013)
                                        │   ├── amendments[], cancellation (DEC-014, DEC-015)
                                        │   └── fees[], refunds[] (DEC-016)
Organisation ──< Credential (DEC-020..022): clearing_licence | representative_card (per person) | importer_code
Mandate (appointment) ──> administrations[] (DEC-023)
```

**The declaration's states** (generalising `DeclState`, `web/src/lib/sila/types.ts:743`):

```
not_ready ──prepare──> draft ──approve (signed)──> approved ──record number──> filed ──(statuses recorded)──> closed
   ^                     │                          │                            │
   └── source changed ───┘<──── source changed ─────┘                            ├── amendment cycle (DEC-014): stays filed
                                                    └── withdraw approval        └── cancellation cycle (DEC-015) ──> cancelled
```

- **`closed`** is set when FIL closes the leg: release recorded, or exit proved and the deposit settled.
- **`cancelled`** is set only once customs' cancellation is recorded. The leg then needs a new declaration, linked by `replaces`.
- **What became of `audited` and `released`:** today's states `audited` and `released` become **status kinds** recorded on a filed declaration (DEC-013). The UAE systems give their own status lists, and the lifecycle in Sila must not assume one system's.

---

## DEC-001 Declarations per leg and per administration

**Purpose.** A file can carry several declarations, one per leg that needs one, each in its leg's administration and each with its own declarant and broker.

**Who.**
- The importer, every brokerage named on one of the file's declarations, and customs (each administration sees only its own declarations).
- Workspaces: trade, broker and customs.

**Today in the code.**
- One declaration per file: `Shipment.declaration: Declaration` (`web/src/lib/sila/types.ts:1078`). Its type is `types.ts:744-772`, a linear `DeclState` (`types.ts:743`).
- One broker per file: `Shipment.broker`, `awaitingBroker`, `brokerAskedAt` and `brokerDeclined` (`types.ts:964-972`).
- One post per file: the `post` column (`server/src/db/schema.ts:54`), with `decl_state` as a column (`schema.ts:63`).
- About 137 reads of `.declaration`, `declStage()` or `declarationOf()` and about 308 reads of `s.broker` across `web/src` and `server/src`.
- Facts are read in one place: `declared.ts:114-148`.
- The rule that a changed source undoes the approval is `declarationChanged` (`actions.ts:660-672`). After filing nothing changes.

**Verdict:** generalise.

**Mechanism.**

*Data.*

```ts
type Declaration = {
  id: string;                    // "<file>-D<n>", n from 1 in order of creation
  file: string; leg: string;     // FIL leg the declaration is for
  administration: string;        // ARC administration id; equals the leg's
  profile: string;               // DEC-002 profile id (pack data)
  type: string;                  // DEC-003 type id within the profile
  post: string;                  // RUL post; must belong to `administration`
  declarant: { kind: "broker"; org: string } | { kind: "importer"; org: string };
  awaitingBroker?: string; brokerAskedAt?: string; brokerDeclined?: { org: string; at: string; reason?: string };
  links: DeclLink[];             // DEC-006
  replaces?: string;             // a cancelled declaration this one replaces (DEC-015)
  state: "not_ready" | "draft" | "approved" | "filed" | "closed" | "cancelled";
  preparedBy?: string; preparedAt?: string;
  approvedBy?: string; approvedAt?: string; approvedCard?: string;   // DEC-021 credential id used
  channel?: "keyed" | "upload" | "counter" | "m2m";                   // how it was filed (DEC-012)
  number?: string; numberNorm?: string; filedAt?: string; filedBy?: string; printout?: string; // doc id
  kept?: { rates?: KeptRates; parties?: KeptParties; dataset?: { sha256: string; at: string; stage: "approved" | "filed" } };
  entered?: Record<FieldKey, { value: string; by: string; at: string }>; // broker-entered fields (DEC-004)
  package?: PackageRecord; upload?: UploadRecord;                       // DEC-010, DEC-011
  statuses: StatusRecord[]; amendments: Amendment[]; cancellation?: Cancellation; // DEC-013..015
  fees: FeeRecord[]; refunds: RefundClaim[];                            // DEC-016
  goneAhead?: WentAhead[];                                             // flags approved past (existing went-ahead.ts)
};
```

- **Where the declarations live.**
  - `Shipment.declarations: Declaration[]` replaces `Shipment.declaration`.
  - `Shipment.broker` is no longer stored. The file's brokers are derived: `brokersOf(s) = unique(d.declarant.org for broker declarations)`.
  - A projection table (ARC) holds `declarations(id, file, administration, profile, type, declarant_org, declarant_kind, importer, state, number_norm, filed_at, updated_at)`, indexed on `(declarant_org, administration, state)` and `(importer, state)`, with a unique index on `(administration, number_norm)` where `state <> 'cancelled'`.
- **Facts are read in one place.** `declared.ts` becomes per declaration: `declarationsOf(s)`, `declarationOn(s, leg)`, `declStage(d)`, `filedInCustoms(d)` and so on. `check-facts.mjs` keeps every reader on these functions.
- **Creation is a rule, never a click.**
  - When FIL's `declarationsDue(file)` changes (the file opened, a leg added, the regime changed), Sila creates the missing declarations in `not_ready`. It drops the ones never prepared whose leg no longer needs one.
  - A declaration past `draft` is never dropped. A changed leg on such a declaration raises the flag "the leg changed after approval" and undoes the approval (as `declarationChanged` does today).
- **Commands.** Every existing declaration command gains the declaration id: `prepareDeclaration(file, decl)`, `approveDeclaration(file, decl)`, `recordFiled(file, decl, number, printout?)`.
- **Who may act.** The `policy.ts` rules move from `a.org === s.broker` to `isDeclarantOf(st, a, d)`: the actor's organisation is the declaration's declarant, and the person is on its team and has not left.
- **A source changes.** `declarationChanged(st, s)` becomes `declarationChanged(st, s, docIds)`. It undoes preparation or approval only on the declarations whose dataset (DEC-004) reads one of the changed documents, and tells each of their declarants.

*History, audit and ledger.*
- Each act writes a history event naming the declaration ("the declaration at Jebel Ali", by its post and type).
- The audit entry carries the declaration id.
- The ledger event carries `{ file, decl, administration }`.

*Notifications.* Through the act table (`workflow/acts.ts`). Today's `declaration.prepare`, `declaration.approve` and `declaration.file` acts (`acts.ts:426-437`) become per declaration and tell:
- the importer;
- the declarant;
- the customs organisation of that administration only (GOV).

**Screens and controls.**
- On the file (FIL's file page), a card titled "Declarations" (البيانات الجمركية) lists one row per declaration: leg (from → to), administration, type name, declarant ("You" (أنتم) for the importer, or the brokerage name), state, number.
- Each row links to its sheet. The full layout is in DEC-008.
- States:

| State | What the card shows |
|---|---|
| Empty | No leg needs a declaration yet: the card is not shown |
| Pending | The declarant is not named yet: the row shows "No broker named" (لم يُسمَّ مخلّص) and the "Name the broker" (سمّوا المخلّص) action from DEC-023 |
| Done | Closed rows collapse to one line: who, when, the number |

**Edge cases.**
- A bonded transfer: discharged at Khor Fakkan, cleared at Jebel Ali. This is two declarations: a transit declaration at the Sharjah post and an import declaration at the Dubai post linked to it (DEC-006). Today's place check (port of discharge equals the file's post) moves to FIL's leg check.
- A double-bonded move via Sajaa: three legs, with declarations only where FIL marks one as due.
- A leg whose administration changes (Ajman cargo now clearing in Sharjah) before approval: the declaration is replaced, with a history line. After approval: the approval is undone and the declarant is told.
- Two declarations with the same broker: each has its own steps. The desk lists them apart.

**Legal or authority basis.**
- GCC Common Customs Law (CCL) Art. 47: a detailed declaration for any goods cleared.
- Constitution Arts. 11 and 120: customs law is federal; operations stay with each emirate (legal.md).
- Clearance is pinned to the destination emirate, and bonded corridors run per emirate (pains.md, ports.md §10).

**Size:** L. The model, migration of every reader, the projection table and the walks re-baselined across regimes.

**Dependencies:** ARC (administrations, scoping, projection tables), FIL (legs, `declarationsDue`, regimes). Phase: Core.

**Acceptance.**
- Rules that hold:
  - For every file in every generated walk, the set of declarations not cancelled equals FIL's `declarationsDue(file)`, one per due leg.
  - No code reads `Shipment.declaration` or `Shipment.broker` (a `check-facts.mjs` rule).
  - Every declaration command refuses a declaration id that is not on the file.
  - A customs seat of administration X never receives a declaration of administration Y (projection test over every walk).
- Walks: the generated walks gain the regime × administration axis (FIL's combos), with a guard `server/test/declarations-per-leg.test.ts`.
- Live suite `declarations-ae.cjs`: a bonded file Khor Fakkan → Jebel Ali with two declarations by two brokers.

---

## DEC-002 Declaration profiles, one per emirate's system

**Purpose.** Hold, as data, everything that differs between the emirates' customs systems. One engine then prepares declarations for all seven.

**Who.**
- Sila staff keep the profiles, with the rules permission (the `staffCan(st, a, "rules")` rule in `policy.ts`).
- Declarants and customs read them.
- Workspace: admin (edit); every other workspace reads.

**Today in the code.**
- One national form is written into code: `FORM_LAW`, `FORM_BOXES` (boxes 1–59), `NOT_ON_SHEET` and `NOT_ON_SHEET_BY_MODE` (`web/src/lib/sila/declaration-form.ts:19-78`), and `ITEM_BOXES` (`declaration-form.ts:104-107`).
- The filing system is named in act names and words (`acts.ts:437`; `server/src/pdf/filing.ts:12-16`): today the code holds one system's name; the UAE needs the profile's system name.
- The arrival and delivery-order rules are fixed: `beforeGoods` (`procedure.ts:425`).

**Verdict:** new. Today's form becomes one profile's data in the same registry, so nothing is lost.

**Mechanism.**

*Data: the profile is a record of the rules pack (RUL), validated by a schema in the core.*

```ts
type DeclarationProfile = {
  id: string; version: string; administration: string;
  system: { name: Bi; operator?: Bi };               // "Mirsal 2"; official names as data
  status: "draft" | "live";                          // draft: shown to staff only
  types: DeclType[];                                 // DEC-003
  fields: ProfileField[];                            // DEC-004: canonical field -> the system's field
  number: { label: Bi; kinds: ("declaration" | "temporary" | "final")[]; pattern?: string; example?: string; source: Cite };
  statuses: ProfileStatus[];                         // DEC-013
  filedAgainst: { arrival: "required" | "not_required" | "to_confirm"; deliveryOrder: "required" | "not_required" | "to_confirm"; source?: Cite };
  channels: { keyed: true; counter?: Cite; upload?: string /* UploadSpec id, DEC-011 */; m2m?: string /* connector id, DEC-017 */ };
  attachments: { order: DocType[]; oneByOne: boolean; source?: Cite };
  package: { lead: "ar" | "en"; fieldOrder: "profile" | "canonical" };
  selfClearance: SelfClearanceRule;                  // DEC-018
  amendment: { allowed: "yes" | "to_confirm"; before?: "inspection" | "release" | "to_confirm"; fee?: FeeId; source: Cite };
  cancellation: { allowed: "yes" | "to_confirm"; reasons?: { id: string; name: Bi }[]; fee?: FeeId; source: Cite };
  refunds: { kinds: RefundKind[]; source?: Cite };
  printout?: { reader: string /* fixed-rule layout id, server/src/reader */ };
  confirm: { item: string; ask: string; of: string }[];  // open facts, shown to staff and listed in this document
};
```

- **Every UAE fact in a profile carries its `Cite`:** the law, a notice, an authority page, or the research note. A value without one is `"to_confirm"`. The engine treats `"to_confirm"` as the safe default and says so on the sheet: a "to_confirm" rule flags, it never holds.

*The seven profiles at launch (status `live`; facts from the research; everything else `to_confirm`):*

| Profile id | System | Administration (EN · AR) | Filing paths at launch | Known (source) |
|---|---|---|---|---|
| `ae-dxb-mirsal2` | Mirsal 2 | Dubai Customs · جمارك دبي | Keyed | Sea flow: MPCI → ACI → DO via Dubai Trade → bill of entry in Mirsal 2 → release, 98% automatic. Supporting documents within 30 days. Business code via Dubai Trade (AED 120 new, 25 renewal), suspended after 6 months with no transaction (brokers.md). B2B web services only for eligible high-volume partners (benchmarks.md) |
| `ae-auh-atlp` | ATLP / CustomsGX | Abu Dhabi Customs (General Administration of Customs) · الإدارة العامة للجمارك – أبوظبي | Keyed | BOE, DO, BL and packing list uploaded to ATLP; 89% of clearances before arrival. Customs code via TAMM (AED 100 / 25). Decision 14/2026 on authorised declarants (brokers.md, competition.md) |
| `ae-shj-sils` | SILS | Sharjah Customs (SPCFZA) · جمارك الشارقة | Keyed; upload file; counter | Bill of entry from any Sharjah customs point, wherever the goods are. Self-clearing at the counter (KCT, SICD, Sajaa, SCT). Importer code AED 125 / 25, valid 1 year (Gulftainer advisory, Jul 2026; brokers.md) |
| `ae-ajm-enjaz` | Enjaz | Ajman Department of Ports and Customs · دائرة الموانئ والجمارك – عجمان | Keyed | Import declaration AED 70; FZ entry or exit AED 20; broker card AED 150 (brokers.md). Re-export declaration AED 100 (free-zones.md) |
| `ae-uaq` | To confirm | Umm Al Quwain Ports, Customs and Free Zone Corporation | Keyed | Almost nothing public; federal fees assumed (brokers.md) |
| `ae-rak-alsaqr` | Al Saqr | RAK Customs · جمارك رأس الخيمة | Keyed; upload file | Declaration AED 70 plus gate pass AED 20; e-manifest (Notice 11/2025); electronic archiving (Notice 17/2025); Circulars 3 and 4/2026 (brokers.md) |
| `ae-fuj-alfajr` | AlFajr | Fujairah Customs · جمارك الفجيرة | Keyed | Linked to the federal platform. A Fujairah code and a Fujairah-approved broker required (brokers.md) |

The administrations' names are ARC's data. The Arabic of the system names is confirmed with each authority.

*Commands.* `saveProfile(profile)` and `publishProfile(id, version)` reuse the rules-publishing pattern (`addRule`, `publishRules`):
- **Who may:** staff with the `rules` permission save; staff with `approve` publish.
- **What publishing reaches:** a published version applies to declarations not yet approved. An approved declaration keeps the profile version it was approved under (`kept.profile`).
- **Audit:** every save is audited with a diff.

**Screens and controls.**
- Admin › Rules › "Declaration profiles" (نماذج البيانات الجمركية): one row per profile, with its state and the count of open facts to confirm.
- The profile screen has tabs: "Types" (الأنواع), "Fields" (الحقول), "Numbers and statuses" (الأرقام والحالات), "Channels" (قنوات التقديم), "Self-clearance" (التخليص الذاتي), "Corrections and cancellations" (التعديل والإلغاء), "To confirm" (للتأكيد).
- Buttons: "Save a draft" (احفظوا مسودة); "Publish" (انشروا), which is disabled until every field the profile marks `required` has a mapping or a reason.
- Declarants never see the admin screen. The sheet shows the profile only through its names and labels.

**Edge cases.**
- A profile with no field guide: the sheet shows the canonical field names (DEC-004) and says the system's own labels are being confirmed.
- A profile changes after approval: the approved declaration keeps its version. The desk shows "approved under the earlier profile" only if a field it fills changed.

**Legal or authority basis.**
- CCL Art. 48: the Director General specifies the documents and the information.
- Art. 113: broker rules per DG.
- Emirates set procedures by notice (benchmarks.md).
- The GCC Unified Guide: pre-arrival clearance "according to the electronic clearance system of each customs authority" (legal.md).

**Size:** M. Schema, registry, admin screen, publishing, guard tests. The data for each of the seven profiles is S on top.

**Dependencies:** RUL (pack mechanism, fees, places), ARC (administrations). Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every declaration names a published profile of its administration.
  - Every profile field that a rule reads is either set with a `Cite` or `to_confirm`.
  - Every `to_confirm` appears in the profile's `confirm` list and in this document's "To confirm" list.
- Guard: `server/test/profiles.test.ts` holds this over all profiles.

---

## DEC-003 Declaration types per regime and per profile

**Purpose.** Map each leg's regime to the declaration type the emirate's system uses, so the sheet states the right type and the right fields for it.

**Who.** The rules decide the type; Sila staff keep the type lists. The declarant reads the type on the sheet. Workspaces: admin keeps the lists; broker and trade read them.

**Today in the code.** One type is hard-coded: `"Import for home use"` (`filing.ts:287`). `wco.ts` describes "a goods declaration for import" (`wco.ts:12-17`).

**Verdict:** new.

**Mechanism.**

*Data.* Sila's own declaration kinds, mapped per profile:

```ts
type DeclKind = "home_use" | "home_use_gcc" | "home_use_from_zone" | "import_for_reexport" | "zone_entry_from_abroad"
  | "zone_entry_from_mainland" | "zone_to_zone" | "transit_out" | "reexport" | "reexport_gcc";
type DeclType = { id: string; kind: DeclKind; name: Bi /* the system's official name, data */; code?: string;
  fields?: { require?: FieldKey[]; omit?: FieldKey[] };  // over the profile's field map
  deposit?: "none" | "deposit" | "guarantee" | "to_confirm";   // FIL ledger reads it
  source: Cite };
```

*The rule `typeFor(leg, profile)`.* FIL gives the leg's `procedure` (FIL-002: `home_use`, `transit`, `zone_in`, `zone_out`, `zone_to_zone`, `warehouse_in`, `warehouse_out`, `reexport`, `statistical`) and its ends: abroad, mainland, free zone, bonded store, another emirate, a GCC state. A fixed table picks the kind:

| Kind | Procedure and leg (FIL-002, FIL-004) | What the declaration does |
|---|---|---|
| `home_use` | Import for home use, goods from outside the GCC | Duty, VAT and excise due |
| `home_use_gcc` | Import for home use of goods of GCC national origin | No duty on GCC goods; VAT due |
| `home_use_from_zone` | Free zone → mainland | Free-zone goods enter the customs territory and pay duty |
| `import_for_reexport` | Goods brought in for re-export (mainland or bonded store), under deposit | Duty suspended against a deposit |
| `zone_entry_from_abroad` | Import into a free zone or customs warehouse from abroad | Duty suspended |
| `zone_entry_from_mainland` | Mainland → free zone | No duty |
| `zone_to_zone` | Free zone → free zone, same emirate or across emirates | Under deposit or guarantee where the type says so |
| `transit_out` | Bonded transfer leg leaving this administration for another emirate | Under deposit, seals, closed by the arrival endorsement |
| `reexport` | Foreign goods leaving the UAE to outside the GCC | Closes the inbound position; exit proof |
| `reexport_gcc` | Foreign goods leaving to a GCC state | Statistical declaration with duty transfer |

A regime FIL marks outside scope (export of UAE-made goods, temporary admission, land transit) yields no kind. The leg is refused at FIL's opening, never here.

*Types known per profile (names as the sources give them; codes to confirm):*

| Kind | Dubai Mirsal 2 | Sharjah SILS | Ajman Enjaz | RAK Al Saqr | Abu Dhabi, UAQ, Fujairah |
|---|---|---|---|---|---|
| `home_use` | "Import to Local from ROW" | "Import Bill of Entry" | To confirm | To confirm | To confirm |
| `home_use_gcc` | "Import to Local from GCC" | To confirm | To confirm | To confirm | To confirm |
| `home_use_from_zone` | "Import to Local from FZ/CW" | To confirm | To confirm | To confirm | To confirm |
| `import_for_reexport` | "Import for Re-Export" ("Import for Re Export to Local from ROW", "… from FZ") | Import for re-export, deposit by cheque | To confirm | To confirm | To confirm |
| `zone_entry_from_abroad` | "Import to FZ/CW from ROW"; at JAFZA, Dubai Logistics District and DAFZ declared as "In Transit FZ" (CN 18/2026) | "Free zone Entry Bill" | FZ entry AED 20 | To confirm | To confirm |
| `zone_entry_from_mainland` | To confirm | To confirm | To confirm | Export-to-FZ declaration (AED 50 + 20 gate pass) | To confirm |
| `zone_to_zone` | "Transfer Between FZ"; "Import to FZ/CW from FZ/CW" | To confirm | "Internal transfer between FZ companies" | Transit declaration, 5% deposit | To confirm |
| `transit_out` | "Transit" | Transit, 5% deposit valid one month | To confirm | Transit, 5% deposit | To confirm |
| `reexport` | "Re-Export"; "Re Export to ROW (after import for re-export)"; "Out Transit FZ" (CN 18/2026) | Re-export, 5% deposit by cash or cheque, valid 6 months | Re-export AED 100, to countries outside the GCC | To confirm | To confirm |
| `reexport_gcc` | To confirm | To confirm | To confirm | "Statistical Import declaration" (RAK FZ manual) | To confirm |

Sources:
- Dubai: names from Dubai Customs' Customer Guide booklet and a broker's list of the 12 e-Mirsal 2 types (web, 24 Dec 2026), plus CN 18/2026 (free-zones.md). Codes to confirm with Dubai Customs.
- Sharjah: Sharjah Customs service pages ("Apply for Import Bill of Entry", "Free zone Entry Bill", re-export, transit; free-zones.md) and the Gulftainer advisory.
- Ajman and RAK: free-zones.md and brokers.md.

**Commands.** None of its own. The type is set when the declaration is created (DEC-001) and recomputed while it is `not_ready` or `draft`. A changed type after approval undoes the approval.

**Screens and controls.**
- The sheet's header row reads "Declaration type" (نوع البيان), followed by the profile's official name.
- Under it, the kind in Sila's words, from the catalogue. For example: "Free zone to mainland: duty is due" (من المنطقة الحرة إلى الداخل: تُستحق الرسوم).
- When the profile has no type for the kind, the row reads "Type to confirm with Dubai Customs" (نوع البيان قيد التأكيد مع جمارك دبي). The approval flags it; it does not hold.

**Edge cases.**
- A leg whose kind the profile marks `to_confirm` still gets a sheet. The type row flags, and the declarant picks nothing: it keys the type in the system itself.
- Re-export after import for home use: FIL marks the duty paid. The re-export declaration links the import declaration (DEC-006) and opens a duty refund claim (DEC-016).

**Legal or authority basis.**
- CCL Arts. 47 and 110: declarations "for importation, exportation or transit".
- Free zones are outside the customs territory: CCL Arts. 85 and 88, as quoted in the RAK FZ manual (free-zones.md).
- Dubai CN 18/2026 (free-zones.md).

**Size:** M.

**Dependencies:** FIL (regimes, leg ends), DEC-002. Phase: Core.

**Acceptance.**
- Rules that hold:
  - For every leg in every walk, `typeFor` returns exactly one kind, or the leg is outside scope and refused at FIL.
  - Every kind has a row in every profile, set or `to_confirm`.
- Guard: `declaration-types.test.ts` over FIL's regime table × the seven profiles.

---

## DEC-004 The declaration dataset: every field, its source, its checked value

**Purpose.**
- One dataset per declaration, built from the checked documents and the parties' accounts. The sheet, the filing package, the upload file, the WCO data and (later) the machine message all read it.
- Each field names its source and the rule that checked it.
- Each profile maps the canonical fields to its own fields.

**Who.**
- Rules build the dataset. The declarant reads it.
- The declarant may enter a value only where no document states it, as a "broker-entered" field.
- Customs reads the filed copy.
- Workspaces: broker and trade (self-clearance); customs (GOV desk).

**Today in the code.**
- `sheetRowsNow` (`filing.ts:230-381`) builds rows grouped as one national form, each with `from: Doc` and `box`.
- Items: `goodsLines`, `packedLines` (`filing.ts:424-447`), `tariffQty` (`filing.ts:517-530`), `producerOf` (`filing.ts:87-90`), `marksDoc` (`filing.ts:228`).
- `wcoDataset` (`wco.ts:43`) reads the same values into WCO Data Model classes.
- The kept values: `keptRatesNow` (`actions.ts:6916`) keeps rates, tariff lines and party numbers at approval and at filing (audit DT-03).
- Labels are inline `tx()` pairs. They are legacy, and the wording ratchet lets them only fall.

**Verdict:** generalise. One builder `declarationDataset(st, s, d)` replaces `sheetRowsNow` and `wcoDataset`'s own readings. The sheet, the PDF, the upload file and the WCO export become views of it.

**Mechanism.**

*Data.*

```ts
type FieldKey = string;   // canonical key, e.g. "party.importer.code"
type DataField = { key: FieldKey; group: "declaration" | "parties" | "transport" | "goods" | "value" | "taxes" | "documents";
  value: Typed;                  // a typed value: code, amount+currency, date, org, place, count, doc, text
  from?: { kind: "doc"; doc: string } | { kind: "account"; org: string; credential?: string } | { kind: "file"; what: string }
       | { kind: "rule"; rule: string } | { kind: "entered"; by: string; at: string };
  checked?: { check: string; state: "pass" | "warn" | "fail" | "pending" };     // the fixed rule that read it
  conflict?: { values: { value: Typed; from: DataField["from"] }[]; rule: string }; // DEC-007
  line?: number };
type ProfileField = { key: FieldKey; label?: Bi /* the system's label, official, data */; section?: string; order: number;
  format?: { kind: "text" | "code" | "amount" | "date" | "count"; pattern?: string; scale?: number; codeList?: string };
  required: "always" | "type" | "never" | "to_confirm"; source?: Cite };
```

*The canonical fields (header).* Each field is listed with its source, the rule that checks it, and today's code:

| Key | Field (EN · AR) | Source | Checked by | Today |
|---|---|---|---|---|
| `decl.type` | Declaration type · نوع البيان | Leg regime (FIL) → `typeFor` (DEC-003) | The type exists in the profile | `filing.ts:287`, fixed |
| `decl.office` | Customs office · المركز الجمركي | Leg post (FIL, RUL places) | The post belongs to the declaration's administration | `filing.ts:288` |
| `decl.declarant` | Declarant · المصرّح | Declarant: a brokerage (licence in this administration, DEC-020) or the importer (DEC-018) | Licence or authorisation in force on the approval day | new |
| `decl.representative` | Representative card · بطاقة مندوب التخليص الجمركي | The approver's card in this administration (DEC-021) | Card valid on the approval day | `Person.licence`, `types.ts:201` |
| `decl.silaRef` | Sila reference · مرجع صلة | File id plus declaration id | — (where the profile has a remarks field; to confirm) | `filing.ts:290` |
| `decl.previous` | Previous declaration · البيان السابق | Linked declaration (DEC-006) | Linked declaration filed, with a number; same goods | new |
| `party.importer.name` | Importer · المستورد | Importer's account | Verified company (GOV) | `filing.ts:293` |
| `party.importer.code` | Importer code · الرمز الجمركي | Importer's code in this administration (DEC-022) | Present and not lapsed | `filing.ts:297`, one code |
| `party.importer.trn` | Tax registration number (TRN) · رقم التسجيل الضريبي | Importer's TRN certificate (RUL paper) | TRN rule (RUL); the code is linked to the TRN (DEC-022) | new |
| `party.importer.licence` | Trade licence · الرخصة التجارية | Importer's trade-licence paper (RUL papers) | Valid on the approval day | `filing.ts:294`, the registration |
| `party.consignor` | Exporter · المصدّر | Each invoice's seller | Existing sale checks (seller = shipper or the credit's beneficiary) | `filing.ts:301` |
| `party.consignee` | Consignee · المرسل إليه | Transport document | Consignee is the importer, or the order chain ends with it (existing checks) | existing check |
| `party.agent` | Shipping agent · الوكيل الملاحي | DO issuer (CAR) | DO issuer is the carrier's agent at the post | `filing.ts:308-309` |
| `party.carrier` | Carrier · الناقل | Transport document issuer | — | `filing.ts:312` |
| `transport.mode` | Mode of transport · وسيلة النقل | Leg mode (FIL) | — | `filing.ts:315` |
| `transport.means` | Vessel and voyage / flight / truck · السفينة والرحلة / الرحلة / الشاحنة | Transport document; for a bonded leg, the transit leg record (FIL, CAR) | Check digits where the identifier has them | `filing.ts:316` |
| `transport.docNo` | Bill of lading / air waybill / consignment note number · رقم سند الشحن / بوليصة الشحن الجوي / إشعار النقل البري | Transport document | Matches the DO (CAR) and the MPCI filing (CAR) | `filing.ts:317` |
| `transport.masterNo` | Master bill · سند الشحن الرئيسي | House bill's master (CAR) | — | `filing.ts:319` |
| `transport.loading` | Port of loading · ميناء الشحن | Transport document | — | `filing.ts:320` |
| `transport.discharge` | Port of discharge · ميناء التفريغ | Transport document | Equals the first leg's discharge (FIL) | `filing.ts:321` |
| `transport.delivery` | Place of delivery · مكان التسليم | Transport document | Equals the leg's destination for bonded transfers (CAR, FIL) | new |
| `transport.do` | Delivery order · إذن التسليم | DO record (CAR) | Packages and gross against the packing list (outturn rule) | `filing.ts:328` |
| `transport.containers` | Containers · الحاويات | Transport document, packing list | ISO 6346 check digit | `filing.ts:325` |
| `transport.seals` | Seals · الأختام | Transport document; transit leg record | Required where the type says so (transit) | new |
| `transport.manifest` | Manifest or voyage reference · مرجع البيان الجمركي للحمولة أو الرحلة | Carrier's agent (CAR); else broker-entered | Profile field; to confirm | new |
| `transport.arrival` | Arrival · الوصول | Arrival notice, DO, or file ETA (CAR) | Profile's `filedAgainst.arrival` | `filing.ts:324` |
| `transport.countryExport` | Country of export · بلد التصدير | File origin, or the POL country | — | `filing.ts:322` |
| `goods.packages` · `goods.gross` · `goods.net` · `goods.kind` | Packages, gross, net, kind · الطرود والوزن القائم والصافي ونوع الطرود | Packing list; the invoice where it states them; bulk: weight certificate, then the bill | The packing list adds up; lines match it (existing) | `filing.ts:336`, `packedLines` |
| `goods.marks` | Marks and numbers · العلامات والأرقام | Packing list, else invoice | — | `filing.ts:340` |
| `value.invoice` | Invoice number, date, value, currency · رقم الفاتورة وتاريخها وقيمتها وعملتها | Invoice(s); a partial shipment declares its part | The invoice adds up (existing) | `filing.ts:344-357` |
| `value.incoterm` | Terms of delivery · شروط التسليم | Invoice, else file | The invoice's terms equal the file's (existing) | `filing.ts:347` |
| `value.rate` | Exchange rate · سعر الصرف | RUL feed (CBUAE), kept at approval and at filing | — | `filing.ts:252-260` |
| `value.freight` · `value.insurance` | Freight, insurance · أجور الشحن، التأمين | Freight invoice, insurance certificate (value.ts rule) | Held where the terms leave them out | `filing.ts:358-359` |
| `value.customs` | Customs value (CIF) in AED · القيمة الجمركية بالدرهم | Computed (`customsValue`) | — | `filing.ts:360` |
| `tax.*` | Duty, anti-dumping, excise, VAT · الرسوم الجمركية، مكافحة الإغراق، الضريبة الانتقائية، ضريبة القيمة المضافة | RUL tax engine (DEC-005) | — | `filing.ts:364-367`, duty only |
| `docs.permits[]` | Certificates and permits · الشهادات والتصاريح | Each requirement's document (RUL); its agency reference | Requirement met (RUL) | `filing.ts:370` |
| `docs.attached[]` | Attached documents · المستندات المرفقة | `filingDocs` (`filing.ts:570`) in the profile's order | — | existing |

*The canonical fields (each item).*

| Key | Field (EN · AR) | Source | Checked by | Today |
|---|---|---|---|---|
| `line.hs` | Tariff code (12 digits) · البند الجمركي (12 رقماً) | Invoice line, confirmed by the declarant (`confirmCodes`) | In the UAE tariff (RUL); not prohibited | `filing.ts:596-599` |
| `line.desc` | Description · الوصف | Invoice | — | existing |
| `line.origin` | Country of origin · بلد المنشأ | Certificate of origin, else invoice | Origin checks; preference proof (RUL) | existing |
| `line.qty` · `line.unit` | Quantity · الكمية | Invoice | — | existing |
| `line.suppQty` | Quantity in the tariff unit · الكمية بوحدة التعريفة | `tariffQty` | — | `filing.ts:517` |
| `line.packages` · `line.kind` · `line.net` · `line.gross` | Packages and weights · الطرود والأوزان | Packing list line (by code and goods, never by place) | — | `filing.ts:424-447` |
| `line.value` | Value · القيمة | Invoice line | — | existing |
| `line.cif` | Value in AED (CIF) · القيمة بالدرهم | Computed | — | existing |
| `line.duty` · `line.vat` · `line.excise` · `line.antiDumping` | Taxes per item · الضرائب لكل بند | RUL tax engine | — | duty and anti-dumping only |
| `line.preference` | Preference claimed · الأفضلية المطالب بها | Origin proof (GCC, GAFTA, CEPA, RUL) | Claim borne out by the proof | GCC and GAFTA only |
| `line.producer` | Producer · المنتِج | Certificate of origin's producer, else a maker-supplier | — | `filing.ts:87` |
| `line.permits[]` | Permits for this item · تصاريح البند | Requirement documents whose agency covers the line (RUL) | — | `wco.ts` `papersFor` |
| `line.container` | Container of the item · حاوية البند | Packing list line | — | existing |

*Broker-entered fields.*
- A profile field with no canonical source (`from.kind = "entered"`) is entered on the sheet by the declarant: `enterDeclarationField(file, decl, key, value)`.
- **Rule** `entersDeclarationField`: the declarant, while `state` is `not_ready` or `draft`; the value is validated against the profile format.
- The sheet marks such a field "entered by …" (أدخله …). The approval keeps it in the dataset hash.
- No field that a document states can be entered: corrections go through the document (send back).

*Kept copies.*
- At approval and at filing, the dataset is serialised in canonical JSON. Its SHA-256 is kept (`kept.dataset`), together with the rates, the tariff lines and the party numbers (today's `keptRatesNow`).
- After filing, the sheet shows the kept values. The file's later changes show only as "differs from the filed declaration" (DEC-014).

*WCO data.* `wcoDataset` becomes `wcoOf(dataset)`, still downloadable (`components/sila/wco.tsx`). The destination fix in code-core.md is applied: the importing country comes from the deployment, not the code.

*Profile mapping.* `profileView(dataset, profile)` orders and labels the fields by the profile. A canonical field the profile marks `never` is left out. One it marks `to_confirm` shows under its canonical name.

**Screens and controls.** The dataset is shown on the sheet (DEC-008). This item defines no screen of its own.

**Edge cases.**
- Two invoices in two currencies: each has its own rate (existing `byCurrency`).
- A bulk cargo: weights from the weight certificate (existing).
- A bonded destination declaration: the means are the truck and the seals of the transit leg, not the vessel. FIL's leg says which.
- A broker-entered field changed after approval: the approval is undone, as any source change.

**Legal or authority basis.**
- CCL Art. 47: the declaration contains "all the information that enable application of the customs Laws and levying applicable customs taxes and duties and for statistical purposes".
- Art. 48: the DG specifies the information and documents.
- Producer and permits per line follow the agencies' requirements (RUL).
- WCO Data Model as the canonical model (benchmarks.md).

**Size:** L. The builder, moving three readers onto it, the profile view, kept hashes, and re-baselining `sheet-rows.test.ts`, `declaration-boxes.test.ts` and `declaration-complete.test.ts` to the profile rule.

**Dependencies:** RUL (tariff, tax engine, places, papers, requirements), CAR (DO, transport, MPCI), FIL (legs), DEC-001, DEC-002, DEC-003. Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every field on every sheet, package, upload file and WCO export of every walk is the same value from the same dataset (one guard compares the four views).
  - Every field names a `from`, or the profile marks it `entered` or `never`.
  - Every field a profile marks `required: always` is present or held (DEC-007).
- Walks: the sheet's page model reads the dataset at every step.

---

## DEC-005 Taxes, fees and claims on the declaration

**Purpose.** State on the sheet the duty, VAT, excise, anti-dumping duty and customs fees as Sila's estimate, and the claims the declaration makes (preference, exemption, VAT reverse charge). Customs assesses them.

**Who.** Rules compute them; the declarant reads them; the importer reads them on its file. Workspaces: broker and trade.

**Today in the code.**
- Duty and anti-dumping only: `sheetDutyNow` (`filing.ts:117-145`). VAT and excise are shown empty as "notLevied" (`declaration-form.ts:58`; `filing.ts:365-366`).
- The duty text is `dutySaidNow` (`filing.ts:175-212`), and it says the payment request comes "on Customs eServices" (`filing.ts:56-67`).
- The samples exemption: `filing.ts:158-166`.
- GCC and GAFTA claims: `originClaims`.

**Verdict:** generalise. The arithmetic moves into RUL's tax engine; this item shows and claims.

**Mechanism.**
- **Data.** `dataset.taxes` is RUL-014's `levies(file, leg)` for the declaration's leg: its `LevyLine`s per line and in total (`{ levy: "duty" | "antidumping" | "countervailing" | "safeguard" | "excise" | "vat"; line; base; rate | perUnit; amount; status: "payable" | "reverseCharge" | "suspended" | "exempt" | "preference" | "outsideScope" | "unknown"; why; cite }`), with each line's claim (preference or exemption, its proof: RUL-017, RUL-024).
- **Customs fees.** `dataset.fees = feesFor(d)` comes from RUL's fee schedule, keyed on the profile's type: for example the declaration fee and the gate pass where the type charges one. Each is Sila's estimate with its `Cite`.
- **VAT treatment rule (RUL), shown here.**
  - Reverse charge applies where the importer's code in this administration is linked to its TRN (DEC-022 `trnLinked`).
  - Otherwise VAT is payable at import. Where a broker registered as a clearing company with the FTA (TINCO, DEC-027) declares for an importer not registered for VAT, the sheet says the broker accounts for the VAT.
  - The treatment is shown with its reason. The declarant cannot override it. A wrong link is corrected on the code (DEC-022).
- **Payment text.** Generalises `dutyOnFilingNow`: "The customs system assesses the duty and taxes; the payment is made in {system}" (تقدّر الجمارك الرسوم والضرائب، ويُدفع في {system}). The system name comes from the profile. Sila takes no payment for customs.
- **Kept.** Taxes and fees are kept with the dataset at approval and at filing.

**Screens and controls.**
- In the sheet's "Value and taxes" group (القيمة والضرائب):
  - one row per tax, "{tax}, Sila's estimate" (… تقدير صلة);
  - the VAT row shows the treatment: "Reverse charge: TRN {trn} linked to the importer code" (احتساب عكسي: الرقم الضريبي {trn} مربوط بالرمز الجمركي), or "Payable at import" (تُدفع عند الاستيراد);
  - customs fees, "Customs fees, estimate" (الرسوم الجمركية للخدمات، تقديرية), one line each.
- In the items table, each item shows duty, excise and VAT columns, and a column only where a tax applies to some item.
- States:

| State | What the sheet shows |
|---|---|
| Not yet known | "Waiting for the invoice" (بانتظار الفاتورة) |
| Not rated | "Rate to confirm" (النسبة قيد التأكيد), in warning colour |
| Claim fails | The tariff rate, then "claim not borne out" (المطالبة غير مثبتة), in warning colour |

**Edge cases.**
- Goods from a free zone to the mainland pay duty as foreign goods, even if duty was paid before (CCL Arts. 85 and 88; free-zones.md). The sheet says so on the duty row.
- Re-export: no duty; the deposit is shown from FIL's ledger.
- GCC national goods: no duty, VAT due.
- Sanctioned origins (the Iran suspension of 18–19 August 2026): RUL's requirement holds the file.

**Legal or authority basis.**
- 5% duty (FL 19/2002; legal.md).
- 5% import VAT, with the reverse charge only if the customs code is linked to the TRN; otherwise the broker as TINCO pays (brokers.md).
- FTA "Registration of Customs Clearance Companies" (TINCO): for VAT-registered businesses, to facilitate imports for non-registered persons, against a guarantee (tax.gov.ae, read 24 Dec 2026).
- Fees under Cabinet Res 45/2009 (brokers.md, free-zones.md).

**Size:** M on top of RUL's tax engine.

**Dependencies:** RUL (tax engine, fee schedule, preferences), DEC-004, DEC-022. Phase: Core.

**Acceptance.**
- Rules that hold:
  - For every walk, the sheet's tax and fee rows equal RUL's `levies` and `feesFor` for the declaration.
  - No declaration shows a VAT box empty in the UAE profiles.
  - The VAT treatment always names its reason.
- Guard: `declaration-taxes.test.ts` over every type × treatment.

---

## DEC-006 Linked declarations and previous-document references

**Purpose.** Tie each declaration to the declarations it continues or closes, and state their numbers where the system asks for a previous document:
- a bonded transfer's transit declaration on the destination's import declaration;
- the free-zone entry on the free-zone-to-mainland import;
- the import for re-export on the re-export.

**Who.** Rules make the links. The declarant reads them; customs of each administration sees the number of a linked declaration in another administration only (never its content). Workspaces: broker, trade and customs.

**Today in the code.**
- `ENTRYDECL` (the first point of entry's declaration) and `paidAtEntry` (`engine.ts`; read in `filing.ts:57`, `filing.ts:331`) model a declaration made elsewhere, as a document.
- `Shipment.transit` (`types.ts:1013-1017`) marks a transit declaration with the opposite meaning (inbound GCC transit).

**Verdict:** new. ENTRYDECL stays the document of a declaration made outside the UAE; links are between declarations on Sila.

**Mechanism.**
- **Data.**

  ```ts
  type DeclLink = { kind: "continues" | "closes" | "replaces"; declaration?: string /* on the same file */;
    file?: string /* a linked file: re-export's own file (scope §9) */;
    number?: string; administration: string; field: FieldKey /* where it is stated */ };
  ```

- **The rule `linksFor(d)`.** From FIL's legs and linked files:

  | Declaration | Links |
  |---|---|
  | Destination declaration of a bonded transfer | Continues the transit declaration of the previous leg |
  | Free-zone-to-mainland import | Continues the free-zone entry declaration of the file that brought the goods in, where on Sila; otherwise the importer gives its number as a document of type "free-zone entry declaration" (RUL library) |
  | Re-export | Closes the import-for-re-export or free-zone entry declaration on the linked file (FIL re-export file) |

- **Holds and flags.** The `decl.previous` field holds the approval while the linked declaration has no recorded number, for a profile that marks the field `required`. Otherwise it flags.
- **Visibility (ARC scoping).** A declarant of declaration B sees declaration A's number, type, administration and state. It sees A's sheet only if it is A's declarant too.
- **Closing a linked position.** Recording the destination's filing does not close the transit. FIL closes it on the arrival endorsement (exit/entry certificate) and the deposit refund. This item only states numbers.

**Screens and controls.**
- On the sheet, the row "Previous declaration" (البيان السابق) shows the number, the administration and the state, and a link to it where the reader may open it.
- If the number is missing, the row reads "Waiting for {org} to record the transit declaration's number" (بانتظار أن يسجّل {org} رقم بيان العبور).

**Edge cases.**
- The transit declaration is cancelled and replaced: the link follows `replaces`.
- The transit was filed by another broker that is not on Sila: the destination's declarant enters the number (broker-entered field, DEC-004), marked so.

**Legal or authority basis.**
- Duty at the first point of entry, or transit under guarantee and seals; skipping the first port of entry is smuggling (legal.md; CCL Art. 143).
- Accepted closure evidence includes the stamped re-export declaration, the FZ admission declaration or the local import declaration (RAK FZ manual, free-zones.md).

**Size:** M.

**Dependencies:** FIL (legs, linked re-export files, closure), DEC-001, DEC-004, ARC (scoping). Phase: Core.

**Acceptance.**
- Rules that hold:
  - For every multi-leg walk, each destination declaration links its leg's predecessor.
  - Every re-export links what it closes.
  - No declarant sees a linked declaration's values unless it is its declarant (projection test).

---

## DEC-007 Readiness: what holds the approval and what only flags, per profile

**Purpose.** Say, before signing, what is missing or wrong, under one rule set for every profile: what holds the approval, what only flags (the card holder may go ahead and it is recorded), and what is still to come.

**Who.** Rules decide; the declarant reads. Workspaces: broker and trade (self-clearance).

**Today in the code.**
- `prepareBlockers` (`procedure.ts:243-275`), `approveBlockers` (`procedure.ts:283-376`) and `fileBlockers` (`procedure.ts:442-463`).
- `declarationGaps` (`filing.ts:465-489`), which checks for a 12-digit code, description, origin, quantity, value, packages and weights.
- `beforeGoods` (`procedure.ts:425`), which holds a missing DO by sea and air.
- `docsAtBank`, `ownedByBank` and `certsComing`; `NOT_APPOINTED` (`procedure.ts:418`).
- `licenceLapsed` (`policy.ts:286-289`).
- The "go ahead" record of flags: `goneAhead`.

**Verdict:** generalise. The blockers take the declaration and its profile.

**Mechanism.**
- **Holds** (`holds` or `blocker`):
  - The actor's organisation is not the declarant (`not_the_declarant`).
  - No appointment covering this administration (`not_appointed`, DEC-023). Not for self-clearance.
  - The approver holds no valid card in this administration (`no_card`, DEC-021).
  - The brokerage's clearing licence in this administration has lapsed (`licence_lapsed`, DEC-020).
  - The importer code is missing or lapsed in this administration (`no_importer_code`, DEC-022).
  - A document the declaration is made from is out for correction or not in (existing).
  - A plain error a check found (existing).
  - A field the profile marks `required: always` (or `type` for this type) is missing (`incomplete`, generalising `declarationGaps`).
  - A conflict with no precedence rule (see below).
  - The linked declaration is unnumbered where required (DEC-006).
  - The profile requires a delivery order (`filedAgainst.deliveryOrder = "required"`) and none is recorded (CAR).
  - The profile requires arrival and the goods have not arrived.
- **Flags:**
  - The profile's `filedAgainst` value is `to_confirm`.
  - Open customs questions (existing `question_open`).
  - Readings awaiting confirmation (existing `to_confirm`).
  - Prices unconfirmed by the importer (existing).
  - A type or field the profile marks `to_confirm`.
  - The importer code is within 30 days of lapsing (DEC-031).
  - Documents at the bank (existing).
- **Conflicts.** For each field whose sources disagree, a fixed precedence rule per field picks the value where one is set:
  - packages and gross: what the DO releases once the carrier justifies it (existing outturn rule, `filing.ts:274-277`);
  - packing list over invoice for weights (existing).
  - With no precedence rule, the conflict holds, and the action is to send the document back.
- **The rule for the button** `canApprove(st, s, d, a) = !refusals(approveBlockers(st, s, d, a)).length`. `act-rules.ts:134-141` is generalised per declaration.

**Screens and controls.**
- The sheet's "Still open" card (لم يكتمل بعد) lists the holds first, then the flags.
- The approve button is disabled while any hold stands. Its hint names the first hold.
- "Sign it anyway" (وقّعوا رغم ذلك) opens the go-ahead list of flags to confirm (existing `GoAhead`).

**Edge cases.**
- A profile with `filedAgainst.arrival = "not_required"` (Abu Dhabi files most before arrival): no arrival hold.
- An unknown profile rule: flag, never hold (DEC-002 principle).

**Legal or authority basis.**
- CCL Art. 48: completion without some documents against guarantees or undertakings (existing `docsAtBank` rationale).
- Art. 110: who may declare.
- Art. 109: broker licence.

**Size:** M.

**Dependencies:** DEC-002, DEC-004, DEC-020, DEC-021, DEC-022, DEC-023, CAR (DO). Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every blocker code has a catalogue message.
  - Every walk's sheet that can be signed has no hold.
  - No `to_confirm` value holds.
  - Every flag approved past is kept with the approval (existing guard `walk-guards.test.ts`, extended per declaration).

---

## DEC-008 The declaration sheet screen

**Purpose.** One screen per declaration. It shows:
- where the declaration stands and the one thing to do now;
- the values to key, each with its source and the system's label;
- conflicts;
- the items;
- the filing package and upload file;
- the steps after filing.

**Who.**
- Every person at the declarant organisation, with actions by role (DEC-026).
- The importer reads its broker's sheet on the file (read only).
- Workspaces: broker (`/broker/declaration`); trade (`/trade/declaration` for self-clearance, DEC-019).

**Today in the code.**
- `web/src/app/broker/declaration/page.tsx:74-359`:
  - the steps (sign, file, release) with `StepList`;
  - "Still open";
  - "Values for the customs system", grouped, with copy buttons and box labels;
  - the filing package card with check notes and "each on its own";
  - the items table, laid out for phone and desktop;
  - the sign drawer.
- The page model: `declarationSheetPage` and `declarationSteps` (`declaration-page.ts:26-78`).
- The card: `declaration-card.ts`. Words: `broker-ui.ts` (`DECLARATION_UI`).

**Verdict:** generalise. The same page, per declaration and per profile. The step texts move into the catalogue.

**Mechanism.**
- The page reads `?id=<file>&decl=<declaration>`. Without `decl`, it opens the file's only declaration for this declarant, or lists them.
- The page model `declarationSheetPage(st, s, d, a)` lays out the blocks: steps; still open; differs from filed (DEC-014); values; items; filing package and upload file; after filing (DEC-013 to DEC-016).
- The steps model `declarationSteps(st, s, d, a)` lays out four steps (the walks read them):
  1. "Approve and sign" (الاعتماد والتوقيع).
  2. "File in {system}" (التقديم في {system}).
  3. "Record the declaration number" (تسجيل رقم البيان), done with the number.
  4. "Customs' decision" (قرار الجمارك), done when the status recorded is a closing kind (release or exit) or FIL closes the leg.
- The step text for "File in {system}" depends on the profile's channels: "Key the values below into {system}…", "Upload the file Sila made into {system}…" or "Take the printed filing package to the counter at {post}…".
- Today the code holds a step text on MOFA attestation before the declaration (`declaration-page.ts:47-53`); the UAE needs none there: attestation follows filing (FIL).

**Screens and controls.**

*Header.*
- "Shipment file" (ملف الشحنة) {file}, then "Declaration sheet" (ورقة البيان).
- Line 2: goods · importer · leg (from → to).
- Line 3: administration · post · "Declaration type" {name} · profile system.
- Button: "Back to the file" (العودة إلى الملف).

*Steps card* (right column on wide screens, first on a phone):

| Step | Body | Buttons | States |
|---|---|---|---|
| Approve and sign | Lead text; holds listed in warning colour; flags | "Review the filing package" (راجعوا ملف التقديم); "Approve and sign" (اعتمدوا ووقّعوا), for a card holder in this administration; "Send to a licensed broker to sign" (أرسلوه إلى مخلّص مرخّص للتوقيع), for a clerk; "Withdraw the approval" (اسحبوا الاعتماد), for a card holder when approved and unfiled | Disabled with the first hold as its hint; for a clerk after sending: "Waiting for {person} to sign" (بانتظار توقيع {person}) |
| File in {system} | Channel text from the profile | "Open the filing package" (افتحوا ملف التقديم); "Download the upload file" (نزّلوا ملف الرفع), for SILS and Al Saqr when the spec is live (DEC-011); "Print the filing package" (اطبعوا ملف التقديم), for the counter path | Before approval: later step, shown greyed with "after the approval" (بعد الاعتماد) |
| Record the declaration number | Field "Declaration number in {system}" (رقم البيان في {system}) with the profile's example; "Or take it from the printout" (أو خذوه من المطبوعة), live only | "Record as filed" (سجّلوا التقديم), disabled until the number matches the profile pattern | Reading, read, not found, failed (existing four notes) |
| Customs' decision | The latest status recorded (DEC-013) | "Record a status" (سجّلوا حالة البيان) | Done: one line with who, when and the reference |

*"Still open" card* (لم يكتمل بعد): count; holds then flags. Shown only when there are any.

*"Differs from the filed declaration" card* (يختلف عن البيان المقدَّم): shown only when filed and the current dataset hash differs from `kept.dataset`. It lists the fields with the filed and the current value. Button: "Request a correction" (اطلبوا تعديل البيان) (DEC-014).

*"Values for {system}" card* (القيم لـ{system}):
- Grouped as the profile groups them; else canonical groups.
- Each row has:
  - the label (the profile's, else canonical);
  - the value, with identifiers in mono and left-to-right;
  - its source (the document name from the library, or "your account", "entered by {person}", "Sila's estimate");
  - a copy button (UI.copy);
  - the system's field reference where the profile has one.
- A conflict row shows both values with their sources and the badge "Conflict" (تعارض), a real status, with "Send back" (أعيدوه للتصحيح) to the document's sender.
- A broker-entered field shows an input "Enter" (أدخلوا) while `draft`.

*"Items" card* (البنود):
- Columns: #, description (with the tariff name and the producer), tariff code, origin, packages, quantity, tariff quantity, net, gross, value, value in AED, rate, duty; VAT and excise only where they apply; anti-dumping only where it applies.
- Each column has the system's field reference where the profile has one. Copy buttons are on values.
- On a phone, each item is a block (existing layout).
- Empty: "Waiting for the invoice" (بانتظار الفاتورة).

*"Filing package" card* (ملف التقديم):
- The check report id; checks to note; passed checks under "Show" (عرض).
- Buttons: "Open the filing package"; "WCO data" (بيانات منظمة الجمارك العالمية) download (existing).
- "Each document on its own" (كل مستند على حدة) opens a list with "Save" (احفظوا) per document (existing `attachOnItsOwn`).

*After filing:* "Corrections and cancellation" (التعديل والإلغاء), shown when filed, and "Fees and refunds" (الرسوم والاسترداد) (DEC-014 to DEC-016).

*Page states:*

| State | What the page shows |
|---|---|
| Not found | "File not found" with "Back to the desk" (existing) |
| Asked, not accepted | The request card (existing `AskedOfYou`) |
| Read only | The importer reading its broker's sheet: no buttons |

*Signing.* The `SignDrawer` (`components/sign-drawer.tsx`) gains rows for administration, type and card number. Its act is `approveDeclaration` with subject `{file}/{decl}`.

**Edge cases.**
- A declarant with two declarations on one file: the tabs "Declarations" (البيانات) switch between them.
- A card holder in another emirate only: the approve button is hidden, with the hint "No representative card in {administration}" (لا توجد بطاقة مندوب في {administration}).

**Legal or authority basis.**
- Two-step maker and checker (existing design).
- CCL Art. 112: the broker is responsible for its employees' acts.

**Size:** L. Page, page model, step models in both languages, catalogue entries, walks at every step, and live suites updated for every profile.

**Dependencies:** DEC-004 to DEC-007, DEC-009 to DEC-016, UXD. Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every sheet of every walk, in English and Arabic, passes the page checks (`text-props.ts saidTwiceOnPage`, `dayTwice`).
  - Every visible label is a catalogue message or typed data (`check-wording`, `check-values`).
  - Each button is offered exactly when its policy rule allows (the act-plan check).
- Live suite `declarations-ae.cjs` opens a sheet per profile.

---

## DEC-009 Two-step approval: a team member prepares, a card holder approves

**Purpose.** Any team member at the declarant prepares the sheet. A person holding a valid representative card in that declaration's administration approves and signs it. Where one person does both, it is one signed act.

**Who.**
- Brokerage: clerk and licensed broker (DEC-026). Self-clearance: importer member and authorised representative (DEC-018).
- Workspaces: broker and trade.

**Today in the code.**
- `prepareDeclaration` (`actions.ts:6884-6893`) tells the licensed brokers when the preparer is unlicensed.
- `approveDeclaration` (`actions.ts:6895-6907`) is signed (`SIGNED`, `actions.ts:8970-8975`) and keeps the rates and parties.
- `isLicensedOn` (`policy.ts:279`); `isLicensed` (`roles.ts:57`).
- The event `declaration.toApprove` (`workflow/events.ts:576`).
- The UI buttons: `page.tsx:145-162`.

**Verdict:** generalise.

**Mechanism.**

*Commands:*

| Command | Inputs | Rule in `policy.ts` | Effect |
|---|---|---|---|
| `prepareDeclaration` | file, decl | `preparesDeclaration`: `isDeclarantOf`, person on the team, an appointment covering the administration (broker) or self-clearance allowed (DEC-018), state `not_ready`, no refusal from `prepareBlockers` | `not_ready → draft`; `preparedBy`, `preparedAt`; tells the card holders in this administration at the declarant (the `declaration.toApprove` event, per administration) |
| `approveDeclaration` (signed) | file, decl | `approvesDeclaration`: as above, plus `holdsCard(st, person, d.administration, today)` (DEC-021), the brokerage licensed in the administration (DEC-020), no refusal from `approveBlockers` | Prepares first when `not_ready` (one act); `draft → approved`; `approvedBy`, `approvedAt`, `approvedCard`; keeps the dataset hash, rates and parties; records flags gone past |
| `withdrawApproval` | file, decl, reason | `withdrawsApproval`: card holder in the administration at the declarant, state `approved`, no number recorded | `approved → draft`; reason in history; the importer is told |

- **Signed act evidence:** the statement shown (file, declaration, administration, type, card number, item count, tariff codes, invoice total, dataset hash) is digested and signed by re-authentication (`server/src/auth/signing.ts`). The signature is used once and named in the ledger.
- **Audit:** `audit(st, a, "broker" | "trade", …)` with the declaration id. Ledger event `declaration.approve` with `{ file, decl, administration, card, datasetSha }`.
- **Notifications** (act table):
  - Approve: the importer, the administration's customs organisation (GOV) and the declarant's team.
  - Withdraw: the importer.

**Screens and controls.** As in DEC-008. The sign drawer rows:

| Row | EN · AR |
|---|---|
| File | ملف |
| Declaration | البيان |
| Administration | الإدارة الجمركية |
| Type | النوع |
| Representative card | بطاقة المندوب |
| Items | البنود |
| Tariff codes | البنود الجمركية |
| Invoice total | إجمالي الفاتورة |

Confirm button: "Approve the declaration" (اعتمدوا البيان).

**Edge cases.**
- The card lapses between preparation and approval: approval refused, with "Your representative card in {administration} lapsed on {date}" (انتهت بطاقة المندوب في {administration} في {date}).
- The last card holder in an administration leaves while declarations there wait: removal is refused (DEC-021 generalising `licenceEndBlock`, `policy.ts:1237`).
- Two people approve at once: the server's versioned write lets one through; the other is told it is already approved.

**Legal or authority basis.**
- CCL Art. 108: the broker prepares, signs and submits.
- Art. 110(2): licensed customs brokers.
- Art. 112: responsibility for employees.
- Dubai requires a Dubai Customs licence for each broker representative (legal.md).
- Representative cards in Ajman and RAK (AED 150; brokers.md).

**Size:** M.

**Dependencies:** DEC-001, DEC-007, DEC-020, DEC-021, DEC-026, ARC (signing). Phase: Core.

**Acceptance.**
- Rules that hold:
  - No declaration in any walk is approved by a person without a card valid in its administration on that day.
  - Every approval carries the card used.
  - A clerk's preparation always tells exactly the card holders of that administration.
- Guards: `last-licensed-broker.test.ts` and `broker-licence-lapsed.test.ts`, generalised per administration.

---

## DEC-010 The filing package PDF per profile

**Purpose.** One PDF the declarant attaches in, or takes to, the emirate's system. It contains:
1. the check report;
2. the declaration values in the profile's order and labels;
3. each document attached, as its sender uploaded it, in the profile's attachment order.

**Who.** Made by Sila on the server; downloaded by the declarant; customs may verify it by its fingerprint (GOV verification). Workspaces: broker and trade.

**Today in the code.**
- `server/src/pdf/filing.ts`: Arabic first, "it is customs' copy". `leadPages` builds the check report and values; items are laid out at `filing.ts:105-127`.
- The PDF is made in parts when large (`pdf/kit.ts:182-207`) and sealed with CMS (`pdf/seal.ts`).
- `recordPackagePdf` (`actions.ts:7076`).
- The screen: `web/src/app/broker/package/page.tsx`; its model is `package-page.ts`.

**Verdict:** generalise.

**Mechanism.**
- `filingPackage(st, s, d)` reads the dataset (DEC-004) and the profile view.
  - Pages: check report (file, declaration, administration, post, type, declarant, prepared, approved with the card number); values in the profile's order; items; then the attached documents.
  - Language order follows the profile's `package.lead` (default Arabic, then English; to confirm per authority).
  - The fingerprint is kept on the declaration: `recordPackagePdf(file, decl, report, pdf)`, a system act.
- **When a new package is made:** a later check report (any change) makes a new package. The ledger keeps each.
- **The counter path:** the same PDF, with a cover page for the counter ("For the customs counter at {post}", لعرضه على كاونتر الجمارك في {post}) listing the documents and the importer code.

**Screens and controls.**
- `/broker/package?id=&decl=` (and `/trade/package` for self-clearance).
- The A4 pages on screen. "Download the PDF" (نزّلوا ملف PDF); "Print" (اطبعوا); "Back to the declaration sheet" (العودة إلى ورقة البيان).
- States: being made ("Sila is making the package", صلة تُعدّ الملف); made; failed ("Sila couldn't make the package: try again", تعذّر إعداد الملف؛ حاولوا مرة أخرى), with the retry button "Make it again" (أعدّوه مرة أخرى).

**Edge cases.**
- A package over the part size: numbered parts (existing).
- A document whose file is not a PDF: converted or listed with its fingerprint (existing behaviour).
- A declaration without approval: the package is marked "Not yet approved" (لم يُعتمد بعد), in warning colour (existing).

**Legal or authority basis.**
- CCL Art. 48: documents attached as the DG specifies.
- DL 46/2021 Art. 9: electronic documents (legal.md).
- Records kept 5 years (CCL Art. 127; legal.md).

**Size:** M.

**Dependencies:** DEC-002, DEC-004, ARC (seal, storage). Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every package's values equal the dataset of the declaration at its report id.
  - Every attached document's fingerprint matches its stored file.
- Guards: `package-*.test.ts` extended per profile.

---

## DEC-011 Upload files in the system's own format (SILS, Al Saqr)

**Purpose.**
- From the start, produce for Sharjah's SILS and Ras Al Khaimah's Al Saqr a file the declarant uploads into the system instead of keying the values.
- The format comes from each authority. Sila holds it as data, so a received specification goes live without code.

**Who.**
- Sila staff load and test the specification.
- The declarant downloads the file and uploads it into the system.
- Arkan Labs asks the two authorities for their specifications (scope §7).
- Workspaces: admin (specification); broker and trade (download).

**Today in the code.**
- Nothing produces a system's file.
- `wcoDataset` (`wco.ts:43`) maps to WCO classes, with EDIFACT document codes (`wco.ts:20-23`) and UN/ECE Rec. 20 units (`wco.ts:33-35`). Only tests use it.
- The pattern to follow: `recordPackagePdf` keeps a generated artefact's fingerprint (`actions.ts:7076`).

**Verdict:** new.

**Mechanism.**

*Data: the specification as data.*

```ts
type UploadSpec = {
  id: string; profile: string; version: string;
  status: "requested" | "received" | "testing" | "live" | "withdrawn";
  source: { authority: string; ref: string; received?: string; sha256?: string };   // the authority's document, kept
  format: "xml" | "json" | "csv" | "xlsx" | "fixed";
  encoding: string; fileName: string;            // pattern from {decl} {number} {code} {date}
  schema?: { kind: "xsd" | "json-schema"; sha256: string };
  layout?: { root?: string; namespace?: string; sheet?: string; separator?: string; quote?: string; header?: boolean; recordLength?: number };
  fields: { key: FieldKey; path: string; type: "text" | "int" | "decimal" | "date" | "code" | "bool"; len?: number; scale?: number;
    pattern?: string; codeList?: string; required: "always" | "when" | "never"; when?: Trigger;
    repeat?: "item" | "container" | "document"; transform?: TransformId; constant?: string }[];
  codeLists: Record<string, { source: Cite; entries: { sila: string; theirs: string }[] }>;
  attachments: "none" | "zip" | "separate";
  limits?: { items?: number; bytes?: number };
  messages?: { amend?: string; cancel?: string };   // other spec ids where the system takes corrections by file
};
```

- **Transforms** are a fixed, closed list in the core: date formats, decimal separator, padding, upper case, Arabic text, the amount scale, mapping by code list. A specification cannot carry code.
- **The mapper** `uploadFile(dataset, spec) → { bytes, name, errors: { key: FieldKey; line?: number; reason: Msg }[] }` is a pure function in the rules core.
  - It validates against the specification's types, lengths, code lists and required rules.
  - On the server, it also validates against the schema (XSD via the server's validator, or Ajv for JSON).
  - Every error names the canonical field and the item, in the catalogue's words.
- **Commands:**

  | Command | Who may | Rule | Effect |
  |---|---|---|---|
  | `makeUploadFile(file, decl)` | A person at the declarant | `makesUploadFile`: state `approved`, the profile's upload spec `live` | The server builds the file and keeps it (encrypted blob, as files are), then runs the system act `recordUploadFile(file, decl, { spec, version, sha256, name, size })`; the file is downloadable from then on |
  | `saveUploadSpec(spec)` | Staff | `rules` permission | Saves the specification |
  | `testUploadSpec(spec, sample)` | Staff | `rules` permission | Runs the mapper on the test declarations |
  | `publishUploadSpec(spec)` | Staff | `approve` permission | Publishes the specification |

- **Audit and ledger:** the upload file's fingerprint goes to the ledger with the dataset hash. The file is regenerated (new fingerprint, kept history) whenever the approved dataset changes.
- **No outside exchange.** Sila never uploads. The declarant does, in the system, under its own account.

*What Arkan Labs asks each authority (SPCFZA for SILS; RAK Customs for Al Saqr):*
1. Whether the system takes a declaration (bill of entry) by file upload, for which declaration types, and from which users (brokers, importers self-clearing).
2. The format and its version: XML schema, JSON schema, CSV or Excel template, or fixed width. Encoding. File name rules. One declaration per file or several.
3. The field list: names, definitions, types, lengths, which are mandatory and under what condition, repeating groups (items, containers, documents).
4. The code lists: declaration types, customs offices, ports, package kinds, units, currencies, countries, document types, exemption and preference codes, procedure codes, and the agencies' permit types.
5. Number and date formats; Arabic text fields; amounts in AED and the decimal places.
6. How attachments travel (inside, zipped, or uploaded separately in the portal).
7. What the system returns: the declaration number, errors (an error file or screen messages), and status.
8. Size and item limits; a test environment; the notice the authority gives before changing the format.
9. Whether corrections and cancellations can be submitted by file.
10. Whether signing or a token is needed in the file.

**Screens and controls.**

*Declaration sheet, "File in {system}" step:*
- "Download the upload file" (نزّلوا ملف الرفع), with its file name, size and the specification version.
- States:

| State | What the step shows |
|---|---|
| Specification not live | Button hidden; the step offers keyed filing only, with no message about uploads |
| Errors | "The file can't be made: {n} fields to fix" (تعذّر إعداد الملف: {n} حقول للتصحيح), with the list. Each error links to the sheet row |
| Made | Download available |

*Admin › Rules › "Upload files" (ملفات الرفع):*
- A list of specifications per profile with their status.
- A specification screen with tabs "Fields" (الحقول), "Code lists" (القوائم), "Test" (اختبار), "Source document" (المستند المصدر).
- Buttons: "Save" (احفظوا); "Run the test declarations" (شغّلوا بيانات الاختبار); "Publish" (انشروا), disabled until the test run is clean.

**Edge cases.**
- The authority changes the format: a new version goes `testing`. Declarations approved under the old version keep their file. New files use the live version.
- A code with no mapping: an error on that field, never a guess.
- An item count over the limit: an error ("The system takes at most {n} items per declaration", يقبل النظام {n} بنداً على الأكثر في البيان), and FIL may split the declaration only if the profile allows (to confirm).

**Legal or authority basis.**
- Scope §7(2).
- CCL Art. 46: the Administration may use EDI in clearance.
- SILS: manifest upload and bill-of-lading entry exist (benchmarks.md; Sharjah Customs portal, "manifest management").
- Al Saqr: e-manifest (Notice 11/2025) and electronic document upload (Notice 17) (ports.md).
- The file formats are not published (research), so they are to confirm.

**Size:** L. The specification model, mapper, schema validation, admin screen, test harness and guards. Each received specification is S to M of data and test declarations.

**Dependencies:** DEC-002, DEC-004, ARC (blobs, validation), GOV-055 (Arkan Labs' requests to the authorities). Phase: Core.

**Acceptance.**
- Rules that hold:
  - For every live specification and every test declaration of every type it covers, the mapper produces a file that validates against the authority's schema, with zero errors.
  - Every field the specification marks `always` is filled from the dataset.
  - No transform outside the closed list can be named (schema guard).
- Live suite `upload-file.cjs` downloads a SILS file for a test declaration once a specification is live.

---

## DEC-012 Recording the system's declaration number

**Purpose.** Once filed in the emirate's system, the declarant records the number the system gave, in the profile's format. The declaration is then `filed`, and the leg's next steps start (FIL).

**Who.** Any person at the declarant. Workspaces: broker and trade.

**Today in the code.**
- `recordFiled` (`actions.ts:6930-6955`): Arabic digits are read as Latin (`latinDigits`); the printout is kept as a `DECL` document; the agencies are told.
- `fileBlockers` (`procedure.ts:442-463`): the pattern `^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$` and the rule that the same number may not stand on another live file.
- The registry check `filesWhere tempNo` (`server/src/core/registry.ts:345-346`).
- The printout reader route `/api/reader/declaration` (`server/src/routes/reader.ts:36`).
- The label "Temporary declaration number in the customs system" (`broker-ui.ts:58`).

**Verdict:** generalise.

**Mechanism.**
- **Command** `recordFiled(file, decl, number, printout?, channel)`.
- **Rule** `recordsDeclarationNumber`:
  - `isDeclarantOf`, state `approved`;
  - the number matches the profile's `number.pattern` where one is set, else today's general pattern;
  - no other declaration in the **same administration** that is not cancelled holds the same normalised number (DB unique index, DEC-001);
  - `fileBlockers` otherwise as today.
- **Effect:** `approved → filed`; `number`, `numberNorm`, `filedAt`, `filedBy`, `channel` (keyed, upload, counter); the dataset is kept at filing; the printout is kept as the declaration document (library name, RUL overlay).
- **Number kinds:** a profile with `kinds: ["temporary", "final"]` asks for the first number at filing and the final one as a status (DEC-013).
- **Printout reading** is fixed rules per profile (`profile.printout.reader`). The broker checks the number read before recording.
- **Timer:** an approved declaration with no number after two working days (Sila's reminder cadence, data) appears in the desk's "To file" list with "Approved {n} days ago" (اعتُمد منذ {n} أيام). The broker gets one reminder.
- **Notifications:**
  - the importer;
  - the administration's customs organisation;
  - the agencies the file reached, in the Agencies phase.

**Screens and controls.** As DEC-008, step "Record the declaration number". The label comes from the profile ("Declaration number in Mirsal 2", رقم البيان في مرسال 2). The example is shown as the placeholder. Errors:
- "This isn't a {system} declaration number" (هذا ليس رقم بيان في {system});
- "This number is already recorded on {file}" (هذا الرقم مسجّل على {file}).

**Edge cases.**
- A number typed with Arabic digits: normalised.
- A number recorded on a cancelled declaration: allowed again.
- The approval is undone by a source change between filing in the system and recording here: recording is refused. Because the declaration was filed in the system, the right path is a correction (DEC-014). The refusal says so: "The file changed after the approval. Record the number once it is approved again, then request a correction for the changes" (تغيّر الملف بعد الاعتماد. سجّلوا الرقم بعد إعادة الاعتماد، ثم اطلبوا تعديل البيان بالتغييرات).

**Legal or authority basis.**
- The customs system gives each declaration its own number (audit DAT-05).
- Number formats per system: to confirm.

**Size:** S.

**Dependencies:** DEC-001, DEC-002, ARC (unique index). Phase: Core.

**Acceptance.**
- Rules that hold:
  - No two declarations of one administration that are not cancelled share a normalised number (DB guard plus `declaration-number.test.ts` generalised).
  - Every recorded number matches its profile's pattern.

---

## DEC-013 Recording the declaration's status in the system

**Purpose.** After filing, record each status the emirate's system shows, with the system's reference and day, so every party reads where the declaration stands. Customs decides; Sila records.

**Who.**
- The declarant's people.
- Customs officers of that administration, on their desk (GOV).
- The importer for the release, as today.
- Workspaces: broker, trade and customs.

**Today in the code.**
- `recordAfterFiling` (`actions.ts:6989-7023`) records an examination (matches or differs) and a release with its reference. Its rule is `canRecordAfterFiling` (`policy.ts:315-316`), behind the `afterFiling` flag (`env.ts:143`).
- `recordRelease` (`actions.ts:6964`) is recorded by the importer.
- The UI: `components/sila/after-filing.tsx`.

**Verdict:** generalise. `recordAfterFiling` becomes `recordDeclarationStatus`; examination and release are two of its kinds. For the UAE the flag is on.

**Mechanism.**
- **Data.**

  ```ts
  type ProfileStatus = { id: string; name: Bi /* the system's own */; kind: StatusKind; closes?: true; endsCorrection?: true };
  type StatusKind = "submitted" | "under_review" | "documents_requested" | "inspection" | "inspected_matches" | "inspected_differs"
    | "assessed" | "payment_due" | "paid" | "released" | "rejected" | "held" | "exited";
  type StatusRecord = { status: string; kind: StatusKind; on: string; ref?: string; note?: string; amount?: Money; by: string; org: string; at: string };
  ```

  Profiles carry their status list. Until confirmed, they carry the generic kinds with Sila's names, marked `to_confirm`.
- **Command** `recordDeclarationStatus(file, decl, status, { on, ref, note, amount })`.
- **Rule** `recordsDeclarationStatus`:
  - state `filed`;
  - the actor is the declarant, or a seat of the administration's customs organisation that sees the declaration (GOV), or the importer for kinds `released` and `exited`;
  - `on` is no later than today and no earlier than `filedAt`;
  - `ref` is required for kinds `released`, `rejected` and `assessed`;
  - a note is required for `inspected_differs` and `rejected`.
- **Effects:**
  - The record is appended. Statuses are never edited; a mistaken one is followed by a "corrected" record that names it.
  - Kind `released` or `exited` tells FIL. FIL closes the leg when its obligations allow, which sets the declaration `closed`.
  - Kind `rejected` lets the declarant prepare again: the declaration goes back to `approved → draft` only through a correction or a replacement (DEC-015), never by itself.
  - Kind `paid` with an amount writes a fee or tax payment record (DEC-016).
- **Notifications:** the importer and the declarant. Customs is told only when the declarant recorded the status, and on the customs desk only, without e-mail, as today (`post.toldRecorded`).
- **Audit and ledger:** each record goes to both, with the system reference.

**Screens and controls.**
- On the sheet's step "Customs' decision" (قرار الجمارك) and in a card "In {system}" (في {system}): a timeline of statuses (who, when, reference). The latest status is a badge only where it is a real status: released, rejected, held.
- Button "Record a status" (سجّلوا حالة البيان) opens a form:

| Field | EN · AR | Required |
|---|---|---|
| Status | الحالة. A list of the profile's statuses | Always |
| Day | اليوم | Always |
| Reference in {system} | المرجع في {system} | Where the kind requires it |
| Note | ملاحظة | Where the kind requires it |
| Amount | المبلغ | For payment kinds |

- Errors: "Give a day on or after the filing" (existing message); "Give the reference {system} shows" (أدخلوا المرجع كما يظهر في {system}).
- On the file (importer), the declarations card shows the latest status per declaration.

**Edge cases.**
- Customs records a status first on its desk: the broker sees it as customs'.
- Two records of the same kind: allowed; the timeline shows both.
- A status from a system that later sends it by machine (DEC-017): marked "from {system}" (من {system}).

**Legal or authority basis.**
- Decisions stay with customs.
- CCL Arts. 52 and 53 (examination).
- Release is customs' decision (existing ADR 0028).

**Size:** M.

**Dependencies:** DEC-001, DEC-002, FIL (closing legs), GOV (customs desk). Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every status record of every walk names a status of its profile, a day within the filing-to-today window, and its required reference.
  - No status changes the dataset.
  - Kind `released` or `exited` always reaches FIL's closure check.

---

## DEC-014 Corrections (amendment requests)

**Purpose.** A filed declaration's contents are not changed in Sila. When a value must change, the declarant prepares a **correction request**, approves it, submits it in the system, and records customs' answer.

**Who.** Declarant (clerk prepares, card holder approves); customs decides in its system. Workspaces: broker and trade.

**Today in the code.** None. After filing nothing changes (`declarationChanged`, `actions.ts:654-672`, "After filing nothing on the file changes").

**Verdict:** new.

**Mechanism.**
- **Data.**

  ```ts
  type Amendment = { id: string; n: number; reason: Bi; changes: { key: FieldKey; line?: number; filed: Typed; asked: Typed; from?: DataField["from"] }[];
    state: "draft" | "approved" | "submitted" | "accepted" | "refused" | "withdrawn";
    preparedBy: string; preparedAt: string; approvedBy?: string; approvedAt?: string; approvedCard?: string;
    submitted?: { ref?: string; on: string; channel: "keyed" | "upload" | "m2m"; by: string };
    answer?: { accepted: boolean; ref?: string; on: string; note?: string; by: string; org: string };
    flaggedAfterInspection?: true };
  ```

- **The "differs" signal.**
  - When the file's current dataset differs from `kept.dataset` at filing, for example after a corrected invoice, the sheet shows "Differs from the filed declaration" (DEC-008) with the fields.
  - This is a signal, not an act. Customs reads the same signal on its desk (GOV).

*Commands:*

| Command | Inputs | Rule | Effect |
|---|---|---|---|
| `askCorrection` | file, decl, reason, fields? | `asksCorrection`: declarant, state `filed`, no other amendment open, profile `amendment.allowed` | Draft. Changes are taken from the current dataset for the fields named, or all differing fields |
| `approveCorrection` (signed) | file, decl, amendment | `approvesCorrection`: card holder in the administration; draft | Approved. Statement digest of the changes |
| `recordCorrectionSubmitted` | file, decl, amendment, ref?, on, channel | `recordsCorrection`: declarant; approved | Submitted |
| `recordCorrectionAnswer` | file, decl, amendment, accepted, ref, on, note? | `recordsCorrectionAnswer`: declarant or the administration's customs | Accepted: the declaration's kept dataset becomes version n+1, keeping version n. Refused: kept as is, with the note |
| `withdrawCorrection` | file, decl, amendment | `withdrawsCorrection`: declarant; draft or approved | Withdrawn |

- **Article 49 check (flag, not hold).** If a status of kind `inspection` (or the profile's `endsCorrection`) is recorded, the draft carries the flag "The declaration has been referred to inspection; the law allows correction requests before that" (أُحيل البيان إلى المعاينة، ويجيز القانون طلب التعديل قبل ذلك). The card holder may go ahead; the flag is kept with the request. Customs decides.
- **Fee.** The profile's amendment fee (AED 25 under Cabinet Res 45/2009) is shown as Sila's estimate. A payment is recorded under DEC-016 from the customs receipt.
- **Upload.** Where the specification carries an `amend` message (DEC-011), "Download the correction file" (نزّلوا ملف التعديل) is offered.
- **Notifications:** the importer at each state; customs on submission recorded and on the answer.
- **Audit and ledger:** every state change goes to both. The signed approval goes to the ledger with the changes' digest.

**Screens and controls.**
- On the sheet, a card "Corrections" (التعديلات) lists the amendments with their states. "Request a correction" (اطلبوا تعديل البيان) opens a drawer:
  - the fields that differ, as checkboxes (filed value → current value, with the source);
  - "Reason" (السبب), required text;
  - "Save the request" (احفظوا الطلب).
- Per amendment:
  - "Approve and sign" (اعتمدوا ووقّعوا), for a card holder;
  - "Record as submitted" (سجّلوا تقديم الطلب), with the reference;
  - "Record customs' answer" (سجّلوا ردّ الجمارك): accepted (قُبل) or refused (رُفض), with reference, day and note;
  - "Withdraw the request" (اسحبوا الطلب).
- States are shown as text on each row. Only "Accepted" and "Refused" are badges.

**Edge cases.**
- A correction of the importer code or TRN (account changes): allowed. The source is the account at that time.
- A correction changing the type: refused ("A change of type needs a cancellation and a new declaration", يتطلب تغيير النوع إلغاء البيان وتقديم بيان جديد). The cancellation path is DEC-015.
- A correction affecting duty: the sheet shows the duty difference as Sila's estimate.

**Legal or authority basis.**
- CCL Art. 49: "Contents of the customs declarations may not be modified after registration; however, the applicant may apply in writing to the customs office for correction before the customs declaration is referred to inspection" (UAE text of the GCC law, read 24 Dec 2026).
- Amendment fee AED 25 (Cabinet Res 45/2009, as Abu Dhabi Customs publishes it; brokers.md, free-zones.md).
- Abu Dhabi charges AED 25 to amend (pains.md).

**Size:** M.

**Dependencies:** DEC-001, DEC-004, DEC-009, DEC-013, DEC-016, DEC-011 (optional). Phase: Core.

**Acceptance.**
- Rules that hold:
  - A filed declaration's kept dataset changes only through an accepted correction, and every version is kept.
  - Every correction approval is by a card holder of its administration.
- Live suite `amend-cancel.cjs`: a corrected invoice after filing → request → accepted.

---

## DEC-015 Cancellations

**Purpose.** Request the cancellation of a filed declaration in the system, record customs' answer and, once it is cancelled, prepare a new declaration for the leg where one is still needed. Before filing, withdrawing in Sila needs no customs act.

**Who.** Declarant (card holder approves); customs decides; the importer is told. Workspaces: broker and trade.

**Today in the code.**
- The file can be cancelled only before it is declared (`cancelShipment`, `actions.ts:3161`; `Shipment.cancelled`).
- There is no declaration cancellation.

**Verdict:** new.

**Mechanism.**
- **Data.**

  ```ts
  type Cancellation = { reason: { id?: string; text: Bi }; state: "draft" | "approved" | "submitted" | "cancelled" | "refused" | "withdrawn";
    preparedBy: string; approvedBy?: string; approvedCard?: string; submitted?: { ref?: string; on: string; by: string };
    answer?: { cancelled: boolean; ref?: string; on: string; note?: string; by: string; org: string } };
  ```

  The reasons come from the profile's list (data, to confirm) plus free text.
- **Commands:**
  - `askCancellation(file, decl, reason)`, rule `asksCancellation`: declarant, state `filed`, no open correction.
  - `approveCancellation` (signed), rule: a card holder.
  - `recordCancellationSubmitted`.
  - `recordCancellationAnswer(file, decl, cancelled, ref, on, note?)`, rule: declarant or the administration's customs.
  - `withdrawCancellation`.
- **Effects when cancelled:**
  - The declaration goes to `cancelled`; its number is freed from the uniqueness index.
  - FIL is told: the leg needs a declaration again if the regime still applies, and a new one is created in `not_ready` with `replaces`.
  - Any deposit on it goes to FIL's ledger as "to refund".
  - Fees paid on it may be claimed back (DEC-016).
- **Before filing.** `withdrawApproval` (DEC-009) or the file's cancellation (FIL).
- **Fee.** The profile's cancellation fee (AED 25 under Cabinet Res 45/2009), as an estimate.
- **Notifications:** the importer and customs.
- **Audit and ledger:** each state change.

**Screens and controls.**
- On the sheet, a card "Cancellation" (الإلغاء) appears when filed. "Request a cancellation" (اطلبوا إلغاء البيان) opens a drawer with:
  - "Reason" (السبب), a list from the profile plus "Other" (أخرى) with text;
  - "Save the request" (احفظوا الطلب).
- Then "Approve and sign", "Record as submitted" and "Record customs' answer": cancelled (أُلغي) or refused (رُفض).
- Once cancelled, the sheet is read only. It is headed "Cancelled in {system} on {date}, reference {ref}" (أُلغي في {system} بتاريخ {date}، المرجع {ref}), with a link to the replacing declaration.

**Edge cases.**
- Cancellation after a release is recorded: the draft carries a flag; customs decides.
- Cancellation refused: the declaration stays `filed`.
- A cancellation request while a correction is open: refused until the correction is answered or withdrawn.

**Legal or authority basis.**
- Cancellation fee AED 25 (Cabinet Res 45/2009; brokers.md).
- Ajman runs a "Customs Declaration Cancellation Request" service that requires the fee (Ajman service catalogue 3918, per web search 24 Dec 2026).
- Abu Dhabi's June 2026 decisions stress timely cancellation requests that meet the conditions (PwC alert); the conditions are to confirm.

**Size:** M.

**Dependencies:** DEC-001, DEC-009, DEC-013, DEC-016, FIL (legs, deposits). Phase: Core.

**Acceptance.**
- Rules that hold:
  - A declaration is `cancelled` only with a recorded customs answer.
  - Every cancelled declaration whose leg is still due has exactly one live replacement.
  - The number uniqueness excludes cancelled declarations.

---

## DEC-016 Customs fees paid and refund claims

**Purpose.**
- Record the fees and taxes paid in the system on a declaration, from the customs receipt.
- Record refund claims:
  - fees paid on a cancelled declaration;
  - excess duty collected;
  - duty paid on goods re-exported after import.
- Record customs' answer. Deposit refunds stay in FIL's ledger and show here only by link.

**Who.** Declarant and importer record; customs decides. Workspaces: broker and trade.

**Today in the code.**
- `Declaration.duty` (`types.ts:760`) records one payment request.
- The library has "Duty payment receipt" (`library.ts:311`).
- `recordStep` "duty paid" (`ending.ts`).

**Verdict:** new.

**Mechanism.**
- **Data.**

  ```ts
  type FeeRecord = { id: string; kind: "duty" | "vat" | "excise" | "fee"; fee?: FeeId /* RUL schedule id */; amount: Money /* AED, fils */;
    ref: string; on: string; receipt?: string /* doc id */; by: string; at: string };
  type RefundKind = "fees_cancelled" | "duty_excess" | "duty_reexport" | "other";
  type RefundClaim = { id: string; kind: RefundKind; amount: Money; basis: Bi; links: string[] /* decl ids, doc ids: receipts, exit proof */;
    state: "draft" | "submitted" | "granted" | "partly" | "refused" | "withdrawn";
    submitted?: { ref?: string; on: string; by: string }; answer?: { amount?: Money; ref?: string; on: string; reason?: Bi; by: string; org: string } };
  ```

- **Commands:**

  | Command | Who may | Rule | Effect |
  |---|---|---|---|
  | `recordFeePaid(file, decl, record)` | The declarant or the importer | `recordsFeePaid`: state `filed` or `closed`; amount > 0; reference given | Appends the payment record |
  | `claimRefund(file, decl, claim)` | The declarant or the importer | `claimsRefund`: the claim's kind is in the profile's `refunds.kinds`; `duty_reexport` needs a linked re-export declaration with exit proved (FIL); `fees_cancelled` needs a cancelled declaration | Opens the claim |
  | `recordRefundSubmitted` | The declarant or the importer | — | Submitted |
  | `recordRefundAnswer` | The declarant, the importer or the administration's customs | — | Records the answer |
  | `withdrawRefund` | The declarant or the importer | — | Withdrawn |

- **Money ledger.** Payment and refund records post lines to FIL's per-file money ledger, under "customs payments" and "customs refunds", next to the deposits.
- **Deadlines.** Refund claim periods are profile data (to confirm). Where one is set, the claim shows "Claim by {date}" (قدّموا الطلب قبل {date}), with a reminder 7 days before.
- **Notifications:** the importer; customs on the answer.

**Screens and controls.**
- On the sheet, a card "Fees and refunds" (الرسوم والاسترداد) has two sections.
- "Paid in {system}" (المدفوع في {system}): rows of kind, amount and reference. "Record a payment" (سجّلوا دفعة) opens a form:

  | Field | EN · AR |
  |---|---|
  | Kind | النوع |
  | Amount (AED) | المبلغ (درهم) |
  | Reference | المرجع |
  | Day | اليوم |
  | Receipt (optional upload) | الإيصال |

- "Refund claims" (طلبات الاسترداد): one row per claim with its state. "Claim a refund" (اطلبوا الاسترداد) opens a form:

  | Field | EN · AR |
  |---|---|
  | Kind (list) | النوع |
  | Amount | المبلغ |
  | Basis | الأساس |
  | Linked documents | المستندات المرتبطة |

  Then "Record as submitted" and "Record customs' answer".
- A line "Deposits on this declaration" (التأمينات على هذا البيان) links to FIL's ledger.
- Empty: "No payments recorded" (لا مدفوعات مسجّلة).

**Edge cases.**
- A partly granted claim: the granted amount is recorded and the remainder stays shown.
- A claim on a declaration closed by FIL: still allowed.

**Legal or authority basis.**
- Deposit refund fee AED 50 (Cabinet Res 45/2009 as published; free-zones.md).
- Abu Dhabi Customs lists refund services for duty on re-exported foreign goods and for excess duty collected (web search, 24 Dec 2026); their conditions are to confirm.
- Dubai: 1.36 m deposit refunds in H1 2026 (brokers.md).

**Size:** M.

**Dependencies:** DEC-013, DEC-015, FIL (ledger, exit proof), RUL (fee ids). Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every payment and refund record carries a reference and posts exactly one ledger line.
  - A `duty_reexport` claim never opens without a linked re-export declaration with exit proved.

---

## DEC-017 Machine-to-machine filing through the connector framework

**Purpose.** Later, file the declaration and receive the number and statuses machine to machine with each emirate's system, once its authority agrees. The systems are Mirsal 2 B2B, ATLP/CustomsGX, SILS, Al Saqr, Enjaz and AlFajr.

**Who.**
- The declarant instructs; Sila submits for it, on its approval.
- The system answers; Sila records.
- Workspaces: broker and trade; Sila staff run the connector settings (admin).

**Today in the code.**
- There is no connector framework.
- The patterns to generalise are:
  - DCSA PINT (`server/src/dcsa/*`), the inbound endpoints and the partner registry;
  - the durable `outbox` (`server/src/db/schema.ts:347-358`);
  - "record another body's decision with its reference" (`recordFiled`, `recordAfterFiling`).

**Verdict:** new, on ARC's framework.

**Mechanism.**
- **The declaration-side contract**, for each connector `connectors/<system>/`:
  - outbound `submit(dataset, profile) → message`, `amend(amendment)`, `cancel(cancellation)`;
  - inbound `ack(number)`, `status(statusId, ref, on)`, `error(code, field?)`, `assessment(amounts)`.
- The mapper reuses DEC-011's specification format with a transport.
- **Command** `submitDeclaration(file, decl)`. Rule `submitsDeclaration`:
  - state `approved`;
  - the profile's connector is `live`;
  - the declarant's partner credentials are set (ARC);
  - the actor is a card holder in the administration.
- The submission is signed: it binds the declarant as the approval does.
- **Effect:** an outbox row of kind `exchange`. The answer arrives as system commands (`recordFiled` with channel `m2m`, `recordDeclarationStatus` with "from {system}"). Corrections and cancellations go through their own messages.
- **Failures:**
  - A rejected message records an error status with the system's code on the relevant fields. The declaration stays `approved`.
  - A timeout retries with ARC's back-off. A send never confirmed is marked "unsure", never resent blindly (the existing `MaybeSent`).

**Screens and controls.** In the step "File in {system}":
- "Submit to {system}" (قدّموه إلى {system}) replaces the copy text where live, with the states:

| State | EN · AR |
|---|---|
| Sending | جارٍ الإرسال |
| Accepted with number | قُبل برقم |
| Rejected, with the fields | رُفض |
| Unsure: check in {system} before sending again | غير مؤكد: تحققوا في {system} قبل الإرسال مرة أخرى |

- The keyed path stays available.

**Edge cases.**
- The connector is switched off mid-flight: pending exchanges stay pending, and the screen offers the keyed path.
- Two submissions: the idempotency key per declaration and version.

**Legal or authority basis.**
- Scope §7(3).
- Mirsal 2 B2B is for eligible high-volume partners with digital certificates (brokers.md, benchmarks.md).
- An emirate's mandate or agreement is needed (legal.md, "How a system becomes mandatory").

**Size:** XL in total; L per system on top of ARC's framework (M).

**Dependencies:** ARC (connector framework), DEC-011, DEC-012 to DEC-015, GOV (agreements). Phase: Later.

**Acceptance.**
- Rules that hold:
  - For each live connector, its simulator passes the full contract (submit, ack, status, error, amend, cancel) for every type of its profile.
  - No submission leaves without a signed approval.
  - No answer is lost (outbox and exchange reconciliation).

---

## DEC-018 Self-clearance: who may, and what the importer must hold

**Purpose.**
- An importer may declare its own goods without a broker where UAE law and the administration allow.
- Sila says, per administration, whether and how, and what the importer must hold.
- Brokers stay the main channel.

**Who.**
- The importer's people.
- Sila staff check the importer's authorised representatives (GOV verification).
- Workspace: trade.

**Today in the code.**
- A broker is always required.
- `createShipment` and the appointment model assume a broker. `prepareBlockers` and `approveBlockers` require `a.org === s.broker` (`procedure.ts:245`, `procedure.ts:285`).
- No importer person can approve: `isLicensedOn` (`policy.ts:279`).

**Verdict:** new.

**Mechanism.**
- **Data** (profile, DEC-002):

  ```ts
  type SelfClearanceRule = { allowed: "yes" | "no" | "to_confirm"; channels: ("online" | "counter")[];
    needs: ("importer_code" | "trade_licence" | "trn" | "authorisation_letter" | "importer_representative_card")[];
    source: Cite };
  ```

- **At launch:**

  | Administration | Allowed | Channels | Needs (source) |
  |---|---|---|---|
  | Sharjah | Yes | Counter: "file their Import Declaration and settle duties directly — in person (counter)" at KCT, SICD, Sajaa or SCT | Importer code. For the code: valid trade licence, FTA TRN certificate, authorisation letter on letterhead, signing owner's Emirates ID (Gulftainer advisory, July 2026). Online self-filing in SILS: to confirm |
  | Abu Dhabi | To confirm | To confirm | Decision 14/2026 "Authorised declarants and retention" (PwC alert); text to confirm |
  | Dubai | To confirm | To confirm | Dubai Trade's representative cards include an importer type (Dubai Trade training guide, 2021, weak) |
  | Ajman, UAQ, RAK, Fujairah | To confirm | To confirm | — |

- **The importer's authorised representative.** A person at the importer holds a credential `representative_card` with `cardFor: "importer"` in that administration (DEC-021). Where the administration issues no card, it holds an authorisation letter: paper `AUTH`, naming the person and the administration. Sila staff check it (GOV).
- **Choosing self-clearance.**
  - Command `declareOurselves(file, decl)`. Rule `selfDeclares`:
    - the importer's own person;
    - the profile's `allowed` is `"yes"`, or `"to_confirm"` with a flag;
    - the importer holds a valid code in the administration;
    - no broker accepted on that declaration.
  - Effect: `declarant = { kind: "importer" }`.
  - The reverse is `appointForDeclaration` (DEC-023), allowed until approval.
- **The two-step approval** (DEC-009) applies: any importer member prepares; the authorised representative approves and signs.
- **Notifications:**
  - the importer's team;
  - customs of the administration at approval and at filing (GOV), as for a broker.

**Screens and controls.**
- On the file's declarations card (DEC-001), for a declaration with no declarant: "Name the broker" (سمّوا المخلّص) and "We declare it ourselves" (نقدّم البيان بأنفسنا).
- The second is shown only where `allowed` is not `"no"`. Where `to_confirm`, it carries the note "{administration} hasn't confirmed self-clearance yet; you may go ahead" (لم تؤكد {administration} التخليص الذاتي بعد، ويمكنكم المتابعة).
- Disabled with a reason when:
  - "No importer code in {administration}" (لا يوجد رمز جمركي في {administration}), with "Add a code" (أضيفوا رمزاً);
  - "No authorised representative for {administration}" (لا يوجد ممثل مفوّض لـ{administration}), with "Add a representative" (أضيفوا ممثلاً).
- On the company page (trade): "Customs" (الجمارك), with:
  - "Importer codes" (الرموز الجمركية) from DEC-022;
  - "Authorised representatives" (الممثلون المفوّضون): one row per person and administration with the card or letter, its validity and the check state. "Add a representative" opens a form: person, administration, card number or letter upload, valid until.

**Edge cases.**
- An importer with representatives in two emirates self-clears one leg and uses a broker on the other: allowed, one declarant per declaration.
- A representative leaves the company: their credentials end; approvals already made stand.

**Legal or authority basis.**
- CCL Art. 110: "Declaration of the goods … shall be accepted from: 1. The owners of the goods or their authorized representatives satisfying the requirements prescribed by the director general including the authorization conditions. 2. Licensed customs brokers" (UAE text of the GCC law, read 24 Dec 2026).
- Scope §5: self-clearance allowed.
- Sharjah: the counter self-clearing facility (Gulftainer advisory, July 2026; brokers.md).
- Abu Dhabi: Decision 14/2026 (PwC alert, Aug 2026).

**Size:** M.

**Dependencies:** DEC-002, DEC-009, DEC-021, DEC-022, GOV (verification). Phase: Core.

**Acceptance.**
- Rules that hold:
  - No importer approves a declaration in an administration without a checked representative credential valid there.
  - A profile with `allowed: "no"` never offers self-clearance.
- Walk axis: declarant kind (broker or importer), crossed with administration.
- Live suite `self-clearance.cjs`: a Sharjah import declared by the importer, filed at the counter.

---

## DEC-019 Self-clearance screens in the trade workspace

**Purpose.** Give the importer that declares itself the same sheet, package and steps, worded to it, without a broker desk.

**Who.** The importer's people. Workspace: trade.

**Today in the code.**
- The sheet exists only under `/broker/declaration`.
- The importer sees its broker's declaration state on the file.
- The trade home shows "Needs you" (`overview.tsx`).

**Verdict:** generalise. The same component, mounted at `/trade/declaration` and `/trade/package`.

**Mechanism.**
- The page models take the actor's workspace. The words come from the catalogue, with `{ org: importer }` rendered as "you".
- Steps are as in DEC-008. The counter path adds:
  - the step text "Take the printed filing package to the Sharjah customs counter at any of: {posts}" (خذوا ملف التقديم المطبوع إلى كاونتر جمارك الشارقة في أي من: {posts});
  - the posts come from RUL places of the administration.
- The trade "Needs you" list includes declarations to prepare, approve and file, with the same act table.

**Screens and controls.**
- `/trade/declaration?id=&decl=`: the sheet with the importer's roles (member prepares; authorised representative approves).
- `/trade/package?id=&decl=`.
- The file's declarations card: "Open the declaration sheet" (افتحوا ورقة البيان).
- Phone layout: steps first (existing pattern).

**Edge cases.** The importer switches to a broker after preparing: the draft is discarded (`not_ready`). The broker starts from the file, and a history line names the change.

**Legal or authority basis.** As DEC-018.

**Size:** M. Page reuse, words, page models, walks for the importer declarant, live suite.

**Dependencies:** DEC-008, DEC-010, DEC-018, UXD. Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every sheet a self-declaring importer opens passes the same page checks as the broker's.
  - No broker-only word ("your client") appears on it (wording test over every walk).

---

## DEC-020 A brokerage's clearing licences, per emirate

**Purpose.** A brokerage holds a clearing licence in each emirate where it works, with its validity. Sila checks it, and a declaration in an administration needs the brokerage's licence there.

**Who.**
- Brokerage admin records.
- Sila staff check, with the `companies` permission (GOV verification).
- Workspaces: broker (team, office papers) and admin.

**Today in the code.**
- One number: `Org.ids.brokerLicence` (`types.ts:42`).
- One paper: `CBL`, "Customs broker licence", "renewed each year" (`library.ts:268-270`).
- `licenceLapsed(st, org)` (`policy.ts:286-289`) holds approval and filing.

**Verdict:** new. A credential per administration, using the `CBL` paper per administration.

**Mechanism.**
- **Data.** One `credentials` table (ARC) for DEC-020 to DEC-022:

  ```ts
  type Credential = { id: string; kind: "clearing_licence" | "representative_card" | "importer_code";
    org: string; person?: string; administration: string; number: string; name?: Bi /* the official name, data */;
    validUntil?: string; paper?: string /* doc id */; state: "checking" | "valid" | "lapsed" | "ended" | "refused";
    cardFor?: "broker" | "importer"; trnLinked?: boolean; given?: { by: string; at: string } /* by a broker, DEC-022 */;
    checked?: { by: string; at: string; note?: string }; at: string; by: string };
  ```

- **Commands:**

  | Command | Rule | Effect |
  |---|---|---|
  | `addClearingLicence(administration, number, validUntil, file)` | `isTeamAdmin`, broker kind | `checking`; the paper goes to the verification queue |
  | `renewClearingLicence(id, validUntil, file)` | `isTeamAdmin` | Renewed |
  | `endClearingLicence(id)` | `isTeamAdmin` | Refused while declarations of that administration are approved and unfiled |
  | `checkCredential(id, ok, note)` | Staff with the `companies` permission | `valid` or `refused` |

- **The rule** `licensedIn(st, org, administration, day) = credential valid on that day`. It replaces `licenceLapsed`.
- **Kept on the declaration at approval:** the number goes into `kept.parties`.
- **Expiry:** DEC-031.
- **Audit:** every change. No file history (company level).
- **Data rule** (from research): a declaration in Fujairah, or for RAK cargo via Fujairah, needs a Fujairah-approved broker, which is simply a Fujairah licence. Source: brokers.md.

**Screens and controls.**
- `/broker/team` and `/broker/papers`: a card "Clearing licences" (تراخيص التخليص).
- One row per administration: number, valid until, state (checking, valid, lapsed: text; "Lapsed" is a badge).
- "Add a licence" (أضيفوا ترخيصاً) opens a form:

  | Field | EN · AR |
  |---|---|
  | Emirate | الإمارة. A list of administrations without a licence yet |
  | Licence number | رقم الترخيص |
  | Valid until | صالح حتى |
  | The licence (upload) | الترخيص |

- Row buttons: "Renew" (جدّدوا); "End" (أنهوا), with a confirm.
- Empty: "Add the licence for each emirate you clear in" (أضيفوا ترخيص كل إمارة تخلّصون فيها).

**Edge cases.**
- A brokerage registered with one licence (GOV registration) adds others later.
- A licence refused by Sila staff: shown with the note. Appointments for that administration cannot be accepted.

**Legal or authority basis.**
- CCL Art. 109: licence from the Administration.
- Art. 113: per-DG licensing requirements and offices.
- Licensed per emirate; the federal nationwide licence is not confirmed (legal.md).
- Clearing company licence AED 700 (Cabinet Res 45/2009; brokers.md).
- Dubai: DED licence plus a Dubai Customs licence (brokers.md).

**Size:** M.

**Dependencies:** ARC (credentials table), GOV (verification), RUL (paper types). Phase: Core.

**Acceptance.**
- Rules that hold:
  - No declaration is approved by a brokerage without a valid licence in its administration on that day.
  - Every licence state change is audited.

---

## DEC-021 Representative cards, per person and per emirate

**Purpose.**
- Each person who signs declarations holds a representative card in the emirate concerned. Sila checks it.
- The person approves only in administrations where their card is valid.
- The same credential serves an importer's authorised representative (DEC-018).

**Who.**
- Brokerage (or importer) admin records cards for team members. A person may add their own card for the admin to confirm.
- Sila staff check.
- Workspaces: broker, trade and admin.

**Today in the code.**
- `Person.licence` and `Person.checking` (`types.ts:201`); `isLicensed` (`roles.ts:57`).
- The team card "Licensed" checkbox and licence number (`components/sila/team.tsx:83-131`).
- `setAccess(…, { licence })` (`actions.ts:6591`); `addMember` with a licence (`actions.ts:6367`).
- `licenceEndBlock` (`policy.ts:1237-1244`); `seatEndBlock` (`policy.ts:1246`).

**Verdict:** generalise.

**Mechanism.**
- Credential `kind: "representative_card"`, with `person` set and `cardFor` set to "broker" or "importer".
- **Commands:**

  | Command | Rule | Effect |
  |---|---|---|
  | `addCard(person, administration, number, validUntil?, file?)` | `addsCard`: team admin, or the person for themself; the person is on the team | `checking` |
  | `renewCard(id, …)` | as above | Renewed |
  | `endCard(id)` | as above | Ended |
  | `checkCredential` | staff | `valid` or `refused` |

  `setAccess`'s `licence` field is retired: access keeps only `admin`.
- **The rule** `holdsCard(st, person, administration, day)` replaces `isLicensed`.
- **`ACCESS.broker.licensed`** (`roles.ts:22`) becomes "Licensed broker in {administration}" (مخلّص مرخّص في {administration}). It is shown per card.
- **`licenceEndBlock`** becomes per administration. Ending the last valid card in administration X, or removing its holder, is refused while declarations of X at the brokerage are past `not_ready` and not filed. The reason names the declarations.
- **Notifications:** the person and the admins on a check result; expiry under DEC-031.

**Screens and controls.**
- `/broker/team`, per person row: their cards as text chips "{administration} · {number} · until {date}" ({administration} · {number} · حتى {date}). The state appears as text, except "Lapsed" (منتهية) and "Being checked" (قيد التحقق), which are badges.
- Buttons: "Add a card" (أضيفوا بطاقة), with the fields:

  | Field | EN · AR |
  |---|---|
  | Emirate | الإمارة |
  | Card number | رقم البطاقة |
  | Valid until | صالحة حتى |
  | The card (upload) | البطاقة |

- "Renew" (جدّدوا); "End" (أنهوا).
- The "Add a person" form (existing) replaces "Licensed" and the licence number with an optional "Representative card" (بطاقة مندوب التخليص الجمركي) sub-form.
- Explain panel "What people can do" (ما يمكن لكل شخص فعله), updated:
  - Clerk: prepares sheets, records numbers and statuses.
  - Licensed broker in an emirate: also approves declarations there.
  - Admin: also adds and removes people and licences.

**Edge cases.**
- A person holding cards at two brokerages: each card belongs to one organisation.
- A card that never had a validity date: valid until Sila staff mark otherwise; flagged "No expiry stated" (لا تاريخ انتهاء مذكوراً).

**Legal or authority basis.**
- CCL Art. 113(2): licensing requirements for the representative of the customs broker.
- Dubai: a Dubai Customs licence for each broker representative, age 21+, a test, Arabic or English (legal.md).
- Clearing-agent card AED 150 a year (Cabinet Res 45/2009); Ajman card AED 150 with an AED 50 late fee; RAK card AED 150 (brokers.md).
- Sharjah: the representative-card form, with new, renewal, amendment and replacement for lost or damaged (sharjahcustoms.gov.ae form, per web search 24 Dec 2026).

**Size:** M.

**Dependencies:** DEC-020, ARC (credentials), GOV (verification). Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every approval in every walk names a card valid on that day in its administration.
  - No brokerage is left without a card holder in an administration while it has approvable declarations there.
- Guard: `last-licensed-broker.test.ts`, generalised.

---

## DEC-022 Importer codes, per emirate

**Purpose.** An importer holds a customs code in each emirate where its goods are declared. The declaration states the code of its administration, and the VAT treatment reads whether the code is linked to the TRN.

**Who.**
- The importer records its codes.
- A broker may record a client's code under an appointment covering that administration, marked "given by the broker" until the client confirms.
- Workspaces: trade and broker.

**Today in the code.**
- One code: `Org.ids.customsCode` (`types.ts:44`).
- `setCustomsCode` (`actions.ts:6125`), rule `canSetCustomsCode` (`policy.ts:374-377`, trading only).
- The sheet's importer code row (`filing.ts:297`); kept at approval (`actions.ts:6916-6923`).

**Verdict:** generalise.

**Mechanism.**
- Credential `kind: "importer_code"`, with `name` set per administration from the profile (data):
  - Dubai "Business code";
  - Abu Dhabi "Customs code";
  - Sharjah "Importer code" (الرمز الجمركي);
  - others to confirm.
- **Commands:**

  | Command | Rule | Effect |
  |---|---|---|
  | `setCustomsCode(administration, code, validUntil?, trnLinked?)` | `canSetCustomsCode`, the importer's own person | Sets the code |
  | `recordClientCode(importer, administration, code, validUntil?)` | `recordsClientCode`: a person at a brokerage with an appointment in force for that importer covering the administration; no code given by the importer itself | Sets `given`; the importer is told and can confirm or replace it |
  | `endCustomsCode(id)` | The importer's own person | Ends the code |

- **Rules on the declaration:** DEC-007 holds without a valid code in the administration. DEC-005 reads `trnLinked`.
- **Inactivity signal** (data, to confirm with Dubai Customs): a profile may carry `code.inactiveAfterDays` (Dubai: 180, from "suspended after 6 months with no customs transaction", brokers.md). Sila shows "No declaration recorded on Sila with this code for {n} days; {administration} suspends a code after {m} without a customs transaction" as a flag. Sila decides nothing.
- **Kept at approval:** the code and `trnLinked`.

**Screens and controls.**
- Trade company page › "Customs" › "Importer codes" (الرموز الجمركية): one row per administration with the code (mono), the official name, valid until, "Linked to your TRN" (مربوط برقمكم الضريبي) yes or no, and "Given by {broker}" (أدخله {broker}) where so.
- Buttons: "Add a code" (أضيفوا رمزاً); "Change" (غيّروا); "Confirm" (أكّدوا), for one given by a broker; "End" (أنهوا).
- Form fields:

  | Field | EN · AR |
  |---|---|
  | Emirate | الإمارة |
  | Code | الرمز |
  | Valid until | صالح حتى |
  | Linked to our TRN | مربوط برقمنا الضريبي |

- Broker client page (DEC-025): the same rows read only, plus "Record a code for this client" (سجّلوا رمزاً لهذا العميل).

**Edge cases.**
- A Dubai-licensed importer still needs a RAK code for RAK declarations (brokers.md). The hold names that administration.
- Abu Dhabi asks consignees to keep the Abu Dhabi code even for east-coast arrivals (brokers.md). The leg's administration decides which code applies.
- Without a Sharjah code, cargo goes on a double-bonded move via Sajaa (pains.md). That is FIL's routing, and this hold is the reason it shows.

**Legal or authority basis.**
- Codes per emirate; Unified National Number for customs users under Cabinet Res 62/2019, codes still issued per emirate in practice (brokers.md).
- Fees: Dubai AED 120 / 25; Abu Dhabi AED 100 / 25; Sharjah AED 125 / 25, valid one year (Gulftainer advisory); Ajman AED 100; RAK AED 100 / 25.
- Reverse charge needs the code linked to the TRN (brokers.md).

**Size:** M.

**Dependencies:** ARC (credentials), DEC-023 (appointments for the broker path), RUL (TRN paper). Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every approved declaration keeps the importer code of its own administration.
  - A code given by a broker is never shown as the importer's own.
- Guard: `declaration-kept.test.ts`, extended.

---

## DEC-023 Appointments per administration, and the broker of each declaration

**Purpose.**
- An importer appoints a brokerage for one or more administrations. The brokerage accepts only where it is licensed.
- Each declaration names its broker from the appointments covering its administration. A bonded file may carry two brokers.

**Who.** The importer appoints and names; the brokerage accepts or declines each appointment and each declaration. Workspaces: trade and broker.

**Today in the code.**
- `Mandate` (`types.ts:1314-1337`): importer, broker, state, `shareWithCustoms`, `team`.
- `appointBroker` (`actions.ts:5347`) and `appointBrokerByEmail` (`actions.ts:5530`), both signed.
- `chooseBroker` (`actions.ts:5414`); `acceptAppointment` and `declineAppointment` (`actions.ts:5575-5595`); `acceptShipment` and `declineShipment` (`actions.ts:5625-5651`); `endMandate` (`actions.ts:5936`); `nameBroker` (`actions.ts:5491`); `arrangeClearance` (`actions.ts:5459`).
- Rules: `canAnswerAppointment` (`policy.ts:380`), `canAnswerShipment` (`policy.ts:389`), `brokerAsked` (`policy.ts:396`), `canEndMandate` (`policy.ts:189`).
- The appointment paper `MANDATE` (`library.ts:262-264`).

**Verdict:** generalise.

**Mechanism.**
- **Data.** `Mandate` gains `administrations: string[]`, and `shareWithCustoms` becomes `Record<string, boolean>` per administration (ARC consent). The appointment paper lists the administrations.
- **Commands:**

  | Command | Rule | Effect |
  |---|---|---|
  | `appointBroker(broker, administrations[], share, file?)` (signed) | `appointsBroker` | Appointment requested |
  | `setAppointmentAdministrations(mandate, administrations[])` (signed when adding) | `canSetMandateSharing` (importer) | Adds or removes administrations |
  | `acceptAppointment(importer, administrations?)` | `canAnswerAppointment` plus `licensedIn` for each administration accepted; may accept a subset | The rest stays declined, with the reason "no licence in {administration}" |
  | `declineAppointment(importer, reason?)` | `canAnswerAppointment` | Declined |
  | `chooseDeclarationBroker(file, decl, broker)` | The importer; an appointment in force covering `d.administration`; state `not_ready` or `draft` | Generalises `chooseBroker` |
  | `acceptDeclaration(file, decl)` / `declineDeclaration(file, decl, reason?)` | `canAnswerDeclaration`, generalising `canAnswerShipment` | Answer per declaration |
  | `nameBroker(file, decl, pick)` | The party the importer left clearance to (`arrangeClearance`), per declaration | Names the broker |
  | `endMandate(id)` | — | Undeclared declarations of that brokerage go back to the importer, unassigned (existing D260 behaviour) |

- **Default.** When a file opens or a leg is added, each declaration takes, in order:
  1. the brokerage named at opening, if its appointment covers the administration;
  2. else the importer's only appointment covering it;
  3. else none ("No broker named").
- **Who sees what.** A brokerage sees the file and the documents released to it (FIL's release model). It acts only on its own declarations.
- **Notifications:** the brokerage on appointment and on each declaration asked; the importer on answers.

**Screens and controls.**
- **Importer, "Partners and broker" page.** The appointment card lists administrations as chips. "Appoint a broker" (فوّضوا مخلّصاً) asks for the brokerage and "Emirates" (الإمارات), as checkboxes of the seven.
- **Importer, the file's declarations card.** Per declaration: "Name the broker" (سمّوا المخلّص), a list of brokerages with appointments covering that administration, or "Appoint a broker for {administration}" (فوّضوا مخلّصاً لـ{administration}) when there are none.
- **Broker, `/broker/requests`.**
  - Appointments: rows with the emirates asked. Each emirate has a checkbox to accept, disabled with "No licence in {administration}" (لا ترخيص في {administration}) where unlicensed. Buttons "Accept" (اقبلوا) and "Decline" (اعتذروا).
  - Declarations asked: rows of file, leg, administration and type. "Take it on" (تولّوه) and "Decline" (اعتذروا).
  - Empty: "Nothing waiting" (لا شيء بانتظاركم).

**Edge cases.**
- A brokerage licensed in Dubai only is asked for a Sharjah leg: it can accept Dubai and decline Sharjah. The Sharjah declaration then needs another broker, or self-clearance.
- An appointment ends while a declaration is approved and unfiled: the end is refused until the number is recorded or the approval is withdrawn (generalising `close-company-filing.test.ts`).

**Legal or authority basis.**
- CCL Arts. 108 and 110: brokers act for others' account.
- Art. 111: the delivery order endorsed to the broker or representative is deemed authorisation.
- Art. 113(7): the offices in which brokers may work.
- RAK and Fujairah require their own approved broker (pains.md).

**Size:** L. Mandate migration, commands, requests screen, per-declaration answers, and walks across two brokers.

**Dependencies:** DEC-001, DEC-020, ARC (consent per administration), FIL (release of documents). Phase: Core.

**Acceptance.**
- Rules that hold:
  - No declaration has a broker declarant without an appointment in force covering its administration and a licence there.
  - An ended appointment never leaves an approved, unfiled declaration without its declarant.
- Guard: `appointment-ended-filing.test.ts`, generalised.

---

## DEC-024 The broker desk across emirates, filtered and grouped by administration

**Purpose.**
- One desk for every emirate a brokerage works in. It leads with what needs the broker now, by declaration, and can be filtered to one administration or grouped by administration, client or step.
- The value: one dataset per shipment mapped to each emirate's format. A broker with codes in three emirates no longer re-keys the same data three times (brokers.md).

**Who.** Everyone at the brokerage. Workspace: broker (`/broker`).

**Today in the code.**
- `web/src/app/broker/page.tsx:29-186`: the summary counts (to fix, owed, ready to declare, collecting, approved, declared), "Needs you", "Arriving", "Documents due", client cards, search and paging, and "Invite a client".
- The model is `deskPage` (`desk-page.ts`). `brokerFiles` and `clientsOf` (`broker-words.ts`).

**Verdict:** generalise.

**Mechanism.**
- The model is `deskPage(me, now, { administration?: string; group: "administration" | "client" | "step" })`. It lists declarations, not files, where the brokerage is the declarant or is asked.
- **Its blocks:**

| Block | EN · AR | What it lists |
|---|---|---|
| Summary | — | Counts per step, each restricted to the filter |
| Needs you | يحتاجكم | To prepare, to approve (card holders in that administration only), to file, statuses awaited past the profile's usual time (none until data), corrections and cancellations open, refund claims open, questions open |
| Arriving | تصل قريباً | By ETA, from CAR |
| Documents due | مستندات مستحقة | Existing |
| Expiring | تنتهي قريباً | Licences, cards and client codes within 30 days (DEC-031) |
| Clients | العملاء | Existing |

- The steps are computed from the declaration's state and records, one function for the desk, the client page and the sheet (`check-facts`).
- **Filter options.** The administrations where the brokerage holds a licence, plus any where it has declarations without one (marked "No licence in force", لا ترخيص سارٍ).

**Screens and controls.**
- Header: "Desk" (المكتب) and "Invite a client" (ادعوا عميلاً, existing). "Open a file for a client" (افتحوا ملفاً لعميل) comes from DEC-029.
- **Administration filter:** "All emirates" (كل الإمارات) plus one chip per administration with a count.
- **Group by:** "Emirate" (الإمارة), "Client" (العميل), "Step" (المرحلة).
- **Summary line:**

| Count | EN · AR |
|---|---|
| to fix | للتصحيح |
| to prepare | للإعداد |
| to approve | للاعتماد |
| to file | للتقديم |
| filed, open | مقدَّمة لم تُغلق |
| corrections and cancellations | تعديلات وإلغاءات |

- **Rows:** client · file · leg · administration · type · step · what waits. Each opens the sheet.
- **Search:** "Search by client, file, declaration number or code" (ابحثوا باسم العميل أو رقم الملف أو رقم البيان أو الرمز).
- **States:**

| State | EN · AR |
|---|---|
| Empty | "No declarations yet" (لا بيانات بعد) |
| Filtered empty | "Nothing in {administration}" (لا شيء في {administration}) |
| Loading | Existing skeleton |

- On a phone, tabs: "Needs you", "Clients", "Arriving", "Due".

**Edge cases.**
- A file with two declarations at the same brokerage appears twice, once per declaration, grouped under the file when grouping by client.
- A card holder sees "to approve" only for their own administrations. A clerk sees all, without the approve action.

**Legal or authority basis.** Scope §6, broker desk: "one desk across all the emirates a broker works in".

**Size:** M.

**Dependencies:** DEC-001, DEC-020, DEC-021, DEC-031, CAR (arrivals), UXD. Phase: Core.

**Acceptance.**
- Rules that hold:
  - For every walk state, each declaration of the brokerage appears in exactly one desk step.
  - Every filter count equals the rows under it.
  - The desk's page model passes the page checks in both languages.
- Live suite `broker-desk-ae.cjs`: two administrations, filter and group.

---

## DEC-025 Clients, per emirate

**Purpose.** A client's page shows, per administration:
- whether the client's appointment covers it;
- the client's code there;
- its files and declarations;

plus the papers, usual suppliers and tariff codes built up over time.

**Who.** The brokerage's people. Workspace: broker (`/broker/clients?id=`).

**Today in the code.**
- `web/src/app/broker/clients/page.tsx`: appointment since, consent, "Handled by", files, messages, papers, suppliers, codes.
- The model is `clientPage` (`client-page.ts`). `assignClient` (`actions.ts:6578`).

**Verdict:** generalise.

**Mechanism.** `clientPage(me, id, now)` adds:
- `administrations`: `[{ administration, covered: boolean, consent: boolean, code?: Credential, declarations: count by step }]`.

**Screens and controls.**
- The "Appointment" card (التفويض) gains "Emirates" (الإمارات): chips, with uncovered ones in plain text and the hint "Ask the client to add {administration}" (اطلبوا من العميل إضافة {administration}).
- A new card "Importer codes" (الرموز الجمركية): rows per administration, with "Record a code for this client" (DEC-022).
- The "Files" card is filterable by emirate (the same chips as the desk).
- Empty codes: "No codes recorded" (لا رموز مسجّلة).

**Edge cases.** A client not yet on Sila (invited): its codes can be recorded by the broker and shown "given by you" (أدخلتموه).

**Legal or authority basis.** As DEC-022 and DEC-023.

**Size:** S.

**Dependencies:** DEC-022, DEC-023, DEC-024. Phase: Core.

**Acceptance.** Rule: the client page's per-administration counts equal the desk's under the same filter, for every walk state.

---

## DEC-026 Team: clerks and licensed brokers; who handles which client and declaration

**Purpose.** A brokerage's team has two working roles:
- **clerks**, who prepare sheets and record numbers and statuses;
- **licensed brokers**, who hold a card in an emirate and approve there;

plus admins. The admin assigns clients, and may assign a declaration to particular people.

**Who.** The brokerage's admin assigns; everyone works. Workspace: broker (`/broker/team`, `/broker/clients`).

**Today in the code.**
- `/broker/team` (`web/src/app/broker/team/page.tsx:15-55`): company card, `TeamCard`, close company, "Declarations by person".
- `ACCESS.broker` (`roles.ts:19-23`); `titleOf` and `accessOf` (`roles.ts:65-87`).
- `assignClient` with `Mandate.team` (`types.ts:1336`; `actions.ts:6578`; rule `canAssignClient`, `policy.ts:191-192`).

**Verdict:** generalise.

**Mechanism.**
- **Roles are derived, not stored:**
  - a clerk is any member without a valid card;
  - a licensed broker in X is a person with a valid card in X (DEC-021);
  - an admin is `Person.admin`.
- **New command** `assignDeclaration(file, decl, people[])`. Rule `canAssignDeclaration`: team admin at the declarant. It sets `Declaration.team`. An empty list means the client's team, else the whole team.
- **Notifications:** the people assigned. The desk sorts "assigned to you" first (existing `mine` sort).
- **The "Declarations by person" model** (`brokerTeamPage`) counts per administration: prepared, approved and filed in the last 90 days.

**Screens and controls.**
- `/broker/team`: sub-heading "Anyone on the team prepares; a licensed broker in the emirate approves" (يُعدّ أي عضو في الفريق، ويعتمد المخلّص المرخّص في الإمارة).
- Person rows show their role words from `titleOf`, now "Clerk" (موظف تخليص), "Licensed broker in Dubai, Sharjah" (مخلّص مرخّص في دبي والشارقة) and "Admin" (مسؤول), plus card chips (DEC-021).
- The "Declarations by person" card has an emirate filter.
- On the sheet (DEC-008), the header gains "Handled by" (يتولّاه): names, with "Assign" (أسندوا) for admins. The picker uses checkboxes of team members, with card holders in that administration marked.

**Edge cases.** An assigned person leaves: they are dropped from assignments, which fall back to the client's team.

**Legal or authority basis.** CCL Art. 112: the broker is responsible for its employees' acts.

**Size:** M.

**Dependencies:** DEC-021, DEC-024. Phase: Core.

**Acceptance.** Rule: for every person and every declaration, the actions offered match `preparesDeclaration` and `approvesDeclaration` (the act-plan check).

---

## DEC-027 A brokerage's office papers

**Purpose.** Keep the brokerage's papers on its account, checked by Sila:
- the trade licence;
- the clearing licences per emirate (DEC-020);
- the FTA registration as a customs clearance company (TINCO), where it has one;
- the signatory's authority;
- the representative cards (DEC-021).

**Who.** Brokerage admin; Sila staff verify (GOV). Workspace: broker (`/broker/papers`).

**Today in the code.**
- `/broker/papers` re-exports the trade papers page (`web/src/app/broker/papers/page.tsx`).
- Paper types: `PAPER_TYPES` (`catalog.ts:164`), with CR, IL, SIG, KCCI, CBL and others, all national.
- `addPaper` and `renewPaper` (`registry.ts:386-387`).

**Verdict:** configure. The papers by role are RUL's and GOV's data. This item sets the brokerage's set and groups the screen by emirate.

**Mechanism.**
- **The brokerage paper set** (RUL papers by role):

| Paper | EN · AR | Required | Per emirate |
|---|---|---|---|
| Trade licence | الرخصة التجارية | Required | The issuing authority (DED or free-zone authority) is stated on it |
| Clearing licence | ترخيص التخليص الجمركي | At least one | Per administration (DEC-020) |
| FTA registration as a customs clearance company (TINCO) | تسجيل شركات التخليص الجمركي لدى الهيئة الاتحادية للضرائب | Optional | — |
| Signatory's authority | تفويض المفوّض بالتوقيع | GOV's registration paper | — |

- The TINCO paper, where present, lets the sheet say the broker accounts for VAT for unregistered importers (DEC-005).
- The `KCCI` and `IL` papers are not asked in the UAE set.
- **Verification** as today: a paper in `checking` holds nothing but its own use; GOV owns the queue.

**Screens and controls.**
- `/broker/papers` lists the papers grouped as "Company" (الشركة) and "Per emirate" (لكل إمارة). Each row shows number, valid until and state.
- "Add" (أضيفوا) and "Renew" (جدّدوا) as today.
- Empty per-emirate group: "Add your clearing licence for each emirate you work in" (أضيفوا ترخيص التخليص لكل إمارة تعملون فيها).

**Edge cases.** A brokerage without a TINCO declaring for a non-VAT-registered importer: a flag on the sheet's VAT row ("Who accounts for the VAT is to settle with the importer", يُتفق مع المستورد على من يحتسب الضريبة). Decided outside Sila.

**Legal or authority basis.**
- The FTA's "Registration of Customs Clearance Companies" (TINCO): for VAT-registered businesses, to facilitate imports for non-registered persons, against a financial guarantee (tax.gov.ae, read 24 Dec 2026).
- Clearing licences: see DEC-020.

**Size:** S.

**Dependencies:** RUL (papers by role, library overlay), GOV (verification), DEC-020. Phase: Core.

**Acceptance.** Rule: a brokerage acts on declarations only once its required papers are verified (existing `BEFORE_VERIFIED`, `actions.ts`), and only in administrations with a valid licence.

---

## DEC-028 Questions from customs, by administration

**Purpose.** Questions an administration's officers ask on a file reach the declarant of that administration's declaration. The broker's questions page groups them by administration.

**Who.**
- Customs officers of the administration ask (GOV); the declarant answers.
- Agencies' questions arrive in the Agencies phase.
- Workspaces: broker, trade and customs.

**Today in the code.**
- `askQuestion` (`actions.ts:7532`; `registry.ts:355`), `askDocuments`, `replyQuestion` (`actions.ts:7178`), `answerQuestion` (`actions.ts:7153`).
- Rules: `canReplyQuestion` and `canAnswerQuestion` (`policy.ts:784-785`).
- `/broker/questions` (`web/src/app/broker/questions/page.tsx:20-75`); model `brokerQuestions` (`list-page.ts`).
- An open question flags the approval (`procedure.ts`, `question_open`).

**Verdict:** generalise.

**Mechanism.**
- A question carries `administration` (from the asker's organisation, GOV) and optionally `decl`.
- The reply rule adds: the replier's organisation is the declarant of a declaration in that administration on the file, or the importer.
- Open questions flag only the declarations of their administration.
- **Notifications:** the declarant of that administration's declaration; the importer.

**Screens and controls.**
- `/broker/questions`: the emirate filter chips (the desk's), and rows showing the administration. Otherwise existing: reply field, attach a document, "Answer" (أجيبوا) or "Reply" (ردّوا).
- Empty: "No questions from customs" (لا أسئلة من الجمارك).

**Edge cases.** A question from Dubai Customs on a file whose Dubai declaration is self-cleared: it goes to the importer.

**Legal or authority basis.** CCL Art. 48: customs may ask for supporting documents. Art. 51: only owners or their representatives access declarations.

**Size:** S.

**Dependencies:** GOV (customs desk per administration), DEC-001. Phase: Core. Agencies' questions: Agencies.

**Acceptance.** Rule: no question reaches a declarant of another administration (projection test over every walk).

---

## DEC-029 A broker opens a file for a client, and pays for it

**Purpose.** A broker may open the shipment file for its client and pays the file fee, as the scope says: whoever opens the file pays for it.

**Who.** A person at a brokerage, for an importer with an appointment in force (or the pending case below). Workspace: broker.

**Today in the code.**
- Refused: `client_opens` (`actions.ts:1110-1113`): "Your client opens its own shipments" (the owner, 3 November). The desk comment repeats it (`web/src/app/broker/page.tsx:62`).
- The path for a broker opening for a client was kept but is unreachable (`actions.ts:1125-1128`: `client_names_supplier`; `nameSupplier`).
- Billing: `payerOf` (`billing.ts:33`) charges the importer when it is a member, else the opener. `chargeFile` (`billing.ts:36`).

**Verdict:** generalise. Reverse `client_opens` for brokers, and charge the opener (GOV billing).

**Mechanism.**
- FIL's open-file command, `createShipment(d)` with `d.importer` set to the client.
- **Rule:** FIL-013's `canOpenFile`, broker branch; this item names it `opensForClient(st, a, importer)` inside it, and adds the conditions below:
  - the actor is a brokerage person;
  - the brokerage is verified;
  - an appointment with that importer is `active`, or `pending` (see the open question below);
  - the opening's first declaration's administration is covered.
- **The broker names the supplier and forwarder for the client.** The `client_names_supplier` check is removed for a broker acting under an appointment in force.
- **The client:**
  - is told: "{broker} opened a file for you: {goods}" ({broker} فتح ملفاً لكم: {goods});
  - sees the whole file;
  - may correct the details as importer (FIL's `correctDetails`).
- **Consent to customs** stays the importer's, or the broker's where the appointment gives it per administration (DEC-023).
- **The fee** (GOV billing) is charged to the opener (`payer = opener`), the brokerage's balance:
  - "short": the opening is refused with "Top up your balance to open a file" (اشحنوا رصيدكم لفتح ملف), linking to billing;
  - no refund when the file is cancelled (`billing.ts` rule).
- **Declarations:** the opening broker becomes the declarant of each declaration in administrations its appointment covers (DEC-023 default).
- **Audit and ledger:** "Opened by {broker} for {importer}" (فتحه {broker} لصالح {importer}); the charge as GOV records it.

**Screens and controls.**
- Desk header: "Open a file for a client" (افتحوا ملفاً لعميل). The new-file wizard (FIL) opens with a first step "Client" (العميل): a list of clients with active appointments, or "Invite a client" (existing).
- The wizard's last step shows "The file fee is charged to your company" (تُحتسب رسوم الملف على شركتكم), with the amount and balance (GOV).
- Disabled states: "No client has appointed you yet" (لم يفوّضكم أي عميل بعد); "Your balance doesn't cover the file fee" (رصيدكم لا يغطي رسوم الملف).

**Edge cases.**
- The client later names another broker for a leg: the fee stays with the opener; the file is still one file (scope §9).
- The client is not yet on Sila: see the open question.

**Legal or authority basis.**
- Scope §5: "Who opens a shipment file: the importer, its customs broker, or a forwarder"; "Whoever opens the file pays for it".
- Scope §9.
- CCL Art. 108: the broker acts for others' account.

**Size:** M.

**Dependencies:** FIL (open file), GOV (billing payer = opener), DEC-023. Phase: Core.

**Acceptance.**
- Rules that hold:
  - Every file's fee is charged exactly once, to its opener.
  - No broker opens a file for an importer without an appointment that the rule accepts.
- Live suite `broker-opens.cjs`.

---

## DEC-030 The broker's register of customs transactions (GCC CCL Art. 115)

**Purpose.** Produce, per period and per emirate, the summary register the law asks a broker to keep: its transactions for others, the duties paid, and the expenses. The columns come from what Sila recorded.

**Who.** The brokerage's admin exports it; customs inspects it on request, outside Sila. Workspace: broker.

**Today in the code.** None.

**Verdict:** new.

**Mechanism.**
- **Command** none: a read, `brokerRegister(org, { from, to, administration? })`.
- **Rule** `readsRegister`: a brokerage person with admin.
- **Columns:**
  - declaration number and day;
  - administration and post;
  - type;
  - client and its code;
  - Sila file;
  - customs value AED;
  - duties and taxes paid as recorded (DEC-016);
  - customs fees paid as recorded;
  - status at period end;
  - a blank "Broker's fee" column. The brokerage's billing of its clients stays outside Sila (the owner, 11 December: `types.ts:1334-1335`).
- **Output:** CSV and PDF. The PDF is sealed like other records (ARC). The export is audited.

**Screens and controls.**
- `/broker/team` › "Register of transactions" (سجل المعاملات الجمركية): fields "From" (من) and "To" (إلى), "Emirate" (الإمارة, all or one). Buttons "Download CSV" (نزّلوا CSV) and "Download PDF" (نزّلوا PDF).
- Empty period: "No declarations filed in this period" (لا بيانات مقدَّمة في هذه الفترة).

**Edge cases.** A payment recorded after the period: it is included in the period of the declaration's filing.

**Legal or authority basis.**
- CCL Art. 115: the broker keeps a register "wherein he records a summary of the customs transactions he has completed for the account of others… the amount of duties paid…, the fees paid to the broker and any other expenses"; the Director has access at any time.
- Art. 127: 5-year records (legal.md).

**Size:** S.

**Dependencies:** DEC-012, DEC-013, DEC-016. Phase: Core.

**Acceptance.** Rule: for every filed declaration of the brokerage in the period, the register has exactly one row whose amounts equal its recorded payments.

---

## DEC-031 Expiry watch on licences, cards and codes

**Purpose.** Warn before a clearing licence, a representative card or an importer code lapses, and hold the acts it governs once it has.

**Who.** The system runs the watch; the brokerage and importer admins act on it. Workspaces: broker and trade.

**Today in the code.**
- `licenceLapsed` (`policy.ts:286-289`) is checked at approval and filing only.
- The daily jobs `remindDue` and `sendDigests` (actions.ts RAW) are the pattern to follow.

**Verdict:** new, on the existing timers.

**Mechanism.**
- **System command** `watchCredentials()`, daily at 06:00 UAE time (ARC scheduler). For each credential with `validUntil`:
  - **30 days before:** notice to the holder organisation's admins, and to the person for a card.
  - **7 days before:** another notice.
  - **The day after:** `state: lapsed` with a history line on the account, and a notice.
- The reminder days are Sila data, not law. The command is idempotent per day.
- **What a lapse holds:**
  - the approvals and filings in that administration (DEC-007);
  - accepting appointments there (licence);
  - self-clearance there (importer code or representative).
- **A broker's view of client codes:** the desk's "Expiring" block lists the codes of clients with declarations in progress.

**Screens and controls.**
- Desk block "Expiring" (تنتهي قريباً): rows of credential, holder, administration and "lapses on {date}" (تنتهي في {date}), with "Renew" (جدّدوا) for own credentials, or "Remind the client" (ذكّروا العميل), which sends a message.
- Trade home "Needs you": own codes and representatives expiring.
- Empty: block hidden.

**Edge cases.**
- A credential renewed after its lapse: `valid` again from the renewal. Declarations held by it re-evaluate.
- A credential with no `validUntil`: never watched; flagged once "No expiry stated" (DEC-021).

**Legal or authority basis.**
- Sharjah's importer code is valid one year, and online services stop when it lapses (Gulftainer advisory; brokers.md).
- Ajman charges a late fee on a broker card (brokers.md).
- Dubai suspends a code after 6 months without a transaction (brokers.md).

**Size:** S.

**Dependencies:** DEC-020, DEC-021, DEC-022, ARC (scheduler). Phase: Core.

**Acceptance.** Rule: for every credential and every day in a simulated year, exactly the notices of its schedule are sent, once each, and the lapse holds exactly the acts named.

---

## Existing functions in this area

Nothing in today's platform is lost. Each command and screen is kept, changed or retired for the UAE deployment.

### Commands

| Command (registry) | UAE | How |
|---|---|---|
| `prepareDeclaration` | Change | Takes the declaration id; the declarant is a brokerage or an importer (DEC-009, DEC-018) |
| `approveDeclaration` (signed) | Change | Card valid in the administration; keeps dataset hash and card (DEC-009) |
| `recordFiled` | Change | Profile number pattern; uniqueness per administration; channel (DEC-012) |
| `recordAfterFiling` | Change | Becomes `recordDeclarationStatus`; examination and release are status kinds (DEC-013) |
| `recordRelease` | Change | Per declaration; FIL closes the leg (DEC-013, FIL) |
| `recordStep` | Change | FIL's: the UAE steps after filing go through `recordObligation` (FIL-006); `recordStep` stays for the agencies' decision and hold records (Agencies phase) |
| `recordPackagePdf` (system) | Change | Per declaration and profile (DEC-010) |
| `confirmCodes` | Change | By any declarant on the file, or the importer when self-declaring; once per file (DEC-004) |
| `askImporter`, `answerBrokerAsk`, `returnItem` | Keep | Asked by the declarant of a declaration that reads the document |
| `appointBroker`, `appointBrokerByEmail`, `inviteBroker` (signed) | Change | Administrations on the appointment (DEC-023) |
| `chooseBroker` | Change | Per declaration: `chooseDeclarationBroker` (DEC-023) |
| `nameBroker`, `arrangeClearance` | Keep | Per declaration where the importer left clearance to a forwarder, line or supplier (DEC-023) |
| `acceptAppointment`, `declineAppointment` | Change | Accept per administration where licensed (DEC-023) |
| `acceptShipment`, `declineShipment` | Change | Per declaration: `acceptDeclaration`, `declineDeclaration` (DEC-023) |
| `endMandate` | Keep | Plus the refusal while an approved declaration is unfiled (DEC-023) |
| `setMandateSharing` | Change | Consent per administration (DEC-023, ARC) |
| `assignClient` | Keep | Plus the new `assignDeclaration` (DEC-026) |
| `inviteClient` | Keep | — |
| `addMember` | Change | The licence field becomes an optional card (DEC-021) |
| `setAccess` | Change | Keeps `admin`; `licence` retired in favour of cards (DEC-021) |
| `removeMember`, `inviteAgain` | Keep | Last-card block per administration (DEC-021) |
| `setCustomsCode` | Change | Per administration, with `validUntil` and `trnLinked` (DEC-022) |
| `setAeo` | Keep | Shown on the sheet where a profile has the field (to confirm) |
| `recordExemption`, `recordDutyExempt` | Keep | Read by the sheet's claims (DEC-005); bodies from RUL |
| `replyQuestion`, `answerQuestion` | Keep | Grouped and scoped by administration (DEC-028) |
| `registerCompany` (broker) | Change | UAE paper set and at least one clearing licence (DEC-027, GOV) |
| `addPaper`, `renewPaper` | Keep | Clearing licence papers per administration (DEC-020) |
| `createShipment` | Change | A broker may open for a client; the opener pays (DEC-029, FIL, GOV) |
| `correctDetails` (its broker field) | Change | The broker per declaration (DEC-023) |
| `closeCompany` | Change | Blocks per administration on approved, unfiled declarations |

### Screens and other functions

| Screen or function | UAE | How |
|---|---|---|
| `/broker` desk | Change | Filter and group by administration; declarations as rows (DEC-024) |
| `/broker/files` | Change | Administration column; a file's declarations (DEC-024) |
| `/broker/file` | Keep | Plus the declarations card (DEC-001) |
| `/broker/declaration` | Change | Per declaration and profile (DEC-008) |
| `/broker/package` | Change | Per profile; counter cover (DEC-010) |
| `/broker/requests` | Change | Administrations on appointments; declarations asked (DEC-023) |
| `/broker/clients` | Change | Codes and coverage per emirate (DEC-025) |
| `/broker/questions` | Change | Emirate filter (DEC-028) |
| `/broker/team` | Change | Cards per emirate, licences, register (DEC-020, DEC-021, DEC-026, DEC-030) |
| `/broker/papers` | Change | UAE paper set, grouped by emirate (DEC-027) |
| `/broker/messages`, `/broker/library`, `/broker/bank-set` | Keep | The library uses RUL's UAE overlay |
| WCO data download (`components/sila/wco.tsx`, `wco.ts`) | Change | Reads the dataset (DEC-004) |
| Printout reader `/api/reader/declaration` | Change | A reader layout per profile (DEC-012) |
| `server/src/pdf/filing.ts` | Change | Per profile (DEC-010) |
| `declaration-form.ts` (`FORM_BOXES`, `NOT_ON_SHEET`, `ITEM_BOXES`) | Change | Today's form becomes one profile's data in the profile registry; the UAE profiles do not use it (DEC-002) |
| Declaration step text on MOFA attestation before the declaration (`declaration-page.ts:47-53`) | Retire for the UAE | Attestation follows the filing (FIL) |
| VAT and excise boxes "notLevied" (`declaration-form.ts:58`) | Retire for the UAE | VAT and excise are computed (DEC-005, RUL) |
| `afterFiling` flag (`env.ts:143`) | Change | On for the UAE deployment (DEC-013) |
| `/trade/declaration`, `/trade/package` | New | Self-clearance (DEC-019) |
| Admin › Declaration profiles; Admin › Upload files | New | DEC-002, DEC-011 |

## To confirm with authorities

Each item is designed as data and listed in its profile's `confirm` list.

**Dubai Customs (Mirsal 2, Dubai Trade)**
- The declaration type list and codes. Secondary sources give 12 types, including "Import to Local from ROW", "… from FZ/CW", "… from GCC", "Import for Re-Export", "Import to FZ/CW from ROW", "Transfer Between FZ", "Transit" and "Re-Export".
- The field guide and labels; the declaration number format; the status list.
- Pre-arrival filing rules; whether a DO is needed before the bill of entry (research says yes for sea).
- The amendment and cancellation procedure, conditions and fees, and fee refunds.
- Whether an importer may self-declare, and what its representative must hold (a representative card of an importer type is reported, weak).
- The inactivity suspension of a business code (6 months).
- Whether the remarks field takes the Sila reference.
- Mirsal 2 B2B eligibility for a platform acting for many declarants (later).

**Abu Dhabi Customs (ATLP / CustomsGX)**
- The text of Decision 14/2026 (authorised declarants and retention) and its self-clearance conditions.
- Declaration types and codes, fields, number format and statuses.
- Amendment and cancellation conditions (the June 2026 decisions); the refund services (excess duty, duty on re-exported goods): their conditions and periods.
- Whether ATLP takes declarations by file upload (later), and API access (later).

**Sharjah Customs (SPCFZA, SILS)**
- The upload file specification, per the ten asks in DEC-011.
- Whether importers may self-file online in SILS or only at the counter.
- Declaration types and codes; the number format; the status list.
- Amendment and cancellation procedure and fees.
- The broker licence rules and the representative card's validity.
- Arabic names of the system and services.
- The importer code fee (sources give AED 100, 125 or 150; the July 2026 Gulftainer advisory gives AED 125 / 25).

**Ras Al Khaimah Customs (Al Saqr)**
- The upload file specification (the ten asks).
- Types (the statistical import declaration, the export-to-FZ declaration, transit), their codes and fields.
- The number format; statuses; amendment and cancellation.
- Self-clearance.
- Whether a RAK code is needed for every RAK declaration of a Dubai-licensed importer (research says yes).

**Ajman Department of Ports and Customs (Enjaz)**
- Types and codes; fields; number format; statuses.
- The cancellation request service's conditions (service 3918) and the amendment service.
- Self-clearance; card rules.

**Umm Al Quwain Ports, Customs and Free Zone Corporation**
- The customs system's name.
- Everything in the profile: types, fields, numbers, statuses, channels, self-clearance, fees beyond the federal schedule.

**Fujairah Customs (AlFajr)**
- Types and codes; fields; numbers; statuses.
- The approved-broker rule and its register.
- Self-clearance; amendment and cancellation; fees.

**All administrations**
- The lead language of the filing package customs prefers.
- Whether the package's sealed PDF is accepted as an attachment under DL 46/2021 Art. 9.

**Federal Tax Authority**
- How the TINCO broker accounts for import VAT for a non-registered importer, and how the declaration states it.

## Open questions for the owner

1. **May a broker open a file for an importer that has not yet signed its appointment?** For example, a new client the broker invites while opening the file.
   - Recommended: yes. The file opens with the appointment pending and documents can be collected. Approval of any declaration waits for the signed appointment covering its administration (CCL Arts. 108, 110 and 111).
   - The alternative: the broker invites first and opens once the client signs.
2. **Should Sila staff check an importer's authorised representatives (cards or authorisation letters) for self-clearance, as they check broker cards?**
   - Recommended: yes, the same queue and the same rule (DEC-018, DEC-021).

## Outside the scope, noted

- Export declarations for UAE-made goods (Mirsal 2 "Export"): later.
- Temporary admission declarations: later.
- Land transit declarations through the UAE to Oman and Saudi Arabia (FASAH pre-transit, Bayan): next phase.
- Returned goods (re-import) declarations: not among the scope's flows.
- Paying duty, VAT and customs fees through Sila. The systems debit the declarant's accounts (brokers.md); Sila records payments only (DEC-016).
- Signing declarations with UAE PASS: later.
- AI reading of declaration printouts and documents: later. Today's reading is fixed rules only.
- In-person steps: counter queues, tokens, gate passes, inspection attendance (brokers.md, "What Sila cannot do itself"). Sila prints the package only.
- Dubai's cross-border e-commerce declarations, built automatically by Dubai Customs' platform: poor fit (air-land.md), not in the flows.
- A broker's billing of its clients: outside Sila (the owner, 11 December).
- Agencies' questions and permits on the broker's desk: the Agencies phase, after the commercial core.
