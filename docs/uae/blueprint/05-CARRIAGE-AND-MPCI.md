# 05 · Carriage and the federal pre-loading filing

Forwarders, NVOCCs, shipping lines and their agents, airlines and handlers, hauliers and terminals; the bills of lading and air waybills they issue; the federal pre-loading filing (NAIC MPCI) that Sila files as an accredited technology service provider under Arkan Labs; PLACI for air; the eBL, built and switched off; the delivery order, recorded at launch and issued later port by port; terminal, gate and container records; demurrage, detention and storage warnings; inland moves by truck for the bonded transfers between emirates.

Scope: [`docs/uae/SCOPE.md`](../SCOPE.md) §§3, 4, 5, 6 (MPCI, delivery orders, eBL), 7 (connections), 9 (MPCI pricing), 10. Nothing here goes beyond it; the needs found outside it are listed at the end.

## What this section holds to

- **Decisions stay with their owners.** NAIC decides whether a bill may load (Assessment Complete, Do Not Load, its requests). A carrier or its agent decides whether to release the goods and issues the delivery order in the system its port uses. A terminal decides its gate and its charges. Customs decides the bonded move. Sila carries the data and the request, and records each answer with the body's own reference. No screen in Sila shows Sila, or anyone working in it, granting any of these.
- **Sila files MPCI; it never registers anyone at NAIC.** Each filer registers on NAIC's portal and gets its own MPCI Party ID (BSD §4.2, §5.3). Sila, as the technology service provider, sends that filer's bills under that filer's ID and liability.
- **Every check is a fixed rule** on confirmed fields, citing NAIC's specification or the authority's notice. Reading a bill is OCR and fixed rules, the sender confirming every value; AI reading is a later hook (ARC).
- **Every value an authority sets is data:** cut-offs, response codes, error codes, code lists, the delivery-order channel of each port, terminal tariffs, corridor rules, fees. Where the research does not settle a value, the item says "To confirm with …" and the mechanism reads it from data.
- **Wording:** every label below is a catalogue message (EN and AR) in a word module; screens hold no words; a document has one name, the library's (`library.ts`); NAIC's own codes (ACT, ACW, RFI, DNL, PSF, EXP) are typed values with their names from the catalogue. Arabic terms are given as UAE practice writes them; the UAE glossary (UXD) fixes one per term, and NAIC's Arabic for its own terms is to confirm with NAIC.

## What this section assumes from the others

| Section | What CAR assumes it provides |
|---|---|
| ARC (architecture) | The UAE deployment profile (`HOME` = AE, Asia/Dubai, AED with 2 decimals); one organisation per emirate administration with scoped visibility; **deadlines and timers counted in hours as well as days** (ARC-017's `dueFrom`; today `kwDay` counts days only, `web/src/lib/format.ts:119`); a scheduler that runs timers with an SLA (ARC-018); **the connector framework** generalised from `dcsa_partners`, the DCSA envelopes and the `outbox` (partners, exchanges with correlation ids, transports, simulators, health checks, on/off per connector); the customer API with company integrations and, if the owner agrees, a standing authority (ARC-050); the signing service; the hash-chained ledger and retention per ARC-045 (at least 5 years from the file's closing). |
| FIL (file and regimes) | The shipment file with **legs** (sea, air, land; from place, to place; its transport document), several declarations per file (DEC-001), the flow and each leg's procedure (FIL-002: home use, bonded transfer, re-export, free-zone move), the seals on a leg (FIL-004 `recordSeals`, `seals` check), the obligations engine on which the MPCI, UCI and ACI deadlines run (FIL-006, FIL-025), the opener and payer rule (whoever opens pays), and the place check moved from "the file's post" to "the leg's arrival post" (the `place` check; today `engine.ts:1947`). |
| RUL (rules pack) | UAE posts (ports, airports, land crossings, inland clearance points) with their administration and UN/LOCODE; free zones; the 12-digit tariff and HS look-up; holidays and weekend; the periods the cut-offs count (RUL-051: `mpci-house`, `mpci-master`, `uci`, `aci`, `fuj-manifest`); the law corpus entries CAR cites (instrument ids); the UAE document library names (bill of lading, house bill, delivery order, arrival notice and others). |
| DEC (declarations and brokers) | The declaration per administration and its number; the broker desk; the transit declaration that a bonded truck leg carries; self-clearance. |
| GOV (government, banks, billing, platform services) | Billing and payments in AED (the company balance, statements, the payment gateway), the charge ledger, sanctions and due diligence (EOCN list added), company verification (KYB), the customs and agency desks. |
| UXD (screens) | The full screen map, navigation, the UAE glossary, the page models and their walks. |

## Items

| ID | Title | Verdict | Size | Phase |
|---|---|---|---|---|
| CAR-001 | Carriage companies and their identities | Generalise | M | Core |
| CAR-002 | A forwarder opens the shipment file | Generalise | M | Core |
| CAR-003 | The bill register: master, house, co-loader and direct bills | New | L | Core |
| CAR-004 | Consolidation and LCL | New | L | Core |
| CAR-005 | The bill's data, its draft and its issue in the UAE | Generalise | M | Core |
| CAR-006 | Bill changes: amendment, switch, split, place of delivery | Generalise | M | Core |
| CAR-007 | Accreditation as an MPCI technology service provider | New | M | Core |
| CAR-008 | The filer's MPCI profile: Party ID, roles, delegation | New | M | Core |
| CAR-009 | The MPCI filing and its data set | New | M | Core |
| CAR-010 | Checks before filing: NAIC's data-quality rules | New | M | Core |
| CAR-011 | Cut-offs: 24 and 6 hours before loading | New | M | Core |
| CAR-012 | EDIFACT syntax layer | Configure (ARC-026's layer) | S | Core |
| CAR-013 | Building CUSCAR from the filing | New | L | Core |
| CAR-014 | Submission to NAIC | Generalise | M | Core |
| CAR-015 | CONTRL: accepted or rejected | New | S | Core |
| CAR-016 | CUSRES: NAIC's assessment and the filing's status | New | M | Core |
| CAR-017 | Answering a request for information or attachment | New | M | Core |
| CAR-018 | Do Not Load | New | S | Core |
| CAR-019 | Updating and cancelling a filing | New | L | Core |
| CAR-020 | Linking the layers: parent bills, expected filers, pending sub-filing | New | M | Core |
| CAR-021 | Filing on behalf of another party | New | M | Core |
| CAR-022 | Filing channels: form, upload, API with a standing filing authority | Generalise | L | Core |
| CAR-023 | Charging the filing per bill of lading | Generalise | S | Core |
| CAR-024 | The filings desk | New | M | Core |
| CAR-025 | NAIC simulator and conformance harness | New | M | Core |
| CAR-026 | Continuity: NAIC or Sila unavailable, a bill filed elsewhere | New | S | Core |
| CAR-027 | Air cargo: master and house air waybills, airline and handler | Generalise | M | Core |
| CAR-028 | PLACI for air | New | S | Core (record only; filing PLACI is outside the scope) |
| CAR-029 | eBL built ready and switched off | Configure | S | Core (off) |
| CAR-030 | The delivery-order channel of each port | New | S | Core |
| CAR-031 | Recording the delivery order, its issuer, number and charges | Generalise | M | Core |
| CAR-032 | When a delivery order can be had, and what it waits on | Generalise | M | Core |
| CAR-033 | Issuing the delivery order in Sila, port by port | New | L | Later |
| CAR-034 | Terminals, inland depots and their tariffs as data | New | M | Core |
| CAR-035 | Container, terminal and gate records | New | M | Core |
| CAR-036 | Carriers' arrival filings recorded: Gulftainer UCI, Dubai ACI, emirate manifests | New | M | Core |
| CAR-037 | Demurrage, detention and storage warnings | Generalise | M | Core |
| CAR-038 | Inland moves by truck between ports and inland clearance points | New | L | Core |
| CAR-039 | Bonded transfer requests and corridor rules | New | M | Core |
| CAR-040 | Seals, e-seals and truck tracking as records | New | S | Core |
| CAR-041 | Terminal and port connectors | New | L | Later |
| CAR-042 | What each party sees of the carriage | Generalise | M | Core |

Sizes are for one engineer who knows the codebase and include, per the repo's rules, the catalogue messages (EN and AR), a `policy.ts` rule for every new command, the page models, the walks (every value of every new choice at least once, every party's screen at every step) and the live suites. Summed by the size bands (S 1 week, M 2 to 4, L 4 to 12): the MPCI cluster (CAR-007 to CAR-026) is about 45 to 90 engineer-weeks, the section's Core items about 85 to 190, and the Later items (CAR-033, CAR-041, PLACI filing) about 10 to 28 more; NAIC's accreditation calendar runs beside the engineering.

---

## The section's data

The entities below are shared by the items; each item says which it adds or changes. They are JSONB aggregates with indexed columns (server `db/schema.ts`), commands go through `server/src/core/registry.ts` and the rules core, and every change writes the command log, the ledger and, where it sends anything, the outbox in one transaction (as today).

