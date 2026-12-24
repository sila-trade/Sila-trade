# 02 · The shipment file and the trade regimes (FIL)

Part of the UAE blueprint. It works to the fixed scope, [`docs/uae/SCOPE.md`](../SCOPE.md) (agreed 24–25 December 2026), and to the research in [`docs/uae/research/`](../research/). Item IDs are `FIL-nnn`.

## Overview

This section maps the shipment file as the UAE needs it, and the four trade flows the scope puts in:

1. import for home use;
2. bonded transfer between emirates;
3. re-export of foreign goods leaving the UAE;
4. free-zone moves.

Today the file holds one import, with one post, one declaration and one importer as the pivot, and it ends when the licensed broker approves the declaration (ADR 0024). The UAE file is different. It holds:

- one shipment, with any number of **legs**;
- a **declaration** for each act in each customs administration;
- the **obligations** that follow filing, with deadlines in hours as well as days;
- a **ledger of deposits and guarantees** for each file and each administration;
- **links** to other files: a re-export to the file that brought its goods in, a split part to its parent.

The file runs until it is **closed**. Every step after filing is recorded with the authority's own reference, and the authority decides (scope §4).

The section covers:

- the entities and their fields;
- who may open a file, and the single fee the opener pays;
- the opening wizard, with every question and branch;
- each flow's lifecycle, step plan, document checklist and checks;
- the obligations engine and the securities ledger;
- closing, amending, cancelling, splitting and changing the end procedure;
- what today's file mechanics keep.

Land transit to Oman and Saudi Arabia has room in the model and is mapped at mechanism level (FIL-041). Export of UAE-made goods and temporary admission get architectural room only (FIL-042).

### Items

| ID | Title | Verdict | Size | Phase |
|---|---|---|---|---|
| FIL-001 | The file aggregate for the UAE | Generalise | L | Core |
| FIL-002 | Flow and procedure registry | New | M | Core |
| FIL-003 | Places on the file, each with its administration | Generalise | S | Core |
| FIL-004 | Legs: entity, planning and state machine | New | L | Core |
| FIL-005 | Declarations per file: one per act in each administration | Generalise | L | Core |
| FIL-006 | The obligations engine, from filing to closure | Generalise | L | Core |
| FIL-007 | Deadline arithmetic in hours and days, per administration | Generalise | M | Core |
| FIL-008 | Deposits and guarantees ledger | New | L | Core |
| FIL-009 | Guarantee kinds and standing cover | New | M | Core |
| FIL-010 | Linked files | New | M | Core |
| FIL-011 | Quantity balance across linked and split files | New | M | Core |
| FIL-012 | Parties and roles per flow | Generalise | M | Core |
| FIL-013 | Who may open a file: importer, broker, forwarder | Generalise | M | Core |
| FIL-014 | One fee per file, paid by the opener | Configure | S | Core |
| FIL-015 | The opening wizard: structure, steps and defaults | Generalise | L | Core |
| FIL-016 | Wizard branch: import and bonded transfer | Generalise | M | Core |
| FIL-017 | Wizard branch: re-export | New | M | Core |
| FIL-018 | Wizard branch: free-zone moves | New | M | Core |
| FIL-019 | Clearance set-up per administration at opening | New | M | Core |
| FIL-020 | Flow 1: import for home use | Generalise | M | Core |
| FIL-021 | Flow 2: bonded transfer between emirates | New | L | Core |
| FIL-022 | Flow 3: re-export of foreign goods | New | L | Core |
| FIL-023 | Flow 4: free-zone moves | New | L | Core |
| FIL-024 | Checks on legs, declarations and links | Generalise | M | Core |
| FIL-025 | The UAE obligation catalogue | New | M | Core |
| FIL-026 | MOFA invoice attestation | New | M | Core |
| FIL-027 | Supporting documents after filing | New | S | Core |
| FIL-028 | Proof of exit, proof of arrival and transit time limits | New | M | Core |
| FIL-029 | Reminders, due-soon, overdue and escalation | Generalise | M | Core |
| FIL-030 | Refund claim pack and refund record | New | M | Core |
| FIL-031 | File and leg status, derived | Generalise | M | Core |
| FIL-032 | Closing a file | Generalise | M | Core |
| FIL-033 | Amending the file, a leg or a declaration | Generalise | M | Core |
| FIL-034 | Cancelling a file, a leg or a declaration | Generalise | S | Core |
| FIL-035 | Splitting a file | New | L | Core |
| FIL-036 | Changing the end procedure before the final filing | New | M | Core |
| FIL-037 | Existing file mechanics, kept and adapted | Reuse | M | Core |
| FIL-038 | Customs sharing per administration | Generalise | M | Core |
| FIL-039 | History, audit, ledger and notices for the new entities | Reuse | S | Core |
| FIL-040 | Lists across files: deadlines and deposits | New | M | Core |
| FIL-041 | Land transit to Oman and Saudi Arabia: room and mechanism map | New | M (map; L to build) | Later (next phase) |
| FIL-042 | Export of UAE-made goods and temporary admission: room only | New | S | Later |
| FIL-043 | Walks, guards and live suites for the flows | Generalise | L | Core |

### How to read this section

- **Types** are written as TypeScript, the language of the rules core (`web/src/lib/sila`).
- **A command** is a key in `server/src/core/registry.ts`, with Zod arguments.
- **A policy rule** is a `can…` function in `web/src/lib/sila/policy.ts`. Every new command has its rule there, and the screens offer the action by the same rule.
- **A sentence** is a catalogue message in `msg-catalogue.ts`, named here by its key prefix.
- **A record** of another body's act has one shape:

  ```ts
  type Rec = { ref?: string; on: string; at: string; by: string; org: string; doc?: string; note?: string };
  ```

  - `ref`: the authority's own reference;
  - `on`: the day or moment the authority acted;
  - `at`, `by`, `org`: when it was recorded, by whom and for which company.
