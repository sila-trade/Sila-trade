# 00 · The Sila UAE blueprint: index

The blueprint is the technical map of the finished UAE system: every mechanism, command, rule, table, screen, control
and wording decision the platform needs to deliver the fixed scope in [`../SCOPE.md`](../SCOPE.md) (agreed with the owner
on 24–25 December 2026). It has seven sections, 339 items in all, and a build plan
([`08-BUILD-PLAN.md`](08-BUILD-PLAN.md)) that orders them into work packages and milestones. The research behind it is
in [`../research/`](../research/).

The scope is fixed. Changing it is the owner's decision, recorded in the scope's change log. An item that would go
beyond it is listed under "Outside the scope, noted" at the end of its section, not designed.

Written 24 December 2026.

---

## 1. How to read it

**By reader.**

| Reader | Start with | Then |
|---|---|---|
| The owner | §3 of this index (the system in one page), then the build plan's summary, milestones and open questions | The "Open questions for the owner" of the build plan, which gathers every section's |
| An engineer starting a work package | The work package in [`08-BUILD-PLAN.md`](08-BUILD-PLAN.md) | Each item it lists, in its section, then the items it depends on |
| A reviewer of one area | That area's section, from its overview and its "What this section assumes from the others" | The items named in its assumptions |
| Someone asking an authority a question | The build plan's "Items to confirm with authorities", grouped by authority | The item each question cites |

**The shape of an item.** Every item follows the same headings:

| Heading | What it holds |
|---|---|
| Purpose | What the item makes possible, in one or two sentences |
| Who | The parties, seats and workspaces that act or read |
| Today in the code | What exists, with file and line, and the verdict |
| Mechanism | Types (TypeScript, as in `web/src/lib/sila`), tables and columns, commands (keys in `server/src/core/registry.ts`), policy rules (`can…` in `policy.ts`), state machines, timers, notices, ledger and audit |
| Screens and controls | Every screen part and control, with its English label and its Arabic term, its states and when it is disabled |
| Edge cases | What happens off the main path |
| Legal or authority basis | The law, notice or specification the mechanism follows, with its source in the research |
| Size | S, M, L or XL, for one engineer who knows the codebase, including the repo's proof obligations: catalogue messages in English and Arabic, a policy rule for every new action, page models, walks and live suites |
| Dependencies and phase | The items it needs, and Core, Agencies, Later or Outside |
| Acceptance | The guards that hold the item's rules over every case (the repo adds guards, never example tests) |

**Verdicts.** `Reuse` (as built), `Configure` (data or settings only), `Generalise` (the shape exists for one case and
becomes general), `New`, `Retire` (removed for the UAE deployment).

**Phases.** `Core` is the private-sector commercial core, including the free customs pre-arrival desk per
administration (SCOPE §2, §6). `Agencies` follows the core (SCOPE §2.2). `Later` is what the scope puts later: land
transit (the next phase), export of UAE-made goods, temporary admission, machine-to-machine links, issuing delivery
orders, AI reading, UAE hosting and UAE PASS (SCOPE §3, §7, §8, §10). `Outside` is designed only as a note.

**When two sections touch the same thing**, the owning item wins (table in §2). A cross-check on 24 December aligned the
names across sections; where an older summary differs from an item's text, the item's text is the source.

**Values the research does not settle** are held as data with the basis `toConfirm`, naming the authority to ask. They
never block a party; a check on one only warns. They are listed live in the rules workspace's "To confirm" register
(RUL-056), and every request to an authority goes under Arkan Labs and is kept in the requests register (GOV-055).

**Conventions used throughout.** Money is AED in fils (a hundredth). Time is an instant shown in UAE time (Asia/Dubai);
deadlines are counted in hours as well as days (ARC-017). A sentence on a screen is a catalogue message; a value is
typed; a document has one name, the library's. Sila records each authority's act with that authority's reference; the
authority decides (SCOPE §4).

---

## 2. The ID scheme

**Items.** `PREFIX-nnn`, numbered in the order of their section, never reused. A retired item keeps its number.

| Prefix | Section | File | Items |
|---|---|---|---|
| `ARC` | System architecture and platform | [`01-ARCHITECTURE.md`](01-ARCHITECTURE.md) | 53 |
| `FIL` | The shipment file and the trade regimes | [`02-FILE-AND-REGIMES.md`](02-FILE-AND-REGIMES.md) | 43 |
| `RUL` | The UAE rules pack | [`03-RULES-PACK.md`](03-RULES-PACK.md) | 58 |
| `DEC` | Declarations, the broker desk and self-clearance | [`04-DECLARATIONS-AND-BROKERS.md`](04-DECLARATIONS-AND-BROKERS.md) | 31 |
| `CAR` | Carriage and the federal pre-loading filing | [`05-CARRIAGE-AND-MPCI.md`](05-CARRIAGE-AND-MPCI.md) | 42 |
| `GOV` | Customs and agency desks, banks, billing and platform services | [`06-GOVERNMENT-BANKS-AND-PLATFORM-SERVICES.md`](06-GOVERNMENT-BANKS-AND-PLATFORM-SERVICES.md) | 55 |
| `UXD` | Screens, navigation, controls and wording | [`07-SCREENS-AND-UX.md`](07-SCREENS-AND-UX.md) | 57 |

**References.** An item ID names that item. A prefix alone with words in brackets, such as "FIL (legs)", names the
section's mechanism in general. "SCOPE §n" names a part of the fixed scope.

**Build-plan IDs** (in [`08-BUILD-PLAN.md`](08-BUILD-PLAN.md)): `WP-nn` work packages (56), `M1`–`M10` milestones,
`EXT-nn` external dependencies, `R-nn` risks, `OQ-nn` open questions for the owner.

**Who owns which name.** Where an entity appears in several sections, this item defines it and the others read it.

