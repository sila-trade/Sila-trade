# 07 · Screens, navigation, controls and wording (UXD)

Part of the blueprint of Sila for the United Arab Emirates. It works to [`docs/uae/SCOPE.md`](../SCOPE.md) and never past it.
Written 24 December 2026 from the research in [`docs/uae/research/`](../research/) and the code as it stands.

## Overview

This section is the complete screen map of the UAE system: every workspace and party, its navigation, every screen with
its sections, every control with its English label and its Arabic term from UAE practice, every state, and the click
paths of each trade flow in scope, end to end. It also defines how the words reach the screens in a second deployment:
a typed home value, typed places, a per-deployment catalogue overlay, a library overlay for document names and issuers,
and a UAE Arabic glossary, all held to the catalogue's contract tests.

Screens whose mechanism another section owns are drawn here in full, citing that section by prefix. This section designs
no mechanism of theirs; it states what it assumes from each (below) and adds only the commands a screen itself owns
(preferences, filters kept on the device, reading notices).

What does not change, by the design rules in `CLAUDE.md`: one light ice theme; Inter and IBM Plex Sans Arabic; sentence-case
semibold headings; no decorative labels; a screen leads with where things stand and the one thing to do now; finished work
collapses to one line (who, when, the reference); a job with an order is a step list; badges only for real status; plain
line icons; names from practice, never coined.

### Items

| ID | Title | Verdict | Size | Phase |
|---|---|---|---|---|
| UXD-001 | The deployment profile on every screen | Generalise | M | Core |
| UXD-002 | New typed value kinds for places, regimes, terms and deadlines | Generalise | M | Core |
| UXD-003 | The per-deployment catalogue overlay | New | M | Core |
| UXD-004 | The library overlay: UAE document names and issuers | New | M | Core |
| UXD-005 | The UAE Arabic glossary and the bill-of-lading migration | New | L | Core |
| UXD-006 | Bodies' initials for the UAE deployment | Configure | S | Core |
| UXD-007 | Word modules (labels) for the UAE deployment | Configure | M | Core |
| UXD-008 | The design rules, held by checks | Generalise | S | Core |
| UXD-009 | Deadlines on screen: hours and days, time zones, countdowns | Generalise | M | Core |
| UXD-010 | Money, numbers and references | Configure | S | Core |
| UXD-011 | Right-to-left, phones and accessibility | Generalise | M | Core |
| UXD-012 | The navigation map of every workspace | Generalise | M | Core |
| UXD-013 | Emirate, administration, post and zone selectors and filters | New | M | Core |
| UXD-014 | Notifications: the bell, on-screen notices, routing by administration | Generalise | M | Core |
| UXD-015 | E-mails | Generalise | M | Core |
| UXD-016 | Reminders on the clock | Generalise | S | Core |
| UXD-017 | The public site of the UAE deployment | Configure | M | Core |
| UXD-018 | Legal pages of the UAE deployment | New | M | Core |
| UXD-019 | Sign-in, account and the signing drawer | Configure | S | Core |
| UXD-020 | Registration and company papers, with codes and cards per emirate | Generalise | M | Core |
| UXD-021 | Product shots from the UAE scenario | Configure | S | Core |
| UXD-022 | Trade home: "Needs you" with deadlines across files | Generalise | S | Core |
| UXD-023 | Shipments list with regime, emirate and deadline filters | Generalise | S | Core |
| UXD-024 | The new-file form: who opens, the regime, the legs | Generalise | L | Core |
| UXD-025 | The file view: header, stage, journey, tabs | Generalise | L | Core |
| UXD-026 | Legs on the file | New | L | Core |
| UXD-027 | Several declarations on one file (the Customs tab) | New | M | Core |
| UXD-028 | Deposits and deadlines: the file's tab and the cross-file screen | New | L | Core |
| UXD-029 | The Documents tab for the UAE | Generalise | M | Core |
| UXD-030 | The re-export file, linked to the file that brought the goods in | New | M | Core |
| UXD-031 | Free-zone moves on screen | New | M | Core |
| UXD-032 | Self-clearance by the importer | New | M | Core |
| UXD-033 | Bank screens for the UAE | Configure | S | Core |
| UXD-034 | Partners, messages, sent and received, settings and billing | Configure | M | Core |
| UXD-035 | The forwarder's and NVOCC's workspace | Generalise | M | Core |
| UXD-036 | Pre-loading filing (MPCI) screens | New | L | Core |
| UXD-037 | Lines and agents: bills, arrival, the delivery order recorded | Configure | M | Core |
| UXD-038 | Request-link screens | Configure | S | Core |
| UXD-039 | The broker desk across emirates | Generalise | M | Core |
| UXD-040 | The declaration sheet per emirate's system | Generalise | L | Core |
| UXD-041 | The filing package per profile | Generalise | M | Core |
| UXD-042 | Broker team, representative cards and office papers per emirate | Generalise | M | Core |
| UXD-043 | The broker's client page | Generalise | S | Core |
| UXD-044 | The customs workspace per administration | Generalise | M | Core |
| UXD-045 | The pre-arrival desk per administration | Generalise | M | Core |
| UXD-046 | The file pack an administration sees | Generalise | M | Core |
| UXD-047 | Look-up, questions, library, integrity brief, officers, post settings | Generalise | M | Core |
| UXD-048 | The federal layer's view | New | M | Core |
| UXD-049 | Agency desks for UAE bodies | Generalise | L | Agencies |
| UXD-050 | Food transfer between emirates | New | M | Core / Agencies |
| UXD-051 | Sila admin for the UAE | Generalise | M | Core |
| UXD-052 | Click paths: import for home use | New | M | Core |
| UXD-053 | Click paths: bonded transfer between emirates | New | M | Core |
| UXD-054 | Click paths: re-export | New | M | Core |
| UXD-055 | Click paths: free-zone moves | New | M | Core |
| UXD-056 | The UAE scenario, walks, crawl and live suites for the screens | New | L | Core |
| UXD-057 | History, the file record and audit lines | Generalise | S | Core |

### What this section assumes from the others

Names of commands below that belong to another section are the names this section expects; that section's own names win.

| Prefix | What this section assumes |
|---|---|
| ARC | One UAE deployment, chosen at build (`SILA_PROFILE=ae`, started with `PROFILE=ae`: ARC-002), carrying a deployment profile (country, currency, time zone, languages, administrations, posts, zones). Data, projections, the bus and notices are scoped by administration, so a customs seat receives only what its administration may see. A connector framework with a status per connector. |
| FIL | The shipment file carries `flow` and `end` (shown as the regime: FIL-002), `legs[]`, `declarations[]` (DEC-001: each with its administration, post, type and state), `obligations[]` (FIL-006: each with kind, due, period unit, calendar, state, reference), `securities[]` (the deposit and guarantee ledger, FIL-008), `links` (re-export to inbound, FIL-010), and `opener` (who pays, FIL-013). The file's status is derived (FIL-031). Commands: `createShipment` (generalised), `addLeg`, `changeLeg`, `recordLegDeparted`, `recordLegArrived`, `recordLegAcquitted`, `recordSeals`, `recordSecurityLodged`, `recordRefundClaimed`, `recordRefunded`, `recordSecurityForfeited`, `recordSecurityReleased`, `recordObligation` (attestation, exit proof and every other after-filing step), `recordExtension`, `recordPenalty`, `linkEntry`. Rules: `canOpenFile`, `canRecordObligation`, `canRecordLegMove`, `canRecordSecurity`, `canLinkEntry`. |
| RUL | The administrations, posts (with kind and administration), free zones, calendars per administration (weekend, holidays), document types and their requirements per regime and administration, deadlines as data with their unit (hours, days, working days), taxes (5% duty, 5% VAT, excise) and fees, bodies with their names in English and Arabic and their initials, the MOFA attestation threshold. |
| DEC | One declaration profile per emirate's system (field list, order, the system's own labels, number format, upload file where the system takes one), importer codes and broker cards per administration and per person, who may approve per administration, self-clearance, the filing package. Commands `prepareDeclaration`, `approveDeclaration`, `recordFiled` take a declaration id; `setCustomsCode` (per administration) and `addCard` (DEC-021, DEC-022); rules `selfDeclares`, `holdsCard`. |
| CAR | MPCI filing from the shipment file (sheet, statuses, cascade, the per-bill charge), delivery orders recorded at launch, bills of lading and the eBL (built, off). Commands `prepareMpci`, `submitMpci`, `recordFiledElsewhere`; NAIC's answers by ARC-016's system command `recordAuthorityAnswer` (subject kinds `mpci.control`, `mpci.response`); the delivery order recorded by `submitDocument` (`DO`) and `recordDoPaid` (CAR-031). Rules `canPrepareMpci`, `canFileMpci`. |
| GOV | What each customs administration and the federal layer sees, consent per administration (`setShared` generalised), agency desks (Agencies phase), the UAE bank list, billing (one fee per file paid by whoever opens it; the per-bill MPCI charge), payments in AED, verification of UAE papers, EOCN screening, analytics and the integrity brief per administration. |

### Conventions in this section

- **Labels.** Each control is given as English label / Arabic. The Arabic is the formal plural for an instruction ("أرسلوا"),
  a noun for a navigation label, as `docs/build/ARABIC-TERMS.md` "Style" requires. Every label is a word-module entry or a
  catalogue message (UXD-003, UXD-007), never text in a screen.
- **Status of a term.** An Arabic term marked **(c)** is confirmed from an official UAE source cited in UXD-005; one marked
  **(tc)** is to confirm, written as the working term, listed in "To confirm with authorities" and held as a glossary entry
  whose status is `toConfirm` (UXD-005) so the release report lists it.
- **States.** Every control is listed with its states: empty, pending, done, error, disabled (with the reason the screen
  shows, a catalogue message). A disabled control always says why; a control the seat may never use is not shown.
- **Who may act.** Every action a screen offers is offered only where its rule in `web/src/lib/sila/policy.ts` returns
  true; the server checks the same rule (registry `ws`, then the rules core). A new action is never added without its rule.

---

## A. Words and the deployment

### UXD-001 · The deployment profile on every screen

**Purpose.** Every screen reads the country, currency, time zone, languages and places from the deployment profile, so the
UAE build names nothing of another country and no screen holds a country word.

**Who.** Every party, every workspace, the public site, e-mails and PDFs.