- **Times** are ISO moments in the UAE time zone (ARC sets the deployment's `HOME`).
- **Money** is AED in fils, a hundredth of the dirham. Today's billing counts thousandths, for a currency with three decimals (`billing.ts:9`). The UAE deployment counts in hundredths (ARC, GOV).
- **Arabic terms** are those UAE practice uses. Where the research or an official page confirmed a term, it is given plainly. Where one is not yet confirmed, it is marked "AR to confirm". The UAE glossary (UXD) settles it, and the term is data, so a later change moves no code.

### What this section assumes from the others

- **ARC:**
  - an administrations registry: Dubai, Abu Dhabi, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah and Fujairah, plus the federal layer;
  - one customs organisation per administration;
  - visibility scoped per administration, in place of `shared and not cancelled` (`server/src/core/projection.ts:187`);
  - the deployment profile (`HOME` = AE, Asia/Dubai, AED with two decimals);
  - the time arithmetic (ARC-017: `Duration`, `Period`, `dueFrom`) and a scheduler that can fire at a given minute, across workers (ARC-018);
  - retention counted from the file's closing (ARC-045);
  - the connector framework;
  - the Arabic overlay for UAE terms;
  - the ADR register.
- **RUL:**
  - places: posts (ports, airports, land crossings, inland depots: RUL-047) and free zones (RUL-048), each with its administration; customs warehouses and the mainland of each emirate are FIL's own places (FIL-003);
  - the regimes' document requirements;
  - the values of every obligation rule;
  - deposit rates and forms per administration and procedure;
  - calendars per administration (weekend, holidays);
  - fees (Cabinet Resolution 45/2009, MOFA);
  - routing notices (for example, Ajman-bound cargo at Khor Fakkan clearing in Sharjah);
  - bans (for example, the suspension of trade with Iran);
  - new library documents;
  - the periods (RUL-051), calendars (RUL-050) and emergency measures (RUL-052) the deadlines count on.
- **DEC:**
  - the declaration itself (DEC-001: its fields, states and commands) and each administration's declaration types (DEC-003);
  - the declaration sheet and filing package per administration's system;
  - preparing and approving a declaration;
  - upload files for SILS and Al Saqr;
  - importer codes and broker cards per emirate (and per person where the emirate issues cards per person);
  - the broker desk across emirates;
  - self-clearance.
- **CAR:**
  - the carriers and hauliers on legs;
  - the MPCI filing (24 h / 6 h before loading), Gulftainer UCI and Dubai ACI;
  - the delivery order record;
  - bill of lading amendments for a change in the place of delivery;
  - seals applied by a terminal.
- **GOV:**
  - the customs desk of each administration, which reads only what is addressed to it;
  - billing and AED payments;
  - a bank's acts on a customs bank guarantee;
  - notices and e-mail;
  - the agency desks (Agencies phase).
- **UXD:** the full screen map, navigation and the glossary.

---

## FIL-001 · The file aggregate for the UAE

**Purpose.** One record per shipment that holds every leg, declaration, obligation, deposit and link, from opening to closure.

**Who.**
- Every party on the file, in the trade and broker workspaces.
- Each customs administration reads only its own parts, in the customs workspace (GOV).

**Today in the code.**
- `Shipment` (`web/src/lib/sila/types.ts:934–1285`) is one import:
  - one arrival `post` (`types.ts:955`);
  - one `declaration` (`types.ts:1078`);
  - after-filing records in `after` (`types.ts:1082`);
  - the `importer` as the pivot (`types.ts:960`);
  - `transit` meaning goods that entered the GCC elsewhere and came on under seal (`types.ts:1018`);
  - `origin.freeZone` meaning a free zone abroad (`types.ts:948`).
- Table `shipments` (`server/src/db/schema.ts:43–76`) has `post` not null, plus `decl_state` and `stage`.
- **Verdict: generalise.** The aggregate, the command pipeline and the persistence stay. The shape gains legs, several declarations, obligations, securities and links.

**Mechanism.**

Fields added to `Shipment`:

| Field | Type | Meaning |
|---|---|---|
| `flow` | `Flow` (FIL-002) | What the opener opened: `import`, `bonded`, `reexport`, `zone` (and, disabled, `land_transit`, `export`, `temporary`). Fixed at opening |
| `end` | `End` (FIL-002) | The final customs treatment: `home_use`, `zone_entry`, `warehouse_entry`, `exit`. Changed only through FIL-036 |
| `opener` | `{ org; as: "importer" \| "broker" \| "forwarder"; person; at }` | Who opened the file. Fixed |
| `payer` | `string` (org) | Who paid the file fee: always the opener (FIL-014) |
| `confirmed` | `{ by; at } \| { declined: { by; at; reason } }` | The importer's confirmation of a file another company opened for it (FIL-013) |
| `legs` | `Leg[]` (FIL-004) | The legs, in order |
| `declarations` | `Declaration[]` (DEC-001; FIL-005 says which are due) | Replaces `declaration`. An older single declaration reads as `declarations[0]` |
| `obligations` | `Obligation[]` (FIL-006) | Derived by rules, kept with their records |
| `securities` | `Security[]` (FIL-008) | Deposits and guarantees |
| `links` | `FileLink[]` (FIL-010) | Links to other files, or to an entry made outside Sila |
| `buyer` | `PartyRef` | Re-export: the buyer abroad (FIL-012) |
| `counterparty` | `PartyRef` | Free-zone move: the other company in the UAE (FIL-012) |
| `units` | `{ load: "fcl" \| "lcl" \| "bulk" \| "loose"; containers?: string[] }` | Needed by route rules such as RAK Circular 3/2026, bonded transfer for full containers only |
| `closed` | `Rec & { reason?: Bi; open?: string[] }` | The file's closure (FIL-032) |

Fields whose meaning changes:

- **`post`** becomes derived: the place of the file's first declaration. It is kept as an indexed column so the existing desk filters by post still work. For a free-zone move it is the zone's customs centre.
- **`transit`** is not used in the UAE deployment. The legs say how goods moved between offices.
- **`origin.freeZone`** keeps only its meaning of a free zone abroad. A UAE free zone is a place (FIL-003).
- **`customs`** becomes `customsBy`, a record per administration (GOV-002; FIL-038).

New indexed columns, in migration `0046_file_regimes.sql`:

| Column | Type | Used by |
|---|---|---|
| `flow` | text not null | Lists, filters, walks |
| `authorities`, `customs_orgs`, `posts` | text[] not null, GIN | ARC-006's scoping columns: the administrations of the legs and declarations, those the file reached (GOV-002), and the legs' posts |
| `opener` | text not null | Billing, "files I opened" |
| `closed_at` | timestamptz (null while open) | Lists, the reminder query, retention counted from it (ARC-045) |
| `next_due` | timestamptz | The earliest open obligation due, or the earliest security expiry. Read by the timer's query (FIL-029) |
| `open_securities` | integer not null default 0 | The deposits list (FIL-040) |
| `linked` | text[] GIN | Linked file ids, for balance (FIL-011) and for showing links on both files |

The UAE deployment starts empty, so no existing data migrates. A normaliser maps a file of the older shape, as the tests build it, to one leg and one declaration.

Invariants, held after every command by a guard over every walk:

1. Every declaration has an administration. Every declaration but the final one of a carriage-only import has a leg.
2. Every leg's `from` and `to` are places with an administration.
3. `authorities` equals the set of the legs' and declarations' administrations.
4. `flow` never changes after opening. `end` changes only through `changeEnd`.
5. Every obligation and security points at a declaration, leg, document or security that exists on the file.
6. Every record of an authority's act carries that authority's administration and the recorder's company.

**Screens and controls.**
- The file header shows:
  - the file number;
  - the flow's name (catalogue `file.flow.<flow>`);
  - the route in one line, first place → … → last place, each named as the place list names it;
  - the status, once (FIL-031).
- No control of its own.

**Edge cases.** A file read from older test data has `post` and `declaration` but no legs. The normaliser gives it one carriage leg to the post and one home-use declaration, so every reader works on the new shape alone.

**Legal basis.**
- UAE Constitution Art. 11: the UAE is one customs union. Duty is paid at the first point of entry, or the goods move under transit with a guarantee and seals (legal.md, "Movement between emirates").
- Scope §3 and §6.

**Size.** L, including the migration, the normaliser, the guards and re-basing the slice and projection.

**Dependencies.** ARC (administrations, scope per administration), RUL (places). **Phase:** Core.

**Acceptance.**
- In every walk, after every command, the six invariants hold.
- The projection never returns a leg, declaration, security or obligation of administration X to a customs seat of administration Y. This is a guard over every walk at every step.

---

## FIL-002 · Flow and procedure registry

**Purpose.** Hold, as data, what each flow is, the end treatments it allows, the procedure on each leg and declaration, and what each switches on.

**Who.** Read by the wizard, the step plans, the walks and the screens. Edited only by a release.

**Today in the code.**
- There is no notion of a regime: the code is imports only (code-workflows.md, "Configurations supported").
- The declaration sheet's box 3 is fixed to import for home use (code-core.md).
- **Verdict: new.**

**Mechanism.**

```ts
type Flow = "import" | "bonded" | "reexport" | "zone" | "land_transit" | "export" | "temporary";
type End = "home_use" | "zone_entry" | "warehouse_entry" | "exit";
type Procedure =
  | "home_use"        // import for home use (local consumption)
  | "transit"         // transit between customs offices or emirates, duty suspended under a security
  | "zone_in"         // entry into a free zone
  | "zone_out"        // exit from a free zone (to transit, to re-export)
  | "zone_to_zone"    // transfer between free zones of one administration
  | "warehouse_in" | "warehouse_out"
  | "reexport"        // re-export of foreign goods
  | "statistical"     // goods to another GCC State under the customs union's statistical declaration
  | "export" | "temporary_admission" | "land_transit_out"; // room only (FIL-041, FIL-042)
type FlowDef = {
  id: Flow; enabled: boolean; phase: "core" | "next" | "later";
  ends: End[];
  // the wizard's steps for the flow (FIL-015)
  steps: WizardStep[];
  sellerAbroad: boolean;       // the deal step and the bank set apply
  legs: LegPattern[];          // the route patterns it offers (FIL-016..018)
  obligations: string[];       // obligation rule ids it may raise (FIL-025)
  name: MsgKey;                // file.flow.<id>
};
```

Each administration's own declaration types are DEC-003's (`DeclType` per declaration profile, with the system's own names and codes, chosen by `typeFor(leg, profile)` from the leg's `procedure` and its ends). The names known from practice, and the codes and Arabic names still to confirm with each administration, are listed there; FIL keeps no second list.

Flows, the ends they allow, and their legs and declarations:

| Flow | Ends allowed | Legs | Declarations |
|---|---|---|---|
| `import` | `home_use` | A carriage leg to the first point of entry | Home use, at the administration where the goods land |
| `bonded` | `home_use`, `zone_entry`, `warehouse_entry` | A carriage leg, then one or more bonded legs | A transit declaration for each crossing a trader declares, then the final declaration at the destination |
| `reexport` | `exit` | Zero or more transit legs, then an exit leg | A re-export, zone-out or transit declaration at the source administration. The exit office's endorsement is recorded as proof of exit |
| `zone` | `home_use` (zone → mainland), `zone_entry` (mainland → zone, zone → zone) | One move leg; across emirates, a transit leg as well | Zone out and home use; zone in; zone to zone; transit |

A zone → re-export move opens as a `reexport` file whose source is the zone (FIL-017).

What each flow switches on:

| Flow | Deal step and bank set | MPCI and advance filings (CAR) | MOFA attestation | Securities | Link to an entry file |
|---|---|---|---|---|---|
| `import` | Yes, where the seller is abroad | Yes, by sea | Yes, at AED 10,000 or more (FIL-026) | Only where the route needs one | No |
| `bonded` | Yes, where the seller is abroad | Yes, by sea | Yes, on the final home-use declaration | On each transit leg, as the administration's rule says | No |
| `reexport` | No (the seller's bank is set aside) | No | No (to confirm with MOFA) | Re-export deposit or guarantee, unless waived by notice | Required: a Sila file or an entry made outside Sila |
| `zone` | No | No | To confirm with MOFA for zone → mainland | Deposit across emirates; between zones of one emirate, as its rule says | Optional (zone stock that came in on a Sila file) |

**Screens and controls.** None of its own. The wizard's first step lists the enabled flows (FIL-015). Disabled flows are not shown.

**Edge cases.**
- A flow switched off by configuration opens no file: `createShipment` refuses with `flow_off`.
- A procedure with no declaration type in an administration's profile (DEC-003) shows the procedure's generic name, and a warning on the sheet (DEC): "This administration's name for the declaration type is not in Sila yet".

**Legal basis.**
- Scope §3.
- GCC Common Customs Law, ratified by Federal Decree 15/2022 (legal.md), with chapters on transit, warehouses, free zones, temporary admission and re-export. Their article numbers are to confirm against the UAE text: the code cites Arts. 69–73 for transit (`types.ts:1015`), while a Dubai Customs booklet gives Arts. 67–73.
- Free-zone goods leaving for the local market pay duty as foreign goods: Arts. 85 and 88, quoted in the RAK free-zone manual (free-zones.md §1).

**Size.** M. **Dependencies.** DEC-003 (declaration types), DEC (sheet). **Phase:** Core.

**Acceptance.**
- Every enabled flow × end pair in this table is walked (FIL-043).
- No code outside the registry branches on a flow's id. This is a lint guard: flows are read through `flowDef()`.

---

## FIL-003 · Places on the file, each with its administration

**Purpose.** Every place a file names (port, airport, land crossing, inland depot, free zone, customs warehouse, the mainland of an emirate) carries the administration that clears goods there.

**Who.** The wizard, legs, declarations, checks and every desk filter.

**Today in the code.**
- `POSTS` (`web/src/lib/sila/catalog.ts:318–330`) is a fixed record of seven posts, each with one customs name and no administration. The UAE needs every place with its administration.
- `postTakes` (`catalog.ts:335`) decides which border takes trucks from which neighbour.
- `postNamed` (`catalog.ts:344`) reads a transport document's place.
- **Verdict: generalise.** The data comes from RUL; this item is how the file uses it.

**Mechanism.**

```ts
type PlaceKind = "sea" | "air" | "land" | "inland" | "zone"   // a post's kind, as RUL-047 and ARC-005 hold it
  | "warehouse" | "mainland";                                     // FIL's places that are not posts
type Place = { id: string; name: Bi; kind: PlaceKind; admin: string; locode?: string; modes: Mode[];
  zone?: string;        // the free zone it is in (a zone's own customs centre)
  operator?: string;    // the terminal operator, where RUL has it (CAR)
  faces?: string };     // a land crossing: the neighbour it faces (FIL-041)
```

- The mainland of each emirate is a place, `mainland:<admin>` ("Mainland (local market)" / "السوق المحلي"). A zone → mainland move has a destination.
- Inland depots (Sajaa, SICD, Al Hayl, Al Dhaid: ports.md) are posts of kind `inland` (RUL-047), with their administration.
- A place that is a post has the post's id (RUL-047, ARC-005); a free zone is RUL-048's zone; customs warehouses and `mainland:<admin>` are FIL's own places, each with its administration.
- `postTakes` and `postNamed` become `placeTakes` and `placeNamed`, reading the RUL list.
- A leg's administration is its `to` place's administration for an arrival, and its `from` place's for a departure. The declaration of a leg is filed with the administration the procedure names (FIL-004).

**Screens and controls.** Place picker (component `place-picker.tsx`, kept):
- filtered by kind and by the leg's mode;
- grouped by emirate;
- a search over the names in both languages and the UN/LOCODE.
- Empty state: "No place of that kind in Sila for this mode" (catalogue `place.none`).

**Edge cases.**
- A place a transport document names that is not in the list: the check warns. It never fails on a place Sila does not know (FIL-024).
- UN/LOCODE lacks regions for Ajman, Umm Al Quwain and Jebel Ali port (code-screens.md). The list is RUL's own data, so nothing depends on UN/LOCODE having them.

**Legal basis.** Scope §6: posts, airports, land crossings and free zones by emirate, in the rules pack.

**Size.** S, on top of RUL's places data. **Dependencies.** RUL (places), ARC (administrations). **Phase:** Core.

**Acceptance.**
- Every place on every walked file has an administration in the registry.
- No code reads `POSTS` in the UAE deployment. This is a lint guard.

---

## FIL-004 · Legs: entity, planning and state machine

**Purpose.** A file moves through one or more legs: carriage to the first point of entry, a bonded transfer between offices or emirates, a free-zone move, an exit. Each leg has its own declaration, seals, security, times and record.

**Who.**
- Planned by whoever amends the file (FIL-033): the importer, the declarant, and the opener for carriage legs.
- Moves recorded by the leg's declarant, carrier or haulier, and the importer.
- The destination administration's officer may record the arrival on its desk (GOV, optional).

**Today in the code.**
- There are no legs.
- `setCarriage` (`actions.ts:3821`; rule `canSetCarriage`, `policy.ts:489`) changes the mode and the single post before the transport document is in.
- Carriage documents of inbound GCC transit (ENTRYDECL, TIR in `library.ts:315–318`) are documents, not legs.
- The shipping guarantee's lifecycle (`types.ts:1218`, `bills.ts:129`) is the nearest model of a step-by-step record under references.
- **Verdict: new.**

**Mechanism.**

```ts
type LegKind = "carriage" | "bonded" | "zone_move" | "exit";
type LegState = "planned" | "authorised" | "declared" | "departed" | "arrived" | "acquitted" | "diverted" | "cancelled";
type Leg = {
  id: string; seq: number; kind: LegKind; mode: Mode;
  from: string; to: string;               // place ids (FIL-003)
  procedure?: Procedure;                  // none on a carriage leg to the first point of entry
  cover: "declaration" | "carrier" | "none";
  // "declaration": a trader files a declaration for it (decl); "carrier": the line or terminal moves it under its
  // manifest with no trader declaration at the discharge port (RAK Circular 3/2026: no paperwork or deposit at the
  // discharge port; AD Ports: Fujairah → Khalifa starts automatically); "none": carriage from abroad
  decl?: string;                          // the declaration covering it (FIL-005)
  security?: string;                      // the security lodged for it (FIL-008)
  carrier?: string; haulier?: string;     // companies on the file (CAR)
  sealedBy?: "customs" | "terminal" | "none";
  escort?: boolean;                       // a customs escort, where the administration requires one for the goods
  units: { container?: string; plate?: string; seals: string[] }[];
  limit?: { due: string; rule: string };  // when it must arrive, from its obligation (FIL-028)
  authorised?: Rec; departed?: Rec & { office?: string }; arrived?: Rec & { office: string; sealsIntact: boolean; sealsFound?: string[] };
  acquitted?: Rec;                        // the destination office's endorsement: the proof of arrival
  diverted?: { to: string; at: string; by: string; reason: Bi; leg: string };
  cancelled?: { at: string; by: string; reason: Bi };
};
```

State machine:

| From | To | Command | Who (policy rule) | Requires | Records |
|---|---|---|---|---|---|
| — | `planned` | `createShipment`, `addLeg` | `canPlanLeg` | File not closed. No leg after it has departed | Leg; history line |
| `planned` | `authorised` | `recordLegAuthorised(file, leg, { ref, on })` | `canRecordLegMove` | `cover = "carrier"` | The carrier's or terminal's reference |
| `planned` | `declared` | (automatic, on `recordFiled` of its declaration) | — | `cover = "declaration"` | — |
| `declared`, `authorised` | `departed` | `recordLegDeparted(file, leg, { at, office?, ref? })` | `canRecordLegMove` | Seals recorded where `sealedBy` ≠ `none`. Security lodged or waived where the rule needs one | Moment, office, reference. Starts the transit limit |
| `departed` | `arrived` | `recordLegArrived(file, leg, { at, office, sealsIntact, sealsFound?, ref? })` | `canRecordLegMove` | — | Moment, office, seals state |
| `arrived` | `acquitted` | `recordLegAcquitted(file, leg, { ref, on, doc? })` | `canRecordAcquittal` | — | The endorsement's reference and its document (exit/entry certificate) |
| `planned`, `declared`, `authorised`, `departed` | `diverted` | `divertLeg(file, leg, { to, reason })` | `canDivertLeg` | Not arrived | A new leg from the same `from` (or from the place where it is now) to `to`. Its declaration and the bill of lading amendment follow (FIL-033) |
| `planned` | `cancelled` | `cancelLeg(file, leg, reason)` | `canPlanLeg` | Not declared, or its declaration cancelled by customs (FIL-034) | Reason |

Derived flags:
- `overdue`: now is past `limit.due` and the leg has not arrived.
- `sealMismatch`: `arrived.sealsIntact` is false, or `sealsFound` differs from `units[].seals`.

Other commands:
- `recordSeals(file, leg, units, sealedBy)` (rule `canRecordSeals`): before departure, and again at arrival through `recordLegArrived`.
- `changeLeg(file, leg, patch)` (rule `canPlanLeg`): any field while `planned`. Carrier, haulier and units only after `declared`.

Policy rules (new, in `policy.ts`):

| Rule | Holds when |
|---|---|
| `canPlanLeg` | `amends(st, s, a)` (FIL-033), or the declarant of the leg's administration, or the opener for a `carriage` leg. The leg has not departed and its declaration is not filed; the file is not closed or cancelled |
| `canRecordSeals` | The leg's declarant, its carrier or haulier, or the importer. The leg has not departed |
| `canRecordLegMove` | The leg's declarant, its carrier or haulier, or the importer. A customs seat of the leg's administration may record on its desk (GOV) |
| `canRecordAcquittal` | The leg's declarant or the importer. A customs seat of the destination administration may record on its desk (GOV) |
| `canDivertLeg` | The importer, or the file's declarant with an active appointment. Not arrived |

Timers: the transit limit, and leave-within limits such as RAK's 72 hours (FIL-028), counted by FIL-007.

Notices:
- departure and arrival go to the importer, the declarant and the opener;
- overdue goes to the same, with the leg's carrier;
- a seal mismatch goes to the importer and the declarant.

Customs desks get no per-file e-mail (`workflow/messages.ts`); their desk lists the leg (GOV).

Ledger and audit: each transition writes a history line (`history.leg.<transition>`). Seals and arrivals carry audience `gov` with its `admin` (GOV-003) (FIL-039), and the carrier side sees departure and arrival only.

**Screens and controls.** The **route card** on the file's Overview ("Route" / "المسار", anchor `#route`; UXD-025, UXD-026 place it):
- One card per leg, in order. The card's title is "From → To" with the mode's line icon.
- A badge only for a real status: In transit, Arrived, Proof of arrival recorded, Overdue.
- Rows, each finished one collapsed to who, when and reference:
  - declaration (FIL-005);
  - seals (count; the list opens on demand);
  - security (FIL-008);
  - departed;
  - arrived;
  - acquitted.

| Control | EN | AR | Shown when | Disabled (reason) |
|---|---|---|---|---|
| Button | Add a leg | إضافة مرحلة | `canPlanLeg` for a new leg | — |
| Button | Record seals | تسجيل الأختام | `canRecordSeals` | — |
| Button | Record departure | تسجيل المغادرة | `canRecordLegMove`, state `declared` or `authorised` | "Record the seals first" where `sealedBy` ≠ `none` and none recorded. "The deposit isn't recorded" where the rule needs one |
| Button | Record arrival | تسجيل الوصول | `departed` | — |
| Button | Record proof of arrival | تسجيل إثبات الوصول | `arrived` | — |
| Button | Change destination | تغيير جهة الوصول | `canDivertLeg` | — |
| Button | Cancel this leg | إلغاء المرحلة | `planned` | "Customs has its declaration: record its cancellation first" |

The arrival form:

| Field | Label (EN / AR) | Type | Required |
|---|---|---|---|
| Arrived at | Arrived on / تاريخ ووقت الوصول | Date and time (UAE time) | Yes |
| Office | Customs office / المركز الجمركي | Place picker, filtered to the leg's destination administration | Yes |
| Seals | Seals intact / الأختام سليمة | Yes / No | Yes, where seals were recorded |
| Seals found | Seal numbers found / أرقام الأختام الموجودة | List of codes | When "No" |
| Reference | Reference / المرجع | Code, 40 characters | No |
| Note | Note / ملاحظة | Text, 500 characters | No |

The seal form has one row per container or truck. Columns: container number or plate, seal numbers, sealed by (customs, terminal).

States:
- empty: "No legs yet" (an import before its route is set);
- pending: a leg in transit shows its due moment;
- error: a refused command shows its catalogue reason inline;
- done: the card collapses to one line, "Arrived at Jebel Ali on 4 Jan, proof of arrival recorded (ref …)".

**Edge cases.**
- **Seals differ at arrival.** The seals check fails (FIL-024). The importer and declarant are told, and the leg cannot be acquitted in Sila until the endorsement is recorded with its reference. Customs decides in its own system.
- **Goods arrive at another office.** Diverting first is the normal path. A recorded arrival at another office of the same administration is accepted with a warning. Another administration needs a diversion.
- **Departure before the declaration.** Refused, as a procedure blocker (`procedure.ts`), unless `cover = "carrier"`.
- **Overdue.** The leg shows Overdue, and the transit-limit obligation goes past due (FIL-028). What follows (a fine, the deposit forfeited) is recorded from the authority (FIL-006, FIL-008).

**Legal basis.**
- Movement between emirates: duty at the first point of entry, or transit under a guarantee and seals. Skipping the first port of entry is smuggling under GCC Common Customs Law Art. 143 (legal.md).
- Sharjah Customs' transit page: containers sealed before leaving customs; some goods escorted by an inspector; a 5% cash or cheque deposit (sharjahcustoms.gov.ae/en/transit, read 24 Dec 2026).
- ICP national truck tracking, mandatory for transit, hazardous and high-duty cargo: Cabinet Resolution 95/2021 (air-land.md).
- RAK Circular 3/2026: full containers in bond from Khor Fakkan or Fujairah, with no paperwork or deposit at the discharge port (ports.md §3).
- AD Ports FAQ: from Fujairah Terminals, bonded movement to Khalifa Port starts automatically; from Khor Fakkan it is requested through the line; Fujairah Terminals seals, Khor Fakkan does not (ports.md §6).

**Size.** L: entity, seven commands and their rules, page model, catalogue messages, walks over every transition and turn.

**Dependencies.** FIL-001, FIL-003, FIL-005, FIL-007, FIL-008. CAR (carriers, hauliers, terminal seals). ARC (scheduler). **Phase:** Core.

**Acceptance.**
- In every walk, no leg reaches `departed` unless its declaration is filed, or `cover = "carrier"` and it was authorised.
- Every bonded leg ends `acquitted`, `cancelled` or `diverted`, or the file closes with its lapse recorded.
- Seals recorded at departure equal the seals at arrival, or a failed seals check exists on the file.
- Walks: every leg pattern of FIL-016 to FIL-018. Turns: seal mismatch, overdue, diversion, cancellation.
- Live suite: `e2e-live/route.cjs`, recording each step of a two-leg bonded transfer in both languages.

---

## FIL-005 · Declarations per file: one per act in each administration

**Purpose.** A file holds every declaration its legs and its end need, each in its own administration, each with its own number, state and record.

**Who.**
- Prepared and approved by the declarant: a licensed broker, or the importer itself under self-clearance (DEC).
- Recorded by the declarant and the importer.
- Read by the declaration's administration (GOV).

**Today in the code.**
- `Declaration` (`types.ts:744–777`) is one declaration with a one-way state `DeclState` (`types.ts:743`): not_ready → draft → approved → filed → audited → released.
- `recordFiled` (`actions.ts:6930`; registry `registry.ts:345`) records the customs system's number.
- `recordRelease` (`actions.ts:6964`; rule `releaseDue`/`canRecordRelease`, `policy.ts:311–314`) records the release by the importer.
- `recordAfterFiling` (`actions.ts:6989`; rule `canRecordAfterFiling`, `policy.ts:315`) records the examination and the release by an officer or the broker. It is off unless `afterFiling` is set (`env.ts:143`).
- **Verdict: generalise.** The states and the recording pattern stay. The declaration becomes one of many, and each command takes the declaration's id.

**Mechanism.**

The declaration itself is DEC's: its type `Declaration` (id `<file>-D<n>`, `leg`, `administration`, `profile`, `type`, `post`, `declarant`, number, statuses, amendments, cancellation, fees, refunds), its states and every command on it are defined in DEC-001 and DEC-009 to DEC-016. This item says only what the file needs of it.

- **Field on the file.** `Shipment.declarations: Declaration[]` (DEC-001) replaces `declaration`. An older single declaration reads as `declarations[0]`.
- **Which declarations a file holds** is FIL's rule `declarationsDue(s)`, derived from the legs and the end:
  - one per leg with `cover = "declaration"` (FIL-004);
  - the final declaration of the end (home use, zone entry, warehouse entry, re-export).
  DEC creates the missing ones in `not_ready` and drops those never prepared (DEC-001). Each declaration names its leg; the leg's `procedure` (FIL-002) is what DEC-003's `typeFor(leg, profile)` reads to give the administration's declaration type.
- **The states the file reads** are DEC's: `not_ready`, `draft`, `approved`, `filed`, `closed`, `cancelled`. Release, examination and the other acts of customs are status records on a filed declaration (`recordDeclarationStatus`, DEC-013), not states.

| What happens | Command (owner) | What the file does with it |
|---|---|---|
| Prepared, approved | `prepareDeclaration(file, decl)`, `approveDeclaration(file, decl)` (DEC-009) | The leg's step plan moves on |
| Filed | `recordFiled(file, decl, number, printout?)` (DEC-012) | The obligations anchored on filing open (FIL-006) |
| Released, examined, exited, held | `recordDeclarationStatus(file, decl, status, …)` (DEC-013) | Kind `released` or `exited` is the event the leg's closure and the after-filing obligations read (FIL-006, FIL-028) |
| Closed | Set by FIL when it closes the leg: release recorded, or the leg's proof obligation done and its security settled (FIL-028, FIL-008) | The file's status (FIL-031) and its closure (FIL-032) read it |
| Corrected after registration | `askCorrection` … `recordCorrectionAnswer` (DEC-014) | Fields a filed declaration used change only through it (FIL-033) |
| Cancelled | `askCancellation` … `recordCancellationAnswer` (DEC-015) | The leg needs a new declaration (`replaces`); securities stay tracked (FIL-034) |

Checks (FIL-024):
- `decl-number`: the number has the administration's format, and no other file holds the same number in the same administration.
- `declarant`: a broker declarant holds a licence or card in that administration (DEC data); a self-clearing importer holds an importer code there.

Notices:
- filed: the importer and the opener;
- released: everyone on the importer's side, and the carrier side for the delivery (CAR);
- cancelled: the importer, the declarant and the opener.

Ledger: audience `gov` with its `admin` (GOV-003).

**Screens and controls.**
- In each leg's card, the declaration row: the administration's name for the procedure, the number or "Not filed yet", the state.
- In the **Customs** tab, a list "Declarations" ("البيانات الجمركية"), one row per declaration, grouped by administration.

- The actions on a declaration (record the number, record a status, ask a correction, ask a cancellation, record customs' answer) are DEC's controls on the declaration sheet (DEC-008, DEC-012 to DEC-015), offered by DEC's rules (`recordsDeclarationNumber`, `recordsDeclarationStatus`, `asksCorrection`, `asksCancellation`). The file shows each declaration's latest status and links to its sheet.
- Empty state: "Declarations appear as the route is set" (an import before its arrival place is set).

**Edge cases.**
- **The same number on two files.** The check fails on the later file. The declarant corrects it, or the two files are one shipment and the later is cancelled.
- **Filed in a different administration than planned.** The number is refused: "This declaration is for <admin>". The route is corrected first (FIL-033).
- **A release recorded before arrival** where the administration releases before arrival (Abu Dhabi clears 89% before arrival: competition.md). The release is accepted. Arrival is not a precondition where the administration's profile allows pre-arrival release (DEC data).

**Legal basis.**
- GCC Common Customs Law: Arts. 47–49 (the declaration; no amendment after registration); Art. 110 (owners may declare their own goods); Art. 157 (the broker is fully liable for its declarations) (legal.md).
- Abu Dhabi charges AED 25 to amend and AED 25 to cancel a declaration (pains.md; Cabinet Resolution 45/2009 in brokers.md).

**Size.** L: generalising the declaration through the rules core (about 1,000 readers of `s.declaration` go through DEC's readers, `declarationOf(s, id)` and `declarationsOf(s)`), `declarationsDue`, the leg closure that sets `closed`, page model and walks. The declaration's own commands are sized in DEC.

**Dependencies.** DEC (sheet, approval, profiles, identities), FIL-004, FIL-008, GOV (desks). **Phase:** Core.

**Acceptance.**
- Every declaration on every walked file reaches `closed` or `cancelled` (DEC-001) before the file closes, or the closure records it as open (FIL-032).
- For every file in every walk, the declarations not cancelled are exactly `declarationsDue(s)` (the same guard as DEC-001's).
- No command reads `s.declaration` directly. This is a lint guard: readers call `declarationOf`.
- Walks: two declarations in two administrations on one file, in every bonded pattern.

---

## FIL-006 · The obligations engine, from filing to closure

**Purpose.** Carry every dated step that follows filing, and every dated step a leg or a carrier owes, as an obligation:
- derived from rules;
- due at a moment;
- done only when recorded with the authority's reference;
- never decided by Sila.

**Who.**
- Each obligation names an owner role: the importer, the declarant, the opener, or the carrier (CAR's kinds).
- The owner records it. Everyone on the importer's side reads it.
- A customs seat of the obligation's administration may record or waive it on its desk (GOV, optional).

**Today in the code.**
- `endingOf` (`web/src/lib/sila/ending.ts:71–181`) derives, after the declaration:
  - each body's decision;
  - customs' release;
  - the gate pass;
  - delivery;
  - the holds;
  - the dated obligations written for today's rules: the printed matter deposit (`ending.ts:162–167`), the antiquity report and the equipment records.
- They are recorded by `recordStep` (`actions.ts:7025`; registry `registry.ts:348`; rule `canRecordStep`, `policy.ts:124`) into `after` (`types.ts:1082`). `RECORDED` (`ending.ts:59`) lists the step names.
- Everything is off unless `afterFiling` is on (`env.ts:143`).
- ADR 0024 ends the file at the broker's approval; ADR 0028 allows optional records after filing.
- **Verdict: generalise.** The pattern stays: steps derived from rules on the file's state, recorded with the body's reference, Sila deciding nothing. The content and the engine are new.

**Mechanism.**

The rule, as data (values in RUL, kinds in FIL-025):

```ts
type ObligationRule = {
  id: string; kind: ObligationKind; admin: string | "federal";
  applies: Trigger;              // the regulation trigger language, extended (RUL): flow, end, procedure, admin, place kind,
                                 // zone, mode, load, value at or over a threshold in AED, document type present
  target: "file" | "declaration" | "leg" | "document" | "security";
  anchor: Anchor;                // the event it counts from
  period: Period;                // FIL-007
  grace?: { period: Period; consequence: MsgKey };      // a further period with a fine (Dubai CN 18/2026: 45 more days)
  final?: { period: Period; consequence: MsgKey };      // after which the authority refuses or forfeits (Dubai: refund claims after 120 days)
  owner: "importer" | "declarant" | "opener" | "carrier";
  evidence: { ref: "required" | "optional"; docs?: DocType[] };   // what recording it needs
  fee?: { amount: number; payee: string };              // what the authority charges, shown, paid outside Sila
  cite: Cite[]; validFrom?: string; validTo?: string; notice?: string;   // the notice that set it (FIL-007)
  canBeEarly?: boolean;          // may be done before its anchor (MOFA attestation before filing)
};
type Anchor = "file_opened" | "declaration_filed" | "declaration_released" | "goods_arrived" | "leg_departed"
  | "leg_arrived" | "goods_exited" | "security_lodged" | "loading" | "departure_last_port" | "eta";
```

The obligation on the file:

```ts
type ObligationState = "pending" | "open" | "done" | "waived" | "lapsed";
type Obligation = {
  id: string;                    // `${rule}:${target id}`: stable, so its records stay with it
  rule: string; kind: ObligationKind; admin: string;
  target: { decl?: string; leg?: string; doc?: string; security?: string };
  owner: string;                 // the company, resolved from the role
  anchorAt?: string; dueAt?: string; graceUntil?: string; finalAt?: string;
  state: ObligationState;        // stored only for done, waived, lapsed; pending and open are derived
  done?: Rec; waived?: Rec & { reason: Bi };
  extensions?: (Rec & { until: string })[];    // an extension the authority granted, with its reference
  penalty?: Rec & { amount: number };          // a fine the authority imposed, recorded with its reference
  corrected?: Rec[];                            // superseded records, kept (append-only)
  orphan?: true;                                // its trigger no longer holds, but it has a record
};
```

Derivation:
- `obligationsOf(st, s, now)` is a new module `obligations.ts`, a pure function, called by `recheck` (`engine.ts:3333`).
- It keeps the stored records by id and recomputes everything else, as the checklist does.
- An obligation whose trigger stops holding and has no record is dropped. One with a record stays, marked `orphan`.

Derived states:
- `pending`: its anchor event has not happened;
- `open`: its due is set;
- flags: `dueSoon` (inside the reminder window, FIL-029), `overdue` (now past `dueAt`), `inGrace` (between `dueAt` and `graceUntil`), `past` (now past `finalAt`).

Commands:

| Command | Arguments | Rule | Effect |
|---|---|---|---|
| `recordObligation` | `(file, ob, { ref?, on, doc?, note? })` | `canRecordObligation`: a person of the owner's company, or of the importer or the declarant of its administration. A customs seat of its administration on its desk (GOV) | Done. `ref` required unless the rule says optional |
| `waiveObligation` | `(file, ob, { ref, on, reason })` | Same | Waived by the authority, with its reference |
| `recordExtension` | `(file, ob, { until, ref, on })` | Same | New due, from the authority's decision |
| `recordPenalty` | `(file, ob, { ref, amount, on })` | Same | A fine recorded. Its payment is outside Sila |
| `recordLapse` | `(file, ob, { ref?, on, note })` | Same; only once `past` | Lapsed, with what the authority did |
| `correctObligationRecord` | `(file, ob, { ref?, on, doc?, note })` | The company that recorded it, within the same day | Supersedes the record, keeping the old one |

An ADR, "UAE: the file runs to its closure", supersedes ADR 0024 and ADR 0028 for the UAE deployment. Sila asks for what follows filing, as scope §4 sets. Each step is recorded with the authority's reference, and the authority decides.

Timers: FIL-029 reads `next_due` and fires at each threshold.

Ledger: each record writes a history line (`history.obligation.<kind>.<act>`), audience `gov` with its `admin` (GOV-003) for customs' obligations. Audit: one line per record.

**Screens and controls.**
- **Overview tab, after the first filing:** a step list "After the declaration" / "بعد البيان" (`components/sila/steps.tsx`), one step per obligation in due order. Each step shows:
  - the kind's name;
  - its due: a date for day periods; a date and time with "UAE time" / "بتوقيت الإمارات" for hour periods;
  - its owner;
  - its state.
  A done step collapses to one line: who, when, the reference.
- **Deposits and deadlines tab** ("Deposits and deadlines" / "التأمينات والمواعيد", UXD-028): every obligation and security on the file, filterable by administration and state (FIL-008, FIL-040).

| Control | EN | AR | Shown when |
|---|---|---|---|
| Button | Record as done | تسجيل الإنجاز | `canRecordObligation`, state open or pending with `canBeEarly` |
| Button | Record a waiver | تسجيل الإعفاء | Same |
| Button | Record an extension | تسجيل التمديد | Same |
| Button | Record a fine | تسجيل الغرامة | Overdue or in grace |
| Button | Record what customs did | تسجيل إجراء الجمارك | `past` |
| Link | Correct this record | تصحيح السجل | The recorder, the same day |

The record form:

| Field | EN / AR | Type | Required |
|---|---|---|---|
| Reference | Authority's reference / مرجع الجهة | Code, 40 characters | As the rule says |
| Date | Date / التاريخ | Date, or date and time for hour periods | Yes |
| Document | Document / المستند | One of the rule's evidence types, or none | As the rule says |
| Note | Note / ملاحظة | Text, 500 characters | No |

States:
- empty: "Nothing is due after the declaration yet";
- overdue: the red "Overdue" badge with the count of hours or days;
- in grace: "Overdue, within the late period", with the consequence message;
- error: the refusal reason inline.

**Edge cases.**
- **The anchor is corrected** (an arrival recorded wrongly and corrected). Dues are recomputed. A history line says which due moved.
- **A rule changes by notice** (FIL-007). Open obligations take the new value where the notice says it covers open cases. Otherwise they keep the value in force at their anchor.
- **The owner company leaves the file** (broker replaced). The obligation's owner follows the role, so the new declarant owns it. Past records keep their recorder.
- **Recorded twice.** The second is refused: "Already recorded by … on …". Use correct instead.

**Legal basis.** Scope §4. Each rule cites its own source (FIL-025).

**Size.** L: engine, six commands with rules, page models, catalogue messages, ADR, walks.

**Dependencies.** FIL-001, FIL-005, FIL-007, FIL-025. RUL (rule values, trigger extensions). ARC (scheduler). GOV (desk recording). **Phase:** Core.

**Acceptance.**
- Every obligation rule in the UAE pack is raised by some walk. This guard is like "every requirement fires".
- No obligation reaches `done` without a reference where its rule requires one.
- No file closes with an obligation open unless the closure lists it (FIL-032).
- Every due is computed by `dueFrom` (FIL-007).
- Walks: every rule × its owner roles. Turns: extension, fine, lapse, waiver, correction.

---

## FIL-007 · Deadline arithmetic in hours and days, per administration

**Purpose.** Count every deadline the same way, in hours, days, working days or months, on the calendar of the administration it belongs to, with changes by notice applied as a layer.

**Who.** The obligations engine, legs, securities, CAR's advance filings, the checklist's milestones.

**Today in the code.**
- Days only:
  - `kwDay` (`web/src/lib/format.ts:119`) and `kwDays` (`format.ts:129`) count calendar days in the one home time zone;
  - `closedOn` (`format.ts:141`) uses `HOME.weekend` and `HOLIDAYS` (`web/src/lib/sila/home.ts`);
  - `workingDaysAfter` (`ending.ts:52`);
  - `dueBy` (`engine.ts:79`) counts milestones in days;
  - `PERIODS` (`periods.ts`) holds Sila's periods.
- `kwDay` is used 164 times (code-workflows.md).
- **Verdict: generalise.** One counting function, with units and calendars.

**Mechanism.**

The counting itself is ARC-017's: the types `Duration` and `Period` (units `minutes`, `hours`, `days`, `working_days`, `banking_days`, `months`, `years`; counted forward or `before` the anchor; from the anchor's day or the next) and the one function `dueFrom(anchor, period, calendar)`, built on RUL-050's calendar primitives. The periods' values are RUL-051's rows; an obligation rule names a period id (FIL-006), never a number. What this item adds is how the file applies them:

- `homeDay(t)` replaces `kwDay` (ARC-017 names it).
- Every reader calls `dueFrom`. A `check-facts` guard refuses any other code that adds hours or days to a date.
- The calendar of a period is the administration's (RUL-002 `calendar`, a RUL-050 id) unless the period names its own. Sharjah's government week differs from the federal one (code-screens.md risk 11), so each administration's weekend is data.
- Working days skip the calendar's weekend and holidays. Months add calendar months, the same day of the month, or the month's last day (Sharjah: transit deposit "one month", re-export deposit "6 months").

Layer of notices: the measures an administration issues for a time (extended periods, waived securities) are RUL-052's emergency measures layer, never a second mechanism here.
- A rule value carries `validFrom`, `validTo` and `notice`; the value applied is the one in force at the anchor.
- A measure that overrides a period (`{ period: PeriodId; value }`, RUL-052) applies to the open obligations it covers between its `from` and `to`. Dubai CN 12/2026 gave 120 more days on suspended-duty cases, then a further 60 for cases expiring up to 31 October 2026 (free-zones.md), and is held as such a measure.
- A measure can be added or withdrawn by a pack change (RUL-003) without touching open files' records. Their dues recompute, and the affected due shows "Extended by {instrument}" (RUL-052).

Display: every due on every screen, notice and e-mail is the typed value `due` (UXD-002), drawn by `DueLine` (UXD-009): a date for day periods; a date and time with the zone for hour periods; time left and time overdue as counts with Arabic plural forms.

**Screens and controls.** None of its own (UXD-009).

**Edge cases.**
- **A holiday announced late** (Hijri holidays). A rules release adds it. Open working-day dues recompute, and each moved due writes a history line.
- **The anchor is not known yet** (no ETA). The obligation stays `pending`.
- **An anchor in the future** (before-anchored MPCI on an unknown loading). Pending until the loading date is set (CAR).

**Legal basis.**
- Scope §4: deadlines in hours as well as days.
- MPCI: house or direct bill 24 h before loading, master bill 6 h (benchmarks.md, NAIC business specification).
- Gulftainer UCI: within 2 h of leaving the last port (ports.md §1).
- Fujairah export manifests 96 h before ETA, and gate-in 24–12 h before departure: Notice 9/2026 as cited by RAKEZ (brokers.md, ports.md).
- RAK: transit goods leave within 72 hours (free-zones.md).

**Size.** M, including moving the 164 day-count call sites onto `homeDay` and `dueFrom`.

**Dependencies.** ARC (`HOME`, ARC-017 arithmetic, scheduler), RUL (calendars, periods), UXD (`due`). **Phase:** Core.

**Acceptance.**
- For every period × calendar in the pack, `dueFrom` is never earlier than the anchor for a forward period, and never later for a backward one.
- A working-day due never falls on a closure.
- No code outside `dueFrom` adds time to a date (`check-facts`).

---

## FIL-008 · Deposits and guarantees ledger

**Purpose.** Track every customs deposit and guarantee on a file, per administration, from the moment it is lodged to its refund, release, forfeiture or use against duty. Each step is recorded with the administration's own reference.

**Who.**
- The declarant (who usually lodges it) and the importer record.
- The importer's bank records the issue and release of a customs bank guarantee it gave (GOV banks).
- The administration's customs seat may record on its desk (GOV).
- Read by the importer's side and by the administration.

**Today in the code.**
- No customs deposit or guarantee exists. Code-workflows.md lists "customs bank guarantee" as not possible.
- The library has "Bank guarantee" / "خطاب الضمان" (`library.ts:225`), not carried on any file.
- The shipping guarantee to the carrier (`types.ts:1218`, `bills.ts:129–135`; commands `recordGuarantee`, `returnGuarantee`, `returnGuaranteeToBank`, `cancelGuarantee` from `registry.ts:264`) is a bank's guarantee to the line. It stays as it is, and its lifecycle is the template.
- The charges ledger (`types.ts:1533`) is Sila's own billing, not customs money.
- **Verdict: new.**

**Mechanism.**

```ts
type SecurityKind =
  | "deposit"              // تأمين: cash or cheque, usually 5% of the CIF value
  | "bank_guarantee"       // خطاب الضمان: a bank's guarantee for this file
  | "standing"             // a draw on a general guarantee the importer or broker holds with the administration (FIL-009)
  | "documentary"          // a broker's documentary guarantee (RAK Circular 4/2026, Oman route)
  | "undertaking"          // Dubai's Virtual Stock Guarantee: an undertaking in place of cash or a bank guarantee
  | "credit_facility"      // Abu Dhabi credit-facility holders, moving without a blocked guarantee
  | "waived_by_notice"     // none, by a notice (Dubai CN 18/2026, three free zones)
  | "none_required";       // none, by the route rule (RAK Circular 3/2026, full containers)
type SecurityState = "required" | "lodged" | "claimed" | "refunded" | "released" | "forfeited" | "applied" | "closed_none";
type Security = {
  id: string; admin: string; decl?: string; leg?: string; kind: SecurityKind;
  form?: "cash" | "cheque" | "transfer" | "card";          // a deposit's form, as the administration took it
  estimate?: { rate: number; base: number; amount: number; source: string };   // Sila's estimate: rate × CIF in AED (RUL rate, DEC value)
  amount?: number;                                          // the amount the administration took, in fils
  lodgedBy?: string;                                        // the company that paid it: the refund goes back to it
  validUntil?: string;                                      // from the rule (Sharjah: 1 month for transit, 6 months for re-export)
  cover?: string;                                           // the standing cover drawn on (FIL-009)
  bank?: string;                                            // a bank guarantee's issuing bank
  lodged?: Rec & { receipt?: string };
  claim?: Rec & { pack?: string; amount?: number };         // the refund claim (FIL-030)
  refunded?: Rec & { amount: number; deducted?: number; deductionReason?: Bi; how?: "cheque" | "transfer" | "account" };
  released?: Rec;                                           // a guarantee released
  forfeited?: Rec & { amount: number; reason?: Bi };
  applied?: Rec & { to: string };                           // a deposit set against the duty of a declaration (goods cleared for home use instead)
  notice?: string;                                          // for waived_by_notice and none_required: the notice or rule
};
```

Which securities a file needs is derived by `securitiesOf(s)` from the legs, the end and RUL's rate rules (administration × procedure × load × zone × company status). Records are kept by id, as for obligations.

State machine:

| From | To | Command | Rule | Requires |
|---|---|---|---|---|
| — | `required` | (derived) | — | A rule asks one |
| — | `closed_none` | (derived) | — | `waived_by_notice` or `none_required` |
| `required` | `lodged` | `recordSecurityLodged(file, sec, { kind?, form?, amount, ref, on, receipt?, bank?, cover? })` | `canRecordSecurity` | — |
| `lodged` | `claimed` | `recordRefundClaimed(file, sec, { ref, on, pack?, amount? })` | `canRecordSecurity` | A deposit; its proof obligation done, or recorded as given to customs |
| `claimed` | `refunded` | `recordRefunded(file, sec, { ref, on, amount, deducted?, reason?, how? })` | `canRecordSecurity` | `amount + deducted` ≤ lodged amount |
| `lodged` | `released` | `recordSecurityReleased(file, sec, { ref, on })` | `canRecordSecurity`; for a bank guarantee also its bank | A guarantee or standing draw |
| `lodged`, `claimed` | `forfeited` | `recordSecurityForfeited(file, sec, { ref, on, amount, reason? })` | `canRecordSecurity` | — |
| `lodged` | `applied` | `recordSecurityApplied(file, sec, { ref, on, to })` | `canRecordSecurity` | A home-use declaration on the file |
| `required` | `required` | `chooseSecurityKind(file, sec, kind)` | `canRecordSecurity` | Not lodged; the kind is one the administration's rule allows |

Derived flags:
- `expiring`: inside the reminder window of `validUntil`;
- `expired`: past `validUntil` and not closed;
- `partly`: refunded less than lodged.

Rule `canRecordSecurity` holds for:
- a person of the security's declaration's declarant;
- a person of the importer;
- a person of `lodgedBy`;
- for `bank_guarantee`, also the issuing bank;
- a customs seat of the administration on its desk (GOV).

The file must not be closed. A cancelled file still takes refund records (FIL-034).

Obligations it raises (FIL-025): claim the refund within the deposit's validity; the late-claim deductions; the validity's expiry.

Ledger totals per administration, shown and kept as derived figures: lodged, refunded, deducted, forfeited, applied, outstanding.

Notices:
- lodged: the importer;
- refunded: the importer and `lodgedBy`;
- expiring and expired: the declarant, the importer and `lodgedBy`.

**Screens and controls.**
- **Deposits and deadlines tab**, card "Deposits and guarantees" / "التأمينات والضمانات":
  - one row per security, grouped by administration;
  - columns: Administration, Kind, Amount (estimate in grey until lodged), Status, Reference, Valid until;
  - the totals line per administration.
- **Route card:** each leg's security row links to it.

| Control | EN | AR | Shown when |
|---|---|---|---|
| Button | Record the deposit | تسجيل إيداع التأمين | `required`, rule holds |
| Select | Kind | نوع التأمين | `required`; options from the administration's rule |
| Button | Prepare the refund claim | تجهيز طلب استرداد التأمين | `lodged`, a deposit (FIL-030) |
| Button | Record the refund claim | تسجيل طلب الاسترداد | `lodged` |
| Button | Record the refund | تسجيل استرداد التأمين | `claimed` |
| Button | Record the release | تسجيل الإفراج عن الضمان | `lodged`, a guarantee |
| Button | Record the forfeiture | تسجيل مصادرة التأمين (AR to confirm) | `lodged`, `claimed` |
| Button | Record it set against the duty | تسجيل احتسابه من الرسوم (AR to confirm) | `lodged`, a home-use declaration exists |

The lodged form:

| Field | EN / AR | Type | Required |
|---|---|---|---|
| Kind | Kind / النوع | The rule's allowed kinds | Yes |
| Form | Paid as / طريقة الدفع | Cash, cheque, transfer, card | For a deposit |
| Amount | Amount in AED / المبلغ بالدرهم | Money, 2 decimals | Yes, except standing, undertaking, credit facility |
| Paid by | Paid by / دفعه | A company on the file | Yes; defaults to the declarant |
| Reference | Customs' reference / مرجع الجمارك | Code | Yes |
| Date | Date / التاريخ | Date | Yes |
| Receipt | Receipt / الإيصال | Document | No |
| Bank | Issuing bank / البنك المُصدر | A bank on Sila, or by name | For a bank guarantee |

States:
- empty: "No deposit or guarantee is needed on this file";
- pending: estimate shown, "Not recorded yet";
- done: one line, "Refunded AED 4,812.50 on 2 Feb (ref …)";
- error: inline refusal.

**Edge cases.**
- **Refund less than lodged.** Recorded with the deduction and its reason, from the authority's notice. The file shows "Partly refunded".
- **The amount differs from Sila's estimate.** The administration's amount stands. A line says the estimate differed, for information only.
- **Paid by the broker on the importer's behalf.** `lodgedBy` is the broker, and the refund notice goes to the broker as well as the importer.
- **Goods finally cleared for home use instead of leaving.** The deposit is applied to the duty, or the duty is paid and the deposit refunded, as the administration records it.
- **A deposit expired with the goods still in transit.** Shows Expired. What the authority does is recorded (forfeited, extended).

**Legal basis.**
- Sharjah Customs: transit deposit of 5% in cash or by cheque, valid one month from the declaration; re-export deposit of 5% on CIF plus fees, valid 6 months; refund on the original documents approved by the entry customs centre (sharjahcustoms.gov.ae, transit and re-export pages, read 24 Dec 2026).
- RAK: a refundable 5% deposit on transit to another customs zone or free zone; refund fees AED 50 plus AED 20 for issuing the cheque (RAK free-zone manual, free-zones.md).
- Dubai:
  - CN 18/2026: no guarantee for exports out of JAFZA, Dubai Logistics District and DAFZ (free-zones.md, text confirmed);
  - Virtual Stock Guarantee (free-zones.md);
  - H1 2026: 1.36m deposit refund applications, AED 6.9bn (free-zones.md, Zawya).
- Abu Dhabi credit-facility holders move Khalifa Port → free zone without a blocked guarantee (free-zones.md, GAC).
- Federal fee schedule: deposit refund AED 50 (Cabinet Resolution 45/2009, free-zones.md).

**Size.** L: entity, eight commands and their rules, derivation, page models, walks, ledger totals guard.

**Dependencies.** FIL-005, FIL-007, FIL-009, FIL-030. RUL (rates and forms). GOV (bank acts, desks). **Phase:** Core.

**Acceptance.**
- In every walk, every security ends `refunded`, `released`, `forfeited`, `applied` or `closed_none`, or the file's closure lists it.
- For every closed deposit: refunded + deducted + forfeited + applied = lodged.
- Walks: every kind × every administration rule in the pack. Turns: partial refund, forfeiture, applied to duty, expiry.

---

## FIL-009 · Guarantee kinds and standing cover

**Purpose.** A broker or importer that holds a general guarantee or facility with an administration draws on it for each file, and sees how much of it is in use.

**Who.** Company admins of trading and broker companies, in Settings. The declarant draws on it on a file.

**Today in the code.**
- Company papers (`Paper`, `types.ts:1307`; `addPaper`, `renewPaper` in the registry) are the pattern for a document kept on the company account with a validity.
- No customs cover exists.
- **Verdict: new.**

**Mechanism.**

```ts
type StandingCover = { id: string; org: string; admin: string;
  kind: "bank_guarantee" | "documentary" | "undertaking" | "credit_facility";
  ref: string; amount?: number; validUntil?: string; bank?: string; doc?: string; at: string; by: string; ended?: Rec };
```

- Commands:
  - `addStandingCover`, `renewStandingCover`, `endStandingCover`. Rule `canKeepCover`: an admin person of a trading or broker company.
  - On a file, `recordSecurityLodged` with `kind: "standing"` and `cover`.
- Usage = the sum of open draws (lodged, not released) on files.
- Checks:
  - `cover-valid`: the cover expires before the leg's transit limit or the deposit's validity → warn.
  - `cover-used`: draws exceed its amount → warn. The administration decides.

**Screens and controls.** Settings, "Customs guarantees" / "الضمانات الجمركية":
- a list per administration: kind, reference, amount, in use, valid until;
- buttons "Add a guarantee" / "إضافة ضمان", "Renew" / "تجديد", "End" / "إنهاء";
- empty state: "No guarantee with any customs administration".

**Edge cases.**
- **A cover ended while draws are open.** Refused: "Files still draw on it".
- **The Dubai broker guarantee.** Licensing sources give AED 50,000 (brokers.md), from 2009 and possibly outdated. It is a cover kept here, never a figure Sila assumes.

**Legal basis.**
- Dubai: broker licence with an AED 50k bank guarantee (legal.md, brokers.md; may be outdated).
- RAK Circular 4/2026: a broker's documentary guarantee instead of cash (brokers.md, ports.md).
- Dubai Virtual Stock Guarantee (free-zones.md).

**Size.** M. **Dependencies.** FIL-008, GOV (banks). **Phase:** Core.

**Acceptance.** Every draw names a cover of the same administration and the same company, or the draw is refused. This is a guard over every walk.

---

## FIL-010 · Linked files

**Purpose.** A re-export file is linked to the file that brought its goods in. A split part is linked to its parent. Goods that entered before Sila are linked to their entry declaration by number. Each file reads the other's status without seeing its documents.

**Who.** The importer's side of the source file opens or links. Both files' importer sides see the link.

**Today in the code.**
- `drawnUnder` (`types.ts`, Shipment: a further shipment under a credit on another file) is the only file-to-file link. It is the pattern for a link that reads the other file's state.
- **Verdict: new.**

**Mechanism.**

```ts
type LinkKind = "entered_by" | "split_from" | "onward";   // "onward": a land transit continuing (FIL-041), off
type FileLink = { kind: LinkKind;
  file?: string;                                         // the other Sila file
  external?: { admin: string; number: string; on: string; procedure: Procedure; place?: string };   // an entry outside Sila
  lines: { src: number; qty: number; unit: string }[];   // the source's goods lines and the quantity taken
  at: string; by: string };
```

- Commands:
  - links are made by `createShipment` (`links` in the arguments);
  - `linkEntry(file, { file | external, lines })` and `unlinkEntry(file, link)`.
- Rule `canLinkEntry`:
  - the actor is on the source file's importer side (its importer, or its declarant with an active appointment), or the source's importer confirmed the link;
  - the source's end placed the goods where they can go on: `zone_entry`, `warehouse_entry`, or `home_use` for re-export after import;
  - the balance covers the quantities (FIL-011);
  - the new file's first declaration is not filed (for unlinking).
- The source file shows "Re-exported on <file>" or "Split into <file>" rows, with each linked file's status.
- Documents never pass through a link. A document from the source goes to the new file only by `sendDoc` or by being added again (the routing rules hold).
- A link to an external entry records its number as a typed code. No document is asked.

**Screens and controls.** Card "Linked files" / "الملفات المرتبطة" on the Overview:
- rows: kind ("Brought in by", "Re-exported on", "Split from", "Split into"), file number (a link to that file, if the reader is on it), goods, quantity, status.

| Control | EN | AR | Shown when |
|---|---|---|---|
| Button | Link the entry file | ربط ملف الإدخال | `reexport` or `zone` file, no link yet |
| Button | Enter the entry declaration | إدخال بيان الإدخال | Same, for goods that came in outside Sila |
| Link | Remove the link | إزالة الربط | `canLinkEntry`, nothing filed |

The external entry form: administration (select), declaration number (code), date, procedure (select), place (picker), lines (code, quantity, unit).

**Edge cases.**
- **The source file is cancelled after linking.** The link stays. The new file's balance check fails: "The file that brought the goods in was cancelled".
- **The reader is not a party on the source file.** It sees the number only, not a link.
- **Two re-export files linking one external entry.** The sum is checked across both (FIL-011).

**Legal basis.**
- Scope §3 and §9: re-export is its own file, linked to the file that brought the goods in.
- Accepted closure evidence includes the free-zone or warehouse admission declaration (RAK manual, free-zones.md §1).

**Size.** M. **Dependencies.** FIL-001, FIL-011, FIL-017. **Phase:** Core.

**Acceptance.**
- Every `reexport` file in every walk has exactly one `entered_by` link, to a Sila file or an external entry.
- A party never sees a document of the linked file it could not see there. This is the routing guard `sees.ts`.

---

## FIL-011 · Quantity balance across linked and split files

**Purpose.** Goods that came in once cannot leave twice. The quantity re-exported, moved or split from each goods line never exceeds what came in.

**Who.** Sila, as a check. The importer's side settles it.

**Today in the code.** No quantity reconciliation across files. A credit's draws reconcile amounts (`creditsToDraw`, `policy.ts`). **Verdict: new.**

**Mechanism.**
- `balanceOf(st, source, line)` = entered quantity − Σ quantities linked by files that are not cancelled − quantities cleared for home use on split parts.
- The entered quantity comes from the source's final declaration's lines: the checked invoice and packing list lines it was filed on.
- `balance`:
  - every line of a linked file is at or below its source line's balance, in the same unit;
  - the 12-digit code equals the source's, or the difference is shown as a reclassification for the declarant to confirm;
  - fail over the balance; warn on a code difference.
- External entries have no known entered quantity. The check reads "balance unknown" (info), but sums several files that link the same external number, and warns over the quantity they state.
- The check holds the approval of the new file's declaration (DEC), as a sheet document check does today (`procedure.ts` `SHEET_TYPES`).

**Screens and controls.** In the wizard (FIL-017, FIL-018) and on the Goods card: each linked line shows "Of 1,200 cartons in, 400 left" ("من أصل 1,200 كرتونة دخلت، بقي 400"), as a count message.

**Edge cases.**
- **Units differ** (cartons in, kilograms out). Refused at linking: "State the quantity in the unit it came in".
- **Shortage at entry recorded later.** The balance follows the corrected source declaration.

**Legal basis.**
- Free-zone companies keep an auditable inventory on free-zone and transfer bills of entry (JAFZA, free-zones.md).
- Post-clearance audit has a 5-year look-back (pains.md).

**Size.** M. **Dependencies.** FIL-010, DEC. **Phase:** Core.

**Acceptance.** In every walk with links, Σ linked ≤ entered per source line, or a failed balance check exists and the new declaration is not approved over it.

---

## FIL-012 · Parties and roles per flow

**Purpose.** Each flow names its parties by the roles practice gives them, while the code keeps one owner field.

**Who.** Every party.

**Today in the code.**
- `importer` (`types.ts:960`, about 1,000 references) is the pivot.
- `exporter` is the supplier abroad.
- `forwarder`, `agent`, `line`, `broker`, `bank` and `clearance` (`types.ts:1161`) name the others.
- Organisation kinds are fixed (`types.ts:18`).
- **Verdict: generalise.**

**Mechanism.**
- `importer` stays the field for the goods' owner in the UAE, whatever the flow:
  - the consignee on an import or bonded transfer;
  - the exporter of record on a re-export;
  - the zone company on a zone move.
- Its name on screen comes from the flow: catalogue `part.owner.<flow>`.
- New fields:
  - `buyer`: the buyer abroad on a re-export;
  - `counterparty`: the other UAE company on a zone move.
  Each is a `PartyRef`: an org on Sila, or a name, country and address only, never a Sila party by default. It is a party on the file only if it is on Sila and invited.
- `declarants`: one per administration, derived from the declarations (FIL-005). The file's `broker` stays for the main declarant.
- `opener`: FIL-013.
- Hauliers and bonded operators are carriers on legs (CAR).

| Role | EN / AR | import | bonded | reexport | zone |
|---|---|---|---|---|---|
| Owner (`importer`) | Importer / المستورد · Exporter of record / المُصدِّر (AR to confirm for re-export) · Company / الشركة | ✓ | ✓ | ✓ | ✓ |
| Supplier abroad (`exporter`) | Supplier / المورد | ✓ | ✓ | — | — |
| Buyer abroad (`buyer`) | Buyer / المشتري | — | — | ✓ | — |
| Counterparty (`counterparty`) | Seller or buyer in the UAE / البائع أو المشتري في الدولة | — | — | — | ✓ |
| Declarant per administration | Customs broker / المخلّص الجمركي · Self-clearance / التخليص الذاتي (AR to confirm) | ✓ | ✓ | ✓ | ✓ |
| Forwarder / NVOCC | Freight forwarder / وكيل الشحن | ✓ | ✓ | ✓ | optional |
| Line and its agent | Shipping line / الخط الملاحي | ✓ | ✓ | ✓ | — |
| Haulier or bonded operator (CAR) | Haulier / الناقل البري (AR to confirm) | optional | ✓ | optional | ✓ across emirates |
| Importer's bank | Bank / البنك | ✓ | ✓ | guarantee only | guarantee only |
| Opener | Opened by / فُتح بواسطة | ✓ | ✓ | ✓ | ✓ |

- The seller's bank (advising, confirming, negotiating) is set aside (scope §5), so a re-export has no bank set.
- `inChain` and `byLink` (`policy.ts`) learn the new roles. A buyer abroad is never asked for documents by default.

**Screens and controls.**
- The Parties card lists each role with its company, or "Not named yet" (catalogue `part.*`).
- Buttons as today: "Name" / "تسمية", "Change" / "تغيير", "Invite by e-mail" / "دعوة بالبريد الإلكتروني".

**Edge cases.**
- **The same company in two roles** (a forwarder that is also the declarant). Allowed. It sees the union of what each role sees.
- **A zone move between two entities of one group.** The counterparty may be the same company, holding another licence. Allowed; its licence number is shown.

**Legal basis.** Scope §5.

**Size.** M. **Dependencies.** FIL-013, ARC (organisations), CAR. **Phase:** Core.

**Acceptance.** Every role name on every screen comes from the catalogue by flow, so no screen says "importer" on a re-export (`check-wording` over the page models of every walked flow).

---

## FIL-013 · Who may open a file: importer, broker, forwarder

**Purpose.** The importer, its customs broker or a forwarder opens a shipment file (scope §5). The importer confirms a file another company opened for it.

**Who.**
- Trading companies (importer, forwarder) in the trade workspace.
- Brokers in the broker workspace.

**Today in the code.**
- `createShipment` is allowed for the trade and broker workspaces (`registry.ts:158–175`).
- The action refuses anyone but the importer itself (`actions.ts:1112`, refusal `client_opens`, the owner's ruling of 3 November). The UAE needs the importer, its broker or a forwarder to open.
- The broker branches are marked unreachable (`actions.ts:1126`, `actions.ts:1185`).
- The wizard takes the importer as its subject (`wizard-page.ts:80`).
- **Verdict: generalise.**

**Mechanism.** The rule `canOpenFile(st, a, d)`, new in `policy.ts`, replaces `client_opens`. It holds when:
- the person is active and its company verified with its papers in (`needPapers`, as today);
- the company is not suspended;
- one of:
  - a trading company with profile importer opens for itself (any flow);
  - a broker opens for a client with an active appointment, or for a client it invites by e-mail (the appointment pending; FIL-019);
  - a trading company with profile forwarder opens for a company it names, on Sila or by e-mail, which is not a broker, bank or government body;
- the flow is enabled.

There is no restriction by flow: a forwarder may open a re-export it books outbound, linking to an entry file it is on, or entering the entry outside Sila.

Importer confirmation:
- When `opener.org` ≠ `importer`, the file waits for the importer:
  - `confirmFile(file)`: rule `canConfirmFile`, a person of the importer;
  - `declineFile(file, reason)`: same rule.
- Until it confirms, the importer's own acts wait: releasing documents to customs, consenting to sharing, signing an appointment, self-clearing, linking its other files.
- The opener collects documents, plans legs and sends request links.
- A broker with an active appointment acts as its appointment allows, as today.
- An importer not on Sila gets an e-mail with a link to register and confirm (the `inviteClient` path).

`amends()` (`policy.ts:599`) grows:
- a forwarder opener amends carriage legs and the documents it asked;
- a broker opener amends while it is the declarant with an active appointment (as today for a broker that opened the file).

Notices:
- `file.openedFor` to the importer;
- `file.confirmed` and `file.declined` to the opener.

Audit: `audit.createShipment.openedFor` (exists, `actions.ts`).

**Screens and controls.**
- Entry points:
  - "New file" / "ملف جديد" in the trade workspace, for importers and forwarders;
  - "New file for a client" / "ملف جديد لعميل" in the broker workspace.
- The importer's Home: card "Files opened for you" / "ملفات فُتحت لكم", one row per file (opener, goods, route), buttons "Confirm" / "تأكيد" and "Not our shipment" / "ليست شحنتنا" (reason required, 500 characters).
- Until confirmed, the file header says "Waiting for <importer> to confirm" (catalogue `file.awaitingConfirm`), with the opener's actions only.

**Edge cases.**
- **The importer declines.** The file stays the opener's, marked declined. The opener corrects the importer (`correctDetails`) or cancels. The fee is not refunded (FIL-014).
- **A broker without an appointment.** Refused: "Appoint first, or invite the client".
- **A forwarder names a broker or bank as importer.** Refused: "Name the company that owns the goods".
- **Two openers open the same shipment** (forwarder and broker). Both files exist. `duplicate`, generalised from the existing duplicate check (`CHECK.duplicate`, `engine.ts:1754`), flags the same bill of lading on two files, and the importer cancels one on confirming.

**Legal basis.**
- Scope §5.
- GCC Common Customs Law Arts. 110–111: the owner declares or authorises its broker (legal.md; cited in `types.ts:1158`).

**Size.** M. **Dependencies.** FIL-014, FIL-019, DEC (appointments), GOV (notices). **Phase:** Core.

**Acceptance.**
- In every walk, a file opened by a broker or forwarder is either confirmed before any document is released to customs, or the release was made by a declarant under an active appointment that consents to sharing.
- Walks: every flow × opener role.
- Live suite: `e2e-live/opened-for.cjs`.

---

## FIL-014 · One fee per file, paid by the opener

**Purpose.** Whoever opens the file pays one fee for it, whatever the flow and however many legs (scope §9).

**Who.** The opener's company account (GOV billing).

**Today in the code.**
- `fileFee`, `chargeFile` and `payerOf` (`web/src/lib/sila/billing.ts:21–43`).
- The payer is the importer where it is on Sila, else the opener (`billing.ts:33`).
- The charge is made at the end of `createShipment` (`actions.ts:1281`).
- Free files are counted; there is no refund on closing.
- Amounts are thousandths; top-ups are KNET or card (`types.ts:1533–1546`).
- **Verdict: configure.** `payerOf` becomes the opener always; amounts in fils of the dirham; the fee is data.

**Mechanism.**
- `payerOf(st, importer, opener) = opener`. Scope §9: whoever opens the file pays for it.
- One charge per file id, at opening: `{ id: "FEE-<file>", org: opener, kind: "file", amount, balance, shipment, flow }`.
- No charge for a leg, a declaration, a security, an obligation, a link or the importer's confirmation.
- A re-export file is charged: it is its own file.
- A split child is charged or not as the owner decides (open question 1). The design charges nothing for it, pending that decision.
- The fee and the free files are deployment data (`env.billing`). The price is AED 100 per file (SCOPE §9, confirmed by the owner on 25 December 2026); GOV-036 charges it.
- The MPCI filing charge per bill of lading is CAR's, not this.
- Short of balance, the draft is kept and the last step offers a top-up (as today; GOV).

**Screens and controls.**
- The wizard's last step, "Review and open" / "المراجعة والفتح":
  - the line "File fee: AED 100, paid by <your company>" (catalogue `billing.fileFee`, values typed);
  - the balance line;
  - button "Open the file and pay" / "فتح الملف والدفع", or "Top up" / "شحن الرصيد" when short.
- The statement in Settings → Billing (GOV) lists each file charge with its flow.

**Edge cases.**
- **The opener is not the importer.** The importer is never charged, even after confirming.
- **A file deleted untouched.** No refund (as today, `billing.ts:4–6`).

**Legal basis.** Scope §9.

**Size.** S. **Dependencies.** GOV (billing, AED), FIL-013. **Phase:** Core.

**Acceptance.** In every walk, each file id has exactly one file charge, on the opener's account. No other command writes a file charge.

---
## FIL-015 · The opening wizard: structure, steps and defaults

**Purpose.** One wizard opens every flow. It asks only what the answers so far make relevant, and shows what each answer switches on before the file opens: legs, declarations, documents, obligations, securities and the fee.

**Who.** The opener, in the trade workspace (importer, forwarder) or the broker workspace.

**Today in the code.**
- `wizardModel` (`web/src/lib/sila/wizard-page.ts:80–258`) has five steps: supplier, goods, deal, transport, broker (`wizard-page.ts:29`).
- The form is `WizardForm` (`wizard-page.ts:36`), drawn by `components/sila/new-shipment.tsx`.
- The draft is kept in the browser until the file opens (`lib/drafts.ts`).
- The checklist preview is built in sections by layer (`wizard-page.ts:212–228`).
- **Verdict: generalise.** The page model stays the one source the form, walks and tests read; the steps change.

**Mechanism.**

The steps:

| # | Step | EN / AR | Shown for | What it settles |
|---|---|---|---|---|
| 1 | Flow | What is this shipment? / ما نوع هذه الشحنة؟ | All | `flow` |
| 2 | Owner | For which company? / لأي شركة؟ | Broker or forwarder openers | `importer` (FIL-013) |
| 3 | Goods and parties | Goods and parties / البضاعة والأطراف | All; content by flow (FIL-016 to FIL-018) | Lines, supplier or buyer or counterparty, links |
| 4 | Route | Route / المسار | All | Places, legs, `end`, `units` |
| 5 | Deal | Deal / الصفقة | `import`, `bonded` with a seller abroad | Payment, Incoterms rule, bill, financing (as today) |
| 6 | Clearance | Clearance / التخليص | All | Declarant and importer code per administration, sharing (FIL-019) |
| 7 | Deposits | Deposits and guarantees / التأمينات والضمانات | Only where a derived security is `required` | Kind per security (FIL-008) |
| 8 | Review and open | Review and open / المراجعة والفتح | All | Preview, fee, open |

The model returns, for each step, `ok`, its fields and the reasons a step is not done.

The preview is on every step, in the right column:
- the route as legs, each with its administration and procedure;
- the declarations expected;
- the checklist by section (as today, with a section per leg where documents differ);
- the obligations expected, with their periods (not yet dates);
- the securities expected, with Sila's estimates labelled "estimate";
- the fee.

Flow choices (step 1):

| Option | EN | AR | Hint (catalogue) |
|---|---|---|---|
| `import` | Import for home use | استيراد للاستهلاك المحلي | "Goods from abroad, cleared where they land" |
| `bonded` | Bonded transfer between emirates | نقل بالعبور (الترانزيت) بين الإمارات (AR to confirm) | "Landed in one emirate, cleared in another or in a free zone" |
| `reexport` | Re-export | إعادة التصدير | "Foreign goods leaving the UAE from a free zone, a bonded store or after import" |
| `zone` | Free-zone move | نقل بضائع المنطقة الحرة (AR to confirm) | "Between a free zone and the mainland, or between free zones" |

Flows that are not enabled are not shown.

Defaults:

| Field | Default | Why |
|---|---|---|
| `flow` | None: always chosen | It decides everything after |
| Mode | None | As today: never assumed |
| Cleared where they land | Yes | The common case for an import |
| Load | None, asked by sea | RAK Circular 3/2026 depends on it |
| Sharing with each administration's pre-arrival desk | On, per administration | As today (`emptyForm().share = true`, `wizard-page.ts:75`) |
| Declarant | The appointed broker, where exactly one is active and licensed in that administration; else none | As today for one appointed broker (`wizard-page.ts:104`) |
| Security kind | The administration's first allowed kind for the procedure (RUL) | The usual one (deposit) |
| Auto-release | Off | As today |
| Currency | The supplier's invoice currency, else USD | As today (`emptyForm`) |

Controls on every step:

| Control | EN | AR | State |
|---|---|---|---|
| Button | Back | رجوع | Hidden on step 1 |
| Button | Next | التالي | Disabled with the step's first reason |
| Link | Save and leave | حفظ ومغادرة | Always; the draft is kept |
| Button (last step) | Open the file and pay | فتح الملف والدفع | Disabled with the first open reason of any step |
| Button (last step, short) | Top up | شحن الرصيد | When the balance is short |

`createShipment` takes the new arguments as one object:
- `flow`, `end`, `legs`, `links`, `buyer`, `counterparty`, `units`;
- `declarants: { admin, org, as }[]`;
- `share: { admin, on }[]`;
- `securities: { id, kind }[]`;
- `importer`, for broker and forwarder openers;
- the existing fields (`registry.ts:158–175`).

The server derives legs, declarations, obligations and securities again from the rules. It refuses a submitted set that differs, so the preview and the file never disagree.

**Edge cases.**
- **The flow changes on step 1** after later steps were answered. Answers that do not apply to the new flow are dropped, and a line says which.
- **The draft is older than a rules release.** Re-derived on load. Anything no longer valid is marked.

**Legal basis.** Scope §3, §5, §9.

**Size.** L: page model, eight steps, preview, the form, catalogue messages for every question, walks reading the model, live suites per flow.

**Dependencies.** FIL-002, FIL-004 to FIL-008, FIL-013, FIL-014, FIL-016 to FIL-019. UXD (layout). **Phase:** Core.

**Acceptance.**
- For every pair of wizard choices (`combos.ts`), the file that opens has exactly the legs, declarations, checklist, obligations and securities the preview showed.
- Live suite: `e2e-live/new-file-<flow>.cjs`, for the four flows in both languages.

---

## FIL-016 · Wizard branch: import and bonded transfer

**Purpose.** Ask where the goods land and where they are cleared, and from that build the route. A shipment landed in one emirate and cleared in another becomes a bonded transfer.

**Who.** The opener.

**Today in the code.**
- The supplier, goods, deal and transport steps (`wizard-page.ts:80–258`): supplier and origin, 12-digit codes, mode, post, Incoterms rule, payment, bill.
- One post per mode (`wizard-page.ts:153–156`).
- **Verdict: generalise.** The supplier, goods and deal steps stay as they are, with the UAE tariff (RUL). Route is new.

**Mechanism.** The route step's questions, in order:

| # | Question (EN / AR) | Field | Options | Shown when | What the answer switches on |
|---|---|---|---|---|---|
| R1 | How do the goods travel? / كيف تُنقل البضاعة؟ | `mode` | Sea, air, land | Always | Places offered; MPCI and advance filings by sea (CAR) |
| R2 | Where do they land in the UAE? / أين تصل إلى الدولة؟ | `legs[0].to` | Places of the mode's kinds, grouped by emirate | R1 | The first leg; the first administration; the first-entry rules (RUL) |
| R3 | Load / نوع الشحنة | `units.load` | Full containers (FCL) / حاويات كاملة; Part load (LCL) / شحنة جزئية; Bulk / سائبة; Loose / بضائع عامة | By sea | Route rules that depend on it (RAK FCL only) |
| R4 | Are they cleared where they land? / هل تُخلَّص حيث تصل؟ | — | Yes / No | R2 | No → step R5, and the flow shows as Bonded transfer |
| R5 | Where are they cleared? / أين تُخلَّص؟ | `end`, final place | A place in another emirate (a port, an inland depot, the mainland), a free zone, a customs warehouse | R4 = No | `end`: home use, zone entry or warehouse entry; the destination administration |
| R6 | Route offered / المسار المقترح | `legs[1..]` | The route patterns RUL has for that landing place → destination, each with cover, seals and security; or "Another route" (legs entered by hand) | R5 | Bonded legs, their declarations and securities |
| R7 | Does the consignee hold an importer code in <landing administration>? / هل لدى المستورد رمز مستورد في <...>؟ | (read from the account, DEC) | Shown as read; "Add a code" if none | R6, where the pattern needs one | A double-bonded route where RUL offers one for a consignee without the code |

Route patterns, as RUL data with the source of each. Sila offers them; the parties choose:

| Landing → destination | Pattern | Cover and seals | Security | Source |
|---|---|---|---|---|
| Khor Fakkan or Fujairah → Jebel Ali (Dubai) | One bonded leg; the bill of lading must show Jebel Ali; DP World handles the manifest integration | To confirm with Dubai Customs and SPCFZA | To confirm | Dubai CN 03/2026 (brokers.md, ports.md §10) |
| Khor Fakkan → Sajaa ICD → Jebel Ali or Abu Dhabi | Two bonded legs ("double-bonded"), for consignees not registered in Sharjah | To confirm with SPCFZA and Gulftainer | To confirm | Maersk update, 23 Nov 2026 (free-zones.md) |
| Fujairah Terminals → Khalifa Port (Abu Dhabi) | One bonded leg, starting automatically, sealed by Fujairah Terminals, truck or rail by Noatum; a one-time manifest at the discharge port | `cover: "carrier"`, `sealedBy: "terminal"` | To confirm | AD Ports FAQ (ports.md §6) |
| Khor Fakkan → Khalifa Port | One bonded leg, on request through the line, unsealed | `cover: "carrier"`, `sealedBy: "none"` | To confirm | AD Ports FAQ (ports.md §6) |
| Khor Fakkan or Fujairah → RAK (Hutchison Ports RAK) | One bonded leg, full containers only; no paperwork or deposit at the discharge port; the line told 24 h before arrival to change the place of delivery. Part loads pay a cash deposit or full duty at entry | `cover: "carrier"` | `none_required` for FCL; for LCL a cash deposit, or the file is cleared at entry | RAK Circular 3/2026 (ports.md §3, free-zones.md) |
| Khor Fakkan, cargo bound for Ajman | Cleared in Sharjah since 15 Dec 2026; inland delivery to Ajman excluded | — | — | Gulftainer advisory GT/26/036, reported by Maersk (ports.md §1) |

Rules the branch applies, each with a catalogue message:
- **A part load to RAK** (R3 = LCL, destination RAK, through Khor Fakkan or Fujairah). The pattern is not offered. R6 says "Part loads pay a cash deposit or the full duty at entry", and offers "Clear where they land" or "Cash deposit".
- **Ajman-bound cargo landing at Khor Fakkan.** R5 offers Sharjah, and says why.
- **No importer code in the landing administration.** A pattern that clears or declares there needs one. R7 offers the double-bonded pattern where RUL has it, or "Add a code" (DEC).

The goods step for both flows: as today, with the UAE tariff's 12-digit lines (RUL) and its bans (RUL), and with the boycott rule reversed (scope §6).

The deal step for both flows: as today: payment, the collection's terms, the Incoterms rule, the bill, financing. The bank set applies; the seller's bank is set aside (scope §5).

**Screens and controls.**
- The route step shows the legs as a vertical list as they are built: from → to, the administration, the procedure.
- Each pattern is a radio card with its one-line description and its source notice.
- "Another route" / "مسار آخر" opens a leg editor with fields from, to, mode, cover (with a declaration / carried under the line's manifest / not declared), sealed by (customs / the terminal / not sealed).
- Errors inline. Empty: "No route Sila knows from <landing> to <destination>: enter the legs".

**Edge cases.**
- **The landing place changes later** (a different port of discharge on the bill of lading). FIL-033: the route is recomputed; legs already departed stay.
- **The destination administration's route rule changes by notice** while the file is open. Open legs keep their pattern. The wizard offers the new one for new files.

**Legal basis.** As in the pattern table; legal.md, "Movement between emirates".

**Size.** M. **Dependencies.** FIL-015, FIL-004, RUL (patterns, places, routing notices), DEC (importer codes), CAR. **Phase:** Core.

**Acceptance.**
- Every route pattern in the pack is opened by some walk.
- The RAK part-load rule and the Ajman rule each refuse their pattern in every walk that meets them.

---

## FIL-017 · Wizard branch: re-export

**Purpose.** Open a re-export as its own file, linked to the file or entry that brought the goods in, with the goods and quantities taken from it, the buyer abroad and the exit route.

**Who.**
- The source file's importer side, the importer or its broker.
- A forwarder on the source file, or one entering an entry made outside Sila.

**Today in the code.** Nothing: export and re-export are not possible (code-workflows.md). **Verdict: new.**

**Mechanism.** Goods and parties step:

| # | Question (EN / AR) | Field | Options | Shown when | Switches on |
|---|---|---|---|---|---|
| X1 | Where did the goods come in? / كيف دخلت البضاعة؟ | `links[0]` | "On a Sila file" / "على ملف في صلة": a list of the actor's files with a balance, ended in a free zone, a customs warehouse or home use. "Before Sila" / "قبل صلة": the external entry form (FIL-010) | Always | The source; the lines offered; its administration |
| X2 | Which goods, and how many? / أي بضاعة وكم؟ | `lines` | The source's lines, each with its balance; a quantity per line | X1 | `balance` (FIL-011) |
| X3 | Where are they now? / أين هي الآن؟ | `legs[0].from` | Defaults to the source's end place; any zone, warehouse or mainland place | X1 | The source administration (where the re-export is declared) |
| X4 | Who buys them? / مَن المشتري؟ | `buyer` | Name, country, address; or a company on Sila | Always | Screening (sanctions, EOCN: RUL); the destination ban check |
| X5 | Where do they go? / إلى أين تذهب؟ | `destination` | A country | Always | GCC destination → X8; bans (RUL: the Iran suspension of 18–19 Aug 2026, pains.md) |

Route step:

| # | Question | Field | Options | Shown when | Switches on |
|---|---|---|---|---|---|
| X6 | How do they leave? / كيف تغادر؟ | `mode` | Sea, air, land | Always | Exit places offered |
| X7 | Where do they leave the UAE? / من أين تغادر الدولة؟ | exit leg `to` | Exit places of the mode, grouped by emirate | X6 | Exit in the source administration: one exit leg. Elsewhere: a transit leg, with its security, then the exit leg (RAK free-zone firms exporting through Fujairah receive transit declarations; Fujairah Customs issues the final export declaration and needs a Fujairah code: Notice 9/2026 as cited by RAKEZ, free-zones.md) |
| X8 | Into a GCC State: the whole consignment, or part? / إلى دولة خليجية: الشحنة كاملة أم جزء منها؟ (AR to confirm) | `gccSplit` | Whole / Part | X5 is a GCC State | Part → a statistical declaration where the administration has one (RAK manual); whole → moves sealed with a copy of the declaration (GCC union rules, free-zones.md §1). To confirm per administration |
| X9 | Does the buyer need a re-export certificate of origin? / هل يحتاج المشتري شهادة منشأ لإعادة التصدير؟ | `asked` | Yes / No | Always | Adds the chamber's certificate (RUL document) to the checklist, from the exporter of record |

Deal step: none, as the seller's bank is set aside. The invoice currency and the Incoterms rule are asked on the goods step, for the sheet (DEC).

Deposits step: the re-export security, by the source administration's rule:
- Sharjah: 5% in cash or by cheque, valid 6 months;
- Dubai: none for exports out of JAFZA, Dubai Logistics District and DAFZ under CN 18/2026, or the Virtual Stock Guarantee where the company is eligible;
- others: to confirm.

**Screens and controls.**
- X1 is a two-option card. The file list shows file number, goods, the end place and the balance. Search by file number or goods.
- X2 is a table: line, code, description, came in, left, quantity to re-export (number field, unit fixed to the source's).
- Disabled "Next" reasons: "Pick at least one line", "More than is left of line 3".

**Edge cases.**
- **The source has no balance left.** It is not listed. A note says "Files with nothing left aren't shown".
- **Goods imported for home use and later re-exported.** Allowed: `entered_by` a `home_use` file. Any duty refund on it is not in scope; Sila records only.
- **A banned destination or buyer.** The file does not open. The ban's reason and law are shown (as today for barred goods, `actions.ts`, `fullBanAt`).

**Legal basis.**
- Scope §3 and §9.
- Dubai CN 18/2026, Sharjah's re-export page, RAK Notice 9/2026 and the RAK manual (free-zones.md §2–3; sharjahcustoms.gov.ae, read 24 Dec 2026).

**Size.** M. **Dependencies.** FIL-010, FIL-011, FIL-015, FIL-022, RUL (bans, exit places, GCC rules), DEC. **Phase:** Core.

**Acceptance.** Every walked re-export has its link, its lines within balance, and an exit leg to a UAE exit place. Every GCC-destination walk takes the whole or part branch.

---

## FIL-018 · Wizard branch: free-zone moves

**Purpose.** Open a move between a free zone and the mainland, or between free zones, including across emirates.

**Who.** The zone company, or the mainland company that takes or sends the goods; its broker; a forwarder.

**Today in the code.**
- Nothing.
- `freeZone` on a company (`types.ts:98`) and on the file's origin (`types.ts:948`) mean a free zone abroad. Their meaning is the opposite of a UAE zone move (code-screens.md risk 3).
- **Verdict: new.**

**Mechanism.** Questions:

| # | Question (EN / AR) | Field | Options | Switches on |
|---|---|---|---|---|
| Z1 | From / من | `legs[0].from` | A free zone or the mainland of an emirate | — |
| Z2 | To / إلى | final place | A free zone, the mainland of an emirate, or "Abroad" (opens the re-export branch, FIL-017, with the source zone as X3) | The move type below |
| Z3 | The other company / الشركة الأخرى | `counterparty` | On Sila, or by name, licence number and zone | Screening; party on the file if on Sila |
| Z4 | Goods / البضاعة | `lines` | From the tariff, or from a linked entry file (zone stock that came in on a Sila file: FIL-010) | Balance where linked |

Move types, derived from Z1 and Z2:

| Move | Procedure(s) | Legs | Security | Source |
|---|---|---|---|---|
| Zone → mainland | `zone_out` + `home_use` at the zone's customs (duty and VAT: RUL) | One move leg | None for home use | GCC Common Customs Law Arts. 85, 88 (RAK manual); flow table (free-zones.md §7) |
| Mainland → zone | `zone_in` ("export to free zone" in RAK practice) | One move leg | None | Flow table: RAK AED 50 + AED 20 (free-zones.md §7) |
| Zone → zone, same emirate | `zone_to_zone` (Dubai: "FZ Transit between Dubai based FZ"; Ajman: internal transfer between FZ companies) | One move leg | Deposit or VSG as the rule says; closes on arrival | free-zones.md §2, §7 |
| Zone → zone, across emirates | `zone_out` + `transit` at the origin, then `zone_in` at the destination | A transit leg | Deposit, 5%; RAK certificate return 30 days; Sharjah one month | free-zones.md §1, §7 |

The free-zone move is a domestic regime in Sila: no seller abroad, no MPCI, no deal step. Duty, VAT and their exemptions are RUL's; the rule is reversed, not inherited (scope §6).

**Screens and controls.**
- Z1 and Z2 are place pickers (kinds: zone, mainland).
- The move type is shown under them in one line, with the procedures by each administration's name.
- Empty or disabled reason: "From and to are the same place".

**Edge cases.**
- **A counterparty whose zone licence on its account differs from Z1.** Warn: "<company>'s licence on Sila is in another zone". The administration decides.
- **Zone → mainland of another emirate.** That is a transit leg to that emirate, then home use there. Offered as two legs.

**Legal basis.** As in the table. Scope §3 and §6.

**Size.** M. **Dependencies.** FIL-015, FIL-023, RUL (zones, duty and VAT on zone moves), DEC. **Phase:** Core.

**Acceptance.** Every move type is walked. Each walk's legs and procedures match the table above.

---

## FIL-019 · Clearance set-up per administration at opening

**Purpose.** For each administration where the file will have a declaration, settle who declares (a broker, or the importer itself), under which importer code, and whether that administration's pre-arrival desk may see the file.

**Who.** The opener. The importer's own choices (self-clearance, consent) wait for its confirmation where another company opened the file.

**Today in the code.**
- The broker step (`wizard-page.ts:86–118`): an appointed broker, one invited and awaited, one signed now, by e-mail, later, or the clearance left to a forwarder, line or supplier (`clearance`, `types.ts:1161`).
- One consent to the single customs (`share`).
- A broker is always required (code-workflows.md assumption 7).
- **Verdict: new**, on the existing broker step.

**Mechanism.** For each administration in `authorities` that holds a declaration:

| Question (EN / AR) | Field | Options | Default | Rule |
|---|---|---|---|---|
| Who declares in <admin>? / مَن يقدّم البيان في <...>؟ | `declarants[admin]` | An appointed broker licensed there (DEC); "We declare ourselves" / "نقدّم البيان بأنفسنا" (self-clearance, DEC); "Decide later" / "لاحقاً"; the existing options (invite by e-mail, leave it to the forwarder, line or supplier) | The one appointed broker licensed there; else none | A broker not licensed in that administration is not offered. A self-declaring importer needs its code there |
| Importer code in <admin> / رمز المستورد في <...> | read from the account (DEC) | Shown; "Add a code" | — | Missing → a warning. For the landing administration on a bonded route, FIL-016 R7 |
| Let <admin> customs see the file before arrival / السماح لجمارك <...> بالاطلاع على الملف قبل الوصول | `share[admin]` | On / Off | On | The importer's consent (FIL-038); a broker or forwarder opener's answer waits for the importer's confirmation |

- One broker may declare in several administrations (one desk across emirates: DEC).
- Each administration may have its own: RAK and Fujairah require their own approved broker (brokers.md).

**Screens and controls.**
- One block per administration, titled by its name ("Dubai Customs" / "جمارك دبي"), in the order of the legs.
- Disabled "Next" reasons: "Choose who declares in Sharjah, or Decide later".

**Edge cases.**
- **"Decide later".** The file opens. The declaration's prepare step waits, with a step "Name who declares in <admin>" on the importer's Overview.
- **A broker's licence there lapses before filing.** DEC's licence check holds the approval.

**Legal basis.**
- GCC Common Customs Law Art. 110 (self-clearance), Art. 113 (the director general decides brokers and offices) (legal.md).
- Scope §5: codes and cards per emirate.
- brokers.md: Sharjah code AED 125 new and AED 25 renewal; RAK requires a RAK code even of a Dubai-licensed importer; Fujairah requires a Fujairah code and a Fujairah-approved broker.

**Size.** M. **Dependencies.** DEC (identities, appointments, self-clearance), FIL-038. **Phase:** Core.

**Acceptance.** Every declaration on every walked file has a declarant before it is prepared. A self-clearance declaration is never approved for an importer without a code in its administration.

---

## FIL-020 · Flow 1: import for home use

**Purpose.** Goods from abroad, landed and cleared for home use in one administration, followed by the obligations after filing until the file closes.

**Who.** Importer, supplier, forwarder, line and agent, declarant, importer's bank, the landing administration (GOV).

**Today in the code.**
- The whole import as built: checklist by layers, document checks, request links, release, bank set, declaration sheet, the broker's two-step approval (code-core.md, code-workflows.md).
- It stops at the declaration (ADR 0024).
- **Verdict: generalise.** The import keeps everything it has. It gains the UAE's rules (RUL), the declaration per administration (DEC) and the after-filing steps.

**Mechanism.** File status, derived (FIL-031):

| Status | EN / AR | Holds while |
|---|---|---|
| `preparing` | Preparing / قيد التجهيز (sub-states as today: collecting, needs correction, held, ready) | The home-use declaration is not filed |
| `declared` | Declared / قُدّم البيان | Filed, not released |
| `released` | Released / أُفرج عنها | Released; no obligation or security open |
| `after_filing` | Deadlines open / مواعيد قائمة | Released, with an obligation or security open |
| `closed` | Closed / مغلق | Closed |
| `cancelled` | Cancelled / ملغى | Cancelled |

Step plan per party (each step is an act in `workflow/acts.ts`, with its order in `workflow/flows.ts`):

| # | Step | Party | Recorded with | After |
|---|---|---|---|---|
| 1 | Open the file, pay the fee | Opener | File id; charge | — |
| 2 | Confirm the file | Importer (if another opened it) | — | 1 |
| 3 | Answer the order; send the proforma, then the commercial documents | Supplier | Documents (as today) | 1 |
| 4 | Book; send the bill of lading or air waybill; file MPCI by sea | Forwarder or line (CAR) | Documents; MPCI response (CAR) | 3 |
| 5 | Advance filings (UCI, ACI) | Line or forwarder (CAR) | Their references (CAR) | 4 |
| 6 | Attest each invoice of AED 10,000 or more with MOFA | Importer or declarant | eDAS reference (FIL-026) | The invoice in (`canBeEarly`) |
| 7 | Issue the delivery order (recorded) | Agent (CAR) | DO number | Arrival notice |
| 8 | Prepare and approve the declaration | Declarant (DEC) | — | The sheet's documents in |
| 9 | File it in the administration's system; record the number | Declarant | Number, printout | 8 |
| 10 | Record the examination, if any, and the release | Declarant, importer, or the administration's officer | Release reference | 9 |
| 11 | Send the supporting documents within the deadline | Declarant | Submission reference (FIL-027) | 9 |
| 12 | Record the duty paid, as customs asked it | Declarant or importer | Customs' receipt reference (DEC) | 9 |
| 13 | Close the file | Importer, declarant or opener | Closure | Nothing open (FIL-032) |

Checklist, from RUL's requirements. The ones this flow always brings:

| Document | From | Due |
|---|---|---|
| Commercial invoice | Supplier | Before arrival |
| Packing list | Supplier | Before arrival |
| Certificate of origin | Supplier | Before arrival, where a preference is claimed or RUL requires it |
| Bill of lading / air waybill / road consignment note | Forwarder or line | On shipment |
| Delivery order | Agent | Before the declaration |
| Invoice attestation (MOFA) | Importer | 14 days (FIL-026) |
| Agency permits and certificates | By RUL's requirements | By RUL |

Checks: the existing generic checks, the generalised place check (`place`), `mofa.needed`, `decl-number`, `declarant` (FIL-024).

Obligations: MOFA attestation, supporting documents (where the administration has the rule), duty paid recorded (DEC's step, shown in the same list).

**Screens and controls.**
- Overview: before filing, the existing lead step and step list. After filing, the step list "After the declaration" (FIL-006).
- Route card: one carriage leg, the landing place, the declaration.
- Documents and Customs tabs as today, per administration (FIL-038).

**Edge cases.**
- **Release recorded with obligations open.** Status "Deadlines open", with the next due named on the header.
- **The importer closes before release** (goods abandoned). FIL-032's closure with open items.

**Legal basis.**
- GCC Common Customs Law (FD 15/2022); 5% duty (FL 19/2002); the 12-digit tariff (CR 119/2024) (legal.md).
- Dubai sea flow: MPCI → ACI → DO → bill of entry in Mirsal 2 → release → MOFA within 14 days → supporting documents within 30 days (brokers.md).

**Size.** M, on top of RUL, DEC and the shared items.

**Dependencies.** FIL-001 to FIL-008, FIL-026, FIL-027. RUL, DEC, CAR. **Phase:** Core.

**Acceptance.** Every import walk reaches `closed`, or `cancelled` with its reason, with every obligation and security settled or listed. The existing journey suites, re-based on the UAE pack, pass under this flow.

---

## FIL-021 · Flow 2: bonded transfer between emirates

**Purpose.** One shipment with several legs: landed at one administration's port, moved under bond to another administration (sometimes through an inland depot), and cleared or entered into a zone there. Each administration has its own declaration where a trader declares; seals and time limits run on each leg; the proof of arrival closes each leg.

**Who.**
- Importer, supplier, forwarder, line and agent.
- The declarant in each administration.
- Haulier or bonded operator (CAR).
- The landing and destination administrations (GOV).

**Today in the code.**
- Nothing that moves goods between offices. The file models only the far end of a GCC transit (`transit`, `types.ts:1018`; ENTRYDECL).
- The place check requires the bill's port of discharge to equal the file's post (`engine.ts:1947–1964`), so "discharged at Khor Fakkan, declared at Jebel Ali" fails it by design (code-core.md risk 1).
- **Verdict: new.**

**Mechanism.** File status (FIL-031):

| Status | EN / AR | Holds while |
|---|---|---|
| `preparing` | Preparing / قيد التجهيز | No bonded leg departed |
| `in_transit` | In transit / قيد العبور | A bonded leg departed, not arrived |
| `at_destination` | At destination / وصلت إلى الوجهة | The last bonded leg arrived; the final declaration not filed |
| `declared` | Declared / قُدّم البيان | The final declaration filed |
| `released` | Released / أُفرج عنها (home use) · Entered the free zone / دخلت المنطقة الحرة (zone entry) | Released or entered; nothing open |
| `after_filing` | Deadlines open / مواعيد قائمة | Released, with an obligation or security open |
| `closed`, `cancelled` | as FIL-020 | |

Each leg runs its own state machine (FIL-004).

Step plan per party, the pattern "Khor Fakkan → Jebel Ali, cleared in Dubai":

| # | Step | Party | Recorded with | After |
|---|---|---|---|---|
| 1 | Open, pay | Opener | — | — |
| 2 | Commercial documents | Supplier | Documents | 1 |
| 3 | Bill of lading showing Jebel Ali as the place of delivery (Dubai CN 03/2026); MPCI; UCI within 2 h of leaving the last port | Line, forwarder (CAR) | Documents; references | 2 |
| 4 | Delivery order (recorded) | Agent (CAR) | Number | Arrival |
| 5 | Transit declaration at the landing administration, where a trader declares the leg | Declarant there | Number | 3, 4 |
| 6 | Lodge the security, where the rule needs one | Declarant | Customs' reference | 5 |
| 7 | Record seals; record departure | Declarant or haulier | Seals; moment | 5, 6 |
| 8 | Record arrival at the destination office | Declarant or haulier; the destination's officer optional | Moment; seals intact | 7 |
| 9 | Record the proof of arrival | Declarant | Endorsement reference; exit/entry certificate | 8 |
| 10 | Final declaration at the destination (home use or zone entry); record number and release | Declarant there | Numbers; release reference | 8 |
| 11 | Settle the transit declaration; claim and record the refund | Declarant | Settlement reference; refund reference (FIL-030) | 9 |
| 12 | MOFA attestation, supporting documents (home use) | Importer, declarant | References | 10 |
| 13 | Close | Importer, declarant or opener | — | Nothing open |

Other patterns change steps 5 to 9:
- **Double-bonded via Sajaa:** steps 5 to 9 twice, the first leg ending at Sajaa ICD.
- **Fujairah → Khalifa Port:** step 5 is `recordLegAuthorised` with the terminal's reference, step 6 is none, step 7 has terminal seals.
- **Khor Fakkan → Khalifa Port:** authorised on the line's request, unsealed.
- **To RAK (full containers):** authorised, no security, with the line's 24 h notice to change the place of delivery as an obligation on the carrier (CAR).

Checklist: the import's, plus:

| Document | From | Due | Source |
|---|---|---|---|
| Bill of lading naming the port of discharge and the place of delivery | Line | On shipment | CN 03/2026; flow table (free-zones.md §7) |
| Transit declaration (per trader-declared leg) | Declarant | Before departure | Sharjah transit page; free-zones.md |
| Exit/entry certificate / شهادة خروج ودخول | Declarant, endorsed by the destination office | At arrival | Sharjah transit page ("شهادة دخول وخروج"); Dubai CN 18 ("شهادة خروج ودخول") |
| Deposit receipt or guarantee | Declarant | Before departure | Sharjah: 5% cash or cheque |
| Certificate of origin | Supplier | Before arrival, for goods not of GCC origin | Sharjah transit page (non-GCC) |

Checks: `place`, `place-of-delivery`, `seals`, `units`, `transit-time`, `icode.present`, `declarant`, `fcl-only`, `route-notice` (FIL-024).

Obligations (FIL-025): the transit limit per leg (Dubai 90 days under CN 05/2026; others to confirm); the deposit's validity (Sharjah one month); RAK's certificate return within 30 days and leave-within 72 hours; proof of arrival; the refund claim; and the home-use ones on the final declaration.

**Screens and controls.**
- Route card: one card per leg (FIL-004).
- Overview lead step: the next leg act ("Record departure from Khor Fakkan", "Record arrival at Jebel Ali"). After the final filing, the after-the-declaration list.
- Deposits and deadlines tab: the leg's transit limit and the deposit.

**Edge cases.**
- **A leg overdue.** Shown; what the authority does is recorded (FIL-006, FIL-008).
- **Diversion to another emirate in transit** (destination change: DO churn, pains.md). `divertLeg` creates the new leg. The bill of lading amendment is CAR's, and its cost is the line's to charge.
- **The consignee gets a Sharjah code mid-route.** The second leg of a double bond may be dropped if it has not started; the route is recomputed (FIL-033).

**Legal basis.**
- Scope §3.
- Legal.md, "Movement between emirates".
- Dubai CN 03/2026 and CN 05/2026; Maersk 23 Nov 2026; AD Ports FAQ; RAK Circular 3/2026; Gulftainer GT/26/036 (ports.md, free-zones.md, brokers.md).
- Sharjah transit page (read 24 Dec 2026).

**Size.** L. **Dependencies.** FIL-004, FIL-005, FIL-008, FIL-016, FIL-024, FIL-028. CAR, DEC, RUL. **Phase:** Core.

**Acceptance.**
- Every pattern is walked to closure, with each turn (seal mismatch, overdue, diversion, partial refund).
- The generalised place check passes on every pattern's correct documents and fails on a bill naming another place of delivery.

---

## FIL-022 · Flow 3: re-export of foreign goods

**Purpose.** Foreign goods leave the UAE from a free zone, a customs warehouse or after import, on their own file, linked to the file that brought them in, until the proof of exit is recorded and the deposit refunded.

**Who.**
- The exporter of record (`importer` field) and its declarant at the source administration.
- Forwarder, line, haulier (CAR).
- The buyer abroad (named, not a party by default).
- The source and exit administrations (GOV).

**Today in the code.** Nothing; the code models only the arriving side of goods re-exported from a GCC port (`types.ts:942`, `origin.from`). **Verdict: new.**

**Mechanism.** File status (FIL-031):

| Status | EN / AR | Holds while |
|---|---|---|
| `preparing` | Preparing / قيد التجهيز | The re-export declaration is not filed |
| `declared` | Declared / قُدّم البيان | Filed; the goods have not left the source place |
| `in_transit` | In transit / قيد العبور | A transit leg to the exit office departed, not arrived |
| `exited` | Left the UAE / غادرت الدولة (AR to confirm) | The exit leg departed (on board, flown, crossed); the proof not recorded |
| `proven` | Proof of exit recorded / سُجّل إثبات الخروج (AR to confirm) | Proof recorded; deposit or obligations open |
| `closed`, `cancelled` | as FIL-020 | |

Step plan per party:

| # | Step | Party | Recorded with | After |
|---|---|---|---|---|
| 1 | Open, linked to the entry file or entry; pay | Opener | Link | — |
| 2 | Sale documents: invoice, packing list; optionally the chamber's re-export certificate of origin | Exporter of record | Documents | 1 |
| 3 | Re-export declaration (or zone-out / transit-out) at the source administration; record the number | Declarant | Number | 2 |
| 4 | Lodge the deposit or guarantee, or record it waived by notice | Declarant | Reference, or the notice | 3 |
| 5 | Book the outbound carriage; bill of lading, air waybill or consignment note | Forwarder or line (CAR) | Document | 3 |
| 6 | Transit leg to the exit office, if it is in another emirate: seals, departure, arrival | Declarant, haulier | As FIL-004 | 3, 4 |
| 7 | Exit: departure from the exit office | Declarant, carrier | Moment, office | 5, 6 |
| 8 | Proof of exit: the exit office's endorsement, or another accepted evidence | Declarant | Reference; document | 7 |
| 9 | Settle the declaration; claim and record the refund | Declarant | References (FIL-030) | 8 |
| 10 | Close | Exporter of record, declarant or opener | — | Nothing open |

Accepted evidence of exit, as data per administration:

| Administration | Evidence | Source |
|---|---|---|
| RAK | Any one of: the stamped re-export declaration from the exit office; the free-zone or warehouse admission declaration; the local import declaration; a discharge certificate from the destination country | RAK free-zone manual (free-zones.md §1) |
| Dubai (JAFZA, Dubai Logistics District, DAFZ) | The Out Transit FZ declaration and a signed and stamped exit/entry certificate | CN 18/2026, text confirmed (free-zones.md §2) |
| Sharjah | Approved documents issued from any UAE customs terminal confirming export | Sharjah re-export page (read 24 Dec 2026) |
| Abu Dhabi, Ajman, Umm Al Quwain, Fujairah | To confirm | — |

Checklist:

| Document | From | Due | Source |
|---|---|---|---|
| Delivery order | Agent | Before the declaration, where the goods are at a port | Sharjah re-export page |
| Original invoice | Exporter of record | Before the declaration | Sharjah re-export page |
| Original certificate of origin, attested by its issuer | Exporter of record (the supplier's, from the entry file) | Before the declaration | Sharjah re-export page ("شهادة المنشأ الأصلية مصدقة من المصدر") |
| Bill of lading (outbound) | Line or forwarder | Before exit | Sharjah re-export page |
| Packing list | Exporter of record | Before the declaration | Sharjah re-export page |
| Exit/entry certificate | Declarant, endorsed by the exit office | At exit | Sharjah, Dubai |
| Inspection report | Declarant, as customs issued it | Where customs inspects | Sharjah re-export page ("تقرير التفتيش") |
| Re-export certificate of origin (chamber) | Exporter of record | Where asked (X9) | Cabinet Resolution 43/2022; Dubai Chambers AED 100, valid 6 months (free-zones.md §1) |

Checks: `balance`, `measure.destination`, `exit.evidence`, `export-within`, `decl-number`, `declarant`, `double-exit` (FIL-024).

Obligations (FIL-025):
- Dubai: export within 30 days of the Out Transit FZ declaration; proof of exit within 45 days, then a further 45 days with a late fine.
- RAK: the exit/entry certificate returned within 30 days.
- Sharjah: the deposit valid 6 months.
- The refund claim, and the Dubai late-claim deductions (tiers unconfirmed).

**Screens and controls.**
- Overview: the lead step names the next of steps 3 to 9. The linked-files card shows the source with its balance.
- Route card: the source place → (transit) → exit office.
- Deposits and deadlines tab: export within, proof of exit, refund.

**Edge cases.**
- **Goods not exported in time.** The obligation is past due. What the authority does (fine, duty plus fines, Dubai's AED 1,000 then AED 2,000 per bill of entry after 180 days, tiers unconfirmed) is recorded with its reference.
- **Exit evidence naming another declaration number.** `exit.evidence` fails.
- **Part of the goods do not leave.** Split before filing (FIL-035). After filing, the declaration is amended through customs (FIL-033).

**Legal basis.**
- Scope §3 and §9.
- Dubai CN 18/2026; RAK manual; Sharjah re-export page; Cabinet Resolution 43/2022; Cabinet Resolution 45/2009 (re-export declaration AED 100, deposit refund AED 50) (free-zones.md).

**Size.** L. **Dependencies.** FIL-008, FIL-010, FIL-011, FIL-017, FIL-024, FIL-028, FIL-030. CAR, DEC, RUL. **Phase:** Core.

**Acceptance.** Every re-export walk reaches `closed` with proof recorded and its deposit closed, or lists what stayed open. Every evidence kind in the table is used by some walk.

---

## FIL-023 · Flow 4: free-zone moves

**Purpose.** Goods move between a free zone and the mainland, or between free zones, including across emirates. Each move has its procedure, security and proof.

**Who.** The zone company or mainland company (`importer`), the counterparty, the declarant, the haulier (CAR), the administrations (GOV).

**Today in the code.** Nothing. **Verdict: new.**

**Mechanism.** Lifecycle per move type:

| Move | Statuses (EN / AR) | Ends when |
|---|---|---|
| Zone → mainland | Preparing → Declared → Released / أُفرج عنها → (Deadlines open) → Closed | Home-use declaration released; obligations met |
| Mainland → zone | Preparing → Declared → Entered the free zone / دخلت المنطقة الحرة → Closed | The zone entry recorded |
| Zone → zone, same emirate | Preparing → Declared → In transit → Entered the free zone → (Deposit to refund) → Closed | The receiving zone's entry recorded; security closed |
| Zone → zone, across emirates | Preparing → Declared → In transit → Arrived → Proof of arrival recorded → Entered the free zone → Deposit to refund → Closed | The receiving zone endorses entry; the refund is claimed in the origin emirate |

Step plan, zone → zone across emirates (the longest):

| # | Step | Party | Recorded with |
|---|---|---|---|
| 1 | Open, pay | Opener | — |
| 2 | Invoice, packing list (and certificate of origin, from the entry file, where needed) | Company or counterparty | Documents |
| 3 | Zone-out and transit declaration at the origin; number | Declarant at origin | Number |
| 4 | Deposit (5%) | Declarant | Reference |
| 5 | Seals; departure | Declarant, haulier | As FIL-004 |
| 6 | Arrival; the receiving zone's entry declaration; endorsement of the exit/entry certificate | Declarant at destination | Number; endorsement reference |
| 7 | Settle the transit; claim the refund at the origin; record the refund | Declarant at origin | References |
| 8 | Close | Company, declarant or opener | — |

Checklist: invoice, packing list, the zone's declarations, exit/entry certificate (across emirates), the deposit receipt. For zone → mainland: the original certificate of origin and the bill of entry (flow table, free-zones.md §7).

Checks: `balance` (where linked), `seals` and `transit-time` (across emirates), `zone-party`, `declarant`.

Obligations: RAK certificate return within 30 days; Sharjah one month; refund claim; supporting documents for zone → mainland where the administration has the rule; MOFA for zone → mainland to confirm.

**Screens and controls.** As FIL-021, with the route card showing zone → zone. The header's route reads, for example, "SAIF Zone → RAKEZ".

**Edge cases.**
- **The receiving zone refuses entry.** Recorded as an act of the destination administration. The goods return on a new leg, or the file closes with the refusal recorded.
- **A zone → mainland move of goods already duty-paid.** Duty is due again (pains of the flow table). RUL computes; Sila only shows.

**Legal basis.**
- GCC Common Customs Law Arts. 85, 88 (RAK manual).
- Flow table and per-emirate sections (free-zones.md §2, §7).
- Scope §3 and §6.

**Size.** L. **Dependencies.** FIL-004, FIL-005, FIL-008, FIL-018, FIL-024. RUL, DEC, CAR. **Phase:** Core.

**Acceptance.** Every move type walked to closure. The across-emirates walk records a declaration in each administration, and its refund in the origin's.

---

## FIL-024 · Checks on legs, declarations and links

**Purpose.** Fixed rules, each citing its source, that compare confirmed fields across a file's legs, declarations, documents and links. Each says who settles it, and what it holds.

**Who.** Sila runs them on `recheck`. Each finding names who settles it, as today (`open.ts` `Flag`).

**Today in the code.**
- About 39 checks (code-core.md).
- The place check (`engine.ts:1947–1964`) compares the transport document's port with the single `post`.
- The duplicate check (`CHECK.duplicate`, `engine.ts:1754`).
- Findings are split into those that hold approval and flags (`open.ts`, `refuse.ts`).
- **Verdict: generalise** the place and duplicate checks; the rest are new.

**Mechanism.**

| ID | Check (EN) | Compares | Fails / warns | Settles | Holds | Source |
|---|---|---|---|---|---|---|
| `place` (the engine's check, its UAE rule in RUL-044) | The transport document's port of discharge is the first leg's landing place | The bill's or waybill's port of discharge, read and confirmed; `legs[0].to` | Fails if another known place; warns if unknown | Its sender (correct) or the importer (correct the route) | The declaration of the first administration | Generalises `engine.ts:1947` |
| `place-of-delivery` | The bill of lading's place of delivery is the bonded destination | Place of delivery; the last bonded leg's `to` | Fails | Line (amendment, CAR) | The first transit declaration | Dubai CN 03/2026 (the bill must show Jebel Ali) |
| `seals` | The seals at arrival are the seals at departure | `units[].seals`; `arrived.sealsFound` | Fails | Declarant (customs decides) | The leg's acquittal | Sharjah transit page; legal.md (seals) |
| `units` | The containers are the same on the bill, the delivery order and the leg | Container numbers (check digit as today) | Fails | Their sender | The leg's declaration | Existing references check (`CHECK.references`) |
| `transit-time` | The leg arrived within its limit | `arrived.at` against `limit.due` | Warns when due within the window; fails when past | Declarant | — (flag only) | FIL-025 rule values |
| `icode.present` (RUL-044) | The importer holds a code in each administration it is declared in | DEC identities | Fails | Importer | That administration's declaration | brokers.md (codes per emirate) |
| `declarant` | The declarant is licensed in that administration, or self-clears with a code | DEC identities | Fails | Importer (name another) | That declaration's approval | Art. 110, 113 (legal.md) |
| `fcl-only` | Bonded transfer to RAK is for full containers | `units.load`; route pattern | Fails | Importer (re-route or pay at entry) | The leg | RAK Circular 3/2026 |
| `route-notice` | The route keeps to the routing notices in force | Route; RUL notices | Warns | Importer | — | GT/26/036 (Ajman via Sharjah) |
| `balance` | Linked quantities within what came in | FIL-011 | Fails over; warns on a code difference | Importer | The new declaration's approval | FIL-011 |
| `measure.destination` (RUL-044) | The destination and buyer are not under a ban | RUL bans; screening | Fails (the file does not open) | — | Opening | Iran suspension 18–19 Aug 2026 (pains.md); EOCN (scope §6) |
| `exit.evidence` (RUL-044) | The proof of exit names this declaration and an exit office | The evidence document's declaration number and office, as confirmed | Fails | Declarant | The leg's closure | RAK manual; CN 18/2026 |
| `export-within` | The goods left within the period after the declaration | `exit.departed.at` against the rule | Warns; fails past | Declarant | — | CN 18/2026 (30 days) |
| `double-exit` | The same goods are not re-exported twice | Links' sums, external entry numbers | Fails | Importer | The later declaration | FIL-011 |
| `decl-number` | The number has the administration's format and is not on another file | DEC profile | Fails | Declarant | — | DEC |
| `mofa.needed` (RUL-044) | Each invoice of AED 10,000 or more has its attestation | Invoice total in AED; the attestation's reference | Warns until due; fails past due | Importer | — (an obligation, FIL-026) | MOFA (FIL-026) |
| `zone-party` | The zone company's licence on Sila is in the zone named | Account data | Warns | Company | — | — |
| `cover-valid`, `cover-used` | FIL-009 | | Warn | Declarant | — | FIL-009 |
| `duplicate` (the engine's check, generalised) | The same transport document is not on another open file | As today | Fails | Importer | — | `CHECK.duplicate` |

- Each check is a fixed rule on codes and confirmed fields. None reads text that the sender has not confirmed.
- Each has its catalogue messages (`check.<id>.label`, `.pass`, `.fail`, `.warn`) with typed values: places, documents, codes, moments.
- The ids are keys of the engine's `CHECK` (`engine.ts:1754`). The checks marked RUL-044 are defined there, with their citations; this table says how they read the legs, declarations and links. There is one check per rule: no second id for the same comparison.

**Screens and controls.**
- Checks show where they do today: the Documents tab, and the declaration's sheet (DEC).
- A leg's checks also show on its Route card, as one line per failing check, with passing checks on demand.

**Edge cases.**
- **A place read with low confidence.** The check waits for the sender's confirmation, as today.
- **A rule with no value for an administration** ("To confirm"). The check is not run there, and the sheet says "Not checked for <admin>".

**Legal basis.** As each row.

**Size.** M. **Dependencies.** FIL-004, FIL-005, FIL-011, RUL, DEC. **Phase:** Core.

**Acceptance.**
- Every check fails in some walk (a planted defect, `walk-guards.test.ts`) and passes in another.
- Every failing check names who settles it and cites its source.

---
## FIL-025 · The UAE obligation catalogue

**Purpose.** The kinds of obligation the engine knows, and the rules the UAE pack holds for them now, each with its source and how sure it is.

**Who.** RUL keeps the values. The engine (FIL-006) reads them. Every party reads the result.

**Today in the code.** The code holds dated obligations written into `ending.ts` (`ending.ts:159–176`); the UAE needs them as pack data. **Verdict: new** (data).

**Mechanism.**

```ts
type ObligationKind =
  | "mofa_attestation" | "supporting_docs" | "duty_paid"
  | "export_within" | "exit_proof" | "arrival_proof" | "transit_limit" | "leave_within" | "certificate_return"
  | "refund_claim" | "security_valid"
  | "truck_tracking"                                   // ICP tracking registration of a transit truck (owner: haulier; to confirm)
  | "mpci_house" | "mpci_master" | "uci" | "aci" | "manifest_before_eta" | "delivery_change_notice" | "gate_in_window";  // CAR's
```

The rules known now:

| Kind | EN / AR | Admin | Applies | Anchor → period | Grace, then final | Evidence | Owner | Source and status |
|---|---|---|---|---|---|---|---|---|
| `mofa_attestation` | Invoice attestation (MOFA) / تصديق الفاتورة التجارية (AR to confirm against MOFA's service name) | Federal | Each commercial invoice of AED 10,000 or more on a home-use declaration; not for goods into free zones or GCC goods | Declaration filed (or goods' entry: to confirm) → 14 days | — ; fine AED 500 per invoice | eDAS reference | Importer (or declarant) | Fee AED 150 confirmed on MOFA; threshold, 14 days and fine from PwC 2022 and Gulf Today 2023 (pains.md, brokers.md); legal instrument to confirm |
| `supporting_docs` | Supporting documents / المستندات المؤيدة (AR to confirm) | Dubai | Every declaration Dubai asks them on | Declaration filed → 30 days | Late: AED 5 a day, at most AED 300 | Submission reference | Declarant | brokers.md (Dubai sea flow) |
| `export_within` | Export within the period / التصدير خلال المدة (AR to confirm) | Dubai | Out Transit FZ from JAFZA, Dubai Logistics District, DAFZ | Declaration filed → 30 days | — | Exit leg departed | Declarant | CN 18/2026, confirmed text (free-zones.md) |
| `exit_proof` | Proof of exit / إثبات الخروج (AR to confirm) | Dubai | As above | Declaration filed → 45 days | +45 days with a late fine | Out Transit FZ declaration + signed and stamped exit/entry certificate | Declarant | CN 18/2026 |
| `certificate_return` | Return the exit/entry certificate / إعادة شهادة الخروج والدخول | RAK | Transit to another customs zone or free zone | Declaration filed → 30 days | — | The endorsed certificate | Declarant | RAK free-zone manual |
| `leave_within` | Leave within 72 hours / المغادرة خلال 72 ساعة | RAK | Transit goods | Declaration filed → 72 hours | — | Leg departed | Declarant, haulier | RAK free-zone manual |
| `transit_limit` | Transit period / مدة العبور | Dubai | Transit declarations | Declaration filed → 90 days | — | Leg arrived and acquitted | Declarant | CN 05/2026 (30 days before, under Policy 35/2011) (legal.md) |
| `security_valid` | Deposit valid until / صلاحية التأمين | Sharjah | Transit deposit; re-export deposit | Declaration issued → 1 month; → 6 months | — | Refund claimed before expiry | Declarant | Sharjah transit and re-export pages (read 24 Dec 2026) |
| `refund_claim` | Claim the deposit refund / طلب استرداد التأمين | Dubai | Deposits | Expiry → claims within 30 days lose 10%, rising to 50% | Rejected after 120 days | Claim reference | Declarant | Dubai Customs offences page snippet: tiers unconfirmed (free-zones.md §3) |
| `exit_proof` (closure) | Proof of exit or arrival | RAK | Transit and re-export | As `certificate_return` | — | Any of the four accepted evidences | Declarant | RAK manual |
| (extension by notice) | — | Dubai | Suspended-duty cases open on the notice's dates | +120 days, then +60 for cases expiring up to 31 Oct 2026 | — | — | — | CN 12/2026 and its follow-up (free-zones.md) |
| `truck_tracking` | Register the truck in the national tracking system / تسجيل الشاحنة في النظام الوطني للتتبع (AR to confirm) | Federal | Transit, hazardous, restricted and high-duty trucks | Before departure | Late: AED 1,000 the first month, AED 100 a month after, at most AED 5,000 | Registration reference | Haulier (to confirm) | CR 95/2021; ICP; Khaleej Times (free-zones.md §4) |
| `mpci_house`, `mpci_master` | MPCI filing | Federal (NAIC) | Sea cargo to the UAE | 24 h / 6 h before loading | — | CUSRES status | Forwarder, carrier (CAR) | benchmarks.md |
| `uci` | UAE Cargo Intelligence manifest | Gulftainer (Sharjah) | Calls at Khor Fakkan | Departure from the last port → within 2 hours | — | Gulftainer reference | Line (CAR) | ports.md §1 |
| `aci` | Advance cargo information | Dubai | Jebel Ali | 2–48 h before arrival | — | Reference | Line (CAR) | pains.md |
| `manifest_before_eta`, `gate_in_window` | Export manifest; gate-in window | Fujairah | Exports through Fujairah | 96 h before ETA; 24–12 h before departure | — | — | Line (CAR) | Notice 9/2026 as cited by RAKEZ, issuer not stated |
| `delivery_change_notice` | Tell the line before arrival to change the place of delivery | RAK route | Bonded to RAK | 24 h before arrival | — | Line's confirmation | Importer or forwarder (CAR) | RAK Circular 3/2026 |

The values not known, each designed as data to fill:
- the transit and exit-proof periods of Abu Dhabi, Ajman, Umm Al Quwain and Fujairah;
- supporting documents outside Dubai;
- refund rules outside Dubai, Sharjah and RAK.

**Screens and controls.** None of its own. The kind's name and its hint ("Within 14 days of the declaration, AED 150 per invoice, paid on MOFA's service") come from the catalogue with typed values, shown on the obligation's step.

**Edge cases.** Two rules of the same kind for one target (a federal and an emirate one): both are raised, each with its source. The step list shows them as two steps.

**Legal basis.** As each row.

**Size.** M (data, catalogue, the RUL load). **Dependencies.** RUL, FIL-006, CAR. **Phase:** Core.

**Acceptance.** Every row is raised by some walk. Every row cites its source, and a rule whose status is "to confirm" is marked so on the screen's hint ("To confirm with <authority>").

---

## FIL-026 · MOFA invoice attestation

**Purpose.** Each commercial invoice of AED 10,000 or more on a home-use import is attested through MOFA's eDAS service. Sila raises the obligation per invoice and records the eDAS reference against the declaration. The attestation itself is MOFA's.

**Who.** The importer (the consignee links the eDAS reference to the declaration) or its declarant.

**Today in the code.** Nothing. **Verdict: new.**

**Mechanism.**
- **Trigger.** Per commercial invoice on a declaration of procedure `home_use`. The invoice total in AED, at the declaration's kept rates where filed, or the rates of the day before, is at least the threshold (RUL value: AED 10,000).
- **Exemptions** (RUL): goods into free zones, GCC goods (brokers.md). Whether a zone → mainland home use is exempt is to confirm with MOFA.
- **One obligation per invoice:** `mofa_attestation:<doc id>`. A corrected invoice keeps the obligation, by item identity, as checklist items do.
- `canBeEarly`: it may be recorded before filing. The declarant can enter the attestation reference in the customs system when paying before completing the declaration, or link it afterwards (PwC, found 24 Dec 2026).
- **Due:** 14 days from the anchor. The anchor is the declaration's filing until MOFA confirms whether it is the goods' entry.
- **Recording:** `recordObligation` with `ref` (eDAS reference, required) and an optional document of the new library type "Invoice attestation (MOFA)" (RUL library).
- **Fee and fine:** the fee (AED 150 per invoice) is shown, paid on MOFA's service outside Sila. A late fine (AED 500 per invoice, to re-confirm) is recorded with `recordPenalty`.
- **Check:** `mofa.needed` (FIL-024).

**Screens and controls.**
- On the Documents tab, the invoice row shows an attestation line under it: "Attestation (MOFA): due 18 Jan" / "تصديق (وزارة الخارجية): مستحق 18 يناير", with the button "Record the attestation" / "تسجيل التصديق".
- The form: eDAS reference (code), date, receipt (optional).
- After filing, it is also a step in "After the declaration".

**Edge cases.**
- **An invoice under the threshold that a correction raises above it.** The obligation appears, dated from the anchor.
- **An invoice in a currency with no rate.** The threshold check waits; the sheet says "No rate for <currency>".
- **Several invoices for one declaration.** One obligation each.

**Legal basis.**
- MOFA eDAS 2.0 service (mofa.gov.ae, "Commercial Invoice Attestation (Via eDAS 2.0)").
- Fee AED 150 confirmed on MOFA (pains.md).
- Threshold, 14 days and fine from PwC (2022), Gulf Today (2023) and Al Tamimi (2023), found 24 Dec 2026. The instrument (cited as Cabinet Resolution 38/2022) and the start of the 14 days are to confirm with MOFA.

**Size.** M. **Dependencies.** FIL-006, FIL-025, RUL (threshold, rates, library entry), DEC (rates). **Phase:** Core.

**Acceptance.** For every walked home-use declaration, the number of MOFA obligations equals the number of its non-exempt invoices at or over the threshold.

---

## FIL-027 · Supporting documents after filing

**Purpose.** Where an administration asks for the declaration's supporting documents after filing within a deadline, Sila raises the obligation, assembles the set from the file, and records the submission's reference.

**Who.** The declarant.

**Today in the code.** The filing package PDF (`recordPackagePdf`, `registry.ts:286`; DEC) assembles the declaration's documents. **Verdict: new** (the obligation), reusing the package.

**Mechanism.**
- Rule `supporting_docs` per administration (FIL-025: Dubai 30 days, late AED 5 a day up to AED 300).
- The set is the documents the administration's profile lists as supporting (DEC data). The package build (DEC) gives "Supporting documents set" as one PDF, or one file per document where the system takes them one by one.
- Recorded with the system's submission reference.

**Screens and controls.** A step "Send the supporting documents" / "إرسال المستندات المؤيدة (AR to confirm)", with "Download the set" / "تنزيل المستندات" and "Record the submission" / "تسجيل الإرسال".

**Edge cases.** A document of the set is out for correction: the download marks it "Not final".

**Legal basis.** brokers.md (Dubai: supporting documents within 30 days, AED 5 a day, maximum AED 300).

**Size.** S. **Dependencies.** FIL-006, DEC. **Phase:** Core.

**Acceptance.** Every walked declaration in an administration with the rule has the obligation, and it is done only with a reference.

---

## FIL-028 · Proof of exit, proof of arrival and transit time limits

**Purpose.** The obligations that close a suspense procedure: the goods arrive within their limit, the destination office endorses their arrival, the exit office endorses their exit. The leg then closes, and its declaration is `closed` (DEC-001).

**Who.** The declarant records. The administrations decide in their systems; their officers may record on their desks (GOV).

**Today in the code.** Nothing. **Verdict: new.**

**Mechanism.**
- **`transit_limit`** per bonded leg, anchored on its declaration. It sets `leg.limit` (FIL-004), and is done when the leg arrives.
- **`leave_within`** per leg where the rule has one (RAK 72 h). Done on departure.
- **`arrival_proof`** per bonded leg. Done on `recordLegAcquitted`, whose record is the obligation's.
- **`exit_proof`** per re-export. Done on recording the exit evidence: one of the accepted kinds for that administration (FIL-022). The document is of the library type of that evidence.
- **`certificate_return`** (RAK) is done when the endorsed certificate is recorded as returned to the issuing office.
- On these done, FIL closes the leg, which sets its declaration `closed` (DEC-001). The refund claim (FIL-030) opens once the leg is closed, or once the evidence is with customs where the administration takes the claim with the evidence.
- **Evidence kinds** (RUL library, new types):
  - exit/entry certificate (شهادة خروج ودخول);
  - the exit office's stamped re-export declaration;
  - free-zone or warehouse admission declaration;
  - local import declaration;
  - destination discharge certificate;
  - Out Transit FZ declaration.

**Screens and controls.**
- Route card: the leg's "Record proof of arrival" (FIL-004).
- The re-export's Overview: "Record the proof of exit" / "تسجيل إثبات الخروج (AR to confirm)". The form has evidence kind (select from the administration's accepted list), document (upload), the exit office's reference, date, and the declaration number it names (confirmed against `exit.evidence`).

**Edge cases.**
- **Evidence accepted by one administration but not another.** The select shows only the source administration's.
- **The evidence arrives after the late period.** Recorded; the fine is recorded (FIL-006).

**Legal basis.** RAK manual; Dubai CN 18/2026; Sharjah transit and re-export pages (free-zones.md; read 24 Dec 2026).

**Size.** M. **Dependencies.** FIL-004, FIL-005, FIL-006, FIL-022, FIL-025. **Phase:** Core.

**Acceptance.** Every suspense declaration in every walk is `closed` only after its proof obligation is done.

---

## FIL-029 · Reminders, due-soon, overdue and escalation

**Purpose.** Tell the owner of each obligation and security in time, with hour-level precision where the deadline is in hours, without sending anything twice or to anyone without a part.

**Who.** Sila, by the clock. Recipients are the owner's company and the opener; the importer always for its files; customs desks never by e-mail per file.

**Today in the code.**
- `remindDue` (`actions.ts:7256`; registry `registry.ts:556`) reminds due documents and the free-time warning, at most once in `reminderGapHours` (20 h, `periods.ts`) within `reminderWindowDays` (2).
- `sendDigests` (`actions.ts:7403`) sends the day's e-mail.
- Timers run in one worker (code-server.md).
- `workflow/messages.ts` holds every notice to the rule: once, to a company with a part, true for it.
- **Verdict: generalise.**

**Mechanism.**
- Thresholds per period unit (PERIODS, Sila's own choice):
  - hours: at half the period, 2 hours before, at due;
  - days: 3 days before, 1 day before, at due, then once a day while overdue or in grace;
  - each at most once.
  - An obligation kind may name its own thresholds as data where its period counts back from an anchor: the MPCI cut-offs warn 48 h, 12 h and 2 h before (`mpci.warnAt`, CAR-011).
- `remindObligations(page?)`: the system command, from the scheduler (ARC). It selects files with `next_due` inside the next window, computes thresholds crossed since the last run, writes the notices, and updates `next_due`.
- Each reminder is a notice from the event table (`workflow/events.ts`) with its message: `notice.obligation.dueSoon`, `.due`, `.overdue`, `.inGrace`, `.past`. Typed values: obligation kind, due, file, administration.
- E-mail for link parties as today. In-app notices for seats. The day's e-mail lists due and overdue items per file.
- **Escalation:** past the final moment, the importer and the opener are told once, with the consequence message the rule names.

**Screens and controls.** Notices in the workspace's bell (as today) open the file at the obligation. Settings → Notifications: "Deadline reminders" / "تذكيرات المواعيد": On (default) / Only the day's e-mail.

**Edge cases.**
- **A deadline in hours that falls at night.** Still sent on time. The day's e-mail does not wait for it.
- **The due moves while a reminder is queued.** The queued notice is dropped if the threshold no longer holds (the outbox `unsure` rule keeps e-mails from going twice).

**Legal basis.** Scope §4.

**Size.** M. **Dependencies.** FIL-006, FIL-007, ARC (scheduler across workers), GOV (notices, e-mail). **Phase:** Core.

**Acceptance.** In every walk run through a simulated clock, each threshold of each open obligation is told exactly once to each recipient, never to a company with no part (`messages.ts`).

---

## FIL-030 · Refund claim pack and refund record

**Purpose.** Assemble the refund claim each administration asks for from what the file holds, record the claim with the administration's reference, then record the refund with its own reference, amount and any deduction.

**Who.** The declarant (often the one who lodged it), or the importer.

**Today in the code.** The filing package PDF pattern (`recordPackagePdf`, `registry.ts:286`; `server/src/pdf`) builds a PDF of a file's documents server-side. **Verdict: new.**

**Mechanism.**
- Per administration, the claim's requirements are RUL data:

  ```ts
  type RefundRule = { admin; procedure; docs: DocType[]; originals?: boolean; fee?: number; via: "portal" | "counter"; cite };
  ```

  | Administration | Requirements | Source |
  |---|---|---|
  | Sharjah | Original documents approved by the entry customs centre | Sharjah transit page |
  | RAK | One of the four accepted evidences; fees AED 50 + AED 20 (cheque) | RAK manual |
  | Dubai | An electronic request with the Out Transit FZ declaration and the signed and stamped exit/entry certificate, within 45 days | CN 18/2026; Arabic coverage found 24 Dec 2026 |
  | Others | To confirm | — |

- `makeRefundPack(file, sec)`: a system command. The server builds the PDF: a cover sheet (file, declaration number, security reference, amount, evidence list), then the evidence documents at their versions. It is recorded with its hash, as the filing package is.
- `recordRefundClaimed` and `recordRefunded` (FIL-008).
- Where the administration needs originals, the pack's cover says so, and a step "Hand in the originals" / "تسليم الأصول" is raised with no due, recorded by the declarant.

**Screens and controls.** On the security's row:
- "Prepare the refund claim" / "تجهيز طلب استرداد التأمين" builds the pack;
- "Download" / "تنزيل";
- "Record the refund claim" / "تسجيل طلب الاسترداد", with reference and date;
- "Record the refund" / "تسجيل استرداد التأمين", with reference, date, amount, deduction and reason, and paid as (cheque, transfer, to the account).

The pack's states:
- not ready: "The proof of exit isn't recorded";
- ready;
- built (with its date);
- out of date: a document changed after it was built.

**Edge cases.**
- **A refund paid to a company not on the file** (the broker's own account). Recorded with `lodgedBy` and the note.
- **The administration rejects the claim.** Recorded as `forfeited`, or the claim is recorded again with a new reference after correction.

**Legal basis.**
- As in the table.
- Dubai Customs approved AED 6.2bn of refunds in H1 2026 (found 24 Dec 2026); 1.36m applications, 38% manual (free-zones.md).

**Size.** M. **Dependencies.** FIL-008, FIL-028, RUL, DEC (PDF build). **Phase:** Core.

**Acceptance.** Every refunded deposit in every walk has a claim before its refund. Every built pack lists only documents the file holds at the versions it names.

---

## FIL-031 · File and leg status, derived

**Purpose.** One status per file, and one per leg, derived and never set. Each is shown once per screen, as practice names it.

**Who.** Every reader.

**Today in the code.**
- `Stage` (`types.ts:1305`): collecting, problems, held, ready, declared, cancelled, derived by the stage functions (`stage.ts`, `catalog.ts` `stageName`).
- The functional spec's states (`research/22_FUNCTIONAL_SPEC.md` §5).
- The column `stage` in `shipments`.
- **Verdict: generalise.**

**Mechanism.**
- `statusOf(st, s, now)` returns `{ status, sub?, next? }`:
  - `status` is one of: `preparing`, `in_transit`, `at_destination`, `declared`, `exited`, `proven`, `released`, `after_filing`, `closed`, `cancelled`;
  - `sub` is the existing stage under `preparing`: collecting, problems, held, ready;
  - `next` is the next due obligation, for the header line.
- Precedence: cancelled > closed > (flow-specific: FIL-020 to FIL-023) > after_filing > released.
- The `stage` column stores `status`, for lists and filters.
- Leg status: FIL-004.

| Status | EN | AR |
|---|---|---|
| `preparing` | Preparing | قيد التجهيز |
| `in_transit` | In transit | قيد العبور |
| `at_destination` | At destination | وصلت إلى الوجهة |
| `declared` | Declared | قُدّم البيان |
| `exited` | Left the UAE | غادرت الدولة (AR to confirm) |
| `proven` | Proof of exit recorded | سُجّل إثبات الخروج (AR to confirm) |
| `released` | Released | أُفرج عنها |
| `after_filing` | Deadlines open | مواعيد قائمة |
| `closed` | Closed | مغلق |
| `cancelled` | Cancelled | ملغى |

**Screens and controls.**
- The status badge on the header, once.
- Lists' status column and filter: "Status" / "الحالة", with the values above.
- The stage tracker under the header (`file-view.tsx:83`) shows the flow's statuses in order.

**Edge cases.** A file in two states at once (one leg in transit, a re-export already declared): precedence decides. The other facts show on the route card.

**Legal basis.** —

**Size.** M. **Dependencies.** FIL-004 to FIL-008, FIL-020 to FIL-023. **Phase:** Core.

**Acceptance.** No screen sets a status. Every screen shows `statusOf`'s. The status is said once per page (`text-props.ts` `saidTwiceOnPage`, as today).

---

## FIL-032 · Closing a file

**Purpose.** A file closes once nothing on it is open, by one action. It may also close with items open where the goods were not cleared or an authority's act ended them, the open items listed. A closed file is kept, read-only, for the retention period ARC-045 sets (at least the 5 years GCC Common Customs Law Art. 127 requires).

**Who.** The importer, its declarant with an active appointment, or the opener.

**Today in the code.**
- `canClose` (`policy.ts:651`): deletes an untouched file, cancels a touched one, and the seller ends a file whose goods are under way.
- `closesUncleared` (`policy.ts:660`): the broker or importer closes once declared and not released.
- The disposal step "Close the file" (`ending.ts:81–83`).
- `cancelShipment` (`actions.ts:3161`) records the closing.
- **Verdict: generalise.**

**Mechanism.** Rule `canCloseFile(st, s, a)`:
- (a) **Complete:** every leg acquitted, diverted or cancelled; every declaration `closed` or `cancelled` (DEC-001); every obligation done, waived or lapsed with a record; every security closed. The actor is the importer, the declarant or the opener.
- (b) **With items open:**
  - before any declaration is filed: as today's cancellation (FIL-034);
  - after filing: the importer, or the declarant once its declaration is filed (`closesUncleared` kept), with a reason, the open items listed in `closed.open`.

Command `closeFile(file, reason?)`. The reason is required in case (b).

A closed file:
- takes no command but `sendMessage` and the record export;
- has its timers stopped and its request links closed, each party told (as for a cancelled file today: `workflow/README.md`);
- is kept for ARC-045's period, counted from `closed_at` (at least 5 years: GCC Common Customs Law Art. 127).

**Screens and controls.**
- When (a) holds, the lead step is "Close the file" / "إغلاق الملف", with button "Close the file".
- Otherwise, under the file's menu: "Close with items open" / "إغلاق مع بنود مفتوحة", a confirm dialog listing the open items, a reason field (500 characters) and "Close the file".
- The closed header reads "Closed on 3 Mar by <company>", plus "3 items were open" opening on demand.

**Edge cases.**
- **A refund arrives after closing.** Not possible in case (a), since securities must be closed. In case (b), `recordRefunded` stays open to the recorder for the retention period (the one exception on a closed file). It writes a history line.
- **Closing a file that other files link to.** Allowed. The links stay, and balances use the closed file's declaration.

**Legal basis.** GCC Common Customs Law Art. 127 (records 5 years) (legal.md). Scope §4 ("until the file is closed").

**Size.** M. **Dependencies.** FIL-004 to FIL-008, FIL-034, ARC (retention). **Phase:** Core.

**Acceptance.** In every walk, a closed file in case (a) has nothing open. Every case (b) closure lists exactly what was open.

---

## FIL-033 · Amending the file, a leg or a declaration

**Purpose.** Correct the file's details before filing; change legs before they move; ask customs to amend a registered declaration and record its outcome; follow a change of the bill of lading's place of delivery.

**Who.**
- File details: `amends()` (FIL-013).
- Legs: `canPlanLeg` (FIL-004).
- Declarations: the declarant.

**Today in the code.**
- `correctDetails` (`actions.ts:3502`; registry `registry.ts:177`): goods, payment, supplier, forwarder, broker, terms, until the declaration is approved (`canAmend`, `policy.ts:601`).
- `setCarriage` (`actions.ts:3821`).
- `canReclassify` (`policy.ts:608`).
- **Verdict: generalise.**

**Mechanism.**
- **File details.** `correctDetails` takes the new fields (`buyer`, `counterparty`, `units`, lines of linked goods). Each field is allowed until the declaration that uses it is approved. The goods and value stay open until the last unfiled declaration that uses them. The checklist, obligations, securities and route are rebuilt.
- **Route.** `changeLeg`, `addLeg`, `cancelLeg`, `divertLeg` (FIL-004). A change of landing place recomputes the route from the first leg not departed.
- **Declaration after registration.** GCC Common Customs Law Arts. 47–49 allow no amendment after registration (legal.md). So Sila does not amend: the correction cycle is DEC-014's (`askCorrection`, `approveCorrection`, `recordCorrectionSubmitted`, `recordCorrectionAnswer`), which records that the declarant asked customs and customs' answer with its reference. The fee (Abu Dhabi AED 25) is shown, paid in the system (DEC-016).
- **Bill of lading place of delivery.** Its amendment is the line's (CAR). The file's leg follows once the amended bill is in. `place-of-delivery` reads the new version.

**Screens and controls.**
- "Correct the details" / "تصحيح التفاصيل" (as today), with a Route section.
- On a declaration: DEC-014's controls on the declaration sheet (ask the correction, then record customs' answer with its reference).

**Edge cases.**
- **A correction that would move a filed declaration's administration.** Refused: "Customs has this declaration: cancel it through customs first".
- **An amendment refused by customs.** Recorded. The declarant may ask cancellation (FIL-034).

**Legal basis.** GCC Common Customs Law Arts. 47–49; Abu Dhabi AED 25 amend, AED 25 cancel (pains.md); manifest amendment AED 300 and DO re-issue AED 550 are the line's charges (pains.md, CAR).

**Size.** M. **Dependencies.** FIL-004, FIL-005, CAR, DEC. **Phase:** Core.

**Acceptance.** No walk changes a field a filed declaration used without that declaration being amended or cancelled through a recorded customs act.

---

## FIL-034 · Cancelling a file, a leg or a declaration

**Purpose.** Cancel a file opened by mistake or whose deal fell through; cancel a leg not taken; record a declaration's cancellation by customs. A deposit still being refunded keeps the file tracking it.

**Who.** `amends()` for the file and legs. The declarant, or the importer, records a declaration's cancellation.

**Today in the code.**
- `cancelShipment` (`actions.ts:3161`; registry `registry.ts:186`) cancels with a reason, closes links and tells every party.
- `deleteShipment` (`actions.ts:3298`; `canDelete`, `policy.ts:636`) deletes an untouched file.
- **Verdict: generalise.**

**Mechanism.**
- **Cancel a file:** while no declaration is filed, or once every filed declaration is recorded cancelled by customs.
- **Securities on a cancelled file:** a lodged deposit stays, and its refund obligations stay open. The status reads "Cancelled, deposit to refund". `recordRefunded` and its peers stay open on it.
- **Cancel a leg:** FIL-004.
- **A declaration cancelled by customs:** DEC-015's cycle (`askCancellation` … `recordCancellationAnswer`), with the fee shown (Abu Dhabi AED 25).
- **Delete** stays for a file nobody else touched (as today).

**Screens and controls.**
- "Cancel the file" / "إلغاء الملف" (as today), disabled with the reason "A declaration is with customs: record its cancellation first".
- After cancellation, if a deposit is open, the header shows the deposit line and its due.

**Edge cases.** A file cancelled while a leg is in transit: refused until the leg arrives or is diverted. Goods under bond are customs' to deal with.

**Legal basis.** As FIL-033.

**Size.** S. **Dependencies.** FIL-005, FIL-008, FIL-032. **Phase:** Core.

**Acceptance.** No walk cancels a file with a filed declaration not recorded cancelled. Every cancelled file with a lodged deposit tracks it to its end.

---

## FIL-035 · Splitting a file

**Purpose.** Part of a shipment goes another way: part cleared in one emirate and part in another, part entered into a free zone, part split under its own bill. A child file takes the part, linked to its parent, with its own legs, declarations, obligations and securities.

**Who.** `amends()` on the parent.

**Today in the code.**
- LCL house bills share a master (code-workflows.md).
- `addInvoice` covers several suppliers on one file.
- Nothing splits a file.
- **Verdict: new.**

**Mechanism.**
- Command `splitFile(file, { lines: [{ line, qty }], flow, end, legsFrom: legId })`, rule `canSplit`:
  - `amends()`;
  - the part's goods not yet covered by a filed declaration that will not apply to them;
  - every leg up to `legsFrom` common to both.
- The child file:
  - a new id, flow and end;
  - `links: [{ kind: "split_from", file: parent, lines }]`;
  - its own legs from the split point;
  - the parent's documents shared to it by the release mechanism (each document once, both files naming it: the routing matrix holds).
- The parent keeps:
  - the common legs and their declarations and securities;
  - its remaining lines.
- Balance (FIL-011) guards the quantities.
- The fee follows the owner's decision (open question 1).
- A GCC split consignment under a statistical declaration (free-zones.md §1) is a split whose child's end is exit.

**Screens and controls.** "Split the file" / "تقسيم الملف" in the file's menu. A dialog:
- lines with quantities;
- where the part goes (the route branch of the wizard, from the split point);
- a preview of both files;
- "Split" / "تقسيم".

**Edge cases.**
- **Splitting after a common transit leg's deposit.** The deposit stays on the parent and closes there. The child's declarations raise their own.
- **A split that leaves the parent with nothing.** Refused: "Move the whole file's route instead" (FIL-036).

**Legal basis.** GCC union rules on full and split consignments (free-zones.md §1); SILS supports split bills (benchmarks.md).

**Size.** L. **Dependencies.** FIL-010, FIL-011, FIL-014, FIL-015. **Phase:** Core.

**Acceptance.** In every split walk, parent plus children lines equal the parent's lines before the split, and no document is seen by a party it could not see on the parent.

---

## FIL-036 · Changing the end procedure before the final filing

**Purpose.** Goods on their way to be cleared for home use go into a free zone instead, or the reverse, without a new file, as long as the final declaration is not filed.

**Who.** `amends()`.

**Today in the code.** Nothing. **Verdict: new.**

**Mechanism.**
- `changeEnd(file, { end, place })`, rule `canChangeEnd`: `amends()`; the final declaration not filed; the new end allowed by the flow (FIL-002).
- Rebuilds:
  - the legs from the first leg not departed;
  - the final declaration;
  - the obligations and securities derived from them.
  Records on what stays are kept.
- A change to re-export is not an end change. The re-export opens its own file linked to this one, once the goods are in a zone or warehouse (FIL-017).

**Screens and controls.** "Change where the goods end" / "تغيير الوجهة النهائية للبضاعة (AR to confirm)", in the route section of "Correct the details". A preview of what changes.

**Edge cases.** Obligations already recorded on the old final declaration (an early MOFA attestation): kept, marked orphan if they no longer apply.

**Legal basis.** —

**Size.** M. **Dependencies.** FIL-002, FIL-004, FIL-005, FIL-006. **Phase:** Core.

**Acceptance.** For every walked end change, the file afterwards equals a file opened with the new end and the same history up to the change.

---
## FIL-037 · Existing file mechanics, kept and adapted

**Purpose.** What today's file does well stays as it is, carried onto legs and several administrations:
- documents requested by link;
- versions;
- hand-overs;
- release on consent and routing;
- questions;
- the duplicate and reuse checks.

**Who.** Every party.

**Today in the code.**

| Mechanism | Where | UAE verdict |
|---|---|---|
| Request links | `Request` (`types.ts:880–915`); `requestItems` (`actions.ts:2939`); `askDocument` (`actions.ts:7662`); e-mail outbox | Reuse |
| Versions | `Doc.version`, `Doc.supersedes` (`types.ts:380–381`); `returnItem` (`actions.ts:6843`); `canReplace` (`policy.ts:720`) | Reuse |
| Hand-overs | `handOver`, `takeBack` (`actions.ts:2239`, `2272`); `canHandOver` (`policy.ts:475`) | Reuse |
| Release and routing | `releaseDocuments` (`actions.ts:3945`); `Release` (`types.ts:1302`); `releaseTargets` (`policy.ts:706`); `seesDoc` (`view.ts:104`); ADR 0014; `autoRelease` | Generalise: customs and agency targets per administration |
| Send any document | `sendDoc` (`actions.ts:7734`) | Reuse |
| Questions from customs and agencies | `Question` (`types.ts:797`); `askQuestion`, `askDocuments` (`actions.ts:7556`) | Generalise: each carries its administration |
| Went ahead | `wentAhead` (`types.ts`); ADR 0018 | Reuse |
| Checklist engine | `buildChecklist` (`engine.ts:359`) | Generalise: items gain a scope (FIL-001) |

**Mechanism.**
- **Checklist items gain `scope`:** `{ admin?, decl?, leg? }`, set by the requirement that raised them (RUL). Most documents serve the whole file: one invoice for every declaration. Some serve one declaration: the exit/entry certificate of a leg, the transit declaration.
- **`releaseTargets`** returns the customs organisation of each administration the file has a declaration in, in place of `CUSTOMS` (`gov.ts:25`), and only where that administration's sharing is on (FIL-038).
  - `getsLater` (`view.ts`) holds each administration's documents until the supplier's invoice is in, as today.
  - A document scoped to a declaration goes only to that declaration's administration.
- **Auto-release** sends each document to the administrations whose declarations use it.
- **`seesDoc`** keeps the routing matrix's hard rules (`workflow/sees.ts`). Each administration sees only its own: the per-administration audience guard.
- **Agencies** (Agencies phase) receive by their emirate's routing (GOV). The mechanism is the existing per-agency release.
- **Questions** carry `admin`, and are answered to the administration that asked.
- **Request links** carry `admin` where the item is scoped. The link's page groups items by leg where they differ.

**Screens and controls.**
- Documents tab, as today, with a filter "For" / "لِـ": the whole file, or one declaration.
- The release dialog ("Send to" / "إرسال إلى") lists each administration by name.

**Edge cases.**
- **A document for one administration released to another** (by hand). Refused: "<document> is for <admin>'s declaration". The importer may still send it as any document (`sendDoc`) if it chooses.
- **The same invoice for declarations in two administrations.** It is released to each once. Its later versions go to both.

**Legal basis.** ADR 0014 (release on consent); scope §5 ("each sees only its own files").

**Size.** M. **Dependencies.** FIL-001, FIL-038, ARC (visibility), GOV (desks). **Phase:** Core.

**Acceptance.**
- In every walk, no administration receives a document its declarations do not use, unless the importer sent it by hand.
- Every existing request-link, version and hand-over walk passes on the UAE pack.

---

## FIL-038 · Customs sharing per administration

**Purpose.** The importer consents, administration by administration, to that administration's pre-arrival desk seeing the file. The file reaches each when the documents it uses are first sent to it. The importer can withdraw at any time.

**Who.** The importer, or its broker where the appointment consents (as today). Read by each administration's desk (GOV).

**Today in the code.**
- `CustomsSide` (`types.ts:812–836`): one consent, `reachedAt`, `withdrawnAt`, agencies.
- `setShared` (`actions.ts:3910`; `canShare`, `policy.ts:699`).
- `customsSees` (`policy.ts:299`): every officer sees every shared file.
- The projection: `shared and not cancelled` (`server/src/core/projection.ts:187`).
- **Verdict: generalise.**

**Mechanism.** The consent and reach per administration are GOV-002's; this item is what the file does with them.
- `customsBy: Partial<Record<AdminId, CustomsSide>>` (GOV-002). The shape of each side is today's `CustomsSide`.
- The indexed column `shared` becomes derived from ARC-006's `customs_orgs`. ARC's projection scope reads `$admin = any(customs_orgs) and not cancelled`.
- `setShared(file, on, admin?)` (GOV-002): without `admin` it sets every side; with it, one. Rule `canShare`: as today, per administration.
- `atCustoms(s, admin)` and `customsSees(st, a, s)` read the viewer's administration from its organisation (ARC-004).
- **What each administration's desk sees:**
  - the file's header;
  - the legs whose `from` or `to` is in it;
  - its declarations, securities and obligations;
  - the documents released to it;
  - its own questions.
  It never sees another administration's declarations, numbers, securities or questions.
- **The federal layer** sees what federal law gives it: CAR's MPCI filings to NAIC; nothing of the file otherwise, until a federal desk is defined (GOV).
- A desk keeps a withdrawn file's number only, "Access withdrawn", as today (`types.ts:824`).

**Screens and controls.** Customs tab, "Shared with customs" / "مشاركة مع الجمارك": one row per administration. The switch "<admin> may see the file before arrival" / "يحق لجمارك <...> الاطلاع على الملف قبل الوصول", with the day it reached that desk.

**Edge cases.**
- **Consent off for the destination but on for the landing administration.** Each is separate.
- **A new leg adds an administration.** Its consent is asked with the leg, defaulting to the importer's last answer.

**Legal basis.** Scope §5 (one organisation per emirate administration, each seeing only its own files).

**Size.** M. **Dependencies.** ARC (visibility scope), GOV (desks), FIL-037. **Phase:** Core.

**Acceptance.** The cross-administration guard (FIL-001) holds over every walk at every step, for every seat of every administration.

---

## FIL-039 · History, audit, ledger and notices for the new entities

**Purpose.** Every new act writes its history line, audit line and ledger event through the existing pipeline, in catalogue words, with each party seeing only its own.

**Who.** Every command in this section.

**Today in the code.**
- `LedgerEvent` (`types.ts:878`) with `audience`.
- `addEvent` and `audit` in `actions.ts`.
- The command log, outbox and ledger written in one transaction (code-server.md).
- The act table (`workflow/acts.ts`) and the event table (`workflow/events.ts`).
- **Verdict: reuse.**

**Mechanism.**
- An event with `audience: "gov"` carries `admin` (GOV-003). The projection hides such events from other administrations' seats, and from the carrier and bank sides (as `gov` today).
- Catalogue message families:
  - `history.leg.*`, `history.declaration.*`, `history.obligation.*`, `history.security.*`, `history.link.*`, `history.file.closed`, `history.file.split`, `history.file.endChanged`;
  - `audit.*` likewise;
  - `notice.*` from the event table.
- Each message has typed values (UXD-002's kinds): org, `admin`, `post` or `zone` for a place (a customs warehouse or `mainland:<admin>` renders through `post` with its own name, UXD-002), `regime` (the flow or procedure), `due`, `duration`, code, date or moment, money (in AED, the profile's currency).
- Acts (`workflow/acts.ts`) for every step of FIL-020 to FIL-023. The lead step and every party's step list are drawn from the acts, as today.

**Screens and controls.** The file's history (as today), with a filter "Administration" / "الإدارة الجمركية" for the importer's side.

**Edge cases.** —

**Legal basis.** —

**Size.** S. **Dependencies.** UXD-002 (typed values), ARC-003, all FIL commands. **Phase:** Core.

**Acceptance.** `check-wording`, `check-values` and the catalogue tests pass with zero new hand-made sentences. Every new command writes exactly one history line per act.

---

## FIL-040 · Lists across files: deadlines and deposits

**Purpose.** Importers, brokers and forwarders see, across all their files, what falls due and which deposits are still to come back.

**Who.**
- Trade and broker workspaces. Each company sees its own files' items.
- A broker sees its clients' files where it is the declarant (DEC's desk consumes this).

**Today in the code.**
- Lists of files: `/trade/shipments`, `/broker/files`.
- The broker's desk (`/broker`).
- No deadline or deposit list.
- **Verdict: new.**

**Mechanism.**
- Server queries on `next_due`, `open_securities` and the aggregates' obligations and securities, scoped by `parties` as today.
- The page model `deadlines-page.ts` gives the screen's rows, filters and counts for both parts. The walks read it.

**Screens and controls.** One cross-file screen, "Deposits and deadlines" / "التأمينات والمواعيد" (`/trade/deadlines`, `/broker/deadlines`; UXD-028 owns its layout), with two parts:

Part "Deadlines" / "المواعيد":

| Control | EN / AR | Values |
|---|---|---|
| Filter | Due / الاستحقاق | Overdue / متأخرة; Within 24 hours / خلال 24 ساعة; Within 7 days / خلال 7 أيام; Later / لاحقاً |
| Filter | Administration / الإدارة الجمركية | Each administration |
| Filter | Kind / النوع | The obligation kinds |
| Filter | Flow / نوع الشحنة | The four flows |
| Column | File · Kind · Due · Owner · State | — |
| Row action | Open / فتح | Opens the file at the obligation |

Part "Deposits and guarantees" / "التأمينات والضمانات" (on the same screen):

| Control | EN / AR | Values |
|---|---|---|
| Filter | Status / الحالة | To lodge / للإيداع; Lodged / مودَع; To claim / للمطالبة; Claimed / مُطالَب به; Expiring / قارب الانتهاء |
| Filter | Administration | Each |
| Totals | Outstanding per administration / المبالغ القائمة لكل إدارة | Money |
| Column | File · Administration · Kind · Amount · Valid until · State | — |

Empty states:
- "Nothing due across your files" / "لا مواعيد مستحقة في ملفاتكم";
- "No deposit is out" / "لا تأمينات قائمة".

**Edge cases.** A file with an obligation owned by another company: listed for the owner only. The importer also sees it, marked with the owner's name.

**Legal basis.** —

**Size.** M. **Dependencies.** FIL-006, FIL-008, DEC (broker desk), UXD. **Phase:** Core.

**Acceptance.**
- The list's rows equal the open obligations and securities of the company's files in every walk.
- Live suite: `e2e-live/deadlines.cjs`.

---

## FIL-041 · Land transit to Oman and Saudi Arabia: room and mechanism map

**Purpose.** The next phase moves foreign goods through the UAE by road to Oman or Saudi Arabia. The model has room for it now; the mechanism is mapped here so building it later adds data and screens, not a new model.

**Who.**
- The forwarder or haulier and the declarant.
- The UAE administration of entry and of exit.
- The neighbour's customs, which decides on entry in its own system (FASAH, Bayan).

**Today in the code.**
- Land is a mode. Borders face neighbours (`catalog.ts:335`).
- TIR is a document (`library.ts:317`).
- Nothing moves goods out.
- **Verdict: new** (room only now).

**Mechanism, mapped (not built in Core).**

| Part | Room now | Built later |
|---|---|---|
| Flow | `land_transit` in the registry, `enabled: false` (FIL-002) | Enable |
| Legs | Leg kinds `bonded` and `exit` to a land crossing (`kind: "land"`, `faces`) | Crossing data: Ghuwaifat (Saudi), Hatta (Oman), Khatmat Malaha and Al Madam (Sharjah–Oman), Khatm Al Shiklah and Mezyad (Al Ain) (air-land.md) |
| Procedure | `land_transit_out` | Each administration's name and code |
| Security | Kinds `deposit`, `documentary` (RAK Circular 4/2026 on the Oman route), `bank_guarantee` | Rates per administration |
| Evidence of exit | Evidence kinds as FIL-028, with a foreign entry reference | Saudi FASAH pre-transit declaration reference (ZATCA guide); Oman Bayan reference (free-zones.md §4) |
| GCC rules | `gccSplit` (FIL-017 X8) | Full consignments clear at the first point of entry and move sealed with a copy of the import declaration; split ones under a statistical declaration (free-zones.md §1) |
| Tracking | Obligation kind `truck_tracking` (FIL-025) | ICP device registration; Shahin e-seal events as seals (CR 95/2021; free-zones.md §4) |
| Neighbour rules | Route rules as RUL data | Oman requires palletised land imports from 15 Jul 2026 or the cargo is returned; Saudi truck age limit 22 years from Mar 2026 (air-land.md) |
| Link | `onward` link kind (FIL-010) | A file continuing a UAE file's goods |
| Connectors | — | FASAH and Bayan exchange; not confirmed to exist (free-zones.md §4) |

**Screens and controls.** None now. The flow is not shown in the wizard.

**Edge cases.** —

**Legal basis.** Scope §3 (next phase). air-land.md; free-zones.md §4.

**Size.** M to keep the room and the map (types, registry entries, guards that the disabled flow opens nothing). L to build in the next phase.

**Dependencies.** FIL-002, FIL-004, FIL-008, FIL-010, FIL-025. **Phase:** Later (next phase).

**Acceptance.** `createShipment` refuses `land_transit` with `flow_off`. The types compile with the room. No screen offers it.

---

## FIL-042 · Export of UAE-made goods and temporary admission: room only

**Purpose.** Keep architectural room so these flows can be added later as data and screens.

**Who.** —

**Today in the code.**
- `EXPORTDECL` and `ATA` exist as documents (`library.ts:313`, `319`).
- Export and temporary admission are not possible (code-workflows.md).
- **Verdict: new** (room).

**Mechanism.**
- Registry entries `export` and `temporary`, `enabled: false`.
- Procedures `export` and `temporary_admission`.
- **Export** would use the exit leg, the proof of exit (FIL-028) and the seller's side, whose bank acts are set aside (scope §5).
- **Temporary admission** would use a security with a re-export deadline (`security_valid`, `export_within`), and the `entered_by` link for its re-export.
- Nothing else is built.

**Screens and controls.** None.

**Legal basis.** Scope §3 (later).

**Size.** S. **Dependencies.** FIL-002. **Phase:** Later.

**Acceptance.** Both flows are refused with `flow_off`.

---

## FIL-043 · Walks, guards and live suites for the flows

**Purpose.** Prove every flow, leg pattern, turn and rule the way the repository proves the import today:
- generated walks, each party acting when its step tells it;
- every order checked;
- every screen read;
- guards held over every case.

**Who.** CI's release run; the preflight; `scripts/check.sh` (a fixed fifth).

**Today in the code.**
- `server/test/journeys*.test.ts`: pairs, deals, outsiders, regulated, turns.
- `workflow/flows.ts` (orders), `combos.ts` (pairs), `check.ts` (breaches), `sees.ts` (routing), `messages.ts` (notices).
- Live suites in `web/tests/e2e-live/`.
- **Verdict: generalise.**

**Mechanism.**
- **Choices** (`combos.ts`) gain: flow; end; route pattern; load; declarant per administration (broker or self); security kind; opener role; payment, for import and bonded only.
- **New shares:** `journeys-flows-<k>.test.ts`. Every pair of these choices is met by some walk.
- **Turns** (`journeys-turns-<k>`) gain:
  - seal mismatch; overdue leg; diversion;
  - declaration cancelled by customs; amendment asked and refused;
  - partial refund; forfeiture; deposit applied to duty; deposit expired;
  - split; end changed;
  - importer declines a file opened for it; broker replaced mid-route;
  - MOFA late with fine; exit proof in the late period;
  - closing with items open.
- **Orders** (`flows.ts`), each citing its source: transit declaration before departure; seals before departure where sealed; arrival before acquittal; proof before the leg's closure; the leg's closure before the refund claim; claim before refund; final declaration after the last bonded arrival; re-export declaration before exit.
- **Guards**, each held over every walk:
  - FIL-001's six invariants, after every command;
  - no cross-administration visibility, at every step, for every seat;
  - every obligation rule raised by some walk;
  - every security closed or listed at closure, with amounts reconciled;
  - every deadline from `dueFrom`;
  - every check failing in some walk (planted defects in `walk-guards.test.ts`);
  - Σ linked ≤ entered per source line;
  - each notice once, to a company with a part (`messages.ts`).
- **The reviewed table:** `docs/build/WORKFLOW-TABLE.md` gains a chronology per flow and pattern. Changes fail until reviewed.
- **Live suites:**
  - `new-file-import`, `new-file-bonded`, `new-file-reexport`, `new-file-zone`;
  - `route` (record every leg act);
  - `deposits` (lodge, claim, refund);
  - `deadlines`;
  - `opened-for`.
  All in both languages, on a laptop and a phone, as `crawl.cjs` does.

**Screens and controls.** —

**Legal basis.** —

**Size.** L (harness extensions, generators, guards, table review, live suites).

**Dependencies.** All FIL items. **Phase:** Core.

**Acceptance.** CI's release run passes with every share and turn above. The preflight runs each value of every new choice at least once.

---

## Existing functions in this area

What today's platform does in this area, and what the UAE deployment does with each, so nothing is lost.

| Function | Where | UAE |
|---|---|---|
| `createShipment` | `registry.ts:158`; `actions.ts:1106` | **Changes:** flow, legs, links, declarants, securities, opener roles (FIL-013, FIL-015) |
| `client_opens` refusal | `actions.ts:1112` | **Retires:** replaced by `canOpenFile` (FIL-013) |
| `correctDetails` | `actions.ts:3502` | **Changes:** route, buyer, counterparty, units (FIL-033) |
| `setCarriage` | `actions.ts:3821`; `policy.ts:489` | **Changes:** becomes the leg planning commands (FIL-004); kept for the carriage leg's mode |
| `updateDates` | `registry.ts:205`; `actions.ts:2974` | **Changes:** dates per leg; `canDate` (`policy.ts:446`) per leg |
| `cancelShipment` | `actions.ts:3161` | **Changes:** declarations cancelled first; deposits tracked after (FIL-034) |
| `deleteShipment` | `actions.ts:3298` | **Keeps** |
| `canClose`, `closesUncleared` | `policy.ts:651`, `660` | **Changes:** `canCloseFile` (FIL-032) |
| `setShared` | `actions.ts:3910`; `policy.ts:699` | **Changes:** `setShared(file, on, admin?)`, per administration (GOV-002, FIL-038) |
| `setDistribution` (auto-release) | `registry.ts:198` | **Keeps**, per administration's use (FIL-037) |
| `releaseDocuments`, `releaseTargets` | `actions.ts:3945`; `policy.ts:706` | **Changes:** targets per administration (FIL-037) |
| `requestItems`, `askDocument`, `withdrawAsk`, `shareAsk`, `askOptional`, `passOn`, `answerQuestion`, `replyQuestion` | `registry.ts` | **Keep**; items and questions gain a scope |
| `submitDocument`, `addDocument`, `sendDoc`, `returnItem`, `confirmPriceChange` | `registry.ts` | **Keep**; the delivery order's new fields on `submitDocument` are CAR's (CAR-031) |
| `answerOrder`, `answerOrderChange`, `withdrawOrderChange` (the supplier abroad answers the order, and a change to it) | `actions.ts:3034`, `3082`, `3105` | **Keep** on flows with a seller abroad (`sellerAbroad`, FIL-002: import and bonded transfer); not offered on a re-export or a free-zone move, where there is no supplier's order |
| `markPaid`, `confirmPayment` (payment between buyer and seller outside the banks: the importer marks it paid, the seller confirms it arrived) | `actions.ts:4956`, `4982`; rule `canConfirmPayment` | **Keep** on flows with a seller abroad (FIL-002); amounts stay the parties' own business, as today |
| `addInvoice`, `chooseSender`, `dropInvoice`, `nameSupplier` | `registry.ts` | **Keep** (import and bonded) |
| `handOver`, `takeBack` | `actions.ts:2239`, `2272` | **Keep** |
| `arrangeClearance`, `nameBroker`, `appointBroker…` | `actions.ts:5459`, `5491`, `5347` | **Change:** declarant per administration (FIL-019; DEC) |
| `nameForwarder`, `askLine`, `askForOrder` | `registry.ts` | **Keep** (CAR) |
| `prepareDeclaration`, `approveDeclaration` | `actions.ts:6884`, `6895` | **Change:** take the declaration's id (FIL-005; DEC) |
| `recordFiled` | `actions.ts:6930` | **Changes:** per declaration (FIL-005) |
| `recordRelease` | `actions.ts:6964` | **Changes:** becomes `recordDeclarationStatus` kind `released`, per declaration (DEC-013); FIL closes the leg (FIL-005) |
| `recordAfterFiling` | `actions.ts:6989` | **Changes:** becomes `recordDeclarationStatus` per declaration; examination and release are its kinds (DEC-013) |
| `recordStep` and `RECORDED` (gate, delivered, deposit, antiquity) | `actions.ts:7025`; `ending.ts:59` | **Changes:** the agency `decision:` and `hold:` records stay for the Agencies phase; today's gate pass, printed matter deposit and antiquity steps are not in the UAE pack; the UAE obligations go through `recordObligation` (FIL-006) |
| `endingOf` | `ending.ts:71` | **Changes:** becomes the after-the-declaration step list from obligations (FIL-006) |
| `afterFiling` flag | `env.ts:143` | **Changes:** on in the UAE deployment |
| `recordGuarantee`, `returnGuarantee`, `returnGuaranteeToBank`, `cancelGuarantee` (shipping guarantee to the carrier) | `registry.ts:264` | **Keep**, separate from customs securities |
| `recordDutyExempt`, `recordExemption` | `registry.ts:269`, `192` | **Keep**, with UAE exemption bases (RUL) |
| `confirmCodes` | `registry.ts` | **Changes:** by any declarant on the file, or the importer when self-declaring; 12-digit UAE tariff (DEC-004, RUL-011) |
| `remindDue`, `sendDigests` | `actions.ts:7256`, `7403` | **Change:** hours, obligations, securities (FIL-029) |
| `recordPackagePdf` | `registry.ts:286` | **Changes:** per declaration and profile (DEC-010); the refund pack alongside (FIL-030) |
| `openAsked` and `Asked` (customs asks for a file not on Sila) | `types.ts:1345` | **Keeps**, per administration (GOV) |
| `billing.ts` `payerOf` | `billing.ts:33` | **Changes:** the opener always (FIL-014) |
| Place check | `engine.ts:1947–1964` | **Changes:** `place` (FIL-024) |
| Free-zone origin proof ("not out of a free zone") | `engine.ts:2991` | **Keeps** for preference claims on goods from abroad (RUL decides its UAE content). A UAE zone move is a domestic regime, not this rule |
| Duplicate check | `CHECK.duplicate` | **Keeps**, generalised |
| `POSTS`, `postTakes`, `postNamed` | `catalog.ts:318–349` | **Retire** in the UAE deployment: places from RUL (FIL-003) |
| `transit` field (inbound GCC transit) | `types.ts:1018` | **Retires** in the UAE deployment: legs say it |
| Screen: new file | `/trade/new`, `new-shipment.tsx`, `wizard-page.ts` | **Changes:** eight steps (FIL-015); also in the broker workspace |
| Screen: the file | `file-view.tsx` (tabs Overview, Documents, Customs: `file-view.tsx:899–903`) | **Changes:** adds the route card on Overview and the Deposits and deadlines tab (UXD-025, UXD-028); the Customs tab per administration (UXD assembles) |
| Screen: after filing | `components/sila/ending.tsx`, `after-filing.tsx` | **Change:** the obligation step list (FIL-006) |
| Screen: lists | `/trade/shipments`, `/broker/files` | **Change:** flow and status filters; new Deadlines and Deposits lists (FIL-040) |
| Screen: request link | `/request` | **Keeps**; items grouped by leg where they differ |

---

## To confirm with authorities

Each value below is designed as data; Sila works with it empty and fills it once confirmed.

1. **Every administration** (Dubai Customs, Abu Dhabi Customs, SPCFZA (Sharjah), Ajman Department of Ports & Customs, UAQ Ports, Customs & Free Zone Corporation, RAK Customs, Fujairah Customs):
   - its declaration types and codes, with English and Arabic names, for home use, transit between emirates, free-zone in and out, between zones, warehouse in and out, re-export and the GCC statistical declaration;
   - its number formats.
2. **Deposit and guarantee rules per administration and procedure:**
   - rate, form (cash, cheque, transfer), validity;
   - the kinds accepted (bank guarantee, documentary guarantee, undertaking, credit facility);
   - which notices waive them.
   Known: Sharjah (5%, cash or cheque, one month transit, 6 months re-export); RAK (5% refundable); Dubai (CN 18/2026 for three zones; VSG). Abu Dhabi, Ajman, Umm Al Quwain and Fujairah unknown.
3. **Transit periods and leave-within limits:**
   - Abu Dhabi, Ajman, Umm Al Quwain, Fujairah;
   - whether Dubai's 90 days (CN 05/2026) is temporary;
   - whether RAK's 72 hours and 30 days still hold (the manual is from 2020).
4. **Exit and arrival proof** per administration: the accepted evidence, its deadline, whether originals are required, whether the exit/entry certificate is electronic (automated at Jebel Ali for sea exports since 2021) or signed and stamped.
5. **Refund claims:**
   - the documents, fee and channel per administration;
   - Dubai's late-claim deductions (10% to 50%) and the rejection after 120 days (tiers from a page snippet);
   - goods not exported after 180 days (AED 1,000 then AED 2,000 per bill of entry, unconfirmed).
6. **Supporting documents:** the deadline and late charge outside Dubai; the list of documents per administration.
7. **MOFA:**
   - the instrument (cited as Cabinet Resolution 38/2022);
   - whether the 14 days run from the declaration or from the goods' entry;
   - the AED 500 fine;
   - the exemptions, including whether a free-zone → mainland declaration and a re-export need attestation;
   - the Arabic service name.
8. **Bonded routes:**
   - Khor Fakkan → Jebel Ali (Dubai Customs, SPCFZA, DP World): whether a Sharjah transit declaration and security apply, and the seals;
   - Khor Fakkan → Sajaa → destination (SPCFZA, Gulftainer): who declares each leg, and the security;
   - Khor Fakkan → Khalifa Port and Fujairah → Khalifa Port (Abu Dhabi Customs, AD Ports): any transit declaration or security;
   - RAK Circular 3/2026: the FCL route's current terms.
9. **Counting rules:** whether "within n days" counts the anchor's day; working or calendar days per administration; each administration's weekend and holidays (Sharjah's differs).
10. **Declaration amendment after registration** (GCC Art. 47–49): what each system allows and charges.
11. **ICP truck tracking** (CR 95/2021): who registers a transit truck, and which reference proves it.
12. **The 2026 GCC amendments** (electronic documents as originals, Art. 48 bis): whether the UAE has ratified them. This decides whether an electronic exit/entry certificate is the original.
13. **The Iran suspension of 18–19 August 2026:** how it applies to re-export and transit files (MOFA, ICP). RUL holds the ban.
14. **Free-zone moves:** each zone authority's own steps (gate passes, inventory declarations) that sit beside customs' (JAFZA, DAFZ, KEZAD, SAIF, Hamriyah, RAKEZ, Ajman, UAQ FTZ, FFZA).
15. **The GCC statistical declaration** for split consignments into a GCC State: which administrations use it, and its name.

## Open questions for the owner

1. **Is a split child file charged a file fee?** The scope says one shipment with several legs is one file, and a re-export is its own file. A split makes two files of one shipment. Recommended: no fee for a split child; a re-export opened from it is charged.
2. **Re-export of goods that came in before Sila.** Re-export goods with no Sila file behind them can still open a re-export, linked to the entry declaration's number (FIL-010), or Sila can refuse them. Recommended: allow it with the entry declaration's number, as goods already in zones are most of the re-export market.
3. **A file opened for an importer: must the importer confirm before any document is released to customs?** Recommended: yes, unless the declarant's appointment consents to sharing (FIL-013).

## Outside the scope, noted

- **The seller's bank** (advising, confirming, negotiating) on re-export sales (scope §5, §10).
- **Export of UAE-made goods and temporary admission** (FIL-042).
- **Land transit to Oman and Saudi Arabia**, beyond its room and map (FIL-041; next phase).
- **Issuing delivery orders** (CAR, later).
- **AI document reading**; only the hook where the sender confirms every value (scope §8).
- **A free-zone company's full inventory books** (JAFZA's auditable inventory, VSG eligibility). Sila balances quantities only across linked files (FIL-011).
- **Issuing re-export certificates of origin.** Chambers issue them; Sila carries the certificate as a document.
- **Machine links** to customs systems, ICP tracking, Shahin e-seals, FASAH and Bayan for statuses and evidence (scope §7, later). Until then every authority act is recorded by hand with its reference.
- **Post-clearance audits and duty refunds** on goods re-exported after import.
- **E-commerce parcels** (air-land.md: a poor fit).