| Entity or mechanism | Owner | Read by |
|---|---|---|
| The deployment profile (`HOME`: AE, Asia/Dubai, AED 2 decimals, English and Arabic, Arkan Labs) | ARC-001 | every section |
| The per-deployment wording layer; the UAE glossary | ARC-003; UXD-005 | every section |
| Administrations (`dxb`, `auh`, `shj`, `ajm`, `uaq`, `rak`, `fuj`; federal `icp`, `naic`) as data; as organisations | RUL-002; ARC-004 | FIL, DEC, CAR, GOV, UXD |
| Posts and free zones | RUL-047, RUL-048 | ARC-005, FIL-003, GOV-001 |
| Which files an administration reads; the database barrier | ARC-006; ARC-010 | GOV-003, UXD-044 |
| Consent and reach per administration (`customsBy`, `setShared`) | GOV-002 | ARC-006, FIL-038 |
| Time: `Duration`, `Period`, `dueFrom`; calendars; periods | ARC-017; RUL-050; RUL-051 | FIL-007, CAR-011, UXD-009 |
| The scheduler | ARC-018 | FIL-029, CAR-011, DEC-031 |
| An authority's answer recorded by the system (`recordAuthorityAnswer`) | ARC-016 | CAR-015, CAR-016, DEC-017 |
| The connector framework (partners, exchanges, transports, simulators) | ARC-019 to ARC-031 | CAR-014, DEC-011, DEC-017, CAR-041 |
| The shipment file, its flows, legs, obligations, securities and links | FIL-001, FIL-002, FIL-004, FIL-006, FIL-008, FIL-010 | DEC, CAR, GOV, UXD |
| The declaration, its profiles and types | DEC-001, DEC-002, DEC-003 | FIL-005, GOV, UXD-040 |
| Importer codes, clearing licences, representative cards | DEC-022, DEC-020, DEC-021 | RUL-043, GOV-044, UXD-020 |
| The bill register and the MPCI filing | CAR-003, CAR-009 | FIL, GOV-037, UXD-036 |
| The levy engine (duty, VAT, excise, remedies) | RUL-014 | DEC-005, GOV-005, UXD-028 |
| Checks on documents; checks on legs, declarations and links | RUL-044; FIL-024 | DEC-007, GOV-005 |
| Billing, the Sila account and the file fee | GOV-035, GOV-036 | FIL-014, CAR-023 |
| Screening, including the UAE Local Terrorist List | GOV-040, ARC-035 | GOV-042, RUL-039 |
| Retention | ARC-045 | GOV-045, FIL-032 |

---

## 3. The system in one page

### 3.1 Parties, workspaces and the systems around Sila

```mermaid
flowchart LR
  subgraph TRADE["Trade workspace"]
    IMP["Importer (mainland or free-zone company)"]
    FWD["Forwarder or NVOCC"]
    LINE["Shipping line and agent"]
    SUP["Supplier abroad (request link or account)"]
    BANK["Importer's bank"]
  end
  subgraph BROKER["Broker workspace"]
    BRK["Brokerage: clerks and licensed brokers, one desk across the emirates it works in"]
  end
  subgraph GOVT["Government, free in every phase"]
    CUS["Customs workspace: one organisation per administration (7), each reading only its own files"]
    FED["Federal workspace: ICP and NAIC, reading only what a federal instrument grants (none by default)"]
    AGY["Agency workspace: food control, MOCCAE, MoIAT, EDE and others (Agencies phase)"]
  end
  ADM["Sila admin: Arkan Labs staff"]
  SILA(("Sila, UAE deployment"))
  IMP --- SILA
  FWD --- SILA
  LINE --- SILA
  SUP --- SILA
  BANK --- SILA
  BRK --- SILA
  CUS --- SILA
  FED --- SILA
  AGY --- SILA
  ADM --- SILA
  SILA -- "CUSCAR out, CONTRL and CUSRES in" --> NAIC["NAIC MPCI (federal pre-loading filing)"]
  SILA -- "values copied by hand at launch, upload files for SILS and Al Saqr, machine links later" --> EMS["The customs systems of the seven emirates: Mirsal 2, ATLP/CustomsGX, SILS, Enjaz, Al Saqr, AlFajr, UAQ"]
  SILA -- "card and Apple Pay in AED" --> TAP["Tap"]
  FEEDS["Feeds: the 12-digit tariff, CBUAE rates, the EOCN list, Comtrade 784, regulation sources"] --> SILA
```

What each party does, in one line each:

| Party | Workspace | What it does in Sila |
|---|---|---|
| Importer | Trade | Opens a file (or confirms one opened for it), gathers documents by link, appoints a broker per administration or declares itself, records what follows filing, pays the fee if it opened the file |
| Customs broker | Broker | Opens files for clients and pays, prepares and approves declarations per emirate with a card valid there, files them in the emirate's system and records the number, statuses, corrections, cancellations, fees and refunds |
| Forwarder or NVOCC | Trade | Opens a file from a house bill and pays, files MPCI per bill of lading through Sila (AED 55), consolidates house bills, records delivery orders, terminal events and inland moves |
| Shipping line and agent | Trade | Issues bills (eBL built and off), records the delivery order and arrival filings (UCI, ACI, manifests) |
| Supplier abroad | Request link or trade | Answers the order and sends the commercial documents |
| Importer's bank | Trade | Letters of credit, collections, trust receipts, Murabaha, shipping guarantees, customs guarantees (the seller's bank is set aside) |
| Customs administration | Customs | Pre-arrival desk ranked by fixed-rule signals, file pack, look-up, questions, deposits it holds, monthly integrity brief, officers and centres |
| ICP, NAIC | Federal | Nothing by default; what a federal instrument grants, as aggregates or named files |
| Agencies | Agency | Plans and decisions recorded with their own references (Agencies phase); their documents are on the trader's checklist from Core |
| Sila's staff | Admin | Verification, screening, rules pack changes, connections, billing console, health, audit |