**Today in the code.** `HOME` in `web/src/lib/sila/home.ts:8` holds one country (`KW`), `Asia/Kuwait`, locales `en-GB` and
`ar-KW-u-nu-latn`, weekend `[5, 6]`, currency `KWD` with 3 decimals; `HOLIDAYS` (`home.ts:26`) ends in February 2027;
`CONTACT` (`home.ts:46`) is `sila.team.kw@gmail.com`; `isHome` (`home.ts:49`) has 20 call sites (who registers, is verified,
sees the library: `components/shell.tsx:72`). The profile is a build-time constant baked into the browser bundle. Verdict:
**generalise** (the shape is right; the values become the profile's, and the words that name the country become typed).

**Mechanism.**
- The profile (ARC) for the UAE gives: `country: "AE"`; `name: { en: "United Arab Emirates", ar: "الإمارات العربية المتحدة" }`;
  `city` (a company's city when none is given): Abu Dhabi / أبوظبي; `timeZone: "Asia/Dubai"`; `locale: { en: "en-GB", ar:
  "ar-AE-u-nu-latn" }` (day-month-year, Latin digits, as the product writes dates today); `currency: { code: "AED", ar: "د.إ",
  decimals: 2 }`; `languages: ["en", "ar"]`; `entity: "Arkan Labs"` (SCOPE §1); `contact` (owner to give, see open questions);
  `administrations`, `posts`, `zones` and calendars from RUL's pack (RUL-002, RUL-047, RUL-048, RUL-050), which the profile names.
- The screens read the profile only through `home.ts` (ARC-001: `HOME = DEPLOYMENT.home`, `CONTACT`, `isHome`), never the
  profile's fields spread across modules. `isHome`
  stays and reads `country === "AE"`: a free-zone company is in the UAE.
- No word module or catalogue entry names a country in words: the country is the typed value `{home}` (UXD-002).
- The weekend is not one value for the UAE: working days count per administration's calendar (RUL), so `HOME.weekend`
  becomes the federal default and each administration may carry its own (`docs/uae/research/code-screens.md` risk 11:
  Sharjah's government week differs from the federal one).

**Screens and controls.** None of its own. It changes what every screen prints: dates in `en-GB` and `ar-AE` with Latin
digits, amounts in AED (UXD-010), deadlines in Gulf time (UXD-009), the footer's entity on legal pages (UXD-018).

**Edge cases.** A seat abroad (a supplier in Shanghai) reads clock times in its own zone and day deadlines in the
administration's calendar (UXD-009). A KW-only feature switched off in the AE build leaves no empty card: its card is not
built (page model `shown: false`).

**Legal or authority basis.** SCOPE §1 (one system for the whole UAE, a separate UAE deployment, Arkan Labs), §8 (English
and Arabic). Time zone and currency are not in dispute. Whether screens use the dirham sign the Central Bank introduced in
2025 rather than "د.إ": to confirm with CBUAE; the sign is data in the profile.

**Size.** M (accessor, call sites, the country-word sweep with `check-wording.mjs`, both deployments' tests).

**Dependencies.** ARC (profile, build selection), RUL (calendars, places). Phase: Core.

**Acceptance.** For every word module and catalogue entry rendered in the AE build, no country name appears that is not a
typed `{home}` or a stored official text (a law's, the tariff's); `check-wording.mjs` gains a per-deployment list of
country names in both languages and fails on any. `crawl.cjs` in each build opens every route and finds no other deployment's
country name on any page outside typed values and stored official texts. Both builds pass the catalogue contract tests.

### UXD-002 · New typed value kinds for places, regimes, terms and deadlines

**Purpose.** A sentence that names an emirate, an administration, a post, a free zone, a customs system, a regime, a trade
term or a deadline takes it as a typed value, so each reads one way everywhere and in the right Arabic agreement.

**Who.** All screens, notices, e-mails, PDFs.

**Today in the code.** `MsgKind` in `web/src/lib/sila/msg-catalogue.ts:16` has `doc`, `docType`, `row`, `money`, `org`,
`person`, `date`, `n`, `code`, `key`, `text`, `msg`, `list`; `RefOf` in `msg.ts:18` renders each kind in one function. Places
are named by mode through `mode-words.ts`; posts are `POSTS` in `catalog.ts:318` with a `customs` name ("Customs at Shuwaikh
Port"). Verdict: **generalise** (add kinds; the renderer pattern stays).

**Mechanism.** New kinds in `msg-catalogue.ts` and `msg.ts`, each rendered by one function:

| Kind | Value as code gives it | English renders | Arabic renders | Agreement |
|---|---|---|---|---|
| `home` | `{ home: true }` | the profile's name, with "the" where English needs it ("the United Arab Emirates") | "دولة الإمارات العربية المتحدة" or "الإمارات" by `short` (tc: which form screens use) | feminine (`f`) |
| `emirate` | `{ emirate: id }` | Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah | أبوظبي، دبي، الشارقة، عجمان، أم القيوين، رأس الخيمة، الفجيرة | feminine |
| `admin` | `{ admin: id, short?: true }` | the administration's official name as RUL holds it (Dubai Customs; Sharjah Ports, Customs and Free Zones Authority) or `short` (Sharjah Customs) | the same in Arabic as the body publishes it | by the body's noun (جمارك، هيئة، دائرة: feminine); the entry carries it |
| `post` | `{ post: id }` | the post's name by its mode ("Khor Fakkan Port", "Hatta border"); also FIL-003's places that are not posts (a customs warehouse, `mainland:<admin>` "Mainland (local market)") by their own names | its Arabic name as RUL or FIL holds it | by the noun (ميناء m, مطار m, منفذ m) |
| `zone` | `{ zone: id }` | the free zone's name (Jebel Ali Free Zone) | its Arabic name | by the noun (المنطقة f) |
| `system` | `{ system: profileId }` | the customs system's name (Mirsal 2, SILS, Al Saqr) | its Arabic name as the authority writes it (tc per system) | masculine (نظام) |
| `regime` | `{ regime: Flow \| Procedure }` (FIL-002 ids) | Import for home use; Bonded transfer; Re-export; Free zone to mainland… | UXD-005's terms | per term |
| `term` | `{ term: glossaryId }` | the glossary's English | the glossary's Arabic | the glossary's `gender` |
| `due` | `{ due: iso, unit: Unit, calendar?: calendarId }` (ARC-017 `Unit`; RUL-050 calendar) | "in 5 hours", "by 12 January", "by 12 January (5 working days)" | "خلال 5 ساعات"، "بحلول 12 يناير" | — |
| `duration` | `{ duration: { n, unit } }` (ARC-017 `Duration`) | "24 hours", "14 days", "5 working days" (a length standing alone: "24 hours before loading") | "24 ساعة"، "14 يوماً"، "5 أيام عمل" with Arabic plural forms | — |

- Each place kind chooses `f` in a `select` where Arabic agreement turns on it, as `doc` does today.
- `due` renders through UXD-009's one function: under 48 hours in hours and minutes, else the day; in the viewer's zone for an
  instant, in the administration's calendar for a day.
- `check-values.mjs` gains the new kinds: a place, a system or a regime written as `text` fails, naming the kind to use.

**Screens and controls.** None of its own.

**Edge cases.** A place RUL does not hold yet (a new inland depot) is refused at entry by the place picker (UXD-013), never
typed as free text. A free-zone post (a gate) is a `post` whose `zone` is set; it renders as the post.

**Legal or authority basis.** `docs/build/WORDING-ARCHITECTURE.md` decision 3 (typed references). The places' names are RUL's.

**Size.** M (kinds, renderers, contract-test kinds, `check-values` rules, formatter tests for `due` at 0, 1, 2, 3, 10, 11, 23
hours and days in Arabic).

**Dependencies.** RUL (places, bodies, regimes), UXD-005 (terms), UXD-009 (`due`). Phase: Core.

**Acceptance.** Every catalogue entry declares the kind of each placeholder; every new kind renders in both languages for
every value RUL holds (a test walks every emirate, administration, post, zone, system and regime through a message of each
gender); `check-values.mjs` holds the number of places passed as `text` at zero.

### UXD-003 · The per-deployment catalogue overlay

**Purpose.** Where UAE practice words a sentence differently, the UAE build reads its own words for that entry, without
touching the other deployment's, and every overlay entry is held to the same contract tests.

**Who.** Everyone reading the AE build.

**Today in the code.** One catalogue, `web/src/lib/sila/msg-catalogue.ts` (`MESSAGES` at line 19; 3,353 entries, 46 naming the
country: `code-screens.md`), each entry one English and one Arabic. Contract tests in `server/test/msg-catalogue.test.ts`.
No variant per deployment. Verdict: **new**.

**Mechanism.**
- `web/src/lib/sila/profiles/ae/msg-catalogue.ts` (ARC-003's override catalogue) exports `MESSAGES_AE: Partial<Record<MsgId, { en?: string; ar?: string; note: string }>>`.
- At build (ARC's selection), `MESSAGES` is the base merged with the deployment's overlay, entry by entry.
- Rules, each a contract test run once per deployment on the merged catalogue:
  1. an overlay entry names an id the base has (an overlay adds no sentence: a new sentence goes into the base, worded
     without any country, its places typed);
  2. its placeholders and their kinds equal the base entry's;
  3. it differs from the base in at least one language (no dead overrides);
  4. it carries a `note` naming the practice it follows (the glossary id or the authority's text);
  5. it passes every base check: parses in both languages, every Arabic plural form, no doubled spaces, no document named in
     words where the entry takes it as a value, the Arabic agreement checks, and the deployment's banned terms (UXD-005).
- An overlay entry is the last resort. A difference that is a name (a document, a body, a place, a term) is a typed value
  (UXD-002, UXD-004, UXD-005), so the overlay stays small; a ratchet in `docs/build/wording-baseline.ae.json` (ARC-003) holds the AE
  overlay's size so it may only fall once the migration of UXD-005 lands.
- The word modules (`*-ui.ts`, `*-words.ts`) get the same overlay by key (UXD-007).
- The public site's words (`site-words.ts`, about 405 strings, exempt from the wording checks today) get their own per-deployment
  file (UXD-017), still outside the catalogue.

**Screens and controls.** None. A Sila admin page lists the AE overlay and the glossary's `toConfirm` terms (UXD-051).

**Edge cases.** A base entry changed later: test 2 fails if its placeholders moved and the overlay did not, naming both. A
base entry deleted: test 1 fails on the orphan overlay entry.

**Legal or authority basis.** `WORDING-ARCHITECTURE.md` decisions 1 and 6; `code-screens.md` "Needed".

**Size.** M (merge, five tests run per deployment, ratchet, the build switch).

**Dependencies.** ARC (build selection), UXD-002, UXD-005. Phase: Core.

**Acceptance.** For each deployment, the merged catalogue passes every contract test; every overlay entry satisfies rules
1–4; the walks of each deployment compare notices by message id and values, never by sentence, so an overlay changes no
walk's expectation other than its words.

### UXD-004 · The library overlay: UAE document names and issuers

**Purpose.** Every document has one name, the library's; the UAE build names each document as UAE practice does, and a
document's issuer is a typed body, never part of its name.

**Who.** Every party; every place a document is named (checklists, notices, PDFs, the declaration sheet).

**Today in the code.** `LIBRARY` in `web/src/lib/sila/library.ts:39`: per `DocType` a `name`, `short`, `desc`, a `kuwait`
field (where it shows up), and some names carry national issuers ("Gate pass (KPA)", "Food release (PAFN)":
`code-screens.md`). `DOC`, `docOn`, `docNamed` name documents everywhere (`WORDING-ARCHITECTURE.md` rule 4; test D493 in
`ui-words.test.ts`). Company papers `PAPER_TYPES` in `catalog.ts:164` are national (KCCI, KPALIC). Verdict: **new** overlay on
a reused mechanism.

**Mechanism.**
- `web/src/lib/sila/profiles/ae/library.ts` (ARC-003's library overlay) gives, per document type the AE build uses: `name`, `short`, `desc`, `here` (where it
  shows up in a UAE file; the field `kuwait` is renamed `here` in both deployments), `issuer?: BodyId` (a typed body from RUL,
  drawn after the name by `docNamed`: "Gate pass · {issuer}"), and `gender` for Arabic agreement.
- Types are RUL's and FIL's (which documents exist, who issues them, when they are due). This item gives their names.
- A name never carries its issuer in brackets; one test fails any library name containing a body's initials.
- Names in the UAE build:

| Document | English | Arabic | Status |
|---|---|---|---|
| Bill of lading | Bill of lading | بوليصة الشحن | (c) |
| House bill of lading · master bill | House bill of lading · Master bill of lading | بوليصة الشحن الفرعية · بوليصة الشحن الرئيسية | (tc) |
| Electronic bill of lading | Electronic bill of lading (eBL) | بوليصة الشحن الإلكترونية | (tc) |
| Air waybill · house air waybill | Air waybill · House air waybill | بوليصة الشحن الجوي · بوليصة الشحن الجوي الفرعية | (tc) |
| Delivery order | Delivery order | إذن التسليم | (c) |
| Commercial invoice | Commercial invoice | الفاتورة التجارية | kept from the glossary |
| Packing list | Packing list | قائمة التعبئة | (c) |
| Certificate of origin | Certificate of origin | شهادة المنشأ | (c) |
| Bill of entry (the customs declaration) | Bill of entry | البيان الجمركي | (c) Arabic; English per UAE practice (`research/brokers.md`, `ports.md`) |
| Transit declaration | Transit declaration | بيان العبور (الترانزيت) | (c) |
| Exit/entry certificate | Exit/entry certificate | شهادة دخول وخروج | (c) |
| Customs deposit (record) | Customs deposit | التأمين الجمركي | (c) |
| Refund claim | Refund claim | مطالبة استرداد | (tc) |
| Invoice attestation (MOFA) | Invoice attestation | تصديق الفاتورة | (tc) |
| Trade licence | Trade licence | الرخصة التجارية | (tc) |
| Tax registration certificate (TRN) | Tax registration certificate | شهادة التسجيل الضريبي | (tc) |
| Importer code (per administration) | the administration's own name for it (Dubai: business code; others: importer code) | per administration | (tc), data per administration (DEC) |
| Clearing licence · representative card | Customs clearing licence · Representative card | per administration | (tc) |
| Bank guarantee · documentary guarantee | Bank guarantee · Documentary guarantee | ضمان بنكي · ضمان مستندي | (tc) |
| Manifest | Manifest | بيان الحمولة (المانيفست) | (tc) |
| Gate pass | Gate pass | تصريح خروج البوابة | (tc) |

- The Arabic of a document from an official source stays as published (`WORDING-ARCHITECTURE.md` rule 7).

**Screens and controls.** The Library page in each workspace (`/trade/library`, `/broker/library`, `/customs/library`) lists
the AE library by family, with a filter "Emirate" / "الإمارة" and "Regime" / "النظام الجمركي" (UXD-013) showing where each
document applies; an entry opens its `desc` and `here` on demand. Empty state: "No documents for this choice" / "لا مستندات
لهذا الاختيار". The trade library shows to importers registered in the UAE (`isHome`), as today.

**Edge cases.** A document named differently by two administrations (the importer code) is one type whose name is chosen by
the declaration's administration: `docNamed` takes the file and the row's administration, so one file can say "business
code" for Dubai and "importer code" for Sharjah in one list, each on its own row.

**Legal or authority basis.** Sharjah Customs' import, re-export and transit pages (bill of lading, delivery order, packing
list, certificate of origin, transit declaration, deposit, exit/entry certificate): see UXD-005's sources. The rest (tc).

**Size.** M (overlay, `here` rename, issuer as typed body, the per-administration name, tests).

**Dependencies.** RUL (types, bodies, issuers), DEC (identity names), UXD-005. Phase: Core.

**Acceptance.** Every document type the AE build can put on a file has an AE name in both languages; no library name holds
a body's initials; `ui-words.test.ts` (D493) holds in the AE build: no word module names a document in words; the walks show
every document on every party's screen under its library name.

### UXD-005 · The UAE Arabic glossary and the bill-of-lading migration

**Purpose.** One glossary of the UAE build's trade terms in English and Arabic, each with its source and status, enforced by
the catalogue tests; and the bill of lading read as "بوليصة الشحن", as UAE practice says, with every sentence agreeing with it.

**Who.** Everyone reading Arabic in the AE build; the owner and a pilot broker reviewing it.

**Today in the code.** `docs/build/ARABIC-TERMS.md` is one deployment's glossary: it sets "سند الشحن" for the bill of lading and
rules out "بوليصة" (its row "Bill of lading"). "سند الشحن" is written into 169 catalogue entries and 367 places across
`web/src/lib/sila/*.ts`. The catalogue test checks Arabic agreement (`ARABIC-TERMS.md` "Agreement"). Verdict: **new** glossary,
**generalise** the agreement checks.

**Mechanism.**
- Data: `web/src/lib/sila/profiles/ae/glossary.ts`, one entry per term: `{ id, en, ar, gender: "m" | "f", plural?, source, status:
  "confirmed" | "toConfirm", bans?: string[] }`. `docs/build/ARABIC-TERMS.ae.md` (the path ARC-003's term checks read) is generated from it for people to read (one
  source).
- The base deployment gets the same shape from today's `ARABIC-TERMS.md` (its bans: "بوليصة"). Each deployment's bans are
  checked on its merged catalogue and word modules (UXD-003 rule 5).
- **The migration (in the base, both deployments).** Every catalogue entry and word-module string that names the bill of
  lading in words is rewritten to take it as a typed `docType` or `doc` value (`WORDING-ARCHITECTURE.md` rule 4 already asks
  this). Because "بوليصة" is feminine and "سند" masculine, every verb, pronoun and adjective that agrees with the bill moves
  into a `select` on the value's gender (`f`). The migration goes class by class with its ratchet, as the wording
  architecture's migration did, and each class goes to the owner for review.
- A new agreement test renders every entry with a `doc`/`docType` placeholder twice, bound to a masculine and to a feminine
  name, and runs the Arabic agreement checks on both.
- Terms (first set). (c) are confirmed on the source shown; (tc) go to the authority named in "To confirm with authorities".

| Term id | English | Arabic | Gender | Source | Status |
|---|---|---|---|---|---|
| `billOfLading` | bill of lading | بوليصة الشحن (plural بوالص الشحن) | f | Sharjah Customs, import and re-export pages | (c) |
| `deliveryOrder` | delivery order | إذن التسليم (plural أذونات التسليم) | m | Sharjah Customs, import page ("أمر التسليم" on its transit page) | (c) |
| `packingList` | packing list | قائمة التعبئة | f | Sharjah Customs | (c) |
| `certificateOfOrigin` | certificate of origin | شهادة المنشأ | f | Sharjah Customs | (c) |
| `customsDuty` | customs duty | الرسوم الجمركية | f | Sharjah Customs, import page | (c) |
| `transitDeclaration` | transit declaration | بيان العبور (الترانزيت) | m | Sharjah Customs, transit page | (c) |
| `deposit` | customs deposit | التأمين | m | Sharjah Customs ("تأمين بقيمة 5% نقداً أو شيك") | (c) |
| `depositRefund` | refund of the deposit | استرداد التأمين | m | Sharjah Customs ("يتم استرداد مبلغ التأمين") | (c) |
| `exitEntryCertificate` | exit/entry certificate | شهادة دخول وخروج | f | Sharjah Customs re-export page; DP World ("شهادات الدخول/الخروج") | (c) |
| `freeZone` | free zone | المنطقة الحرة | f | u.ae ("مؤسسة الموانئ والجمارك والمنطقة الحرة في أم القيوين") | (c) |
| `transit` | transit | العبور (الترانزيت) | m | u.ae ("العابرة /ترانزيت/"); Sharjah Customs | (c) |
| `post` | customs post | المنفذ الجمركي | m | Sharjah Customs ("المنفذ الجمركي الذي تم إدخال البضاعة إليه") | (c) |
| `customsDeclaration` | bill of entry | البيان الجمركي | m | GCC Common Customs Law; Sharjah Customs ("البيان") | (c) |
| `broker` | customs broker | المخلّص الجمركي | m | GCC Unified Guide; Dubai Customs services guide ("تأمين المخلص الجمركي") | (c) |
| `refundClaim` | refund claim | مطالبة استرداد | f | Dubai Customs services guide (search result) | (tc) |
| `reExport` | re-export | إعادة التصدير | f | Sharjah Customs re-export page (title) | (tc) |
| `homeUse` | import for home use | استيراد للاستهلاك المحلي | m | kept from the base | (tc) |
| `bondedTransfer` | bonded transfer | النقل بالعبور بين الإمارات | m | working term | (tc) |
| `leg` | leg (of a route) | مرحلة | f | working term | (tc) |
| `seal` | customs seal | الختم الجمركي | m | working term | (tc) |
| `attestation` | invoice attestation | تصديق الفاتورة | m | MOFA | (tc) |
| `importerCode` | importer code | per administration (Dubai: "كود العميل") | m | Dubai Customs Policy 53/2022 (per consultants' summaries) | (tc) |
| `trn` | Tax Registration Number (TRN) | رقم التسجيل الضريبي | m | FTA | (tc) |
| `vat` | VAT | ضريبة القيمة المضافة | f | FTA | (tc) |
| `excise` | excise tax | الضريبة الانتقائية | f | FTA | (tc) |
| `mpci` | pre-loading filing (MPCI) | the authority's Arabic name | — | NAIC | (tc) |
| `forfeited` | forfeited (a deposit) | مُصادَر | m | working term | (tc) |

- **Release gate.** The AE build writes the list of `toConfirm` terms used on any screen to CI's release report. A release to
  UAE Production while any remains needs the owner's word for it (the release rule in `CLAUDE.md` applies as for any release).

**Screens and controls.** Sila admin, "Wording" (UXD-051): the glossary with each term's status and source, filter "Status" /
"الحالة" (All / Confirmed / To confirm), read only; changing a term is a code change, reviewed.

**Edge cases.** "سند" in its other senses (a promissory note, "سند لأمر") is not banned: the ban list names the bill's phrases
("سند الشحن" and its compounds "سند الشحن الفرعي", "سند الشحن الإلكتروني", "سند الشحن الرئيسي"). Arabic quoted from a law or the
tariff stays as published and is exempt (rule 7).

**Legal or authority basis.** Sources fetched on 24 December 2026: Sharjah Customs [import](https://www.sharjahcustoms.gov.ae/ar/import),
[re-export](https://www.sharjahcustoms.gov.ae/ar/re-export), [transit](https://www.sharjahcustoms.gov.ae/ar/transit);
[u.ae customs clearance](https://u.ae/ar/information-and-services/visiting-and-exploring-the-uae/Tourist-services-and-information/Customs-clearance);
[DP World, exit/entry certificates](https://www.dpworld.com/ar-ae/news/uae/dubai-customs-dp-world-uae-region-introduce-automation-of-exit-entry);
Dubai Customs [services guide (Arabic)](https://www.dubaicustoms.gov.ae/ar/OpenData/Publications/DubaiCustomsServicesGuide_V8_ar.pdf)
as summarised by search (the site returned 503 to a direct read). The owner's ruling that "بوليصة الشحن" is UAE practice
(SCOPE §6 notes and `code-screens.md`).

**Size.** L (glossary data and generator, ban lists per deployment, the migration of about 169 entries and 367 places class by
class with gender selects, the two-gender agreement test, owner review rounds).

**Dependencies.** UXD-002, UXD-003, UXD-004. Phase: Core.

**Acceptance.** In each deployment, no catalogue entry or word-module string renders a banned term; every entry with a
document placeholder passes the agreement checks with both a masculine and a feminine name; the release report lists every
`toConfirm` term on any screen, and its count may only fall.

### UXD-006 · Bodies' initials for the UAE deployment

**Purpose.** A body named by its initials alone reads in full the first time on a screen, from the UAE's bodies.

**Who.** Everyone; to a body's own people, their own initials stay short.

**Today in the code.** `SPELLED` in `web/src/lib/sila/spell.ts:7` is a closed national list (KGAC, PAFN, PAI, …); `spellOut`
and `ownInitials` read it; `useTx`/`useSay` spell out (`WORDING-ARCHITECTURE.md` rule 6). Verdict: **configure** (the list
becomes the deployment's, derived from RUL's bodies).

**Mechanism.** `SPELLED` is built from RUL's bodies registry for the deployment (each body's initials, English and Arabic
names), not a separate list. The UAE set includes ICP (Federal Authority for Identity, Citizenship, Customs and Port Security),
NAIC (National Advance Information Centre), MOCCAE (Ministry of Climate Change and Environment), MoIAT (Ministry of Industry
and Advanced Technology), EDE (Emirates Drug Establishment), EOCN (Executive Office for Control and Non-Proliferation), FANR
(Federal Authority for Nuclear Regulation), MOFA (Ministry of Foreign Affairs), FTA (Federal Tax Authority), CBUAE (Central Bank
of the UAE), SPCFZA (Sharjah Ports, Customs and Free Zones Authority), PCFC (Ports, Customs and Free Zone Corporation), ADAFSA
(Abu Dhabi Agriculture and Food Safety Authority), ECAS (Emirates Conformity Assessment Scheme). The telecoms regulator was
renamed in December 2026 (`ecosystem-map.md` §3): its name and initials are RUL's to confirm. Arabic sentences name a body by
its Arabic name, never by Latin initials.

**Screens and controls.** None.

**Edge cases.** Initials inside a reference ("SPCFZA-2026-001") stay part of the reference (the existing `INITIALS` pattern).

**Legal or authority basis.** The bodies' own names, through RUL.

**Size.** S. **Dependencies.** RUL (bodies). Phase: Core.

**Acceptance.** Every initialism a catalogue entry or a stored rule text can name resolves to a body in the deployment's
registry (a test over every entry); no AE screen shows a KW body's initials.

### UXD-007 · Word modules (labels) for the UAE deployment

**Purpose.** Every label (a button, a tab, a navigation item, a filter) reads in UAE practice, through the same overlay as
sentences.

**Who.** Everyone.

**Today in the code.** Labels live in word modules as `b(en, ar)` pairs (`shell-ui.ts:77` `SHELL_NAV_UI`, `customs-ui.ts:107`
`CUSTOMS_DESK_UI`, `wizard-page.ts:30` `STEP_NAME`, about 3,935 strings, 55 naming the country: `code-screens.md`). Verdict:
**configure** (overlay by key; most labels carry over unchanged).

**Mechanism.** Each word-module export is a keyed record; `profiles/ae/words.ts` overrides by `module.key` with a `note`, held to the
rules of UXD-003 (key exists, both languages non-empty, differs, glossary bans). The labels that change in the AE build:

| Where | Key | Base | AE English | AE Arabic |
|---|---|---|---|---|
| Customs navigation group | `SHELL_NAV_UI.post` | Post / المركز | Administration | الإدارة |
| Customs desk, location | `CUSTOMS_UI.allPosts` | All posts | All posts | كل المنافذ |
| Post settings | `SHELL_NAV_UI.postSettings` | Post settings / إعدادات المركز | Post settings | إعدادات المنفذ |
| Broker questions | `SHELL_NAV_UI.customsQuestions` | Customs questions | Customs questions | أسئلة الجمارك (unchanged) |
| Wizard steps | `STEP_NAME` | Supplier, Goods, Deal, Transport, Broker | see UXD-024 | see UXD-024 |
| File tabs | `FILE_UI` | Overview, Documents, Customs | + Deposits and deadlines | + التأمينات والمواعيد |
| Billing | `BILLING_UI.knet` (`billing-ui.ts:11`) | KNET | removed from the AE build | — |
| Sign-in | `DICT.mobileId` (`lib/i18n.ts:26`) | Sign in with Kuwait Mobile ID | removed from the AE build | — |

New labels for UAE screens are written once in the base word modules, without any country, and drawn in both builds where
the feature is on.

**Screens and controls.** All.

**Edge cases.** A label used inside a sentence is a catalogue message, not a label: the rule "a screen holds no text of its own"
(`check-wording.mjs`) applies unchanged.

**Legal or authority basis.** UXD-005's terms.

**Size.** M. **Dependencies.** UXD-003, UXD-005. Phase: Core.

**Acceptance.** `buttons.cjs` (live suite) reads every button on every route in the AE build in both languages and finds each
label in the merged word modules; none renders a banned term.

---

## B. Design rules and shared behaviour

### UXD-008 · The design rules, held by checks

**Purpose.** The UAE screens keep the product's one design, and the rules that make it hold are checked, not remembered.

**Who.** Every screen.

**Today in the code.** The ice theme and semantic colours in `web/src/app/globals.css:3`; Inter and IBM Plex Sans Arabic in
`web/src/app/layout.tsx:2–6`; badge tones in `components/ui.tsx:17` and `Badge` at `ui.tsx:26`; the step list in
`components/sila/steps.tsx:24` and its one-line `MetaLine` (`steps.tsx:55`); page models (`lib/sila/page.ts:40`
`PageBlock`, `onePage` at `page.ts:146`) that say each thing once; `server/scripts/check-colours.mjs`; `text-props.ts`
checks (said twice on a page, a day twice). Verdict: **generalise** (two checks added; nothing visual changes).

**Mechanism.**
- A closed set of statuses that may be a badge, `STATUS_BADGES` in the rules core: checked, needs correction, overdue,
  released, filed, refunded, forfeited, do not load, request for information, assessment complete, expired, suspended. A page
  model's badge carries a status key from the set; the walks' page checks fail a badge whose key is not in it.
- One status per screen: the file's stage shows once (the header); a declaration card's status shows once on its card; a
  row never repeats its heading (existing `saidTwiceOnPage`).
- `check-design.mjs` fails a component that adds letter-spaced capitals (`uppercase` with `tracking-`), numbered markers, a
  serif face, or a colour outside the tokens.
- Finished work collapses to one line through `MetaLine` (who · status · reference · day); every new step list in this
  section uses `StepList` and `PageStep`.

**Screens and controls.** All screens of this section follow it; no item adds a colour, a face or a decorative element.

**Edge cases.** An authority's own status name that is long ("Assessment complete with warning") is still one badge; the
detail opens on demand.

**Legal or authority basis.** `CLAUDE.md` Design.

**Size.** S. **Dependencies.** None. Phase: Core.

**Acceptance.** Over every page model at every step of every generated walk, each badge's status is in `STATUS_BADGES` and no
status shows twice on one screen; `check-design.mjs` passes on every component.

### UXD-009 · Deadlines on screen: hours and days, time zones, countdowns

**Purpose.** Every deadline reads the same way on every screen, notice and e-mail, in hours where the rule counts hours and
in days or working days where it counts days.

**Who.** Everyone with a deadline on a file: importer, broker, forwarder, line, agent; customs and agencies see their own.

**Today in the code.** Due milestones are counted in days only (`dueBy`; `kwDay` with 164 uses: `code-workflows.md`); clock
times show in the viewer's chosen or device zone while "dates and deadlines stay Kuwait's days" (`web/src/lib/time-zone.ts:3`);
`useNow` re-renders each minute. Verdict: **generalise**.

**Mechanism.**
- A deadline is the subject's due (FIL-006 `Obligation.dueAt`, CAR-011's cut-off) counted by ARC-017's `dueFrom` on a
  RUL-051 period, shown as the value `{ at: instant, unit: Unit, calendar?: calendarId, basis: msg }` (basis: what it
  counts from, e.g. "24 hours before loading", "14 days from the invoice date").
- One render function (`due` kind, UXD-002) and one screen component `DueLine`:

| Case | English | Arabic | Tone |
|---|---|---|---|
| hours, more than 48 h ahead | Due 3 February, 14:00 Gulf Standard Time | تستحق في 3 فبراير، 14:00 بتوقيت الخليج | plain |
| hours, 48 h or less | Due in 5 h 20 min (14:00 Gulf Standard Time) | تستحق خلال 5 ساعات و20 دقيقة (14:00 بتوقيت الخليج) | warn under the obligation's warn window |
| hours, past | 4 h overdue | متأخرة 4 ساعات | badge "Overdue" / "متأخر" |
| days | Due 12 January | تستحق في 12 يناير | plain; warn within the window |
| working days | Due 12 January · 5 working days in {admin} | تستحق في 12 يناير · 5 أيام عمل لدى {admin} | as above |
| met | Met 10 January · {reference} | تمّ في 10 يناير · {reference} | done line |

- The zone's name comes from `Intl` (`zoneLabel` in `time-zone.ts`), never written by hand (the zone names in the table are
  examples of what `Intl` prints); an instant shows in the viewer's zone, with the UAE's time beside it when the viewer's zone
  differs.
- A day deadline is counted in the administration's calendar (RUL: weekend, holidays); the viewer's zone never moves it.
- The countdown refreshes each minute (existing `useNow`); screen readers are told of a change of state (due soon, overdue),
  not of each minute (UXD-011).
- Warn windows are data per obligation kind (UXD-016).

**Screens and controls.** `DueLine` appears on: the "Needs you" list, file rows, the Deposits and deadlines tab and screen,
the MPCI list, the declaration sheet's after-filing step, notices and e-mails. No control of its own.

**Edge cases.** A deadline whose basis is missing (MPCI: the loading time not given) shows "Due 24 hours before loading ·
loading time not given" with the action "Add the loading time" / "أضيفوا موعد التحميل" for the party who knows it (CAR). A
deadline an authority extended shows the new day and "Extended · {reference}" on one line (FIL `recordExtension`).

**Legal or authority basis.** SCOPE §4 (hours as well as days: MPCI 24 h / 6 h before loading; Gulftainer UCI 2 h after
departure). The deadlines themselves are RUL's.

**Size.** M (value type, renderer, component, plural forms of hours and minutes in Arabic, tests at the boundaries).

**Dependencies.** FIL, RUL, UXD-002, UXD-016. Phase: Core.

**Acceptance.** Every deadline on every page model, notice and e-mail at every walk step renders through `due` (a check fails a
date or count composed for a deadline elsewhere); formatter tests cover 0, 1, 2, 3, 10, 11, 23, 47, 48 hours and minutes in
Arabic; a day deadline is the same day for viewers in Asia/Dubai, Asia/Shanghai and Europe/London.

### UXD-010 · Money, numbers and references

**Purpose.** Amounts in AED with fils, Latin digits in both languages, and references kept whole in Arabic lines.

**Who.** Everyone.

**Today in the code.** `HOME.currency` with 3 decimals (`home.ts:16`); the `money` kind renders "in the home currency, in fils"
(`msg.ts:34`); 3-decimal rounding is written in places (`code-core.md` risk 10); references are `code` values kept apart from
Arabic by direction marks; `MetaLine` wraps each part in `bdi` (`steps.tsx:61`); file numbers print `ltr font-mono`
(`file-view.tsx:93`). Verdict: **configure** (decimals from the profile; the rounding written in code is removed).

**Mechanism.**
- Amounts: the home currency is AED to 2 decimals; a foreign amount keeps its currency and the decimals ISO 4217 gives it;
  every rounding reads `decimals` from the profile or ISO, never a literal (a check over the core fails `toFixed(3)` and `1000`
  fils literals).
- Display: "AED 12,400.50" in English; "12,400.50 درهم" in Arabic, or the profile's sign (to confirm, UXD-001); Latin digits in
  Arabic through `ar-AE-u-nu-latn`.
- Percentages from RUL (5% deposit) are values (`{ n }` with a percent message), never written into a sentence.
- References (a declaration number, an MPCI reference, a seal number, a container number) are `code` values, kept whole and
  left to right inside Arabic.
- Totals across deposits: one count message per administration ("AED 125,400 held in 14 deposits").

**Screens and controls.** Amount fields (deposit, refund, fine) take digits and one decimal separator, show AED beside the
field, refuse more than 2 decimals with "Up to 2 decimals" / "منزلتان عشريتان على الأكثر".

**Edge cases.** An amount pasted with Arabic-Indic digits is read as its value and shown in Latin digits.

**Legal or authority basis.** ISO 4217 (AED, 2 decimals).

**Size.** S. **Dependencies.** UXD-001. Phase: Core.

**Acceptance.** No amount in any page model, PDF or e-mail of the AE walks has more than 2 decimals in AED; the core has no
rounding literal (check).

### UXD-011 · Right-to-left, phones and accessibility

**Purpose.** Every UAE screen works in Arabic right to left, on a 320-pixel phone, by keyboard and with a screen reader.

**Who.** Everyone.

**Today in the code.** `document.dir` follows the language (`components/i18n-provider.tsx:34`); logical spacing classes
(`ps-`, `start-`), icons that flip (`rtl:-scale-x-100`, `file-view.tsx:90`); touch targets 44 px on coarse pointers
(`ui.tsx:129`); a focus trap for dialogs (`ui.tsx:263`); `crawl.cjs` opens every route in English on a laptop and Arabic on a
phone, checking no sideways scroll even with a long company name, nothing cut, nothing past the edge; `phone.cjs`. Verdict:
**generalise** (more routes and longer names; two checks added).

**Mechanism.**
- Long Arabic names are new to these screens (an administration's full name, a free zone's): pickers and rows truncate with
  the full name in the accessible name and on hover or long press; a card title never truncates the stage.
- Route lines (legs) draw arrows that follow the reading direction; a leg list on a phone is a vertical step list.
- WCAG 2.2 AA: contrast held by `check-colours.mjs`; focus always visible; target size at least 24 by 24 CSS pixels on every
  pointer and 44 on coarse pointers; nothing told by colour alone (an overdue item carries the word); a countdown is not a
  live region, and only a change of state is announced (`aria-live="polite"` on the notice toast, already the toast's place).
- Keyboard: every selector (UXD-013) is a native `select` or a listbox with arrow keys; the tab bar keeps its arrow-key
  behaviour (`ui.tsx:213`); a step list marks the current step `aria-current="step"` (existing).
- Phones: the new-file form shows one step at a time; tables (the deposit ledger, the MPCI list) become stacked rows under
  640 px.

**Screens and controls.** All.

**Edge cases.** A Latin company name inside an Arabic sentence and a day after it: each part in its own `bdi` (the existing
`MetaLine` rule, audit N10).

**Legal or authority basis.** WCAG 2.2 (W3C). The UAE government's digital accessibility expectations: to confirm with the
TDRA's successor whether a UAE standard applies to a private platform used by government seats.

**Size.** M. **Dependencies.** All screen items. Phase: Core.

**Acceptance.** `crawl.cjs` over every AE route for every seat in UXD-056, in English on a laptop and Arabic on a phone, finds
no layout problem with the longest administration and zone names in every place; an automated accessibility pass (axe rules
for contrast, names, roles, focus order) on every route finds no violation of level A or AA.

---

## C. Navigation, selectors and notices

### UXD-012 · The navigation map of every workspace

**Purpose.** One map of every workspace's navigation in the UAE build: each item, its label, who sees it and what it counts.

**Who.** Every seat.

**Today in the code.** `NAV` in `web/src/components/shell.tsx:60`, by workspace (`trade`, `broker`, `customs`, `agency`,
`admin`); labels in `SHELL_NAV_UI` (`lib/sila/shell-ui.ts:77`); counts that agree with each list ("Needs you" count:
`shell.tsx:56`); "New shipment" only for an importer (`shell.tsx:66`); the library only for an importer at home
(`shell.tsx:72`); customs' count over the officer's own post (`shell.tsx:97`). Verdict: **generalise**.

**Mechanism.** Each item is shown only where its rule holds (a `show` that calls `policy.ts`); a count calls the same function
its list does, so the badge and the list always agree (the existing rule). New routes: `/trade/deadlines`, `/broker/deadlines`,
`/trade/mpci`, `/trade/declaration` (self-clearance), `/federal` (and `/federal/lookup` once a `files` grant exists), `/admin/connections`, `/admin/wording`.

**Screens and controls.** The header on every workspace: the logo (to the workspace's home), the workspace switcher where a
person holds seats in more than one (`/workspaces`), "Help" / "المساعدة" (where help is on), the bell (UXD-014), the language
toggle "English" / "العربية" (two languages in the AE build), the account menu ("Account" / "الحساب", "Sign out" / "تسجيل الخروج").

**Trade workspace** (importer; supplier with an account; forwarder or NVOCC; line or agent; bank)

| Route | English | Arabic | Shown to | Count |
|---|---|---|---|---|
| `/trade` | Home | الرئيسية | everyone | "Needs you" items |
| `/trade/shipments` | Shipments | الشحنات | every kind but a bank | — |
| `/trade/messages` | Messages | الرسائل | everyone | unread |
| `/trade/new` | New shipment | شحنة جديدة | a company that may open a file: importer, forwarder or NVOCC (FIL rule `canOpenFile`) | — |
| `/trade/deadlines` | Deposits and deadlines | التأمينات والمواعيد | a company with an obligation it acts on (FIL rule `canRecordObligation`) | overdue plus due within its warn window |
| `/trade/mpci` | Pre-loading filings | (tc, NAIC's term) | forwarder or NVOCC (CAR rules `canPrepareMpci`, `canFileMpci`) | to file, request for information, do not load |
| *Documents* | Documents | المستندات | | |
| `/trade/documents` | Sent and received | المرسلة والمستلمة | every kind but a bank | — |
| `/trade/papers` | Company papers | أوراق الشركة | everyone | papers expiring (codes, cards, licence) |
| `/trade/library` | Library | المكتبة | an importer registered in the UAE (`isHome`) | — |
| *Organisation* | Organisation | المؤسسة | | |
| `/trade/partners` | Partners (by kind: suppliers, customers, brokers) | الشركاء | every kind but a bank | — |
| `/trade/settings` | Company and team | الشركة والفريق | everyone | — |

**Broker workspace**

| Route | English | Arabic | Shown to | Count |
|---|---|---|---|---|
| `/broker` | Desk | المكتب | everyone at the brokerage | "Needs you" |
| `/broker/files` | All files | كل الملفات | everyone | — |
| `/broker/new` | New shipment | شحنة جديدة | a person who may open files for a client (FIL rule `canOpenFile`) | — |
| `/broker/requests` | Requests | الطلبات | everyone | appointments and shipments asked |
| `/broker/deadlines` | Deposits and deadlines | التأمينات والمواعيد | everyone | as in trade |
| `/broker/messages` | Messages | الرسائل | everyone | unread |
| `/broker/questions` | Customs questions (Government questions once agencies act) | أسئلة الجمارك (أسئلة الجهات الحكومية) | everyone | open questions |
| *Office* | Office | المكتب | | |
| `/broker/team` | Team | الفريق | everyone; changes by an admin | cards expiring |
| `/broker/papers` | Office papers | أوراق المكتب | everyone | licences expiring |
| `/broker/library` | Library | المكتبة | everyone | — |

**Customs workspace** (one organisation per administration)

| Route | English | Arabic | Shown to | Count |
|---|---|---|---|---|
| `/customs` | Pre-arrival | ما قبل الوصول | every officer | files to review at the officer's post, or every post of the administration for the pre-arrival desk |
| `/customs/lookup` | Look up and verify | البحث والتحقق | every officer | — |
| `/customs/questions` | Questions | الأسئلة | every officer | open |
| `/customs/library` | Library | المكتبة | every officer | — |
| *Administration* | Administration | الإدارة | | |
| `/customs/brief` | Integrity brief | تقرير النزاهة | heads (admin) | — |
| `/customs/officers` | Officers and access | الموظفون والصلاحيات | every officer (changes by heads) | — |
| `/customs/post` | Post settings | إعدادات المنفذ | the head of a post | — |

**Federal workspace** (UXD-048; what federal law gives it, GOV)

| Route | English | Arabic | Shown to | Count |
|---|---|---|---|---|
| `/federal` | Overview | نظرة عامة | the federal body's seats, by grant | — |
| `/federal/lookup` | Look up | البحث | only once a `files` grant names what it may show (GOV-019); not built before | — |

**Agency workspace** (Agencies phase; `web/src/app/agency/*` as built)

| Route | English | Arabic | Shown to | Count |
|---|---|---|---|---|
| `/agency` | Files | الملفات | the body's seats | to do |
| `/agency/lookup` | Look up and verify | البحث والتحقق | everyone | — |
| `/agency/measures` | Measures | الإجراءات الاحترازية | a body whose rules take measures | measures in force |
| `/agency/questions` | Questions | الأسئلة | a desk that acts | open |
| `/agency/settings` | Desk settings | إعدادات المكتب | the desk's admin | — |

**Sila admin**

| Route | English | Arabic | Shown to |
|---|---|---|---|
| `/admin` | Overview | نظرة عامة | Sila's team |
| `/admin/verifications` | Company verification | توثيق الشركات | reviewers (count: queue) |
| `/admin/monitoring` | Screening | الفحص | reviewers (count: open alerts) |
| `/admin/organisations` | Organisations | الجهات | Sila's team |
| `/admin/help` | Help | المساعدة | where help is on (count: unread) |
| `/admin/suggestions` | Suggestions | الاقتراحات | `ops` |
| `/admin/analytics` | Analytics | التحليلات | `ops` |
| `/admin/health` | Platform health | سلامة المنصة | `ops` |
| `/admin/connections` | Connections | الاتصالات | `ops` (UXD-051) |
| `/admin/rules` | Document rules | قواعد المستندات | Sila's team (count: changes to decide) |
| `/admin/wording` | Wording | الصياغة | Sila's team (UXD-005) |
| `/admin/reviews` | Autofill | التعبئة التلقائية | `ops` |
| `/admin/desks` | Customs and agencies | الجمارك والجهات | `preview` |
| `/admin/team` | Sila's team | فريق صلة | Sila's team |
| `/admin/audit` | Audit log | سجل التدقيق | Sila's team |
| `/admin/reset` | Start over | البدء من جديد | a sandbox only, `ops` |

**Outside the workspaces**: `/request` (a party's request link), `/request/bl` (the bill's issuer), `/request/bank-set` (a bank
or a supplier's bank set), `/register`, `/join`, `/accept`, `/account`, `/login`, `/forgot-password`, `/reset-password`,
`/verify-email`, `/workspaces`, `/pay/simulated` (sandbox), and the public site (UXD-017).

**Edge cases.** A company still giving its papers, or being verified, sees only its home, its papers and its team, as today
(`components/shell.tsx:359–381`), and every other command is refused (`actions.ts:9048` `COMMANDS`). A customs officer whose
administration has switched its desk off (GOV) sees Look up and verify only.

**Legal or authority basis.** SCOPE §2 (who opens a file), §5 (customs per administration), §6 (modules).

**Size.** M (routes, rules for each `show`, counts from the list functions, page models of the new routes).

**Dependencies.** FIL (`canOpenFile`, `canRecordObligation`), CAR (`canPrepareMpci`, `canFileMpci`), GOV (federal grants, GOV-019), UXD-028, UXD-036,
UXD-048, UXD-051. Phase: Core (agency rows: Agencies).

**Acceptance.** For every seat in the UAE scenario, every navigation item's count equals the length of the list it opens at
every walk step (a check over the page models); `crawl.cjs` opens every route listed above for the seats that see it and
finds the route refused (sent home, not an error) for seats that don't.

### UXD-013 · Emirate, administration, post and zone selectors and filters

**Purpose.** People choose places from the places RUL holds, and narrow lists by emirate, administration, post, zone and
regime, the same way on every screen.

**Who.** Importers, brokers, forwarders (lists and the new-file form); customs (its own posts); Sila admin (every
administration).

**Today in the code.** The customs `LocationPicker` (`components/sila/customs.tsx:58`) over a fixed `POSTS` list
(`catalog.ts:318`), with counts; the arrival window kept on the device (`app/customs/page.tsx:43`); `place-picker.tsx` for the
place of loading; `Org` has no emirate (`code-screens.md`). Verdict: **new** set of pickers on the existing pattern.

**Mechanism.**
- A file matches an emirate when any of its legs' posts or any of its declarations' administrations lies in it; a facet
  "Arriving in" / "Declared in" narrows to the first entry leg or to a declaration.
- Filters are kept on the device per list (`localStorage`, as the arrival window is), never on the server; a filter whose
  value no longer exists falls back to "All".
- Each option shows its count from the same function the list uses.
- No command; the server's projection (ARC) already narrows what a customs seat receives: the post picker only narrows
  within it.

**Screens and controls.**

| Control | Where | English | Arabic | Options and states |
|---|---|---|---|---|
| Emirate filter | Shipments, All files, Deposits and deadlines, Library, broker desk | Emirate | الإمارة | "All emirates" / "كل الإمارات", then each emirate with files, each with its count; an emirate with none is not listed |
| Arriving in / Declared in | beside the emirate filter | Arriving in · Declared in | الوصول إلى · البيان لدى | two-way choice; default "Declared in" |
| Regime filter | Shipments, All files, the pre-arrival desk | Regime | النظام الجمركي | All; Import for home use; Bonded transfer; Re-export; Free zone to mainland; Mainland to free zone; Free zone to free zone; Free zone to re-export (only those present, with counts) |
| Post picker (form) | New-file form, legs | Post | المنفذ | grouped by emirate, then kind: seaport, airport, land crossing, inland port, free-zone gate; search by name or UN/LOCODE; each option shows its administration; empty search: "No post matches" / "لا منفذ يطابق البحث" |
| Zone picker (form) | Free-zone moves | Free zone | المنطقة الحرة | grouped by emirate; search; "No free zone matches" |
| Location (customs) | Pre-arrival, arrivals | Location | الموقع | "All posts" / "كل المنافذ" (the administration's) and each of its posts with its count |
| Administration filter | Sila admin (organisations, analytics, desks, rules) | Administration | الإدارة | all seven and the federal layer |
| Licensed in (broker) | Broker desk header | Cards | البطاقات | one chip per emirate the brokerage holds a card in; a chip is also a filter; an expired card's chip reads "expired" |

**Edge cases.** A file whose legs are in two emirates appears once in "All emirates" and once under each of its emirates. A
post RUL retires keeps its files: retired posts show in a list's filter while files use them, never in the form's picker.

**Legal or authority basis.** SCOPE §1 (all seven emirates from the start; the approach to each stays out of the product).

**Size.** M. **Dependencies.** RUL (places), FIL (legs, declarations), ARC (projection), UXD-002. Phase: Core.

**Acceptance.** Over every generated walk, for every list and every filter value, the count shown equals the rows listed, and
the union of the emirate filters' rows equals "All"; no form accepts a place RUL does not hold (the form's model refuses it).

### UXD-014 · Notifications: the bell, on-screen notices, routing by administration

**Purpose.** People hear of what concerns them on the file at the moment it happens, in their language, and customs and
agencies hear only of their own administration's files.

**Who.** Every seat.

**Today in the code.** `Notifications` in `components/shell.tsx:151`: the bell with the unread count, a notice shown on the
screen for a moment when it comes in while Sila is open (the owner, 1 November); notices keep their message and values
(`say`) and are drawn for the reader (`WORDING-ARCHITECTURE.md` decision 4); `noticesFor`; `markRead`, `readMessages`
(`server/src/core/registry.ts:457–458`). The server bus tells every customs or agency desk of every customs change
(`projection.ts:187`, `code-server.md`). Verdict: **generalise**.

**Mechanism.**
- New notices, each told by the act table (`workflow/acts.ts`) or the event table (`workflow/events.ts`) with a catalogue
  title and body and typed values: a deadline due within its warn window; a deadline passed; an MPCI answer (assessment
  complete, with warning, request for information, do not load, expired); a leg departed or arrived; a declaration number
  recorded (to the importer and the opener); a delivery order recorded; a deposit recorded, refunded, forfeited; a guarantee
  released; an exit/entry certificate added; a code or a card expiring or expired; a linked re-export file opened.
- Who hears: the parties the act table names, filtered by what each may see (`view.ts`), and for a customs or agency seat
  only notices whose file reaches its administration (ARC's scope on the bus; GOV's rule `customsSees` per administration).
- Each notice links to the place on the file where the reader acts (a tab and card anchor), never only to the file.

**Screens and controls.**

| Control | English | Arabic | States |
|---|---|---|---|
| Bell | Notifications (accessible name) | الإشعارات | count of unread; empty list "Nothing new" / "لا جديد" |
| A notice row | its title · the file number · when | — | unread (bold), read; opening it marks it read (`markRead`) |
| Mark all read | Mark all read | تعليم الكل كمقروء | disabled with nothing unread |
| On-screen notice | its title, "Open" / "افتحوا" | — | shown 8 s, then in the bell; announced politely |

**Edge cases.** Many notices on one file within minutes group under the file in the bell. A notice about a file the reader
no longer sees (access withdrawn) stays readable as its title only.

**Legal or authority basis.** SCOPE §5 (each administration sees only its own files).

**Size.** M. **Dependencies.** ARC (bus scope), FIL, CAR, DEC, GOV. Phase: Core.

**Acceptance.** Over every generated walk, no customs or agency seat receives a notice about a file that does not reach its
administration (a guard over every notice at every step); every notice's title and body are catalogue messages with typed
values (`check-wording.mjs`).

### UXD-015 · E-mails

**Purpose.** E-mail carries notifications and request links only, never documents, in both languages, from the UAE
deployment's sender.

**Who.** Every party with an e-mail on a file; customs and agencies only for their digest.

**Today in the code.** `MAIL` (`web/src/lib/sila/mail.ts:17`) gives each kind its ask and button; `AT_ONCE` (`mail.ts:77`) the
kinds sent at once, news grouped a few minutes (`server/src/mail/burst.ts`); templates in `server/src/mail/templates.ts`; the
sender from `MAIL_FROM` (`server/src/mail/outbox.ts:51`); each e-mail sent once (`once.ts`). Verdict: **generalise**.

**Mechanism.**
- New kinds in `MailKind`, each with an ask and a button (catalogue words):

| Kind | Sent | Ask (English) | Button |
|---|---|---|---|
| `deadline` | at once | "Record it in Sila before it is due, with the authority's reference." / "سجّلوه في صلة قبل موعده، مع مرجع الجهة." | Open the deadline / افتحوا الموعد |
| `mpci` | at once for request for information and do not load; news for assessment complete | "Open the filing to see NAIC's answer and what it asks." (NAIC as a typed body) | Open the filing / افتحوا البيان |
| `deposit` | news | "The deposit's state changed on the file." | Open the deposits / افتحوا التأمينات |
| `expiry` | at once | "Renew it with {admin}, then add the new one to your papers." | Open your papers / افتحوا أوراقكم |
| `filed` | news | "Your broker recorded the declaration's number from {system}." | Open the file / افتحوا الملف |

- The sender's display name and address are the deployment's (owner to give); the footer names Arkan Labs and the privacy
  page; no e-mail names another country.
- Customs and agencies get no e-mail about a file (as today); a head may take the morning digest of files arriving at the
  administration's posts (`setDigest`, `registry.ts:357`), post by post.
- E-mails are written in both languages, English first, as today.

**Screens and controls.** Account page: "E-mail me each morning…" (customs, existing `app/customs/page.tsx` digest
checkbox); no other e-mail setting is offered (each e-mail asks to act or is grouped news).

**Edge cases.** A bounce shows on the file where the request went ("The e-mail to … didn't arrive", existing roadmap 3); a
party abroad with no Arabic still receives both languages.

**Legal or authority basis.** CLAUDE.md north star (e-mail only carries notifications and request links).

**Size.** M. **Dependencies.** UXD-014, FIL, CAR, DEC. Phase: Core.

**Acceptance.** Every e-mail of the AE walks carries a kind with a template; no e-mail attaches a document; the e-mail record
of every walk (`docs/build/EMAILS.html` equivalent for AE) shows no country word outside typed values.

### UXD-016 · Reminders on the clock

**Purpose.** Each obligation reminds the party who acts, at set points before and after it is due, in hours or days as the
obligation counts.

**Who.** The party the obligation names (FIL).

**Today in the code.** `remindDue` and `sendDigests` (`server/src/core/registry.ts:556`, `559`) run on the worker's timers;
`PERIODS` (`lib/sila/periods.ts`) holds periods as data; reminders count days. Verdict: **generalise**.

**Mechanism.** The thresholds are FIL-029's (product settings in `periods.ts`, not UAE facts), and this item shows
them:

| Unit | Reminders (FIL-029) |
|---|---|
| hours | at half the period, 2 h before, at the time |
| days | 3 days before, 1 day before, on the day, then once a day while overdue or in grace |
| working days | the same as days, counted in the administration's calendar |

Each reminder is a notice (UXD-014) and, where the kind is `AT_ONCE`, an e-mail (UXD-015). A reminder is sent once per offset
(`once.ts`); one met, extended or waived stops its later reminders.

**Screens and controls.** None; the reminders' points are listed on the obligation's row on demand ("Reminders" / "التذكيرات").

**Edge cases.** An obligation created after one of its offsets (a deadline that is already 3 days away) sends only the later
ones. The worker down at an offset sends it once on return, marked late.

**Legal or authority basis.** Deadlines are RUL's; offsets are product settings.

**Size.** S. **Dependencies.** FIL (obligations), RUL (calendars), ARC (the worker). Phase: Core.

**Acceptance.** For every obligation of every walk, reminders fire at exactly FIL-029's thresholds for its unit and stop when it is met.

---

## D. Public pages, entry and account

### UXD-017 · The public site of the UAE deployment

**Purpose.** The UAE deployment's website says what Sila is and does, as plain product fact, for the people who use it in the
UAE.

**Who.** The public: importers, suppliers abroad, forwarders and NVOCCs, lines and agents, brokers, banks, customs and the
agencies.

**Today in the code.** `web/src/app/page.tsx` (home), `about`, `contact`, `faq`, four platform pages (`platform/shipment-files`,
`checks`, `security`, `ebl`), six solutions pages (`solutions/importers`, `exporters`, `logistics`, `brokers`, `banks`,
`government`), `privacy`, `terms`, `ebl-rulebook`; words in `site-words.ts` and the site components (about 405 strings, about 15
naming the country, outside the wording checks: `code-screens.md`); three languages (English, Arabic, Russian:
`components/i18n-provider.tsx:12`); `public.cjs` opens 20 pages in three languages. No public verify page (removed on the
owner's answer, `docs/audit/2/PLAN.md` B8.4). Verdict: **configure**.

**Mechanism.**
- `profiles/ae/site/words.ts` (ARC-003's site source) holds the AE site's words; the AE build draws the site from it. Two languages, English and Arabic; the
  language toggle shows two.
- Rules, from `CLAUDE.md` Design and SCOPE: the home page, the header and the footer name no country; the UAE appears only
  as product fact on detail pages; no market strategy ("first market", "starting with"), no comparison with any other country;
  the site describes the whole product, customs and the agencies included; jobs grouped by user, never by cargo, route or mode;
  one line per capability, a short paragraph per point on detail pages; no invented stories about example companies.
- **Facts the site states only once they are true**, each read from a deployment fact flag set by Sila admin with its
  evidence (UXD-051): "files the pre-loading data (MPCI)" only once NAIC has accredited Arkan Labs; an upload file for a
  customs system only once that system's specification is in and the file is built; "hosted in the UAE" never until it is
  (SCOPE §8: later); the security page states where data is held as the deployment's fact value.
- Pages and their one-line content (each line a site word):

| Route | English title | Arabic title | What it says |
|---|---|---|---|
| `/` | Sila | صلة | What Sila is; one line per capability: the shipment file, documents by link from their issuer, checks, the declaration sheet for each customs system, deposits and deadlines to their close, pre-loading filing, banks, customs' and the agencies' review before arrival |
| `/platform/shipment-files` | Shipment files | ملفات الشحنات | one file per shipment, its legs and several declarations; who owes what |
| `/platform/checks` | Checks | الفحوص | fixed rules on codes and confirmed fields, each citing its law |
| `/platform/security` | Security | الأمن | signatures, the record, where data is held (fact value) |
| `/platform/ebl` | Electronic bills of lading | بوالص الشحن الإلكترونية | built to DCSA's standards; used where the parties and the law allow (wording to confirm with a UAE lawyer) |
| `/solutions/importers` | Importers | المستوردون | jobs: open a file, get documents from suppliers, see what each emirate's customs needs, track deposits and attestation |
| `/solutions/exporters` | Suppliers abroad | المورّدون في الخارج | jobs: answer the order, send documents by link with no account |
| `/solutions/logistics` | Forwarders, lines and agents | وكلاء الشحن والخطوط والوكلاء الملاحيون | jobs: house bills, pre-loading filing, bonded moves between emirates, delivery orders recorded |
| `/solutions/brokers` | Customs brokers | المخلّصون الجمركيون | jobs: one desk across emirates, the sheet for each system, cards per emirate |
| `/solutions/banks` | Banks | البنوك | jobs: credits and collections on the same documents customs sees |
| `/solutions/government` | Customs and agencies | الجمارك والجهات الحكومية | jobs: each administration's pre-arrival desk, free; agencies' desks |
| `/about`, `/contact`, `/faq` | About · Contact · Questions | من نحن · تواصلوا معنا · الأسئلة | Arkan Labs; the contact the owner gives; questions of UAE users |
| `/privacy`, `/terms` | Privacy · Terms | الخصوصية · الشروط | UXD-018 |

- The eBL rulebook page (`/ebl-rulebook`) is not linked while the eBL is off in the AE build (SCOPE §6), and stays built.

**Screens and controls.** Header: logo, Platform (menu of four), Solutions (menu of six), Contact, "Sign in" / "تسجيل الدخول",
"Register" / "التسجيل", language toggle. Footer: the same links, privacy, terms, the entity. Contact page: a form with "Name" /
"الاسم", "Company" / "الشركة", "E-mail" / "البريد الإلكتروني", "Message" / "الرسالة", "Send" / "أرسلوا"; states: sending,
sent ("We'll answer by e-mail" / "سنردّ عليكم بالبريد الإلكتروني"), error (the field and why).

**Edge cases.** A visitor with Russian stored from another deployment's site reads English (the stored value has no page).

**Legal or authority basis.** CLAUDE.md Design and north-star copy rules; SCOPE §1, §6, §8, §10.

**Size.** M. **Dependencies.** UXD-018, UXD-021, UXD-051 (fact flags). Phase: Core.

**Acceptance.** `public.cjs` opens every page of the AE site in English and Arabic on a laptop and a phone with no layout
problem; a check over `profiles/ae/site/words.ts` finds no country name on the home page, header or footer and no other country's
name anywhere; every capability claim gated by a fact flag is absent while its flag is off.

### UXD-018 · Legal pages of the UAE deployment

**Purpose.** The privacy notice and the terms of the UAE deployment follow UAE law and say what is true of the service.

**Who.** Every user.

**Today in the code.** `web/src/app/privacy/page.tsx`, `terms/page.tsx`, `components/site/legal.tsx`; 714 lines of national law,
national courts and caps in another currency (`code-screens.md`); `privacy.md` claims Sila never sends personal details while
due diligence sends names to Wikidata, and lists a reader no longer in code (`code-server.md`). Verdict: **new** content on the
existing page shape.

**Mechanism.** The pages are drawn from per-deployment content files (`profiles/ae/site/legal.ts`, ARC-003), sections as data (heading, paragraphs),
versioned with a date; the account records which version a person accepted at registration (existing acceptance at
`/register`). Content written by a UAE lawyer: Arkan Labs as the operator; the Federal Decree-Law 45/2021 on personal data;
Federal Decree-Law 46/2021 on electronic transactions and trust services; the governing law and the courts; liability in AED;
the sub-processors as they are (hosting region, mail providers, due-diligence sources); retention as ARC-045 sets it (at least
the 5 years GCC Common Customs Law Art. 127 requires; the period is the owner's question in ARC).

**Screens and controls.** Each page: title, "Last updated {date}" / "آخر تحديث {date}", sections as headings; a printable
layout. Registration: "I accept the terms and the privacy notice" / "أوافق على الشروط وإشعار الخصوصية", required.

**Edge cases.** A new version: each seat is asked once at its next sign-in to read and accept; until then it acts as before
(the lawyer to confirm whether acceptance is required to keep acting).

**Legal or authority basis.** `docs/uae/research/legal.md` (PDPL, DL 46/2021, retention); text to confirm with a UAE lawyer.

**Size.** M (structure S; content and the lawyer's review). **Dependencies.** ARC (hosting facts). Phase: Core.

**Acceptance.** Every statement of fact on the pages that the product can check (hosting region, sub-processors, retention) is
read from the deployment's facts, not written; the lawyer's sign-off is recorded with the version.

### UXD-019 · Sign-in, account and the signing drawer

**Purpose.** People sign in, keep their account and sign acts, with no national identity button the UAE build cannot honour.

**Who.** Every seat; link parties sign with an e-mailed code.

**Today in the code.** Keycloak realm `sila` with an English and Arabic theme; the "Sign in with Kuwait Mobile ID" words in
`web/src/lib/i18n.ts:26–28, 128` and the simulated round trip in `components/sign-drawer.tsx:94, 148`; signatures by signing in
again (seats) or an e-mailed code (links) (`server/src/auth/signing.ts`); the account page with the time zone choice
(`lib/time-zone.ts`). Verdict: **configure**.

**Mechanism.** The national ID button and its words are not built in the AE build; UAE PASS sign-in, signing and eSeal are
later (SCOPE §8), and their place in the drawer is left as a method the drawer can list once ARC adds it. The account page's
zone shows "Asia/Dubai" by name from `Intl` when it is the device's.

**Screens and controls.**

| Screen | Control | English | Arabic | States |
|---|---|---|---|---|
| Sign-in | E-mail, Password, Sign in | E-mail · Password · Sign in | البريد الإلكتروني · كلمة المرور · تسجيل الدخول | wrong details: "The e-mail or password isn't right" / "البريد أو كلمة المرور غير صحيحة" |
| Sign-in | Forgot your password? | Forgot your password? | نسيتم كلمة المرور؟ | — |
| Signing drawer | the statement signed, Sign | Sign | وقّعوا | the seat signs in again; cancelled leaves nothing signed |
| Signing drawer (link) | Code, Send the code again, Sign | Code · Send the code again · Sign | الرمز · أعيدوا إرسال الرمز · وقّعوا | code wrong or expired: says which |
| Account | Language, Time zone, E-mail, Password, Sign out of every device | Language · Time zone · E-mail · Password · Sign out everywhere | اللغة · المنطقة الزمنية · البريد الإلكتروني · كلمة المرور · تسجيل الخروج من كل الأجهزة | — |

**Edge cases.** Dubai Customs Notice 10/2026 puts the signing of declarations in Dubai Trade under UAE PASS; that signing
happens in Dubai Trade, outside Sila, and Sila records the number the broker brings back (UXD-040).

**Legal or authority basis.** SCOPE §8 (UAE PASS later); Dubai Customs Notice 10/2026 (search result, Dubai Customs site).

**Size.** S. **Dependencies.** ARC (identity). Phase: Core.

**Acceptance.** No AE route or e-mail carries a national identity button or word of another country; every signed act in the
walks shows its signer and method in the record.

### UXD-020 · Registration and company papers, with codes and cards per emirate

**Purpose.** Importers, brokers and forwarders register with UAE papers, and keep an importer code or a card for each emirate
where they work, each with its expiry.

**Who.** Importers, customs brokers, forwarders and NVOCCs register; lines, agents, banks and suppliers join from links or
invitations, as today; Sila's reviewers verify (GOV).

**Today in the code.** `registerCompany` (`server/src/core/registry.ts:152`) takes `kind: "trading" | "broker"`, a commercial
registration, a city, one licence and one optional customs code; `setCustomsCode` (`registry.ts:398`) holds one code;
company papers `PAPER_TYPES` (`catalog.ts:164`) are national (KCCI, KPALIC); `papers-page.ts` lists the missing papers by
role; registration in `app/register/page.tsx` offers trading or broker. Verdict: **generalise**.

**Mechanism.**
- Registration kinds: Importer (trading, profile importer); Customs broker (broker); Freight forwarder or NVOCC (trading,
  profile forwarder). Each kind's papers come from GOV's verification rules; the screens list them by role.
- An importer code and a broker's clearing licence are held per administration (DEC): one row per administration, with the
  code, who issued it, valid until, and its state. A representative card is held per person per administration (UXD-042).
- Commands: `registerCompany` generalised (kind, trade licence number, licensing authority, emirate derived from it, TRN
  optional at sign-up); `addPaper` (`registry.ts:387`) for papers; DEC's `setCustomsCode` per administration (DEC-022) and `addCard` (DEC-021) hold the codes and cards.
  Rules: an importer's own people add its codes (DEC-022's rule `canSetCustomsCode`: the importer's own person, not left); a
  brokerage's admin adds cards for its people.
- States of a code or card: missing; added (awaiting Sila's check); verified; expiring (within the warn window, UXD-016);
  expired; suspended (recorded only on the administration's notice with its reference; Sila never decides it).

**Screens and controls.**

*Register (`/register`)*

| Field | English | Arabic | Rule |
|---|---|---|---|
| Kind | Importer · Customs broker · Freight forwarder or NVOCC | مستورد · مخلّص جمركي · وكيل شحن أو ناقل غير مشغّل للسفن | one, required; a link may fix it |
| Company name | Company name (as on the trade licence) | اسم الشركة (كما في الرخصة التجارية) | required |
| Trade licence number | Trade licence number | رقم الرخصة التجارية | required |
| Licensing authority | Licensing authority | جهة الترخيص | required; each emirate's licensing department and each free-zone authority (RUL list) |
| TRN | Tax Registration Number (TRN) | رقم التسجيل الضريبي | optional, 15 digits (format to confirm with FTA) |
| Person | Your name · Your role · Your e-mail | اسمكم · منصبكم · بريدكم الإلكتروني | required |
| Terms | I accept the terms and the privacy notice | أوافق على الشروط وإشعار الخصوصية | required |
| Button | Register | سجّلوا | disabled until required fields are in; error per field |

*Company papers (`/trade/papers`, `/broker/papers`)*: cards "To add" / "للإضافة" (missing papers by role), "With Sila" /
"لدى صلة" (awaiting check), "Verified" / "موثّقة"; a card "Importer codes" / "أكواد المستورد" (the administration's own name per
row) with one row per administration: code, "Valid until {date}", state badge (verified, expired, suspended); "Add another
emirate" / "أضيفوا إمارة أخرى" opens a form: Emirate (picker), Code, Valid until, the code's certificate (upload); "Renew" /
"جدّدوا" on an expiring row. Empty: "No codes yet. Add the code for each emirate where your goods are declared." / "لا أكواد بعد.
أضيفوا الكود لكل إمارة تُقدَّم فيها بياناتكم."

**Edge cases.** A code entered for an emirate the company already has: the form says so and offers "Replace" / "استبدلوا". A file
whose declaration needs a code the importer lacks shows the gap on the file and the broker's desk ("No importer code for
{admin}") with the action for the importer (UXD-043).

**Legal or authority basis.** `research/brokers.md` (codes per emirate: Dubai business code, Abu Dhabi via TAMM, Sharjah valid
one year, RAK needs its own; broker cards per emirate); SCOPE §5 (codes and cards per emirate and per person).

**Size.** M. **Dependencies.** DEC (identities), GOV (verification, papers per role), RUL (licensing authorities). Phase: Core.

**Acceptance.** Every registration kind passes through the live suite `account.cjs` in both languages; for every generated file,
the gap "no code for {admin}" shows exactly when the declaration's administration has no verified code for the importer.

### UXD-021 · Product shots from the UAE scenario

**Purpose.** The public site's pictures show the UAE product working, from the UAE scenario, with fictional companies.

**Who.** The public.

**Today in the code.** `/show` (`web/src/app/show/page.tsx`) and the shots script `web/scripts/shots.cjs`; the pictures show
another country's posts (`code-screens.md` risk 7). Verdict: **configure**.

**Mechanism.** The shots are taken from the UAE scenario's walk (UXD-056) at fixed steps: a bonded file Khor Fakkan to Jebel Ali
at its declaration step; the broker's sheet for Dubai's system; the deposits tab with an exit/entry certificate added; the
Sharjah pre-arrival desk; each in English and Arabic, laptop and phone. Company names are fictional and carry no story.

**Screens and controls.** `/show` lists the shots by user; no controls beyond the language toggle.

**Edge cases.** A shot whose screen changed is retaken by the script in the release run, never edited by hand.

**Legal or authority basis.** CLAUDE.md (no invented stories about example companies).

**Size.** S. **Dependencies.** UXD-056. Phase: Core.

**Acceptance.** Every shot on the AE site is the script's output from the current release's scenario.

---

## E. The trade workspace and the shipment file

### UXD-022 · Trade home: "Needs you" with deadlines across files

**Purpose.** The home screen leads with the one thing to do now, then everything else the company owes, across its files,
soonest first.

**Who.** Importer, forwarder or NVOCC, line or agent, supplier with an account, bank (trade workspace).

**Today in the code.** `needsYou` (`web/src/lib/sila/desk-card.ts:76`) feeds the home list and the navigation count
(`components/shell.tsx:56`), papers expiring are counted with it; `app/trade/page.tsx`. Verdict: **generalise**.

**Mechanism.** `needsYou` takes the company's obligations (FIL) and asks (documents, answers, orders, bills, delivery orders,
MPCI answers) and orders them: deadlines counted in hours first, by instant; then anything overdue; then what is asked of
the company; then day deadlines within their warn window; then papers expiring (codes, cards, the trade licence). The first
item is the lead card. No command of its own; each item's button runs its owner's command.

**Screens and controls.**

| Part | English | Arabic | States |
|---|---|---|---|
| Lead card | the item's title, its `DueLine`, its one button | — | absent when nothing is needed |
| List | Needs you | بانتظاركم | each row: what, the file number, `DueLine`, the button; overdue rows carry the badge |
| Empty | Nothing needed now | لا شيء مطلوب الآن | with "New shipment" where the company may open a file |
| Typical buttons | Send the documents · Record the attestation · Answer NAIC's request · Record the delivery order · Add the exit/entry certificate · Renew | أرسلوا المستندات · سجّلوا التصديق · أجيبوا عن طلب الجهة · سجّلوا إذن التسليم · أضيفوا شهادة الدخول والخروج · جدّدوا | the button opens the place on the file where it is done |

**Edge cases.** One file with five due items shows five rows, each its own; a hundred rows page as the existing group pages do.

**Legal or authority basis.** CLAUDE.md Design (lead with the one thing to do now).

**Size.** S. **Dependencies.** FIL (obligations), UXD-009, UXD-028. Phase: Core.

**Acceptance.** At every walk step, the home list of every trade seat equals the obligations and asks the rules give that
company, in the stated order, and its count equals the navigation badge.

### UXD-023 · Shipments list with regime, emirate and deadline filters

**Purpose.** The company finds any file by stage, regime, emirate or number, and sees what each one waits on.

**Who.** Trade workspace (every kind but a bank); the broker's "All files" is the same list (UXD-039).

**Today in the code.** `app/trade/shipments/page.tsx`; `fileList` (`web/src/lib/sila/list-page.ts:27`) with stage tabs
(`ListTab`, `list-page.ts:23`), `fileBadge` (`:66`), `fileRow` (`:83`). Verdict: **generalise**.

**Mechanism.** The tabs are FIL's derived stages plus "All" and "Archive" (closed and cancelled). Filters per UXD-013. Search
matches a file number, a bill of lading, a container, a seal or a declaration number recorded on any of the file's declarations.

**Screens and controls.**

| Control | English | Arabic | Notes |
|---|---|---|---|
| Tabs | All · {each stage} · Archive | الكل · {stage} · الأرشيف | each with its count |
| Search | Search by file, bill, container or declaration number | ابحثوا برقم الملف أو البوليصة أو الحاوية أو البيان | results across tabs |
| Emirate, Arriving in / Declared in, Regime | UXD-013 | UXD-013 | — |
| With open deposits | With open deposits | ذات تأمينات مفتوحة | a switch; count |
| Row | goods · file number · regime and route ("Bonded transfer · Khor Fakkan → Jebel Ali") · stage badge · next `DueLine` | — | opens the file |
| Empty | No shipments yet | لا شحنات بعد | with "New shipment" where allowed; "Nothing matches" / "لا شيء يطابق" under filters |

**Edge cases.** A file whose route has four legs shows its first and last posts and "+2" on the row; all legs on the file.

**Legal or authority basis.** —

**Size.** S. **Dependencies.** FIL (stages, legs), UXD-013. Phase: Core.

**Acceptance.** For every list state of the walks, each tab's count equals its rows and every file appears in exactly one stage
tab.

### UXD-024 · The new-file form: who opens, the regime, the legs

**Purpose.** An importer, its customs broker or a forwarder opens one file for one shipment, whatever the flow, and sees
before opening which declarations each emirate will need and who pays for the file.

**Who.** Importer (trade); customs broker for a client (broker); forwarder or NVOCC (trade). SCOPE §5: whoever opens it pays.

**Today in the code.** The form `components/sila/new-shipment.tsx` (664 lines) over the model `wizardModel`
(`web/src/lib/sila/wizard-page.ts:80`), steps `supplier`, `goods`, `deal`, `transport`, `broker` (`wizard-page.ts:29`);
answers kept in the browser until the file opens (`lib/drafts.ts`); `createShipment` (`server/src/core/registry.ts:158`) takes
one `post`, a `freeZone` flag whose meaning is the opposite of a UAE free-zone move (`code-screens.md` risk 3); only the
importer opens (`actions.ts:1112` `client_opens`; `shell.tsx:66`). Verdict: **generalise**.

**Mechanism.**
- Steps of the UAE form, in order: FIL-015's eight steps of `wizardModel`, each a `PageStep` of the form's model (the form lays
  them out and decides nothing; the labels are FIL-015's):

| Step | English | Arabic | Shown | Asks |
|---|---|---|---|---|
| 1 | Flow: What is this shipment? | ما نوع هذه الشحنة؟ | always | the flow (below); for a re-export, the file that brought the goods in |
| 2 | Owner: For which company? | لأي شركة؟ | when a broker or forwarder opens | the client: from the brokerage's appointed clients, or the forwarder's consignees, or invited by e-mail |
| 3 | Goods and parties | البضاعة والأطراف | always | lines in the 12-digit tariff (existing); the supplier (several as today), or the buyer abroad for a re-export, or the other company for a zone move; for a linked re-export, lines and quantities from the inbound file |
| 4 | Route | المسار | always | mode; the first post of entry or the origin zone; for a transfer or a zone move, each next post or zone ("Add a leg"); the end; the load; the carrier or forwarder; dates |
| 5 | Deal | الصفقة | import and bonded transfer with a seller abroad | Incoterm, payment, currency, value (existing); the seller's bank is not offered (SCOPE §5) |
| 6 | Clearance | التخليص | always | per declaration the route needs: its broker, or "We declare it ourselves" (UXD-032); the importer code; sharing with each administration |
| 7 | Deposits and guarantees | التأمينات والضمانات | only where a security is required | the kind of each security (FIL-008) |
| 8 | Review and open | المراجعة والفتح | always | the summary, the fee, "Open the file" |

- Flow choices (FIL-015, FIL-002), each with a one-line catalogue description; a free-zone move then asks its direction:

| Choice | English | Arabic |
|---|---|---|
| `import` | Import for home use | استيراد للاستهلاك المحلي |
| `bonded` | Bonded transfer between emirates | نقل بالعبور (الترانزيت) بين الإمارات (tc) |
| `reexport` | Re-export (also from a free zone) | إعادة التصدير |
| `zone` | Free-zone move: free zone to mainland, mainland to free zone, free zone to free zone | نقل بضائع المنطقة الحرة (tc): من المنطقة الحرة إلى السوق المحلي، من السوق المحلي إلى المنطقة الحرة، من منطقة حرة إلى منطقة حرة |

- As the route is answered, the form shows each leg with its administration and the declaration FIL and RUL derive for it,
  e.g. "Khor Fakkan Port · Sharjah: transit declaration" and "Jebel Ali Port · Dubai: bill of entry", and the documents the
  file will ask (existing preview of the checklist).
- The fee line: GOV's fee for the opener ("Opening this file is charged to {org}: {money}" / "يُحتسب فتح هذا الملف على {org}:
  {money}"), or "One of your {n} free files" / "ملف من ملفاتكم المجانية ({n})"; the price is data (AED 100 per file:
  SCOPE §9).
- Command: `createShipment`, generalised by FIL (flow and end, legs, declarations, `opener`, the importer when the opener is not
  it, clearance per declaration). Rule: FIL's `canOpenFile` in `policy.ts` (an importer's person; a brokerage's person for an
  importer that appointed it; a forwarder's person); the server runs the same rule.

**Screens and controls.** (beyond the existing fields)

| Control | English | Arabic | States |
|---|---|---|---|
| Regime cards | the seven choices | above | one chosen; changing it later in the form clears the route step |
| Linked file (re-export) | The file that brought the goods in | الملف الذي دخلت به البضاعة | a picker of the company's files where FIL's `canLinkEntry` holds (FIL-010); "Goods brought in before Sila" / "بضاعة دخلت قبل صلة" opens: Bill of entry number, Administration, Day |
| Client (broker or forwarder) | Importer | المستورد | a list of clients; "Add by e-mail" / "أضيفوا ببريده الإلكتروني"; a client not yet on Sila: the file waits for its acceptance (FIL) |
| First post | Post of entry | منفذ الدخول | the post picker (UXD-013) |
| Origin zone | Free zone | المنطقة الحرة | the zone picker, for a zone move |
| Next stop | Add a leg | أضيفوا مرحلة | adds a post or zone after the last; "Remove" / "احذفوا" on any leg not first |
| Destination | Post of clearance | منفذ التخليص | the last leg's post; for a transfer, in another administration than the first |
| Per declaration | Broker · We declare it ourselves | المخلّص · نقدّم البيان بأنفسنا | broker: the importer's appointed brokers with a card in that administration first; one without a card shows "No card for {admin} on Sila" and cannot be chosen there |
| Sharing | Share the file with {admin} before arrival | شاركوا الملف مع {admin} قبل الوصول | one switch per administration, on by default for the importer's choice (GOV's consent) |
| Open | Open the file | افتحوا الملف | disabled until every required step is answered: the reasons listed above it ("Choose the post of clearance", "Choose a broker for the Dubai declaration") |
| Top up (when billing is on) | Top up and open | اشحنوا الرصيد وافتحوا | when the balance is short (GOV) |

**Edge cases.**
- Both ends in one administration (Khor Fakkan to Sharjah's inland port): the form offers the import at the inland post with a
  bonded leg inside the administration, as RUL allows (a Sharjah bill of entry may be filed at any of its counters:
  `research/ports.md` §1).
- A route RUL marks as not allowed (a leg to a post that doesn't take the mode) is refused with the rule's reason.
- An importer without a code for an administration on its route: the step shows "No importer code for {admin}" with "Add it"
  for the importer, or the wait for it when another party opens (FIL decides whether the file may open first).
- A forwarder opens with the consignee's e-mail only: the importer is invited; the file is the forwarder's until the importer
  joins (FIL).

**Legal or authority basis.** SCOPE §3 (flows), §5 (who opens, who pays, self-clearance), §9; GCC Common Customs Law Art. 110
(self-clearance); duty at the first point of entry or under transit (`research/legal.md`).

**Size.** L (model and form, seven regimes, the leg builder, the clearance step per declaration, page models, the generated walks
over the new choices, the live suite `choices.cjs` extended).

**Dependencies.** FIL (flows, legs, declarations, `canOpenFile`), RUL (places, declarations per leg), DEC (cards, codes,
self-clearance), GOV (fee, consent), UXD-013. Phase: Core.

**Acceptance.** For every pair of the form's choices (regime × mode × opener × clearance, the walks' pairwise generator), the
form's model gives the same declarations and checklist the rules give the opened file; `choices.cjs` opens a file of every
regime from every opener in both languages.

### UXD-025 · The file view: header, stage, journey, tabs

**Purpose.** One screen for the whole file, for each party as it may see it: where it stands, the one thing to do now, and the
rest a tab away.

**Who.** The importer's side (importer, its brokers, the opener) in the full view; every other party sees the same file
through its own page (the request-link screen or its seat), as today.

**Today in the code.** `FileHeader` (`components/sila/file-view.tsx:83`): the file number, the goods, the stage badge (not to
government seats), the route line, the journey (`journey.ts:19`: opened, shipped, arrived, the declaration); three tabs
(`file-view.tsx:302`, `:899`): Overview, Documents, Customs; each tab drawn from its page model (`own-page.ts:38`
`ownFilePage`), which the walks read; old anchors mapped to tabs. Verdict: **generalise**.

**Mechanism.**
- Header: "Shipment file {ref}" / "ملف الشحنة {ref}"; the goods; the stage badge (FIL's derived stage, once per screen); the
  regime and route line ("Bonded transfer · Khor Fakkan → Sajaa → Jebel Ali"); the journey (UXD-026).
- Tabs: Overview, Documents, Customs, and Deposits and deadlines (shown when the file has any obligation or deposit and the
  reader acts on them: FIL's `canRecordObligation`). Each tab's count and tone: Documents (items still to come; bad when a check
  fails), Customs (questions open, lines with a bad code), Deposits and deadlines (overdue in bad, due soon in warn).
- Overview: the lead card (the one thing to do now, from the rules: `plan.ts` lead), the file's steps as a step list for its
  regime (FIL gives the steps; each finished one is one line: who, when, the reference), the route card (UXD-026), the parties,
  the dates, the bank card where the payment goes through banks.
- Status (FIL-031 derives `statusOf`, and names each in the catalogue): Preparing (with today's stages under it), In transit,
  At destination, Declared, Left the UAE, Proof of exit recorded, Released, Deadlines open, Closed, Cancelled.
- Actions in the header menu: "Messages" (with unread), "History" / "السجل", "Download the file record" / "نزّلوا سجل الملف"
  (UXD-057), "Open a re-export file" (UXD-030, where allowed), and "Close this file" / "أغلقوا هذا الملف" as today
  (`canClose`, `policy.ts:651`; it cancels or deletes a file not yet declared through `cancelShipment` or `deleteShipment`,
  `file-view.tsx:453`, `:797`) before filing. After filing, closing is FIL-032's: when nothing is open, the lead step is
  "Close the file" (`closeFile`, rule `canCloseFile`); otherwise "Close with items open" in the header menu, with a reason and
  the open items listed.

**Screens and controls.** As above; anchors `#overview`, `#documents`, `#customs`, `#deadlines`, and each card's anchor
(`#route`, `#decl-{id}`, `#deposit-{id}`) so notices open the place to act.

**Edge cases.** A party that sees only part of the file (the line) has no Customs or Deposits tab: those cards are not built for
it. A file waiting for its importer to accept (opened by a broker or forwarder) leads with "Waiting for {org} to accept" and its
reminder.

**Legal or authority basis.** CLAUDE.md Design; SCOPE §6 (the file extended to legs, regimes, several declarations).

**Size.** L. **Dependencies.** FIL, UXD-026–UXD-029, UXD-057. Phase: Core.

**Acceptance.** At every step of every walk, every party's page model shows the stage once, the lead card exactly when the rules
give it a lead, and a tab only when the reader may act on or read its content; the tab counts equal their contents.

### UXD-026 · Legs on the file

**Purpose.** The file shows the shipment's route as its legs, each with its post, its administration, its means, its seals and
the declaration that covers it, and records each departure and arrival.

**Who.** Importer, broker, forwarder or carrier for its leg; customs sees its own legs (UXD-046).

**Today in the code.** One post per file (`post` is a database column; the place check requires the port of discharge to equal
the file's post: `code-core.md` risk 1); `RouteLine` and `Journey` in `file-view.tsx:96–100`. Verdict: **new**.

**Mechanism.**
- FIL's `legs[]`: from (post or zone), to (post or zone), means (sea, air, road under bond, rail), carrier or haulier, vessel or
  truck, seal numbers and any tracking device number, the declaration that covers it, departed and arrived (who, when,
  reference), state.
- Commands (FIL-004): `recordLegDeparted`, `recordLegArrived`, `recordLegAcquitted`, `recordSeals`, `changeLeg`, `addLeg`; each with its rule in `policy.ts`
  (the carrier, haulier or forwarder for its own leg; the importer's side for any leg; never customs, which records its own acts
  in its system).
- The journey becomes the legs' milestones: Opened · Shipped · Discharged at {post} · Arrived at {post} for each later leg ·
  Declared at {admin} · Released · Closed; a stage not yet happened is named as a step ("Arrives"), never as a status.

**Screens and controls.**

*Route card (Overview, `#route`)*: a step list, one step per leg.

| Part or control | English | Arabic | States and rule |
|---|---|---|---|
| Leg heading | {from} → {to} | {from} ← {to} drawn in reading order | — |
| Leg line | by sea · by road under bond · by rail · by air; carrier; declaration ("Transit declaration · Sharjah Customs") | بحراً · براً تحت العبور · بالسكك الحديدية · جواً | done leg: one line (departed · arrived · reference) |
| Seals | Seals | الأختام | the numbers as `code` values; "Add seal numbers" / "أضيفوا أرقام الأختام" |
| Record departure | Record departure | سجّلوا المغادرة | fields: day and time, vessel and voyage or truck plate, seals; disabled before the leg's declaration is filed where RUL requires it ("The transit declaration isn't filed yet") |
| Record arrival | Record arrival | سجّلوا الوصول | fields: day and time, post (fixed to the leg's), reference |
| Change the destination | Change the destination | غيّروا الوجهة | only before the leg's declaration is filed; starts the line's amendment (CAR) |
| Add a leg | Add a leg | أضيفوا مرحلة | before the last leg departs |

**Edge cases.** A double-bonded move (Khor Fakkan to Sajaa, then to Jebel Ali: `research/ports.md` §1) is three legs on one file;
a box moved to Sajaa at the terminal's order because it sat more than 3 days (`research/brokers.md`, Sharjah) is a leg added by
the importer's side with the terminal's reference. A leg departed with no seal where RUL requires one shows the gap as a flag.

**Legal or authority basis.** Constitution Art. 11 and duty at the first point of entry or under transit with guarantee and seals
(`research/legal.md`); Dubai Customs Notices 03/2026 (bonded transfer from Khor Fakkan or Fujairah to Jebel Ali) and 05/2026
(transit period 90 days); ICP truck tracking for transit cargo (Cabinet Resolution 95/2021, `research/air-land.md`).

**Size.** L (route card, journey over legs, five commands' screens, walks over two- to four-leg routes).

**Dependencies.** FIL (legs and their commands), CAR (amendments), RUL (seal and tracking rules), UXD-013. Phase: Core.

**Acceptance.** For every generated route, the route card lists every leg in order with its declaration, the journey's
milestones match the legs' recorded acts, and the leg actions are offered exactly to the parties FIL's rules allow.

### UXD-027 · Several declarations on one file (the Customs tab)

**Purpose.** Each declaration the file needs, in each administration, is one card with its own steps, values, number and
sharing, in the order of the legs.

**Who.** Importer, its brokers, the opener (the importer alone decides sharing); customs reads its own in its pack.

**Today in the code.** One declaration per file with a linear state (not ready → draft → approved → filed → audited → released:
`research/22_FUNCTIONAL_SPEC.md` §5); the Customs tab holds goods, duty and questions (`file-view.tsx:899`); sharing to the one
customs by `setShared` (`registry.ts:197`). Verdict: **new**.

**Mechanism.**
- FIL's `declarations[]`, each with its administration, post, kind (bill of entry, transit declaration, re-export declaration,
  zone entry or exit as RUL names them), declarant, profile (DEC), state, number, values (RUL's tax engine: customs value, 5%
  duty, 5% VAT with the TRN and the reverse charge where it applies, excise, fees, the deposit or guarantee).
- Sharing per administration: GOV's consent command (`setShared` generalised to `{ admin, on }`), rule: the importer's person
  (as `canSetMandateSharing` today).
- Questions an administration asks sit under its declaration's card.

**Screens and controls.**

*Customs tab*: first the goods card (once per file: lines, codes, origin, preference claims, bad codes flagged), then one card
per declaration, then questions not tied to a declaration.

| Part or control | English | Arabic | States |
|---|---|---|---|
| Card title | {declaration kind} · {admin} | {declaration kind} · {admin} | — |
| Card line | {post} · {system} · declared by {org} | — | — |
| Status | Not ready · Draft · Approved · Filed · Released · Arrival endorsed · Closed (FIL's names) | لم يكتمل · مسودة · معتمد · مقدَّم · أُفرج عنها · أُشِّر بالوصول (tc) · مغلق | one badge per card |
| Steps | Prepare · Approve and sign · File in {system} · Record the number · {Released or Arrival endorsed} | الإعداد · الاعتماد والتوقيع · التقديم في {system} · تسجيل الرقم · … | the step list; finished steps one line |
| Values | Customs value · Duty · VAT · Excise · Deposit · Fees | القيمة الجمركية · الرسوم الجمركية · ضريبة القيمة المضافة · الضريبة الانتقائية · التأمين · الرسوم | amounts in AED; "Reverse charge (TRN {trn})" on the VAT line where it applies; open on demand |
| Open the sheet | Open the declaration sheet | افتحوا ورقة البيان | to the declarant; others "Prepared by {org}" |
| Sharing line | Shared with {admin} since {date} · Not shared with {admin} | مشارك مع {admin} منذ {date} · غير مشارك مع {admin} | — |
| Share or withdraw | Share with {admin} · Withdraw access | شاركوا مع {admin} · اسحبوا الإذن بالاطلاع | the importer only; withdrawing after filing is refused with the reason (GOV) |
| Questions | Questions from {admin} | أسئلة {admin} | "Answer" / "أجيبوا" (existing `answerQuestion`) |

**Edge cases.** A declaration RUL adds after opening (the destination changed) appears as a new card with "Added {date}"; one
no longer needed is struck from the plan with its reason, never deleted from the record.

**Legal or authority basis.** SCOPE §6 (several declarations per file; one profile per emirate's system); GCC Common Customs
Law Arts. 47–49 (the declaration, no amendment after registration).

**Size.** M. **Dependencies.** FIL, DEC (profiles, the sheet), GOV (consent, questions), RUL (taxes), UXD-040. Phase: Core.

**Acceptance.** For every generated file, the Customs tab lists exactly FIL's declarations in leg order, each with one status
and the actions DEC's and GOV's rules allow the reader.

### UXD-028 · Deposits and deadlines: the file's tab and the cross-file screen

**Purpose.** Everything that follows the declaration until the file closes, in one place: each deadline with its count, each
deposit and guarantee from lodging to refund or release, each recorded with the authority's reference.

**Who.** Importer, its brokers, the opener (FIL's `canRecordObligation`, `canRecordSecurity`); a bank that issued a guarantee sees its own row.

**Today in the code.** Sila stopped at the declaration (ADR 0024; `env.ts:77` `afterFiling` off); `ending.ts` records steps after
filing with a reference (`RECORDED` at `ending.ts:59`, `endingOf` at `:71`) and `after-filing.tsx` draws them; the shipping
guarantee's lifecycle exists for banks (`recordGuarantee`, `returnGuarantee`). Verdict: **new** screens on the `RECORDED`
pattern.

**Mechanism.**
- FIL's `obligations[]` and the deposit ledger (append-only, into the ledger ARC keeps): kinds invoice attestation, supporting
  documents, exit proof, transit closure, deposit refund, guarantee release, extension, fine; each with its due (UXD-009).
- Each record is the authority's act as the trader brings it back: an authority reference is required on every record (the
  field "Reference from {admin}"; for MOFA, the attestation reference). Sila never shows itself granting a refund, an
  extension or a release.
- Commands are FIL's (`recordObligation` for the attestation, the exit or arrival proof and every other after-filing step;
  `recordSecurityLodged`, `recordRefundClaimed`, `recordRefunded`, `recordSecurityForfeited`, `recordSecurityReleased`;
  `recordExtension`, `recordPenalty`), each with its rule in `policy.ts`; each writes a history line, an audit
  entry and, for money, a ledger entry.

**Screens and controls.**

*The file's tab (`#deadlines`)*

| Section | Content | Controls |
|---|---|---|
| Deadlines / المواعيد | rows soonest first: the obligation (typed: "Invoice attestation · invoice {code}", "Supporting documents for {admin}", "Exit proof for {declaration}", "Transit to close at {post}"), the administration, `DueLine`, state | the row's action (table below); met rows collapse to one line |
| Deposits and guarantees / التأمينات والضمانات | a ledger table: Day · Entry · Administration · Reference · Amount · Held | "Record the deposit" / "سجّلوا التأمين" for the declarant; a total "AED {x} held" once |
| Evidence / الإثباتات | the exit/entry certificates and attestations on the file, by their library names | open, new version |

| Obligation | Button (English / Arabic) | Fields | Rule (FIL) |
|---|---|---|---|
| Invoice attestation | Record the attestation / سجّلوا التصديق | the invoice (those at or over RUL's threshold), attestation reference, day, fee paid | `canRecordObligation` (`recordObligation`, FIL-026) |
| Supporting documents | Send the documents / أرسلوا المستندات | opens the Documents tab rows due after filing | each document's owner |
| Exit proof | Add the exit/entry certificate / أضيفوا شهادة الدخول والخروج | upload, certificate number, issuing administration and post, day of exit | `canRecordObligation` (`recordObligation`, FIL-028) |
| Transit closure | Record the arrival endorsement / سجّلوا تأشير الوصول (tc) | receiving post, reference, day | `canRecordAcquittal` (`recordLegAcquitted`, FIL-004) |
| Refund claim | Record the refund claim / سجّلوا مطالبة الاسترداد | claim number, day | `canRecordSecurity` (`recordRefundClaimed`, FIL-008) |
| Refund | Record the refund / سجّلوا الاسترداد | amount refunded, any deduction, reference, day | `canRecordSecurity` (`recordRefunded`) |
| Forfeit | Record the forfeit / سجّلوا مصادرة التأمين (tc) | amount, reference | `canRecordSecurity` (`recordSecurityForfeited`) |
| Extension | Record an extension / سجّلوا التمديد | new due, reference | `canRecordObligation` (`recordExtension`, FIL-006) |
| Fine | Record a fine / سجّلوا الغرامة | amount, reference | `canRecordObligation` (`recordPenalty`, FIL-006) |
| Guarantee release | Record the release / سجّلوا الإفراج عن الضمان | reference, day | `canRecordSecurity`, and the issuing bank (`recordSecurityReleased`, FIL-008) |

States: open; due soon (warn tone, text); overdue (badge "Overdue"); met (one line: who · day · reference); closed with a fine;
refunded (badge); forfeited (badge). An action whose prerequisite is missing is disabled with the reason ("Add the exit/entry
certificate first").

*Cross-file screen (`/trade/deadlines`, `/broker/deadlines`)*

| Control | English | Arabic |
|---|---|---|
| Summary line | {n} overdue · {n} due within 7 days · AED {x} held in {n} deposits | {n} متأخرة · {n} تستحق خلال 7 أيام · {x} درهم في {n} تأمينات |
| Filters | Emirate · Kind · Due (Overdue, Today, Next 7 days, Next 30 days, All) · State (Open, Met) | الإمارة · النوع · الموعد · الحالة |
| Rows | file · obligation · administration · `DueLine` · amount · action | — |
| Empty | No deposits or deadlines open | لا تأمينات أو مواعيد مفتوحة |

**Edge cases.** A deposit lodged as a documentary guarantee instead of cash (RAK Circular 4/2026) is a guarantee row, released,
never refunded. A deduction for a late claim (Dubai's 10% to 50% tiers, unconfirmed in the research) is recorded as the
authority states it, never computed by Sila. A claim refused by the authority: "Record the refusal" with its reference, the
deposit stays held or becomes forfeited as the authority says.

**Legal or authority basis.** SCOPE §4; `research/free-zones.md` §1, §3, §7 (5% deposit, exit/entry certificate, Dubai CN 18
45 days plus 45 with a fine, RAK 30 days, Sharjah one month and 6 months); `research/brokers.md` (MOFA AED 150 at AED 10,000
or more within 14 days; Dubai supporting documents within 30 days).

**Size.** L (tab, ledger table, ten record forms, the cross-file screen and its filters, page models, walks over every obligation
kind's states).

**Dependencies.** FIL (obligations, ledger, commands), RUL (deadlines, thresholds), ARC (ledger), UXD-009, UXD-016. Phase: Core.

**Acceptance.** For every obligation in every walk, its row shows the state the rules give, its action is offered exactly to the
parties FIL allows, every record carries an authority reference, and the "held" total equals the ledger's sum per
administration.

### UXD-029 · The Documents tab for the UAE

**Purpose.** The file's checklist asks each document of the party that issues it, when it is due on this route, reads it by OCR
and fixed rules, checks it, and shows only what needs attention.

**Who.** Every party, as each may see (`view.ts` `seesDoc`).

**Today in the code.** The checklist (`components/sila/checklist.tsx`), checks (`checks.tsx`), add a document
(`add-document.tsx`), versions, release and routing; items move to submit → in review → checked or needs correction; the
sender confirms low-confidence fields; due milestones in days (`code-workflows.md`). Verdict: **generalise**.

**Mechanism.**
- With several declarations, rows group under "For the {declaration} at {admin}" / "لـ{declaration} لدى {admin}"; a document
  used by more than one declaration shows once, under the first.
- Due milestones per leg (FIL): before loading (MPCI data), before arrival at the post of entry, before the declaration at the
  post of clearance, within N days after filing (Dubai's supporting documents); each row's `DueLine`.
- An invoice at or over RUL's MOFA threshold adds its attestation as an obligation (UXD-028), with a row link "Attestation due
  {due}".
- Origin proof follows the agreement claimed (GCC, GAFTA, the CEPAs: RUL): the row names the agreement as a typed value.
- Reading is OCR and fixed rules; every value read with low confidence waits for its sender to confirm (existing). AI reading is
  later (SCOPE §8) and has no screen here.

**Screens and controls.**

| Control | English | Arabic | States |
|---|---|---|---|
| Row | the document's library name · from {org} · `DueLine` | — | To come (لم يصل بعد) · To confirm (للتأكيد) · Checked (badge) · Needs correction (badge) · Not needed (struck, with why) |
| Request | Request | اطلبوا | from the party that issues it; by link if not on Sila |
| Remind | Remind | ذكّروا | once a day at most per row (existing limit) |
| Upload | Upload | ارفعوا | file types sniffed, active PDFs refused (existing) |
| Confirm the values | Confirm the values | أكّدوا القيم | the sender only |
| New version | New version | نسخة جديدة | the sender; the earlier stays on the record |
| Return for correction | Return for correction | أعيدوا للتصحيح | the broker, with the reason |
| Send to | Send to | أرسلوا إلى | the parties allowed (`sendTargets`) |
| Add a document | Add a document | أضيفوا مستنداً | any library document (existing RUN-004) |
| Checks | Checks · {n} to look at | الفحوص · {n} للمراجعة | refusals and flags, each citing its law; passing checks on demand ("Show all checks" / "اعرضوا كل الفحوص") |

**Edge cases.** The same certificate of origin serving a transit and a later bill of entry is one document, two uses. A document
the receiving administration asks for that the first did not (a question) is a row added by the question (existing).

**Legal or authority basis.** GCC Common Customs Law Arts. 26–27 (the original invoice, or an undertaking within 90 days);
`research/brokers.md` (MOFA); SCOPE §6 (reading and checks), §8 (OCR now, AI later).

**Size.** M. **Dependencies.** FIL (milestones per leg), RUL (requirements per administration and regime), UXD-004. Phase: Core.

**Acceptance.** For every generated file, the checklist equals the rules' requirements for its regime, legs and declarations,
each row in its group with its due; the walks' screen checks pass for every party at every step.

### UXD-030 · The re-export file, linked to the file that brought the goods in

**Purpose.** A re-export is its own file, opened from or linked to the inbound file, so the goods, the deposit and the exit proof
connect.

**Who.** Whoever opens the re-export file (importer, its broker, a forwarder); it pays for it (SCOPE §9).

**Today in the code.** No re-export (`code-workflows.md` "Not possible"). Verdict: **new**.

**Mechanism.** FIL's `links` (`linkEntry`, FIL-010) and its rule `canLinkEntry` (goods in a free zone, a bonded store, or after
import). The re-export file's lines come from the inbound file with the quantities still available (FIL); goods brought in before
Sila are linked by the inbound bill of entry's number, administration and day.

**Screens and controls.**

| Where | Control | English | Arabic | States |
|---|---|---|---|---|
| Inbound file, header menu | Open a re-export file | Open a re-export file | افتحوا ملف إعادة تصدير | where `canLinkEntry` holds; opens the form at its first step (Flow) with the link fixed |
| Both files, Overview | Linked files card | Brought in on {file} · Re-exported on {file} | دخلت بالملف {file} · أُعيد تصديرها بالملف {file} | each with the lines and quantities; "{n} of {m} still to re-export" |
| Re-export form, Goods | Quantities | Quantity to re-export | الكمية المعاد تصديرها | at most what is available; over it: "More than the {n} still in {zone or store}" |

**Edge cases.** Two re-export files from one inbound file share its quantities; the second shows the first's. A re-export
cancelled returns its quantities.

**Legal or authority basis.** SCOPE §3 (re-export, proof of exit, deposit refunded), §9 (its own file, linked).

**Size.** M. **Dependencies.** FIL, UXD-024, UXD-028. Phase: Core.

**Acceptance.** For every linked pair in the walks, the available quantity on the inbound file equals its lines less every live
re-export's, and each file's card names the other.

### UXD-031 · Free-zone moves on screen

**Purpose.** Moves between a free zone and the mainland, between free zones (across emirates too), and from a free zone to
re-export run on the same file, with the zone named on each leg and its deposit and closure tracked.

**Who.** As for any file; a free-zone company is a trading company in the UAE.

**Today in the code.** A `freeZone` flag on `createShipment` meaning a supplier's free zone abroad (`registry.ts:158`;
`code-screens.md` risk 3); the free-zone rule treats free-zone goods as foreign (`code-core.md` risk 5: a rule to reverse).
Verdict: **new** screens; the mechanism is FIL's and RUL's.

**Mechanism.** The regime choices of UXD-024 with the zone picker; legs from a zone's gate to a post or another zone; the
declarations, deposits, VAT treatment (designated zones) and closure RUL and FIL give; the screens of UXD-025 to UXD-028
unchanged. The zone shows on the route line ("Jebel Ali Free Zone → Ras Al Khaimah Economic Zone").

**Screens and controls.** As UXD-024 to UXD-028, plus on a zone-to-zone file the obligation "Entry certificate from {zone}" /
"شهادة الدخول من {zone}" (tc) with "Add the entry certificate" / "أضيفوا شهادة الدخول".

**Edge cases.** A move from a free zone to the mainland in the same emirate has one declaration and no deposit, as RUL says
(SCOPE §6: a domestic regime).

**Legal or authority basis.** SCOPE §3, §6 ("free-zone goods moving to the mainland are a domestic regime"); `research/free-zones.md`
§7 flow table.

**Size.** M. **Dependencies.** FIL, RUL, UXD-024–UXD-028. Phase: Core.

**Acceptance.** For each of the four zone flows in the walks, the file shows its zone legs, declarations and obligations as the
rules give them, on every party's screen.

### UXD-032 · Self-clearance by the importer

**Purpose.** An importer may declare its own goods without a broker; it then prepares, approves and records the declaration
from the same sheet a broker uses.

**Who.** Importer (trade workspace), for a declaration in an administration where it holds a verified code and has a person who
may sign (DEC).

**Today in the code.** A broker is always required (`code-workflows.md` assumption 7); the sheet is broker-only
(`prepareDeclaration`, `approveDeclaration`, `recordFiled`: `registry.ts:342–345`, `ws: ["broker"]`). Verdict: **new** (the
sheet is reused).

**Mechanism.** DEC's rule `selfDeclares` (DEC-018) and the commands taking `ws: ["broker", "trade"]` for a self-cleared declaration; the
importer's sheet at `/trade/declaration?id={file}&decl={declaration}` is the broker's sheet model (UXD-040) with the
importer's person as signer.

**Screens and controls.** In the form's clearance step: "We declare it ourselves" / "نقدّم البيان بأنفسنا" per declaration,
disabled with the reason where the rule fails ("No verified importer code for {admin}"). On the Customs tab card: "Declared by
{org}". Before approval: "Appoint a broker for this declaration" / "فوّضوا مخلّصاً لهذا البيان".

**Edge cases.** An importer that chose self-clearance and is then asked by the administration to use a broker records the
change by appointing one; the sheet's draft carries over.

**Legal or authority basis.** GCC Common Customs Law Art. 110 (owners may declare their own goods); SCOPE §5; Sharjah allows
self-clearing at the counter (`research/brokers.md`).

**Size.** M. **Dependencies.** DEC, UXD-040. Phase: Core.

**Acceptance.** For every generated file with a self-cleared declaration, the importer's sheet passes the same page checks as
the broker's, and no broker action is offered on it.

### UXD-033 · Bank screens for the UAE

**Purpose.** The importer's bank works on the same documents customs sees, under the rules of each instrument, in AED.

**Who.** The importer's bank as issuing or collecting bank; the importer.

**Today in the code.** The bank set and bank space (`components/sila/bank-set.tsx`, `bank-space.tsx`, `bank-acts.tsx`); credits
under UCP 600 and eUCP, collections under URC 522, trust receipts, Murabaha, shipping guarantees; a reference required on every
bank act; the bank list `KW_BANKS` (`lib/sila/banks.ts:12`); no country wording in the bank screens (`code-screens.md` A).
Verdict: **configure**.

**Mechanism.** The UAE bank list is GOV's data; the seller's bank (advising, confirming, negotiating) is not offered in the AE
build (SCOPE §5); amounts in AED (UXD-010); the words are the glossary's banking terms (unchanged ICC terms).

**Screens and controls.** Unchanged, with the bank picker listing UAE banks ("Your bank" / "بنككم"), and no "Supplier's bank"
choice.

**Edge cases.** A credit whose terms name a seller's bank: it is recorded as named on the credit, with no acts for it.

**Legal or authority basis.** SCOPE §5 (the existing bank set stays; the seller's bank set aside); UCP 600, URC 522.

**Size.** S. **Dependencies.** GOV (banks). Phase: Core.

**Acceptance.** The existing bank walks (`everyone-ebl-credit.cjs`, `credit-draws.cjs`, `payments.cjs`) pass in the AE build
in both languages, with no seller's-bank act offered.

### UXD-034 · Partners, messages, sent and received, settings and billing

**Purpose.** The company keeps its partners, its conversations, its document history, its team and its billing in one place.

**Who.** Trade and broker workspaces.

**Today in the code.** `app/trade/partners`, `messages` (`components/sila/messages.tsx`), `documents`, `settings`
(`lib/sila/settings-page.ts`: billing, verification, team); billing with a balance topped up through Tap (KNET or a card) and
the words "KNET" (`billing-ui.ts:11`, catalogue `billing.paidKnet`); `toppedUp` takes `method: "knet" | "card"`
(`registry.ts:400`). Verdict: **configure**.

**Mechanism.** Billing is GOV's: one fee per file charged to whoever opens it, any free files, the balance, top-ups in AED by
card and Apple Pay where Tap confirms it (GOV-034; KNET is not offered in the AE build), tax invoices and receipts (GOV-038); the MPCI charge per bill to the filing forwarder (UXD-036). The screens
show the fee and the balance; no screen computes a price.

**Screens and controls.**

| Screen | Control | English | Arabic | States |
|---|---|---|---|---|
| Settings · Billing | Balance | Balance | الرصيد | AED, 2 decimals |
| | Top up | Top up | اشحنوا الرصيد | card or Apple Pay through the gateway (GOV-034); sandbox simulation (`/pay/simulated`) |
| | Charges | Files opened · Pre-loading filings | الملفات المفتوحة · بيانات ما قبل التحميل | rows: day, file or bill, amount, reference |
| | Receipts | Receipts | الإيصالات | download each (GOV decides their content) |
| Partners | Tabs | Suppliers · Customers abroad · Forwarders · Brokers | المورّدون · العملاء في الخارج · وكلاء الشحن · المخلّصون | from the company's files; no public directory |
| Messages | Folders by file | {file} · {org} | — | unread counts |

**Edge cases.** A file opened by a broker for a client is on the broker's charges, never the client's.

**Legal or authority basis.** SCOPE §9.

**Size.** M. **Dependencies.** GOV (billing, payments). Phase: Core.

**Acceptance.** For every opener in the walks, the file's charge falls on the opener's account and nowhere else; `payments.cjs`
passes in the AE build with card only.

---

## F. Carriage

### UXD-035 · The forwarder's and NVOCC's workspace

**Purpose.** A forwarder or NVOCC works its files in one place: those it opened (and pays for), those it is named on, its house
bills, its pre-loading filings and the bonded moves it carries.

**Who.** Forwarder or NVOCC (trading company, profile forwarder), in the trade workspace.

**Today in the code.** The profile exists; a forwarder works from request links or its account (`components/sila/party-screen.tsx:79`),
issues house bills and bills of lading (`policy.ts:177` `issuesEbl`), hands documents over (`canHandOver`, `policy.ts:475`), and
cannot open a file (`actions.ts:1112`). Verdict: **generalise**.

**Mechanism.** FIL's `canOpenFile` admits the forwarder; on a file it opened, the forwarder reads the importer's side view (FIL
decides which parts it acts on: legs, documents it collects, obligations of a bonded move it carries); on a file it is named on,
it keeps its party page as today. CAR gives the house bills and MPCI filings.

**Screens and controls.** Navigation per UXD-012 (with "Pre-loading filings" and "Deposits and deadlines"). The Shipments list
adds a two-way choice "Opened by you · Named on" / "فتحتموها · مذكورون فيها". Home leads with MPCI answers and hour deadlines.
Partners lists consignees ("Consignees" / "المرسل إليهم").

**Edge cases.** A forwarder named on a file another forwarder opened sees only its own part; it can't open a second file for the
same bill (FIL refuses a bill already on a live file, as `recordFiled` refuses a duplicate declaration number today).

**Legal or authority basis.** SCOPE §2, §5 (forwarders and NVOCCs in the core; a forwarder may open a file).

**Size.** M. **Dependencies.** FIL, CAR, UXD-024, UXD-036. Phase: Core.

**Acceptance.** For every generated file opened by a forwarder, its screens show the full file to it, and none of another
forwarder's private items.

### UXD-036 · Pre-loading filing (MPCI) screens

**Purpose.** The forwarder files each bill's pre-loading data from the shipment file before its deadline, sees NAIC's answer and
acts on it, and the people on the file see what NAIC said.

**Who.** Forwarder or NVOCC that files (CAR rules `canPrepareMpci`, `canFileMpci`); the importer's side and the line read the status.

**Today in the code.** The bill-of-lading form holds the data; `wco.ts` maps the EDIFACT code lists (`code-core.md` D); no filing,
no status. Verdict: **new** (screens; the mechanism and the exchange are CAR's).

**Mechanism (CAR's, as these screens assume it).** One filing per bill (house, direct or master), with its due (24 hours before
loading for a house or direct bill, 6 hours for a master), its data drawn from the bill and the file, its transport state (draft,
queued, sent, received or refused by CONTRL, unsure: CAR-014, CAR-015), then NAIC's CUSRES status (ACT, ACW, RFI, DNL, PSF, EXP:
CAR-016), NAIC's reference, its answers, the cascade (a do-not-load
on a house bill cascades to its master; a request for information on a master does not cascade down), and the charge per bill
(GOV-037; US$15, AED 55, SCOPE §9). Until Arkan Labs is accredited, the forwarder files through its provider and records that
provider's reference here (CAR's `recordFiledElsewhere`, CAR-026); once accredited (CAR-007's `recordAccreditation`, shown as a fact flag in Sila admin, UXD-051), "Submit to NAIC" is offered.

**Screens and controls.**

*List (`/trade/mpci`)*

| Control | English | Arabic | Notes |
|---|---|---|---|
| Tabs | To file · Waiting for NAIC · Request for information · Do not load · Assessment complete · All | للإيداع · بانتظار الجهة · طلب معلومات · عدم التحميل · اكتمل التقييم · الكل (tc) | counts; "Request for information" and "Do not load" in bad tone |
| Row | bill (house or master) and number · vessel and voyage · port of loading · loading time · `DueLine` · status badge · file | — | opens the filing sheet |
| Filters | Vessel · Port of loading · Due | السفينة · ميناء التحميل · الموعد | — |
| Empty | Nothing to file | لا شيء للإيداع | — |

*Filing sheet (`/trade/mpci?bill={id}`)*: where it stands (status, due, reference); what is missing or invalid, listed first;
then the data by section, each field with its source document and check: Bill; Parties (shipper, consignee, notify, with the
7-character party IDs where NAIC uses them: `research/pains.md`); Goods (description and codes as NAIC's specification
asks); Packages and weights; Containers and seals; Ports and dates.

| Control | English | Arabic | States |
|---|---|---|---|
| Check the data | Check the data | افحصوا البيانات | runs NAIC's field rules as fixed rules (CAR); lists each failure with the field |
| Submit | Submit to NAIC | أرسلوا إلى {authority} | only once accredited; disabled with the reason while a check fails; then "Submitted {time}" |
| Record the filing | Record the filing made through another provider | سجّلوا الإيداع المقدَّم عبر مزوّد آخر | before accreditation, or when Sila cannot send before a cut-off: provider's name, reference, time (`recordFiledElsewhere`, CAR-026); Sila then never sends that bill. NAIC's answers reach Sila only through its own exchange (`recordAuthorityAnswer`, subject kinds `mpci.control` and `mpci.response`: ARC-016, CAR-015, CAR-016) |
| Answer the request | Answer the request | أجيبوا عن الطلب | on a request for information: corrected data or a document, then submit again |
| Amend | Amend the filing | عدّلوا الإيداع | before loading, as NAIC allows (CAR) |
| Charge line | {amount} per bill, charged to {org} | — | GOV-037's fee (US$15, AED 55) |

Statuses as NAIC names them (BSD v1.0): Assessment complete; Assessment complete with warning; Request for information; Do not
load; Pending sub-filing; Expiry. The Arabic of each is NAIC's (tc).

*On the file*: the bill's row on the Documents tab carries the filing's status; a "do not load" leads the file for the
importer's side and the line ("NAIC said do not load {bill}" / "{authority}: عدم تحميل {bill}"), with the request's text on
demand.

**Edge cases.** The loading time changes: the due moves and everyone on the filing is told. The master isn't filed by the line:
"The master bill {code} has no filing on Sila" (info). A rejected message (CONTRL): the sheet lists NAIC's errors by field.

**Legal or authority basis.** `research/benchmarks.md` (NAIC MPCI Business Specification Document v1.0, 15 March 2025: CUSCAR in,
CONTRL and CUSRES out, the statuses, 24 h and 6 h, the cascade rules; accredited providers); Federal Decree-Law 22/2018, Resolution
15/2019, Cabinet Resolution 23/2023; MPCI mandatory since 1 October 2026 (`research/competition.md`); SCOPE §6, §7, §9.

**Size.** L (list, sheet, record and submit flows, status display on the file, page models, a live suite on a simulator).

**Dependencies.** CAR (filing, exchange, statuses), GOV (charge), ARC (connector, simulator), UXD-009, UXD-051. Phase: Core.

**Acceptance.** For every bill in the walks, the list's tab, the sheet's status and the file's row agree at every step; a
do-not-load reaches every party CAR names; "Submit to NAIC" is never offered while the accreditation flag is off.

### UXD-037 · Lines and agents: bills, arrival, the delivery order recorded

**Purpose.** The line drafts and issues its bill, the agent records arrival and the delivery order from the system that issued
it, and the eBL stays built and off.

**Who.** Shipping line, NVOCC acting as carrier, shipping agent (carrier kind).

**Today in the code.** The bill screen (`components/sila/bl-screen.tsx`, `app/trade/bl`, `/request/bl`): draft, check, issue, amend;
eBL issue, transfer, surrender with DCSA PINT (off: `EBL_INTEROP=off`, `env.ts:39` `ebl`); telex release; the shipping guarantee
taken back; the delivery order as a document by the agent (`code-workflows.md`). Verdict: **configure**.

**Mechanism.** In the AE build the eBL is off (SCOPE §6) until the Maritime Law's implementing rules: the bill choices in the form
are paper bill, sea waybill and telex release. The delivery order is recorded, not issued, at launch (CAR-031: `submitDocument` for
the `DO` with its new fields, and `recordDoPaid` for its charges):
its number, the agent, the day, valid until, the system it came from (a typed `system`: Dubai Trade, ATLP, SILS…), and any
charges; issuing comes later port by port.

**Screens and controls.**

| Screen | Control | English | Arabic | States |
|---|---|---|---|---|
| Bill | Draft, Send for check, Issue, Amend | Draft · Send for checking · Issue the bill · Amend | المسودة · أرسلوا للمراجعة · أصدروا البوليصة · عدّلوا | existing states (draft → checking → changes or approved → issued) |
| Bill | Change the place of delivery | Change the place of delivery | غيّروا مكان التسليم | on a bonded move's destination change (UXD-026); the amendment's reference |
| Arrival | Record arrival | Record arrival | سجّلوا الوصول | the leg's arrival (UXD-026) and the arrival notice |
| Delivery order | Record the delivery order | Record the delivery order | سجّلوا إذن التسليم | fields: number, day, valid until, issued in (system), charges; done line "{number} · {system} · valid until {date}" |
| Delivery order | Record a new validity | Record a new validity | سجّلوا صلاحية جديدة | a re-issued order as a new version of the `DO` (CAR-031), with its reference and charge |

**Edge cases.** A delivery order recorded before the bill is surrendered or paid is refused with the reason the rule gives (CAR).

**Legal or authority basis.** SCOPE §6 (DO low priority, recorded at launch; Dubai on Dubai Trade, Abu Dhabi on ATLP; Sharjah
through SILS once connected; eBL off); Maritime Law Art. 163 (eBL allowed; implementing rules pending: `research/legal.md`).

**Size.** M. **Dependencies.** CAR. Phase: Core.

**Acceptance.** No eBL control is reachable in the AE build while the flag is off; every recorded delivery order shows its
system and number on every party's screen that sees it.

### UXD-038 · Request-link screens

**Purpose.** A party with no account works on the one file it was asked about, from the e-mailed link, in its language.

**Who.** Supplier abroad, forwarder, line, agent, bank, by link; the same screen for a party with a seat.

**Today in the code.** `PartyScreen` (`components/sila/party-screen.tsx:79`) on `/request`: the order to answer, a decline,
dates, originals, what it requested and sent, what was released to it, the account line; `/request/bl` (the bill's issuer);
`/request/bank-set`; signing by an e-mailed code. Verdict: **configure** (words through the overlays; the eBL account card hidden
while the eBL is off).

**Mechanism.** No change of mechanism. Where CAR asks an origin agent for the data of a house bill by link, it opens on this
screen as a request like any other.

**Screens and controls.** As built: "Accept the order" / "اقبلوا الطلب", "Decline" / "اعتذروا", "Send the documents" /
"أرسلوا المستندات", "Update the dates" / "حدّثوا المواعيد", "Send the originals" / "أرسلوا الأصول", "Create an account" /
"أنشئوا حساباً" (optional); a line "You don't need an account" / "لا تحتاجون إلى حساب". An expired or withdrawn link: "This link
no longer opens a request" / "لم يعد هذا الرابط يفتح طلباً" with the requester's name to contact.

**Edge cases.** A supplier who opens a link in Arabic and writes in English: its typed words stay as typed (`text`).

**Legal or authority basis.** SCOPE §6 (document requests by link).

**Size.** S. **Dependencies.** UXD-003–UXD-007. Phase: Core.

**Acceptance.** The link walks (`everyone*.cjs`) pass in the AE build in both languages.

---

## G. The broker workspace

### UXD-039 · The broker desk across emirates

**Purpose.** One desk for every emirate the brokerage works in: what to prepare, approve, file and record, per administration.

**Who.** Customs broker: its licensed people (a card for the administration) and clerks.

**Today in the code.** `app/broker/page.tsx`, the desk model `deskPage` (`web/src/lib/sila/desk-page.ts:90`), the client page,
assignment of clients to people (`assignClient`). One licence per person (`roles.ts` `isLicensed`; `policy.ts:279`
`isLicensedOn`). Verdict: **generalise**.

**Mechanism.** The desk's groups come from each declaration's state (DEC) and each obligation (FIL), per administration; "To
approve" lists only declarations the reader may sign (a valid card for that administration, DEC); a clerk sees them under "To
approve by a colleague".

**Screens and controls.**

| Part | English | Arabic | Notes |
|---|---|---|---|
| Header line | Cards: {list of emirates} | البطاقات: {list} | chips (UXD-013); an expired one in bad tone with "Renew" |
| Per administration counts | {admin} {n} | — | a chip row that filters |
| Groups | To prepare · To approve · To file in {system} · Number to record · Questions · Deadlines · Clients missing a code | للإعداد · للاعتماد · للتقديم في {system} · رقم للتسجيل · الأسئلة · المواعيد · عملاء دون كود | each row: file, client, administration, system, `DueLine`, the button |
| Buttons | Prepare · Approve and sign · Open the sheet · Record the number · Assign | أعدّوا · اعتمدوا ووقّعوا · افتحوا ورقة البيان · سجّلوا الرقم · أسندوا | as each rule allows |
| Empty | Nothing needed now | لا شيء مطلوب الآن | — |

**Edge cases.** A file with declarations in two administrations appears under each, one row per declaration.

**Legal or authority basis.** SCOPE §6 (one desk across all the emirates a broker works in); broker licensing per emirate
(`research/legal.md`, `brokers.md`).

**Size.** M. **Dependencies.** DEC, FIL, UXD-013, UXD-042. Phase: Core.

**Acceptance.** At every walk step, every broker seat's desk lists each declaration of its clients once, in the group its state
gives, and "To approve" holds only those its cards allow.

### UXD-040 · The declaration sheet per emirate's system

**Purpose.** For each declaration, the sheet gives the values from the checked documents in the order and with the labels of that
emirate's system, takes the licensed broker's approval and signature, and records the number the system gives.

**Who.** The declarant: the file's broker for that administration (preparer and approver), or the importer under self-clearance
(UXD-032).

**Today in the code.** `app/broker/declaration/page.tsx`; `declarationSteps` (`web/src/lib/sila/declaration-page.ts:27`): approve
and sign, file in the customs system, the release; one GCC form's boxes (`declaration-form.ts:20` `FORM_BOXES`, `FORM_LAW` at `:19`)
with VAT boxes 48A/48B marked "not levied" (`:58`); `prepareDeclaration`, `approveDeclaration`, `recordFiled` (`registry.ts:342–345`;
the number 3 to 40 characters, refused if on another live file); the attestation hint in the filing step cites another country's
instruction (`declaration-page.ts:48–50`). Verdict: **generalise**.

**Mechanism.** DEC's profile for the declaration's administration gives the fields, their order, the system's own labels in English
and Arabic (stored as the system shows them, not tidied), the number's format where known, and whether the system takes an upload
file (Sharjah SILS and RAK Al Saqr from the start, once their specifications are received: SCOPE §7). Taxes from RUL: duty, VAT at
5% with the TRN and the reverse charge where the customs code is linked to the TRN (else the broker as TINCO pays: `research/brokers.md`),
excise. The commands take the declaration id. A note on MOFA attestation comes from RUL's requirement, never a citation written in the
sheet.

**Screens and controls.**

| Part | English | Arabic | States |
|---|---|---|---|
| Title | {declaration kind} for {admin} · {system} | {declaration kind} لدى {admin} · {system} | — |
| Where it stands | status, prepared by, to be signed by | — | one status |
| Step 1 | Approve and sign | الاعتماد والتوقيع | current: the open refusals that hold it, the flags, then "Approve and sign" / "اعتمدوا ووقّعوا"; disabled with the reason ("Your card for {admin} expired on {date}", "{n} checks refuse a document"); a clerk sees "A colleague with a card for {admin} signs" |
| Step 2 | File in {system} | التقديم في {system} | "Copy" / "انسخوا" per value, "Copy the lines" / "انسخوا الأسطر" per goods table, "Download the file for {system}" / "نزّلوا الملف الخاص بـ{system}" where the profile has one, "Download the filing package" / "نزّلوا ملف التقديم" |
| Step 3 | Record the number from {system} | تسجيل الرقم من {system} | field "Declaration number" / "رقم البيان"; errors: "This number is on file {code}" / "هذا الرقم مسجّل على الملف {code}", "Not a {system} number" where the format is known; done line "{number} · {date}" |
| Step 4 | After filing | بعد التقديم | the release or arrival endorsement recorded, with reference; the obligations that start (links to UXD-028) |
| Values | in the profile's groups and order: the system's label · the value · its source document · its check | — | "Values read with low confidence wait for their sender" lists them; no value is typed by the sheet |
| Taxes | Customs duty · VAT (reverse charge, TRN {trn}) · Excise | الرسوم الجمركية · ضريبة القيمة المضافة (احتساب عكسي، الرقم الضريبي {trn}) (tc) · الضريبة الانتقائية | amounts in AED |
| After registration | Record an amendment by {admin} · Record a cancellation by {admin} | سجّلوا تعديلاً من {admin} · سجّلوا إلغاءً من {admin} | the authority's reference and fee; the declaration itself is not edited in Sila |

**Edge cases.** One broker with declarations in Sharjah and Dubai on one file: two sheets, each signed under its card. Dubai's
signing in Dubai Trade under UAE PASS (Customs Notice 10/2026) happens there; Sila records the number brought back. An
administration whose profile is not ready: the sheet shows the values in a neutral order with "The layout for {system} isn't on Sila
yet" / "تنسيق {system} غير متوفر في صلة بعد".

**Legal or authority basis.** SCOPE §6 (one profile per emirate's system), §7 (copy and record; upload files for SILS and Al Saqr);
GCC Common Customs Law Arts. 47–49 (no amendment after registration), 157 (the broker's liability); 5% VAT and the reverse charge
(`research/brokers.md`); fees to amend or cancel (Abu Dhabi AED 25: `research/pains.md`).

**Size.** L (the sheet per profile, the upload-file download, the taxes block, the after-filing step, page models, walks for the
first profile; then M per further profile, mostly DEC's data).

**Dependencies.** DEC (profiles, rules), RUL (taxes), FIL (obligations), UXD-027, UXD-041. Phase: Core.

**Acceptance.** For every generated declaration, the sheet lists exactly its profile's fields in order, each value traced to a
checked document or marked as waiting; "Approve and sign" is offered exactly to people with a valid card for that administration;
a recorded number is refused when on another live file.

### UXD-041 · The filing package per profile

**Purpose.** The declarant attaches one package, in the order the emirate's system takes the documents, or each document on its own.

**Who.** The declarant.

**Today in the code.** The filing package PDF (`app/broker/package/page.tsx`, `package-page.ts`, `recordPackagePdf` at
`registry.ts:286`), made on a thread of its own in numbered parts; its text names one country's system ("in the order they are keyed
into MicroClear": `code-server.md`). Verdict: **generalise**.

**Mechanism.** The cover names the file, the administration, the system, the declaration kind, the declarant and the values' summary;
the documents follow in the profile's order (DEC); the package's hash is on the file's record.

**Screens and controls.** `/broker/package?id={file}&decl={declaration}`: the list of documents included (library names, versions),
"Download the filing package" / "نزّلوا ملف التقديم", "Made {date} · {hash}"; while a document is missing: "{document} isn't in yet;
the package leaves it out" / "{document} لم يصل بعد، ولن يتضمنه الملف".

**Edge cases.** A system that limits a file's size (to confirm per system): the package splits as the profile says.

**Legal or authority basis.** SCOPE §6.

**Size.** M. **Dependencies.** DEC. Phase: Core.

**Acceptance.** For every declaration in the walks, the package's documents and order equal the profile's list over the file's
checked documents, and its text names no other system.

### UXD-042 · Broker team, representative cards and office papers per emirate

**Purpose.** The brokerage keeps each person's card for each emirate and its own licences, so the desk knows who may sign where.

**Who.** The brokerage's admin keeps them; Sila's reviewers verify (GOV).

**Today in the code.** The team page (`components/sila/team.tsx`, `team-page.ts`) with a "licensed" switch per person; office papers
with one customs broker licence (`PAPER_TYPES`, `catalog.ts:164`). Verdict: **generalise**.

**Mechanism.** DEC's cards per person per administration (`addCard`; rule: the brokerage's admin, `isTeamAdmin`, `policy.ts:217`);
"may sign in {admin}" derives from a verified card valid today; licences per administration and any guarantee an administration
requires are office papers (GOV verification).

**Screens and controls.**

| Screen | Control | English | Arabic | States |
|---|---|---|---|---|
| Team | Person row | name · role · "May sign in {list}" | — | "Clerk" / "موظف" when none |
| Team | Cards | Cards | البطاقات | one row per card: administration, number, valid until, state badge |
| Team | Add a card | Add a card | أضيفوا بطاقة | fields: Emirate, Card number, Valid until, the card (upload) |
| Team | Renew | Renew | جدّدوا | on an expiring card |
| Office papers | Licences | Clearing licence for {admin} | رخصة التخليص لدى {admin} (tc) | one row per administration |
| Office papers | Guarantee | Broker's guarantee for {admin} | ضمان المخلّص لدى {admin} (tc) | where RUL says one is required |
| Office papers | Tax registration | Registration as a clearing company with the FTA | التسجيل لدى الهيئة الاتحادية للضرائب كشركة تخليص (tc) | — |

**Edge cases.** A person who leaves: their cards stay on the record, they no longer sign; declarations they approved keep their name.

**Legal or authority basis.** `research/brokers.md` (Dubai: a licence per broker representative and an AED 50,000 guarantee, possibly
outdated; RAK and Ajman cards AED 150; Fujairah requires its own approved broker); `research/legal.md` (registration per emirate;
FTA TINCO/TINCE).

**Size.** M. **Dependencies.** DEC, GOV. Phase: Core.

**Acceptance.** For every broker seat in the walks, "may sign in" equals the set of administrations with a verified card valid that
day, and the desk and sheet follow it.

### UXD-043 · The broker's client page

**Purpose.** The broker sees each client's appointment, codes per emirate, files and deposits, and asks for what is missing.

**Who.** Customs broker.

**Today in the code.** `app/broker/clients/page.tsx`, `client-page.ts`; appointments (`mandates`), sharing per appointment
(`setMandateSharing`, `policy.ts:187`), end (`policy.ts:189`). Verdict: **generalise**.

**Mechanism.** Reads the client's codes (DEC), TRN, files and obligations; "Ask for a code" sends the client a notice (UXD-014).

**Screens and controls.** Client header (name, appointment since, "End the appointment" / "أنهوا التفويض"); "Importer codes" with a
row per administration and state; "Ask {org} to add a code for {admin}" / "اطلبوا من {org} إضافة كود لـ{admin}"; files (as UXD-023);
"Deposits held: AED {x} in {n} deposits".

**Edge cases.** A client whose code is suspended by an administration: the row shows "Suspended · {reference}" and the files there
show the gap.

**Legal or authority basis.** `research/brokers.md` (Dubai suspends a code after 6 months with no transaction; Sharjah valid 1 year).

**Size.** S. **Dependencies.** DEC, FIL. Phase: Core.

**Acceptance.** For every client in the walks, the codes shown equal the client's verified codes by administration.

---

## H. The customs workspace

### UXD-044 · The customs workspace per administration

**Purpose.** Each emirate's customs administration is its own organisation on Sila, free, and sees only its own files.

**Who.** Officers of one administration: heads of the administration, heads of a post, officers at a post, the pre-arrival desk
(all of the administration's posts).

**Today in the code.** One customs organisation, `CUSTOMS = "kgac"` (`web/src/lib/sila/gov.ts:25`; about 86 references and 93
literals: `code-screens.md`); `customsSees` gives every officer every file that reached customs (`policy.ts:299`); the server's
customs scope is "shared and not cancelled" (`server/src/core/projection.ts:187`); officers belong to a post, the desk to none
(`customs-card.ts:219` `ownPosts`). Verdict: **generalise** (the scope is ARC's and GOV's; the screens show the administration).

**Mechanism.** GOV's rule `customsSees(st, a, s)` becomes: the officer's administration has a leg or a declaration on the file, and
the importer shared the file with that administration; a post officer starts at their post; the pre-arrival desk sees every post
of its administration and none of another's. Every customs page model reads only the projection ARC gives that seat.

**Screens and controls.** Header: the administration's name ("{admin}") under the logo; the workspace switcher never lists another
administration. Navigation per UXD-012. Officers and access (UXD-047) adds and removes officers within the administration.

**Edge cases.** An officer moved to another administration is a new seat there; their old seat is closed and its log kept.

**Legal or authority basis.** SCOPE §2 (free in every phase), §5 (one organisation per emirate administration; each sees only its own
files; the federal layer sees what federal law gives it); Constitution Arts. 120(6), 122 and the local customs bodies
(`research/legal.md`).

**Size.** M (screens; the scope's own size is ARC's). **Dependencies.** ARC, GOV. Phase: Core.

**Acceptance.** For every generated file and every customs seat of every administration, at every step, the seat's page models,
counts, notices, look-up results and PDFs contain nothing from a leg or declaration of another administration beyond the fields GOV
names (the isolation guard of UXD-056).

### UXD-045 · The pre-arrival desk per administration

**Purpose.** An administration's officers review, before the goods arrive at its posts, the files shared with it, ranked by what
the fixed-rule signals found.

**Who.** Officers of the administration.

**Today in the code.** `web/src/app/customs/page.tsx`: tabs All, Look closely, Worth a check, Nothing found, Reviewed, Arriving no
access (with Not granted / Access withdrawn); filters Location (`LocationPicker`, `customs.tsx:58`) and Arriving (any date, next 3
or 7 days, kept on the device); a number look-up box; the morning e-mail; rows by `PackRow`. Verdict: **generalise**.

**Mechanism.** The desk's model (`desk-groups.ts` `customsDesk`) over the administration's files; a file's arrival is its arrival at
the administration's post on its legs; the signals are GOV's and RUL's fixed rules on codes and confirmed fields.

**Screens and controls.** As built, plus:

| Control | English | Arabic | States |
|---|---|---|---|
| Location | Location | الموقع | "All posts" / "كل المنافذ" and the administration's posts only |
| Regime | Regime | النظام الجمركي | UXD-013, with "Arriving under bond" / "تصل تحت العبور" and "Leaving under bond" / "تغادر تحت العبور" (tc) |
| Row, transit out | Discharged here · continues under bond to {post} | تُفرَّغ هنا · تتابع تحت العبور إلى {post} | the destination as its own transit declaration states it |
| Row, transit in | Arriving under bond from {post} | تصل تحت العبور من {post} | the transit declaration's number as the goods carry it, where GOV shares it |
| Mark reviewed | Mark reviewed · Undo | علّموها كمراجَعة · تراجعوا | `markReviewed`, `undoReview` (`registry.ts:353`) |

**Edge cases.** A file shared with Sharjah but not yet with Dubai shows at Dubai's desk under "Arriving, no access" with its number
and companies only (the existing rule, per administration).

**Legal or authority basis.** SCOPE §6 (customs pre-arrival desk, free, per emirate administration); GCC Unified Guide (pre-arrival
clearance "according to the electronic clearance system of each customs authority": `research/legal.md`).

**Size.** M. **Dependencies.** GOV, ARC, UXD-013, UXD-044. Phase: Core.

**Acceptance.** For every administration's desk in the walks, every tab's rows are files reaching that administration, each counted
once, and the "no access" tab shows only number and companies.

### UXD-046 · The file pack an administration sees

**Purpose.** An officer opens one file as its administration may see it: its own legs and declarations in full, the documents shared
with it, the checks, and its questions.

**Who.** Officers of the administration.

**Today in the code.** `web/src/app/customs/pack/page.tsx`: read-only pack (check report, checks, value against benchmark, questions,
agencies); `viewPack` logged (`registry.ts:352`); questions and document requests (`askQuestion`, `askDocuments`). Verdict:
**generalise**.

**Mechanism.** The pack's model takes the administration (GOV-010): its declarations and legs; other administrations' legs and
declarations only as GOV-003's table allows (type, number, state; endorsement references where its own security needs them),
through ARC-007's `forAdministration`; its own securities; nothing of another administration's values.

**Screens and controls.**

The tabs and cards are GOV-010's (`customsFilePage(st, s, a, admin)`); this item places them and holds them to the design rules:

| Tab | English | Arabic | Controls |
|---|---|---|---|
| Header | Shipment file {ref} · {goods} · {declaration type} at {post} | — | "Mark reviewed before arrival" (GOV-011); "Download WCO data" |
| Review | Review | المراجعة | where it stands at this administration, the signals first (GOV-005), approvals, key facts |
| Documents | Documents | المستندات | open each released to the administration |
| Goods and value | Goods and value | البضاعة والقيمة | value against the benchmark (GOV-006) |
| Checks | Checks | الفحوصات | the findings first; passing checks on demand |
| Route and declarations | Route and declarations | المسار والبيانات | its legs and declarations in full; other administrations' legs only as GOV-003 sets; "Record a status" on its own declaration (GOV-018) |
| Deposits and guarantees | Deposits and guarantees | التأمينات والضمانات | its own securities (GOV-014); "Record the administration's decision" |
| Questions | Questions | الأسئلة | "Ask a question" / "اطرحوا سؤالاً", "Ask for documents" / "اطلبوا مستندات" (GOV-013) |
| History | History | السجل | its own administration's acts on the file |

**Edge cases.** The importer withdraws access: the pack closes at the next load and shows "Access withdrawn {date}".

**Legal or authority basis.** SCOPE §5; GCC Common Customs Law Art. 127 (records kept 5 years and open to customs).

**Size.** M. **Dependencies.** GOV, ARC. Phase: Core.

**Acceptance.** As UXD-044's guard, over every pack at every step.

### UXD-047 · Look-up, questions, library, integrity brief, officers, post settings

**Purpose.** The administration's other screens, each scoped to it.

**Who.** Officers; heads for the brief and settings.

**Today in the code.** Look-up and verify (`components/sila/lookup.tsx`, `app/customs/lookup`), questions (`questions.tsx`), the
library, the monthly integrity brief per post (`brief-page.ts:12`, `recordBrief` at `registry.ts:289`), officers and access (access
log, activity), post settings (`post-page.ts:14`; `setPostConfig` at `registry.ts:360`: the days before arrival a file should be sent).
Verdict: **generalise**.

**Mechanism.** Each reads the administration's scope; the brief is per administration with a breakdown by post (GOV owns its
content); post settings stay per post.

**Screens and controls.**

| Screen | Controls (English / Arabic) | States |
|---|---|---|
| Look up and verify | "Look up a file, container, bill, certificate or declaration number" / "ابحثوا برقم ملف أو حاوية أو بوليصة أو شهادة أو بيان"; "Look up" / "بحث" | a found file outside its scope shows as "no access" (number and companies); nothing found: "No file with that number" / "لا ملف بهذا الرقم" |
| Questions | tabs Open · Answered; "Ask a question" | — |
| Integrity brief | Month picker "Month" / "الشهر"; Post filter; "Download" / "نزّلوا" | heads only |
| Officers and access | "Invite an officer" / "ادعوا موظفاً", "Make head of {post}" / "عيّنوه رئيساً لـ{post}", "Remove" / "احذفوا"; tabs Officers · Access log · Activity | heads change; officers read |
| Post settings | "Days before arrival a file should be sent" / "عدد الأيام قبل الوصول لإرسال الملف"; "Save" / "احفظوا" | the head of the post |

**Edge cases.** —

**Legal or authority basis.** SCOPE §6 (analytics and the integrity brief per emirate administration).

**Size.** M. **Dependencies.** GOV, UXD-044. Phase: Core.

**Acceptance.** As UXD-044's guard; `crawl.cjs` opens each screen for officers of two administrations.

### UXD-048 · The federal layer's view

**Purpose.** The federal body sees what federal law gives it, and nothing until that is agreed and set.

**Who.** Seats of the federal body (ICP).

**Today in the code.** None. Verdict: **new**.

**Mechanism.** The federal organisation's `grants` (ARC-004, GOV-019), as data, none by default: `aggregate` (a federal brief of
counts across administrations, no files and no company names) or `files` (not designed until an instrument names the fields); each
grant recorded by Sila admin with the instrument's reference (UXD-051).

**Screens and controls.** `/federal`: with no grant, "No access is set yet" / "لم يُحدَّد أي اطلاع بعد"; with the aggregates grant,
counts by administration and regime per month, and transfers between administrations by pair, as GOV defines them (no file content);
`/federal/lookup` is not built until a `files` grant names what it may show (GOV-019).

**Edge cases.** A grant withdrawn: the screens return to "No access is set yet" at once.

**Legal or authority basis.** SCOPE §1, §5; ICP's Art. 5 powers "in coordination with" local bodies (`research/legal.md`). What the
federal layer may see: to confirm with ICP.

**Size.** M. **Dependencies.** GOV, ARC. Phase: Core (screens built; access none until agreed).

**Acceptance.** With no grant, the federal seat's projection is empty; with each grant, it holds only that grant's data.

---

## I. Agencies (after the commercial core)

### UXD-049 · Agency desks for UAE bodies

**Purpose.** Each approving body plans its checks while the goods are on the way, on its own desk, free, and records its decision
with its own reference.

**Who.** The bodies RUL holds: each emirate's food control (Dubai Municipality, ADAFSA, Sharjah City Municipality's food control,
RAK Municipality's public health, Ajman Municipality and the others), and the federal bodies (MOCCAE, MoIAT, EDE, the telecoms
regulator, MOI, EOCN, FANR).

**Today in the code.** The agency workspace (`web/src/app/agency/*`): files in To do, Planned, Finished (`agency.ts:256` `deskTab`),
the file with plan, booking, samples, results and outcome under the body's reference (`planAgency`, `recordSample`, `recordResults`,
`recordOutcome`), look-up, measures, questions, settings; six desks defined as data (`desk.ts`); off in the MVP (`env.ts:51`
`agencies`, `agenciesAct`, `agencyPreview`, `agencySideShared`). Verdict: **generalise**.

**Mechanism.** GOV's agency desks for the UAE bodies; routing from the file's post to its emirate to the body (food at the post's
emirate's body; federal bodies at every post), RUL's requirements per tariff line and emirate; the switches per desk stay
(`agencyDesks`: act or preview, with the body's written agreement).

**Screens and controls.** As built, with the body's name as a typed `admin`-like body value and the post's emirate on each row; tab
labels "To do · Planned · Finished" / "للإنجاز · مخطط لها · منتهية"; decisions recorded as "Released · {reference}" /
"أُفرج عنها · {reference}", "Refused · {reference}", never granted by Sila.

**Edge cases.** One shipment's food released by the municipality of the post of entry while it clears in another emirate: the
requirement follows RUL (and UXD-050).

**Legal or authority basis.** SCOPE §2 (agencies after the commercial core; free), §10; `research/legal.md` (food federal law, local
inspection: FL 10/2015); `research/emirates.md`.

**Size.** L. **Dependencies.** GOV, RUL. Phase: Agencies.

**Acceptance.** The agency walks (`agency-desk.cjs`, `regulated.cjs`, `plant.cjs`, `everyone-meat.cjs`) pass on UAE bodies, and no
agency seat sees a file that doesn't reach its body.

### UXD-050 · Food transfer between emirates

**Purpose.** Food landed in one emirate and moved to another carries the receiving emirate's certificate, asked of the trader and
recorded with the issuing body's reference.

**Who.** Importer's side records it; the body issues it in its own system (Agencies phase for its desk).

**Today in the code.** None. Verdict: **new**.

**Mechanism.** RUL's requirement (the certificate for goods landed in another emirate) puts an obligation on the file (FIL), shown on
the Deposits and deadlines tab and on the Documents tab as its library document; "Record the certificate" with the body's reference.
Once the bodies' desks are on (Agencies), the request goes to the desk.

**Screens and controls.** Row "Food transfer certificate for {emirate}" / "شهادة نقل الأغذية لـ{emirate}" (tc), "Record the
certificate" / "سجّلوا الشهادة": number, issued by (body), day; any deposit the body holds is a ledger row.

**Edge cases.** —

**Legal or authority basis.** `research/emirates.md` (Sharjah: transfers through ZAD, 4 working days; Ajman: a certificate for goods
landed in another emirate, AED 200, 4 days, deposit refunded on proof).

**Size.** M. **Dependencies.** RUL, FIL, UXD-028, UXD-049. Phase: Core for the trader's record; Agencies for the desk.

**Acceptance.** For every walk with food moved between emirates, the obligation appears exactly when RUL's requirement holds.

---

## J. Sila admin

### UXD-051 · Sila admin for the UAE

**Purpose.** Sila's team verifies UAE companies, screens against the UAE list, keeps organisations per administration, watches the
connections and the facts the site states, and reviews the wording.

**Who.** Sila's team (operator), by permission (`staffCan`, `policy.ts:133`).

**Today in the code.** `web/src/app/admin/*`: verifications, monitoring (screening against UN, EU, OFAC, UK and US lists:
`server/src/screening/lists.ts:24`, `screening.ts:20`), organisations, help, suggestions, analytics, health (17 status checks), rules
(watcher, circulars, bans), autofill reviews, desk previews, team, audit log. Verdict: **generalise**.

**Mechanism.** GOV's verification of UAE papers; the EOCN list added to screening (SCOPE §6); organisations carry kind, emirate and,
for customs, the administration; Sila creates customs administrations' and bodies' organisations. New: Connections (ARC's connector
registry, CAR's MPCI accreditation) and the deployment's fact flags with their evidence; Wording (UXD-005).

**Screens and controls.**

| Screen | Controls (English / Arabic) | Notes |
|---|---|---|
| Company verification | filters Kind, Emirate; per paper "Verified" / "موثّق", "Ask again" / "اطلبوا مجدداً", "Refuse with a reason" / "ارفضوا مع ذكر السبب" | codes and cards per administration |
| Screening | lists filter (UN, EU, OFAC, UK, US, EOCN); "Clear" / "أغلقوا التنبيه", "Escalate" / "صعّدوا" | each alert with the list and the match |
| Organisations | filters Kind, Emirate, Administration; "Add an organisation" / "أضيفوا جهة" for customs and bodies; "Suspend" / "علّقوا", "Remove" / "احذفوا" | — |
| Connections | per connector: state, last exchange, errors, "Turn on" / "شغّلوا", "Turn off" / "أوقفوا" | NAIC MPCI; SILS and Al Saqr upload files (specification version, received day) |
| Facts | per fact flag: "Accredited as an MPCI provider" with NAIC's reference and day; "Upload file for {system}"; "Hosted in {region}" (value) | the public site reads these (UXD-017) |
| Document rules | filter Administration; the watcher's sources per administration (notices, circulars, decisions); "Decide" / "قرّروا" | rule changes need a decision |
| Wording | the AE overlay entries; the glossary with status; filter Status | read only |
| Customs and agencies | a preview of each administration's desk, read only | `preview` |
| Analytics | filter Administration, Regime, Month | `ops` |

**Edge cases.** A fact flag set without evidence is refused ("Add the reference").

**Legal or authority basis.** SCOPE §6 (records, verification, sanctions and due diligence; add the EOCN list), §7.

**Size.** M. **Dependencies.** GOV, ARC, CAR, UXD-005, UXD-017. Phase: Core.

**Acceptance.** `crawl.cjs` opens every admin route in the AE build; every public claim gated by a fact flag follows the flag.

---

## K. Click paths, end to end

Each path is the order in which the parties act, the screen and the control each uses, and the command it runs (its owner's
section in brackets). Every step is also a step of the generated walks (UXD-056), which check every party's screen after it. Places
are examples from the research; the walks run every post, administration and party the generator pairs.

### UXD-052 · Click paths: import for home use

**Purpose.** The path of an import cleared at the post of entry, by sea, air or land, with a broker or by the importer itself.

**Who.** Importer, supplier (link), forwarder, line and agent, broker, the bank where the payment goes through one, customs of the
administration of entry.

**Today in the code.** The whole path exists for one administration and one post (`code-workflows.md` "Configurations supported");
the after-filing steps are off. Verdict: **new** as a UAE path on reused screens.

**Mechanism.** The screens' items above; no new mechanism.

**Screens and controls.** Example: sea, Jebel Ali Port (Dubai), broker with a Dubai card.

| # | Party | Screen | Control | Command | What others see next |
|---|---|---|---|---|---|
| 1 | Importer | `/trade/new` | Regime "Import for home use" → Supplier → Goods → Deal → Route (sea, Jebel Ali Port) → Clearance (broker; share with Dubai Customs) → "Open the file" | `createShipment` (FIL) | the supplier's order link; the broker's desk "New file"; the charge on the importer's billing |
| 2 | Supplier | `/request` | "Accept the order", then "Send the documents" (invoice, packing list, certificate of origin) | `answerOrder`, `submitDocument` | the importer's Documents tab: rows in review |
| 3 | Supplier | `/request` | "Confirm the values" on fields read with low confidence, as it sends | `submitDocument` (its confirmed values) | checks run; refusals and flags on the Documents tab; the broker confirms the codes (`confirmCodes`) |
| 4 | Forwarder | `/trade/mpci` | the bill's sheet → "Check the data" → "Submit to NAIC" (or "Record the filing" before accreditation) | `submitMpci` or `recordFiledElsewhere` (CAR) | the bill's status on the file |
| 5 | Line | `/request/bl` or `/trade/bl` | "Issue the bill" | `issueBl` | the bill on the file |
| 6 | Customs (Dubai) | `/customs` → pack | "Mark reviewed" or "Ask a question" | `markReviewed`, `askQuestion` | the broker's "Customs questions" |
| 7 | Agent | its page | "Record arrival", "Record the delivery order" (from Dubai Trade) | `recordLegArrived` (FIL), `submitDocument` for the `DO` (CAR-031) | the journey's "Arrived"; the DO line |
| 8 | Broker | `/broker` → sheet | "Prepare" → a card holder "Approve and sign" → copy into Mirsal 2 → "Record the number" | `prepareDeclaration`, `approveDeclaration`, `recordFiled` (DEC) | the Customs tab card "Filed"; the importer's notice |
| 9 | Importer | the file, Customs tab | "Record the release" with Dubai Customs' reference | `recordRelease` (today's rule `releaseDue`, `policy.ts:311`, the importer; DEC may widen it per declaration) | stage "Released" |
| 10 | Importer's side | Deposits and deadlines | "Record the attestation" (each invoice at or over the threshold, within 14 days); "Send the documents" (supporting documents within 30 days) | `recordObligation` (FIL-026), `submitDocument` | obligations met |
| 11 | — | the file | no control: the stage turns "Closed" once the declaration has ended and every obligation is met (FIL derives it) | — | the file in Archive |

Variants the walks also run: the importer declares itself (step 8 on `/trade/declaration`, UXD-032); the broker opens the file
(step 1 on `/broker/new`, the importer accepts); air (air waybill; the airline files its own pre-loading data, so step 4 is absent);
land (road consignment note at a land post); payment through a credit or a collection (the bank's steps as today).

**Edge cases.** A do-not-load at step 4 stops step 5 for that bill (CAR); the lead card on every importer-side screen says so.

**Legal or authority basis.** `research/brokers.md` (Dubai sea flow: MPCI → ACI → DO via Dubai Trade → bill of entry in Mirsal 2 →
release → MOFA attestation within 14 days → supporting documents within 30 days).

**Size.** M (the path's walks and live suite). **Dependencies.** All E–H items. Phase: Core.

**Acceptance.** The generated walks run this path for every post of entry RUL holds and every pairing of opener, clearance, payment
and carriage, with every party's screen checked after every step.

### UXD-053 · Click paths: bonded transfer between emirates

**Purpose.** The path of goods landed in one emirate and cleared in another, under one file, with a declaration in each
administration.

**Who.** As UXD-052, plus the haulier or forwarder carrying the bonded leg, and customs of both administrations.

**Today in the code.** None (`code-core.md` risk 1: the place check requires discharge at the file's post). Verdict: **new**.

**Mechanism.** FIL's legs and declarations; DEC's two profiles; GOV's per-administration scope.

**Screens and controls.** Example: discharged at Khor Fakkan Port (Sharjah), cleared at Jebel Ali Port (Dubai).

| # | Party | Screen | Control | Command | What others see next |
|---|---|---|---|---|---|
| 1 | Opener (importer, broker or forwarder) | new-file form | Regime "Bonded transfer between emirates" → Route: Khor Fakkan Port, "Add a leg" Jebel Ali Port → Clearance: Sharjah transit declaration (broker with a Sharjah card), Dubai bill of entry (broker with a Dubai card); share with both | `createShipment` (FIL) | two declaration cards on the Customs tab; both administrations' desks ("Arriving") once shared |
| 2–5 | Supplier, forwarder, line | as UXD-052 steps 2–5 | as there; the bill shows Khor Fakkan as port of discharge and Jebel Ali as place of delivery | as there | — |
| 6 | Customs (Sharjah) | `/customs` (Khor Fakkan) | the row "Discharged here · continues under bond to Jebel Ali Port"; pack → "Mark reviewed" | `markReviewed` | — |
| 7 | Agent (Sharjah) | its page | "Record arrival" at Khor Fakkan; "Record the delivery order" (from SILS) | `recordLegArrived`, `submitDocument` for the `DO` | journey "Discharged at Khor Fakkan Port" |
| 8 | Broker (Sharjah card) | sheet "Transit declaration for Sharjah Customs · SILS" | "Approve and sign" → "Download the file for SILS" (once its specification is in) or copy → "Record the number" | DEC commands | the transit card "Filed"; any deposit to record |
| 9 | Broker or importer | Deposits and deadlines | "Record the deposit" (amount, form, Sharjah Customs' reference) where RUL requires one | `recordSecurityLodged` (FIL) | the ledger "Held" |
| 10 | Haulier or forwarder | the route card | "Record departure" (truck plate, seals, tracking device) | `recordLegDeparted`, `recordSeals` (FIL) | the journey; Dubai's desk "Arriving under bond from Khor Fakkan Port" |
| 11 | Haulier or forwarder | the route card | "Record arrival" at Jebel Ali | `recordLegArrived` | Dubai's row moves to arrived |
| 12 | Customs (Dubai) | pack | "Mark reviewed" or "Ask a question" | as UXD-052 | — |
| 13 | Broker (Dubai card) | sheet "Bill of entry for Dubai Customs · Mirsal 2" | "Approve and sign" → copy → "Record the number" | DEC commands | the Dubai card "Filed" |
| 14 | Importer | Customs tab | "Record the release" (Dubai Customs' reference) | `recordRelease` | stage "Released" |
| 15 | Importer's side | Deposits and deadlines | "Record the arrival endorsement" (Sharjah's reference) → "Record the refund claim" → "Record the refund" | `recordLegAcquitted` and `recordObligation` (arrival proof), `recordRefundClaimed`, `recordRefunded` (FIL) | transit closed; deposit refunded |
| 16 | Importer's side | Deposits and deadlines | attestation and supporting documents, as UXD-052 step 10 | as there | — |
| 17 | — | the file | no control: "Closed" once both declarations have ended and every obligation is met (FIL) | — | Archive |

Variants: double-bonded via Sajaa (three legs; Sajaa's leg inside Sharjah, as RUL and FIL decide its declaration); Fujairah to Ras Al
Khaimah (RAK Circular 3/2026: FCL in bond with no deposit at the discharge port; LCL excluded); Khor Fakkan to Abu Dhabi (on request
via the line, unsealed: `research/brokers.md`); cleared at a Sharjah inland post instead (one administration, UXD-024 edge case).

**Edge cases.** The destination changes before step 8: "Change the destination" (UXD-026) starts the bill's amendment and
rebuilds the second declaration's card; after step 8 the control is gone with its reason. The transit period runs out (Dubai 90
days, CN 05/2026): the obligation turns overdue on every importer-side screen.

**Legal or authority basis.** SCOPE §3 (bonded transfer, double-bonded via Sajaa); `research/legal.md` (duty at the first point of
entry or under transit; Dubai Policy 35/2011 and CN 05/2026); `research/ports.md` (RAK Circulars 3 and 4/2026); `research/brokers.md`.

**Size.** M. **Dependencies.** UXD-024–UXD-028, UXD-040, UXD-044–UXD-046. Phase: Core.

**Acceptance.** The walks run this path for every pair of administrations RUL allows, with two, three and four legs, and the
isolation guard holds at every step for both administrations' seats.

### UXD-054 · Click paths: re-export

**Purpose.** The path of foreign goods leaving the UAE from a free zone, a bonded store or after import, with the deposit refunded
on proof of exit.

**Who.** The opener of the re-export file, its broker, the forwarder or line carrying the goods out, customs of the administration
of exit, the buyer abroad (link, documents only).

**Today in the code.** None. Verdict: **new**.

**Mechanism.** UXD-030 (the linked file), UXD-028 (deposit and exit proof); FIL and RUL decide the declaration and the deposit.

**Screens and controls.** Example: from Jebel Ali Free Zone by sea, exit at Jebel Ali Port (Dubai).

| # | Party | Screen | Control | Command | What others see next |
|---|---|---|---|---|---|
| 1 | Opener | the inbound file | "Open a re-export file" → form: buyer abroad, goods and quantities, Route (zone → Jebel Ali Port), Clearance | `createShipment` with the link (FIL) | "Linked files" on both files |
| 2 | Opener | the file | ask the documents the re-export needs (invoice, packing list, certificate of origin as RUL asks) | `askDocument` | the issuer's link |
| 3 | Broker | sheet "Re-export declaration for Dubai Customs · Mirsal 2" | "Approve and sign" → copy → "Record the number" | DEC | the card "Filed" |
| 4 | Broker or opener | Deposits and deadlines | "Record the deposit" (where RUL requires one) | `recordSecurityLodged` | "Held" |
| 5 | Line or forwarder | the route card | "Record departure" (on board) | `recordLegDeparted` | exit-proof obligation counting (45 days under Dubai CN 18) |
| 6 | Opener's side | Deposits and deadlines | "Add the exit/entry certificate" | `recordObligation` (exit proof, FIL-028) | met; refund claim opens |
| 7 | Opener's side | Deposits and deadlines | "Record the refund claim" → "Record the refund" (or "Record the forfeit", "Record a fine") | FIL | deposit closed |
| 8 | — | the file | no control: "Closed" once the exit is proved and the deposit is closed (FIL) | — | Archive; the inbound file's quantities updated |

Variants: after import (the inbound file is an import for home use); from a bonded store; by land at a border post (the exit
evidence is the exit post's certificate); goods brought in before Sila (the link is the inbound bill of entry's number).

**Edge cases.** The 45 days pass: overdue, then the further 45 days with a fine as RUL counts them, then forfeited when the authority
says so, each recorded with its reference.

**Legal or authority basis.** SCOPE §3 (re-export with proof of exit and the deposit, usually 5%, refunded), §9; `research/free-zones.md`
§3 (re-export step by step; CN 18 deadlines; refund fee AED 50).

**Size.** M. **Dependencies.** UXD-028, UXD-030. Phase: Core.

**Acceptance.** The walks run re-exports from each origin (zone, bonded store, after import, before Sila) with every deposit state, and
every party's screen is checked after every step.

### UXD-055 · Click paths: free-zone moves

**Purpose.** The paths of goods between a free zone and the mainland and between free zones.

**Who.** The opener, its broker, the haulier, customs of the administrations involved.

**Today in the code.** None. Verdict: **new**.

**Mechanism.** UXD-031.

**Screens and controls.**

| Flow | Path (party: control) | Obligations shown |
|---|---|---|
| Free zone to mainland (e.g. Jebel Ali Free Zone to Dubai mainland) | Opener: form, flow "Free-zone move", free zone to mainland, Route zone → mainland post → Broker: sheet for Dubai, "Approve and sign", "Record the number" → Importer's side: "Record the release" | attestation and supporting documents as RUL asks; no deposit |
| Mainland to free zone | Opener: form, flow "Free-zone move", mainland to free zone → Broker: the zone-entry declaration → "Record the number" | as RUL asks |
| Free zone to free zone across emirates (e.g. Jebel Ali Free Zone to a Ras Al Khaimah zone) | Opener: form, Route zone → zone → Broker (Dubai card): transit declaration, "Record the deposit" → Haulier: "Record departure" with seals → "Record arrival" → Opener's side: "Add the entry certificate" → "Record the refund claim" → "Record the refund" | the certificate's return (RAK 30 days; Sharjah one month), the deposit |
| Free zone to re-export | as UXD-054 from the zone | as UXD-054 |

**Edge cases.** A move between two zones of one emirate needs no second administration: one declaration card.

**Legal or authority basis.** SCOPE §3; `research/free-zones.md` §1, §7.

**Size.** M. **Dependencies.** UXD-031. Phase: Core.

**Acceptance.** The walks run each zone flow, with every party's screen checked after every step.

---

## L. Proof

### UXD-056 · The UAE scenario, walks, crawl and live suites for the screens

**Purpose.** Every screen of the UAE build is proved the way the product's screens are proved today: by rules held over every
generated case, and by the live suites in the release run.

**Who.** The team; CI.

**Today in the code.** The generated walks check every party's screen at every step (`server/test/walk-guards.test.ts`,
`walkthrough.test.ts`, page checks in `workflow/text-props.ts`); the live suites in `web/tests/e2e-live` (`crawl.cjs` opens every
route for admin, customs, broker, importer and links, English on a laptop and Arabic on a phone; `public.cjs`, `phone.cjs`,
`buttons.cjs`, `empty.cjs`, `choices.cjs`, `everyone*.cjs`); `functions.json` lists 92 functions; the tests are tied to one country's
scenario and English button labels (`code-screens.md` risk 5). The owner's rule: no example tests, only guards that hold a rule over
every case (`CLAUDE.md`). Verdict: **new** (a second scenario and the guards above).

**Mechanism.**
- The UAE scenario: fictional companies, no stories. An importer on the Dubai mainland with codes in Dubai, Sharjah and Ras Al
  Khaimah; a brokerage with a licensed person holding Dubai and Sharjah cards and a clerk; a forwarder (NVOCC) in Dubai; a shipping
  agent in Sharjah; a supplier abroad on a link; the importer's bank; customs of Sharjah (the head, an officer at Khor Fakkan, the
  pre-arrival desk), Dubai (the head, an officer at Jebel Ali) and Ras Al Khaimah (an officer); a federal seat with no grant;
  Sila's reviewer. Document packs for it made with `scripts/packs/kit.cjs` under its rules (README, "00 What to select.pdf", documents
  numbered in sending order, each planted defect beside its corrected copy).
- The walks' generator gains the UAE choices (regime × mode × opener × clearance × payment × carriage × legs), paired as today.
- Guards over every walk step (each stated in its item): the isolation guard (UXD-044); counts equal lists (UXD-012); badges in the
  status set and one status per screen (UXD-008); every deadline through `due` (UXD-009); no banned term (UXD-005) and no country word
  (UXD-001); every record after filing carries an authority reference (UXD-028).
- Live suites: `crawl.cjs` with the UAE people above, every route of UXD-012; `public.cjs` on the AE site in two languages; `phone.cjs`,
  `buttons.cjs`, `empty.cjs` (every empty state of this section), `choices.cjs` (every regime from every opener), `account.cjs` (three
  registration kinds), `payments.cjs` (card only). New: `legs.cjs` (a bonded transfer with a double bond), `deadlines.cjs` (each
  obligation kind recorded to its end), `mpci.cjs` (on NAIC's simulator from ARC's connector framework), `isolation.cjs` (Sharjah's and
  Dubai's officers on the same file). `functions.json` gains the UAE functions.
- Baselines per deployment: `wording-baseline.ae.json` beside the base deployment's `wording-baseline.json`, and the walk record (`server/scripts/record.sh`) keep one record per deployment.

**Screens and controls.** —

**Edge cases.** A suite that touches both deployments runs once per build; CI's quick checks run the AE catalogue tests and the core
guards on a fifth of the AE walks, as today.

**Legal or authority basis.** CLAUDE.md working rules (test only what the change touches; guards over every case).

**Size.** L (scenario, packs, generator choices, six guards, four new live suites, the crawl's people, baselines).

**Dependencies.** Every item of this section; ARC (simulators). Phase: Core.

**Acceptance.** CI's release run passes the AE build's walks, guards and live suites on the release commit; each guard fails when its
rule is broken on purpose in a scratch branch (each guard's own test, the kind the owner's rule allows).

### UXD-057 · History, the file record and audit lines

**Purpose.** Every act on the UAE file leaves one history line in the reader's language, an audit entry, and its place in the file's
record.

**Who.** Everyone on the file reads its history as they may see it; officers' access shows in their administration's log.

**Today in the code.** The file's history lines are catalogue messages with typed values (D744 in `WORDING-ARCHITECTURE.md`); events
store codes and parameters, words drawn when read; the file record export (roadmap 3); the audit log (`/admin/audit`, customs'
access log); records kept as the retention rules say. Verdict: **generalise**.

**Mechanism.** New history messages for legs (departed, arrived, seals), declarations per administration (prepared, approved, filed
with number, released, endorsed), obligations (recorded with reference, extended, fined, met), deposits (lodged, refunded, forfeited)
and MPCI statuses; each a catalogue message with typed places and references. The file record (PDF and data export) carries the legs,
each declaration, the ledger and the obligations with their references. Records kept for ARC-045's period.

**Screens and controls.** "History" / "السجل" on the file (a list, newest first, filter "All · Customs · Documents · Deposits" /
"الكل · الجمارك · المستندات · التأمينات"); "Download the file record" / "نزّلوا سجل الملف".

**Edge cases.** A customs seat's history shows only its administration's acts and the acts on what it may see.

**Legal or authority basis.** GCC Common Customs Law Art. 127 (5 years); Federal Decree-Law 46/2021 (`research/legal.md`).

**Size.** S. **Dependencies.** FIL, ARC (ledger, retention). Phase: Core.

**Acceptance.** Every act in every walk writes one history message with typed values, and the file record lists every act its reader
may see.

---

## Existing functions in this area

Each screen and command this section touches, and what the UAE build does with it, so nothing in today's platform is lost.

**Screens**

| Route or component | Today | UAE build |
|---|---|---|
| `/trade` (home) | "Needs you" | Kept; obligations and hour deadlines added (UXD-022) |
| `/trade/shipments` | stage tabs | Changed: regime, emirate and deposit filters (UXD-023) |
| `/trade/new` | importer opens; one post | Changed: who opens, regimes, legs, clearance per declaration (UXD-024) |
| `/trade/shipment` (file view) | three tabs | Changed: legs, several declarations, Deposits and deadlines tab (UXD-025–UXD-029) |
| `/trade/bl` | bill and eBL | Kept; eBL off (UXD-037) |
| `/trade/bank-set` | bank set | Kept (UXD-033) |
| `/trade/documents`, `/trade/messages`, `/trade/partners` | as built | Kept (UXD-034) |
| `/trade/papers` | national papers, one customs code | Changed: UAE papers, codes per emirate (UXD-020) |
| `/trade/settings` | billing (KNET or card), verification, team | Changed: AED, card only (UXD-034) |
| `/trade/library` | national library | Changed: AE library overlay (UXD-004) |
| `/trade/deadlines`, `/trade/mpci`, `/trade/declaration` | — | New (UXD-028, UXD-036, UXD-032) |
| `/broker` (desk), `/broker/clients` | one licence | Changed: across emirates, cards (UXD-039, UXD-043) |
| `/broker/files`, `/broker/requests`, `/broker/messages`, `/broker/questions`, `/broker/bank-set`, `/broker/file` | as built | Kept (filters as UXD-013) |
| `/broker/declaration`, `/broker/package` | one form, one system | Changed: per profile (UXD-040, UXD-041) |
| `/broker/team`, `/broker/papers` | one licence per person | Changed: cards and licences per emirate (UXD-042) |
| `/broker/library` | national | Changed: overlay (UXD-004) |
| `/broker/new`, `/broker/deadlines` | — | New (UXD-024, UXD-028) |
| `/customs` (pre-arrival), `/customs/arrivals` | one customs, every post | Changed: per administration, regime filter (UXD-045) |
| `/customs/pack` | whole shared file | Changed: the administration's part (UXD-046) |
| `/customs/lookup`, `/customs/questions`, `/customs/library` | one customs | Changed: scoped (UXD-047) |
| `/customs/brief` | per post | Changed: per administration with posts (UXD-047) |
| `/customs/officers`, `/customs/post` | one customs | Changed: scoped (UXD-047) |
| `/federal` | — | New (UXD-048); `/federal/lookup` waits for a `files` grant (GOV-019) |
| `/agency/*` | six national desks, off | Kept built; UAE bodies in the Agencies phase (UXD-049) |
| `/admin` and its pages | as built | Kept; screening adds EOCN; organisations by administration (UXD-051) |
| `/admin/connections`, `/admin/wording` | — | New (UXD-051, UXD-005) |
| `/admin/reset` | sandbox only | Kept |
| `/request`, `/request/bl`, `/request/bank-set` | as built | Kept (UXD-038) |
| `/register` | trading or broker | Changed: three kinds, UAE fields (UXD-020) |
| `/login`, `/account`, `/join`, `/accept`, `/forgot-password`, `/reset-password`, `/verify-email`, `/workspaces`, `/pay/simulated` | as built; a national ID button | Kept; the button not built (UXD-019) |
| Public site pages: `/` (home), `/about`, `/contact`, `/faq`, `/platform/shipment-files`, `/platform/checks`, `/platform/security`, `/platform/ebl`, `/solutions/importers`, `/solutions/exporters`, `/solutions/logistics`, `/solutions/brokers`, `/solutions/banks`, `/solutions/government` | three languages; national facts | Changed: AE words, two languages, fact flags (UXD-017); `/platform/ebl` kept built and not linked while the eBL is off (CAR-029) |
| `/ebl-rulebook` | linked | Kept built, not linked while the eBL is off (UXD-017) |
| `/privacy`, `/terms` | national law | Changed: UAE content (UXD-018) |
| `/show` | national shots | Changed: UAE scenario shots (UXD-021) |
| Public verify page | removed (owner, audit 2 round 3) | Stays removed |
| `components/shell.tsx` (navigation, bell) | five workspaces | Changed: map of UXD-012, notices by administration (UXD-014) |
| `components/sila/steps.tsx`, `ui.tsx` | step list, badges, tabs | Kept; badges held to the status set (UXD-008) |
| `components/sila/file-view.tsx`, `journey.ts` | one post, four stages | Changed: legs (UXD-025, UXD-026) |
| `components/sila/customs.tsx` `LocationPicker`, `place-picker.tsx` | fixed posts | Changed: places from RUL (UXD-013) |
| `components/sign-drawer.tsx` | a national ID method | Changed: the method not built (UXD-019) |
| `components/lang-toggle.tsx` | three site languages | Changed: two in the AE build (UXD-017) |
| `lib/sila/mail.ts`, `server/src/mail/templates.ts` | 38 kinds | Changed: new kinds, the deployment's sender (UXD-015) |

**Commands the screens of this section run directly**

| Command | Today | UAE build |
|---|---|---|
| `registerCompany` | trading or broker, one code | Changed (UXD-020) |
| `setCustomsCode` | one code | Changed by DEC: per administration, with `validUntil` and `trnLinked` (DEC-022, UXD-020) |
| `addPaper` | national papers | Kept; UAE papers (UXD-020) |
| `createShipment` | importer only, one post | Changed by FIL (UXD-024) |
| `setShared` | one customs | Changed by GOV: per administration (UXD-027) |
| `prepareDeclaration`, `approveDeclaration`, `recordFiled` | one declaration, broker only | Changed by DEC: per declaration; self-clearance (UXD-040, UXD-032) |
| `recordRelease`, `recordStep`, `recordAfterFiling` | release by the importer; after-filing off | Changed: `recordRelease` and `recordAfterFiling` become DEC-013's `recordDeclarationStatus` per declaration; the after-filing steps go through FIL-006's `recordObligation`; each with the authority's reference (UXD-027, UXD-028) |
| `recordPackagePdf` | one system | Changed: per profile (UXD-041) |
| `viewPack`, `markReviewed`, `undoReview`, `askQuestion`, `askDocuments` | one customs | Kept; scoped by administration (UXD-045, UXD-046) |
| `setPostConfig`, `recordBrief`, `setDigest` | per post, one customs | Kept; scoped (UXD-047, UXD-015) |
| `markRead`, `readMessages`, `sendMessage` | as built | Kept (UXD-014, UXD-034) |
| `remindDue`, `sendDigests` | days | Changed: hours and working days (UXD-016) |
| `toppedUp` | KNET or card | Changed by GOV-034: card and Apple Pay (where Tap confirms it), AED (UXD-034) |
| `planAgency`, `recordSample`, `recordResults`, `recordOutcome`, `viewAgencyFile`, `markAgencyChecked` | national desks, off | Kept built; Agencies phase (UXD-049) |
| `decideVerification`, `screened`, `decideAlert` | as built | Kept; EOCN, administrations (UXD-051) |
| `addRule`, `publishBan` | as built | Changed by RUL-003, RUL-038: proposals, approved by another reviewer (UXD-051) |
| `startBl`, `issueBl`, `transferEbl`, `surrenderEbl` | eBL on in demo, off in production | `startBl` changed by CAR-003 and CAR-005 (the `Bill` record); the eBL commands kept, off in the AE build (UXD-037) |

---

## To confirm with authorities

| Authority | What to confirm | Where it is used |
|---|---|---|
| Sharjah Customs (SPCFZA) | Arabic of house and master bills and of the eBL; its own name for the importer code; SILS's Arabic name; the declaration number's format; the upload file's specification (DEC); the term for the arrival endorsement that closes a transit; English "bill of entry" on its screens | UXD-004, UXD-005, UXD-028, UXD-040 |
| Dubai Customs | Arabic of "refund claim" and of a forfeited deposit; the business code's Arabic name; Mirsal 2's Arabic name and number format; English "declaration" or "bill of entry"; the late-claim deduction tiers (RUL) | UXD-004, UXD-005, UXD-028, UXD-040 |
| Abu Dhabi Customs | Arabic names of ATLP and CustomsGX; the number format; the code's name (TAMM) | UXD-040, UXD-020 |
| Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah customs | each system's name in Arabic (Enjaz, Al Saqr, AlFajr; Umm Al Quwain's system is unknown); number formats; the code's and the card's names; RAK's documentary guarantee term and Al Saqr's upload specification | UXD-004, UXD-020, UXD-040, UXD-042 |
| NAIC / ICP | MPCI's Arabic name and its status names; NAIC's Arabic name; the party ID's label; what the federal layer may see | UXD-036, UXD-048 |
| MOFA | the Arabic name of invoice attestation and its reference format | UXD-004, UXD-028 |
| FTA | the TRN's label and format; Arabic of "reverse charge"; the name of a clearing company's registration | UXD-020, UXD-040, UXD-042 |
| Licensing departments and free-zone authorities | Arabic of "trade licence"; the list of licensing authorities (RUL) | UXD-020 |
| CBUAE | whether screens use the dirham sign introduced in 2025 | UXD-001, UXD-010 |
| The telecoms regulator (renamed December 2026) | its new name and initials; whether a UAE accessibility standard applies to a private platform used by government seats | UXD-006, UXD-011 |
| Municipalities and ZAD | the food transfer certificate's name | UXD-050 |
| A UAE lawyer | the privacy notice and terms; the eBL page's wording; whether a new version of the terms must be accepted to keep acting | UXD-017, UXD-018 |

## Open questions for the owner

1. **Domain, contact and sender.** The UAE deployment's domain, its public contact address and the name e-mails come from ("Sila", or
   "Sila by Arkan Labs"). The code holds `sila.team.kw@gmail.com` today (`home.ts:46`).
2. **First language.** Which language a first visit opens in. Today it is English; `CLAUDE.md` holds Arabic-first as a principle. One
   option: the browser's language, else English for the trade and broker workspaces and Arabic for customs and the agencies.
3. **Who signs off the UAE Arabic.** The base glossary says a pilot broker's word settles a term. For the UAE: one pilot broker per
   emirate, or one for all, alongside the authorities' answers above.
4. **Free files on the form.** The price is AED 100 per file (SCOPE §9); whether a company starts with free files is GOV's open question; the form shows whatever is configured.
5. **The release run for two deployments.** Running the AE build's walks and live suites on every release adds to the paid CI
   minutes; the alternative is to run the AE build's full set only on releases that touch it, with its core guards on every run.

## Outside the scope, noted

- A third language (Russian) on the UAE site: SCOPE §8 sets English and Arabic.
- A public verify-a-document page: removed on the owner's answer; not reintroduced.
- A customs desk for deposit refunds: customs decide refunds in their own systems; Sila shows the state in the pack only.
- Screens for land transit through the UAE to Oman and Saudi Arabia (next phase).
- Screens for export of UAE-made goods and for temporary admission, ATA carnets included (later).
- Issuing delivery orders (later, port by port) and switching the eBL on (after the implementing rules).
- The seller's bank's screens (set aside).
- UAE PASS sign-in, signing and eSeal buttons (later).
- Screens to confirm AI-read values (later; a hook only).
- A terminal operator's view and a chamber's view (`code-screens.md` D): not among the scope's modules.
- Free-zone inventory reconciliation and virtual stock guarantee eligibility (`research/free-zones.md` §8).
- E-commerce parcel flows (`research/air-land.md`: a poor fit).
- Hosting in the UAE (later); the site states only where data is held today.