| Entity | Holds | Kept by | Read by |
|---|---|---|---|
| `Bill` (new aggregate `bills`) | One transport document of the carriage chain: its level (master, house, direct), mode, issuer and issuer role, number, parent and children, places, voyage or flight, parties, containers, goods items, form (negotiable or not), versions; linked to zero or more file legs | Its issuer, or the filer that records it | Filer, issuer, linked file's parties by the release rules (CAR-042) |
| `Consolidation` (new) | A forwarder's or NVOCC's grouping of house bills under one master (line's bill or master co-loader's bill), its containers and its CFS | The consolidating company only | The consolidator; the master's line sees the master only |
| `MpciProfile` (on `Org`) | The company's MPCI Party ID(s), its registered filer roles, its delegation setting at NAIC as it states it, its liability emirates (shipping agents), its NAIC contacts, its evidence | The company's admin | The company; Sila's staff (verification) |
| `MpciFiling` (new aggregate `mpci_filings`) | One bill's filing with NAIC: filer, liable party, versions, each version's data set and its hash, its messages, CONTRL and CUSRES results, current status, deadlines, charge | The filer | Filer; liable party; linked file's importer side (status line only) |
| `Exchange` (ARC-021's, connector `naic-mpci`) | One message in or out: CUSCAR, CONTRL, CUSRES, attachment; interchange and message references; payload digest; stored bytes | The system | Filer (its own), Sila ops |
| `DoChannel` (data) | Per post (and terminal where it differs): who issues the delivery order, in which system, under which instrument, whether Sila may issue it | Sila's staff (permission `rules`) | Every party on a file at that post |
| `Terminal`, `TerminalTariff`, `LineTariff`, `CorridorRule` (data) | Terminals and inland depots, their published charges, the lines' free days, the bonded corridors' conditions | Sila's staff (permission `rules`) | Warnings, requests, screens |
| `ContainerRecord` (on the file) | Each container of the file: number, size type, seals, events with their source references | The file's carriage parties and importer side | File parties |
| `CarrierFiling` (on the file) | A carrier's own filing to another body (UCI, ACI, emirate manifest, PLACI): kind, filer, reference, deadline, time recorded | Recorded by whoever holds the reference | File parties |
| `InlandMove` (on the file, per land leg) | A truck (or rail) move: from, to, purpose, arranged by, haulier, truck, containers, seals, tracking, request and answer, times | The leg's carriage parties | File parties; the destination customs desk on a shared file (DEC) |

---

## A. Carriage parties and opening

### CAR-001 · Carriage companies and their identities

**Purpose.** Every carriage company on Sila holds the identities UAE practice and NAIC need, so filings, delivery orders and requests name it correctly.

**Who.** Forwarders and NVOCCs (organisation kind `trading`, profile `forwarder`), shipping lines and shipping agents (kind `carrier`), airlines and their ground handlers (kind `carrier`, mode air), hauliers (new profile, see below), terminal operators (data, CAR-034). Trade workspace; their admin keeps the identities.

**Today in the code.**
- `OrgKind` has `carrier`; a forwarder is `trading` with `profile: "forwarder"` (`web/src/lib/sila/types.ts:18,21`). `CarrierProvider` already names SMDG, NMFTA (SCAC) and IATA codes (`types.ts:30`). An org's `modes` limit where a carrier is offered (`types.ts:61`). `ids` holds `cr`, `importLicence`, `brokerLicence`, `vat`, `chamber`, `customsCode`, `aeo`, `bic`, `lei` (`types.ts:42`), one each, for one country.
- `agentsFor` offers agents "here" by `isHome(o.country)` (`web/src/lib/sila/carrier.ts:47`).
- Verdict: **generalise.** Today the code holds one customs code and one set of identities per company; the UAE needs identities per emirate and the federal MPCI Party ID.

**Mechanism.**

Data added to `Org`:

| Field | Type | Notes |
|---|---|---|
| `carriage.roles` | `("line" \| "agent" \| "forwarder" \| "nvocc" \| "masterColoader" \| "subColoader" \| "airline" \| "handler" \| "haulier")[]` | What the company does; a company may hold several (NAIC lets a forwarder that is also a shipping agent register once with both roles, and a company that is both a line and an agent register separately for each: webinar "Registration Process") |
| `carriage.codes[]` | `{ list: "SMDG" \| "SCAC" \| "IATA" \| "IATA-CASS" \| "terminal", code: string, by: person, at }` | Line code from SMDG (NAIC requires it for lines, BSD §5.1); SCAC for NVOCCs; IATA two-character code for airlines |
| `carriage.agentCodes[]` | `{ administration: AdminId, kind: "agentCode" \| "forwarderCode", code, validUntil?, evidence: docId }` | Codes an emirate issues to agents (Sharjah's agent or importer code, AED 125 new, AED 25 renewal: `research/ports.md` §2). Per administration (ARC) |
| `carriage.lines[]` | `{ line: orgId \| name, emirates: AdminId[], liability: boolean, filing: boolean }` | For a shipping agent: the lines it represents and in which emirates; mirrors NAIC's agent registration (lines chosen; legally responsible or filing only; emirates of liability if not UAE-wide) |
| `ids.trn` | string | The UAE tax registration number (NAIC asks a TRN of local companies; webinar) |
| `ids.tradeLicence[]` | `{ authority, number, expires? }` | Trade licence(s), mainland or free zone (the shape ARC-011 and GOV-044 register) |
| `mpci` | `MpciProfile` | CAR-008 |

New profile `haulier` (kind `trading`): a road transport company, named on inland moves (CAR-038). It has no checklist items of its own; it records truck, start and arrival on its link or account.

Commands:

| Command | Inputs | Policy rule (`policy.ts`) | Effect |
|---|---|---|---|
| `setCarriageIds` | org id, patch of the fields above | `canSetCarriageIds`: the actor is an admin (`isAdmin`) of that company, its kind is `trading` (profile `forwarder` or `haulier`) or `carrier`, it isn't suspended or removed | Saves; audit line; a code changed after a filing used it is flagged on that filing (CAR-019) |
| `verifyCarriageIds` | org id, field, decision, note | `staffCan(st, a, "companies")` | Records Sila's check of an identity against its evidence (a code isn't looked up anywhere public, except lines' MPCI IDs, which NAIC publishes on its portal: BSD §5.3.2) |

Rules: an SMDG code is 3 characters (to confirm against SMDG's list format); codes are kept as entered, upper case, never invented. An identity that expires (`validUntil`) raises a reminder 30 days and 7 days ahead (data) to the company's admin.

Audit: each change goes to the company's audit log with the old and new value; ledger event `org.carriageIds`.

**Screens and controls.** Company settings, tab "Carriage" (UXD places it).

| Control | English | Arabic (UAE practice) | States |
|---|---|---|---|
| Section | What the company does | نشاط الشركة | Checkboxes for each role; at least one for a carriage company |
| Field | Line code (SMDG) | رمز الخط (SMDG) | Shown for role line; required to file as a line |
| Field | SCAC | SCAC | Shown for NVOCC |
| Field | Airline code (IATA) | رمز شركة الطيران (IATA) | Shown for airline |
| List | Codes by emirate | الرموز حسب الإمارة | Row per administration: kind, code, valid until, evidence; "Add a code" |
| List | Lines we represent | الخطوط التي نمثلها | For agents: line, emirates, liable for filing, files for it |
| Field | Tax registration number (TRN) | رقم التسجيل الضريبي | 15 digits (RUL's format rule) |
| Button | Save | حفظ | Disabled until a field changed; error names the field |

**Edge cases.** A company abroad (an overseas forwarder delegated by a local one) has no TRN and no emirate codes; it holds its MPCI Party ID only (NAIC registers overseas forwarders only if a local forwarder delegates them: BSD §4.6.1). A line with no UAE presence delegates liability to agents, at most one per emirate (BSD §4.6.2): Sila refuses a second liable agent for the same line and emirate on its own register and says which company already holds it.

**Legal basis.** NAIC MPCI Business Specification Document v1.0 (15 March 2025) §§3.1, 4.6, 5.3; NAIC MPCI webinar (registration steps). Sharjah agent code fee: `research/ports.md` §2 [10].

**Size.** M. **Dependencies.** ARC (administrations), GOV (KYB). **Phase.** Core.

**Acceptance.** Every company that may be named as a filer, an issuer or an agent on a UAE file holds at least one carriage role; every role's required identity is present before the command that needs it accepts (guard over every command that reads `carriage`); walks open files with each role; live suite `carriage-ids.cjs` (EN laptop, AR phone).

### CAR-002 · A forwarder opens the shipment file

**Purpose.** A forwarder opens a file for its customer's import from the carriage side, and pays for it, as the scope allows (SCOPE §5).

**Who.** A forwarder or NVOCC with an account (trade workspace); the importer it names (by its company on Sila or by e-mail); the importer's broker later.

**Today in the code.** `createShipment` refuses any opener but the importer: `need(importer === a.org …, "client_opens")` (`web/src/lib/sila/actions.ts:1112`). The payer is the importer when it is a member, else the opener (`web/src/lib/sila/billing.ts:33`). `arrangeClearance` lets the importer leave the clearance to its forwarder, the line or the supplier (`registry.ts:306`; `actions.ts:5459`). Verdict: **generalise** (FIL sets the general opener rule; CAR adds the carriage-side opening).

**Mechanism.**
- `createShipment` records FIL's `opener: { org, as: "importer" | "broker" | "forwarder", person, at }` (FIL-001, FIL-013). For `as: "forwarder"`: the actor's company has role forwarder or NVOCC, is verified, its papers are in (`needPapers`); the importer is named (company id or `{ name, email, country: AE }`); mode, the bill (a `Bill` id from CAR-003, optional), goods lines from the house bill's goods (HS from the bill or the tariff look-up, RUL), the port of discharge and the clearance post (FIL legs).
- Payer: the opener (SCOPE §9: whoever opens the file pays for it). `payerOf` changes from "the importer if a member" to "the opener" in the UAE deployment (GOV owns the charge).
- Policy: FIL-013's `canOpenFile`, forwarder branch (company role forwarder or NVOCC; verified; not suspended; seat present). This item adds no rule of its own.
- What the forwarder may do on the file before the importer joins: the carriage side (bills, MPCI, DO, containers, moves), and asking documents of the supplier (shipper) by link. What it may not: appoint the broker, consent to customs, release the importer's documents to customs or banks, which stay the goods owner's (GCC Common Customs Law Arts. 110–111, cited at `types.ts:1156`). The importer is invited (`inviteOrg`) and accepts the file (`acceptShipment` pattern) before it is shared with customs (DEC).
- An importer that declines the file: the file stays the forwarder's with its carriage records; nothing goes to customs; the forwarder may cancel it (no refund, as `billing.ts` says today).
- Notifications: the importer gets "A forwarder opened a file for your goods" with the forwarder, the bill number and the goods (catalogue `file.openedByForwarder`), by e-mail with a link.
- Audit and ledger: `audit.createShipment.openedFor` (exists) with `opener.as`.

**Screens and controls.** New-file wizard (`/trade/new`), first step for a forwarder: "Open a file for" (لصالح) with the importer picker; "From a bill" (من بوليصة) lists the forwarder's bills not yet on a file (CAR-003); the rest of the wizard as FIL defines it. Button "Open the file" (فتح الملف); disabled until the importer and the mode are given; the fee line (GOV) shows what opening costs the forwarder.

**Edge cases.** The importer is already on Sila under another e-mail: matched by its trade licence or TRN where given (GOV's matching), else invited as new; Sila's staff merge duplicates. The same house bill opened twice: refused, naming the file that holds it.

**Legal basis.** SCOPE §5; GCC Common Customs Law Arts. 110–111 (the owner's authorisation for clearance).

**Size.** M. **Dependencies.** FIL (opening, payer), GOV (billing), CAR-003. **Phase.** Core.

**Acceptance.** A file opened by a forwarder is charged to the forwarder in every case; no customs-facing act is accepted from the forwarder unless the importer delegated it (guard over the commands DEC and FIL mark goods-owner acts); walks: each opener × each mode; live suite `forwarder-opens.cjs`.

---

## B. Bills of lading and consolidation

### CAR-003 · The bill register: master, house, co-loader and direct bills

**Purpose.** One record per transport document in the carriage chain, standing on its own (a forwarder can hold and file a bill before any file exists) and linked to the file legs it carries goods for.

**Who.** The issuer (line, NVOCC, forwarder, master or sub co-loader, airline), the filer (CAR-008), the linked file's parties. Trade workspace; the issuer's request link where it has no account.

**Today in the code.**
- `BlForm` lives on the shipment (`Shipment.bl`, `types.ts:1163`; type at `types.ts:605`), one per file, with `house: boolean`, `shared` (the goods share a container: `types.ts:626`), containers with seals, goods lines with HS, places, dates, consignee, notify, booking, CY/SD/CFS terms.
- `underHouseBill` and `houseBillExpected` decide whether the file travels under a forwarder's house bill (`engine.ts:3588,3600`); `MASTER` is a document the agent gives at arrival (`engine.ts:3625`); document types `BL`, `EBL`, `HBL`, `FBL`, `SWB`, `TELEX`, `AWB`, `HAWB`, `MANIFEST`, `MASTER` exist (`types.ts:272`).
- Verdict: **new** aggregate, reusing `BlForm`'s fields and checks (`blComplete`, `engine.ts:3492`).

**Mechanism.**

`Bill`:

| Field | Type | Notes (source) |
|---|---|---|
| `id` | `BL-…` | Sila's id |
| `mode` | `"sea" \| "air"` | Air: CAR-027 |
| `level` | `"master" \| "house" \| "direct"` | Master: the line's bill over a consolidation, or a master co-loader's bill; direct: the line's bill to a shipper with no consolidation (BSD §3.2) |
| `issuerRole` | `"line" \| "nvocc" \| "forwarder" \| "masterColoader" \| "subColoader" \| "airline"` | BSD §3.1 |
| `number` | string ≤ 35 | The issuer's own number; unique per issuer while not cancelled or expired (BSD §6.2.2) |
| `issuer` | org id or `{ name, mpciId? }` | A party not on Sila is named |
| `parent` | `{ bill?: BillId, number: string, filerMpciId: string }` | The bill above it in the chain (BSD §6.1.3.1) |
| `children` | `{ expected: number, filers: { mpciId, count }[], bills: BillId[] }` | Number of house bills and who is expected to file them (BSD §5.1 "Number of house bills", "Parties responsible for filing related bills") |
| `movement` | `"import" \| "transit" \| "transshipment" \| "frob"` | Cargo movement type (BSD §5.1); FROB filed by the line only (BSD §3.4) |
| `negotiable` | `{ form: "straight" \| "toOrder" \| "toOrderOfBank" \| "toOrderOfShipper" \| "toOrderOfThirdParty" \| "blank", bank?: string }` | Drives the consignee rule (BSD §5.2) |
| `voyage` | `{ vessel, imo, voyageNo, lineCode (SMDG) }` | Required on the line's bill only (BSD §5.1 note 2) |
| `places` | `{ receipt?, loading, transshipment: [], lastForeign, firstUae, discharge, delivery? }` each a UN/LOCODE + name | Receipt and delivery for forwarders' bills (note 1); last foreign port and first UAE port for the line's bill (note 2) |
| `times` | `{ etd?, loadingAt?, atd?, eta? }` ISO date-times in UTC with the port's zone | ETD/ETA required on the line's bill (note 2); `loadingAt` anchors the cut-off (CAR-011) |
| `parties` | `{ shipper, consignee?, notify?, forwardingAgent?, deliveryAgent?, payerForImporter? }` each `{ org?, name, street, city, postal?, country (ISO 3166), phone?, email? }` | BSD §5.1, §5.2, Appendix C; `payerForImporter` is "Payer on behalf of the importer", the bank under a to-order-of-bank bill |
| `containers[]` | `{ no (ISO 6346), sizeType (ISO 6346 code), fill: "full" \| "part" \| "empty", seals: { no, by: "carrier" \| "shipper" \| "customs" \| "terminal" }[] }` | Empty containers are outside MPCI (BSD §3.5) |
| `goods[]` | `{ desc, hs (6 to 12 digits), packages, packageType (UN/ECE Rec. 21), grossKg, cbm?, marks?, containers: string[] }` | Description and HS required for non-consolidated cargo (BSD §5.1) |
| `issuedOn?`, `onBoard?` | date | Issue date (webinar "Other B/L details"); on-board notation (UCP 600 Art. 20, kept from `BlForm`) |
| `kind` | `BlKind` (`types.ts:598`) plus `"telex"` | Paper, sea waybill, eBL (off: CAR-029) |
| `doc?` | doc id | The issued document once uploaded or issued |
| `legs[]` | `{ file, leg }` | Links to FIL legs; a house bill links to one file, a master to none or many (CAR-004) |
| `state` | `"draft" \| "final" \| "issued" \| "cancelled"` | Draft until the issuer fixes it for filing; final when its data is the one filed; issued once the document exists |
| `versions[]` | snapshots with `by`, `at`, `why` | Every change after `final` makes a version (CAR-019 reads it) |

Commands:

| Command | Inputs | Policy | Effect |
|---|---|---|---|
| `openBill` | mode, level, issuer role, number, parent?, data | `canOpenBill`: the actor's company holds the issuer role it states, or files for the issuer under delegation (CAR-021); verified; seat | New `Bill` in `draft` |
| `saveBillData` | bill id, patch | `canEditBill`: the bill's issuer or its recorded filer; bill not `cancelled`; after `final` a change makes a version | Saves; recomputes the checks (CAR-010) |
| `finaliseBill` | bill id | `canEditBill`; required fields present for its level and role | `final` |
| `linkBill` | bill id, file id, leg id | The bill's issuer or filer, and the file's opener or importer side agree: the first proposes, the second accepts (`acceptBillLink`) | Adds to `legs`; the file's transport row (FIL) takes the bill; a mismatch of consignee, goods or port of discharge with the file is a flag (existing checks, `engine.ts:1917–1963`, read the bill) |
| `acceptBillLink` / `declineBillLink` | link id | The other side of the proposal | Linked, or the proposal ends with the reason |
| `unlinkBill` | bill id, file id | The proposer or the file's importer side, before the file's declaration is filed (DEC) | Removed; history on both |
| `cancelBill` | bill id, reason | Issuer; no live MPCI filing (cancel that first: CAR-019) | `cancelled`; children re-parented or flagged |

Rules: number unique per issuer and live bill; a house has exactly one parent; a master's `children.expected` equals the count of its houses once the consolidation is closed (CAR-004); the parent of a sub co-loader's house is the master co-loader's bill (BSD §6.1, the BL 1 / BL 1.1 / BL 1.1.1 example). Places are picked from UN/LOCODE (`placeOn`, as `saveBl` does today: `actions.ts:2366`).

Audit and ledger: `bill.opened`, `bill.saved` (field names, not values, in the audit line; values in the version), `bill.linked`, `bill.cancelled`.

**Screens and controls.** "Bills" (بوالص الشحن) list in the forwarder's or line's workspace; a bill's page with tabs "Details" (البيانات), "Containers and goods" (الحاويات والبضاعة), "Consolidation" (التجميع) for masters, "Filing" (الإيداع) (CAR-024), "Files" (الملفات), "History" (السجل).

| Control | English | Arabic | States |
|---|---|---|---|
| Filter | Level: master, house, direct | المستوى: رئيسية، فرعية، مباشرة | — |
| Filter | Filing status | حالة الإيداع | NAIC's statuses (CAR-016) |
| Button | New bill | بوليصة جديدة | Disabled without a carriage role |
| Button | Fix the data for filing | اعتماد البيانات للإيداع | Disabled while a required field is missing (the field is named) |
| Button | Link to a file | ربط بملف | Opens the file picker (files the company is on) or "Ask the importer" by e-mail |
| Empty state | No bills yet | لا بوالص بعد | With "New bill" and "Upload bills" (CAR-022) |

**Edge cases.** A bill whose issuer is not on Sila (the line's master over a forwarder's house): recorded by number and the line's MPCI Party ID (public on NAIC's portal) as a parent reference, never as a Sila company acting. A house bill's goods split over two importers' files: refused; one house, one consignee, one file (a split is a bill change, CAR-006).

**Legal basis.** BSD §§3.1–3.2, 5.1–5.2, 6.1; UN/LOCODE; ISO 6346; UN/ECE Rec. 21.

**Size.** L. **Dependencies.** FIL (legs), RUL (places, tariff), CAR-001. **Phase.** Core.

**Acceptance.** For every bill: one parent at most, no cycle, the level agrees with its parent's and children's levels, and every required field for its level and role is present before `final` (guards over every bill the walks build); the existing transport checks give the same result whether they read `Shipment.bl` or a linked `Bill` (an old-against-new run over the walks shows no other difference); live suite `bills.cjs`.

### CAR-004 · Consolidation and LCL

**Purpose.** A forwarder or NVOCC groups house bills under one master, loads them in shared containers, files every layer NAIC needs, and deconsolidates at arrival, without any consignee seeing another's goods.

**Who.** The consolidator (forwarder, NVOCC, master co-loader), its sub co-loaders, the line (master bill), each house bill's consignee (through its own file). Trade workspace of the consolidator.

**Today in the code.** One file has one bill; `BlForm.shared` says the goods share a container (`types.ts:626`); `blComplete` accepts "containers with seals or shared" (`engine.ts:3492`). Under a house bill the forwarder's agent issues the delivery order (`engine.ts:3588`; `carrier.ts:44`). No grouping across files exists. Verdict: **new.**

**Mechanism.**

`Consolidation`: `{ id, owner: orgId, master: BillId | { number, lineMpciId, lineCode }, coloaderMaster?: BillId, houses: BillId[], containers: string[], loadingCfs?: place, destuffingCfs?: place, state: "open" | "closed" | "loaded" | "arrived" | "deconsolidated" }`.

| Command | Policy | Effect |
|---|---|---|
| `openConsolidation` (master ref, containers) | Consolidator role; verified | `open` |
| `addHouse` / `removeHouse` (house bill) | Owner; house's parent becomes this master; after a filing is accepted, an update is due (CAR-019) | Counts and expected filers recomputed |
| `moveHouse` (house, to consolidation) | Owner of both | Re-parents (BSD §6.2.1 "Consolidation and deconsolidation"; after a DNL: CAR-018) |
| `closeConsolidation` | Owner; every house `final` | `closed`: the master co-loader bill's "Number of house bills" fixed |
| `recordLoaded` / `recordArrived` | Owner or the line's agent on Sila | Times; the cut-off clocks of the houses stop at loading (CAR-011) |
| `recordDeconsolidated` (CFS, time, reference) | Owner or its agent at arrival | House delivery orders can be recorded (CAR-031) |

Rules: a house's goods are placed in the consolidation's containers (each goods line names its container); the sum of houses' packages and gross weight in a container does not exceed what the master states for it (flag, not block: the line's figures may be "said to contain"); a sub co-loader's houses sit under the master co-loader's bill, itself a house of the line's master (BSD §6.1 example).

Privacy: the consolidation is the owner's alone; each house's file sees its own house and the master's number only (CAR-042).

**Screens and controls.** Consolidation page (التجميع): header with master number, line, vessel and voyage, containers; table of houses (number, consignee, packages, weight, cbm, container, filing status, file link); buttons "Add a house" (إضافة بوليصة فرعية), "Move to another master" (نقل إلى بوليصة رئيسية أخرى), "Close the consolidation" (إقفال التجميع: disabled while a house isn't fixed for filing, naming it), "Record loading" (تسجيل التحميل), "Record deconsolidation" (تسجيل التفريغ في محطة الشحن); a summary row per container: packages, weight, cbm against the master's.

**Edge cases.** A house added after the master's filing: the master co-loader's filing must be updated with the new count; Sila raises it on the master's filing (CAR-020). A consignee that is also the consolidator (buyer's consolidation): allowed, one file per house still.

**Legal basis.** BSD §§3.1, 3.3, 6.1, 6.2.1.

**Size.** L. **Dependencies.** CAR-003, CAR-020, FIL. **Phase.** Core.

**Acceptance.** For every consolidation: each house has the consolidation's master as parent, the master's expected count equals its houses once closed, and no house appears in two open consolidations (guards); no party but the owner reads another consignee's house (a `sees.ts` guard over every walk step); walks add a consolidation with two consignees and a sub co-loader; live suite `consolidation-lcl.cjs`.

### CAR-005 · The bill's data, its draft and its issue in the UAE

**Purpose.** The forwarder or line keeps the bill's data in Sila (for MPCI and for the file), checks the draft with its shipper where it wants, and uploads the bill it issued in its own system; only an eBL is issued in Sila, and eBLs are off in the UAE until the Maritime Law's implementing rules (CAR-029).

**Who.** Issuer; shipper (supplier) by link or account; the file's parties.

**Today in the code.**
- `startBl` requires `billKind === "ebl"` and an issuer that issues eBLs (`actions.ts:2325–2335`; `UPLOAD_ONLY`, `actions.ts:2322`); `saveBl` (`actions.ts:2342`), `sendBlForCheck` (`actions.ts:2378`), `answerBl` (`actions.ts:2400`), `issueBl` (`actions.ts:2476`) work the draft; `issueBl` refuses anything but an eBL and refuses when eBLs are off (`actions.ts:2500–2502`). Registry `registry.ts:315–325`. Screens: `BlScreen` (`web/src/components/sila/bl-screen.tsx`, routes `/trade/bl`, `/request/bl`), `BlFields`, `BlPaper` (`components/sila/bill.tsx`).
- Paper bills and sea waybills come in as documents (`submitDocument`, `registry.ts:216`), read by OCR and fixed rules with the sender confirming.
- `saveBl` checks that the port of discharge is one of `POSTS` (`actions.ts:2370`) and cites one country's maritime law in comments and checks (`issueBl`).
- Verdict: **generalise.** Today the draft editor serves the eBL only; the UAE needs the same editor for the bill's data (CAR-003) whatever its kind, because MPCI is filed before the bill is issued.

**Mechanism.**
- The editor (`BlFields`) edits a `Bill` (CAR-003) instead of `Shipment.bl`; `startBl`/`saveBl` become thin wrappers over `openBill`/`saveBillData` for a file's own bill. The fields CAR-003 adds (movement type, places of receipt and delivery, last foreign port, first UAE port, IMO, SMDG code, parties' addresses and contacts, container size type and fill, package type, negotiable form) are added to the form, each with its catalogue label and its "why" (the form says why each is asked: NAIC's data set).
- `sendBlForCheck` / `answerBl` work for any kind (the shipper checks the data the forwarder will file and print). The owner's rule that only an eBL is *issued* in Sila stays: for paper, sea waybill and telex release, the issuer uploads the bill it issued (`submitDocument` on the transport row), and Sila compares it with the bill's fixed data:

| Fixed rule `bill.issuedMatchesFiled` | Compared (confirmed values of the uploaded bill against the `final` data) | Result |
|---|---|---|
| Number | equal | fail: the filing names another bill |
| Consignee name, form (to order or straight) | equal (name by `nameKey`) | fail: update the filing (endorsement or correction: CAR-019) |
| Containers and seals | same sets | fail |
| Packages, gross weight | equal; weight within the existing `kgAgree` tolerance | flag |
| Port of loading, port of discharge | same UN/LOCODE | fail |
| Goods description | not compared word by word; HS codes compared where both state them | flag |

  A fail or flag on a filed bill puts "Update the filing" on the filer's filing (CAR-019); nothing is changed in the filing by Sila on its own.
- The place check of `saveBl` (`pod` in `POSTS`, `actions.ts:2370`) reads RUL's UAE posts and the leg's arrival post (FIL).
- Citations: today the code holds one country's maritime law in `issueBl` and checks; the UAE needs Federal Decree-Law 43/2023 (Maritime Law) where a rule rests on it (articles to confirm with a UAE lawyer; RUL's corpus holds them).

**Screens and controls.** The bill page's "Details" tab is the editor; button "Send the draft to the shipper" (إرسال المسودة إلى الشاحن), shipper's "Approve" (اعتماد) / "Ask for a change" (طلب تعديل) with a note; issuer's "Upload the issued bill" (رفع البوليصة الصادرة). The issued bill row shows the comparison result once, with the differing fields listed; finished checks collapse to one line.

**Edge cases.** The issuer amends the bill after loading (corrections are normal, BSD §6.2): the uploaded new version is compared again; a draft never sent to the shipper is fine (the check is the issuer's choice).

**Legal basis.** BSD §§5.1, 6.2; Federal Decree-Law 43/2023 (Maritime Law), Art. 163 (electronic bills: `research/legal.md`); UCP 600 Arts. 20–21 (kept).

**Size.** M. **Dependencies.** CAR-003, CAR-019, CAR-029, RUL. **Phase.** Core.

**Acceptance.** For every bill with a filing and an uploaded issued document, the comparison runs and every difference in a compared field is either matched by an update version of the filing or shown as a fail (guard); walks cover each kind (paper, sea waybill, telex, eBL off); live suite `bill-data.cjs`.

### CAR-006 · Bill changes: amendment, switch, split, place of delivery

**Purpose.** Every change to a bill in UAE practice is asked of its issuer and recorded with the issuer's answer, its fee and the new version; the filing follows.

**Who.** The holder or the importer side asks; the issuer (line, forwarder) answers; the filer updates the filing.

**Today in the code.** `askAmendment` / `endBlAmendment` (`actions.ts:2711,2734`; `registry.ts:333–334`), `canWithdrawBlAmendment` (`policy.ts:929`), `asksBillAmendment` (`policy.ts:208`); `BlForm.amend` keeps the bill as issued until the amendment is reissued (`types.ts:647`). Only for a bill drafted in Sila. Verdict: **generalise.**

**Mechanism.**

`BillChange`: `{ id, bill, kind: "correction" | "consignee" | "placeOfDelivery" | "portOfDischarge" | "vesselVoyage" | "split" | "switch" | "other", asked: { by, at, text, to: issuer }, answer?: { accepted, ref?, fee?: { amount, currency: "AED" }, reason?, at, by }, newVersion?: docId }`.

| Command | Policy | Effect |
|---|---|---|
| `askBillChange` (bill, kind, text, details) | `canAskBillChange`: the bill's holder (eBL), the shipper, or the importer side of a linked file; the bill issued; no open change of the same kind | Request to the issuer (account or link); its row "Change asked" |
| `answerBillChange` (change, accepted, ref?, fee?, reason?) | The issuer | Recorded; on acceptance the issuer uploads the new version (`submitDocument` supersedes) |
| `withdrawBillChange` | The asker, before an answer | Ends |
| `splitBill` (bill, parts: containers or goods lines per part) | Issuer | New bills referencing the original (BSD §6.2.3 options: original unchanged plus a new bill, or original updated plus a new bill) |
| `recordSwitchBill` (bill, new number?, new shipper or consignee) | Issuer | A new version flagged "switch bill" (BSD §6.2.1) |

The kinds tie to UAE bonded practice:
- **Place of delivery for a bonded transfer:** Dubai Notice 03/2026 requires the bill to show Jebel Ali for the transfer from Khor Fakkan or Fujairah; a transfer from Jebel Ali to RAK needs a bill amendment; RAK Circular 3/2026 asks the line to be told 24 hours before arrival to change the place of delivery (`research/ports.md` §3, §10). These conditions are `CorridorRule` data (CAR-039); when a file's legs route through a corridor whose rule requires it, the file shows "Ask the line to change the place of delivery" with the deadline (hours) computed from the vessel's ETA.
- **Fees** are the issuer's (for example a manifest amendment AED 300 and a delivery-order re-issue AED 550 were reported: `research/pains.md`), recorded from its answer, never computed by Sila.

Every accepted change to a filed bill raises "Update the filing" with the matching NAIC update scenario (CAR-019 table).

**Screens and controls.** On the bill: "Ask for a change" (طلب تعديل البوليصة) with the kind select and text; the issuer's request shows "Accept" (قبول) with reference and fee, "Decline" (رفض) with reason; the change row: kind, asked by, when, answer, fee, new version link.

**Edge cases.** A change asked after the goods were delivered: refused (the bill is spent). A change to a to-order bill's consignee before endorsement: the consignee kind becomes an endorsement on the filing (BSD §6.2.1 "Endorsements").

**Legal basis.** BSD §6.2; Dubai Customs Notice 03/2026; RAK Customs Circular 3/2026 (as cited by RAKEZ, `research/ports.md` [40]); Maritime Law (articles to confirm).

**Size.** M. **Dependencies.** CAR-003, CAR-019, CAR-039. **Phase.** Core.

**Acceptance.** Every change answered as accepted on a filed bill leads to exactly one filing update or a recorded "no update needed" with its reason (guard); walks: each kind once; live suite `bill-changes.cjs`.

---
## C. The federal pre-loading filing (NAIC MPCI)

What NAIC's own specification settles (Business Specification Document v1.0, 15 March 2025, "BSD"; NAIC's MPCI webinar; both kept as primary sources in the research):

| Topic | What NAIC says | BSD |
|---|---|---|
| Legal basis | Federal Decree-Law 22/2018, Resolution 15/2019, Cabinet Resolution 23/2023: bills filed before loading at the last foreign departure port, for containerised cargo bound to, in transit through or transshipped in the UAE | §2.2 |
| Who files | Shipping lines (direct or master bills; direct integration or a TSP), shipping agents (delegated), freight forwarders and NVOCCs (house bills; **through a TSP only**), master and sub co-loaders | §§2.1, 3.1, 3.6 |
| Cut-offs | Line's master bill 6 h pre-load; line's direct bill 24 h; forwarder's or sub co-loader's lowest-level house bill 24 h; master co-loader's bill 6 h | §3.3 |
| In scope | Import, transit, transshipment, FROB (FROB from the line only); FCL and LCL | §3.4 |
| Out of scope | Export; bulk, break-bulk, liquid bulk, Ro-Ro; wooden vessels; empty containers; crew's effects | §3.5 |
| Messages | UN/EDIFACT CUSCAR in; CONTRL (accepted or rejected with error codes) and CUSRES (assessment) out; per the MPCI Message Implementation Guide (MIG) and the CONTRL error codes list | §3.6 |
| Responses | Assessment Complete (ACT), Assessment Complete with Warning (ACW), Request for Information or attachment (RFI), Do Not Load (DNL), Pending Sub-Filing (PSF), Filing Expiry (EXP, after 200 days) | §§4.3, 4.5, 6.2.4 |
| Updates | Re-trigger assessment; allowed after loading and after arrival; the latest version's response governs; the latest RFI includes all earlier ones; a cancelled filing cannot be updated; one live filing per bill number per filer | §6.2 |
| Data quality | Missing, inaccurate, late, invalid and duplicate filings; party and goods-description rules | §7, Appendices C, D |
| Party ID | Each filer's MPCI Party ID; lines' IDs public on the portal; forwarders' shared privately | §5.3 |
| Contact | mpci.inquiries@icp.gov.ae (24/7); portal naic.icp.gov.ae (registration and monitoring only, not filing) | §§4.2, 8.3 |
| In force | System live 31 July 2025 with a grace period (every filing answered Assessment Complete, no RFI or DNL) planned to 31 March 2026 (webinar); mandatory from 1 October 2026 after a delay (`research/competition.md`); NAIC said DNL would be rare and not enforced at first (webinar) | — |

NAIC documents not in hand, which the accreditation must obtain: the **MIG** (segments, directory version, code lists, attachment service), the **CONTRL error codes list**, the **Registration and Onboarding Guide**, the **Business Continuity Guide**, and the technical channel for TSPs. Every mechanism below reads them as data.

### CAR-007 · Accreditation as an MPCI technology service provider

**Purpose.** Arkan Labs becomes an NAIC-accredited technology service provider (TSP), so forwarders, NVOCCs and agents can file through Sila (SCOPE §6, §7.4).

**Who.** Arkan Labs (applicant); Sila's operator seats (permission `ops`); NAIC.

**Today in the code.** Nothing for NAIC. The DCSA partner registry, inbound endpoints with hashed keys and JWS, and the outbox (`server/src/dcsa/*`, `db/schema.ts:461–517`) are the nearest base. Verdict: **new.**

**Mechanism.**
1. **Apply** to mpci.inquiries@icp.gov.ae under Arkan Labs (criteria not published: `research/benchmarks.md`). The application pack Sila's team assembles: company papers, security posture (ARC's ISMS and hosting, which the UAE federal cloud policy may require: `research/legal.md`), channels offered (form, upload, API: CAR-022), support model.
2. **Obtain** the MIG, the CONTRL error list, the onboarding guide, the continuity guide, NAIC's test environment address and credentials, Sila's own TSP identifiers (UNB sender id, any certificate): each stored as configuration of the `mpci` connector (ARC), never in code.
3. **Build to the MIG**: the mapping table (CAR-013) and the code lists are loaded from it; its version is recorded on every message.
4. **Test** with NAIC ("Contact NAIC for connectivity and testing": webinar): the conformance harness (CAR-025) runs NAIC's test cases and Sila's own (each update scenario, each response code, each cascade).
5. **Certify and go live**: NAIC's approval recorded (`recordAccreditation`: date, NAIC's reference, scope: maritime, the GOV-055 request it answers); the connector switched to production by Sila's owner.
6. **Keep it**: NAIC's notices of changes (new MIG version, downtime) recorded and acted on; the connector's health on the status page (`ops/status.ts`).

Commands: `recordAccreditation`, `setMpciConnector` (endpoint, ids, certificates, environment: test or production, MIG version) — both `staffCan(st, a, "ops")` and, for production, the owner's seat (`silaOwner`). Audit and ledger for both.

**Screens and controls.** Admin, "Platform health" gains a "NAIC MPCI" card: environment, MIG version, accreditation reference and date, last message sent and received, failures in the last 24 hours, button "Switch to production" (owner only; disabled until accreditation is recorded).

**Edge cases.** NAIC refuses or defers accreditation: the filing features stay in "prepare and export" mode (CAR-022's data export for the forwarder to file through another TSP), clearly said on the desk; nothing claims Sila files.

**Legal basis.** BSD §§2.1, 3.6, 4.2, 8.3; NAIC webinar ("Check if certified with NAIC"; "Contact NAIC for connectivity and testing"); `research/competition.md` (CargoX, ODeX, Trade Tech, CrimsonLogic certified).

**Size.** M of engineering (the pack, the configuration, the go-live switch); NAIC's calendar is outside it. **Dependencies.** ARC (connector framework, hosting, ISMS), CAR-012 to CAR-025, GOV-055 (the application under Arkan Labs and NAIC's answers, recorded with their references). **Phase.** Core (on the critical path).

**Acceptance.** The connector refuses to send to production until an accreditation is recorded and the owner switched it; every message carries the MIG version it was built to; live suite `mpci-admin.cjs`.

### CAR-008 · The filer's MPCI profile: Party ID, roles, delegation

**Purpose.** Sila files only for a company that is registered with NAIC, under the role it registered, with the IDs every filing must carry.

**Who.** The filer company's admin (trade workspace); Sila's staff (verification).

**Today in the code.** None. Verdict: **new.**

**Mechanism.**

`MpciProfile` on `Org`:

| Field | Type | Notes |
|---|---|---|
| `partyId` | string | NAIC's MPCI Party ID from its approval e-mail; reported as 7 characters (`research/pains.md`, to confirm with NAIC: the MIG's format) |
| `roles` | `("line" \| "agent" \| "forwarder" \| "nvocc" \| "masterColoader" \| "subColoader")[]` | As registered at NAIC |
| `delegation` | `"disabled" \| "all" \| "selected"`, `selected: string[]` (MPCI IDs) | The forwarder's setting at NAIC, as it states it (webinar); Sila does not enforce NAIC's setting, it warns when a delegated filing contradicts it |
| `agentFor` | `{ lineMpciId, liability: boolean, filing: boolean, emirates: AdminId[] \| "all" }[]` | A shipping agent's registration |
| `contacts` | `{ mpci: { name, email, phone }, technical?: {…} }` | NAIC uses the MPCI contact for RFIs (webinar); Sila sends its own notices to the company's people |
| `evidence` | doc id | NAIC's approval e-mail or portal page, uploaded |
| `checked?` | `{ by, at, how }` | Sila's staff check of the evidence |
| `delegatesTo[]` | `{ party: orgId \| { name, mpciId }, scope: "all" \| BillId[] }` | Whom this company lets file for it through Sila (CAR-021) |