### 3.2 The main entities

```mermaid
erDiagram
  Administration ||--o{ Post : "owns"
  Administration ||--|| CustomsOrganisation : "is one"
  Administration ||--o{ FreeZone : "has"
  ShipmentFile ||--|{ Leg : "moves through"
  Leg }o--|| Post : "from and to places"
  Leg ||--o| Declaration : "covered by"
  Declaration }o--|| DeclarationProfile : "prepared to"
  DeclarationProfile }o--|| Administration : "describes the system of"
  ShipmentFile ||--o{ Obligation : "after filing"
  ShipmentFile ||--o{ Security : "deposits and guarantees"
  ShipmentFile ||--o{ FileLink : "entered_by, split_from"
  ShipmentFile ||--o{ CustomsSide : "consent and reach per administration"
  CustomsSide }o--|| CustomsOrganisation : "read by"
  ShipmentFile }o--|| Company : "opened and paid by"
  Company ||--o{ Credential : "licences, cards, importer codes per emirate"
  Company ||--o{ Appointment : "appoints a broker per administration"
  Bill }o--o{ Leg : "carries"
  Bill ||--o{ MpciFiling : "filed with NAIC"
  MpciFiling ||--o{ Exchange : "CUSCAR, CONTRL, CUSRES"
  RulesPack ||--o{ Requirement : "holds"
  RulesPack ||--o{ TariffLine : "holds"
  RulesPack ||--o{ Period : "holds"
  Company ||--|| SilaAccount : "pays from"
```

- **Shipment file** (FIL-001): one shipment, from opening to closure. It holds a **flow** (import, bonded transfer,
  re-export, free-zone move: FIL-002), any number of **legs** (FIL-004), one **declaration** per act in each
  administration (DEC-001), the **obligations** that follow filing (FIL-006), a **ledger of deposits and guarantees**
  (FIL-008) and **links** to other files (FIL-010). Whoever opens it pays one fee (AED 100: FIL-014, GOV-036).
- **Leg** (FIL-004): a stretch of the route between two places, each place owned by an administration (FIL-003). States:
  planned, authorised, declared, departed, arrived, acquitted (proof of arrival), diverted, cancelled.
- **Declaration** (DEC-001): one per leg that needs one, in that leg's administration, prepared to that emirate's
  **declaration profile** (DEC-002: Mirsal 2, ATLP/CustomsGX, SILS, Enjaz, UAQ, Al Saqr, AlFajr).
- **Obligation** (FIL-006): an after-filing step with a deadline in hours or days and the authority's reference when
  done: MOFA attestation, supporting documents, proof of exit or arrival, transit limits, refund claims, carriers' cut-offs.
- **Security** (FIL-008): a deposit, bank guarantee, draw on standing cover, documentary guarantee, undertaking, credit
  facility or waiver by notice, tracked from lodging to refund, release, forfeiture or use against duty.
- **Credential** (DEC-020 to DEC-022): a brokerage's clearing licence per administration, a representative card per person
  and per administration, an importer code per emirate (linked to the TRN where the administration says so).
- **Bill and MPCI filing** (CAR-003, CAR-009): the bill register (master, house, co-loader, direct) and one filing per bill
  with NAIC, its versions and NAIC's answers.
- **Rules pack** (RUL-001): everything country-specific as data, changed only by proposals approved by a second person
  (RUL-003).

### 3.3 How a file moves through each flow

Statuses are derived, never set (FIL-031). Each leg runs its own state machine (FIL-004); each declaration its own (DEC-001).

```mermaid
flowchart LR
  subgraph F1["Import for home use (FIL-020)"]
    direction LR
    a1["Preparing"] --> a2["Declared"] --> a3["Released"] --> a4["Deadlines open: MOFA, supporting documents"] --> a5["Closed"]
  end
  subgraph F2["Bonded transfer between emirates (FIL-021)"]
    direction LR
    b1["Preparing"] --> b2["In transit: transit declaration, deposit, seals, departure"] --> b3["At destination: arrival, proof of arrival"] --> b4["Declared at the destination"] --> b5["Released or entered the free zone"] --> b6["Deadlines open: refund claim, MOFA"] --> b7["Closed"]
  end
  subgraph F3["Re-export of foreign goods (FIL-022)"]
    direction LR
    c1["Preparing, linked to the entry file"] --> c2["Declared, deposit lodged"] --> c3["In transit to the exit office"] --> c4["Left the UAE"] --> c5["Proof of exit recorded"] --> c6["Deposit refunded"] --> c7["Closed"]
  end
  subgraph F4["Free-zone moves (FIL-023)"]
    direction LR
    d1["Preparing"] --> d2["Declared"] --> d3["In transit (between zones or emirates)"] --> d4["Released (to the mainland) or entered the free zone"] --> d5["Deposit to refund, deadlines open"] --> d6["Closed"]
  end
```

The same import as the parties see it, with the authority's acts recorded by reference:

```mermaid
sequenceDiagram
  participant O as Opener (importer, broker or forwarder)
  participant S as Supplier abroad
  participant F as Forwarder
  participant N as NAIC
  participant B as Broker (card holder)
  participant X as Emirate's customs system
  participant C as Customs desk (that administration)
  O->>O: Open the file, pay AED 100
  O->>S: Request documents by link
  S-->>O: Invoice, packing list, certificate of origin
  F->>N: MPCI filing, 24 h before loading (CUSCAR)
  N-->>F: CONTRL, then CUSRES (ACT, ACW, RFI, DNL)
  O->>C: Share the file with this administration before arrival (consent)
  B->>B: Prepare, approve and sign the declaration (profile of that emirate)
  B->>X: Copy the values, or upload the file (SILS, Al Saqr)
  X-->>B: Declaration number, statuses, release
  B->>O: Number and release recorded with the system's reference
  O->>O: MOFA attestation within 14 days, supporting documents (30 days in Dubai)
  O->>O: Close the file when nothing is open
```

The declaration and the MPCI filing:

```mermaid
stateDiagram-v2
  direction LR
  state "Declaration (DEC-001)" as D {
    not_ready --> draft : prepare
    draft --> approved : approve and sign (card valid in that administration)
    approved --> draft : a source changed / approval withdrawn
    approved --> filed : the system's number recorded
    filed --> filed : statuses, corrections (DEC-013, DEC-014)
    filed --> closed : the leg closes (release, or exit proved and deposit settled)
    filed --> cancelled : customs' cancellation recorded (DEC-015)
  }
  state "MPCI filing (CAR-016)" as M {
    draft2 : draft
    draft2 --> queued : submit (signed)
    queued --> sent
    sent --> received : CONTRL accepted
    sent --> refused : CONTRL rejected
    received --> assessed : CUSRES ACT, ACW, RFI, DNL, PSF, or EXP after 200 days
    assessed --> queued : update version
  }
```

### 3.4 Who sees what

```mermaid
flowchart TB
  FILE["File: landed at Khor Fakkan (Sharjah), cleared at Jebel Ali (Dubai)"]
  FILE -->|"authorities = shj, dxb (from the legs and declarations)"| COLS["Indexed columns: authorities, customs_orgs, posts (ARC-006)"]
  COLS -->|"consent given for Sharjah and Dubai: customs_orgs = shj, dxb"| SEEN["Sharjah and Dubai each read the file, each sees its own leg and declaration in full and of the other administration only what CROSS_REFS allows (ARC-007)"]
  COLS -->|"not on the route"| NOT["Ras Al Khaimah and the other administrations: nothing"]
  COLS -->|"no grant recorded"| FEDN["ICP and NAIC: nothing (GOV-019)"]
  SEEN --> RLS["Second barrier: Postgres row-level security with sila.gov_org (ARC-010)"]
```

The MPCI data set is seen only by its filer and the liable party; the importer's side sees a status line; customs and
agency desks see nothing of MPCI (CAR-042).

---

## 4. Glossary

One name in each language, as the sections use them. Arabic marked (tc) is the working term, to confirm with the
authority named in the item; the UAE glossary (UXD-005) settles every term, and a later change moves no code. Where two
sections wrote different Arabic for one term, the name below is the one to keep, and the variant is noted.

**Places and bodies**