| Command | Policy | Effect |
|---|---|---|
| `setMpciProfile` | `canSetMpciProfile`: company admin; company verified (GOV KYB) | Saved; filings in progress that used an old Party ID are flagged |
| `checkMpciProfile` | `staffCan(st, a, "companies")` | Recorded |

Rules: no filing is submitted without `partyId` and a role that fits the bill's level and issuer role (table below); a line's own Party ID may be checked against NAIC's public list when Sila's staff load it (data, refreshed by hand until NAIC offers a feed).

| Bill level and issuer role | Filer roles that may file it |
|---|---|
| Line's direct or master bill | line; agent with `filing` for that line |
| Master co-loader's bill | masterColoader; subColoader filing on its behalf (BSD §6.1.3.2) |
| Lowest-level house bill | forwarder, nvocc or subColoader that issued it; masterColoader on its behalf; overseas forwarder delegated by the local one (BSD §4.6.1) |

**Screens and controls.** Company settings, "NAIC filing" (الإيداع لدى المركز الوطني للمعلومات المسبقة; NAIC's Arabic name to confirm): fields "MPCI Party ID" (رمز MPCI), "Registered as" (مسجّل بصفة), "Delegation at NAIC" with its three choices, "Lines we file for" for agents, "NAIC contact", "Approval from NAIC" (upload). Status line: "Checked by Sila on {date}" or "Not checked yet". Empty state on the filings desk until set: "Add your MPCI Party ID to file" with the button.

**Edge cases.** A company registered at NAIC as both forwarder and shipping agent (allowed once with both roles): both roles held. A Party ID entered wrong: NAIC's CONTRL rejection names it (error code from the list); Sila shows "Your MPCI Party ID was refused by NAIC" and stops further submissions until corrected.

**Legal basis.** BSD §§4.2, 4.6, 5.3; NAIC webinar (registration).

**Size.** M. **Dependencies.** CAR-001, GOV (KYB). **Phase.** Core.

**Acceptance.** No submission is accepted by the command for a filer whose profile lacks a Party ID or the role the table requires (guard over every generated filing); live suite `mpci-profile.cjs`.

### CAR-009 · The MPCI filing and its data set

**Purpose.** One filing record per bill per filer, holding each version of the data NAIC receives and everything NAIC answered.

**Who.** The filer (trade workspace); the liable party where another files for it.

**Today in the code.** None for MPCI. `BlForm` and the transport document already hold most of the bill's data (`types.ts:605`); `wcoDataset()` builds a WCO-shaped record with EDIFACT document-name codes (`web/src/lib/sila/wco.ts:51`; code list `DOC_CODE`, `wco.ts:20`). Verdict: **new.**

**Mechanism.**

`MpciFiling`:

| Field | Type |
|---|---|
| `id` | `MP-…` |
| `bill` | BillId |
| `filer` | orgId; `filerPartyId`; `role` |
| `liable` | `{ partyId, org? }` (only under delegation: BSD §5.1 "Party liable for filing") |
| `onBehalfOf?` | `{ partyId, org? }` as issuer when a master co-loader files a sub co-loader's houses or the reverse (BSD §6.1.3.2) |
| `versions[]` | `{ n, data: MpciDataSet, hash (sha256 of the canonical data), purpose: "new" \| "update" \| "cancel", scenario?: UpdateScenario, note?, signed: { person, at, digest }, interchangeRef?, messageRef?, sentAt?, control?: { accepted, codes[], at }, response?: { code, remarks?, requested?: string[], at, ref? } }` |
| `status` | the status of the latest version that has a response, else the transport state (CAR-016 table) |
| `cutOff` | `{ hours: 24 \| 6, anchor: "loading", anchorPort, anchorAt, dueAt }` (CAR-011) |
| `charged?` | charge id (CAR-023) |
| `closed?` | at (final ACT, ACW or DNL) |

`MpciDataSet` (the BSD §5.1 elements, plus the webinar's "Required data elements"; the MIG fixes formats):

| Element (NAIC's name) | From in Sila | Required for |
|---|---|---|
| Bill of Lading Number | `Bill.number` | All |
| MPCI Party ID (filer; and related parties) | `MpciProfile.partyId`; parent's and children's filers | All |
| Negotiable / Non-Negotiable flag | `Bill.negotiable.form` | All |
| Cargo Movement Type | `Bill.movement` | All |
| Bill type (direct or consolidated) and status (new, cancelled) | `Bill.level`, children; the version's purpose | All (webinar "Bill information") |
| Parties responsible for filing related bills | parent's filer ID; children's expected filers | Consolidations (BSD §6.1) |
| Party liable for filing | `liable.partyId` | Delegation only |
| Number of house bills | `children.expected` | Consolidated bills (note 1 in the BSD marks it for forwarders' bills) |
| Shipper name, address | `parties.shipper` | All |
| Consignee name, address | `parties.consignee`, by the BSD §5.2 rule (empty for blank endorsement and to order of a bank; the shipper or third party for to order of them) | All |
| Notify party, delivery agent | `parties.notify`, `parties.deliveryAgent` | Where the bill states them (webinar "Party details") |
| Forwarding agent name | `parties.forwardingAgent` | All |
| Payer on behalf of the importer | the bank under a to-order-of-bank bill (`negotiable.bank`) | That case (BSD §5.2) |
| Voyage number, vessel name, vessel IMO number | `voyage` | Line's bill (note 2) |
| Shipping line SMDG code | `voyage.lineCode` | Line's bill |
| Last foreign port before UAE, first port of arrival in UAE | `places.lastForeign`, `places.firstUae` | Line's bill (note 2) |
| Place of receipt, place of delivery | `places.receipt`, `places.delivery` | Forwarder's bill (note 1) |
| Port of loading, ports of transshipment, port of discharge | `places` | All |
| ETA (UAE), ETD (last foreign port) | `times.eta`, `times.etd` | Line's bill (note 2) |
| Container number, type and size, full or empty, seal number | `containers` | Containerised cargo |
| Goods description, package type and quantity, goods weight, volume, container goods placement | `goods` | All; description for non-consolidated cargo |
| HS code | `goods[].hs` (the file's 12-digit tariff line where linked; else as the filer states; how many digits NAIC takes is to confirm in the MIG) | Non-consolidated cargo |
| Issue date and other optional details | `issuedOn` | Optional (webinar) |

Commands:

| Command | Inputs | Policy | Effect |
|---|---|---|---|
| `prepareMpci` | bill id | `canPrepareMpci`: the actor's company may file this bill (CAR-008 table) or is delegated (CAR-021); the bill is `final` or `issued`; no live filing for this bill by this filer (BSD §6.2.2); **a house or direct bill is linked to a shipment file** (SCOPE §6: Sila files from the shipment file), unless the deployment setting `mpci.withoutFile` is on (off by default; open question 3); a master or master co-loader bill needs no file of its own, since it spans the files of its houses | New filing, version 1 built from the bill and the linked file; checks run (CAR-010) |
| `saveMpci` | filing id, patch to the bill's data | `canEditBill` on its bill | The bill changes (one source of data); the filing's draft version rebuilt |
| `submitMpci` | filing id, acceptWarnings?, note? | `canFileMpci`: filer's person (signed act); profile complete; no blocking check fails; the version's hash differs from the last accepted one (no duplicate filing, BSD §7); the connector is on | Version signed, queued (CAR-014) |
| `withdrawMpciDraft` | filing id | Filer; nothing sent | Removed |

`submitMpci`, `amendMpci`, `cancelMpci` and `answerMpciRfi` join `SIGNED` (`actions.ts:8970`): the person signs a statement naming the bill, the role, the liable party and NAIC (signing service as today: `server/src/auth/signing.ts`).

Audit and ledger: `mpci.prepared`, `mpci.submitted` (version, hash, interchange ref), and every answer (CAR-015, CAR-016). Retained for ARC-045's period (at least the 5 years GCC Common Customs Law Art. 127 sets for records: `research/legal.md`; whether NAIC sets a longer period for TSPs is to confirm).

**Screens and controls.** The bill's "Filing" tab: the data set in NAIC's order with each value and where it came from; the checks (CAR-010) leading with what fails; the cut-off (CAR-011); button "File with NAIC" (إيداع لدى المركز): states (enabled; disabled with the reason: profile missing, check failing, cut-off unknown is not a block, connector off; pending while queued; done with the time sent).

**Edge cases.** The filer's data changes between preparing and filing: the draft version follows the bill; once sent, a later change is an update (CAR-019). A bill outside MPCI (bulk, Ro-Ro, empty container, export: BSD §3.5): `prepareMpci` refuses and says why (rule from the bill's data, citing the BSD).

**Legal basis.** BSD §§3, 5, 6, 7; NAIC webinar.

**Size.** M. **Dependencies.** CAR-003, CAR-008, CAR-010, CAR-011, CAR-014. **Phase.** Core.

**Acceptance.** Every data set element NAIC lists maps to exactly one source in Sila for every bill level and role (a guard over the element table and the walks' bills); no two versions sent for one filing have the same hash; live suite `mpci-file.cjs`.

### CAR-010 · Checks before filing: NAIC's data-quality rules

**Purpose.** Catch before filing what NAIC would reject or ask about, by fixed rules that cite NAIC's own guidance; the filer decides.

**Who.** The filer; the shipper (supplier) when the data comes from its documents.

**Today in the code.** The check engine (`engine.ts`, about 39 checks each citing its law) and the "fail" or "warn" states. Nothing for NAIC. Verdict: **new** checks on the existing engine.

**Mechanism.** Each check is a rule `{ id, level: "block" | "fail" | "warn", cite: BSD section, test }`. "Block": NAIC's syntax would reject it (CONTRL), so Sila does not send; "fail": NAIC would likely ask (RFI) or the data is wrong, and the filer may still file with a note (people decide); "warn": worth a look. The vocabulary lists (fillers, generic descriptions) are data (`mpci-lexicon.json`), loaded from BSD Appendix C and D, versioned.

| Rule | Level | Test | Cite |
|---|---|---|---|
| `mpci.required` | block | Every element required for the bill's level and role present | BSD §5.1 |
| `mpci.scope` | block | Containerised, inbound (import, transit, transshipment, FROB), not empty, not a wooden vessel | §§3.4–3.5 |
| `mpci.frobLine` | block | FROB only on a line's bill | §3.4 |
| `mpci.consignee` | block | Straight bill: consignee given; blank endorsement or to order of a bank: consignee empty (the bank as payer for the importer); to order of the shipper or a third party: that name; never "To order" as a name | §5.2 |
| `mpci.partyIsUltimate` | fail | Shipper and consignee are not a line, a forwarder or a consolidator (compared with Sila's carriage companies by name key and with the bill's own carriage parties) | App. C |
| `mpci.fillers` | fail | No filler in names, addresses, cities, postal codes, phones ("TBD", "TBC", "Unknown", "Same as", "00000000", "123", "00", "XX") | App. C |
| `mpci.addressNotPlace` | fail | Street address isn't the country's or the place's name alone | App. C |
| `mpci.consigneeInUae` | fail | Import: consignee's address in the UAE; other movements: at the destination port | App. C |
| `mpci.goodsDescription` | fail | Description isn't all digits, a file extension, three or more equal letters or symbols, blank or a lone punctuation mark, all special characters, not English; isn't on the generic list ("Apparel", "Appliances", "Auto parts", "Foodstuffs", "General cargo", "FAK", "STC", "Various", "Misc", and the others of App. D) | App. D |
| `mpci.consolidatedWords` | fail | "Consolidated", "FAK", "SLC" or "STC" only on a bill whose house bills follow | App. D |
| `mpci.hs` | fail | Non-consolidated cargo: HS given, digits only, a valid tariff line where 12 digits (RUL) | §5.1 |
| `mpci.container` | block | ISO 6346 number with a valid check digit; size type from ISO 6346 codes | §5.1 |
| `mpci.seal` | warn | Every full container has a seal | §5.1 |
| `mpci.houseMaster` | fail | House and master agree (goods consistency between the layers; the containers of each house are on its master) | App. D ("Inconsistent information"), §6.1 |
| `mpci.parent` | block | A house names its parent bill number and the parent's filer ID; a consolidated bill names its children's count and filers | §6.1.3.1 |
| `mpci.places` | block | Places are UN/LOCODE; first UAE port is a UAE port (RUL); port of discharge after port of loading on the route | §5.1 |
| `mpci.dates` | fail | ETD before ETA; loading time known for the cut-off (else warn "cut-off unknown") | §5.1, §3.3 |
| `mpci.duplicate` | block | The version differs from the last one sent (hash) | §7 "Duplicate filing" |
| `mpci.oneLive` | block | No other live filing of this bill number by this filer | §6.2.2 |
| `mpci.ownOnly` | block | An update comes from the filing's own filer | §6.2.2 |
| `mpci.late` | warn | After the cut-off: still file now; "late filing" is recorded on the filing | §7 "Late filing" |
| `mpci.delegation` | warn | Filing for a liable forwarder whose stated NAIC setting is `disabled`, or `selected` without this filer | §4.6.1 |

Each result is a catalogue message with typed values (the element, the value as a `code`, the rule's citation); finished checks collapse to one line ("22 checks passed").

**Screens and controls.** On the filing tab: "Checks" (الفحوص) list, failing first; each row with the element and "Go to the field" (الانتقال إلى الحقل); "File anyway" (الإيداع على أي حال) appears only when every block passes and at least one fail stands, and asks for a note that goes in the version.

**Edge cases.** A description in English and Arabic: the English part is checked; Arabic alone fails `mpci.goodsDescription` (App. D "Other languages"). Lexicon updated by NAIC: a new lexicon version re-runs checks on drafts, never on sent versions.

**Legal basis.** BSD §§3.4–3.5, 5.1–5.2, 6.1, 6.2.2, 7, Appendices C and D.

**Size.** M. **Dependencies.** CAR-009, RUL (tariff, places). **Phase.** Core.

**Acceptance.** Every rule above cites a BSD section that exists in the corpus (the existing "every citation resolves" guard); every lexicon entry from App. C and D fires its rule (a guard over the lexicon, not an example test); walks file bills with each consignee form; live suite `mpci-checks.cjs`.

### CAR-011 · Cut-offs: 24 and 6 hours before loading

**Purpose.** Each filing shows, in hours, when it is due, and warns its filer before it is late.

**Who.** The filer; the liable party (delegation); the master filer for its houses (PSF chasing: CAR-020).

**Today in the code.** Deadlines are days: `dueBy` counts days from ETD or ETA (`engine.ts:79`); `kwDay` (`format.ts:119`). Reminders run in `remindDue` (`actions.ts:7256`) once a day. Verdict: **new** (on ARC's hour-granular timers).

**Mechanism.**
- The cut-off is FIL-006's obligation of kind `mpci_house` or `mpci_master` on the bill (FIL-025), owned by the filer and done when NAIC's CONTRL accepts the filing (or it is recorded as filed elsewhere, CAR-026). The filing's `cutOff` field reads that obligation.
- `cutOff.hours`: 24 for a direct bill or a lowest-level house bill; 6 for a line's master bill or a master co-loader's bill (BSD §3.3), from RUL-051's periods `mpci-house` and `mpci-master` (so a change by NAIC is a pack change, RUL-003), counted back from the anchor by ARC-017's `dueFrom`.
- `cutOff.anchor`: the loading of the goods on the vessel bound to the UAE, at the last foreign port before the UAE (BSD §2.2: "before loading at the last foreign departure port"). Where the goods are transshipped before the UAE, the vessel loading at the port of loading may come earlier; **Sila counts from the earlier of the two loadings it knows**, so it never shows a later deadline than NAIC might apply (which loading NAIC counts from on transshipped cargo is to confirm with NAIC).
- `anchorAt`: the bill's `loadingAt`, else the vessel's ETD at that port; times are stored in UTC with the port's time zone from UN/LOCODE data, shown in the reader's zone and the port's.
- Timers: FIL-029's reminders on ARC-018's scheduler, with the MPCI kinds' own thresholds (data `mpci.warnAt`: 48 h, 12 h and 2 h before `dueAt`), and at `dueAt` ("Due now"); after it, "Late" until submitted. A filing submitted after `dueAt` records `late: true` (BSD §7). No timer once submitted.
- Notifications: in-app and e-mail through the act table (`workflow/acts.ts`), catalogue `mpci.dueSoon`, `mpci.dueNow`, `mpci.late` with the bill number (`code`), the hours left (`n`), the port (`text` of its name), the due time (UXD-002's typed `due` value).

**Screens and controls.** On the filing and on the desk (CAR-024): "Due by {time} ({hours} left)" (مستحق قبل …), coloured by band only as a badge where it is a real status ("Late": متأخر). "Loading time" (موعد التحميل) field with its source ("from the line's schedule", "entered").

**Edge cases.** Loading time unknown: the filing says "Cut-off unknown: enter the loading time" and no timer runs (a warn check, CAR-010). Loading moved (vessel delay): the timer moves; a roll-over to another vessel is a vessel change (CAR-019).

**Legal basis.** BSD §§2.2, 3.3, 7; Cabinet Resolution 23/2023.

**Size.** M. **Dependencies.** ARC (hour timers, time zones), CAR-009. **Phase.** Core.

**Acceptance.** For every filing with a known anchor, `dueAt` equals the earlier anchor minus the role's hours, in UTC, whatever the reader's zone (guard over every walk filing); no warning is sent after submission; live suite `mpci-cutoffs.cjs`.

### CAR-012 · EDIFACT syntax layer

**Purpose.** Build and parse UN/EDIFACT interchanges correctly, once, for MPCI first and the other EDIFACT links later.

**Who.** System.

**Today in the code.** None ("EDIFACT build and parse, CONTRL handling" are missing: `research/code-server.md`). Code lists are already used in `wco.ts` (UN/EDIFACT 1001 document codes; UN/ECE Rec. 19 and 20). Verdict: **configure.** The layer itself is ARC-026's (`server/src/connectors/edifact/`: builder, tokenizer, parser, a validator driven by a message implementation guide as data, and the control references in `edifact_refs`). This item sets it up for NAIC.

**Mechanism.** What MPCI gives ARC-026's layer, as data in the `naic-mpci` connector's folder (ARC-019):
- the syntax identifier and level, and the character set, from NAIC's MIG (to confirm, e.g. UNOC);
- the directory version the MIG names (for example D.95B or D.99B; to confirm), its segment and code-list definitions loaded from the UN/EDIFACT directory files;
- whether NAIC uses groups (UNG/UNE);
- the interchange and message references kept on ARC's `exchanges` with the filing id, so every CONTRL and CUSRES correlates back (UNB 0020, UNH 0062).

**Screens and controls.** None for traders; Sila's ops sees an exchange's raw message (ARC-030, read only, behind permission `ops`).

**Edge cases.** A message received in a different syntax level than sent: parsed per its own UNB; an unparseable message: stored as received, ops alerted, nothing recorded on the filing (BSD §4.4: "communicate offline with NAIC").

**Legal basis.** BSD §3.6 (UN/EDIFACT); UN/EDIFACT syntax rules (ISO 9735).

**Size.** S (the layer is sized in ARC-026). **Dependencies.** ARC-026, ARC-019. **Phase.** Core.

**Acceptance.** For every message Sila builds for NAIC, parse(build(x)) returns x, and build(parse(m)) returns m byte for byte for every message in the directory samples and the simulator's corpus (a property guard over the generated filings); counts and references always agree (UNT, UNZ).

### CAR-013 · Building CUSCAR from the filing

**Purpose.** Turn a filing version into the CUSCAR message NAIC's MIG defines, and nothing else.

**Who.** System, on `submitMpci`, `amendMpci`, `cancelMpci`, `answerMpciRfi`.

**Today in the code.** `wcoDataset()` (`wco.ts:51`) shows the pattern (a file to a standard data model, code lists from EDIFACT); it is used only by tests. Verdict: **new** (reuse its code-list tables).

**Mechanism.**
- The mapping is data: `mpci-mig.<version>.json`, one entry per data set element (CAR-009 table) with its segment group, segment, qualifier, element position, format, code list and condition, filled from the MIG at accreditation. The builder walks the mapping; no element is placed in code.
- Code lists used: UN/EDIFACT 1001 (document names, from `wco.ts`), 3035 party qualifiers, 3227 place qualifiers, UN/LOCODE, ISO 6346 size types, UN/ECE Rec. 21 package types, Rec. 20 units (from `wco.ts REC20`), the MIG's own codes for movement type, bill type, version purpose (new, update, cancel), update scenario (switch, split and others) and negotiability.
- Version purpose: new filing, updated version (same bill number), cancellation, switch bill marker (BSD §6.2.1), split references (§6.2.3), each as the MIG codes them (to confirm).
- Output: the interchange bytes, stored (ARC blob store) with sha256; the version keeps its references.

**Screens and controls.** None for traders beyond "Sent to NAIC at {time}"; ops can open the message.

**Edge cases.** A data element NAIC adds in a new MIG version: the mapping version changes; drafts are rebuilt; sent versions keep the version they were built to.

**Legal basis.** BSD §3.6; the MIG (to obtain from NAIC).

**Size.** L. **Dependencies.** CAR-009, CAR-012, CAR-007 (the MIG). **Phase.** Core.

**Acceptance.** Every element of every filing the walks build appears in the CUSCAR at the MIG's position, and the message parses back (through CAR-012) to the same data set (round-trip guard); every element of the mapping is reached by at least one walk filing (coverage guard).

### CAR-014 · Submission to NAIC

**Purpose.** Send each signed version once, safely, and know where it stands.

**Who.** System; Sila's ops.

**Today in the code.** The durable outbox: rows written in the command's transaction, leased with `for update skip locked`, retried with growing waits, failed after 10 attempts, send-once (`server/src/dcsa/worker.ts`, `queue.ts`; mail's `once.ts`). Verdict: **generalise** into ARC's connector framework (outbox kind `exchange`, connector `naic-mpci`: ARC-021, ARC-022).

**Mechanism.**
- `submitMpci` queues the exchange (`queueExchange`, ARC-021): an outbox row `{ kind: "exchange", connector: "naic-mpci", ref: filingId:v }` in its transaction; the connector worker builds (CAR-013), sends over NAIC's channel (transport adapter from ARC: the channel is to confirm with NAIC), records `sentAt` and the transport acknowledgement.
- Send-once: a send whose outcome is unknown (timeout after the bytes left) is marked `unsure` and never resent automatically; ops reconciles with NAIC (CONTRL received later settles it). A send refused before the bytes left is retried.
- Ordering: versions of one filing go in order; a later version waits until the earlier one's CONTRL is in (so NAIC never sees v3 before v2).
- Expected answers: CONTRL within a time NAIC states (data `mpci.controlWithin`, to confirm), else ops alert and the filer sees "Waiting for NAIC's receipt"; CUSRES expected before loading.
- Rate and size limits from NAIC's profile (data).
- Audit and ledger: the exchange row (direction, type, references, sha256, time, state), linked to the filing version.

**Screens and controls.** On the filing: the version's line "Sent {time}" (أُرسل), "NAIC received it {time}" (CAR-015), or "Not sent yet: Sila retries" (pending), "Sila is checking with NAIC whether it arrived" (unsure). Ops: queue view per connector (ARC).

**Edge cases.** NAIC down: rows wait and retry; the filer sees the delay and the cut-off still counting; continuity (CAR-026).

**Legal basis.** BSD §§3.6, 4.4, 9.

**Size.** M. **Dependencies.** ARC (connector framework, outbox, transports), CAR-013. **Phase.** Core.

**Acceptance.** No version is sent twice (a guard over the exchange log of every walk: one outbound message per version, except a recorded reconciliation); every version reaches a terminal transport state; the simulator (CAR-025) drives timeouts and refusals in the walks.

### CAR-015 · CONTRL: accepted or rejected

**Purpose.** Record NAIC's receipt of each message: accepted, or rejected with its error codes, and say what to fix.

**Who.** System; the filer fixes.

**Today in the code.** None. Verdict: **new.**

**Mechanism.**
- Inbound CONTRL parsed (CAR-012), correlated by interchange and message reference to the version; applied through ARC-016's system command `recordAuthorityAnswer`, subject kind `mpci.control` (`technical: true`; answer `{ version, accepted, codes[] }`), CAR's row of `ANSWERS`. CAR calls this act `mpciControl` below.
- Error codes from NAIC's "MPCI CONTRL Responses – Error Codes List" as data (`mpci-errors.json`: code, element, catalogue message for the filer); an unknown code is shown as its code and NAIC's text, and Sila's staff add it to the list.
- Accepted: the version is "Received by NAIC"; the charge is taken for the bill's first accepted filing (CAR-023).
- Rejected: the filing returns to the filer with each error on its element; the filer fixes the bill's data and files again (a new version; BSD §4.4 "Fix & Resubmit").
- A CONTRL that can't be parsed: ops alert (BSD §4.4 "Discuss the issue with NAIC offline").
- Notifications: rejection to the filer at once (catalogue `mpci.rejected`), with the count of errors.

**Screens and controls.** On the filing: "Received by NAIC" (استلمه المركز) or "Refused by NAIC: {n} errors" (رفضه المركز) with each error next to its field and "Fix and file again" (التصحيح وإعادة الإيداع).

**Edge cases.** A CONTRL that accepts the interchange but rejects one message in it: recorded per message, by its reference. A rejection for a cause the filer can't fix (Sila's own envelope): Sila's ops are alerted, the filer sees "Sila is resolving a technical refusal" and the cut-off keeps counting.

**Legal basis.** BSD §§3.6, 4.4, 7 ("Invalid filing").

**Size.** S. **Dependencies.** CAR-012, CAR-014, CAR-025. **Phase.** Core.

**Acceptance.** Every code in the error list maps to a catalogue message and an element (guard); every sent version gets exactly one CONTRL outcome or stays visibly waiting; walks include a rejection and its fix.

### CAR-016 · CUSRES: NAIC's assessment and the filing's status

**Purpose.** Record each assessment NAIC sends, show the filing's status by NAIC's own rules, and tell whoever must act.

**Who.** System; the filer; the liable party; the linked file's importer side (status line only, CAR-042).

**Today in the code.** The pattern of recording another body's decision with its reference: `recordStep`, `recordAfterFiling`, `recordRelease` (`registry.ts:348–349,251`). Verdict: **new.**

**Mechanism.**
- Applied through ARC-016's `recordAuthorityAnswer`, subject kind `mpci.response` (answer `{ filing, version, code, remarks?, requested?, ref? }`), from a parsed CUSRES correlated to the version. CAR calls this act `mpciResponse` below.
- Status codes (NAIC's), each a typed value with a catalogue name:

| Code | NAIC's name | Arabic (NAIC's to confirm) | Meaning in Sila | Final? |
|---|---|---|---|---|
| ACT | Assessment Complete | اكتمل التقييم (to confirm) | NAIC approved loading | Yes |
| ACW | Assessment Complete with Warning (also "with Comments") | to confirm | Approved; NAIC's comments shown to the filer for future filings | Yes |
| RFI | Request for Information or Attachment | طلب معلومات (to confirm) | The filer must update or attach (CAR-017); loading cannot proceed | No |
| DNL | Do Not Load | عدم التحميل (to confirm) | Not approved; the line must not load (CAR-018) | Yes |
| PSF | Pending Sub-Filing | to confirm | House bills missing under this bill (CAR-020) | No |
| EXP | Filing Expiry | to confirm | Expired after 200 days without completion; re-file needed | Ends the filing |

- Status rule (BSD §6.2.4): the filing's status is the response to its latest version that has one; an update sent while an earlier version is under assessment may be the only one answered; the latest RFI carries all earlier requests. The filing is closed at ACT, ACW or DNL with no update pending; EXP ends it (no further update accepted: Sila refuses `amendMpci` on it).
- Transport states before any response: `draft`, `queued`, `sent`, `received` (CONTRL accepted), `refused` (CONTRL rejected), `unsure`.
- Cascades are NAIC's: a DNL on a house cascades to its master; a DNL on a master to all its houses; an RFI on a master does not cascade down; an RFI on a house keeps the master pending; ACT on a master means all houses ACT (BSD §6.1.4). Sila **shows** these as explanations on related filings it holds (a master filer on Sila sees "Pending while a house bill is under request" only if NAIC tells it so; Sila does not infer or pass one filer's response to another), and never sets a status NAIC did not send.
- Notifications (act table): RFI and DNL at once to the filer's people and the liable party (e-mail and in-app, marked urgent); ACT, ACW in the daily digest and in-app; PSF to the filer with the missing children (CAR-020); EXP to the filer. The linked file's importer side hears ACT or DNL as a status line (CAR-042).
- Audit and ledger: each response with its code, version and time; NAIC's remarks stored with the filing (personal data rules: ARC).

**Screens and controls.** The filing's status, once per screen, as a badge (real status): "Cleared for loading" is not used; the badge reads NAIC's name ("Assessment Complete"). Remarks under it for ACW; requests list for RFI with "Answer the request" (الرد على الطلب); DNL panel (CAR-018). History: each version with its CONTRL and CUSRES lines.

**Edge cases.** A response for an old version arriving after a newer one's: recorded under its version, and the status follows the latest version's response only (BSD §6.2.4). A DNL after loading: shown as "Do Not Load after loading: NAIC may intercept the goods on arrival" (BSD §6.2.4); the linked file shows it to the importer side.

**Legal basis.** BSD §§4.3, 4.5, 6.1.4, 6.2.4.

**Size.** M. **Dependencies.** CAR-012, CAR-014, CAR-015. **Phase.** Core.

**Acceptance.** For every sequence of versions and responses the simulator produces (every response code, in every order, with overlapping updates), the status shown equals the response to the latest answered version, and closure happens exactly at ACT, ACW or DNL with nothing pending (property guard over generated sequences); walks: each code once per filer role; live suite `mpci-responses.cjs`.

### CAR-017 · Answering a request for information or attachment

**Purpose.** The filer answers NAIC's RFI by an updated version, by attachments through NAIC's attachment service, or both, using documents already on the file where it may.

**Who.** The filer; the importer side (whose documents an attachment may need); the shipper.

**Today in the code.** The file holds the commercial documents from their issuers (invoice, packing list, certificate of origin), and the release rules decide who sees them (`releaseDocuments`, `registry.ts:199`; `docs/adr/0014`); `askDocument` asks a party for one (`registry.ts:298`). Verdict: **new.**

**Mechanism.**
- `answerMpciRfi(filing, { update?: patch, attachments?: docId[], note })` — policy `canAnswerMpciRfi`: filer's person (signed); the filing's status is RFI; every attached document is one the filer's company sees (`seesDoc`); the update passes the blocks (CAR-010).
- The update goes as a new version (purpose update, scenario "response to RFI": BSD §6.2.1); attachments go through NAIC's attachment service as the MIG §6 defines it (format, size and channel to confirm), as exchanges of kind `attachment` linked to the version.
- Where the request names a document the filer doesn't see (an invoice the importer holds), the filing offers "Ask the importer for it": `askDocument` on the linked file with the RFI's words as the reason; the importer releases it or declines (decision stays with the document's owner).
- RFI timer: open RFIs remind the filer daily (data) and show the days left before NAIC's 200-day expiry from the first filing.

**Screens and controls.** RFI panel: NAIC's request text as received; "Update the data" (تحديث البيانات), "Attach documents" (إرفاق مستندات) with a picker of the file's documents the filer sees, "Ask the importer" (طلب من المستورد), "Send the answer" (إرسال الرد) disabled until an update or an attachment is chosen.

**Edge cases.** No linked file (a forwarder's bill alone): attachments are uploaded by the filer. Several RFIs: only the latest stands and it repeats the earlier requests (BSD §6.2.4); the panel shows the latest.

**Legal basis.** BSD §§4.3, 4.5 ("attachments such as invoices, certificate of origin, or packing list"), 6.2.1, 6.2.4.

**Size.** M. **Dependencies.** CAR-016, FIL (release rules), CAR-042. **Phase.** Core.

**Acceptance.** No attachment leaves Sila that the filer's company does not see (guard over every walk RFI); every RFI either gets an answer version, expires, or is superseded by a later response; live suite `mpci-rfi.cjs`.

### CAR-018 · Do Not Load

**Purpose.** A DNL is shown, at once, to everyone who must act on it, as NAIC's decision; Sila never shows it lifted unless NAIC answers otherwise.

**Who.** The filer and liable party; the linked file's importer side; the consolidator (to remove the house: BSD §6.1.4.2).

**Today in the code.** None. Verdict: **new.**

**Mechanism.**
- On DNL: the filing panel turns to "Do Not Load"; the linked file shows a hold line "NAIC: Do Not Load on bill {number}" (status only, CAR-042); the bill's consolidation (if the filer owns it) offers "Move the other house bills to a new master" (`moveHouse`, CAR-004) as BSD §6.1.4.2 describes.
- The DNL stands until NAIC sends another response to a later version; Sila offers "Update the filing" (CAR-019) where the cause is data the filer can correct, and "Contact NAIC" (its 24/7 address) as text.
- DNL after loading: "NAIC may intercept the goods on arrival" (BSD §6.2.4) on the file.
- Notifications: urgent to the filer's people, the liable party, and the importer side of the linked file.

**Screens and controls.** DNL panel (عدم التحميل; NAIC's Arabic to confirm): the bill, the time, NAIC's remarks if any; buttons "Update the filing" (تحديث الإيداع), "Move the other house bills" (consolidator only).

**Edge cases.** A DNL on a master bill the filer doesn't own (the line's): the house filer sees only what NAIC sent it; Sila never copies the line's response to it. A DNL on a house whose file is already shared with customs: the file's status line shows it to the importer side; customs' desk shows nothing of it (CAR-042).

**Legal basis.** BSD §§4.3, 4.5, 6.1.4.2, 6.2.4.

**Size.** S. **Dependencies.** CAR-016, CAR-004, CAR-019, CAR-042. **Phase.** Core.

**Acceptance.** No screen of any party shows a DNL bill as cleared while its latest answered version is DNL (guard over every walk screen); walks include a DNL on a house and the re-consolidation.

### CAR-019 · Updating and cancelling a filing

**Purpose.** Every change NAIC's update scenarios cover is filed as the right kind of version, by the filing's own filer, with a note where it matters.

**Who.** The filer.

**Today in the code.** None. Verdict: **new.**

**Mechanism.**

| Scenario (BSD §6.2.1) | What triggers it in Sila | What Sila files |
|---|---|---|
| Correction | A change to the bill's data after a version was sent (CAR-003), or the issued bill differing from the filed data (CAR-005) | Updated version |
| Endorsement (consignee change) | A to-order bill's consignee changes (CAR-006) | Updated version with the new consignee |
| Vessel or voyage change | Roll-over or delay recorded on the bill | Updated version, or cancel and file a new bill (the filer chooses: both allowed) |
| Consolidation or deconsolidation | `moveHouse` (CAR-004) | Forwarder: updated version naming the new master; line: new master bill |
| Response to RFI | CAR-017 | Updated version |
| Switch bill | `recordSwitchBill` (CAR-006) | Updated version marked as a switch, same or new number |
| Split bill | `splitBill` (CAR-006) | The options of BSD §6.2.3 for the line's and the forwarder's bills |
| Cancellation | Error, misrouting, client request | Cancellation request; the filing can't be updated after (§6.2.2) |

| Command | Policy | Effect |
|---|---|---|
| `amendMpci` (filing, scenario, note) | `canAmendMpci`: the filing's own filer (BSD §6.2.2); status not EXP and not cancelled; the update's hash differs; within 200 days of the first filing | Signed version, queued |
| `cancelMpci` (filing, reason) | Same filer; not cancelled | Cancellation version; on NAIC's acceptance the filing is cancelled and the bill number is free for a new filing |

Rules: "significant" updates (consignee, goods, containers, ports) require a note (BSD §6.2.2 "explanatory notes"); a pending update blocks closure; an update after arrival is allowed (§6.2.4).

**Screens and controls.** "Update the filing" (تحديث الإيداع) opens the scenario select (each NAIC scenario's name), the changed fields shown old and new, the note, "File the update" (إيداع التحديث). "Cancel the filing" (إلغاء الإيداع) with reason.

**Edge cases.** An update while the previous is still waiting for CONTRL: queued behind it (CAR-014). An update after EXP: refused with "This filing expired: file the bill again".

**Legal basis.** BSD §§6.2.1–6.2.4, 7.

**Size.** L. **Dependencies.** CAR-003 to CAR-006, CAR-009, CAR-013. **Phase.** Core.

**Acceptance.** Every change to a filed bill's data element produces exactly one of: an update version, a cancellation, or the filer's recorded "no update" with its note (guard over every walk change); every scenario is reached by the walks.

### CAR-020 · Linking the layers: parent bills, expected filers, pending sub-filing

**Purpose.** The layers of a consolidation reference each other as NAIC requires, and missing house filings are chased.

**Who.** Master filers (line, master co-loader), house filers (forwarders, sub co-loaders).

**Today in the code.** None. Verdict: **new.**

**Mechanism.**
- Each house's filing carries its parent's number and the parent's filer ID; each consolidated bill's filing carries the count of children and the expected filers' IDs (BSD §6.1.3.1; webinar "Use in related bills").
- When the master's filing gets PSF, Sila lists the children it knows (its consolidation) with their filing status where their filer is the same company or has shared it; for children filed by others, it shows the expected filer's ID and the count, and offers "Send a reminder" to a filer that is a company on Sila (in-app and e-mail; the message names the master number and the filer's own house numbers only), or "Copy the request" (text for e-mail) for one not on Sila.
- No duplication: a bill marked as filed by another party (its filer ID differs) can't be filed by this company unless delegated (§6.1.5 "Ensure consistency and avoid duplication").
- Multi-level status: what NAIC's portal shows the master filer (BSD §4.2) is NAIC's; Sila shows only its own filings.

**Screens and controls.** On a master's filing: "House bills" (البوالص الفرعية) list with number, expected filer ID, status if known, "Send a reminder" (إرسال تذكير).

**Edge cases.** A house's expected filer turns out to be another company (a different MPCI Party ID on its filing): the master's filer corrects the expected filer by an update (CAR-019). A house filed but its master never filed by the line: PSF is the line's to resolve; Sila's house filer sees only its own status.

**Legal basis.** BSD §§4.2, 6.1.3, 6.1.4.4, 6.1.5.

**Size.** M. **Dependencies.** CAR-004, CAR-016. **Phase.** Core.

**Acceptance.** For every consolidation the walks build, each child's filing names its parent and every consolidated parent names its children's count and filers (guard); no reminder reveals another consignee's data (a text guard on the message's values).

### CAR-021 · Filing on behalf of another party

**Purpose.** The delegations NAIC allows work in Sila: an overseas forwarder files for the local one; a master co-loader for its sub co-loader or the reverse; an agent for its line.

**Who.** The liable party (registered at NAIC), the delegated filer (registered, with its own Party ID).

**Today in the code.** `handOver` lets a party hand the sending of its documents to another (`registry.ts:310`; `actions.ts:2239`; `canHandOver`, `policy.ts:475`). Verdict: **new** (MPCI-specific), modelled on `handOver`.

**Mechanism.**
- `delegateMpci(to, scope)` by the liable party (admin): records whom it lets file through Sila for it (all its bills, or named bills). `acceptMpciDelegation` by the delegate. `endMpciDelegation` by either.
- A delegated filing carries both Party IDs (the filer's own and the liable party's: BSD §4.6.1, §5.3.1); for co-loading, the issuer's Party ID marks the bill as filed on its behalf (§6.1.3.2).
- Responses go to the filer (NAIC sends them there: §4.6.3); in Sila the liable party, when it is on Sila and the delegation is recorded, sees the filings made for it and their status (as NAIC's portal lets it).
- A liable party not on Sila: the delegate files with the liable party's Party ID as entered; Sila records the delegation as the delegate states it (warning `mpci.delegation`, CAR-010).

**Screens and controls.** Company settings, "Who files for us" (من يودع عنا) and "We file for" (نودع عن); on a filing: "Filed for {liable party}" line.

**Edge cases.** A delegation ended while a filing made under it is open: the filing stays the delegate's (only a filer updates its own filings: BSD §6.2.2); new filings stop. An agent filing for a line in an emirate the line hasn't given it: warned (`mpci.delegation`), never blocked (NAIC decides).

**Legal basis.** BSD §§4.6, 5.3, 6.1.3.2.

**Size.** M. **Dependencies.** CAR-008, CAR-009. **Phase.** Core.

**Acceptance.** Every delegated filing names both Party IDs; a liable party on Sila sees every filing made for it and no other (guard over `sees.ts`); walks: each delegation kind once.

### CAR-022 · Filing channels: form, upload, API with a standing filing authority

**Purpose.** Forwarders file the way they work: one bill by hand, many by a file upload, or from their own system through Sila's API.

**Who.** Filers; their systems, through integrations (ARC-050).

**Today in the code.** The customer API with API keys and a JSON Schema catalogue of commands (`server/src/routes/api.ts:303–314`; keys `server/src/auth/apikeys.ts:21`); signed acts are refused through a key (`research/code-server.md`). The reader reads uploaded documents by OCR and fixed rules (`server/src/reader`). Verdict: **generalise.**

**Mechanism.**
- **Form:** the bill editor (CAR-005).
- **Upload:** (a) the issued or draft bill as a PDF, read by OCR and fixed rules per layout, the filer confirming every value (today's reader); (b) a sheet of many bills in Sila's published template (columns = the data set elements; `importBills`), each row becoming a bill, linked to the file the row names or opening one for the importer it names (CAR-002), and a draft filing wherever `prepareMpci` allows; row errors listed, nothing filed until signed.
- **API:** `openBill`, `saveBillData`, `prepareMpci` through the company's integration (ARC-050: OAuth2 client credentials, the integration's own seat). **Submission through an integration needs a standing authority, and only if the owner agrees (ARC open question 5; ADR 0027 keeps keys from signing):** `grantStandingAuthority(integration, acts[], until)` (ARC-050), signed once in Sila by a person who signs for the filer, naming the acts (`submitMpci`, `amendMpci`, `cancelMpci`), the roles and liable parties they cover, and the end date; ended by `endStandingAuthority`. Each act sent under it is recorded "under the standing authority {person} signed on {date}". Policy `canFileByIntegration`: a live standing authority covering the act, the role and the liable party. Until the owner agrees, an integration prepares filings and a person submits them in Sila.
- **Export:** where Sila isn't accredited yet or NAIC is down, "Export the data set" gives the filing as a sheet for another TSP (CAR-026).

**Screens and controls.** "Upload bills" (رفع البوالص) with the template link and the result list; the company's Integrations page (ARC-050) shows its "Standing authority" (تفويض دائم) with the acts it covers, its scope and its end; the desk shows filings made through an integration with the integration's name.

**Edge cases.** An integration revoked or its standing authority ended mid-batch: queued versions already signed are sent; unsent drafts stop. A sheet with a bill number already live: that row refused (`mpci.oneLive`).

**Legal basis.** NAIC webinar (TSP channels: "Directly integrate, fill in a form or upload attachment"); BSD §2.1.

**Size.** L. **Dependencies.** ARC (API, keys, signing), CAR-009, the reader. **Phase.** Core.

**Acceptance.** No submission is sent without a person's signature or a live authority a person signed (guard over every exchange); the sheet template's columns equal the data set elements (guard); live suites `mpci-upload.cjs`, `apikeys.cjs` extended.

### CAR-023 · Charging the filing per bill of lading

**Purpose.** The filer pays Sila per bill filed: US$15 (AED 55), below the carriers' charges of US$17–35 (SCOPE §9).

**Who.** The filer company; GOV's billing.

**Today in the code.** `billing.ts`: a fee per file, free files, a balance in the currency's smallest unit, charges recorded once by id (`chargeFile`, `web/src/lib/sila/billing.ts:36`; `addCharge`, `billing.ts:56`); amounts in today's one currency, three decimals; the UAE needs AED with two. Verdict: **generalise.**

**Mechanism.**
- Billing configuration gains `mpci: { fee: number (fils of AED), free?: number }` (AED 55, the scope's US$15: SCOPE §9, confirmed by the owner on 25 December 2026; GOV-037 charges it). Charged once per filing, at the first version's CONTRL acceptance (`chargeMpci`, system), id `MPCI-<filing>`; updates, RFI answers and cancellation free; a new filing after cancellation or expiry is a new filing (charged: the owner confirms, see open questions).
- Short balance: the filing is still sent (never hold a security filing for money); the charge is recorded as owed and the balance goes negative; GOV's rule for negative balances applies (to confirm with GOV).
- Bundle: where Sila also issues the delivery order for the same bill (CAR-033, later), one bundled price per bill (data `mpci.bundleWithDo`).
- Statement line: "Pre-loading filing, bill {number}" with the date and amount.

**Screens and controls.** Billing page (GOV) lists MPCI charges with the bill number; the filing shows "Charged {amount}" once.

**Edge cases.** A filing accepted by CONTRL and then cancelled the same day: still charged (the filing was made). A filing marked filed elsewhere (CAR-026): no charge.

**Legal basis.** SCOPE §9; carriers' charges as reported (RCL US$17, ONE and CMA CGM US$35 per bill: `research/pains.md`, `research/benchmarks.md`); NAIC charges no government fee (`research/benchmarks.md`).

**Size.** S. **Dependencies.** GOV (billing, payments in AED), CAR-015. **Phase.** Core.

**Acceptance.** Every filing with an accepted first version has exactly one charge, and no refused or unsent filing has one (guard over the charge ledger of every walk).

### CAR-024 · The filings desk

**Purpose.** A filer sees, in one list, what is due, what NAIC asked, and what is held.

**Who.** Filer companies (trade workspace): forwarders, NVOCCs, agents, lines.

**Today in the code.** Desk and list patterns (`desk-page.ts`, `list-page.ts`, `steps.tsx`). Verdict: **new** page model.

**Mechanism.** A page model `mpci-desk-page.ts` (screens hold no words) built from the filings the company files or is liable for, grouped by what needs it now.

**Screens and controls.** "Pre-loading filings" (إيداعات ما قبل التحميل):

| Part | Content |
|---|---|
| Lead | The one thing to do now (the nearest cut-off, or an RFI, or a DNL) |
| Tabs | To file (للإيداع) · Waiting for NAIC (بانتظار الجهة) · Request for information (طلب معلومات) · Do not load (عدم التحميل) · Assessment complete (اكتمل التقييم) · All (الكل), as UXD-036 names them (route `/trade/mpci`) |
| Filters | Vessel, voyage, port of loading, cut-off within (hours), role, liable party, filed by (person or integration) |
| Row | Bill number, level, consignee, vessel and voyage, cut-off (hours left), status badge, the action button |
| Actions | File, Answer, Update, Remind (house filers), Export |
| Empty | "Nothing to file" (لا شيء للإيداع, UXD-036) with "New bill" and "Upload bills" |

**Edge cases.** A company that is both filer and liable party for the same bill (a forwarder filing its own house): one row. Filings by a revoked integration stay listed under the integration's name.

**Legal basis.** BSD §§3.3, 4.5 (the deadlines and statuses the desk sorts by).

**Size.** M. **Dependencies.** CAR-009 to CAR-022, UXD. **Phase.** Core.

**Acceptance.** Every filing the company files or is liable for appears in exactly one tab, by its status (guard); the desk's lead names the nearest deadline (fact function); live suite `mpci-desk.cjs` (EN laptop, AR phone).

### CAR-025 · NAIC simulator and conformance harness

**Purpose.** Walks, live suites and the accreditation tests drive every NAIC answer without NAIC.

**Who.** System, CI, Sila's team.

**Today in the code.** DCSA has a simulator pattern per partner and Ajv contract checks (`server/src/dcsa`); payments have `pay/sim.ts`. Verdict: **new** (`server/src/connectors/naic-mpci/simulator`, on ARC-028's simulator contract and its Test route).

**Mechanism.** A responder that parses CUSCAR, answers CONTRL (accept, or reject with any listed error) and CUSRES (any code, delayed, out of order, cascaded for consolidations as BSD §6.1.4 describes), drives the 200-day expiry with the test clock, and simulates outages and unsure sends. Scenario scripts are data. On Test the simulator stands in for NAIC; Production never uses it.

**Screens and controls.** None for traders; on Test the platform-health card says "NAIC: simulated".

**Edge cases.** A script that sends a response NAIC's rules forbid (a status after EXP) is refused by the simulator itself, so the walks never prove an impossible path.

**Legal basis.** BSD §§4.4, 4.5, 6.1.4, 6.2.4 (the behaviour it reproduces).

**Size.** M. **Dependencies.** CAR-012 to CAR-016. **Phase.** Core.

**Acceptance.** Every response code, every error code, every update scenario and every cascade rule is produced by at least one simulator script the walks run (coverage guard).

### CAR-026 · Continuity: NAIC or Sila unavailable, a bill filed elsewhere

**Purpose.** A forwarder can meet its cut-off whatever is down, without NAIC receiving the same bill twice.

**Who.** Filers; Sila's ops.

**Today in the code.** Ops alerts and status checks (`server/src/ops`). Verdict: **new.**

**Mechanism.**
- NAIC down (connector health red, or NAIC's downtime notice recorded): the desk says so; queued versions wait; NAIC's Business Continuity Guide procedure is shown as text (to obtain).
- Sila unable to send before a cut-off: "Export the data set" for filing through another TSP; then `recordFiledElsewhere(filing, tsp, ref?, at)` marks the bill as filed elsewhere, so Sila never sends it (duplicate filing rule, BSD §7); its later updates are the other TSP's.
- A forwarder that moves its filings to or from Sila: bills recorded as filed elsewhere carry no charge.

**Screens and controls.** Banner on the desk when NAIC or the connector is down; on a filing, "Filed through another provider" (أودعت عبر مزوّد آخر) with the provider and the time.

**Edge cases.** A version that was queued in Sila and also filed through another provider during an outage: before sending, the worker checks the filing isn't marked filed elsewhere, and drops the row if it is. NAIC back up with a backlog: versions go in order per filing, oldest cut-off first across filings.

**Legal basis.** BSD §§7, 9; the Business Continuity Guide (to obtain).

**Size.** S. **Dependencies.** CAR-014, CAR-022. **Phase.** Core.

**Acceptance.** No bill marked filed elsewhere is ever sent by Sila (guard); the outage path is walked with the simulator.

---
## D. Air cargo and PLACI

### CAR-027 · Air cargo: master and house air waybills, airline and handler

**Purpose.** Air imports carry the same file: the airline's master air waybill, the forwarder's house air waybill, the handler that holds the goods, and the release at the airport, recorded with each party's reference.

**Who.** Airlines and their cargo agents, ground handlers (for example dnata at DXB, Sharjah Aviation Services at SHJ), forwarders consolidating by air, the importer side.

**Today in the code.** Document types `AWB`, `HAWB` (`types.ts:272`); air files run end to end (`web/tests/e2e-live/everyone-air.cjs`); under a house air waybill the delivery order is the forwarder's agent's (`engine.ts:3588`, `agentRoleOf` at `engine.ts:3636`); `refs.awb`, `refs.flight` (`types.ts:986`); `agentsFor` filters carriers by mode (`carrier.ts:44`). Verdict: **generalise.**

**Mechanism.**
- `Bill` with `mode: "air"`: level master (MAWB, airline) or house (HAWB, forwarder); `voyage` becomes `{ flight, airline (IATA code), date }`; places are airports (UN/LOCODE, RUL).
- Air consolidation uses CAR-004 with the airline's master over the forwarder's houses.
- Handler: a `carriage.roles` value `handler` (CAR-001), named on the air leg; the delivery order or release comes from the airline or handler as the airport's channel says (CAR-030: at SHJ the delivery-order request flows from Sharjah Customs to Sharjah Aviation Services, `research/ports.md` §8; elsewhere to confirm per airport).
- Collection booking at the terminal (dnata's dock system at DXB, `research/air-land.md`) is recorded as a container-free terminal event (CAR-035: kind `collectionSlot`, with the handler's reference).
- Airport storage warnings use the handler's tariff as data (CAR-037).

**Screens and controls.** As for sea, with the air field names from `mode-words.ts` (a place is named by the file's mode: the wording rule): "Flight" (الرحلة), "Airline" (شركة الطيران), "Handler" (مناول الشحن; UAE glossary), "Master air waybill" (بوليصة الشحن الجوي الرئيسية), "House air waybill" (بوليصة الشحن الجوي الفرعية).

**Edge cases.** Express shipments and free-zone e-commerce, filed by the express carriers on Dubai Customs' own platform, are not a fit (`research/air-land.md`): no special path; such a shipment is simply not opened on Sila.

**Legal basis.** `research/air-land.md` (air import flow); IATA practice for MAWB and HAWB.

**Size.** M. **Dependencies.** CAR-003, CAR-004, CAR-030, CAR-035, CAR-037. **Phase.** Core.

**Acceptance.** Every rule that reads a bill of lading reads an air waybill by its mode's words, with no sea term on an air file (the existing `check-wording` mode rule); walks: air direct and air consolidated.

### CAR-028 · PLACI for air

**Purpose.** The air leg shows its pre-loading filing status, as the airline or forwarder filed it. Sila filing PLACI itself is outside the scope (SCOPE §6 names the maritime MPCI filing only).

**Who.** Airlines (they file PLACI), forwarders (house level), the importer side.

**Today in the code.** None. Verdict: **new.**

**Mechanism.**
- **Now (record):** `recordCarrierFiling` (CAR-036) with kind `placi` on the air leg: the airline's or forwarder's filing reference, the result as NAIC answered it, recorded by whoever holds it. Airlines' cut-offs are their own (for example Etihad: departure minus 4 hours on passenger flights, minus 6 on freighters: `research/air-land.md`), shown as the airline's.
- **Not in scope (noted for the owner):** PLACI is in force under the same legal basis (Federal Decree-Law 22/2018, Resolution 15/2019); NAIC's PLACI Air Implementation Guide lists direct integration, a third-party service provider or NAIC's portal as filing channels, and a self-filing forwarder may file the house air waybill without the master (IATA's UAE PLACI workshop summary, found by web search on 24 December 2026). Whether Sila may file as a PLACI provider, under which accreditation, message format and cut-offs, is to confirm with NAIC; the filing engine (CAR-009 to CAR-019) could take air as a profile (message, data set, cut-offs as data), but nothing of it is built: it is listed in "Outside the scope, noted".
- Start date: NAIC's own webinar says PLACI launched in April 2024; airlines' advisories give 2 April 2025 for it coming into force (`research/air-land.md`). Shown nowhere as a fact until NAIC confirms.

**Screens and controls.** Air leg: "Pre-loading filing (air)" (to confirm NAIC's Arabic) line with the status and reference; "Record the airline's filing" (تسجيل إيداع شركة الطيران).

**Edge cases.** A forwarder that self-files its house air waybill with NAIC outside Sila: recorded the same way, with its reference. An air leg after a sea leg (sea-air through Sharjah): each leg carries its own pre-loading record.

**Legal basis.** Federal Decree-Law 22/2018; Resolution 15/2019; BSD §1 (PLACI implemented for air); NAIC webinar.

**Size.** S (the record). **Dependencies.** CAR-036. **Phase.** Core (record only).

**Acceptance.** Every air file can carry the PLACI record and shows it once; no screen states Sila filed PLACI unless an exchange exists (guard).

---

## E. eBL

### CAR-029 · eBL built ready and switched off

**Purpose.** The eBL (issue, transfer, surrender, switch to paper, exchange with other platforms over DCSA PINT) stays built and tested, and off in the UAE until the Maritime Law's implementing rules are issued (SCOPE §6).

**Who.** Lines and forwarders (issuers), holders (shipper, banks, importer), shipping agents (surrender).

**Today in the code.**
- Commands: `issueBl` (eBL only), `transferEbl`, `surrenderEbl`, `eblToPaper`, `answerSurrender`, `askSurrender`, `sendEblAway`, `attachEbl`, `surrenderElsewhere`, `surrenderAnswered`, `eblAnswered`, `receiveEbl`, `eblIssuedByCarrier` (`registry.ts:325–334, 502–521`); policies `canTransferEbl` (`policy.ts:813`), `canAnswerSurrender` (`policy.ts:817`), `canSendEblAway` (`policy.ts:1261`), `issuesEbl` (`policy.ts:177`).
- Types `Ebl`, `EblStep` with DCSA codes (`types.ts:561–597`); the eBL Rulebook version and acceptance (`parties.ts:296–302`).
- Server: DCSA PINT 3.0.0 and Issuance/Surrender 3.0.2, JWS, partner registry, outbox (`server/src/dcsa/*`); `EBL_INTEROP` off by default (`server/src/config.ts:176`); the deployment switch `env.ebl` (`web/src/lib/sila/env.ts:39,119`); `createShipment` refuses `billKind: "ebl"` when off (`actions.ts:1108`).
- Screens: `surrender.tsx`, `title-pass.tsx`, `send-elsewhere.tsx`, `rulebook.tsx`; public `/platform/ebl`, `/ebl-rulebook`.
- Verdict: **configure.**

**Mechanism.**
- UAE deployment: `env.ebl = false`, `EBL_INTEROP=off`. The new-file wizard offers paper bill, sea waybill and telex release only; the eBL parts don't show in the trade's screens; the public site describes the eBL as part of the product (the design rule: the website describes the whole product).
- Rulebook: today the rulebook and the law it rests on are one country's; the UAE needs a UAE Rulebook version citing Federal Decree-Law 43/2023 Art. 163 and Federal Decree-Law 46/2021, reviewed by a UAE lawyer, with a new `EBL_RULEBOOK_VERSION`. Its acceptance flow is unchanged.
- Turn-on gate (a decision by the owner, recorded in the scope's change log): the implementing rules issued; the rulebook version approved; the DCSA partners chosen; Test walks with `ebl` on pass in the UAE pack.
- The walks keep running the eBL paths with `ebl` on in the generated matrix, so they stay proven while off (as for the agencies' desks today).

**Screens and controls.** With eBLs off: the wizard's bill choice offers "Paper bill of lading" (بوليصة شحن ورقية), "Sea waybill" and "Telex release" (names from the UAE library); no eBL tab, title-pass or surrender control renders; the public eBL page and rulebook stay.

**Edge cases.** An eBL that reaches a UAE file from another platform over DCSA while interop is off: refused at the endpoint (the partner registry is off), so the holder keeps it on its platform; the bill is then handled as paper or a sea waybill as the line issues it.

**Legal basis.** Federal Decree-Law 43/2023 (Maritime Law) Art. 163; Federal Decree-Law 46/2021 (no transferable-records rules); `research/legal.md`, `research/competition.md`.

**Size.** S (configuration and the UAE rulebook text with counsel). **Dependencies.** ARC (deployment profile), RUL (law corpus). **Phase.** Core (kept off).

**Acceptance.** With `ebl` off, no command that issues, transfers or surrenders an eBL is accepted in the UAE deployment (guard over the registry) and no trade screen offers one (crawl suite); with `ebl` on, the existing eBL suites (`ebl.cjs`, `everyone-ebl.cjs`, `everyone-ebl-credit.cjs`) pass on the UAE pack.

---

## F. Delivery orders

Practice, from the research: the delivery order (إذن التسليم; UAE practice also writes أمر التسليم: the UAE glossary fixes one) is issued by the carrier's agent, or by the forwarder's agent under a house bill, against the original bill surrendered, a telex release, an eBL surrendered, or a bank's guarantee. **In Dubai, digital delivery orders are issued only on Dubai Trade** (Dubai Maritime Authority Administrative Decision 2/2023; AED 100 per digital delivery order on Trade+ for agents and forwarders), and Dubai Customs accepts delivery orders and bills submitted electronically (Customs Notice 3/2020). **In Abu Dhabi, the port's flow runs on ATLP**, mandated by the Executive Council. **In Sharjah, the agent issues the delivery order in SILS.** Reported charges: AED 575 per delivery order (one line's charge at Dubai, Abu Dhabi, Ajman, Sharjah and Khor Fakkan), AED 550 to re-issue, a late surcharge in Dubai of AED 330 after day 10 and AED 660 after day 21 (`research/pains.md`, `research/brokers.md`, `research/ports.md` §9).

### CAR-030 · The delivery-order channel of each port

**Purpose.** For every post (and terminal where it differs), Sila knows who issues the delivery order, in which system, under which instrument, and whether Sila may ever issue it: the port-by-port check the scope puts first.

**Who.** Sila's staff (permission `rules`) keep it; every party reads it.

**Today in the code.** None (one country, one practice). Verdict: **new** (data).

**Mechanism.**

`DoChannel`: `{ post: PostId, terminal?: TerminalId, mode, issuers: ("shippingAgent" | "forwarderAgent" | "airline" | "handler" | "terminal")[], system: "dubaiTrade" | "atlp" | "sils" | "issuerOwn" | "handlerOwn" | "unknown", mandated: "yes" | "no" | "unknown", basis?: InstrumentId, systemFee?: { amount, currency: "AED", per: "do" }, silaIssues: "never" | "throughConnector:<id>" | "allowed" | "unknown", doFrom: "arrival" | "beforeArrival" | "unknown", checked: { by, on, source } }`.

Starting values (each with its source; "unknown" until checked):

| Post | System | Mandated | Sila issues | Source |
|---|---|---|---|---|
| Dubai seaports (Jebel Ali and others) | Dubai Trade (Trade+) | Yes | Never | DMA Administrative Decision 2/2023; Maersk advisory (`research/ports.md` [87]) |
| Abu Dhabi seaports (Khalifa Port and others) | ATLP | Yes | Never (recorded only) | Executive Council mandate (`research/ports.md` [72][65]); `research/brokers.md` Khalifa flow |
| Sharjah seaports (Khalid, Khor Fakkan, Hamriyah) | SILS | To confirm | Through the SILS connector, once connected | `research/ports.md` §2 [24] |
| Fujairah (Fujairah Terminals; Port of Fujairah) | ATLP at Fujairah Terminals; MarHub planned at Port of Fujairah | To confirm | Unknown | `research/ports.md` §§5–6 |
| RAK (Saqr, Hutchison Ports RAK) | To confirm (RAK Ports PCS, Al Saqr) | To confirm | Unknown | `research/ports.md` §4 |
| Ajman, Umm Al Quwain | To confirm | To confirm | Unknown | — |
| Sharjah airport | Sharjah Customs to Sharjah Aviation Services | To confirm | Never (customs-driven) | `research/ports.md` [SHJ-DO] |
| DXB, DWC, AUH, RAK and Fujairah airports | Airline or handler (to confirm per airport) | To confirm | Unknown | `research/air-land.md` |
| Inland points (Sajaa, Al Dhaid, SICD, ICAD, Al Hayl) | To confirm | To confirm | Unknown | — |

| Command | Policy | Effect |
|---|---|---|
| `setDoChannel` | `staffCan(st, a, "rules")`; a source given | Saved as a new version; files at that post re-read it |

**Screens and controls.** Admin, "Document rules", tab "Delivery orders by port" (أذونات التسليم حسب المنفذ): table of posts with the columns above, "Edit" per row, the source and the day checked; "Unknown" rows listed first. On a file, the delivery-order row says where the order comes from ("Issued by the shipping agent in Dubai Trade"), drawn from the channel.

**Edge cases.** A terminal at a post whose practice differs from the post's (a forwarder's own delivery order at a container freight station): a terminal row overrides the post's. A channel changed by a new notice: files already holding a delivery order keep it; the new channel applies to orders recorded after.

**Legal basis.** As in the table; SCOPE §6 ("the port-by-port check comes first").

**Size.** S (data and screen); the research to fill the unknowns is outside engineering. **Dependencies.** RUL (posts), CAR-034. **Phase.** Core.

**Acceptance.** Every post RUL lists has a channel row (guard); no file offers "Issue the delivery order in Sila" at a post whose channel says never or unknown (guard over every walk screen).

### CAR-031 · Recording the delivery order, its issuer, number and charges

**Purpose.** At launch, Sila records the delivery order as issued in its own system: who issued it, its number and reference, what it releases and to whom, its validity, and its charges (SCOPE §6).

**Who.** The issuing agent when on Sila; otherwise the importer side, broker or forwarder that received it (as today).

**Today in the code.**
- The delivery order is a document (`DO`) with number, date, free time, issuer, the bill it releases, released to, containers, packages and weight (`doc-fields.ts:135–145`); its check against the transport document (`engine.ts:1917–1944`, `CHECK.deliveryOrder`); its number becomes `refs.do` (`actions.ts:1678`); its free time sets `freeUntil` and the declaration's due dates (`actions.ts:1668`); issued against the bank's guarantee, the guarantee is marked delivered (`actions.ts:1666`).
- The arrival notice holds one charges figure in today's one currency (`types.ts:513`) and the empty return date (`types.ts:515`).
- `askForOrder` asks the agent for it (`actions.ts:1458`; `canAskForOrder`, `policy.ts:464`); `AgentPicker` offers agents (`sailing.tsx:35`; `agentsFor`, `carrier.ts:44`).
- Verdict: **generalise.**

**Mechanism.**

Delivery-order fields added (the document keeps its one name, the library's):

| Field | Type | Notes |
|---|---|---|
| `system` | the channel's system | From `DoChannel`; the sender may correct it |
| `systemRef` | string | The system's own number (for example Dubai Trade's digital delivery order number) where it differs from the printed number |
| `issuerKind` | shipping agent, forwarder's agent, airline, handler, terminal | From the issuer company's roles, or stated |
| `validUntil` | date | The order's validity (Gulftainer charges for monitoring it: `research/ports.md` §1) |
| `releasesTo` | party | Exists (`consignee`) |
| `forTransfer?` | `{ to: place, by: org }` | A delivery order issued for a bonded transfer to another port or depot (CAR-039) |
| `charges[]` | `{ kind, amount, currency: "AED", vat?, paid?: { on, receipt } }` | Kinds as data: delivery-order fee, digital delivery-order fee, terminal handling, deposit, late surcharge, re-issue, manifest amendment, release against letter of indemnity or guarantee, other (each a catalogue name) |
| `replaces?` | doc id | A re-issue or extension, as a new version (exists: `supersedes`) |

The arrival notice's `charges` becomes the same `charges[]` in AED.

Rules (fixed, citing practice or the channel's instrument): the order's charges are the issuer's, recorded as stated; Sila adds nothing; a sum shown is labelled "as the order states". `validUntil` before the planned collection: warn. Free time stays as today (`freeUntil`) and feeds CAR-037.

Commands: `submitDocument` for `DO` (exists, with the fields above), `recordDoPaid(file, doc, charge, receipt)` (importer side or forwarder; policy `canRecordDoPaid`: party on the file that pays the agent, i.e. the importer side, its broker, or the forwarder that opened the file).

**Screens and controls.** The delivery-order row on the file: "Delivery order {number}, issued by {agent} in {system} on {date}, valid until {date}"; the charges table (kind, amount AED, paid or not, receipt); "Record payment" (تسجيل الدفع); "Ask the agent for it" (طلب إذن التسليم من الوكيل) where the agent is on Sila or by e-mail.

**Edge cases.** A delivery order in favour of a haulier or another port (bonded transfer): `forTransfer`; the check "released to" accepts the transfer's party. A re-issued order: the new version supersedes; the old number stays in history.

**Legal basis.** DMA Administrative Decision 2/2023; Dubai Customs Notice 3/2020; `research/pains.md`, `research/brokers.md`.

**Size.** M. **Dependencies.** CAR-030, CAR-039, GOV (AED). **Phase.** Core.

**Acceptance.** Every delivery order recorded names its issuer and system, and every charge has a kind and an AED amount (guard); the existing check against the transport document holds on every walk; live suite `delivery-order.cjs`.

### CAR-032 · When a delivery order can be had, and what it waits on

**Purpose.** The file says when the order can be had at its port and what it still waits on (originals, telex release, guarantee, bank release, charges), as the agent's rules and the port's practice are; the agent decides.

**Who.** Importer side, broker, forwarder; agent.

**Today in the code.** `isActionable` lets the delivery order be sent only once the goods have arrived (`ON_ARRIVAL`, `engine.ts:1003, 1033`), after the transport document, after a bank's release where consigned to a bank, and after the originals are in hand or the bank's guarantee stands (`engine.ts:1035–1038`; `billsAwaited`, `engine.ts:3473`; `heldByBank`, `engine.ts:3478`); `hasArrived` takes the delivery order for arrival when no date is known (`arrival.ts:20`). Verdict: **generalise.**

**Mechanism.**
- `doFrom` comes from the port's channel (CAR-030): "beforeArrival" lets the order be recorded before the goods arrive (Dubai's flow takes the delivery order before the bill of entry: `research/brokers.md`; pre-arrival clearance is GCC Unified Guide practice), "arrival" keeps today's rule, "unknown" behaves as "beforeArrival" with a note (never block a document that exists).
- `hasArrived` reads the leg's arrival (FIL) and no longer the delivery order where the order may come before arrival.
- The prerequisites stay as rules on who holds title: the original bill handed in, a telex release, an eBL surrendered (off), a bank's shipping guarantee, a bank's release for goods consigned to a bank (Maritime Law: release without the original is misdelivery, `research/pains.md`; article references to confirm). Charges paid is shown, not enforced (the agent decides whether it releases unpaid).
- A bonded transfer's delivery order (to the transfer operator) can come before the destination's declaration (FIL, DEC).

**Screens and controls.** The delivery-order step lists what it waits on, each with its own action ("Record the originals handed in", "Record the telex release", "Record the bank's guarantee": existing commands), once.

**Edge cases.** Goods consigned to a bank under a credit, released by the bank's guarantee before the originals arrive: the existing guarantee path (`recordGuarantee` and its returns) stands as today. A port whose channel is unknown: the order may be recorded whenever it comes, with the note that the port's practice isn't confirmed.

**Legal basis.** Maritime Law (Federal Decree-Law 43/2023, articles to confirm); `research/pains.md`; GCC Unified Guide (pre-arrival clearance).

**Size.** M. **Dependencies.** CAR-030, FIL (legs, arrival), CAR-031. **Phase.** Core.

**Acceptance.** For every port and every title path (paper, telex, guarantee, bank release, sea waybill), the step's "waits on" list equals the rule's answer, and no order is refused for arriving before the goods at a port whose channel allows it (guard over the walks' combinations).

### CAR-033 · Issuing the delivery order in Sila, port by port

**Purpose.** Later, the agent issues the delivery order through Sila where release does not depend on another system, and in Sharjah through SILS once connected; bundled with the MPCI filing where both are Sila's.

**Who.** Shipping agents and forwarders' agents (their own seats; a signed act).

**Today in the code.** None (the agent uploads its order). Verdict: **new.**

**Mechanism.**
- `issueDeliveryOrder(file, bill, { releasesTo, containers, validUntil, freeUntil, charges, forTransfer? })`: policy `canIssueDo`: the actor's company is the file's agent for that bill (`s.agent`, or the forwarder under a house bill: `houseBillExpected`); the port's channel says `allowed` or `throughConnector` and that connector is on; the title prerequisites hold or the agent states it releases against its own decision (recorded); signed act.
- Through SILS: the order goes to SILS through its connector (ARC), and SILS's number comes back as `systemRef`; until then the order isn't shown as issued.
- Allowed elsewhere: Sila produces the order (document and data, sealed PDF: ARC), and the terminal or gate reads it by its number (the terminal's acceptance is the terminal's: to confirm per terminal).
- `extendDeliveryOrder`, `cancelDeliveryOrder`, same policy.
- Pricing: bundled with the MPCI filing for the same bill where both are Sila's (SCOPE §9; CAR-023).
- Never at a port whose channel is "never" (Dubai, Abu Dhabi).

**Screens and controls.** Agent's file view: "Issue the delivery order" (إصدار إذن التسليم) with the fields, disabled with the reason (port not open to it; prerequisite missing).

**Edge cases.** SILS refuses the order (its own rules): the refusal and SILS's reason are recorded and the order isn't issued. The agent issues the same order in another system as well: Sila refuses a second order for the same bill and containers while one stands (one release per bill).

**Legal basis.** SCOPE §6; DMA AD 2/2023 (Dubai excluded); ATLP mandate (Abu Dhabi excluded); the SILS agreement (to obtain).

**Size.** L. **Dependencies.** CAR-030, CAR-031, ARC (SILS connector), GOV (billing). **Phase.** Later.

**Acceptance.** No delivery order is issued by Sila at a post whose channel isn't open to it (guard); every order issued through SILS carries SILS's number before it shows as issued.

---

## G. Terminals, gates and charges

### CAR-034 · Terminals, inland depots and their tariffs as data

**Purpose.** Sila knows each terminal and inland point, who runs it, which systems it uses, and its published charges, so files can name them and warnings can count.

**Who.** Sila's staff (permission `rules`) keep the data.

**Today in the code.** `POSTS` (one country's ports, `catalog.ts:318`). No terminal records. Verdict: **new** (data; RUL holds the posts).

**Mechanism.**

| Entity | Fields |
|---|---|
| `Terminal` | `id`, official names EN and AR, operator (Gulftainer, DP World, AD Ports, Hutchison Ports, RAK Ports, Port of Fujairah and others), post (RUL), kind (container terminal, general cargo, inland container depot, off-dock yard, container freight station, airport cargo terminal), UN/LOCODE and the terminal code where SMDG's terminal list holds one, systems `{ portal?, eToken?, payments?, community? }`, emirate administration |
| `TerminalTariff` | terminal, in force from, source (document and its date), lines `{ kind (storage, reefer, e-token, document processing, delivery-order validity monitoring, container release, infrastructure, scan move, relocation), unit (container per day, truck, document, TEU), size (20, 40, 45, reefer), freeDays, tiers [{ fromDay, toDay?, amount }], conditions? }` in AED |
| `LineTariff` | line, post or terminal, container type, demurrage free days and tiers, detention free days and tiers, source, in force from |

Seed (from the research; each line marked with its source; tier boundaries to confirm against the documents):
- Khor Fakkan Container Terminal (Gulftainer), tariff of 1 June 2026: e-token AED 25 per truck (online only; AED 100–1,000 penalties without a valid token), document processing AED 60, delivery-order validity monitoring AED 16, container release AED 10.5, infrastructure AED 25–50 per TEU (`research/ports.md` §1); storage from day one, AED 50–153 a day per 20-foot, billed at the top tier while the container's details are missing (`research/pains.md`).
- Sharjah: containers left more than 3 days moved to Sajaa or SICD at the owner's cost; scan move AED 175 (20') and AED 225 (40') (`research/brokers.md`).
- Jebel Ali: 4 free days, then about AED 300 a day (weak source: to confirm with DP World).
- Changes to container fees in Dubai need the Dubai Maritime Authority's approval (Resolution 9/2025: `research/pains.md`): recorded on the tariff's source.

Command `setTerminal`, `setTerminalTariff`, `setLineTariff`: `staffCan(st, a, "rules")`; a source required; versions kept.

**Screens and controls.** Admin, "Terminals and tariffs" (المحطات والتعرفات): list, a terminal's page with its tariffs and sources; on a file, the terminal named on the leg.

**Edge cases.** Two tariffs in force on overlapping days: refused; one in force per terminal, kind and day. A tariff stated in another currency: converted at the CBUAE rate on the day (GOV's FX) and marked so.

**Legal basis.** The operators' published tariffs (sources as listed); Dubai Maritime Authority Resolution 9/2025 (approval of container fees in Dubai).

**Size.** M. **Dependencies.** RUL (posts). **Phase.** Core.

**Acceptance.** Every tariff line has a source and an in-force date, and every amount is in AED (guard); warnings read only tariffs in force on the day they count.

### CAR-035 · Container, terminal and gate records

**Purpose.** Each container's life at the terminal and on the road is recorded with the terminal's or authority's reference: discharge, holds, scans, moves to a depot, the delivery order's validation, e-token, gate out, delivery, empty return.

**Who.** Forwarder, agent, haulier, broker and importer side on the file; later terminals through connectors (CAR-041).

**Today in the code.** Containers are text on documents and `refs.container` (`types.ts:986`); `GATE` is a document type (`types.ts:285`); the after-filing steps record "gate" and "delivered" with a reference (`ending.ts RECORDED`, off in the MVP: `env.afterFiling`). Verdict: **new.**

**Mechanism.**

`ContainerRecord`: `{ no (ISO 6346, check digit validated), sizeType, seals[], events[] }`, event `{ kind, at, place (terminal or depot), ref?, by: { org, person }, source: "recorded" | "connector:<id>", doc? }`, kinds:

| Kind | English | Arabic |
|---|---|---|
| `discharged` | Discharged | تم التفريغ |
| `held` | Held by {body} | محجوزة لدى {الجهة} |
| `scanned` | Scanned | تم الفحص بالأشعة |
| `movedToDepot` | Moved to {depot} | نُقلت إلى {الميناء الجاف} |
| `doValidated` | Delivery order validated | تم التحقق من إذن التسليم |
| `eTokenBooked` | E-token booked for {time} | حُجز موعد الدخول الإلكتروني (UAE glossary) |
| `gatePass` | Gate pass issued | صدر تصريح البوابة |
| `gateOutFull` | Out of the gate, full | خرجت من البوابة محمّلة |
| `delivered` | Delivered | سُلّمت |
| `emptyReturned` | Empty returned to {place} | أُعيدت فارغة إلى {المكان} |
| `collectionSlot` | Collection booked (air) | حُجز موعد الاستلام |

Command `recordContainerEvent(file, container, kind, at, place, ref?)`: policy `canRecordContainerEvent`: a carriage party on the file (forwarder, agent, haulier on an inland move), or the importer side or broker; never a body's own decision recorded as Sila's (a hold is "held by {body}" with that body's reference). `correctContainerEvent` by its recorder.

Rules: events in time order per container; `gateOutFull` before `emptyReturned`; an event after `emptyReturned` refused. They feed CAR-037's clocks.

**Screens and controls.** File, "Containers" (الحاويات) section: one row per container with its latest event and the next clock; opening a row shows its events; "Record an event" (تسجيل حدث).

**Edge cases.** A container on two files (a house bill's goods in a shared container): each file keeps its own record of the container, and events recorded on one are offered to the other's parties only when the recorder shares them (no consignee sees another's file). A container number with a wrong check digit: refused at entry, naming the digit.

**Legal basis.** Practice; Gulftainer KCT tariff (e-token); the bodies' own references.

**Size.** M. **Dependencies.** CAR-034, FIL. **Phase.** Core.

**Acceptance.** Every container event names who recorded it and, where a body acted, the body's reference; no event order breaks the rules (guard); walks record each kind once.

### CAR-036 · Carriers' arrival filings recorded: Gulftainer UCI, Dubai ACI, emirate manifests

**Purpose.** The other advance filings a sea import goes through are recorded on the file with their deadlines (some counted in hours), and the line can take the consignee-side data it needs from the file when the importer allows.

**Who.** Lines and agents (they file), the importer side (it releases its data), the forwarder.

**Today in the code.** None. Verdict: **new.**

**Mechanism.**

`CarrierFiling`: `{ kind, to: body, filer: org | name, ref?, recordedAt, result? }`. Its deadline is FIL-006's obligation of the matching kind (`uci`, `aci`, `manifest_before_eta`: FIL-025), anchored on departure from the last port, the ETA or the arrival, on RUL-051's periods (`uci`, `aci`, `fuj-manifest`); recording the filing marks it done.

| Kind | Body | Deadline (data) | Source |
|---|---|---|---|
| `uci` | Gulftainer (Khor Fakkan) | 2 hours after leaving the last port; full manifest with the 12-digit HS code and the consignee's name, e-mail and phone; berth or handling may be refused if late or inaccurate | Gulftainer advisory, 23 March 2026 (`research/ports.md` §1 [8]) |
| `aci` | Dubai Customs (Jebel Ali) | 2 to 48 hours before arrival | Dubai Customs Notice 19/2026; `research/pains.md` |
| `manifest:sharjah` | Sharjah Customs (SILS) | To confirm | `research/ports.md` §2 |
| `manifest:rak` | RAK Customs (Al Saqr) | To confirm (vessel registration AED 100) | RAK Notice 11/2025 |
| `manifest:fujairah` | Fujairah Customs | 96 hours before ETA as cited by RAKEZ; its scope to confirm with Fujairah Customs | `research/ports.md` §5 |
| `placi` | NAIC | The airline's | CAR-028 |

- `recordCarrierFiling` by the line or agent on the file, or by the forwarder or importer side holding the reference; policy `canRecordCarrierFiling`: a party on the file.
- **Consignee data for the line:** the UCI asks the consignee's contact and the 12-digit codes, which the file holds. `releaseConsigneeData(file, to: line or agent)` by the importer side (the data is the importer's; PDPL: `research/legal.md`) gives that line a data sheet (consignee name, e-mail, phone, the file's 12-digit tariff lines by container); revocable; recorded.
- Timers in hours (ARC): a reminder to the line's people on Sila before the UCI deadline when the file's vessel is bound for Khor Fakkan and no UCI is recorded.

**Screens and controls.** File, "Advance filings" (الإيداعات المسبقة) section, one line each: kind, filer, reference, deadline; "Record a filing" (تسجيل إيداع); importer side: "Give the line the consignee data" (تزويد الخط ببيانات المرسل إليه).

**Edge cases.** The line isn't on Sila: the importer side can still release the data sheet to the line's e-mail as a link that expires (ARC's request links). A UCI deadline passed with nothing recorded: a warning to the importer side that the terminal may refuse handling (Gulftainer's advisory), never a statement that it did.

**Legal basis.** As in the table.

**Size.** M. **Dependencies.** ARC (hour timers), FIL, RUL (tariff codes). **Phase.** Core (record); connectors Later (CAR-041).

**Acceptance.** The consignee data reaches a line only after the importer side released it, and stops on revocation (guard over `sees.ts`); every deadline is computed in UTC from its anchor.

### CAR-037 · Demurrage, detention and storage warnings

**Purpose.** The file counts three clocks separately (the terminal's storage, the line's demurrage, the line's detention) from UAE tariffs as data, and warns before each starts costing; Sila warns, it never bills.

**Who.** Importer side, broker, forwarder that opened the file.

**Today in the code.** One date, `freeUntil`, from the delivery order (`types.ts:989`, `actions.ts:1668`), the declaration's documents due by it (`engine.ts:79–91`), and a warning 3 days and 1 day ahead until release (`actions.ts:7338–7350`, catalogue `reminder.freeTime`, events `workflow/events.ts:117`); the guide explains storage and container charges (`guide.ts:171`). Verdict: **generalise.**

**Mechanism.**

| Clock | Starts | Free time from | Stops | Charge from |
|---|---|---|---|---|
| Storage (terminal) | `discharged` event (or ETA until recorded) | Terminal tariff (`freeDays`; zero at Khor Fakkan) | `gateOutFull` or `movedToDepot` (then the depot's own clock) | Terminal tariff tiers |
| Demurrage (line) | `discharged` | Line tariff or the delivery order's `freeUntil` (the order wins where it states it) | `gateOutFull` | Line tariff tiers |
| Detention (line) | `gateOutFull` | Line tariff or the arrival notice's `returnBy` | `emptyReturned` | Line tariff tiers |

- Estimates: "about AED {amount} by {day}" from the tariff in force, labelled as an estimate from the published tariff; never a charge in the ledger.
- Warnings: bands as data (3 days, 1 day, start, then a weekly running total), sent once per band (today's `freeWarned` pattern, per clock).
- Rules from the tariffs: a terminal that bills at the top tier while the container details are missing (Khor Fakkan) raises "Give the terminal the container details" when the file's containers lack them before discharge (CAR-035); Sharjah's move to Sajaa or SICD after 3 days at the owner's cost is a warning with the scan-move charge.
- Day counting: by calendar day in the port's time zone unless the tariff says otherwise (a tariff flag); holidays don't stop a clock unless the tariff says so.

**Screens and controls.** File, "Containers" rows show the next clock ("Storage free until {date}", "Demurrage from {date}, about AED {n} a day"); the file's lead line names the nearest one when it is within 3 days. A badge only for a real status ("Charges running": رسوم سارية).

**Edge cases.** A container whose discharge isn't recorded: the clocks count from the ETA and say so ("estimated from the arrival"). A delivery order extending free time: the new `freeUntil` replaces the old for demurrage only. Goods released by customs but not collected: the clocks keep running (release doesn't stop a terminal's or a line's charges).

**Legal basis.** Tariffs as published (CAR-034 sources); the Dubai Maritime Authority's approval for container fees (Resolution 9/2025).

**Size.** M. **Dependencies.** CAR-034, CAR-035, CAR-031. **Phase.** Core.

**Acceptance.** For every container, each clock's start, free end and stop follow its events and the tariff in force (guard over the walks' containers); no estimate appears without a tariff source; live suite `charges-warnings.cjs`.

---

## H. Inland moves and bonded trucks

### CAR-038 · Inland moves by truck between ports and inland clearance points

**Purpose.** The legs of a bonded transfer, and every other inland move of the goods, carry their truck, haulier, containers, seals and times, so one file follows the box from the east-coast quay through the inland depot to the clearing emirate (SCOPE §3: one shipment, several legs, a declaration in each administration).

**Who.** The party that arranges the move (the line, the corridor operator, the forwarder, the haulier, the importer side), the haulier, the destination's broker.

**Today in the code.** By land the code holds the road consignment note (`CMR`), the truck plate, haulier and seals on documents (`registry.ts:65`, document fields `plate`, `haulier`, `seals`); `TIR` and `ENTRYDECL` as documents; one leg per file. Verdict: **new** (on FIL's legs).

**Mechanism.**

`InlandMove` (per land leg):

| Field | Type |
|---|---|
| `purpose` | `"bondedTransfer" \| "toDepot" \| "deliveryAfterRelease" \| "freeZoneMove" \| "toExitPoint"` |
| `from`, `to` | terminal, depot, free zone, clearance point (RUL posts, CAR-034 terminals) |
| `means` | `"truck"` (rail recorded the same way where the corridor runs by rail, record only) |
| `arrangedBy` | line, corridor operator (DP World for Dubai, AD Ports and Noatum for Abu Dhabi, Hutchison for RAK, Gulftainer to Sajaa), forwarder, haulier, importer side |
| `haulier` | org or `{ name, email }` |
| `trucks[]` | `{ plate: { emirate, code, number }, trailer?, containers: string[] }` |
| `seals[]`, `tracking?` | CAR-040 |
| `declarationRef?` | the transit declaration it moves under (DEC) |
| `request?` | CAR-039 |
| `times` | planned; started and arrived are the leg's `departed` and `arrived` records (FIL-004), with the place's reference (gate-in number) |
| `state` | `planned → requested → accepted \| declined` (or `cancelled`); after that the leg's own states (`departed`, `arrived`, `acquitted`: FIL-004) |

| Command | Policy | Effect |
|---|---|---|
| `planInlandMove` | `canPlanMove`: a carriage party on the file or the importer side; leg exists (FIL) | `planned` |
| `assignHaulier` / `recordTruck` | the arranger; the haulier for its trucks | Named; the haulier gets its link |
| Started and arrived: FIL-004's `recordLegDeparted` / `recordLegArrived` on the move's leg | `canRecordLegMove` (the leg's haulier, carrier, declarant or the importer) | Times and references on the leg; arrival at a customs destination is endorsed with that customs' reference (`recordLegAcquitted`, FIL-004) |
| `cancelInlandMove` | the arranger | `cancelled` |

A double-bonded move (Khor Fakkan to Sajaa, then on to Jebel Ali or Abu Dhabi: `research/ports.md` §1) is two moves on two legs. Ajman-bound cargo landing at Khor Fakkan clears in Sharjah since 15 December 2026 (Gulftainer advisory GT/26/036 as reported: `research/ports.md` §1): a corridor rule (CAR-039), not code.

**Screens and controls.** On the leg's card in the route card (UXD-026): the move's truck, haulier and request lines (planned, requested, accepted), then the leg's own steps; the haulier's link shows only its moves (plates, containers, times, seals) and FIL-004's "Record departure" (تسجيل المغادرة) and "Record arrival" (تسجيل الوصول).

**Edge cases.** A move declined by the operator: back to `planned` with its reason. A truck change on the road: recorded as a new truck on the move with the time.

**Legal basis.** GCC Common Customs Law (transit under guarantee and seals; first point of entry: `research/legal.md`); the corridors' notices (CAR-039).

**Size.** L. **Dependencies.** FIL (legs, regimes), DEC (transit declaration), CAR-034, CAR-039, CAR-040. **Phase.** Core.

**Acceptance.** Every bonded leg by road has one move, ending `cancelled` or with its leg `arrived` (FIL-004), and each container on the leg is on exactly one truck of the move (guard); the haulier sees nothing beyond its moves (guard over `sees.ts`); walks: Khor Fakkan to Jebel Ali, Fujairah to Khalifa Port, Khor Fakkan to Sajaa to Abu Dhabi, Khor Fakkan to RAK; live suite `bonded-moves.cjs`.

### CAR-039 · Bonded transfer requests and corridor rules

**Purpose.** Each corridor's conditions are data, and the request to whoever runs it is a pack Sila assembles, sent and answered on Sila or by e-mail, with the answer's reference.

**Who.** The forwarder or importer side (asks), the line or corridor operator (answers).

**Today in the code.** None. Verdict: **new.**

**Mechanism.**

`CorridorRule`: `{ id, from: post or terminal, to: administration or post, operator, requestedThrough: "line" | "operator" | "automatic", sealed: "yes" | "no" | "unknown", manifest: text key, billCondition?: ("podMustBe:<post>" | "amendmentNeeded")[], fclOnly?: boolean, depositAtDischarge?: "none" | "deposit" | "unknown", lineNoticeHours?: number, clearance: { administration, codeNeeded: "destinationImporterCode" }, source: InstrumentId, from?: date, until?: date }`.

Seed (each with its source):

| Corridor | Conditions | Source |
|---|---|---|
| Khor Fakkan or Fujairah to Jebel Ali | DP World handles the manifest integration; the bill must show Jebel Ali | Dubai Customs Notice 03/2026 (Al Tamimi, `research/ports.md` [82]) |
| Fujairah Terminals to Khalifa Port | Starts automatically; sealed by Fujairah Terminals; Noatum moves by truck or rail; one-time manifest at the discharge port; cleared with Abu Dhabi Customs on the consignee's Abu Dhabi importer code | AD Ports FAQ (`research/ports.md` [69]) |
| Khor Fakkan to Khalifa Port | Requested through the line; not sealed; Noatum moves it | Same |
| Khor Fakkan or Fujairah to Hutchison Ports RAK | FCL only, no paperwork or deposit at the discharge port; the line told 24 hours before arrival to change the place of delivery; from Jebel Ali a bill amendment is needed | RAK Customs Circular 3/2026 (RAKEZ, `research/ports.md` [40]) |
| Khor Fakkan to Ajman | Clears in Sharjah since 15 December 2026 | Gulftainer GT/26/036 as reported (`research/ports.md` [13]) |

Rules: when a file's legs match a corridor, its conditions become steps and checks (the bill's port of discharge or place of delivery; LCL refused where FCL only; the notice to the line due so many hours before ETA).

| Command | Policy | Effect |
|---|---|---|
| `requestBondedMove` (move, to: operator or line) | `canRequestMove`: arranger side on the file; the corridor's required documents present (bill, delivery order for the transfer, container list, consignee's importer code for the destination: DEC) | Request pack (data and documents) to the operator on Sila or by e-mail (today requests to DP World go by e-mail: `research/pains.md`) |
| `answerBondedMove` (request, accepted, ref?, reason?, slot?) | The operator or line, on its link or account | Recorded |
| `recordBondedMoveAnswer` | The requester, from the operator's e-mail | Recorded with its reference |
| `setCorridorRule` | `staffCan(st, a, "rules")`; source required | Versioned; emergency notices swap quickly (from and until dates) |

**Screens and controls.** On the move: the corridor's conditions as a short list (passing ones collapse); "Send the request" (إرسال الطلب); the answer line with reference; admin "Corridors" (الممرات) table.

**Edge cases.** A corridor rule ended by a new notice while a request under it is open: the request keeps the rule it was made under, and the file shows the new one. An operator that answers by e-mail only: the requester records the answer and its reference (`recordBondedMoveAnswer`).

**Legal basis.** As in the table; GCC Common Customs Law (first point of entry, transit).

**Size.** M. **Dependencies.** CAR-038, CAR-006, DEC, FIL. **Phase.** Core.

**Acceptance.** Every corridor rule has a source and dates; every request carries the documents its rule requires (guard); walks: each seeded corridor.

### CAR-040 · Seals, e-seals and truck tracking as records

**Purpose.** Seals applied and removed, Dubai's Shahin e-seals and the federal truck-tracking registration are recorded with the authority's references, and a seal that changes is flagged.

**Who.** Customs (applies seals in its own system), terminal or line, haulier; recorded by the file's parties.

**Today in the code.** Seal numbers on `BlForm.containers` and on documents (`seals` text). Verdict: **new.**

**Mechanism.**
- `Seal`: `{ no, kind: "customs" | "carrier" | "shipper" | "terminal" | "eSeal", system?: "shahin", appliedBy, appliedAt, place, removedAt?, removedBy?, ref? }` on the container record.
- `Tracking`: `{ system: "icpTruckTracking", registrationRef, device?, at }` on the move; whether the move must be registered (transit, hazardous, restricted, high-duty cargo: Cabinet Resolution 95/2021, `research/air-land.md`) is a rule on the declaration's regime and the goods (DEC, RUL); fines as data (AED 500–10,000; late registration AED 1,000 then AED 100 a month up to AED 5,000; tampering AED 1,000–5,000: `research/free-zones.md` §4).
- Commands: seals applied are recorded by FIL-004's `recordSeals(file, leg, units, sealedBy)` (rule `canRecordSeals`), which writes these `Seal` records on the containers; `recordSealRemoved` and `recordTracking` (this item): a carriage party or the importer side on the file.
- Check: FIL-024's `seals` (the seals at arrival are the seals at departure) reads these records and passes where a removal is recorded with its reference; there is no second seal check.

**Screens and controls.** In the container row: seals with kind and reference; on the move: "Tracking registration" (تسجيل التتبع) line; "Record seals" (تسجيل الأختام, FIL-004) and "Record a seal removed" (تسجيل فك الختم).

**Edge cases.** A seal broken by customs for an inspection: recorded as removed by customs with its reference, then the new seal; the check passes. A tracking device removed at destination: recorded with the time.

**Legal basis.** Cabinet Resolution 95/2021; Dubai Customs (Shahin); GCC Common Customs Law (seals on transit).

**Size.** S. **Dependencies.** CAR-035, CAR-038, DEC. **Phase.** Core.

**Acceptance.** Every seal recorded has a kind and who applied it; every changed seal without a removal record fails `seals` (guard).

---

## I. Connectors and visibility

### CAR-041 · Terminal and port connectors

**Purpose.** Later, the records above come from the systems that hold them, each once its owner agrees: Gulftainer UCI and its terminal events, Fujairah's MarHub, Dubai Trade's and ATLP's delivery-order and gate data (read), SILS (CAR-033 issues through it).

**Who.** System; the owners' agreements.

**Today in the code.** The DCSA connector is the only one (`server/src/dcsa`); the planned adapter layer was never built (`research/code-server.md`). Verdict: **new**, on ARC's framework.

**Mechanism.** One folder per connector, in ARC-019's layout (`server/src/connectors/<id>/{index, map, parse, answers, transport, simulator, spec, README, contract.test}`), each on or off with a status check (ARC-029). Inbound data becomes the same system commands as a person's record (`recordContainerEvent`, `recordCarrierFiling`, `submitDocument` for a delivery order), or an authority's answer through ARC-016's `recordAuthorityAnswer`, with `source: "connector:<id>"`; a person's record and a connector's for the same event are reconciled (the connector's wins only where it carries the body's reference).

| Connector | What it gives | Size |
|---|---|---|
| Gulftainer UCI and terminal events | UCI status, container events, e-token slots, charges | M |
| Fujairah MarHub | Vessel calls, gate passes | M |
| Dubai Trade (read) | Digital delivery-order status and number, gate events | M |
| ATLP (read) | Delivery order, delivery slot | M |

**Edge cases.** A connector's record that contradicts a person's (two different gate-out times): both kept, the body's referenced one shown, the other in history.

**Screens and controls.** Each connector has its card on the admin's platform health (ARC): on or off, last exchange, failures; on a file, a record from a connector names its source.

**Legal basis.** SCOPE §7.3 (each once its authority agrees).

**Size.** L in all. **Dependencies.** ARC (framework), CAR-031, CAR-035, CAR-036. **Phase.** Later.

**Acceptance.** Every connector record carries its source and the body's reference, and turning a connector off leaves every record it made in place (guard).

### CAR-042 · What each party sees of the carriage

**Purpose.** One rule decides who sees each carriage record, so a consignee never sees another's goods, NAIC's answers stay with the filer, and personal data reaches only who needs it.

**Who.** Every party.

**Today in the code.** One rule for who sees what (`view.ts`, `docs/adr/0014`; `seesDoc`; the deliveries chain, `deliveries.ts`); `isParty` includes the line (`policy.ts:161`). Verdict: **generalise** (new records added to the same rule).

**Mechanism.**

| Record | Sees it |
|---|---|
| A bill (house) | Its issuer, its filer, the parties of the file it is linked to by the release rules; the master's filer sees its number only |
| A consolidation | Its owner only |
| An MPCI filing: data, versions, NAIC's remarks and requests | The filer; the liable party under a recorded delegation |
| An MPCI filing: status | Also the linked file's importer side and broker, as one line ("Pre-loading filing: Assessment Complete" or "Do Not Load") |
| Customs and agency desks | No MPCI status (NAIC's programme "does not interfere" with local customs: BSD §1); whether a TSP may show NAIC's results to an emirate's customs is to confirm with NAIC |
| Delivery order and its charges | The file's parties by the release rules; the charges to the payer side (importer side, its broker, the opener) and the issuer |
| Containers, moves, seals, tracking | The file's parties; a haulier its own moves |
| Consignee contact data | The importer side; the line or agent it released it to (CAR-036); the filer for the MPCI data set |
| Terminal tariffs, corridor rules, delivery-order channels | Everyone (public data) |

Each row is a function in `view.ts` and `sees.ts`, never decided on a screen.

**Screens and controls.** None of its own: every screen above draws its records through the view, so a record a party may not see never reaches its browser (as today: `viewFor`).

**Edge cases.** A forwarder that is also the importer's broker on the same file sees both roles' records, each by its own rule. A party that leaves the file (unlinked bill, removed forwarder) loses sight of records from then on; what it already received stays in its history (the deliveries chain).

**Legal basis.** PDPL, Federal Decree-Law 45/2021 (`research/legal.md`); BSD §§1, 4.6.3; `docs/adr/0014`.

**Size.** M. **Dependencies.** All CAR items; ARC (scoping); FIL. **Phase.** Core.

**Acceptance.** The walks' `sees.ts` check runs over every new record at every step for every party and finds no record outside its row (guard).

---

## Existing functions in this area

Every command and screen in today's platform that touches carriage, and what the UAE does with it. Nothing is dropped without saying so.

| Function | Where | UAE |
|---|---|---|
| `askLine` (the supplier names the line) | `registry.ts:292`; `actions.ts:2207` | Keeps; the line is named for the bill and its filing |
| `askForOrder` (ask the agent for the delivery order) | `registry.ts:293`; `actions.ts:1458`; `policy.ts:464` | Keeps; the request says where the order comes from (CAR-030) |
| `nameForwarder` | `registry.ts:295`; `actions.ts:2292`; `policy.ts:482` | Keeps |
| `handOver`, `takeBack` | `registry.ts:310–311`; `actions.ts:2239`; `policy.ts:475` | Keeps; the model for MPCI delegation (CAR-021) |
| `setCarriage` (mode, post, bulk, multimodal) | `registry.ts:304`; `actions.ts:3821`; `policy.ts:489` | Changes: the post becomes the legs' places (FIL); bulk stays outside MPCI |
| `releaseByTelex` | `registry.ts:305`; `actions.ts:3898`; `policy.ts:495` | Keeps (a title path, CAR-032) |
| `arrangeClearance` | `registry.ts:306`; `actions.ts:5459` | Keeps |
| `startBl`, `saveBl`, `sendBlForCheck`, `answerBl` | `registry.ts:315–324`; `actions.ts:2325–2400` | Changes: they edit the `Bill` record for any kind (CAR-003, CAR-005) |
| `issueBl` | `registry.ts:325`; `actions.ts:2476` | Keeps, eBL only, off (CAR-029) |
| `transferEbl`, `surrenderEbl`, `eblToPaper`, `answerSurrender`, `askSurrender`, `sendEblAway`, `attachEbl`, `surrenderElsewhere`, `surrenderAnswered`, `eblAnswered`, `receiveEbl`, `eblIssuedByCarrier`, `nameSellerBank` | `registry.ts:327–332, 502–521` | Keep, off with eBL (CAR-029); `nameSellerBank` retires in the UAE deployment (GOV-033: the seller's bank is set aside, SCOPE §5) |
| `askAmendment`, `endBlAmendment` | `registry.ts:333–334`; `actions.ts:2711, 2734` | Change: generalised into bill changes (CAR-006) |
| `updateDates` | `registry.ts:205`; `actions.ts:2974` | Changes: times, not days; the vessel's loading time for the cut-off (CAR-011) |
| `submitDocument` with dates, agent, containers, originals | `registry.ts:216` | Changes: the delivery order's new fields (CAR-031) |
| `declineRequest` (forwarder, line or agent turns down) | `registry.ts:238`; `actions.ts:3123`; `policy.ts:433–439` | Keeps |
| `recordGuarantee`, `returnGuarantee`, `returnGuaranteeToBank`, `cancelGuarantee` | `registry.ts:264–267`; `actions.ts:5157`; `policy.ts:1030–1114` | Keep (shipping guarantee stays in the bank set: SCOPE §5) |
| `sendOriginals`, `returnOriginals`, `receiveOriginals` | `registry.ts:270–274` | Keep |
| `receiveBills` (the importer records the original bills of lading received outside the banks) | `registry.ts`; `actions.ts:4248`; rule `canReceiveBills` | Keeps: the original bill surrendered for the delivery order (CAR-031, CAR-032), or exchanged for a shipping guarantee (GOV-031) |
| `remindDue` (free-time warning) | `registry.ts:556`; `actions.ts:7256, 7338` | Changes: three clocks (CAR-037) |
| The delivery order's check against the transport document | `engine.ts:1917–1944` | Keeps |
| The place check (transport document's port against the file's post) | `engine.ts:1947–1963` | Changes: against the leg's arrival post (FIL) |
| `agentsFor`, `billCarrier`, `carrierNamed` | `carrier.ts:19, 26, 44` | Keep, reading UAE carriage roles and emirates |
| `ON_ARRIVAL`, `isActionable` for the delivery order | `engine.ts:1003, 1028–1038` | Changes: per port's `doFrom` (CAR-032) |
| `AGENT_ISSUES` (arrival notice, delivery order, land pre-clearance, temperature record, master's report) | `engine.ts:3625` | Keeps; the land pre-clearance document waits for land transit (next phase) |
| Arrival notice charges (one figure, one currency) | `types.ts:513` | Changes: charges lines in AED (CAR-031) |
| `PENDING` "Where the goods are (carriers and vessels)" | `connections.ts` | Changes: replaced by the UAE connector list (CAR-041) |
| DCSA server (PINT, issuance, surrender, partners, worker) | `server/src/dcsa/*` | Keeps, off; its outbox and partner registry are the base ARC generalises |
| `BlScreen` (`/trade/bl`, `/request/bl`), `BlFields`, `BlPaper` | `components/sila/bl-screen.tsx`, `bill.tsx` | Change: the bill data editor with the MPCI fields (CAR-005) |
| `AgentPicker`, dates | `components/sila/sailing.tsx:35` | Changes: agents by emirate and port channel |
| `surrender.tsx`, `title-pass.tsx`, `send-elsewhere.tsx`, `rulebook.tsx` | `components/sila` | Keep, off with eBL |
| `hand-over.tsx`, `paper-upload.tsx` | `components/sila` | Keep |
| Public `/platform/ebl`, `/ebl-rulebook` | `web/src/app` | Change: UAE law and rulebook version (CAR-029) |
| Live suites `ebl.cjs`, `everyone-ebl*.cjs`, `everyone-air.cjs`, `everyone-road.cjs` | `web/tests/e2e-live` | Keep, rebased on the UAE pack |

## To confirm with authorities

| Question | With |
|---|---|
| TSP accreditation criteria, steps, security and hosting requirements, Sila's own identifiers, the test environment | NAIC (mpci.inquiries@icp.gov.ae) |
| The MIG: EDIFACT directory version, syntax level, segment for each element, code lists (movement type, bill type, version purpose, update scenarios, negotiability), HS digits accepted, field formats (MPCI Party ID length) | NAIC |
| The CONTRL error codes list | NAIC |
| The attachment service: format, size, channel | NAIC |
| The transport channel for TSPs and its SLA (time to CONTRL, to CUSRES) | NAIC |
| The Business Continuity Guide | NAIC |
| Which loading the cut-off counts from on cargo transshipped before the UAE | NAIC |
| Whether a TSP may show assessment results to the consignee and to an emirate's customs | NAIC |
| Retention NAIC requires of TSPs for messages | NAIC |
| NAIC's Arabic names for its programme and response codes | NAIC |
| PLACI: whether TSPs may file it, the accreditation, the message format, forwarders' house-level filing, its start date | NAIC |
| Delivery-order channel, mandate and whether Sila may issue: Fujairah ports, RAK ports, Ajman, UAQ, every airport, inland depots | Each port authority and customs administration |
| SILS delivery-order issuing through a connector; the SILS specification | Sharjah Customs (SPCFZA) |
| Arrival manifest deadlines: Sharjah (SILS), RAK (Al Saqr), Fujairah (the scope of its 96 hours) | Sharjah, RAK and Fujairah Customs |
| Terminal tariffs' tier boundaries and free days (Khor Fakkan; Jebel Ali's reported 4 days and about AED 300 a day; others) | Gulftainer, DP World and the other operators |
| Lines' free days and demurrage and detention tariffs at UAE ports | Each line |
| Corridor rules beyond the five seeded (sealing on Khor Fakkan to Abu Dhabi, Sajaa double-bonded moves, Ajman, UAQ) | The customs administrations and the corridor operators |
| Maritime Law articles on delivery against the original bill and on the bill's particulars | A UAE lawyer, Federal Decree-Law 43/2023 |
| SMDG code format; terminal codes for UAE terminals | SMDG |

## Open questions for the owner

1. **Free MPCI filings.** The price is fixed (US$15, AED 55 per bill: SCOPE §9). Does a new forwarder get any free filings?
2. **A bill filed again after a cancellation or an expiry:** a new charge, or free?
3. **A house bill with no shipment file.** The scope has Sila file from the shipment file, so a house bill is filed only once it is on a file (the forwarder may open one: CAR-002, paying the file fee). Should a forwarder also be able to file a house bill that is on no file, paying the per-bill fee only (for example a consolidator's 40 LCL houses for consignees who never use Sila)? The design holds a switch, off by default.
4. **A short balance at filing time:** the filing still goes to NAIC (never hold a security filing for money) and the balance goes negative. Agreed?
5. **A shipping line or agent filing through Sila** (lines may also file directly with NAIC): the same per-bill fee as a forwarder?

## Outside the scope, noted

- A full ledger of who owes what to the terminal, the haulier and the line for each file (the ports research proposes it); in scope only the delivery order's charges and the warnings.
- Container deposits that lines take for cross-border haulage (US$3,000 for a 20-foot and US$5,500 for a 40-foot, Hapag-Lloyd): land transit to Oman and Saudi Arabia is the next phase.
- Land pre-arrival filings at Ghuwaifat (the Saudi FASAH truck permit) and the Hatta and Sharjah–Oman corridors' own data: land transit, next phase.
- Export manifests and gate-in windows for exports through Fujairah: export of UAE-made goods is later.
- Rail bookings with Etihad Rail beyond recording the leg.
- Vessel-side services (the MoEI Maritime Bundle, port calls, berth requests).
- Express and e-commerce parcels on Dubai Customs' own platform.
- AI reading of bills (later, as a hook where the sender confirms every value).
- Sila filing PLACI (air pre-loading) as a provider: SCOPE §6 names the maritime MPCI filing only. CAR-028 records the airline's or forwarder's PLACI filing; a filing engine for air is not built.
- Filing a house bill that is on no shipment file: SCOPE §6 has Sila file from the shipment file. The switch `mpci.withoutFile` exists only off, pending the owner's answer (open question 3).