| English | Arabic | Meaning in the blueprint | Item |
|---|---|---|---|
| Customs administration | الإدارة الجمركية | One emirate's customs body; seven, each one organisation in Sila | RUL-002, ARC-004 |
| Federal layer | الجهات الاتحادية | ICP and NAIC; they read only what a federal instrument grants | ARC-004, GOV-019 |
| ICP | الهيئة الاتحادية للهوية والجنسية والجمارك وأمن المنافذ | Federal Authority for Identity, Citizenship, Customs and Port Security | GOV-019 |
| NAIC | المركز الوطني للمعلومات المسبقة (tc) | National Advance Information Centre, which runs MPCI | CAR §C |
| Post | المنفذ الجمركي | A port, airport, land crossing, inland depot or zone gate, owned by one administration | RUL-047, ARC-005 |
| Customs centre | مركز جمركي | A post as the customs workspace names it (the administration's own unit name where it has one) | GOV-001 |
| Free zone | المنطقة الحرة | A zone with its authority, administration and posts; some are designated for VAT | RUL-048 |
| Agency | الجهة | A government body that approves goods (municipal food control, MOCCAE, MoIAT, EDE and others) | GOV-020 |

**Parties**

| English | Arabic | Meaning | Item |
|---|---|---|---|
| Importer | المستورد | The goods owner on an import, bonded transfer or zone move | FIL-012 |
| Exporter of record | المُصدِّر (tc) | The goods owner on a re-export (the same field) | FIL-012, FIL-022 |
| Supplier | المورّد | The seller abroad | FIL-012 |
| Customs broker | المخلّص الجمركي | A licensed brokerage and its people | DEC-020 |
| Clerk | موظف تخليص | A brokerage member who prepares declarations | DEC-026 |
| Licensed broker in {administration} | مخلّص مرخّص في … | A person with a representative card valid in that administration, who approves | DEC-021, DEC-026 |
| Forwarder | وكيل الشحن | A freight forwarder; files house bills with NAIC through a provider | CAR-001 |
| NVOCC | ناقل غير مشغّل للسفن | A non-vessel-operating carrier | CAR-001 |
| Shipping line | الخط الملاحي | The carrier issuing master or direct bills | CAR-001 |
| Haulier | الناقل البري (tc) | The truck company on an inland leg | CAR-038 |
| Opener | فُتح بواسطة ("Opened by") | Whoever opened the file: importer, broker or forwarder; pays its fee | FIL-013 |

**The file**

| English | Arabic | Meaning | Item |
|---|---|---|---|
| Shipment file | ملف الشحنة | One shipment from opening to closure | FIL-001 |
| Flow | نوع الحركة | Import, bonded transfer, re-export, free-zone move (land transit, export, temporary admission: room only). List filters show flow and end as the "regime" (النظام الجمركي) | FIL-002, UXD-013 |
| End | — | How the goods end: home use, zone entry, warehouse entry, exit | FIL-002 |
| Procedure | — | The procedure on a leg or declaration (home use, transit, zone in, zone out, re-export…); the system's own name comes from the declaration type | FIL-002, DEC-003 |
| Leg | مرحلة (tc) | A stretch of the route between two places | FIL-004 |
| Route | المسار | The legs in order; the route card on the file | FIL-004, UXD-026 |
| Customs seal | الختم الجمركي (tc) | A seal on a unit, by customs or a terminal | FIL-004 |
| Linked files | الملفات المرتبطة | A re-export to its entry file (or an entry made outside Sila); a split part to its parent | FIL-010 |
| Split the file | تقسيم الملف | One shipment divided into files | FIL-035 |
| Status | الحالة | Derived: preparing, in transit, at destination, declared, left the UAE, proof of exit recorded, released, deadlines open, closed, cancelled | FIL-031 |
| Close the file | إغلاق الملف | One action once nothing is open, or with the open items listed | FIL-032 |

**Declarations and brokers**

| English | Arabic | Meaning | Item |
|---|---|---|---|
| Declaration (bill of entry) | البيان الجمركي | One per act in each administration | DEC-001 |
| Declaration profile | نموذج البيان الجمركي | One emirate system's data: types, fields, number format, statuses, channels | DEC-002 |
| Declaration type | نوع البيان | The type chosen by the leg's procedure and the profile | DEC-003 |
| Transit declaration | بيان العبور (الترانزيت) | The declaration a bonded leg moves under | DEC-003 |
| Re-export declaration | بيان إعادة تصدير | The declaration of a re-export | DEC-003 |
| Declaration sheet | ورقة البيان | The screen of values with their sources, per profile | DEC-008 |
| Filing package | ملف التقديم | The sealed PDF the declarant files from | DEC-010 |
| Upload file | ملف الرفع | A file in SILS's or Al Saqr's own format | DEC-011 |
| Clearing licence | ترخيص التخليص الجمركي | A brokerage's licence per administration (UXD-042 writes رخصة التخليص, tc: settle in UXD-005) | DEC-020 |
| Representative card | بطاقة المندوب | A person's card per administration; its holder approves | DEC-021 |
| Importer code | الرمز الجمركي للمستورد | Per emirate; shown under the administration's own name where it has one (Dubai: كود العميل, tc) | DEC-022 |
| Appointment | التفويض | An importer's appointment of a broker, per administration | DEC-023 |
| Self-clearance | التخليص الذاتي (tc) | An importer declaring without a broker (GCC CCL Art. 110) | DEC-018 |
| Trade licence | الرخصة التجارية | A company's licence, with its issuing authority | RUL-043 |
| TRN | رقم التسجيل الضريبي (tc) | Tax Registration Number | RUL-018 |

**After filing**

| English | Arabic | Meaning | Item |
|---|---|---|---|
| After the declaration | بعد البيان | The step list of obligations on the file's overview | FIL-006 |
| Deposits and deadlines | التأمينات والمواعيد | The file's tab and the cross-file screen of obligations and securities | UXD-028, FIL-040 |
| Obligation | — (shown as a step with its due) | An after-filing step with a deadline and the authority's reference: pending, open, done, waived, lapsed | FIL-006 |
| Invoice attestation | تصديق الفاتورة (tc) | MOFA's attestation of an invoice of AED 10,000 or more, AED 150, within 14 days | FIL-026, RUL-040 |
| Supporting documents | المستندات المؤيدة (tc) | Documents sent to customs after filing (30 days in Dubai) | FIL-027 |
| Exit/entry certificate | شهادة دخول وخروج | The certificate endorsed at the destination or exit office (one section wrote شهادة خروج / دخول) | FIL-028 |
| Proof of exit | إثبات الخروج (tc) | The accepted evidence that re-exported goods left | FIL-028 |
| Security | الضمان | A deposit or guarantee for suspended duty | FIL-008 |
| Deposit | التأمين | Cash or cheque, usually 5% | FIL-008 |
| Bank guarantee | ضمان بنكي | A bank's guarantee for a file (the library document is خطاب الضمان) | FIL-008, GOV-032 |
| Standing cover | ضمان عام (tc) | A general guarantee drawn on by many files | FIL-009 |
| Refund claim | مطالبة استرداد (tc) | A claim for a deposit's refund (FIL-030) or for fees and duty (DEC-016) | FIL-030, DEC-016 |
| Refund of the deposit | استرداد التأمين | The refund recorded with customs' reference | FIL-030 |
| Forfeited | مُصادَر (tc) | A deposit kept by customs | FIL-008 |

**Carriage and MPCI**

| English | Arabic | Meaning | Item |
|---|---|---|---|
| Bill of lading; house bill; master bill | بوليصة الشحن؛ بوليصة الشحن الفرعية؛ بوليصة الشحن الرئيسية | Transport documents in the bill register | CAR-003, UXD-005 |
| Air waybill | بوليصة الشحن الجوي | Master and house air waybills | CAR-027 |
| Consolidation | التجميع | House bills grouped under a master | CAR-004 |
| Pre-loading filing (MPCI) | إيداع ما قبل التحميل (NAIC's own Arabic, tc) | One filing per bill with NAIC, 24 h or 6 h before loading | CAR-009 |
| Request for information; Do Not Load | طلب معلومات؛ عدم التحميل (tc) | NAIC's RFI and DNL answers | CAR-016 to CAR-018 |
| Delivery order | إذن التسليم | Recorded at launch with issuer, number and charges; issued later port by port | CAR-031, CAR-033 |
| Standing authority | تفويض دائم | A company's once-signed authority for its system to file through the API (owner's decision) | ARC-050, CAR-022 |

**Rules, money and the government side**

| English | Arabic | Meaning | Item |
|---|---|---|---|
| Rules pack | حزمة القواعد | The UAE's rules as data, changed by approved proposals | RUL-001, RUL-003 |
| Requirements | المتطلبات | What a document or approval a shipment needs, by administration, procedure and leg | RUL-026 |
| Measures | الإجراءات الاحترازية | Bans and conditions from law and circulars (e.g. the suspension of trade with Iran) | RUL-035, RUL-036 |
| Customs value | القيمة الجمركية | Value to the first point of entry | RUL-013 |
| Customs duty; VAT; excise | الرسوم الجمركية؛ ضريبة القيمة المضافة؛ الضريبة الانتقائية | The levies the engine estimates | RUL-014 to RUL-019 |
| Reverse charge | احتساب عكسي (tc) | Import VAT accounted for under the importer's TRN | RUL-018 |
| Pre-arrival | ما قبل الوصول | The customs desk of files before arrival | GOV-004 |
| Signals | المؤشرات | Fixed-rule reasons to look closely, each citing its law | GOV-005 |
| Integrity brief | تقرير النزاهة | The monthly brief per administration | GOV-015 |
| Look up and verify | البحث والتحقق | Look-up by any number | GOV-012 |
| Balance (the Sila account) | الرصيد | A paying company's prepaid account in AED | GOV-035 |
| File fees | رسوم الملفات | AED 100 per file, charged to the opener | GOV-036 |
| Connections; partners | الاتصالات؛ الجهات المرتبطة | Sila's admin screens of outside systems | ARC-030, ARC-020 |
| To confirm | للتأكيد | A value whose basis is `toConfirm`; it never blocks | RUL-056 |

---

## 5. Sections and item counts

| § | Section | Items | Core | Agencies | Later | Outside | Core, engineer-weeks |
|---|---|---|---|---|---|---|---|
| 01 | [Architecture and platform](01-ARCHITECTURE.md) | 53 | 51 | — | 2 (ARC-025, ARC-040) | — | 156 |
| 02 | [The shipment file and the trade regimes](02-FILE-AND-REGIMES.md) | 43 | 41 | — | 2 (FIL-041, FIL-042) | — | 168 |
| 03 | [The UAE rules pack](03-RULES-PACK.md) | 58 | 57 | — | 1 (RUL-046) | — | 233 |
| 04 | [Declarations, the broker desk and self-clearance](04-DECLARATIONS-AND-BROKERS.md) | 31 | 30 | — | 1 (DEC-017) | — | 103 |
| 05 | [Carriage and the federal pre-loading filing](05-CARRIAGE-AND-MPCI.md) | 42 | 40 | — | 2 (CAR-033, CAR-041) | — | 132 |
| 06 | [Customs and agency desks, banks, billing, platform services](06-GOVERNMENT-BANKS-AND-PLATFORM-SERVICES.md) | 55 | 48 | 6 | — | 1 (GOV-048) | 103 |
| 07 | [Screens, navigation, controls and wording](07-SCREENS-AND-UX.md) | 57 | 56 | 1 (UXD-049) | — | — | 184 |
| | **Total** | **339** | **323** | **7** | **8** | **1** | **1,079** |
| 08 | [The build plan](08-BUILD-PLAN.md) | 56 work packages | | | | | |

Engineer-weeks use the build plan's midpoints: S 1, M 3, L 8, XL 16. Agencies come to 27 engineer-weeks; Later to 64
(48 for the eight items, plus 8 each for the later steps of FIL-041 (building land transit) and ARC-049 (UAE hosting)).

Items whose work spans two phases are counted in the phase that holds most of it: ARC-041 (qualified signature later),
ARC-048 (step 4 later), ARC-049 (UAE hosting later), CAR-028 (PLACI recorded, not filed), CAR-029 (eBL built, kept off),
CAR-036 (connectors later), GOV-019 and UXD-048 (built, access none until granted), GOV-025 and UXD-050 (the trader's
record in Core, the agency desk in Agencies), GOV-046 (UAE PASS signing later).

---

## 6. Scope coverage

Each line of the fixed scope and the items that deliver it, with the work packages of the build plan that build them.

| Scope line | Items | Work packages |
|---|---|---|
| §1 Market: the UAE, all seven emirates from the start, plus the federal layer (ICP, NAIC) | ARC-004, ARC-005, RUL-002, RUL-047, GOV-001, GOV-019, UXD-013, UXD-048 | WP-04, WP-43, WP-46 |
| §1 One system for the whole UAE; which emirates first stays out of the product | ARC-001, ARC-002, ARC-006 | WP-01, WP-11 |
| §1 A separate UAE deployment; no comparison with any other country | ARC-001, ARC-002, ARC-003, ARC-051, UXD-001, UXD-003, UXD-017 | WP-01, WP-02, WP-47 |
| §1 Legal entity Arkan Labs; approvals and requests to UAE authorities under its name | ARC-001, ARC-041, CAR-007, GOV-038, GOV-055 | WP-01, WP-03, WP-20, WP-21, WP-28 |
| §2.1 Private-sector commercial core first (importers, brokers, forwarders and NVOCCs, lines and agents, suppliers abroad) | ARC-011, FIL-013, DEC-024, CAR-001, CAR-002, UXD-012, UXD-035 | WP-04, WP-22, WP-23, WP-24, WP-36, WP-43 |
| §2.2 Government agencies after the core | GOV-020, GOV-021, GOV-022, GOV-023, GOV-024, GOV-025, GOV-026, UXD-049, UXD-050 | WP-44, WP-49, WP-50 |
| §2.3 Customs and agencies use Sila free in every phase | GOV-035, GOV-036, GOV-001, GOV-020 | WP-04, WP-20, WP-49 |
| §3 Import for home use (In) | FIL-020, FIL-016, DEC-003, UXD-052 | WP-10, WP-37, WP-38, WP-48 |
| §3 Bonded transfer between emirates: several legs, a declaration in each administration (In) | FIL-021, FIL-004, FIL-016, DEC-001, DEC-006, CAR-038, CAR-039, CAR-040, UXD-026, UXD-053 | WP-09, WP-10, WP-33, WP-37, WP-39, WP-44, WP-48 |
| §3 Re-export of foreign goods with proof of exit and deposit refund (In) | FIL-022, FIL-017, FIL-010, FIL-011, FIL-028, FIL-030, RUL-025, GOV-008, UXD-030, UXD-054 | WP-14, WP-31, WP-32, WP-40, WP-44, WP-46, WP-48 |
| §3 Free-zone moves: zone to mainland, mainland to zone, zone to zone, zone to re-export (In) | FIL-023, FIL-018, RUL-048, RUL-025, UXD-031, UXD-055 | WP-04, WP-14, WP-40, WP-44, WP-48 |
| §3 Land transit to Oman and Saudi Arabia (next phase) | FIL-041 | WP-51 |
| §3 Export of UAE-made goods (later) | FIL-042 | WP-56 |
| §3 Temporary admission (later) | FIL-042 | WP-56 |
| §4 MOFA invoice attestation (AED 150 per invoice of AED 10,000 or more, within 14 days) | FIL-026, FIL-025, RUL-040, RUL-051 | WP-05, WP-17, WP-31 |
| §4 Supporting documents within the deadline (30 days in Dubai) | FIL-027, FIL-025, RUL-051 | WP-05, WP-31 |
| §4 Transit and exit-proof deadlines (Dubai 45 + 45, transit up to 90, RAK 30 days, Sharjah one month) | FIL-028, FIL-025, RUL-051, RUL-052 | WP-05, WP-31 |
| §4 Customs deposits and guarantees through to refund or release | FIL-008, FIL-009, FIL-030, RUL-021, GOV-014, GOV-032, UXD-028 | WP-13, WP-32, WP-42, WP-44, WP-46 |
| §4 Sila records each step with the authority's own reference; the authorities decide | FIL-006, ARC-016, DEC-013, GOV-018 | WP-08, WP-31, WP-34, WP-45 |
| §4 Deadlines in hours as well as days (MPCI 24 h / 6 h; Gulftainer UCI 2 h) | ARC-017, ARC-018, FIL-007, FIL-029, CAR-011, CAR-036, UXD-009, UXD-016 | WP-05, WP-25, WP-29, WP-31 |
| §5 Who opens a file: the importer, its broker, or a forwarder | FIL-013, CAR-002, DEC-029, UXD-024, UXD-035 | WP-23, WP-24, WP-37 |
| §5 Whoever opens the file pays for it | FIL-014, GOV-036 | WP-20, WP-24 |
| §5 Self-clearance allowed (GCC CCL Art. 110); brokers the main channel | DEC-018, DEC-019, UXD-032 | WP-36 |
| §5 Importer codes and broker licences or cards per emirate, and per person where issued per person | DEC-020, DEC-021, DEC-022, DEC-031, RUL-043, UXD-020, UXD-042 | WP-17, WP-30, WP-36 |
| §5 Customs: one organisation per administration, each sees only its own files; the federal layer sees what federal law gives | ARC-004, ARC-006, ARC-007, ARC-008, ARC-010, GOV-001, GOV-002, GOV-003, GOV-019, UXD-044, UXD-048 | WP-04, WP-11, WP-45, WP-46 |
| §5 Banks: the importer's bank as issuing or collecting bank, LCs (UCP 600, eUCP), collections, trust receipts, Murabaha, shipping guarantees; the seller's bank set aside | GOV-027, GOV-028, GOV-029, GOV-030, GOV-031, GOV-032, GOV-033, UXD-033 | WP-42 |
| §6 Shipment file, request links, reading and checks, versions, release and routing; extended to legs, regimes and several declarations | FIL-001, FIL-004, FIL-005, FIL-037, FIL-038, RUL-044, RUL-045, UXD-025, UXD-029, UXD-038 | WP-09, WP-10, WP-11, WP-17, WP-18, WP-43, WP-44 |
| §6 UAE rules pack: 12-digit tariff, 5% duty, 5% import VAT (TRN, reverse charge), excise, GCC/GAFTA/CEPAs, agency requirements, MOFA, posts and free zones by emirate, AED, holidays and weekend | RUL-001, RUL-006, RUL-014, RUL-015, RUL-018, RUL-019, RUL-022, RUL-023, RUL-024, RUL-026, RUL-028, RUL-029, RUL-030, RUL-040, RUL-047, RUL-048, RUL-012, RUL-050 | WP-03, WP-04, WP-05, WP-12, WP-13, WP-14, WP-15, WP-16, WP-17 |
| §6 Rules to reverse: no ban on Israel; free-zone goods to the mainland are a domestic regime | RUL-037, RUL-025, RUL-022 | WP-14 |
| §6 Declaration sheet and filing package: one profile per emirate's system | DEC-002, DEC-003, DEC-004, DEC-008, DEC-010, UXD-040, UXD-041 | WP-10, WP-33 |
| §6 Broker desk across all the emirates a broker works in | DEC-024, DEC-025, DEC-026, UXD-039 | WP-36 |
| §6 Customs pre-arrival desk, free, per administration | GOV-004, GOV-005, GOV-010, GOV-011, GOV-012, GOV-013, UXD-044, UXD-045, UXD-046, UXD-047 | WP-45, WP-46 |
| §6 Agency desks after the commercial core, free | GOV-020, GOV-023, UXD-049 | WP-49, WP-50 |
| §6 Deposits, guarantees and proof of exit: a ledger per file with deadlines per emirate | FIL-008, FIL-040, RUL-021, RUL-051, UXD-028 | WP-05, WP-13, WP-32, WP-44 |
| §6 Federal pre-loading filing (NAIC MPCI): Sila an accredited provider under Arkan Labs, filing from the shipment file (CUSCAR; CONTRL and CUSRES) | CAR-007, CAR-008, CAR-009, CAR-010, CAR-011, CAR-012, CAR-013, CAR-014, CAR-015, CAR-016, CAR-017, CAR-018, CAR-019, CAR-020, CAR-021, CAR-022, CAR-024, CAR-025, CAR-026, ARC-026, UXD-036 | WP-08, WP-25, WP-26, WP-27, WP-28 |
| §6 Delivery orders: low priority; recorded at launch, issued later port by port; Sharjah through SILS once connected | CAR-030, CAR-031, CAR-032, CAR-033, UXD-037 | WP-29, WP-53 |
| §6 eBL built ready (DCSA PINT), off | CAR-029, ARC-031, UXD-037 | WP-08, WP-22, WP-29 |
| §6 Analytics and the integrity brief per administration | GOV-015, GOV-051, UXD-047 | WP-45, WP-46, WP-47 |
| §6 Records, signatures, verification, sanctions and due diligence; the EOCN list added | ARC-035, ARC-041, ARC-043, ARC-045, RUL-039, GOV-012, GOV-040, GOV-041, GOV-042, GOV-043, GOV-044, GOV-045, GOV-046, GOV-047 | WP-08, WP-15, WP-21, WP-45 |
| §6 Payments in AED | GOV-034, GOV-035, GOV-039, RUL-012, UXD-034 | WP-13, WP-20 |
| §7.1 At launch: values copied from Sila's sheet into the emirate's system, the number recorded back | DEC-008, DEC-010, DEC-012, UXD-040 | WP-33, WP-34 |
| §7.2 Upload files for SILS and Al Saqr from the start; Arkan Labs asks both authorities for their specifications | DEC-011, ARC-027, GOV-055 | WP-03, WP-35 |
| §7.3 Later: machine-to-machine links on one connector framework generalised from the DCSA exchange and outbox | DEC-017, CAR-041, CAR-033, ARC-019, ARC-020, ARC-021, ARC-022, ARC-023, ARC-024, ARC-025, ARC-029, ARC-030, ARC-031 | WP-08, WP-52, WP-53 |
| §7.4 The federal MPCI filing goes machine to machine once Sila is accredited | CAR-007, CAR-013, CAR-014, CAR-015, CAR-016, ARC-024, ARC-028 | WP-08, WP-25, WP-28 |
| §8 Document reading: OCR plus fixed rules now; AI later; the sender confirms every value | RUL-045, RUL-046, RUL-044 | WP-17, WP-18, WP-55 |
| §8 Checks are fixed rules citing their law; people decide | RUL-044, FIL-024, GOV-005, CAR-010 | WP-17, WP-25, WP-38, WP-46 |
| §8 UAE hosting and UAE PASS (sign-in, signing, eSeal) later | ARC-049, ARC-040, ARC-048 | WP-01, WP-06, WP-54 |
| §8 Languages: English and Arabic in the platform; the deck in English first | UXD-003, UXD-005, UXD-011, UXD-017, ARC-003 | WP-02, WP-43, WP-47 |
| §9 One fee per file paid by whoever opens it, whatever the flow; several legs are one file | FIL-014, FIL-001, GOV-036 | WP-09, WP-20, WP-24 |
| §9 Re-export is its own file, linked to the file that brought the goods in | FIL-010, FIL-017, FIL-022, UXD-030 | WP-40, WP-44 |
| §9 Deposit tracking, deadlines and proof of exit included in the file fee | GOV-036, FIL-008, FIL-006 | WP-20, WP-31, WP-32 |
| §9 MPCI US$15 (AED 55) per bill of lading to the filing forwarder; bundled with the DO where Sila issues it | CAR-023, GOV-037 | WP-26 |
| §9 Customs and government agencies free | GOV-035, GOV-036 | WP-20 |
| §9 Price per file AED 100 | GOV-036, FIL-014, UXD-024 | WP-20, WP-24, WP-37 |
| §9 Business-plan adoption curve (not a platform function; measured by analytics) | GOV-051 | WP-47 |
| §10 Out: the seller's bank | GOV-033 | WP-42 |
| §10 Out: export of UAE-made goods; temporary admission | FIL-042 | WP-56 |
| §10 Out: land transit (next phase) | FIL-041 | WP-51 |
| §10 Out: agency desks (after the commercial core) | GOV-020, GOV-021, GOV-022, GOV-023, GOV-024, GOV-026, UXD-049 | WP-49, WP-50 |
| §10 Out: DO issuing (later, port by port) | CAR-033 | WP-53 |
| §10 Out: AI document reading, UAE hosting and UAE PASS (later) | RUL-046, ARC-049, ARC-040 | WP-01, WP-54, WP-55 |
| §10 Out: any comparison with another country in the UAE materials | ARC-003, UXD-017 | WP-02, WP-47 |

Scope lines that are not platform functions (the deck in English first; the business plan's adoption curve) have no
item of their own; GOV-051's analytics report the files and MPCI filings the plan is measured by.

---

## 7. Outside the scope, noted across the sections

Each section lists its own at its end. Together:

- The seller's bank (advising, confirming, negotiating) and its connectors (SWIFT MT7xx, Komgo, haifin).
- Export of UAE-made goods and temporary admission (room only: FIL-042); land transit beyond its room and map (FIL-041,
  next phase), including FASAH, Bayan, ICP truck tracking and Shahin e-seals.
- A public verification page (GOV-048): removed from today's platform by the owner; kept as a design note and an open
  question only.
- Sila filing PLACI (air pre-loading) as a provider; filing a house bill that is on no shipment file (the switch exists,
  off, pending the owner's answer).
- Separate databases or deployments per administration; replacing or hosting any emirate's customs system, a national
  single window or a port community system.
- E-commerce parcels; free-zone companies' full inventory books; issuing re-export certificates of origin (chambers issue
  them); paying duty and fees through Sila (Sila records payments only); a broker's billing of its clients.
- Peppol e-invoicing transmission; a cross-emirate observatory on authorities' own data; a terminal operator's or a
  chamber's view; a third language.
- AI document reading beyond the hook (later); UAE hosting and UAE PASS (later).

---

The scope this blueprint works to: [`../SCOPE.md`](../SCOPE.md). The plan that builds it: [`08-BUILD-PLAN.md`](08-BUILD-PLAN.md).
