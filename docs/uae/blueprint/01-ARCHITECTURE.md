# 01 · System architecture and platform (UAE)

Part of the technical blueprint of Sila for the United Arab Emirates. It works to the fixed scope in
[`../SCOPE.md`](../SCOPE.md) and to the research in [`../research/`](../research/). Item IDs: `ARC-nnn`.

## Overview

This section maps the platform under every other section: the deployment and how it is built and started; the emirate
model (seven customs administrations, the federal layer) and the rule that each administration reads only its own
files; the platform tables; the command pipeline's new powers (an authority's answer recorded by the system, time to the
hour, a scheduler that keeps legal cut-offs); one connector framework for every exchange with an outside system; the
reference feeds; identity, signatures, files and the ledger; operations, security, personal data, compliance and
hosting; the API for forwarders' systems; the environments, the release and the tests of this deployment; and the
capacity it is built for.

The system in one view:

```
                   Browser (static Next.js export, profile "ae" baked in)          Forwarders' systems
                                 │  HTTPS, cookie session                            │  HTTPS, integration credentials
                                 ▼                                                   ▼
┌──────────────────────────────────────── one image, PROFILE=ae ─────────────────────────────────────────┐
│ web role: Fastify routes ─ who (caller.ts) ─ parseArgs (registry.ts) ─ execute.ts ─ projection.ts      │
│            │                                     │ rules core (web/src/lib/sila, profile + UAE pack)  │
│            │                                     ▼                                                    │
│            │            one transaction: slice → rules → diff → write (versions) → command log         │
│            │            → ledger events → outbox (mail, exchange) → jobs (deadlines)                    │
│ worker role: scheduler (jobs) · outbox drains · connectors (outbound/inbound) · feeds · ledger batches  │
│ connectors/<id>/{map,parse,transport,simulator}: naic-mpci · shj-sils-file · rak-alsaqr-file · dcsa-pint│
└──────────────┬──────────────────────────────┬──────────────────────────────┬───────────────────────────┘
               ▼                              ▼                              ▼
     Postgres (one database per deployment;   Keycloak (own realm per        Outside systems: NAIC MPCI,
     RLS barrier for government reads)        deployment; UAE PASS later)    emirate systems (files now, M2M later)
```

What this section assumes from the others:

| From | What ARC assumes |
|---|---|
| FIL (02) | The shipment file gains legs, a flow and several declarations (the declaration itself is DEC's); each leg names its post. FIL writes, from the file, the columns ARC-006 indexes (`authorities`, `customs_orgs`, `posts`: FIL-001), with consent per administration from GOV-002, and defines when a file is closed (`closed_at`, FIL-032; ARC-045 counts retention from it). The obligations on the file (FIL-006) carry the deadlines ARC-017 counts. Reading, checks and the AI reading hook are RUL's (RUL-044 to RUL-046). |
| RUL (03) | The UAE pack fills the data ARC gives shape to: posts and their authority, calendars' holidays, deadline rules with their sources, the tariff file, the regulation sources' content, document names. |
| DEC (04) | The declaration itself (DEC-001) and its profiles per emirate's system, the upload-file specifications and mapper for Sharjah (SILS) and Ras Al Khaimah (Al Saqr) (DEC-011), importer codes and broker cards per administration (DEC-020 to DEC-022), and the answers a declaration takes: DEC-013's status kinds, which become ARC-016 subject kinds once DEC-017's machine links exist. |
| CAR (05) | The MPCI filing (CUSCAR out, CONTRL and CUSRES in) as a connector on this framework, its deadlines (24 h / 6 h before loading) and the Gulftainer UCI deadline, delivery orders recorded. |
| GOV (06) | The customs pre-arrival desk's content, the integrity brief and analytics per administration, banks, billing in AED, agency desks (Agencies phase). |
| UXD (07) | The full screen map, navigation, the UAE glossary and every catalogue message's words. ARC names the screens and controls at its own level. |

## Items

| ID | Title | Verdict | Size | Phase |
|---|---|---|---|---|
| ARC-001 | Deployment profile | Generalise | L | Core |
| ARC-002 | One image per deployment: build, start guards, database stamp | Generalise | M | Core |
| ARC-003 | Per-deployment wording layer (the mechanism) | New | M | Core |
| ARC-004 | Customs administrations and the federal layer as organisations | Generalise | L | Core |
| ARC-005 | Posts owned by an authority | Generalise | M | Core |
| ARC-006 | Which files an administration reads | Generalise | L | Core |
| ARC-007 | What an administration reads on a file it shares with another | New | M | Core |
| ARC-008 | Change delivery and kept reads per administration | Generalise | S | Core |
| ARC-009 | Government-side records per administration | Generalise | M | Core |
| ARC-010 | Second barrier: row-level security and the scope guard | New | M | Core |
| ARC-011 | Tenancy and organisation kinds | Configure | M | Core |
| ARC-012 | Shared reference tables with an authority | Generalise | S | Core |
| ARC-013 | Stored files referenced explicitly | Generalise | M | Core |
| ARC-014 | File numbers | Configure | S | Core |
| ARC-015 | Keys and secrets per deployment | Reuse, generalise the interface | S | Core |
| ARC-016 | Recording an authority's answer (system command) | New, from an existing pattern | M | Core |
| ARC-017 | Time to the hour: instants, calendars and deadlines | New | L | Core |
| ARC-018 | Distributed scheduler for jobs and legal cut-offs | New | L | Core |
| ARC-019 | Connector contract and folder layout | New | S | Core |
| ARC-020 | Partner registry | Generalise | S | Core |
| ARC-021 | Exchanges and the message archive | Generalise | M | Core |
| ARC-022 | Outbound pipeline | Generalise | M | Core |
| ARC-023 | Inbound pipeline | Generalise | M | Core |
| ARC-024 | Transports: HTTPS/REST and SFTP | New | M | Core |
| ARC-025 | Transport: SOAP with WS-Security | New | M | Later |
| ARC-026 | UN/EDIFACT syntax layer and CONTRL | New | M | Core |
| ARC-027 | File exchange through the user (download a filing file, upload an authority's receipt) | New | M | Core |
| ARC-028 | Simulators | New | M | Core |
| ARC-029 | Health, limits, circuit breakers and reconciliation | New | M | Core |
| ARC-030 | Connections screens for Sila's admin | New | M | Core |
| ARC-031 | The DCSA exchange moved onto the framework | Generalise | M | Core |
| ARC-032 | Feed framework | Generalise | M | Core |
| ARC-033 | UAE tariff file and its refresh | Configure | M | Core |
| ARC-034 | CBUAE exchange rates | Configure | S | Core |
| ARC-035 | The UAE Local Terrorist List (EOCN) in screening | New | M | Core |
| ARC-036 | UAE holidays and weekends | Generalise | M | Core |
| ARC-037 | Comtrade reporter 784 | Configure | S | Core |
| ARC-038 | Regulation watcher sources for the UAE | Configure | S | Core |
| ARC-039 | Sign-in (Keycloak) for the UAE deployment | Configure | S | Core |
| ARC-040 | UAE PASS sign-in and signing (hook) | New | L | Later |
| ARC-041 | Signatures and Sila's seal | Configure | S | Core (qualified signature: Later) |
| ARC-042 | Uploads, type checks and scanning | Reuse | S | Core |
| ARC-043 | Evidence ledger and anchoring | Reuse | S | Core |
| ARC-044 | Status checks and alerts | Generalise | S | Core |
| ARC-045 | Retention with UAE periods | Generalise | M | Core |
| ARC-046 | Security for a multi-authority deployment | Generalise | M | Core |
| ARC-047 | PDPL: data sent abroad and sub-processors | Generalise | M | Core |
| ARC-048 | Compliance path (ISO 27001, ISO 22301; DESC, ADISS, UAE IA) | New | L | Core (ISO 27001); Later (DESC, ADISS) |
| ARC-049 | Hosting now, and the move to UAE hosting | Configure now; new later | S now; L later | Core; Later |
| ARC-050 | Customer API for forwarders' systems | Generalise | M | Core |
| ARC-051 | Environments and release for the UAE deployment | Configure | S | Core |
| ARC-052 | Test regime for the UAE deployment | Generalise | L | Core |
| ARC-053 | Capacity and non-functional requirements | New | M | Core |

Sizes are for one engineer who knows the codebase, and include what the repo's rules require: catalogue messages in
English and Arabic, a policy rule for every new action, page models, walks and live suites.

---

## A. The deployment

### ARC-001 · Deployment profile

**Purpose.** Everything that makes this deployment the UAE's is one typed profile, read by the rules core, the server
and the browser; no module outside the profile names a country, time zone, currency, calendar, legal entity or contact.

**Who.** Sila's engineers set it at build time; Sila's admin reads it (Admin workspace, Platform health); every party
sees its effects (dates, amounts, names).

**Today in the code.** One country is written into the code in these places:

| Where | What it holds today | Verdict |
|---|---|---|
| `web/src/lib/sila/home.ts:8-17` `HOME` | country, capital, time zone `Asia/Kuwait`, locales `en-GB`/`ar-KW`, weekend `[5, 6]`, currency KWD with 3 decimals | generalise: becomes `DEPLOYMENT.home` |
| `home.ts:26-43` `HOLIDAYS` | one country's holidays, ending 2027-02-26 | replaced by calendars (ARC-036) |
| `home.ts:46` `CONTACT` | `sila.team.kw@gmail.com` | profile |
| `home.ts:49` `isHome` | a company in the home country (about 20 call sites) | keep, reads the profile |
| `server/src/core/execute.ts:52` `KUWAIT_YEAR` | the year in file numbers, in one time zone | profile time zone (ARC-014) |
| `server/src/pdf/seal.ts:34` | the seal's location `"Kuwait"` | profile |
| `server/src/routes/ops.ts:67,78` | SQL `at time zone 'Asia/Kuwait'` | parameter from the profile |
| `infra/stack/compose.yaml:200` | `TZ: Asia/Kuwait` | profile |
| `server/src/lib/get.ts:80` | the feeds' user agent names the contact mailbox | profile contact |
| `server/src/reference/comtrade.ts:13` | reporter `414` | profile (ARC-037) |
| `server/src/reference/fx.ts`, `server/src/config.ts:196` | the central bank's page, column `ref_fx_rates.kwd` (`server/src/db/schema.ts:723`) | profile (ARC-034) |
| `server/src/pay/tap.ts:39`, `server/src/pay/sim.ts:28`, `web/src/lib/sila/billing-ui.ts:11` | currency `"KWD"`, KNET | profile (billing itself: GOV) |
| `web/src/app/login/login-form.tsx:72`, `web/src/components/sign-drawer.tsx:94` | a national mobile ID button | profile `signIn.idps` (ARC-039) |
| `server/src/regulation/sources.ts:36-103` | the watcher's sources | profile list (ARC-038) |
| `server/src/ops/retention.ts:14` `KEPT` | retention periods | profile (ARC-045) |
| `web/src/lib/sila/env.ts:77` `afterFiling` | after-filing work off | on in the UAE profile (scope §4; FIL, DEC carry it) |

**Mechanism.**

- Type `Deployment` in `web/src/lib/sila/profiles/types.ts`; one folder per deployment, `web/src/lib/sila/profiles/ae/`,
  holding `index.ts` (the profile), the pack's entry point (RUL), the wording overrides (ARC-003), the base and test
  scenarios (ARC-052), the legal pages' source. The active profile is chosen at build (ARC-002).
- `home.ts` keeps its exports so its call sites don't move: `export const HOME = DEPLOYMENT.home`; `CONTACT`,
  `isHome` read the profile; `HOLIDAYS` is removed (calendars, ARC-036).
- The profile's fields and the UAE's values:

| Field | Type | UAE value | Basis |
|---|---|---|---|
| `id` | `"ae"` | `ae` | — |
| `home.country` | ISO 3166-1 alpha-2 | `AE` | — |
| `home.city` | `Bi` | Abu Dhabi / أبوظبي (a company's city where none is given) | capital |
| `home.timeZone` | IANA | `Asia/Dubai` (UTC+4, no daylight saving) | IANA tz database |
| `home.locale` | per language | `en-GB` (day-month-year, as the product writes dates today: UXD-001); `ar-AE-u-nu-latn` (Western digits, as the code uses today) | CLDR |
| `home.weekend` | weekdays | `[6, 0]` Saturday and Sunday: the federal calendar; other calendars in ARC-036 | u.ae, federal working hours (from 1 Jan 2022) |
| `home.currency` | `{ code, ar, decimals }` | `AED`, `د.إ`, 2 | ISO 4217 (minor unit 2; `web/src/lib/format.ts:155` `minorUnits` already reads it) |
| `entity` | `{ name: Bi; licence: { authority; number }; address; vat?: { registered; trn?; rate } }` | Arkan Labs; licence number and issuing authority from its trade licence; its VAT registration for Sila's tax invoices (GOV-038) | SCOPE §1; number and TRN: owner to supply |
| `contact` | e-mail | a mailbox on the UAE deployment's domain | owner question 1 |
| `mail` | `{ from; replyTo }` | the same domain | — |
| `seal` | `{ name; location }` | Sila, issued to Arkan Labs; location "United Arab Emirates" | ARC-041 |
| `fileRef` | pattern | `SF-{yy}-{n:5}` | ARC-014 |
| `signIn.idps` | list | `[]` now; `["uaepass"]` once ARC-040 lands | SCOPE §8 |
| `payments` | `{ gateway; currency; methods }` | gateway Tap, AED; methods to confirm with the gateway | SCOPE §6 (payments in AED); GOV |
| `feeds` | ids | FX `cbuae`; Comtrade reporter `784`; lists `un, eu, ofac, uk, us, eocn`; watcher sources `ae` | ARC-034, 035, 037, 038 |
| `calendars` | ids | `ae-federal` (default), `ae-shj-gov`, `ae-business`, `ae-banks`, `ae-24x7` (RUL-050) | ARC-036 |
| `retention` | periods | ARC-045 | ARC-045 |
| `hosting` | `{ provider; region; inCountry }` | Render and Neon, Frankfurt; `inCountry: false` | SCOPE §8 (UAE hosting later) |
| `switches` | env flags | `ebl: false` (scope §6), `agencies: false` until the Agencies phase, `afterFiling: true`, `sellerBank: false` (GOV-033) | SCOPE §2, §4, §5, §6 |
| `pack` | id | `ae` (RUL) | — |

- SQL that names a time zone takes it as a parameter (`$n::text`, `HOME.timeZone`), never a literal.
- The profile is shown read-only to Sila's admin.

**Screens and controls.** Admin workspace → Platform health (`/admin/health`), a "Deployment" card (النشر):

| Label (EN) | Label (AR) | Value |
|---|---|---|
| Deployment | النشر | `ae` |
| Country | الدولة | United Arab Emirates / الإمارات العربية المتحدة |
| Time zone | المنطقة الزمنية | Gulf Standard Time (UTC+4) / توقيت الخليج (UTC+4) |
| Currency | العملة | AED |
| Operated by | المشغّل | Arkan Labs (the entity record) |
| Rules pack | حزمة القواعد | pack id and its release digest |
| Hosting | الاستضافة | provider and region |

States: always filled; the card has no empty or error state, because the server does not start with a profile that
does not hold (ARC-002).

**Edge cases.** A party abroad reads times in its own zone where it chose one (`/account`, `chooseZone`); a deadline
always shows the profile's zone beside it (ARC-017). Amounts round to 2 places through `roundTo` (`format.ts:161`), which
reads the currency's minor unit.

**Legal or authority basis.** Weekend: u.ae, federal working hours. Currency: ISO 4217. Entity: SCOPE §1.

**Size.** L (the hard-coded places above, the folder, the guard, every walk under the profile).

**Dependencies and phase.** ARC-002, ARC-003, ARC-034 to ARC-038, ARC-045; RUL (pack); GOV (billing). Core.

**Acceptance.** No source file outside `web/src/lib/sila/profiles/` holds a country code, time zone, currency code,
legal entity, contact address or holiday as a literal: a guard (`server/scripts/check-profile.mjs`, in
`scripts/check.sh` and CI) fails any. The text audit (`server/scripts/text-audit.mjs`) over every UAE walk and the
crawl finds no word on the profile's deny list (names of other countries' bodies, currencies, systems).

### ARC-002 · One image per deployment: build, start guards, database stamp

**Purpose.** One code base; each build produces the image of one deployment; an image starts only against its own
database and settings.

**Who.** Sila's engineers (build), the deploy script, Sila's admin (reads the release and profile on Platform health).

**Today in the code.** `HOME` is a constant baked into the browser bundle and the server; the tariff JSON is baked into
the image (`server/src/main.ts:65` `loadTariffFile`); the server's start (`main.ts:51-127`) migrates, loads the
tariff, rates, rules and rechecks files, with no check of which country's database it opened. Verdict: generalise.

**Mechanism.**

1. **Choosing the profile.** `node scripts/profile.mjs ae` writes `web/src/lib/sila/profiles/active.ts`
   (`export * from "./ae"`; ignored by git; the default written by `npm ci` is the existing profile). Every build, test
   and typecheck entry point (`scripts/check.sh`, `server/scripts/build.mjs`, `next build`, `server/scripts/test.mjs`)
   runs it first from `SILA_PROFILE`. The rules core imports `./profiles/active` only; nothing else imports a profile
   folder directly (guard in `server/scripts/check-core-boundary.mjs`).
2. **The image.** The Dockerfile takes `ARG PROFILE`, runs the build with it, and labels the image
   `sila.profile=<id>`; the tariff file and the pack's data come from `profiles/<id>/`.
3. **Start guards**, in `main.ts` before `migrate`:
   - `PROFILE` (env) must equal `DEPLOYMENT.id`; otherwise the server writes one line saying which image and which
     setting disagree and exits 78, changing nothing (as `keysHold` does today, `main.ts:73-77`).
   - The database stamp: `settings` row `deployment = { id, at, release }`. Absent and the database has no
     organisations: written. Absent and organisations exist: written only when `PROFILE` is the existing deployment
     (its databases predate the stamp). Present and different: exit 78.
   - Production for the UAE profile refuses to start without `FILES_KEY` (ARC-015) and with any partner in simulator
     mode (ARC-028).
4. **Base data.** `npm run db:seed -- base` loads the profile's base scenario (`server/src/core/fixtures.ts:22-34`
   generalised): Sila (operator), the administrations and federal bodies (ARC-004), the agencies (dormant), the posts
   (ARC-005), the calendars (ARC-036), the rules (RUL).
5. **What `/api/health` answers** (`server/src/routes/api.ts:177`): adds `profile` and `release` (for the deploy
   script's check that the right image is live).

**Screens and controls.** Platform health → Deployment card (ARC-001) shows the release digest beside the profile.

**Edge cases and failures.** A UAE image pointed at another deployment's database: refused at start, nothing written,
the log line names both. A migration is shared by every deployment (one schema); a migration that only one profile
needs carries no data, only structure.

**Legal or authority basis.** None (engineering).

**Size.** M.

**Dependencies and phase.** ARC-001, ARC-051. Core.

**Acceptance.** For every pair (image profile, `PROFILE` setting, database stamp), the server either starts with all
three equal or exits 78 before its first write: a guard over the start function's decision table, every combination.

### ARC-003 · Per-deployment wording layer (the mechanism)

**Purpose.** The UAE deployment speaks UAE practice in English and Arabic without changing the other deployment's
text, and without breaking the wording architecture.

**Who.** Sila's engineers and the reviewer of the UAE glossary (UXD owns the words).

**Today in the code.** One catalogue, `web/src/lib/sila/msg-catalogue.ts` (3,353 entries, 46 name a country), one
English and one Arabic per entry; 37 sentences in the core name the country (`docs/uae/research/code-core.md`); the
country is written as a word, not a typed value; the glossary bans "بوليصة", which is UAE practice for a bill of
lading (`docs/uae/research/code-screens.md`); the library's document names carry national issuers. Verdict: new layer
on the existing architecture (`docs/build/WORDING-ARCHITECTURE.md`).

**Mechanism.**

- A typed value `{ home: true }` in `msg.ts`, rendering the deployment's country name in each language (the country's
  record, `countries.ts`), so no sentence writes a country.
- An override catalogue per profile, `profiles/ae/msg-catalogue.ts`: entries by the base catalogue's ids, each with
  English and Arabic. The formatter (`msg-format.ts`) reads the override first, then the base. An override may change
  words only: its placeholders and their kinds must equal the base entry's.
- A library overlay per profile, `profiles/ae/library.ts`: the document names and issuers of UAE practice (contents:
  UXD and RUL), applied by `library.ts` so a document still has one name, the library's.
- A glossary per profile: `docs/build/ARABIC-TERMS.ae.md`, read by the term checks for the UAE profile.
- The public site and legal pages: a source per profile under `profiles/ae/site/` (UXD content; legal pages name
  Arkan Labs and UAE law, reviewed by counsel).
- The checks (`check-wording.mjs`, `check-values.mjs`, `check-facts.mjs`, the catalogue contract tests in
  `server/test/msg-catalogue.test.ts`) run per profile; the ratchet's baseline is per profile
  (`docs/build/wording-baseline.ae.json`).

**Screens and controls.** None of its own.

**Edge cases.** An entry the override doesn't hold falls back to the base; if the base entry names another country, the
UAE text audit fails it, so the override must carry it.

**Legal or authority basis.** None (engineering); terms from UAE practice (UXD).

**Size.** M (mechanism and checks; the content is UXD's).

**Dependencies and phase.** ARC-001; UXD (glossary and words). Core.

**Acceptance.** Every override entry parses in both languages and has exactly the base entry's placeholders and kinds
(contract test over every entry); the UAE text audit over every walk and the crawl finds no deny-listed word; the other
deployment's walk record shows zero differences (`server/scripts/record.sh`).

---

## B. Emirates, authorities and data scoping

The rule this part carries: **one organisation per customs administration, and each reads only its own files.** The
federal layer reads only what federal law gives it. Decisions stay with each body, in its own system; Sila carries the
request and records the decision with that body's reference.

### ARC-004 · Customs administrations and the federal layer as organisations

**Purpose.** Each of the seven administrations, ICP and NAIC is its own organisation on Sila, so access, notices,
officers, briefs and answers attach to the body that owns them.

**Who.** Sila's admin keeps their records; each administration's officers and heads work in the Customs workspace of
their own organisation; NAIC is reached as a connector partner (ARC-020), with no desk in the Core phase.

**Today in the code.** One customs organisation: `web/src/lib/sila/gov.ts:25` `CUSTOMS = "kgac"`, used 87 times in the
rules core and 93 times as the literal; `gov.ts:54` `isGov` compares with it; `server/src/http/bus.ts:3,112`,
`server/src/http/kept.ts:2,76,82`, `server/src/core/persist.ts:5,120,134` route changes to it. The organisation kinds
already include `customs` and `agency` (`web/src/lib/sila/types.ts:18`). Verdict: generalise; the existing deployment
becomes one administration that owns every post, so its behaviour does not change.

**Mechanism.**

- An organisation of kind `customs` takes as its id the id of its administration in the pack (RUL-002), as today's
  customs organisation's id is its body's (`kgac`): one organisation per administration holds by construction. Its
  level (RUL-002 `kind`: `customs` for an emirate's administration, `federal` for ICP and NAIC), emirate (ISO
  3166-2:AE), calendar and systems are read from that pack record through `administration(st, org)`; the organisation
  stores none of them. `Org` gains only what is the organisation's own:

```ts
type Org = { /* … today's fields … */
  grants?: Grant[];           // federal bodies only: what a federal instrument gives it to read on Sila (GOV-019); none by default
  domains?: string[];         // its official e-mail domains (GOV-001, GOV-016)
  jurisdiction?: Jurisdiction; // kind `agency`, from the Agencies phase (GOV-020)
};
type Grant = { sees: "aggregate" | "files"; instrument: { ref: string; date: string; url?: string };
  what?: FieldSet; from: string; until?: string };   // GOV-019: `files` is not designed until an instrument names the fields
type Jurisdiction = { level: "emirate" | "federal"; emirates?: string[] /* ISO 3166-2:AE */ };
```

- NAIC receives MPCI filings through its connector (ARC-019, CAR); that needs no grant, since it reads nothing on Sila.
- The base scenario (ARC-002) creates these organisations; their English and Arabic names are their official names as
  each body publishes them (pack data, RUL-002, never words in code):

| Id (RUL-002) | Emirate | Body (research: `legal.md`) | Level |
|---|---|---|---|
| `dxb` | AE-DU Dubai | Dubai Customs (in PCFC), جمارك دبي | emirate |
| `auh` | AE-AZ Abu Dhabi | General Administration of Customs (under ADDED) | emirate |
| `shj` | AE-SH Sharjah | Sharjah Ports, Customs and Free Zones Authority (SPCFZA) | emirate |
| `ajm` | AE-AJ Ajman | Department of Ports and Customs | emirate |
| `uaq` | AE-UQ Umm Al Quwain | Ports, Customs and Free Zone Corporation | emirate |
| `rak` | AE-RK Ras Al Khaimah | Customs Department | emirate |
| `fuj` | AE-FU Fujairah | Fujairah Customs | emirate |
| `icp` | — | Federal Authority for Identity, Citizenship, Customs and Port Security, الهيئة الاتحادية للهوية والجنسية والجمارك وأمن المنافذ | federal |
| `naic` | — | NAIC (under ICP) | federal |

- `gov.ts` loses `CUSTOMS` and gains functions every reader calls: `isCustoms(st, org)`, `administrationOf(st, post)`
  (the post's authority, ARC-005), `administrationsOf(s)` (the administrations of the file's legs and declarations, from FIL; GOV and FIL call it),
  `federalBodies(st)`. `isGov(st, org)` becomes `isCustoms(st, org) || kind === "agency"`.
- Policy (`web/src/lib/sila/policy.ts`):
  - `customsSees(st, a, s)` (today `policy.ts:299-301`): `kind === "customs" && person && reached(s, a.org)`, where
    `reached` is the file's per-administration customs side (`customsBy`, GOV-002: consented, documents sent, not
    withdrawn), indexed as `customs_orgs` (ARC-006);
  - `headsPost(st, a, post)` (today `policy.ts:227`): also requires `administrationOf(st, post) === a.org`;
  - every rule that compared an organisation with `CUSTOMS` compares with the administration the act concerns (the
    leg's, the declaration's, the question's asker).
- A federal body reads only through a grant (GOV-019); no grant is given in the Core phase (to confirm with ICP and
  NAIC what federal law gives each). Its seats work in the federal workspace (`/federal`, UXD-048), empty until a grant
  is recorded.
- An administration's record cannot be removed or suspended by Sila (`canRemoveOrg`, `suspendOrg` refuse kind
  `customs`); its people come and go as today.

**Screens and controls.**

- Admin → Organisations (`/admin/organisations`): a filter "Customs administrations" (الإدارات الجمركية); each row: the
  body's name; Emirate (الإمارة); Level (المستوى): Federal (اتحادي) or Emirate (محلي); Posts (المنافذ), a count;
  Officers (الموظفون), a count. "Remove" and "Suspend" are not offered on these rows (the policy refuses them).
- Workspace picker (`/workspaces`): a customs seat reads "{administration} · {post}", or "{administration} · every
  post" for its pre-arrival desk (a person without a post, as today).

**Edge cases.** A person who moves to another administration gets a seat there (a person belongs to one
organisation). An emirate transferring its customs powers to ICP (DL 14/2021 Art. 13, `legal.md`) is a data
migration: its posts' authority changes; its files' histories keep who acted.

**Legal or authority basis.** UAE Constitution Arts. 11, 120(6), 122 (customs law federal, operations local); DL
14/2021 (ICP); each emirate's law (`legal.md`, table "Local customs bodies"); SCOPE §1 and §5.

**Size.** L (about 180 references, rules, tests).

**Dependencies and phase.** ARC-005, ARC-006; FIL (legs, customs side per administration); DEC (system profiles).
Core.

**Acceptance.** The rules core exports no single customs organisation (guard: `CUSTOMS` and the literal absent outside
`profiles/`); every customs assertion in every walk holds for the administration of the leg it concerns.

### ARC-005 · Posts owned by an authority

**Purpose.** Every post (port, airport, land crossing, inland or dry port, free-zone gate) belongs to exactly one
administration, so a file's leg finds its customs, and a desk lists only its own posts.

**Who.** RUL fills the posts; Sila's admin reads them; each administration's heads set their own posts' settings.

**Today in the code.** `web/src/lib/sila/catalog.ts:318` `POSTS`: a constant of 7 posts (name, customs name, mode,
pilot, LOCODE, the neighbour a land post faces); table `posts` (`server/src/db/schema.ts:115`) holds only each post's
settings (`PostConfig`, `types.ts:249`: notice days and who set them); `server/src/routes/api.ts:257` checks a desk's
posts against the constant. Verdict: generalise.

**Mechanism.**

- Table `posts` gains columns `authority text not null` (an administration's id), `emirate text`, `kind text` (`sea`,
  `air`, `land`, `inland`, `zone`), `locode text`, `active boolean not null default true`. Its JSONB holds the post's
  record: name (`Bi`), the customs office's name, modes, LOCODE, the neighbour faced, the free zone it serves, the
  emirate system's own code for it (DEC), and `PostConfig`.
- The pack (RUL) holds the post list; `publishPosts` at start (like `publishRules`, `main.ts:93`) inserts new posts and
  updates changed ones, never deleting a post a file names (it sets `active: false`).
- Core functions: `postOf(st, id)`, `postsOf(st, authority)`, `administrationOf(st, post)`; `POSTS` is removed.
- `setPostConfig` (registry) stays; its policy becomes `headsPost` with the authority check (ARC-004).

**Screens and controls.**

- Customs → Post settings (`/customs/post`): the post picker lists only the posts of the officer's administration.
- The rules workspace's "Places" tab (المنافذ, RUL-056), read-only here: columns Post (المنفذ), Emirate (الإمارة), Authority (الجهة),
  Kind (النوع), LOCODE, Active (نشط). Filter by emirate and kind. Empty state: none (the pack always holds posts).

**Edge cases.** Where clearance moves between administrations by an authority's notice (Ajman-bound cargo cleared in
Sharjah since 15 Dec 2026, `ports.md` §1), the post's authority stays; the routing rule is RUL's and FIL's. A retired
post stays on the files that name it.

**Legal or authority basis.** Each administration's own posts (RUL; `ports.md`, `emirates.md`).

**Size.** M.

**Dependencies and phase.** ARC-004; RUL (post list). Core.

**Acceptance.** Every post has exactly one authority, which is an organisation of kind `customs` with level `emirate`
(guard at publish and in the suite); every leg's post on every walk resolves to one.

### ARC-006 · Which files an administration reads

**Purpose.** An administration's officers read a file only once it has reached that administration; a file reaching
Sharjah does not reach Ras Al Khaimah unless it also has a leg there and reached it.

**Who.** Officers and heads of each administration (Customs workspace); the importer and its broker decide consent
(FIL).

**Today in the code.** `server/src/core/projection.ts:187`: `if (v.ws === "customs") return ["shared and not
cancelled", []]` — every officer reads every shared file. The same holds in `postCounts` (`projection.ts:131`),
`noAccessFiles` (`projection.ts:159-170`, every not-shared file arriving within 60 days, by number, post and party
names), `seesBlob` (`projection.ts:473`), `deskPosts` (`projection.ts:65-68`); the index columns are written in
`server/src/core/rows.ts:52-54` (`post: s.post`, `shared: atCustoms(s)`). Verdict: generalise.

**Mechanism.**

- New columns on `shipments`, written from the file by `rows.ts` on every save:

| Column | Type | What it holds | From |
|---|---|---|---|
| `customs_orgs` | `text[] not null default '{}'` | the administrations the file reached (consent given, documents sent, not withdrawn) | the customs side per administration (`customsBy`, GOV-002) |
| `authorities` | `text[] not null default '{}'` | the administrations of every leg's post and every declaration | FIL legs, DEC declarations |
| `posts` | `text[] not null default '{}'` | every leg's post | FIL legs |
| `post` | `text not null` (kept) | the first entry leg's post | FIL |
| `shared` | `boolean` (kept) | `cardinality(customs_orgs) > 0` | derived |

  GIN indexes on the three arrays.

- The reads, each changed:

| Read | Today | UAE |
|---|---|---|
| `scopeOf` customs | `shared and not cancelled` | `$1 = any(customs_orgs) and not cancelled` |
| `scopeOf` federal body | (none) | by its grants; none: `false` |
| `postCounts` customs | `shared and …` grouped by `post` | `$2 = any(customs_orgs) and …`, grouped by `unnest(posts)` kept to `postsOf(org)` |
| `noAccessFiles` | every not-shared file near arrival | `$1 = any(authorities) and not ($1 = any(customs_orgs))`, same columns, through the function of ARC-010 |
| `seesBlob` customs | `shared` | `$2 = any(customs_orgs)` |
| `deskPosts` | the person's post and those asked | kept to `postsOf(v.org)`; "all" means all of the administration's |
| `/api/state` `posts` (`api.ts:257`) | checked against `POSTS` | checked against `postsOf(viewer.org)`; another administration's post is dropped |
| `lookupFiles` (`projection.ts:142-156`) | scope as above | unchanged: it reads through `scopeOf` |

- Rules side: `customsSees` per administration (ARC-004); `execute.ts:92-95` `seesFile` follows it, so a refusal on a
  file of another administration answers "not found" (as today for a file the caller has no part in).
- Withdrawal of consent for one administration (GOV-002's `setShared(file, false, admin)`) removes it from `customs_orgs`; the file then shows on that
  administration's "Arriving, no access" list with "Access withdrawn", as today.

**Screens and controls.** Customs workspace, overview and arrivals (`/customs`, `/customs/arrivals`):

| Control | EN | AR | Values and states |
|---|---|---|---|
| Location filter | Location | الموقع | the administration's posts and "Every post" (جميع المنافذ); a post of another administration never appears |
| Tab | Arriving, no access | واردة دون اطلاع | files with a leg at its posts that have not reached it: number, post, day, parties; filters "Not granted" (لم يُمنح الاطلاع) and "Access withdrawn" (سُحب الاطلاع), as today |
| Empty state | No files have reached {administration} yet | لم يصل أي ملف إلى {administration} بعد | catalogue message with the organisation as a typed value |

**Edge cases.** A route change that removes the administration's leg after the file reached it: it keeps reading the
file until the file ends or consent is withdrawn, and FIL shows the leg as no longer arriving there. A cancelled file
leaves every desk (today's rule).

**Legal or authority basis.** SCOPE §5 ("Each sees only its own files"); GCC Common Customs Law Arts. 47-49 (the
declaration is lodged with the customs office of its post).

**Size.** L.

**Dependencies and phase.** ARC-004, ARC-005, ARC-010; FIL (legs, consent per administration). Core.

**Acceptance.** For every walk state and every administration: the files in its projection are exactly those whose
`customs_orgs` name it and are not cancelled; its "Arriving, no access" list holds only files whose `authorities` name
it and whose `customs_orgs` don't (guard over every walk state, in the walk lanes).

### ARC-007 · What an administration reads on a file it shares with another

**Purpose.** On a file with legs in two administrations (landed at Khor Fakkan, cleared at Jebel Ali or in Ras Al
Khaimah), each reads its own leg and declaration in full, and of the other leg only the references its own regime
relies on.

**Who.** Officers of each administration on the file.

**Today in the code.** `web/src/lib/sila/view.ts` trims a file per viewer (`viewForPaced`, `seesDoc`, releases); there is
one customs, so nothing is trimmed between administrations. Verdict: new.

**Mechanism.**

- `view.ts` gains `forAdministration(st, s, org)`, applied after the existing trimming for customs viewers:
  - legs at its posts: whole;
  - other legs: post, administration, mode and state only;
  - declarations filed in it: whole; others: only what GOV-003's table gives another administration on the same file
    (type, number and state; an endorsement's reference and date where its own security needs it: for example the
    origin's transit declaration number and its state for the destination; the destination's arrival endorsement for
    the origin's deposit refund), held as the table `CROSS_REFS[procedure][role]` (FIL-002 procedures, the leg's role);
  - documents: only those released to it (today's `releases` and `seesDoc`, with the administration as the target);
  - checks and findings: only on documents it sees;
  - questions: only its own;
  - deposits and guarantees: only the securities lodged with it (FIL-008);
  - agencies' work: only that of agencies within its jurisdiction (Agencies phase).
- The trimming is a function of state, so a screen, an e-mail and the API read the same.

**Screens and controls.** Customs → file pack (`/customs/pack`), the "Route and declarations" tab (GOV-010, UXD-046):
other administrations' legs, one line each: post, administration, state, and the cross-reference where there is one.

**Edge cases.** A document both administrations use (the invoice): released to each, read by each. A question asked
by one administration is not seen by the other.

**Legal or authority basis.** SCOPE §5; GCC Common Customs Law (transit under guarantee, closure by the receiving
office; `free-zones.md` §1).

**Size.** M.

**Dependencies and phase.** ARC-006; FIL (legs, procedures); DEC (declarations); GOV-003 (what another administration sees). Core.

**Acceptance.** For every walk state with two administrations: no field of the other administration's declaration
outside `CROSS_REFS` appears in an administration's view (a structural comparison of the view object, every state).

### ARC-008 · Change delivery and kept reads per administration

**Purpose.** A change reaches the screens of the administrations whose files it touched, and no other.

**Who.** Officers' open screens (server-sent events) and the kept reads of each desk.

**Today in the code.** `server/src/core/persist.ts:120` names `CUSTOMS` for any change to a shared file; `:134` for a
brief; `server/src/http/bus.ts:112`: every customs or agency desk hears every change naming `CUSTOMS`;
`server/src/http/kept.ts:76,82` count and query the same. Verdict: generalise.

**Mechanism.**

- `persist.ts` `touched`: for `shipments`, each organisation in `customs_orgs` of the row and of the row as it was;
  for `briefs`, the brief's `org` (ARC-009).
- `bus.ts` `hears`: the `CUSTOMS` clause goes; a customs or agency desk hears a change naming its own organisation
  (the clause above it already does that).
- `kept.ts`: `heardBy` and `since` drop the `CUSTOMS` term.

**Screens and controls.** None; an officer's screen updates only for its own files.

**Edge cases.** Consent withdrawn: the row as it was names the administration, so its screens drop the file at once.

**Legal or authority basis.** SCOPE §5.

**Size.** S.

**Dependencies and phase.** ARC-006. Core.

**Acceptance.** For every command in every walk: the organisations a change names include every organisation whose
projection of the changed files differs, and no administration is named for a file outside its scope before or after
(guard over every walk command).

### ARC-009 · Government-side records per administration

**Purpose.** An administration's log, briefs, notices, officers, join links and post settings are its own.

**Who.** Officers and heads of each administration; Sila's admin.

**Today in the code.** `projection.ts:264`: a customs reader's audit is `ws = 'customs' and (post is null or post =
$1)`, every administration's together; `projection.ts:173-179` `briefsSeen` by post only; table `briefs`
(`schema.ts:121`) has no organisation; `recordBrief` (`server/src/core/registry.ts:289`) takes a post; the customs join
link (`api.ts:397,405`; `server/src/routes/auth.ts:568-635`) and officers page (`/customs/officers`) serve the one
customs. Verdict: generalise.

**Mechanism.**

| Record | Change |
|---|---|
| Audit (customs reader) | `org = $1 and ws = 'customs' and ($2::text is null or post = $2)` |
| Integrity brief | `briefs` gains `org text not null`; `recordBrief` takes the administration and the post; `briefsSeen` reads `org = $1 and (…)`; GOV makes one per administration and post |
| Notices | already by organisation (`schema.ts:130-138`) |
| Officers and access | already by organisation; the join link carries the administration; `decideJoin` by that administration's head |
| Post settings | `setPostConfig` only on its own posts (ARC-005) |
| Shift-start e-mail | counts of its own posts only |
| File views (`viewPack`) | logged under the administration; the trader's access log names the administration |

**Screens and controls.** Customs → Officers and access (`/customs/officers`): the list of the administration's own
people; "Invite an officer" (دعوة موظف); "Join link" (رابط الانضمام) with "Copy" (نسخ) and "Close the link" (إغلاق
الرابط); requests to join with "Accept" (قبول) and "Decline" (رفض), for heads only (disabled for others, with the reason
"Only a head of post decides who joins").

**Edge cases.** A join link of one administration opened by a person of another: it joins only the administration it
names.

**Legal or authority basis.** SCOPE §5; GOV (briefs).

**Size.** M.

**Dependencies and phase.** ARC-004; GOV (briefs, desk). Core.

**Acceptance.** Every government-side list in an administration's projection (audit, briefs, notices, people, join
asks) holds only rows of that organisation (guard over every walk state).

### ARC-010 · Second barrier: row-level security and the scope guard

**Purpose.** A defect in one query cannot leak one emirate's files to another: the database refuses rows outside the
reader's scope for government reads.

**Who.** Every government read; no user action.

**Today in the code.** One application login (`server/src/db/roles.ts`), every scope in SQL text built by
`projection.ts`; no row-level security. Verdict: new.

**Mechanism.**

- Postgres row-level security on `shipments`, `docs`, `audit`, `briefs`, `notices` and `messages`, for the
  application's role (the owner role stays outside it; migrations run as owner).
- The government read transaction (`snapshot()` in `server/src/db/q.ts`, used by `projection` for seats in the customs
  and agency workspaces) sets `set local sila.gov_org = '<org>'`; command transactions and workers don't set it.
- Policies:
  - `shipments`: `current_setting('sila.gov_org', true) is null or current_setting('sila.gov_org', true) =
    any(customs_orgs) or current_setting('sila.gov_org', true) = any(agency_orgs)`;
  - `docs`: `shipment is null or exists (select 1 from shipments s where s.id = docs.shipment)` (the shipments policy
    applies inside it);
  - `audit`, `briefs`, `notices`, `messages`: `… is null or org = current_setting('sila.gov_org', true)` (for messages,
    `from_org` or `to_org`).
- "Arriving, no access" (ARC-006) reads files the administration has not reached, so it is a `security definer`
  function `no_access_files(org text)` returning only number, post, arrival, the withdrawal day and the parties' ids.
- The scope guard (ARC-006, ARC-008) runs in the walk lanes; a database lane test checks, for every organisation in
  the scenario, that a government session sees exactly the files that name it.

**Screens and controls.** None.

**Edge cases.** A reader that needs a file of another administration (none in scope) cannot get one by a crafted
request: the database returns nothing. A worker that forgets to unset the setting can't, since it is `set local`.

**Legal or authority basis.** SCOPE §5; research risk "multi-authority is a security issue" (`code-server.md`).

**Size.** M.

**Dependencies and phase.** ARC-006, ARC-009. Core.

**Acceptance.** For every organisation and every file in the scenario and in every walk's saved states, a government
session reads the file if and only if the file names that organisation (database lane guard).

---

## C. Platform data model

The shipment file's own entities (legs, regimes, declarations, deposits, guarantees, deadlines on the file) are FIL's
(02) and DEC's (04). This part changes what sits under them.

### ARC-011 · Tenancy and organisation kinds

**Purpose.** One database per deployment, with organisations as the tenants; every party the scope names is a kind of
organisation with its workspace.

**Who.** Every organisation; Sila's admin verifies them.

**Today in the code.** Organisation kinds `trading | broker | customs | agency | operator | carrier | bank`
(`web/src/lib/sila/types.ts:18`) with profiles `importer | exporter | forwarder` (`types.ts:21`); a company reads the
files it is a party to (`projection.ts:189`, `$1 = any(parties)`); `registerCompany` (`server/src/core/registry.ts:152`)
takes `kind: trading | broker`, a commercial registration, a licence and one customs code; `isHome` (`home.ts:49`)
decides who registers with home-country papers. Verdict: configure.

**Mechanism.**

| Party (SCOPE §2, §5) | Kind | Profile | Workspace |
|---|---|---|---|
| Importer | `trading` | `importer` | Trade |
| Customs broker | `broker` | — | Broker |
| Forwarder, NVOCC | `trading` | `forwarder` | Trade |
| Shipping line, shipping agent | `carrier` | — | Trade, or its request link |
| Supplier abroad | `trading` | `exporter` | Trade, or its request link |
| Importer's bank | `bank` | — | its exchange space and links |
| Customs administration | `customs` (pack record `kind: customs`, RUL-002) | — | Customs |
| ICP, NAIC | `customs` (pack record `kind: federal`, RUL-002) | — | Federal (`/federal`, UXD-048): empty until a grant is recorded (GOV-019) |
| Haulier (bonded trucks between ports and inland clearance points, CAR-038) | `trading` | `haulier` | Trade, or its request link |
| Agency (municipality food control, MOCCAE, MoIAT, EDE …) | `agency` (with `jurisdiction`) | — | Agency (Agencies phase) |
| Sila, operated by Arkan Labs | `operator` | — | Admin |

- `Org` gains, for UAE companies, `emirate` (ISO 3166-2 of the licensing emirate) and `zone` (the free zone authority
  that licenses it, where it is licensed in one). They feed routing (FIL, RUL) and per-administration analytics (GOV).
- `registerCompany`'s `licence` becomes `tradeLicence: { authority, number, expires? }`, kept in `Org.ids.tradeLicence[]` (GOV-044, CAR-001; the issuing body: an emirate's economic department or
  a free zone authority); customs codes and broker cards per administration are DEC's (one code per administration,
  and per person where the emirate issues cards per person: SCOPE §5).
- `isHome(country)` is `country === "AE"`; a free-zone company is a UAE company.
- Each organisation's data stays its own: reads by `parties`, government reads by ARC-006, Sila's staff by permission
  (`staffCan`, `policy.ts:133`).

**Screens and controls.** Register (`/register`), at this section's level: Company type (نوع الشركة): Importer
(مستورد), Customs broker (مخلّص جمركي), Forwarder (وكيل شحن); Emirate of the licence (إمارة الترخيص); Licensed in a free
zone (مرخّصة في منطقة حرة), a yes/no with the zone picked from the pack; Trade licence number (رقم الرخصة التجارية);
Issued by (جهة الإصدار). The form's full fields and checks: DEC, FIL, UXD.

**Edge cases.** A company licensed in two emirates: one organisation, its codes per administration (DEC). A foreign
supplier keeps today's verification (registry, signatory, bank account, chamber).

**Legal or authority basis.** SCOPE §2, §5; GCC Common Customs Law Art. 110 (owners may declare their own goods).

**Size.** M.

**Dependencies and phase.** ARC-004; DEC (codes, cards, papers); FIL (who opens a file). Core.

**Acceptance.** Every organisation of the UAE scenario has a kind and, where the table says so, a profile; every
registration of a UAE company records its licensing emirate (guard over the scenario and the registration rules).

### ARC-012 · Shared reference tables with an authority

**Purpose.** Rules, measures, posts and calendars stay one shared set, each row saying which authority it is for.

**Who.** Sila's admin (rules), heads of post (their post's rules and notice), agencies (measures, Agencies phase).

**Today in the code.** `rules` (`schema.ts:114`), `posts` (`:115`), `measures` (`:116`) are read whole by every viewer
(`projection.ts:195-197`) and heard by everyone (`persist.ts:137`). Rules already carry `when.posts`
(`registry.ts:541`). Verdict: generalise.

**Mechanism.**

- A rule gains `when.admins: AdminId[]` (empty: every administration; GOV-050) beside `when.posts`, indexed as
  `rules.admins text[]`; `addRule` and `toggleRule` (proposals, RUL-003) take it; a head's approval of the rules for its
  post (today's "waits for each post head's next approval") is asked only of heads of those administrations' posts.
- `posts` as ARC-005; `measures` keep `org` (the agency) and are read with the agency's `jurisdiction`.
- New aggregate `calendars` (ARC-036).
- All four stay public reference data: every viewer reads them, as today (they are short: hundreds of rules, about
  35 posts, five calendars: RUL-050).

**Screens and controls.** The rules workspace (`/admin/rules`, RUL-056): a column Authority (الجهة) and a filter by
authority; on the proposal of a checklist rule (`addRule` as a proposal, RUL-003), a field "Applies to" (تنطبق على):
Every administration (جميع الإدارات الجمركية) or one administration (`when.admins`, GOV-050).

**Edge cases.** A rule for one administration on a file with legs in two: it applies to its own leg only (RUL defines
how a rule reads a leg).

**Legal or authority basis.** Each administration sets its own procedures by notice (`legal.md`, "Who writes the
procedures").

**Size.** S.

**Dependencies and phase.** ARC-004, ARC-005; RUL. Core.

**Acceptance.** Every rule's authority is null or an administration; every head's approval request goes only to heads
of posts of that authority (guard over the rules and the approval rule).

### ARC-013 · Stored files referenced explicitly

**Purpose.** A stored file shared by several companies (the same bytes uploaded twice) or kept for an exchange is
deleted exactly when its last use ends.

**Who.** No user action; Sila's admin sees the storage check.

**Today in the code.** `blobs` keyed by SHA-256 across companies (`schema.ts:362`), `blob_uploads` (`:377`),
`blob_chunks` (`:382`); each file under its own AES-256-GCM key wrapped by `FILES_KEY` (`server/src/core/blobs.ts:1-60`);
retention deletes bytes "nothing else uses" by looking only at `docs` (`server/src/ops/retention.ts:88-94`); PDFs
Sila makes are referenced from `shipments` (package), `bank_sets` and `briefs` by SHA-256. Verdict: generalise.

**Mechanism.**

- Table `blob_refs (sha256 text, kind text, ref text, org text, created_at timestamptz, ended_at timestamptz, primary
  key (sha256, kind, ref))`. Kinds: `doc`, `paper`, `package`, `bank_set`, `brief`, `exchange`, `reading`.
- Written in `persist.write` for the tables that name a file, and by the connector framework for exchanges' payloads
  (ARC-021); ended when the row goes (retention, deletion of an account, a removed company).
- The sweep (`sweepBlobs`, `blobs.ts`) deletes bytes, chunks and the wrapped key when a file has no live reference and
  is past the two-day upload grace; the ledger event says so (as `retention.ts` does).
- An interface `BlobStore` with today's Postgres store (`pg-aes`) and, with UAE hosting, an object store (`s3-aes`,
  ARC-049); the key wrapping stays Sila's in both.

**Screens and controls.** Platform health → the "Storage" check (التخزين): bytes used, the share of the plan's limit
(`STORAGE_LIMIT_MB`), files without a reference awaiting the sweep.

**Edge cases.** Two companies with the same file: one row, two references; one company's file ends, the bytes stay for
the other. An exchange payload is a trade record: its reference ends with the file's retention (ARC-045).

**Legal or authority basis.** PDPL (DL 45/2021) on erasure where it applies; GCC Common Customs Law Art. 127 (records
kept 5 years).

**Size.** M.

**Dependencies and phase.** ARC-021, ARC-045, ARC-049. Core.

**Acceptance.** For every stored file, its live references equal the uses found in the tables (a status check,
`storage:refs`, and a database lane guard over the scenario and every walk's saved states).

### ARC-014 · File numbers

**Purpose.** File numbers that read the same in every emirate and never collide.

**Who.** Whoever opens a file (FIL); every party reads the number.

**Today in the code.** `server/src/core/execute.ts:54-57`: `SF-<yy>-<n, 5 digits>` from sequence `file_seq`
(`schema.ts:171`, from 1001), the year read in the deployment's zone (`execute.ts:52`). Verdict: configure.

**Mechanism.** The pattern comes from the profile (`fileRef`); the year is read in `Asia/Dubai`; the UAE database has
its own `file_seq`. A re-export file (its own file, linked: SCOPE §9) takes its own number. References Sila sends to
outside systems derive from the number (ARC-021).

**Screens and controls.** None new.

**Edge cases.** The year turns at midnight in Dubai, not UTC.

**Legal or authority basis.** None.

**Size.** S.

**Dependencies and phase.** ARC-001. Core.

**Acceptance.** Every file number matches the profile's pattern and is unique (database constraint and a guard over
the scenario).

### ARC-015 · Keys and secrets per deployment

**Purpose.** The UAE deployment holds its own keys, none shared with another deployment, each with a rotation path and
a place for a KMS or HSM later.

**Who.** Sila's engineers; the owner holds the production secrets.

**Today in the code.** `APP_SECRET` (`server/src/config.ts:15`, with `_PREVIOUS`), `FILES_KEY` (`:22`, derived from
`APP_SECRET` when unset: `blobs.ts:33-40`), `SEAL_KEY`/`SEAL_CERT` (`:54-55`), `ANCHOR_KEY` (`:80`), `CHAIN_KEY_SEED`
(`:93`), `DCSA_SIGNING_KEY` (`:101`), partner credentials sealed with the app secret (`dcsa_partners.outbound_sealed`,
`schema.ts:461-478`); the start refuses a wrong key (`main.ts:73-77`, `ops/keys.ts`). Verdict: reuse; generalise the
interface.

**Mechanism.**

| Key | UAE deployment |
|---|---|
| `APP_SECRET` | its own; seals request links, year keys, partner credentials |
| `FILES_KEY` | required in production (no derived key) |
| `SEAL_KEY`, `SEAL_CERT` | a certificate issued to Arkan Labs (ARC-041) |
| Partner credentials (ARC-020) | sealed with the row secret (`server/src/core/sealed.ts`), rotated with `APP_SECRET_PREVIOUS` |
| MPCI and other partner certificates (client TLS, signing) | sealed the same way; expiry watched (ARC-029) |
| `ANCHOR_KEY`, `CHAIN_KEY_SEED` | only if anchoring is turned on (ARC-043) |

- An interface `KeyWrap` (wrap, unwrap, id) with today's environment key; a KMS or HSM implementation comes with UAE
  hosting (ARC-049).

**Screens and controls.** Platform health → Keys check (المفاتيح): whether every stored file and link opens under the
keys held (today's start check, shown).

**Edge cases.** A lost `FILES_KEY` makes stored files unreadable: the start check says how many, and Sila stops before
writing.

**Legal or authority basis.** None (engineering).

**Size.** S.

**Dependencies and phase.** ARC-002, ARC-020, ARC-041. Core.

**Acceptance.** The UAE production start refuses a missing `FILES_KEY` and any key equal to another deployment's
(compared by its id, never its value) (guard over the start decision).

---

## D. Command pipeline

Today every change is one command: load the slice, run the rules, diff, write with versions, then the command log,
the ledger, the outbox, in one transaction (`server/src/core/execute.ts:138-249`). The server's registry holds 200
commands (`server/src/core/registry.ts:147-585`, `TYPED`), the same 200 the rules define
(`web/src/lib/sila/actions.ts:8978`, `RAW`); 34 of them are signed acts (`actions.ts:8970`, `SIGNED`). (The research
note counts 231; the code holds 200.) This part adds three powers.

### ARC-016 · Recording an authority's answer (system command)

**Purpose.** An answer from an authority's system (an acknowledgement, a status, a decision) lands on the file through
the rules, with the authority's own reference, the same way every time.

**Who.** The connector framework, as the system (no person); the authority is named as the one that answered. The
parties read the answer on their file.

**Today in the code.** The pattern exists for eBLs: system commands `eblAnswered`, `surrenderAnswered`, `receiveEbl`
(`registry.ts:506-529`, `system: true`), sent from the DCSA code (`server/src/dcsa/pint.ts:297,431`) with an
idempotency key per message. Manual records of another body's decision: `recordFiled`, `recordStep`,
`recordAfterFiling`, `recordRelease` (`registry.ts:251,345-349`). Verdict: new, from the existing pattern.

**Mechanism.**

- Command `recordAuthorityAnswer(answer: AuthorityAnswer)`, `system: true` (refused from the API: `execute.ts:64`):

```ts
type AuthorityAnswer = {
  exchange: string;                 // exchanges.id (ARC-021)
  authority: string;                // the organisation that answered (an administration, NAIC, a carrier, a terminal)
  file: string;
  subject: { kind: string; id: string };   // e.g. an MPCI filing (CAR), a declaration (DEC); kinds defined by sections
  technical?: true;                 // a technical acknowledgement (EDIFACT CONTRL), not a decision
  answer: { code: string; ref?: string; at: string; text?: string; details?: Record<string, unknown> };
};
```

- `need`: the file, and the subject's related rows as its section declares.
- The rules: a table `ANSWERS[subject.kind]` (each section adds its rows) applies the answer. Before it, the command
  refuses (and the exchange becomes `unmatched`, ARC-023) when: the subject is not on the file; the subject's authority
  is not `answer.authority`; the subject is not in a state that takes this code; the answer is older than one already
  recorded for the same subject version (it is kept on the exchange, not applied).
- Idempotency key: `answer:<exchange>`; a message received twice is answered from the command log.
- Ledger event: the command, `by: { org: "sila", person: "connector:<id>", via: "system" }`, plus `authority`,
  `exchange` and the payload's SHA-256.
- File history: "{authority} answered {code} under its reference {ref}" (a catalogue message per subject kind, with
  the authority as a typed organisation, the code as `code`, the reference as `code`).
- Notices: the act table (`workflow/acts.ts`) tells whoever acts next, as each section defines.
- The manual path stays: a person records what the authority's system shows (the sections' own `record…` commands),
  the authority's reference required. An answer recorded by hand and one received later for the same subject: the
  received one is kept as evidence and the two compared; a difference is a flag for the person who recorded it.

**Screens and controls.** On the file, the subject's card shows the answer on one line: "{authority} · {answer} ·
{reference} · {time}" (UXD). Admin → Exchange page (ARC-030): "Applied to {file}" with a link, or "Not applied:
{reason}".

**Edge cases.** An answer that arrives before Sila recorded the send (a race): matched by Sila's own reference on the
exchange. An answer for an older version of a filing: recorded on that version; the subject's state follows the
latest version's answer (CAR, from the MPCI rule that the latest response is followed).

**Legal or authority basis.** CLAUDE.md principle: decisions stay with whoever owns them; Sila records the decision with
that body's reference. MPCI Business Specification Document v1.0 §4 (CONTRL receipt, CUSRES response types).

**Size.** M.

**Dependencies and phase.** ARC-021, ARC-023; CAR (MPCI answers); DEC (declaration answers). Core.

**Acceptance.** Every answer either lands on its subject with the authority's reference, or leaves the exchange
`unmatched` with a reason; no answer changes a subject of another authority (guard over every simulator scenario in
the walks: ARC-028).

### ARC-017 · Time to the hour: instants, calendars and deadlines

**Purpose.** Periods counted in hours and in days (working or calendar), in the right emirate's calendar, computed one
way for every deadline the scope names: MPCI 24 h or 6 h before loading; Gulftainer UCI 2 h after departure; MOFA
attestation 14 days; supporting documents 30 days in Dubai; exit proof 45 days in Dubai plus 45 with a fine; transit up
to 90 days; RAK 30 days; Sharjah one month (SCOPE §4).

**Who.** Every party with a deadline on its file; the scheduler (ARC-018) fires them.

**Today in the code.** Milestones counted in days only (`types.ts:25` `MILESTONES`; `dueBy`); `kwDay` and `kwDays`
(`web/src/lib/format.ts:119,129`, 164 uses) count local days; `closedOn` (`format.ts:141`) reads one holiday list;
`PERIODS` (`web/src/lib/sila/periods.ts`) holds day counts and hours for reminders. Verdict: new.

**Mechanism.**

- This item owns the time arithmetic: one type for a length of time, one counting function, and the calendar
  primitives under it. The data is RUL's (periods, RUL-051; calendars, RUL-050); the deadline on the file is the
  subject owner's (an obligation, FIL-006; an MPCI cut-off, CAR-011), each pointing at a period id, never a number.
- Types in the rules core:

```ts
type Unit = "minutes" | "hours" | "days" | "working_days" | "banking_days" | "months" | "years"; // days = calendar days
type Duration = { n: number; unit: Unit };
type Period = Duration & {                 // the counting rule of one RUL-051 row
  before?: boolean;                        // counted back from the anchor (MPCI: 24 h before loading)
  count?: "from_anchor" | "from_next_day"; // days: whether the anchor's day is day 0 or day 1 (default: next day)
  calendar?: string;                       // RUL-050 id; working and banking days: default the administration's (RUL-002)
};
```

- One function `dueFrom(anchor, period, calendar)` returns the due instant. It is the only code that adds time to a
  date; it is built on RUL-050's calendar primitives (`isClosed`, `addWorking`, `addBanking`, `addHours`), which nothing
  else calls (guard in `check-facts`). The name avoids today's milestone function `dueAt` (`engine.ts:56`), which keeps
  its meaning until the milestones move onto periods:

| Unit | Due instant |
|---|---|
| minutes, hours | `anchor ± n` exactly (`addHours`, on `ae-24x7`) |
| days | the end of the n-th local day counted from the day after the anchor (or the same day), or n days before it |
| working days | the same, skipping the calendar's weekend and holidays (`addWorking`) |
| banking days | the same on the banks' calendar (`addBanking`, UCP 600) |
| months, years | the same day number n months (or years) on (the month's last day where it has none), end of that day |

  A grace period counts from the due instant by the same rules. An anchor that moves (a new loading time, a release
  recorded later) recomputes the due and its jobs.
- The state of a deadline is its subject's: an obligation's `pending | open | done | waived | lapsed` with the flags
  `dueSoon`, `overdue`, `inGrace`, `past` (FIL-006). An authority's extension is recorded with its reference
  (`recordExtension`, FIL-006), never granted by Sila.
- Reminders and the passing of a due run as jobs of ARC-018 (one per threshold instant, key
  `deadline:<file>:<obligation>:<threshold>`), each running FIL-029's system command `remindObligations`.
- `kwDay` is renamed `homeDay` (and `kwDays` `homeDays`): the rename is mechanical; the guard of ARC-001 keeps country
  names out of new identifiers.
- Typed values (UXD-002): a deadline is the `due` kind, which renders "in 5 h 20 min" and "late by 2 days" with Arabic
  plural forms; a length standing alone ("24 hours before loading") is the `duration` kind `{ duration: { n, unit } }`.
- The file gains an index column `next_due timestamptz` (its earliest open reminder or due instant) for the
  scheduler's catch-up.

**Screens and controls.** Every deadline renders through one component, `DueLine` (UXD-009, which owns its words and
placement); the states it shows, from the subject's state:

| State | EN | AR | Rule |
|---|---|---|---|
| More than 48 h left | Due {date} | مستحق في {date} | with the time and "GST" when the unit is hours or minutes |
| 48 h or less | Due in {duration} | متبقٍ {duration} | hours and minutes |
| Late, within grace | Late by {duration}; a fine applies from {date} | متأخر {duration}؛ تُفرض غرامة من {date} | where the rule has a fine |
| Missed | Missed on {date} | فات الموعد في {date} | badge (a real status) |
| Met | Met {date} · {reference} | استُوفي في {date} · {reference} | collapsed to one line |
| Extended | Extended to {date} by {authority} · {reference} | مُدّد حتى {date} من {authority} · {reference} | — |

"Record an extension" (تسجيل التمديد) is FIL-006's control: new date and time, the authority's reference, granted on;
"Record" is disabled until the reference is given.

**Edge cases.** A basis in the past at creation (a file opened after loading): the deadline is computed and shown
missed or late at once. A holiday announced after a deadline was computed: recomputed (ARC-036). A party reading in
another zone sees GST beside hour deadlines.

**Legal or authority basis.** SCOPE §4; each rule's own source (RUL, CAR, DEC); MPCI BSD v1.0 §3.3 (house or direct BL
24 h before loading; master 6 h), Gulftainer UCI advisory (2 h after departure), `pains.md`, `brokers.md`,
`free-zones.md`.

**Size.** L.

**Dependencies and phase.** ARC-018, ARC-036; FIL (where deadlines sit on the file); RUL (rules data); CAR, DEC. Core.

**Acceptance.** For every period in the pack (RUL-051) and every anchor instant on an hourly grid across a year
(holidays and weekends included), `dueFrom` meets the unit's definition above and is monotone in the anchor (property
guard); every walk that reaches a subject with a deadline shows it, and its reminders fire in the walk's clock.

### ARC-018 · Distributed scheduler for jobs and legal cut-offs

**Purpose.** Work that runs at a time (a deadline's reminder, an MPCI cut-off warning, the daily round, feeds) runs once,
on any worker, on time, and catches up after a restart.

**Who.** The worker role; Sila's admin watches it.

**Today in the code.** Every timer is a `setInterval` in one worker process (`server/src/main.ts:219-375`): screening
(120 s), due diligence (120 s), Comtrade (600 s), FX (hourly), country risk (hourly), regulation watcher (600 s), the
daily round from 07:00 local (`main.ts:300-330`, `periods.ts:31`), alerts (600 s), the outbox, transfers and reads tick
(5 s, `main.ts:347`), ledger batches, anchoring, chain rounds; a rest mode for an idle database (`main.ts:354`). Only
anchoring takes a lock (`server/src/ledger/anchor.ts`, advisory lock). Verdict: new.

**Mechanism.**

- Tables:

```sql
create table jobs (
  id bigserial primary key,
  kind text not null,                 -- deadline, round, feed, reconcile, retention, alert, …
  key text not null unique,           -- e.g. deadline:<file>:<deadline>:due:<instant>
  run_at timestamptz not null,
  priority smallint not null default 5,   -- 1: legal cut-offs and deadlines
  state text not null default 'due',      -- due | running | done | failed | cancelled
  attempts int not null default 0,
  lease_until timestamptz, owner text,
  payload jsonb not null default '{}',
  last_error text, created_at timestamptz not null default now(), done_at timestamptz);
create index jobs_due on jobs (priority, run_at) where state = 'due';
create table schedules (kind text primary key, cron text not null, tz text not null,
  enabled boolean not null default true, next_at timestamptz not null, last_at timestamptz);
```

- Claim: `update … set state = 'running', lease_until = now() + interval '2 minutes', owner = $1, attempts = attempts + 1
  where id in (select id from jobs where state = 'due' and run_at <= now() order by priority, run_at limit $2 for update
  skip locked) returning *`. The database's clock decides, never an instance's.
- Run: a job runs a system command with its key as the idempotency key (`execute`), so running it twice is answered
  from the command log. Done, or retried with a growing wait (`min(3600, 2^attempts × 15)` seconds, as the outbox
  does), failed after 8 attempts with an alert.
- A sweeper returns jobs whose lease ran out to `due`.
- Wake: inserting a job due within a minute sends `pg_notify('sila_jobs')`; workers listen (the bus's connection,
  `bus.ts:28-49`), and poll every 5 seconds besides.
- Recurring work: one instance at a time (advisory lock) turns each `schedules` row into its next job, the cron read in
  the profile's zone.
- Catch-up: at start, due jobs run in priority order; a deadline job records the instant the deadline passed, not the
  time it ran.
- Existing timers move onto it:

| Timer today | Becomes |
|---|---|
| daily round (07:00 local) | schedule `round`, cron `0 7 * * *`, `Asia/Dubai` |
| screening, due diligence, Comtrade, FX, country risk, regulation watcher | schedules per feed (ARC-032) |
| alerts | schedule `alerts`, every 10 minutes |
| ledger batches, anchoring, chain rounds | schedules, with their singleton locks kept |
| outbox, transfers, reads (5 s tick) | stay tight loops, woken by notify; their claims already skip locked |
| retention sweep | schedule `retention`, daily |
| deadlines (new) | one job per reminder threshold and per due instant, running `remindObligations` (ARC-017, FIL-029) |
| reconciliation (new) | schedules per connector (ARC-029) |

**Screens and controls.** Platform health → "Scheduled work" (الأعمال المجدولة):

| Field | EN | AR |
|---|---|---|
| Count | Due now | مستحقة الآن |
| Count | Running | قيد التنفيذ |
| Count and oldest age | Late | متأخرة |
| List | Failed | تعذّر تنفيذها |

Each failed job: kind, what it is for (the file and the subject, as a link), attempts, last error; "Run again" (إعادة
التشغيل), for Sila staff with the `ops` permission; "Cancel" (إلغاء), not offered on a priority-1 job (a legal deadline
is never cancelled by hand; it ends with its subject).

**Edge cases.** All workers down for an hour: at start, the missed reminders that are still useful go out, those past
their due instant are replaced by the due notice; nothing fires twice. A job that crashes its process each time: it is
set aside after its attempts (as `server/src/dcsa/worker.ts:29-31` does).

**Legal or authority basis.** The cut-offs it keeps (SCOPE §4; MPCI BSD v1.0 §3.3).

**Size.** L.

**Dependencies and phase.** ARC-017, ARC-044, ARC-049 (an instance that never sleeps: owner question 4). Core.

**Acceptance.** For every job: it runs at or after `run_at`, exactly once to `done`, or ends `failed` with an alert; a
priority-1 job never waits longer than the lag bound of ARC-053 while a worker is up (status check `scheduler:lag`;
database lane test over concurrent workers claiming the same jobs).

---

## E. Connector framework

One framework for every exchange with an outside system, generalised from the DCSA exchange and the outbox (SCOPE §7.3).
It carries the federal MPCI filing machine to machine (CAR, once Sila is accredited), the upload files for Sharjah
(SILS) and Ras Al Khaimah (Al Saqr) from the start (DEC), and every later machine-to-machine link, each once its
authority agrees. At launch everywhere, the broker or importer copies values from Sila's sheet into the emirate's
system and records its number back (DEC): that path needs no connector.

### ARC-019 · Connector contract and folder layout

**Purpose.** Every connector is one folder with the same parts, switched on or off by itself, with its own status
check and simulator.

**Who.** Sila's engineers; Sila's admin switches and watches them (ARC-030).

**Today in the code.** One connector, `server/src/dcsa/` (`pint.ts` 533 lines, `carrier.ts`, `jws.ts`, `schema.ts`, `td.ts`,
`queue.ts`, `worker.ts`), switched by `EBL_INTEROP` (`config.ts:176`), routes in `server/src/routes/dcsa.ts`. Strategy
interfaces exist for payments (`server/src/pay/gateway.ts`), mail transport (`server/src/mail/outbox.ts:46-80`), OCR,
the anchor signer. The planned adapter layer (`research/03_TARGET_ARCHITECTURE`) was never built (`code-server.md`).
Verdict: new.

**Mechanism.**

- Folder `server/src/connectors/<id>/`:

| File | Holds |
|---|---|
| `index.ts` | the connector's record (below) |
| `map.ts` | outbound mappers: pure functions from the file's confirmed fields to a message |
| `parse.ts` | inbound parsers: bytes to a typed message, or validation errors by code |
| `answers.ts` | a parsed message to `AuthorityAnswer[]` (ARC-016) |
| `transport.ts` | only where a shared transport's settings are not enough |
| `simulator.ts` | the partner's side, for Test and the walks (ARC-028) |
| `spec/` | the partner's specification as received, with its version and date, and its sample messages |
| `README.md` | the authority, what is confirmed, what is still to confirm, the route to its technical contact |
| `contract.test.ts` | guards over every case (below) |

- The record:

```ts
type Connector = {
  id: string;                               // "naic-mpci", "shj-sils-file", "rak-alsaqr-file", "dcsa-pint", …
  authority?: string;                       // the organisation it exchanges with (ARC-004)
  messages: { type: string; version: string; direction: "in" | "out"; subject: string }[];
  transport: "https" | "sftp" | "soap" | "file";
  syntax?: "json" | "xml" | "edifact" | "csv";
  defaults: { limits: Limits; ackWithin?: Duration; answerWithin?: Duration; attempts: number };
  map: Record<string, Mapper>; parse: Record<string, Parser>; answers: AnswerFn;
  simulator?: Simulator; check: (p: Partner) => Promise<CheckResult>;
};
```

- Registry `server/src/connectors/index.ts`; a switch per connector, `CONNECTOR_<ID>` = `off` (default), `sim`,
  `test`, `live` (`config.ts`); a connector that is off has no routes and no worker.
- The UAE's connectors and who designs each:

| Id | Partner | Messages | Transport | Section | Phase |
|---|---|---|---|---|---|
| `naic-mpci` | NAIC | CUSCAR out; CONTRL and CUSRES in | to confirm with NAIC (its Message Implementation Guide) | CAR | Core |
| `shj-sils-file` | Sharjah Customs (SILS) | the upload file out; the system's receipt in | file through the user (ARC-027) | DEC | Core |
| `rak-alsaqr-file` | RAK Customs (Al Saqr) | the same | file through the user | DEC | Core |
| `dcsa-pint` | eBL platforms, carriers | DCSA PINT 3.0.0, Issuance and Surrender 3.0.2 | HTTPS, JWS | eBL (off by scope) | Core |
| `dxb-mirsal2`, `auh-atlp`, `shj-sils`, `rak-alsaqr`, `ajm-enjaz`, `fuj-alfajr` | the emirates' systems | to confirm with each | to confirm | DEC | Later |
| `dubai-trade-do`, `gulftainer-uci`, `fuj-marhub` | Dubai Trade, Gulftainer, Port of Fujairah | to confirm | to confirm | CAR | Later |

**Screens and controls.** ARC-030.

**Edge cases.** A connector whose authority withdraws: switched off; its exchanges stay in the archive.

**Legal or authority basis.** SCOPE §7.

**Size.** S.

**Dependencies and phase.** ARC-020 to ARC-029. Core.

**Acceptance.** Every connector folder holds the parts above and passes its contract guards: every field a mapper
writes comes from a confirmed field of the file (never a read value awaiting confirmation); every code it writes is on
its code list; where the format is symmetric, parsing what it maps gives back the same values (guards over every walk
state that reaches the connector's subject).

### ARC-020 · Partner registry

**Purpose.** One table of the outside systems Sila exchanges with, how to reach each, and the agreement it rests on.

**Who.** Sila's staff with the new `connections` permission.

**Today in the code.** `dcsa_partners` (`schema.ts:461-478`): kind, name, platform code, Sila organisation, base URL,
signing keys, the inbound key's hash, the outbound credential sealed; managed by `npm run dcsa` (`server/scripts/dcsa.ts`).
Verdict: generalise.

**Mechanism.**

- Table `partners`:

| Column | Type | Holds |
|---|---|---|
| `id` | text | `naic`, `shj-sils`, … |
| `connector` | text | the folder id |
| `kind` | text | `authority`, `carrier`, `terminal`, `platform`, `bank`, `system` |
| `org` | text | the organisation it is on Sila |
| `name` | jsonb | `Bi` |
| `env` | text | `sim`, `test`, `live` |
| `state` | text | `draft`, `testing`, `live`, `paused`, `retired` |
| `transport` | text | as the connector |
| `endpoint` | jsonb | base URL; SFTP host, port, directories, host key fingerprint; WSDL URL |
| `auth` | jsonb | method (`api_key`, `bearer`, `oauth2_client`, `mtls`, `ws_security`, `ssh_key`), token URL, scopes: nothing secret |
| `secrets` | text | credentials and private keys, sealed (`core/sealed.ts`) |
| `certs` | jsonb | each certificate's subject, issuer, fingerprint and expiry |
| `inbound` | jsonb | the key's hash, allowed addresses, client certificate fingerprint, JWS keys |
| `ids` | jsonb | Sila's identifiers at the partner (for MPCI, its Party ID and EDIFACT sender id) and the partner's |
| `limits` | jsonb | rate per minute, burst, daily cap, concurrency, operating window in the partner's zone |
| `windows` | jsonb | `ackWithin`, `answerWithin` |
| `agreement` | jsonb | the authority's agreement or accreditation: reference, date, the document (a stored file) |
| `version`, `created_at`, `updated_at` | | optimistic writes, as aggregates |

- Every row of `dcsa_partners` moves into it (ARC-031).
- Actions, as server routes guarded by `staffWith(["connections"])` (`server/src/http/staff.ts`), with the rule
  `canManageConnections(st, a) = staffCan(st, a, "connections")` in `policy.ts` (the screens offer the buttons by it) and
  the permission added to `PERMS` (`types.ts:15`) and `roles.ts`:

| Action | Rule beyond the permission | Records |
|---|---|---|
| Add a partner | the connector exists | audit row (Admin), ledger event on history `partner:<id>` |
| Edit endpoint, limits, windows | not `retired` | the same |
| Replace credentials | write-only; never shown again | the same, without the secret |
| Test the connection | any state but `retired` | the check's result |
| Move to testing | `env` is `sim` or `test` | the same |
| Go live | agreement recorded (reference and document); `env` `live`; a passing check within 24 h; certificates valid for 30 days or more | the same |
| Pause, resume | `live` or `paused` | the same |
| Retire | no exchange `queued` or `sending` | the same |

**Screens and controls.** Admin → Connections → a partner (ARC-030).

**Edge cases.** A certificate close to expiry: a status check warns from 30 days (ARC-029). A partner paused while
exchanges wait: they hold, and go in order once it resumes.

**Legal or authority basis.** The authority's agreement for each machine-to-machine link (SCOPE §7.3); NAIC
accreditation for MPCI (SCOPE §6, §7.4).

**Size.** S.

**Dependencies and phase.** ARC-015, ARC-019, ARC-031. Core.

**Acceptance.** No partner is `live` without a recorded agreement, a passing check and valid certificates (the rule is
the route's and a database constraint on `state = 'live'`); every change to a partner has its audit row and ledger
event.

### ARC-021 · Exchanges and the message archive

**Purpose.** Every message Sila sends or receives is one row with its state, its correlation to what it answers, and
its exact bytes kept as evidence.

**Who.** The framework writes them; Sila's admin reads them; the file's parties read their effect on the subject.

**Today in the code.** `dcsa_envelopes` (`schema.ts:481-497`) and `dcsa_requests` (`:499-521`) for eBLs; e-mails in
`mails` and `outbox`. No archive with correlation IDs (`code-server.md`). Verdict: generalise.

**Mechanism.**

- Table `exchanges`:

| Column | Holds |
|---|---|
| `id` | `EX-…` |
| `partner`, `connector` | |
| `direction` | `in`, `out` |
| `type`, `version` | the message's type and version (for MPCI, as NAIC's guide names them) |
| `file`, `subject`, `subject_version` | the file, the subject (`{ kind, id }`) and the subject's version it carries |
| `ours` | Sila's reference: from the file number, the subject and its version; unique per partner |
| `theirs` | the partner's reference, once given |
| `interchange`, `message` | EDIFACT control references (UNB, UNH), where the syntax has them |
| `reply_to` | the exchange it answers (a CONTRL answers a CUSCAR) |
| `payload_sha256`, `payload_size`, `mime` | the bytes, a stored file (ARC-013); credentials never stored in it |
| `state`, `attempts`, `next_at` | below |
| `sent_at`, `acked_at`, `answered_at` | |
| `error` | `{ code, text, field? }` |
| `command` | the command that caused it (out) or applied it (in) |
| `created_at`, `updated_at` | |

  Indexes on `(partner, state)`, `file`, `ours`, `theirs`, `interchange`.
- States:

| Direction | State | Meaning | Next |
|---|---|---|---|
| out | `queued` | written with the command that decided to send | `mapped`, `cancelled` |
| out | `mapped` | the message made and stored | `sending` |
| out | `sending` | being handed over | `sent`, `rejected`, `unsure`, back to `mapped` on a failure that proves nothing went |
| out | `sent` | handed over | `acknowledged`, `rejected` |
| out | `acknowledged` | the partner's technical acknowledgement (CONTRL accepted) | `answered` |
| out | `answered` | the partner's business answer recorded (ARC-016) | — (a later answer for the same message is a new inbound row) |
| out | `rejected` | the partner refused it (a negative CONTRL, a 4xx) | — |
| out | `failed` | mapping failed, or the attempts ran out | — |
| out | `unsure` | it may have gone, no answer came: never sent again by itself | `sent`, `mapped` (by Sila's admin, ARC-029) |
| out | `cancelled` | the subject was withdrawn before it went | — |
| in | `received` | the bytes kept | `parsed`, `refused` |
| in | `parsed` | understood | `applied`, `unmatched` |
| in | `applied` | its answers landed (ARC-016) | — |
| in | `unmatched` | no subject took it | `applied` (attached by Sila's admin), `set_aside` |
| in | `refused` | not a valid message | — |

- Each state change of an exchange on a file appends a ledger event to the file's history with the payload's
  SHA-256 (the ledger keeps hashes only); the file's parties read the effect on the subject, never the raw message.
- The archive is the exchanges and their stored payloads; retention as trade records (ARC-045).

**Screens and controls.** ARC-030 (the exchanges list and the exchange page).

**Edge cases.** The same inbound message delivered twice: the second is recognised by partner and control reference
(or payload hash) and answered as the first. A partner reference reused by the partner for another message: the pair
(partner, `theirs`, `type`) is unique.

**Legal or authority basis.** GCC Common Customs Law Art. 127 (5 years' records); DL 46/2021 Art. 9 (an electronic
document's integrity assurance).

**Size.** M.

**Dependencies and phase.** ARC-013, ARC-016, ARC-020. Core.

**Acceptance.** Every exchange is in exactly one state of the table and moved only along its arrows (a check
constraint on the allowed pairs, enforced in one function); every exchange on a file has its ledger events.

### ARC-022 · Outbound pipeline

**Purpose.** A message decided by a command goes once, in order, within the partner's limits, or stops with a reason a
person can act on.

**Who.** The worker; the party whose act sent it reads the outcome on the subject.

**Today in the code.** The outbox (`schema.ts:347-360`) is written in the command's transaction; e-mails are claimed
with `for update skip locked` (`server/src/mail/outbox.ts:251`), retried with `min(3600, 2^n × 15)` seconds, failed
after 8 tries (`outbox.ts:230-232`), never resent when the provider may have taken them (`server/src/mail/once.ts`);
eBL transfers are drained by `server/src/dcsa/worker.ts` (10 attempts, leased 10 minutes). Verdict: generalise.

**Mechanism.**

1. A section's command that sends (for example CAR's filing) has a hook (`server/src/core/hooks.ts`) that calls
   `queueExchange(q, { partner, type, file, subject, version })` in the command's transaction: an `exchanges` row
   (`queued`) and an `outbox` row of kind `exchange`.
2. The worker claims `exchange` rows with `skip locked`, and passes over a row whose partner is not `testing` or
   `live`, whose circuit is open, which is over a limit or outside its window (ARC-029), or whose subject has an
   earlier version not yet `sent` (order per partner and subject).
3. The mapper reads the file as Sila sees it (read-only), makes the message and validates it against the connector's
   rules. A failure is `failed` with field-level errors and a notice to the party that sent it ("{authority} can't take
   the filing: {field} {problem}"), not retried: the data must change.
4. The bytes are stored (ARC-013): `mapped`.
5. The transport sends: success `sent` (with the partner's reference if it gives one); a refusal that won't change
   `rejected`, with a notice; a failure that proves nothing went (no connection) retried with the growing wait, up to
   the connector's attempts (default 10), then `failed` with an alert; a failure after the request went out `unsure`
   (as `MaybeSent`, `once.ts:7`).
6. The acknowledgement and answer windows start (ARC-029).

- Priority: an exchange whose subject has a deadline (ARC-017) is claimed first.
- A subject withdrawn before its message went: `cancelled`.

**Screens and controls.** On the subject (sections): "Sent to {authority} at {time}" (أُرسلت إلى {authority} في {time}),
"Waiting for {authority}'s acknowledgement" (بانتظار إشعار استلام {authority}), "{authority} refused it: {reason}"
(رفضتها {authority}: {reason}), "Not sent: {reason}" (لم تُرسل: {reason}). Admin: ARC-030.

**Edge cases.** A new version decided while the previous one is `sending`: queued behind it. A partner down at a
cut-off: retries continue; the deadline shows its own state (ARC-017); the admin is alerted when the circuit opens.

**Legal or authority basis.** MPCI BSD v1.0 (versions and the latest one followed).

**Size.** M.

**Dependencies and phase.** ARC-018, ARC-021, ARC-024, ARC-029. Core.

**Acceptance.** For every exchange in every simulator scenario: it is handed over at most once unless Sila's admin
sends it again; versions of one subject go to a partner in order (guards over the simulator scenarios in the walks).

### ARC-023 · Inbound pipeline

**Purpose.** A message from a partner is kept, understood, matched to what it answers, and applied through the rules.

**Who.** The framework; Sila's admin resolves what doesn't match.

**Today in the code.** DCSA inbound routes (`server/src/routes/dcsa.ts:27-150`): the partner known by its hashed key
before the body is read, a body limit, Ajv validation against DCSA's OpenAPI (`server/src/dcsa/schema.ts`), JWS, the
result fed to the rules as a system command. Verdict: generalise.

**Mechanism.**

- Entry: a route the connector registers (`/api/connectors/<id>/…`, or the partner's fixed paths, such as
  `/api/dcsa/v3/…`), authenticated by the partner's `inbound` settings (key hash, client certificate, allowed
  addresses, JWS) and rate-limited per partner; an SFTP poller (a scheduled job per partner, ARC-024); a manual upload
  (ARC-027).
- Steps: keep the bytes and write `received` (a duplicate by partner and control reference, or by payload hash, is
  answered as the first); answer the partner at once (the protocol's success, after storing, before applying); parse
  and validate (`parsed`, or `refused` with errors, and the protocol's negative acknowledgement where it has one);
  correlate (by `reply_to` through Sila's reference, the control reference or the partner's reference); turn into
  answers; run `recordAuthorityAnswer` for each (ARC-016): `applied`, or `unmatched` with the refusal's reason.
- `unmatched`: matched again on every new outbound exchange to the same partner for 24 hours, then listed for Sila's
  admin: "Attach to a file" (the admin picks file and subject; the answer is applied as the system, the admin named in
  the audit) or "Set aside" with a reason.

**Screens and controls.** Admin → Connections → Needs attention (ARC-030).

**Edge cases.** A message for a file since cancelled: applied to the history only (the subject is `void`). A partner
that sends answers out of order: each kept; the subject follows the rules of its section (for MPCI, the latest
version's answer).

**Legal or authority basis.** MPCI BSD v1.0 §4 (validation receipt, assessment response).

**Size.** M.

**Dependencies and phase.** ARC-016, ARC-021, ARC-024, ARC-026. Core.

**Acceptance.** Every inbound message ends `applied`, `refused`, `unmatched` or `set_aside`, never lost (database lane
guard over every simulator scenario: the count of received messages equals the count in those four states).

### ARC-024 · Transports: HTTPS/REST and SFTP

**Purpose.** The two channels most outside systems use, shared by every connector through settings.

**Who.** The framework.

**Today in the code.** HTTPS out with `fetch` and JWS for DCSA (`server/src/dcsa/pint.ts`, `jws.ts`); the feeds' getter
with a deadline, a size cap and an internal-address block (`server/src/lib/get.ts:70-103`). No SFTP, no mTLS, no OAuth
client credentials (`code-server.md`). Verdict: new.

**Mechanism.**

- HTTPS/REST:

| Setting | Options |
|---|---|
| Authentication | none, API key header, static bearer, OAuth2 client credentials (token kept until 80% of its life, refreshed), client certificate (mTLS) |
| Signing | JWS (as DCSA), where the partner asks |
| Timeouts | connect 10 s, whole request 60 s (per partner) |
| Classification | 2xx sent; 408, 429 (its `Retry-After` honoured, as `once.ts:22-27`) and 5xx retried; other 4xx `rejected`; a broken connection after the request went `unsure` |
| Logging | request and response bodies stored as the exchange's payloads; headers stored with credentials removed |
| Address guard | the getter's internal-address block applies to every partner URL |

- SFTP: put to the partner's inbox directory under a temporary name, then rename (so the partner never reads half a
  file); file names by the partner's convention; poll the outbox directory on a schedule (default every 60 s);
  download, store, then move or delete as the partner's rule says, only after storing; host key pinned (fingerprint in
  `endpoint`); key authentication with the private key sealed; a missing or changed host key fails closed.

**Screens and controls.** On the partner page (ARC-030), the transport's fields.

**Edge cases.** An OAuth token refused mid-batch: fetched again once, then the circuit counts the failure.

**Legal or authority basis.** None (engineering); each partner's specification.

**Size.** M.

**Dependencies and phase.** ARC-020, ARC-022, ARC-023. Core (the MPCI channel is to confirm with NAIC: whichever it is
gets built first).

**Acceptance.** Every transport outcome maps to exactly one exchange state of ARC-021 (a guard over the classification
table, every status and error class).

### ARC-025 · Transport: SOAP with WS-Security

**Purpose.** For the emirate systems and services that speak SOAP (machine-to-machine links later; UAE PASS's
verification service is SOAP: `benchmarks.md`).

**Who.** The framework.

**Today in the code.** None. Verdict: new.

**Mechanism.** A client per connector from the partner's WSDL; WS-Security UsernameToken and X.509 signature; MTOM for
attachments; SOAP faults mapped to `rejected` or retry as the HTTPS table does.

**Screens and controls.** Partner page: WSDL address, security method, certificate.

**Edge cases.** A WSDL that changes: the connector's spec folder holds the version it was built for; a mismatch fails
the check.

**Legal or authority basis.** None (engineering).

**Size.** M.

**Dependencies and phase.** ARC-024; ARC-040. Later (with the first SOAP partner).

**Acceptance.** As ARC-024.

### ARC-026 · UN/EDIFACT syntax layer and CONTRL

**Purpose.** Build and read EDIFACT interchanges for the MPCI filing (CUSCAR out; CONTRL and CUSRES in) and any later
EDIFACT partner.

**Who.** The framework; CAR maps the CUSCAR content.

**Today in the code.** `wcoDataset()` (`web/src/lib/sila/wco.ts`) maps the WCO Data Model with EDIFACT code lists, used
only by tests (`code-core.md`); no EDIFACT build or parse (`code-server.md`). Verdict: new.

**Mechanism.**

- `server/src/connectors/edifact/`: a builder from a segment tree (UNA, UNB, UNH … UNT, UNZ), a tokenizer honouring
  the service string advice and the release character, a parser to a segment tree, a validator driven by a message
  implementation guide written as data (segments, their order, repetitions, mandatory elements, code lists).
- Control references: per partner, a monotonic interchange reference (UNB) and message reference (UNH), from a table
  `edifact_refs (partner, kind, next)`, stored on the exchange.
- CONTRL in: the interchange response (accepted or rejected), the message response, and segment and element errors,
  with NAIC's error codes from its "CONTRL Responses – Error Codes List" (reference [3] of the BSD) held as data and
  each mapped to a catalogue message naming the field (CAR words).
- Whether Sila must send CONTRL for messages it receives, the syntax level and character set, the message versions, the
  identifiers in UNB, and the time zone of its dates: to confirm with NAIC (its Message Implementation Guide).

**Screens and controls.** Admin → an exchange (ARC-030): "Show the message" (عرض الرسالة) renders the interchange one
segment per line; the error, where one, points at its segment.

**Edge cases.** A release character inside a value (an apostrophe in a consignee's name): escaped on build, kept on
read.

**Legal or authority basis.** MPCI BSD v1.0 §3 (UN/EDIFACT; CUSCAR; CONTRL; CUSRES).

**Size.** M.

**Dependencies and phase.** ARC-021; CAR (CUSCAR content); NAIC's guide. Core.

**Acceptance.** For every message the CUSCAR mapper makes in every walk state that reaches an MPCI filing, the validator
built from NAIC's guide accepts it, and parsing it gives back the same values (contract guard).

### ARC-027 · File exchange through the user

**Purpose.** Where an emirate's system takes an upload file (Sharjah SILS, Ras Al Khaimah Al Saqr from the start:
SCOPE §7.2), Sila makes the file in that system's format; the broker or importer uploads it there and brings back the
system's number or receipt.

**Who.** Whoever files the declaration (DEC: a licensed broker, or an importer clearing its own goods).

**Today in the code.** The filing package PDF for keying values (`server/src/pdf/filing.ts`), recorded by
`recordPackagePdf` (`registry.ts:286`); the system's number recorded by `recordFiled` (`registry.ts:345`). Verdict: new.

**Mechanism.**

- Outbound: DEC-011's `makeUploadFile(file, decl)` (rule `makesUploadFile`) runs DEC's pure mapper `uploadFile(dataset,
  spec)` on the published `UploadSpec` (the authority's specification as data, which Arkan Labs asks SPCFZA and RAK
  Customs for) once the declaration is approved; this item records it as an exchange with transport `file`, state
  `mapped`, under the connector `shj-sils-file` or `rak-alsaqr-file`, which holds no mapper of its own, only the
  exchange record and, where the authority's receipt format is known, its parser.
- "Download the upload file" sets `downloaded` (who, when, the bytes' SHA-256, which version of the declaration).
- A declaration changed after the download: the exchange is `cancelled` as superseded, a new one is made, and the
  button reads "Download again: the declaration changed".
- The person records the system's number (DEC's `recordFiled`): the exchange becomes `sent` with `theirs` set.
- Inbound: "Upload the system's receipt" keeps the file as evidence (`received`); where the connector parses that
  format, its answers apply (ARC-016); otherwise the person records the values by hand (DEC) and the receipt stays
  attached to the subject.
- Rule: DEC-011's `makesUploadFile` (a person at the declarant; the declaration `approved`; the profile's upload spec
  `live`). The download is in the audit and the file's history (with the SHA-256).

**Screens and controls.** On the declaration (DEC places it):

| Control | EN | AR | States |
|---|---|---|---|
| Button | Download the upload file for {system} | تنزيل ملف الرفع إلى {system} | enabled once the declaration is approved; disabled before, with "Approve the declaration first" |
| Line | Downloaded by {person} at {time} | نزّله {person} في {time} | after download |
| Button | Download again: the declaration changed | تنزيل الملف مجدداً: تغيّر البيان | when superseded |
| Button | Upload the system's receipt | رفع إيصال النظام | after download; optional |
| Field | The system's number | رقم النظام | DEC's `recordFiled` |

**Edge cases.** The authority's format unknown at launch: the button is not shown (the copy-values path stays); the
connector is off until DEC-011's specification for it is `live`.

**Legal or authority basis.** SCOPE §7.1-7.2; GCC Common Customs Law Art. 46 (electronic data interchange).

**Size.** M.

**Dependencies and phase.** ARC-021; DEC-011 (specifications, mapper, rule). Core.

**Acceptance.** Every downloaded file is the mapper's output for the declaration version it names (hash compared);
no file is offered for a declaration that isn't approved (guards over every walk state with a declaration in Sharjah or
Ras Al Khaimah).

### ARC-028 · Simulators

**Purpose.** Each connector's partner, played by Sila in Test and in the walks, so every flow is built and proved before
an authority connects.

**Who.** Engineers, the walks, the live suites, the owner on Test.

**Today in the code.** A payment simulator (`server/src/pay/sim.ts`), refused on Production; Test routes
(`server/src/routes/test.ts`); no connector simulators. Verdict: new.

**Mechanism.**

- `simulator.ts` per connector: takes what the connector sends and answers as the partner would, from scripted
  scenarios (for MPCI: accepted then Assessment Complete; accepted then Request for Information; Do Not Load; a
  rejected interchange with an error code; no answer), deterministic under the walks' clock.
- A partner with `env: sim` is served in-process (`sim://<connector>`); Production refuses to start with one (ARC-002).
- Test route `POST /api/test/connectors/:id/script` (Test only, `TEST_ROUTES`) sets the next answers.

**Screens and controls.** Partner page: Environment (البيئة) "Simulator" (محاكاة); on Test, "Next answer" (الرد التالي),
a choice of the scripted answers.

**Edge cases.** A simulator never stands in for an authority on Production.

**Legal or authority basis.** None.

**Size.** M (the framework's; each connector's simulator is in its section's size).

**Dependencies and phase.** ARC-019, ARC-052. Core.

**Acceptance.** Every connector has a simulator covering every answer its `answers.ts` handles (guard: each answer code
in the connector's table is produced by at least one scenario, every walk configuration runs them).

### ARC-029 · Health, limits, circuit breakers and reconciliation

**Purpose.** Sila keeps within each partner's limits, stops calling a partner that is down, and finds every message that
went unanswered.

**Who.** The framework; Sila's admin is alerted.

**Today in the code.** Rate limits per sender (`server/src/auth/ratelimit.ts`); retries with growing waits; no circuit
breakers, no per-partner limits, no connector health, no reconciliation of acknowledgements (`code-server.md`).
Verdict: new.

**Mechanism.**

- Limits per partner (`partners.limits`): a token bucket (rate per minute, burst), a daily cap, a concurrency cap and an
  operating window; the claim passes over rows that would break them.
- Circuit breaker per partner: open after 5 failures in a row, or more than half of 20 in 5 minutes; open for 2
  minutes, doubling to 30; half-open lets one message through; a success closes it. Open and closed are told to Sila's
  admin (`ops/alerts.ts`).
- Health: the connector's `check` (TLS handshake, token, SFTP sign-in, a test message where the partner offers one)
  every 5 minutes, results kept (the last 100) in `partner_checks`.
- Reconciliation: an exchange `sent` without acknowledgement within `ackWithin`, or acknowledged without answer within
  `answerWithin`, is listed as late; a daily job compares Sila's exchanges with a partner's status report where it gives
  one (for MPCI, whether NAIC offers one is to confirm; its portal shows filing status).
- `unsure` exchanges are resolved by Sila's admin: "Mark as received by {partner}" with the partner's reference, or
  "Send again" once the partner confirms it doesn't have it (both recorded with who and why).
- Status checks: `connector:<id>` (state, circuit, last success, backlog), `exchanges:late`, `exchanges:unsure`,
  `exchanges:unmatched`, `partner:<id>:certs` (expiry within 30 days).

**Screens and controls.** ARC-030.

**Edge cases.** A partner's planned downtime: Sila's admin pauses it; messages hold and go in order after.

**Legal or authority basis.** None (engineering).

**Size.** M.

**Dependencies and phase.** ARC-018, ARC-020, ARC-044. Core.

**Acceptance.** No partner receives more than its limits in any window, and none is called while its circuit is open
(guard over simulated partners driven past their limits and failing in every pattern, in the database lane).

### ARC-030 · Connections screens for Sila's admin

**Purpose.** One place to see and run every connection.

**Who.** Sila's staff: reading needs `ops` or `connections`; acting needs `connections`.

**Today in the code.** Platform health (`/admin/health`, `web/src/app/admin/health/page.tsx`) shows e-mail, jobs by
area and the chain; no connections page. Verdict: new.

**Mechanism.** Page models in the rules core (`web/src/lib/sila/connections-page.ts`, words in
`connections-ui.ts`), screens in `web/src/app/admin/connections/`, data from routes `GET /api/admin/partners`,
`/api/admin/exchanges`, `/api/admin/exchanges/:id`, actions as ARC-020 and below.

**Screens and controls.** Admin → Connections (الربط الإلكتروني), `/admin/connections`, four tabs:

| Tab | EN | AR | Contents |
|---|---|---|---|
| 1 | Needs attention | تحتاج إلى معالجة | `unmatched`, `unsure`, `failed`, late acknowledgements and answers, open circuits, certificates expiring: one row each, newest first |
| 2 | Partners | الجهات المرتبطة | each partner: name, connector, environment, state, circuit, last success |
| 3 | Messages | الرسائل | every exchange: time, partner, direction, type, file, subject, state; filters below |
| 4 | Health | حالة الربط | each partner's last checks, backlog and limits use |

Filters on Messages: Partner (الجهة), Direction (الاتجاه): Sent (مُرسلة) / Received (واردة), State (الحالة), File
number (رقم الملف), Our reference (مرجعنا), Their reference (مرجع الجهة), From and to dates (من، إلى).

States shown as text, with badges only for real status (Rejected, Failed, Unsure, Unmatched):

| State | EN | AR |
|---|---|---|
| `queued` / `mapped` | Waiting to go | بانتظار الإرسال |
| `sending` | Sending | قيد الإرسال |
| `sent` | Sent | أُرسلت |
| `acknowledged` | Acknowledged | استُلم الإشعار |
| `answered` | Answered | وصل الرد |
| `rejected` | Rejected | مرفوضة |
| `failed` | Failed | تعذّر الإرسال |
| `unsure` | May have gone | قد تكون أُرسلت |
| `cancelled` | Cancelled | ملغاة |
| `received` / `parsed` | Received | واردة |
| `applied` | Applied | طُبّقت |
| `unmatched` | Unmatched | غير مطابقة |
| `refused` | Not valid | غير صالحة |

The partner page (`/admin/connections/partner?id=`): sections Details (التفاصيل), Address and transport (العنوان وطريقة
الربط), Credentials (بيانات الدخول) with "Replace" (استبدال), Certificates (الشهادات) with their expiry, Limits (الحدود),
Agreement (الاتفاقية) with reference and document, History (السجل). Buttons: "Test the connection" (اختبار الربط), "Move to
testing" (نقل إلى الاختبار), "Go live" (بدء التشغيل الفعلي; disabled with the missing condition named: "Record the
authority's agreement first", "The last check failed", "A certificate expires within 30 days"), "Pause" (إيقاف مؤقت),
"Resume" (استئناف), "Retire" (إيقاف نهائي; disabled while messages wait).

The exchange page (`/admin/connections/message?id=`): a step list (`components/sila/steps.tsx`) of its states with
times; the file and subject as links; "Show the message" (عرض الرسالة) and "Download" (تنزيل) of the stored bytes (each
viewing logged); the error with its field; buttons by state: "Send again" (إعادة الإرسال) on `failed` after a fix, and on
`unsure` only with "The partner confirmed it doesn't have it" ticked; "Mark as received by {partner}" (تأكيد الاستلام لدى
{partner}) on `unsure`, with the partner's reference required; "Attach to a file" (ربط بملف) and "Set aside" (تنحية,
reason required) on `unmatched`.

Empty states: "No connection needs attention" (لا يحتاج أي ربط إلى معالجة); "No partner yet" (لا توجد جهة مرتبطة بعد).

**Edge cases.** A staff member without `connections`: the page reads; every button is absent (not disabled), as the
staff rules do today.

**Legal or authority basis.** None.

**Size.** M.

**Dependencies and phase.** ARC-020 to ARC-029; UXD (navigation, words). Core.

**Acceptance.** Every action on these screens is offered exactly when its route accepts it (the screens and the routes
read the same rules: guard over every partner and exchange state, every permission set); the live suite opens every
tab and page in English on a laptop and Arabic on a phone.

### ARC-031 · The DCSA exchange moved onto the framework

**Purpose.** One framework, not two: the eBL exchange (built ready, off: SCOPE §6) runs on partners and exchanges.

**Who.** Engineers.

**Today in the code.** `server/src/dcsa/*`, `server/src/routes/dcsa.ts`, tables `dcsa_partners`, `dcsa_envelopes`,
`dcsa_requests`, outbox kinds `pint` and `dcsa`. Verdict: generalise.

**Mechanism.** `server/src/connectors/dcsa-pint/` takes the code; `dcsa_partners` rows move to `partners`; envelopes and
requests become exchanges (their tables kept read-only for one release, then dropped); outbox kinds `pint` and `dcsa`
become `exchange`; the routes keep their paths; `EBL_INTEROP` becomes `CONNECTOR_DCSA_PINT`; the system commands stay
(`eblAnswered`, `surrenderAnswered`, `receiveEbl`, `eblIssuedByCarrier`). The UAE profile keeps it off (SCOPE §6: until
the Maritime Law's implementing rules are issued).

**Screens and controls.** As ARC-030.

**Edge cases.** None beyond the move: an envelope in flight at the move finishes on the old worker before it switches
(the move runs with interop off).

**Legal or authority basis.** Maritime Law (43/2023) Art. 163; implementing rules pending (`legal.md`).

**Size.** M.

**Dependencies and phase.** ARC-020 to ARC-023. Core.

**Acceptance.** The existing DCSA tests pass unchanged against the moved code; no `dcsa_*` table is written after the
move.

---

## F. Data feeds

### ARC-032 · Feed framework

**Purpose.** Every reference source Sila reads (tariff, rates, lists, calendars, prices, regulation pages) is fetched,
checked, versioned and watched the same way, with its last good copy kept when a fetch fails.

**Who.** The worker; Sila's staff with `ops` watch and run them.

**Today in the code.** Each feed has its own loop and table: sanctions (`server/src/screening/lists.ts`,
`sanction_lists`, `schema.ts:555`), regulation pages (`server/src/regulation/watch.ts`, `reg_sources`), rates
(`server/src/reference/fx.ts`, `ref_fx_rates`), Comtrade (`server/src/reference/comtrade.ts`, `ref_benchmarks`), FATF
lists (`server/src/reference/country-risk.ts`, `ref_country_risk`), the tariff (`server/src/reference/tariff.ts`,
`ref_tariff_versions`); all fetch through the getter (`server/src/lib/get.ts`), some through a mirror
(`SANCTIONS_MIRROR`, `REGULATION_MIRROR`: `config.ts:120,125`); status checks in `server/src/ops/status.ts`. Verdict:
generalise.

**Mechanism.**

- A feed is a record in `server/src/feeds/index.ts`, chosen by the profile:

```ts
type Feed = {
  id: string;                              // "cbuae-fx", "eocn", "tariff", "comtrade", "calendar-federal", …
  sources: string[]; mirror?: string;      // in order; the mirror where the source refuses requests from abroad
  schedule: { cron: string; tz: string };  // ARC-018
  fetch: (get: Getter) => Promise<Got>; parse: (g: Got) => Parsed; validate: (p: Parsed) => string | null;
  store: (q: Q, p: Parsed) => Promise<{ version: string; changed: boolean }>;
  maxAge: Duration;                        // for its status check, counted in the right calendar
  approve?: "reviewer";                    // a new version waits for Sila's reviewer before it is used
  onChange?: (q: Q, version: string) => Promise<void>;   // e.g. re-estimate open files
};
```

- Table `feed_runs (feed, started_at, finished_at, ok, source_used, version, rows, error)`; each feed's own table keeps
  its versions as today; a failed fetch or a failed check keeps the last good version in use.
- Hosts: every feed's sources are in the register of data leaving and entering (ARC-047); the getter's internal-address
  block applies.
- UAE sources may refuse requests from abroad (`code-core.md` risk 11; Dubai Customs' site did not answer from abroad
  during the research, `free-zones.md`): such a source reads through its mirror until UAE hosting.

**Screens and controls.** Platform health → "Reference data" (البيانات المرجعية): one row per feed: Source (المصدر),
Version (الإصدار), Last good (آخر تحديث ناجح), Next update (التحديث التالي), State (الحالة: Current حديثة / Stale قديمة /
Failing يتعذّر التحديث / Waiting for review بانتظار المراجعة); "Update now" (تحديث الآن) for staff with `ops`; "Read
through the mirror" (القراءة من النسخة البديلة) where a mirror is set.

**Edge cases.** A source that changes its layout: the parse or check fails, the last good version stays, the status turns
red, Sila's admin is alerted.

**Legal or authority basis.** None (engineering).

**Size.** M.

**Dependencies and phase.** ARC-018, ARC-044, ARC-047. Core.

**Acceptance.** No feed version is used that failed its check; every feed has a status check whose age is within its
`maxAge` or is red (guard over the feed registry and its checks).

### ARC-033 · UAE tariff file and its refresh

**Purpose.** The 12-digit UAE tariff (RUL builds its content) is loaded, versioned, refreshed under review, and switched
on its effective date for files not yet declared.

**Who.** Sila's reviewers: one proposes a version (permission `rules`), another approves it (permission `approve`: RUL-003, RUL-010); every party reads tariff lines.

**Today in the code.** The tariff JSON is baked into the image and imported at start by checksum
(`server/src/reference/tariff.ts:12-45`); open files are re-tariffed when a new version is imported
(`main.ts:97-104`, `retariffFiles`, `registry.ts:410`); the rules hold one module-level copy
(`web/src/lib/sila/tariff.ts:99-126`, `setTariff`); the browser loads `/data/kw-tariff.json` (`tariff.ts:108`);
`server/scripts/refresh-tariff.ts` and `scripts/tariff/build.py`, which already reads Dubai Customs' HS Code Master
(`code-core.md`). Verdict: configure.

**Mechanism.**

- The pack's tariff file (`profiles/ae/tariff.json`, RUL) is baked and imported at start as today; the browser's path
  becomes `/data/<profile>-tariff.json`.
- The feed `tariff` (weekly) runs the builder against the sources RUL names and stores a candidate version, inactive,
  with a summary: lines added, removed, rates changed, agency marks changed.
- The candidate is proposed as a pack change of kind `tariff` (RUL-010, RUL-003); its approval by another reviewer marks
  it active from its effective date: at once if the date has passed, else by a scheduled job at that date (ARC-018). Activation re-tariffs open files (`retariffFiles`) and tells every
  instance to reload (a bus message `tariff`), each reading the active version from `ref_tariff_lines` rather than the
  baked file.
- A declaration keeps the tariff version it was estimated on (DEC).

**Screens and controls.** The rules workspace's "Tariff" tab (التعرفة الجمركية, RUL-010, RUL-056): versions with Imported
(تاريخ الاستيراد), Effective from (نافذة من), Lines (عدد البنود), the change summary (`TariffDiff`), State (Active نافذة /
Waiting for review بانتظار المراجعة / Earlier سابقة); "Propose this version" and, for another reviewer, "Approve" (RUL-003),
with a confirmation naming how many open files it reaches; "Compare" (مقارنة) opens the change list.

**Edge cases.** A version approved by mistake: proposing and approving the earlier version again re-tariffs the same files.

**Legal or authority basis.** Cabinet Resolution 119/2024 (12-digit tariff; each emirate sets its own rollout:
`legal.md`, `benchmarks.md`); content: RUL.

**Size.** M.

**Dependencies and phase.** ARC-018, ARC-032; RUL (content and sources). Core.

**Acceptance.** Every open file reads the active version once activation is done; no file reads a version that was
never activated (guard over the scenario's files across an activation).

### ARC-034 · CBUAE exchange rates

**Purpose.** Values in other currencies convert to AED with the Central Bank of the UAE's published rates, each
conversion saying which day's rate it used.

**Who.** The worker; the parties read converted values; DEC keeps the rate on the declaration.

**Today in the code.** `server/src/reference/fx.ts` reads one central bank's page and a mirror; table `ref_fx_rates (day,
currency, kwd, source, fetched_at)` (`schema.ts:720-727`); the latest day's rates go into every viewer's state
(`projection.ts:397`). Verdict: configure.

**Mechanism.**

- `ref_fx_rates`: column `kwd` renamed `rate` with a new column `base` (`'KWD'` for the rows there today, `'AED'` in this
  deployment): the base currency per unit of each currency.
- Feed `cbuae-fx`: the CBUAE exchange-rates page (centralbank.ae, "Exchange Rates"), which publishes more than 70
  currencies daily on working days, mid rates at 18:00 UAE time, and on a market holiday the previous day's rate; parsed
  into day, currency, rate; a table shorter than the bank's full one is refused (as today's rule for the other bank).
- The rates' published purpose is the VAT obligations of UAE businesses to the FTA (as the CBUAE page states); which rate
  each administration applies for customs valuation is to confirm with each; the declaration keeps the rate and its
  source (DEC).
- Status: stale when the newest day is older than 4 days counted in the `ae-banks` calendar (RUL-050, ARC-036).

**Screens and controls.** Reference data row (ARC-032); converted values show "at the CBUAE rate of {date}" where a
screen shows a conversion (UXD).

**Edge cases.** A currency the bank doesn't publish: no conversion, and the screen says the value stays in its currency.

**Legal or authority basis.** CBUAE exchange-rates page (purpose: VAT calculation); GCC Common Customs Law Arts. 26-27
(valuation).

**Size.** S.

**Dependencies and phase.** ARC-032, ARC-036; DEC, RUL (duty and VAT estimate). Core.

**Acceptance.** Every conversion on a file names the day and source of its rate (guard over every walk state with a
foreign-currency invoice).

### ARC-035 · The UAE Local Terrorist List (EOCN) in screening

**Purpose.** Companies and signatories are screened against the UAE's own list beside the UN, EU, US and UK lists.

**Who.** The worker screens; Sila's reviewer decides a possible match (as today, never flagged to anyone else).

**Today in the code.** A closed set of lists, `ListId = "un" | "eu" | "ofac" | "uk" | "us"` (`server/src/screening/lists.ts:12`,
URLs `:24-30`); the national list is listed as pending in `web/src/lib/sila/connections.ts` ("national terrorism list",
entered from circulars until published in a stable form). Verdict: new.

**Mechanism.**

- `ListId` gains `eocn`; its record names the Executive Office for Control and Non-Proliferation's publication; the
  Local Terrorist List is published on uaeiec.gov.ae in PDF and Excel (a secondary source: the stable address and
  format are to confirm with EOCN).
- A parser for the Excel file into `Listed` (names, kind, countries, programme, listed on), Arabic names kept with their
  transliterations (the matcher already handles Arabic transliteration).
- Where no stable address exists: Sila's reviewer imports the published file by hand, with its publication date and
  the instrument that published it; the parsed counts are shown before "Use this version".
- Screening, matching and the reviewer's decision are today's.

**Screens and controls.** Admin → Monitoring (`/admin/monitoring`) → "Lists" (القوائم): each list with Published
(تاريخ النشر), Entries (عدد المدرجين), Last checked (آخر فحص); for `eocn`, "Import the list file" (استيراد ملف القائمة):
File (الملف), Published on (تاريخ النشر), Source (المصدر), "Use this version" (اعتماد هذا الإصدار), disabled until the
file parses, with the parse error named.

**Edge cases.** A designation published by a Cabinet resolution before the list file is updated: the reviewer imports
the next file; until then the resolution is a regulation-watcher finding (ARC-038).

**Legal or authority basis.** Cabinet Resolution No. 74 of 2020 (terrorist lists and implementation of Security Council
resolutions). Whether Sila, as a platform that holds no client funds, has a reporting duty under it: to confirm with
counsel.

**Size.** M.

**Dependencies and phase.** ARC-032. Core (SCOPE §6: "add the UAE (EOCN) list").

**Acceptance.** Every company and signatory screened is screened against every list the profile names, `eocn`
included, at each list's newest version (guard over the screening state).

### ARC-036 · UAE holidays and weekends

**Purpose.** Working days and banking days are counted in the calendar that governs each period: the federal week,
Sharjah's government week, the banks' closures.

**Who.** Sila's staff with `rules` keep the calendars from official announcements; every deadline reads them.

**Today in the code.** One weekend in `HOME` (`home.ts:14`) and one holiday list (`home.ts:26-43`, ending 2027-02-26);
`closedOn` (`format.ts:141`) for banking days (UCP 600 Arts. 14, 29, 33 in `web/src/lib/sila/bank.ts`). Verdict:
generalise.

**Mechanism.**

- Aggregate table `calendars` (public, heard by everyone), holding RUL-050's calendars as the pack publishes them:
  `ae-federal` (the default), `ae-shj-gov`, `ae-business`, `ae-banks` and `ae-24x7`. Their weekends, hours, holidays
  and sources are RUL-050's data; this item stores them, recomputes what they move and watches them.
  Each holds `holidays: { day, name: Bi, announced: boolean, source: { issuer, ref, url } }[]` and `knownUntil` (the
  last day it covers). Which calendar each administration counts its working days in is RUL-002's `calendar` field
  (to confirm with each; the default is `ae-federal`).
- A holiday expected before its announcement (the Hijri-dated ones) is held as RUL-050 sets it: it counts as a holiday,
  and a deadline computed over it shows "may move" until the announcement is recorded.
- Changes: an announcement is a pack change of kind `holiday` (RUL-003: proposed, approved by another reviewer,
  published), never an edit in place. On publication, open files with working-day or banking-day deadlines across the
  day are recomputed and the parties told where a due moved (ARC-017).
- Status check `calendar:<id>`: amber from 60 days before `knownUntil`.

**Screens and controls.** The rules workspace's "Calendars" tab (RUL-050, RUL-056): per calendar, Weekend (عطلة نهاية
الأسبوع) and the holidays: Day (اليوم), Name (الاسم), Source (المصدر), expected or announced. "Record an announcement"
(تسجيل إعلان) proposes the pack change (RUL-003), disabled until a source is given ("Name the announcement").

**Edge cases.** A holiday moved by the Cabinet after it was entered: removed and added with the new source; deadlines
recomputed once. A private company's own week doesn't change any period: periods are an authority's or a bank's.

**Legal or authority basis.** Cabinet Resolution 27 of 2024; u.ae, working hours in the public sector.

**Size.** M.

**Dependencies and phase.** ARC-012, ARC-017. Core.

**Acceptance.** Every working-day computation names its calendar, and every holiday in a calendar has a source (guard
over the calendars and over every deadline computed in the walks).

### ARC-037 · Comtrade reporter 784

**Purpose.** The price benchmarks customs reads (GOV) compare with the UAE's own reported trade.

**Who.** The worker; customs desks (benchmarks are customs' alone: `projection.ts:390-393`).

**Today in the code.** `server/src/reference/comtrade.ts:13` `KUWAIT = 414`, imports, CIF (`comtrade.ts:59`).
Verdict: configure.

**Mechanism.** The reporter comes from the profile: `784` (the United Arab Emirates' code in UN M49, Comtrade's
reporter list). Flow and valuation basis stay imports; whether re-export flows add a benchmark is GOV's.

**Screens and controls.** None new.

**Edge cases.** A product and origin with no UAE data: today's "no benchmark" state.

**Legal or authority basis.** None (UN Comtrade data).

**Size.** S.

**Dependencies and phase.** ARC-001, ARC-032; GOV. Core.

**Acceptance.** Every Comtrade request names reporter 784 under the UAE profile (guard over the request builder).

### ARC-038 · Regulation watcher sources for the UAE

**Purpose.** Sila notices when a UAE authority publishes a change its rules cite; Sila's reviewer decides what changes
(ADR 0016: the watcher only notices).

**Who.** Sila's reviewer (permission `rules`).

**Today in the code.** `server/src/regulation/sources.ts:36-103` lists another country's sources; a flag `kuwaitOnly`
(`sources.ts:31,41`; `watch.ts:34`, `HOST_COUNTRY`) marks sources reachable only from inside the country. Verdict:
configure.

**Mechanism.** The source list moves into the UAE pack (`sources`, RUL-054), in the profile's folder; the flag becomes
`localOnly` (RUL-053, RUL-054: read through the mirror until UAE hosting). The publishers it covers (each exact URL and
its rules are RUL-054's):

| Publisher | What |
|---|---|
| Dubai Customs | policies and notices |
| Abu Dhabi Customs | decisions and policies |
| Sharjah Customs (SPCFZA) | notices and news |
| RAK Customs | publications and notices |
| Ajman, Fujairah, Umm Al Quwain customs | notices, where published (to confirm) |
| ICP | customs affairs and GCC customs union notices |
| NAIC | MPCI programme page |
| MOFA | invoice attestation |
| FTA | VAT on imports |
| EOCN | sanctions implementation and the Local Terrorist List |
| u.ae | public holidays |
| uaelegislation.gov.ae | federal legislation |
| Agencies (MOCCAE, MoIAT, EDE, municipalities) | from the Agencies phase |

**Screens and controls.** Admin → Rules → "Regulation" (today's review screen), unchanged.

**Edge cases.** As today: a source that fails keeps its last text and the error is noted.

**Legal or authority basis.** Each emirate issues its procedures by notice (`legal.md`, `benchmarks.md`).

**Size.** S.

**Dependencies and phase.** ARC-032; RUL. Core.

**Acceptance.** Every rule's cited instrument whose publisher has a source is watched (guard over the pack's citations
and the source list).

---

## G. Identity, signatures, files and the ledger

### ARC-039 · Sign-in (Keycloak) for the UAE deployment

**Purpose.** People sign in through the deployment's own Keycloak, with a second factor, in English or Arabic.

**Who.** Every person with an account.

**Today in the code.** Keycloak realm `sila` (`infra/keycloak/realm-sila.json`, imported on a first start), two
clients, an English and Arabic theme; the server is the OIDC client with PKCE, back-channel logout
(`server/src/routes/oidc.ts:232`) and a check every 5 minutes; Sila creates accounts through the admin API
(`server/src/auth/kc-admin.ts`); a session is made only after Keycloak's sign-in (`oidc.ts:222`), or by the test
sign-in on Test only (`server/src/routes/test-sign-in.ts:52`, `TEST_SIGN_IN`); a national mobile ID button
(`web/src/app/login/login-form.tsx:72`). Verdict: configure.

**Mechanism.** A Keycloak service per deployment (its own database or schema, ARC-051), the same realm file with the
deployment's theme strings; the second factor (authenticator code or passkey) a required action for every account; the
login screen offers only the identity providers in `DEPLOYMENT.signIn.idps` (none until ARC-040), so the national
mobile ID button is not shown.

**Screens and controls.** Sign-in (`/login`): "Sign in" (تسجيل الدخول), "Create an account" (إنشاء حساب), "Forgot your
password?" (نسيت كلمة المرور؟); the language switch. Keycloak's own pages in the deployment's theme.

**Edge cases.** A realm change after the first start is made in the realm's admin console (as today: `CLAUDE.md`,
Hosted).

**Legal or authority basis.** None (engineering).

**Size.** S.

**Dependencies and phase.** ARC-001, ARC-051. Core.

**Acceptance.** The UAE realm requires a second factor of every account, and UAE Production refuses to start with the
test sign-in on (guards over the realm file and the start settings).

### ARC-040 · UAE PASS sign-in and signing (hook)

**Purpose.** People sign in with UAE PASS, and sign acts with it, once the scope's later step comes (SCOPE §8, §10).

**Who.** Any person with a UAE PASS account; government officers where their administration asks for it.

**Today in the code.** No identity provider in Keycloak; signing methods `idp`, `name`, `code`
(`server/src/auth/signing.ts:36`). Verdict: new (Later).

**Mechanism.**

- Keycloak identity provider for UAE PASS (OIDC; `benchmarks.md`); the first UAE PASS sign-in links to an existing
  account only after the person proves the account (its password and second factor): never a silent link by e-mail.
- Kept from UAE PASS: its user identifier and the assurance level it reports; the Emirates ID number only where a
  process requires it (DEC, broker cards), never by default.
- Policy: an act may require a minimum assurance (`assurance(person) >= x`), as a rule per act, from UAE PASS's own
  levels as its service-provider agreement defines them (to confirm).
- Signing: a new method `uaepass` in `signing.ts`: the statement rendered as a PDF, signed in UAE PASS (PAdES), the
  signed PDF kept, verified through UAE PASS's verification service (SOAP: ARC-025); the ledger names the method.
- Sila's seal through UAE PASS eSeal, or a TDRA-licensed provider (ARC-041).

**Screens and controls.** Sign-in: "Sign in with UAE PASS" (تسجيل الدخول عبر الهوية الرقمية UAE PASS); Account →
"Linked sign-ins" (طرق الدخول المرتبطة): "Link UAE PASS" (ربط UAE PASS), "Unlink" (إلغاء الربط); the signing drawer
offers "Sign with UAE PASS" (التوقيع عبر UAE PASS) where the act allows it.

**Edge cases.** A person whose UAE PASS is suspended: they sign in with their password and second factor; acts requiring
UAE PASS assurance are refused with the reason.

**Legal or authority basis.** DL 46/2021 Arts. 15, 18 (trust services; qualified signatures and seals); UAE PASS
service-provider agreement (`benchmarks.md`).

**Size.** L.

**Dependencies and phase.** ARC-025, ARC-039, ARC-041. Later.

**Acceptance.** No account is linked to a UAE PASS identity without the account holder's proof; every act signed with
UAE PASS carries a verified signature (guards over the linking and signing paths).

### ARC-041 · Signatures and Sila's seal

**Purpose.** Consequential acts stay signed by their person; the PDFs Sila makes carry a seal issued to Arkan Labs with a
trusted time.

**Who.** Every signer; anyone who checks a sealed PDF.

**Today in the code.** Signatures on the statement shown, by signing in again or an e-mailed code on a link, used once,
named in the ledger (`server/src/auth/signing.ts:16-48`); 34 signed acts (`web/src/lib/sila/actions.ts:8970-8975`
`SIGNED`); the seal: a CMS signature with Sila's certificate, signing time from the PDF, no timestamp, location
`"Kuwait"` (`server/src/pdf/seal.ts:1-40`). Verdict: configure (the qualified signature is ARC-040, Later).

**Mechanism.** The seal's name and location from the profile; its certificate issued to Arkan Labs; an RFC 3161 timestamp
from a time-stamping authority (`SEAL_TSA_URL`), embedded as the signature's timestamp; the sections add their signed
acts to `SIGNED` (for example DEC's declaration approval is already there; CAR decides for the MPCI filing). Which
certificate authority issues the seal, and whether the seal or the timestamps need a TDRA-licensed provider: to confirm
with TDRA.

**Screens and controls.** None new here (the signing drawer is today's; verification by number is GOV's screen).

**Edge cases.** The time-stamping authority unreachable: the PDF is sealed without a timestamp and re-sealed by a job
when it answers (ARC-018); the record says which.

**Legal or authority basis.** DL 46/2021 Art. 9 (an electronic document's integrity assurance), Art. 15 (trust services
need a TDRA licence), Art. 37 (foreign trust services recognised if comparable).

**Size.** S.

**Dependencies and phase.** ARC-001, ARC-015, ARC-018. Core.

**Acceptance.** Every PDF Sila makes in production is sealed with the deployment's certificate and carries a timestamp
or a pending re-seal job (guard over the PDF paths).

### ARC-042 · Uploads, type checks and scanning

**Purpose.** Files come in safely: type from the bytes, active content refused, scanned for malware, each under its own
key.

**Who.** Everyone who uploads.

**Today in the code.** Type sniffed from the bytes (`server/src/lib/sniff.ts`); active PDFs refused
(`server/src/lib/scan.ts`); ClamAV fails closed where configured (`CLAMAV`, `config.ts:183`; off on Render,
`render.yaml`); 25 MB per upload (`docs/API.md`); the storage guard (`server/src/ops/storage.ts`). Verdict: reuse.

**Mechanism.** As today; UAE Production runs ClamAV as a private service beside the app (part of owner question 4); UAE
Test as today.

**Screens and controls.** Today's upload controls and refusals.

**Edge cases.** ClamAV unreachable in production: uploads refused (fail closed) with the reason, as today.

**Legal or authority basis.** None.

**Size.** S.

**Dependencies and phase.** ARC-013, ARC-049. Core.

**Acceptance.** No upload is kept that the sniffer, the active-content check or (where configured) ClamAV refused
(today's guards, run under the UAE profile).

### ARC-043 · Evidence ledger and anchoring

**Purpose.** Every change and every exchange leaves a hash-chained event; batches can be anchored publicly; only hashes
ever leave.

**Who.** Everyone who checks a record; Sila's admin.

**Today in the code.** A hash chain per history (`ledger_heads`, `ledger_events`: `schema.ts:417-442`), RFC 6962 Merkle
batches (`ledger_batches`, `:444-458`), anchoring off unless configured (`server/src/ledger/anchor.ts`), proof and
history routes (`server/src/routes/ledger.ts:29-150`), `server/scripts/verify-ledger.ts`. Verdict: reuse.

**Mechanism.** As today, plus exchange events (ARC-021) and authority answers (ARC-016) in the file's history; anchoring
stays off in the UAE profile unless the owner turns it on (it sends batch roots only).

**Screens and controls.** Today's.

**Edge cases.** None new.

**Legal or authority basis.** DL 46/2021 Art. 9; GCC Common Customs Law Art. 127.

**Size.** S.

**Dependencies and phase.** ARC-016, ARC-021. Core.

**Acceptance.** `verify-ledger` passes on the UAE scenario and on every walk's saved state (today's check, per profile).

---

## H. Operations, security, personal data, compliance and hosting

### ARC-044 · Status checks and alerts

**Purpose.** Sila's admin sees at once whether what Sila does by itself keeps up, and is told when a check turns red.

**Who.** Sila's staff with `ops`; an external monitor through `MONITOR_TOKEN`.

**Today in the code.** `server/src/ops/status.ts:74-219`: checks for ledger batches and anchors, rates, regulation
review, due diligence, verification, the tariff, rules, storage, each outbox kind, each regulation source, each sanctions
list; alerts every 10 minutes (`server/src/ops/alerts.ts`, `main.ts:331-345`); Platform health (`/admin/health`).
Verdict: generalise.

**Mechanism.** New checks, each with green, amber and red rules:

| Check | Red when |
|---|---|
| `deployment` | the profile, image and database stamp disagree (the server would not have started: shown for the record) |
| `scheduler:lag` | a priority-1 job is more than 2 minutes past its time with a worker up |
| `scheduler:failed` | a priority-1 job failed |
| `connector:<id>` | its circuit is open, or no success for longer than its window while messages wait |
| `exchanges:late` / `exchanges:unsure` / `exchanges:unmatched` | any older than its connector's window |
| `partner:<id>:certs` | a certificate expires within 30 days (amber) or 7 (red) |
| `feed:<id>` | past its `maxAge` |
| `calendar:<id>` | `knownUntil` within 60 days (amber) or 14 (red) |
| `storage:refs` | stored files and their references disagree |
| `scope:rls` | a canary government session reads any file of another administration (run hourly) |

Alerts go to Sila's staff holding `ops` by e-mail (today's path); priority-1 checks (scheduler, the MPCI connector)
alert on the first red, others after two consecutive reds.

**Screens and controls.** Platform health (`/admin/health`): checks grouped by area: Deployment (النشر), Scheduled work
(الأعمال المجدولة), Connections (الربط الإلكتروني), Reference data (البيانات المرجعية), Ledger (السجل الموثّق), Storage
(التخزين), E-mail (البريد الإلكتروني); each check one line with its state as text and, for a red one, its detail and the
one thing to do.

**Edge cases.** A check that can't run (the database down): the page says it can't read the checks; the external
monitor sees `/api/health` fail.

**Legal or authority basis.** None.

**Size.** S.

**Dependencies and phase.** ARC-018, ARC-029, ARC-032, ARC-036. Core.

**Acceptance.** Every item of this section that runs by itself has a status check (guard over the job kinds, connectors
and feeds against the check list).

### ARC-045 · Retention with UAE periods

**Purpose.** What Sila keeps, it keeps for the UAE's periods, counted from when a file truly closes, and then it goes.

**Who.** No user action; Sila's admin sees the last sweep.

**Today in the code.** `server/src/ops/retention.ts:14` `KEPT = { mailMonths: 12, personalYears: 5, tradeYears: 10,
suggestionYears: 5 }`; a file "closes" when its declaration is filed (approved where the filing isn't recorded) or it
is cancelled (`retention.ts:55-56`); ended files take their rows, readings, stored files no one else uses and their
e-mails, each with a ledger event. Verdict: generalise.

**Mechanism.**

| Record | UAE period | Counted from | Basis |
|---|---|---|---|
| Trade records: files, documents, declarations, deposits and guarantees, exchanges and their payloads | at least 5 years | the file's closing (FIL: every declaration ended, every deposit refunded or guarantee released, every deadline met or closed) | GCC Common Customs Law Art. 127 (records kept 5 years, open to customs); Commercial Transactions Law (DL 50/2022) Art. 29 (books and supporting documents not less than five years: to confirm with counsel) |
| Personal data in the command log and signature metadata | 5 years, then its year's key destroyed | the year of the record | PDPL (DL 45/2021) storage limitation: to confirm with counsel |
| E-mails Sila wrote | 12 months | sending | today's |
| Suggestions | 5 years | sending | today's |

- The periods come from the profile; the trade-record period is the owner's choice at or above the floor (question 2).
- `retention.ts`'s `ENDED` reads a new index column `closed_at` on `shipments` (written by FIL's closing) instead of
  the filing day.
- Stored files end through their references (ARC-013).

**Screens and controls.** Platform health → the retention check: the last sweep's time and its errors.

**Edge cases.** A file reopened by an authority's later act (a post-clearance audit within the 5-year look-back:
`pains.md`): FIL clears `closed_at`, so the period restarts at the next closing.

**Legal or authority basis.** As the table.

**Size.** M.

**Dependencies and phase.** ARC-013; FIL (closing). Core.

**Acceptance.** No trade record goes before its period from `closed_at`, and every record past it goes at the next sweep
(database lane guard over files closed at every offset around the period).

### ARC-046 · Security for a multi-authority deployment

**Purpose.** Government-grade security where seven administrations, the federal layer and the trade share one
deployment.

**Who.** Everyone; heads of administrations; Sila's staff.

**Today in the code.** A second factor on sign-in (ARC-039); sessions with idle limits, stricter for some seats
(`server/src/auth/sessions.ts:26-33`); every view of a file by customs logged (the trader's access log; officers page
"every view logged"); rate limits per sender (`server/src/auth/ratelimit.ts`); Sila's staff may open a government desk
read-only, logged in Sila's own audit (`server/src/http/caller.ts:170-190`); secret scan, dependency audit and SBOM in CI
(`.github/workflows/ci.yml:73-125`); gate G1 (in-country hosting, penetration test, DPIA) not passed
(`code-server.md`). Verdict: generalise.

**Mechanism.**

- The scope barriers of ARC-006 to ARC-010.
- Government seats: the stricter idle limit; a new session per device; "End other sessions" kept.
- An administration may ask that its officers sign in only from its networks: `network?: string[]` on its organisation (address
  ranges), checked in `caller.ts` for seats of that organisation; whether any wants it: to confirm with each.
- Sila's staff opening a government desk read-only: also written to that administration's own audit, so its head sees
  it ("Sila's {person} viewed your desk as {officer}, read-only").
- A penetration test of the UAE deployment before any administration's officers use it; its findings closed or
  accepted by the owner.
- Credentials of partners never shown again after entry (ARC-020); every view of a stored exchange payload logged
  (ARC-030).

**Screens and controls.** Customs → Officers and access: "Sign-in allowed from" (الدخول مسموح من), the address ranges,
for heads only, if the administration asks.

**Edge cases.** An officer travelling, outside the allowed ranges: refused with the reason; the head decides.

**Legal or authority basis.** SCOPE §5; research risks (`code-server.md`).

**Size.** M.

**Dependencies and phase.** ARC-006 to ARC-010, ARC-039. Core.

**Acceptance.** For every seat of an administration with ranges, no request outside them is served (guard over the
caller's decision); every staff view of a government desk appears in that administration's audit.

### ARC-047 · PDPL: data sent abroad and sub-processors

**Purpose.** Sila says truly where personal data goes, sends none it doesn't need to, and keeps one register the privacy
notice and the code both follow.

**Who.** Arkan Labs as operator; Sila's admin; every person whose data Sila holds.

**Today in the code.** `docs/compliance/isms/privacy.md:50-63` lists Render and Neon (Frankfurt), Gmail (US) and an
Anthropic reader no longer in the code (`code-server.md`), and says Wikidata, GLEIF, GDELT and RDAP receive "never a
person's details", while due diligence searches Wikidata for signatories by name (`server/src/diligence/sources.ts:23-57`,
politically exposed people); e-mail goes through Gmail or Brevo (`config.ts:39-52`); rights tooling exists (the data
export, `server/src/routes/auth.ts:228`; account deletion). Verdict: generalise.

**Mechanism.**

- A register in the profile, `profiles/ae/processing.ts`: each processor and source: who, what for, what data,
  where, the safeguard, since when. The privacy page and an Admin card render from it.
- The UAE deployment's register, as hosting stands (SCOPE §8: UAE hosting later): the app and database in Frankfurt;
  e-mail through the chosen provider; screening lists downloaded (nothing sent); company checks (GLEIF, RDAP) sending a
  company's name, LEI or domain.
- A guard: every host the server can call in production (feeds, mail, connectors, due diligence) is in the register;
  the getter refuses any other host in production.
- The politically-exposed-person search by name through Wikidata is off in the UAE profile until the owner decides
  (question 6).
- PDPL's cross-border rules (DL 45/2021 Arts. 22-23: a transfer to a country the UAE Data Office approves, or under a
  contract with adequate protection, consent and the other grounds listed) are the basis each entry names; the
  executive regulations are not issued (`legal.md`), and the adequacy list's status is to confirm with the UAE Data
  Office.
- Government data is outside the PDPL (`legal.md`); customs' own records on Sila follow each administration's terms
  (to confirm with each).
- The privacy notice per profile (UXD words, counsel's review) names Arkan Labs and the roles: controller for accounts,
  processor for the files' contents on behalf of their parties (to confirm with counsel).

**Screens and controls.** Admin → Platform health → "Data leaving the UAE" (البيانات المنقولة خارج الدولة): each register
entry with What (ماذا), Where (أين), Safeguard (الضمانة); Public: Privacy (`/privacy`), its sub-processor table from the
register.

**Edge cases.** A new provider: added to the register before it receives any data, and users told 30 days ahead (today's
rule, `privacy.md:63`).

**Legal or authority basis.** Federal Decree-Law 45 of 2021 (personal data protection), Arts. 22-23; `legal.md`.

**Size.** M.

**Dependencies and phase.** ARC-001, ARC-032, ARC-049; UXD (notice). Core.

**Acceptance.** Every host the production server reaches is in the register, and the privacy page lists exactly the
register (guards over the getter's allow-list and the page model).

### ARC-048 · Compliance path

**Purpose.** The certifications a UAE government counterpart will ask for, taken in order, with evidence the system
produces itself.

**Who.** Arkan Labs; Sila's engineers produce the evidence.

**Today in the code.** An ISMS written (`docs/compliance/isms/`: policies, risks, statement of applicability with 93
controls, continuity, incident response, disclosure, penetration-test plan), never run; no business continuity
management system; no penetration test (`code-server.md`). Verdict: new.

**Mechanism.**

| Step | What | Phase |
|---|---|---|
| 1 | Run the ISMS with the UAE deployment in scope: the risk register kept, access reviews of staff permissions each quarter, key-rotation and restore drills logged | Core |
| 2 | ISO 27001 certification audit by an accredited body | Core |
| 3 | ISO 22301 business continuity (from `continuity.md`) | Core |
| 4 | With UAE hosting: the UAE Information Assurance Standard (Cyber Security Council), DESC's Information Security Regulation and CSP standard (Dubai), ADISS (Abu Dhabi), as each counterpart requires | Later |

Evidence the system makes: CI's artefacts (SBOM, audits, test results), the staff permission export, backup restore
drill records, key rotation records, status-check history.

**Screens and controls.** None in the product.

**Edge cases.** A counterpart that requires UAE hosting before any data: that counterpart waits for ARC-049's later step.

**Legal or authority basis.** `benchmarks.md` (certifications), `legal.md` (hosting standards: National Cloud Security
Policy, Dubai Law 26/2015 and DESC CSP, ADISS).

**Size.** L (calendar time beyond the code).

**Dependencies and phase.** ARC-046, ARC-049. Core (steps 1-3); Later (step 4).

**Acceptance.** Each step has its evidence on file and its auditor's report; the system's evidence is produced by
scripts, never by hand.

### ARC-049 · Hosting now, and the move to UAE hosting

**Purpose.** The UAE deployment runs on today's hosting now (SCOPE §8) and moves to UAE hosting later as a configuration
change, not a rewrite.

**Who.** Sila's engineers; every change to Production on the owner's word.

**Today in the code.** Render (Frankfurt; `render.yaml`, plan free) and Neon (eu-central-1); a production stack for any
host (`infra/stack/compose.yaml`: two web instances, one worker, Postgres with log archiving, Keycloak, OCR, ClamAV,
Caddy, encrypted backups, a monitor), rehearsed once (25 Oct). Verdict: configure now; new later.

**Mechanism.**

- Now: UAE Test and UAE Production as their own Render services and Neon databases (ARC-051); Production's web and
  worker on instances that never sleep (question 4), since deadlines are counted in hours.
- Later, UAE hosting: the stack on a UAE cloud approved under the National Cloud Security Policy (which provider and
  region: to confirm), with object storage for files (ARC-013), a KMS or HSM for keys (ARC-015), a web application
  firewall, central logging, infrastructure as code; the move: a database copy with its keys, the files moved to the
  object store, the DNS change on the owner's word; the profile's `hosting` and the register (ARC-047) updated.

**Screens and controls.** Deployment card shows hosting (ARC-001).

**Edge cases.** A move with files in two stores for a while: reads try the new store, then the old, until the move
reports none left (as the key rewrap does today, `main.ts:144-170`).

**Legal or authority basis.** SCOPE §8; `legal.md` (hosting standards).

**Size.** S now; L later.

**Dependencies and phase.** ARC-013, ARC-015, ARC-051. Core (now); Later (UAE hosting).

**Acceptance.** Now: the UAE deployment's services and databases are separate from every other deployment's. Later: a
full restore of the UAE deployment from its UAE backups onto fresh infrastructure passes `verify-ledger` and the keys
check.

---

## I. The customer API

### ARC-050 · Customer API for forwarders' systems

**Purpose.** A forwarder's, NVOCC's or broker's own system (CargoWise and the like) works with Sila machine to machine:
opens files, sends documents and house bills, follows answers (MPCI included), without a person keying them.

**Who.** A company's admin creates integrations (Trade or Broker workspace); the integration acts as the company within
the rules.

**Today in the code.** Person API keys (`server/src/auth/apikeys.ts`: read or act, 90 or 365 days, up to 10 per person,
hash kept); a command catalogue with JSON Schema (`server/src/routes/api.ts:303-310`); commands with an idempotency key
(`api.ts:314-360`); signed acts refused through a key (`api.ts:347`); state and events (`/api/state`, `/api/events`);
uploads; documented in `docs/API.md`. No client credentials, no webhooks, no company-level integration
(`code-server.md`). Verdict: generalise.

**Mechanism.**

- Table `integrations (id, org, name, client_id, secret_hash, access ('read' | 'act'), ip_allow text[], webhook_url,
  webhook_events text[], webhook_secret (sealed), expires_at, revoked_at, created_by, created_at, last_used_at)`.
- Each integration acts through its own seat: a `Person` of the company marked `integration: <id>`, so the rules,
  the audit and the file histories name "{company} (integration {name})".
- OAuth2 client credentials: `POST /api/oauth/token` gives an access token for 15 minutes; requests carry it as a
  bearer; the existing caller (`server/src/http/caller.ts`) maps it to the integration's seat.
- Webhooks: events `file.changed`, `subject.answered` (an authority's answer: ARC-016), `deadline.warn`, `request.done`;
  each signed with HMAC-SHA256 over a timestamp and the body (`Sila-Signature: t=…, v1=…`), carrying an event id;
  delivered through the outbox (kind `webhook`), retried with the growing wait for 24 hours; the consumer deduplicates by
  event id.
- An OpenAPI 3.1 document generated from the registry (`GET /api/openapi.json`), the arguments' JSON Schemas as today.
- Signed acts stay in Sila (ADR 0027). If the owner agrees (question 5): a "standing authority", a signed act
  `grantStandingAuthority(integration, acts[], until)` made in Sila by a person who signs for the company
  (`signatoriesOf`), lets the integration send the named acts; each is recorded "under the standing authority {person}
  signed on {date}".
- Limits: per integration, as per sender today (`ratelimit.ts`), and the byte budget.
- The UAE Test deployment, with the simulators (ARC-028), is the forwarders' sandbox.

**Screens and controls.** Trade (and Broker) → Settings → "Integrations" (ربط الأنظمة):

| Control | EN | AR | States |
|---|---|---|---|
| List | name, access, created, last used, expires | — | empty: "No integration yet" (لا يوجد ربط بعد) |
| Button | Create an integration | إنشاء ربط | company admins only; others don't see it |
| Field | Name | الاسم | required |
| Choice | Access: Read / Read and act | الصلاحية: قراءة / قراءة وتنفيذ | — |
| Field | Allowed addresses | العناوين المسموح بها | optional |
| Field | Webhook address, and events | عنوان الإشعارات والأحداث | optional; HTTPS only |
| Choice | Expires: 90 days / 1 year | تنتهي: 90 يوماً / سنة | — |
| Shown once | Client ID, client secret, webhook secret, with Copy | معرّف التطبيق، السر، سر الإشعارات، نسخ | after signing in again |
| Buttons | Rotate the secret; Revoke | تجديد السر؛ إلغاء | revoke asks to confirm |
| Section | Standing authority (if agreed) | تفويض دائم | "Grant" (منح) opens the signing drawer; "End" (إنهاء) |

**Edge cases.** The integration's company suspended: tokens refused. A webhook endpoint down for 24 hours: the events are
marked undelivered and listed on the integration's page; the system can read `/api/state` to catch up.

**Legal or authority basis.** ADR 0027 (keys never sign); NAIC MPCI: the forwarder files through an accredited provider
and stays liable (`pains.md`, `benchmarks.md`).

**Size.** M.

**Dependencies and phase.** ARC-016, ARC-022, ARC-028; CAR (the MPCI filing through the API). Core.

**Acceptance.** An integration can do exactly what its seat's rules allow, never a signed act without a standing
authority covering it; every webhook carries a valid signature and an event id (guards over the command catalogue
against the integration's access, every command).

---

## J. Environments, release and tests

### ARC-051 · Environments and release for the UAE deployment

**Purpose.** The UAE deployment has its own Test and Production, released on the same rules as today.

**Who.** Sila's engineers; the owner gives the word for every Production change.

**Today in the code.** Production runs `main`, Test runs `sila-redesign` on Render with Neon databases; `scripts/deploy.mjs`
refuses a commit without a passed release run; `docs/build/RELEASES.md` says what each runs (`CLAUDE.md`, Hosted and
Working rules). Verdict: configure.

**Mechanism.**

| Environment | App and sign-in services | Database | Branch | Data |
|---|---|---|---|---|
| UAE Test | `sila-ae-test`, `sila-ae-test-signin` (to be created on the owner's word) | `sila_ae` (Keycloak in its schema) | `sila-redesign` | test companies, simulators |
| UAE Production | `sila-ae-production`, `sila-ae-production-signin` (to be created on the owner's word) | `sila_ae_production`, `keycloak_ae_production` | `main` | real |

- One release train: a release says what it carries for each deployment (`RELEASES.md` gains a Deployment column);
  `scripts/deploy.mjs --profile ae` takes the UAE services' ids and refuses an image whose `/api/health` profile is not
  `ae`.
- Production for the UAE: only a commit `main` holds, after its release run passed, live on UAE Test, seen by the owner,
  on the owner's word (today's gate).
- The UAE domain and DNS: question 1; changed only on the owner's word.

**Screens and controls.** None in the product.

**Edge cases.** A release that touches only the UAE profile: the other deployment's Production is not deployed.

**Legal or authority basis.** None.

**Size.** S.

**Dependencies and phase.** ARC-002, ARC-049, ARC-052. Core.

**Acceptance.** Every deploy names its profile and is refused for an image of another profile (the deploy script's
check).

### ARC-052 · Test regime for the UAE deployment

**Purpose.** The UAE deployment is proved the way the platform is proved today: its own scenario, generated walks with
every party's screen checked at every step, expected messages, wording baselines, live suites; guards over every case,
never example tests.

**Who.** Sila's engineers; CI.

**Today in the code.** 573 server test files, about 3,300 tests in two lanes (`server/scripts/test.mjs core|db`),
generated walks (every pair of the opening's choices, every turn under every payment and carriage), live suites
(`web/tests/e2e-live/`, with `crawl.cjs`, `public.cjs`, `functions.json`), the text audit, wording checks, `scripts/check.sh`,
`scripts/preflight.sh`, CI's quick checks and release run (`.github/workflows/ci.yml`). Tests encode one country's
outcomes (`code-core.md`). Verdict: generalise.

**Mechanism.**

- Every lane and check takes `SILA_PROFILE`; the existing tests stay on the existing profile, unchanged.
- The UAE scenario (`profiles/ae/scenario/`): base (ARC-002) and demo: importers licensed on the mainland and in free
  zones in Sharjah, Dubai and Ras Al Khaimah; brokers with cards in two emirates; a forwarder filing MPCI; lines and
  agents; the importer's banks (GOV); suppliers abroad; a file for each flow in scope (import for home use; a bonded
  transfer landed at Khor Fakkan and cleared in Ras Al Khaimah; a double-bonded move via Sajaa; re-export from a free
  zone with proof of exit and deposit refund; free zone to mainland; mainland to free zone; free zone to free zone across
  emirates).
- Walks generated over the UAE's choices (regime, legs and administrations, mode, payment, carriage, who opens the file,
  self-clearance or a broker), pairwise, with the simulators' scenarios (ARC-028) and the walks' clock driving
  deadlines (ARC-017).
- Expected messages `docs/build/MESSAGES.ae.md`; wording baseline `docs/build/wording-baseline.ae.json`; the text
  audit's deny list per profile (ARC-001, ARC-003).
- Live suites parameterised by profile: the crawl opens every route for Sila's admin, each administration's officer and
  head, a broker, an importer, a forwarder and the links, in English on a laptop and Arabic on a phone;
  `functions.ae.json` lists the UAE functions, each with its live-suite proof.
- The guards this section adds (each holds a rule over every case): profile literals (ARC-001); the start matrix
  (ARC-002); override parity (ARC-003); posts' authority (ARC-005); scope per administration (ARC-006, ARC-008, ARC-009,
  ARC-010); cross-reference trimming (ARC-007); stored-file references (ARC-013); answers to their own authority
  (ARC-016); `dueFrom` properties (ARC-017); jobs exactly once (ARC-018); connector contracts (ARC-019); exchange states
  (ARC-021); send once and in order (ARC-022); every inbound message accounted for (ARC-023); simulator coverage (ARC-028);
  limits and circuits (ARC-029); screens equal routes (ARC-030); the register of hosts (ARC-047).
- CI: the quick checks run both profiles; the release run's cost per profile is question 3.

**Screens and controls.** None in the product.

**Edge cases.** A shared change that breaks the other deployment's walks: fixed at its rule (no example test added, the
repo's rule).

**Legal or authority basis.** None.

**Size.** L.

**Dependencies and phase.** Every item of this section; FIL, RUL, DEC, CAR, GOV, UXD (their walks). Core.

**Acceptance.** The UAE release run passes: every walk, every screen check, every live suite, every guard above, and the
other deployment's walk record shows no difference beyond what the release means.

---

## K. Capacity

### ARC-053 · Capacity and non-functional requirements

**Purpose.** The targets the UAE deployment is built and load-tested to.

**Who.** Engineers; the owner decides the plan that carries them (question 4).

**Today in the code.** Load and stress scripts (`server/scripts/load-test.ts`, `server/scripts/stress.ts`,
`.github/workflows/load.yml`); kept reads per desk (`server/src/http/kept.ts`); paged projections (`projection.ts:46-57`,
90 days of finished files). Verdict: new targets.

**Mechanism.** Targets (design targets, sized from the research's volumes: the Sharjah–Oman corridor at about 350
declarations a day, Khor Fakkan at about 65,000 containers a week, `emirates.md`, `air-land.md`; Dubai's 21.15 million
declarations in the first half of 2026 are 89% air, mostly free-zone e-commerce, outside Sila's market, `air-land.md`):

| Area | Target |
|---|---|
| Files | 5,000 opened a day at peak; 250,000 open at once |
| Documents | 15 million stored over 5 years |
| MPCI | 2,000 filings an hour at peak; approved to handed over, 95% within 30 s; an acknowledgement applied within 10 s of receipt |
| Deadlines | reminders and due instants acted on within 60 s (99%) while a worker is up |
| Screens | a broker desk with 3,000 open files reads in 2 s (95%); an administration's desk with 20,000 open shared files, read by post and window, in 2 s (95%) |
| Commands | a file command in 500 ms (95%), PDFs aside |
| Availability (UAE Production) | 99.5% a month; data loss at most 15 minutes; back within 4 hours |
| Security | OWASP ASVS level 2; a penetration test before government use (ARC-046) |
| Languages | every screen and message in English and Arabic |

The load scripts run against the UAE scenario in the release run's load job (`load.yml`), with the simulators.

**Screens and controls.** None.

**Edge cases.** A surge at a cut-off (many filings before a vessel's loading): the outbound pipeline's priority and the
partner's limits decide the order; the deadline states say what will be late.

**Legal or authority basis.** None (design targets).

**Size.** M.

**Dependencies and phase.** ARC-018, ARC-022, ARC-049. Core.

**Acceptance.** The load job meets every target in the table on the UAE scenario at the release run.

---

## Commands and actions this section adds

| Name | Kind | Arguments | Who may (rule) | Item |
|---|---|---|---|---|
| `recordAuthorityAnswer` | system command | `AuthorityAnswer` | the system only (`system: true`); the rules check the authority owns the subject | ARC-016 |
| `publishPosts` | system command at start | the pack's posts | the system only | ARC-005 |
| Partner: add, edit, replace credentials, test, move to testing, go live, pause, resume, retire | server routes (Admin) | as ARC-020 | `canManageConnections` = `staffCan(st, a, "connections")` (new permission) | ARC-020 |
| Exchange: send again, mark as received, attach to a file, set aside | server routes (Admin) | as ARC-030 | `canManageConnections` | ARC-030 |
| Download the upload file | server route | file, declaration | `makesUploadFile` (DEC-011) | ARC-027 |
| Propose and approve a tariff version | pack change (RUL-003) | version | `canProposePackChange`, `canApprovePackChange` (not the proposer) | ARC-033, RUL-010 |
| Import a list file (EOCN) | server route (Admin) | file, published, source | `staffCan(st, a, "ops")`, as the screening routes today (`server/src/routes/screening.ts:19`) | ARC-035 |
| Update a feed now, read through the mirror | server routes (Admin) | feed | `staffCan(st, a, "ops")` | ARC-032 |
| Run a job again, cancel a job | server routes (Admin) | job | `staffCan(st, a, "ops")`; cancel refused on priority 1 | ARC-018 |
| Integration: create, rotate the secret, revoke | server routes (Trade, Broker) | as ARC-050 | `isTeamAdmin` of the company (`policy.ts:217`) | ARC-050 |
| `grantStandingAuthority`, `endStandingAuthority` | signed commands | integration, acts, until | a person who signs for the company (`signatoriesOf`); only if the owner agrees (question 5) | ARC-050 |
| Script a simulator | Test route | connector, next answers | `TEST_ROUTES` only | ARC-028 |

Each gets its catalogue messages (history line, notices, refusals), its rule in `policy.ts` used by the screens, and its
place in the walks.

## Existing functions in this area

What today's platform does in this section's area, and what the UAE deployment does with each, so nothing is lost.

### Commands

| Command | UAE |
|---|---|
| `openedLink`, `claimAccount`, `joined`, `markRead`, `readMessages`, `setDigest`, `sendMessage` | keep |
| `registerCompany` | change: `tradeLicence: { authority, number, expires? }`, emirate, free zone (ARC-011, GOV-044); codes per administration (DEC) |
| `addMember`, `addPersonAt`, `renamePersonAt`, `removeMember`, `removePersonAt`, `inviteAgain`, `setAccess`, `handOwnership`, `fillOwner` | keep |
| `setPerms` | change: the new permission `connections` |
| `changeEmail`, `setContact`, `setOwnEmail` | keep |
| `closeAccount`, `deleteAccountOf`, `closeCompany` | keep; retention per ARC-045 |
| `openJoinLink`, `closeJoinLink`, `askToJoin`, `decideJoin` | change: per administration (ARC-009) |
| `inviteOrg`, `addOrg`, `editOrg` | keep; an administration's kind and authority can't be edited |
| `suspendOrg`, `removeOrg` | change: refused for customs administrations (ARC-004) |
| `decideVerification`, `checkByHand`, `giveKyb`, `kybCarried`, `addAccount`, `pickAccount` | keep (the papers are DEC's and FIL's) |
| `screened`, `diligenced`, `decideAlert`, `reviewFinding` | change: the EOCN list (ARC-035); the PEP search runs on GOV-043's local mirror, never by name abroad (question 6) |
| `addRule`, `toggleRule` | change: each becomes a pack-change proposal (RUL-003), with an authority on each rule (ARC-012) |
| `publishRules` | change: becomes part of `publishPack` (RUL-001) |
| `remindDue`, `sendDigests` | change: run as scheduled jobs (ARC-018); deadlines in hours (ARC-017) |
| `papersToAccounts`, `recheckFiles`, `retariffFiles` | keep; `retariffFiles` also runs on tariff activation (ARC-033) |
| `regulationChanged`, `decideRegChange`, `loadResearch` | keep; UAE sources (ARC-038, RUL-054); a rule change a decision leads to is a proposal (RUL-003) |
| `publishBan`, `liftBan` | change: proposals with scope and regimes (RUL-038, RUL-003) |
| `opsAlert` | keep; new checks (ARC-044) |
| `recordBrief` | change: per administration and post (ARC-009) |
| `recordPackagePdf`, `recordSetPdf` | `recordPackagePdf` changes per declaration and profile (DEC-010); both sealed with the UAE seal (ARC-041) |
| `setPostConfig` | change: only a head of the post's administration (ARC-005) |
| `viewPack`, `viewAgencyFile` | change: logged under the viewing administration (ARC-009) |
| `eblAnswered`, `surrenderAnswered`, `receiveEbl`, `eblIssuedByCarrier` | keep, on the framework (ARC-031); eBL off by scope |
| `clearFiles` | keep (Test and sandbox only) |
| `toppedUp` | change: methods card and Apple Pay (where Tap confirms it), in AED (GOV-034) |
| `setBackstop` | keep for the Agencies phase |

The file's, the declaration's, the carriage's and the banks' commands are in sections 02 to 06.

### Screens and routes

| Screen or route | UAE |
|---|---|
| `/login` | change: no national mobile ID button; UAE PASS later (ARC-039, ARC-040) |
| `/register`, `/join`, `/accept`, `/verify-email`, `/forgot-password`, `/reset-password` | keep; register fields per ARC-011 |
| `/workspaces` | change: customs seats name their administration (ARC-004) |
| `/account` (API keys, sessions, time zone, data export) | keep; integrations are on the company's settings (ARC-050) |
| `/admin/health` | change: Deployment, Scheduled work, Connections, Reference data, Data leaving the UAE (ARC-001, 018, 030, 032, 047) |
| `/admin/monitoring` | change: the EOCN list import (ARC-035) |
| `/admin/organisations` | change: administrations filter and rules (ARC-004) |
| `/admin/rules` | change: authority column; Posts, Tariff and Calendars tabs (ARC-005, 012, 033, 036) |
| `/admin/connections` (new) | new (ARC-030) |
| `/admin/audit`, `/admin/team`, `/admin/analytics`, `/admin/desks`, `/admin/reviews`, `/admin/verifications`, `/admin/suggestions`, `/admin/help`, `/admin/reset` | keep |
| `/customs`, `/customs/arrivals`, `/customs/lookup`, `/customs/pack` | change: scoped per administration (ARC-006, ARC-007) |
| `/customs/officers`, `/customs/post`, `/customs/brief` | change: per administration (ARC-009) |
| `/trade/settings` | change: an Integrations tab (ARC-050) |
| `/privacy`, `/terms` | change: per profile, naming Arkan Labs and UAE law; the sub-processor table from the register (ARC-003, ARC-047) |
| `/show`, the public pages | change: per profile content (ARC-003; UXD) |
| `/api/health` | change: profile and release (ARC-002) |
| `/api/state`, `/api/lookup`, `/api/events` | change: scoped per administration (ARC-006, ARC-008) |
| `/api/commands`, `/api/commands/:name`, `/api/blobs*` | keep; OpenAPI and client credentials added (ARC-050) |
| `/api/dcsa/v3/*` | keep paths, on the framework (ARC-031) |
| `/api/ledger/*`, `/api/chain/*` | keep |
| `/api/ref/tariff*` | keep; active version from the database (ARC-033) |
| `/api/customs/join-link*` | change: per administration (ARC-009) |
| `/api/admin/*`, `/api/ops`, `/api/health/jobs` | keep; new admin routes for partners, exchanges, feeds, jobs |
| `/api/test/*` | keep (Test only); simulator scripting added (ARC-028) |

## To confirm with authorities

| Authority | What |
|---|---|
| NAIC (ICP) | Accreditation as a technology service provider for Arkan Labs: the criteria and steps (applications to `mpci.inquiries@icp.gov.ae`, per `benchmarks.md`); the Message Implementation Guide (message versions, syntax level and character set, UNB identifiers, date and time zone in messages); the transport channel and its security (certificates, addresses); the CONTRL error code list (reference [3] of the BSD); whether Sila must acknowledge CUSRES; a test environment; whether NAIC offers a filing status report for reconciliation; whether NAIC wants any view in Sila; NAIC's official Arabic name |
| ICP | What federal law gives ICP (and NAIC) to read on a private platform (federal grants, ARC-004); the Emirates Customs Platform's links to each administration |
| Each administration (Dubai, Abu Dhabi, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah) | Its posts and their codes in its system; the calendar its working-day periods count in; the exchange rate it applies for valuation; its official names in English and Arabic as it wants them shown; whether its officers must sign in only from its networks or with UAE PASS; its terms for its officers' use of Sila and for its own records held there |
| SPCFZA (Sharjah) and RAK Customs | The upload-file specifications of SILS and Al Saqr (SCOPE §7.2) and the receipt formats they return |
| EOCN | A stable address and format for the Local Terrorist List; how updates are announced |
| CBUAE | Terms for reusing the published exchange rates; whether a data feed exists; the banks' holiday announcements |
| UAE Data Office | The status of the PDPL executive regulations and of the list of countries with adequate protection; any registration duty for Arkan Labs |
| TDRA | Whether Sila's seal and timestamps need a TDRA-licensed trust service provider (DL 46/2021 Art. 15), and which providers |
| Cabinet (via u.ae) | The 2027 public holidays as each is announced (Cabinet Resolution 27 of 2024; Hijri dates announced near their dates) |
| UAE PASS (later) | The service-provider agreement: assurance levels, signing and eSeal terms, the verification service |
| Counsel | The retention floors (GCC Common Customs Law Art. 127; Commercial Transactions Law Art. 29; VAT records); the controller and processor roles; whether Cabinet Resolution 74 of 2020 gives Sila a reporting duty |

## Open questions for the owner

1. **The UAE deployment's domain and mailbox.** Which domain does the UAE deployment run on (its sign-in, its e-mail
   sender, the seal's certificate and the contact address all follow it)? A `.ae` domain is registered under Arkan
   Labs' trade licence.
2. **How long trade records are kept.** The UAE's floor is 5 years from the file's closing (GCC Common Customs Law Art.
   127). Keep 5 years, or the 10 the platform keeps today?
3. **CI cost per deployment.** The release run per profile doubles its Actions minutes. Run the UAE release run on every
   release, or only on releases whose changes reach the UAE profile (the quick checks always run both)?
4. **Always-on instances for UAE Production.** Render's free plan sleeps when idle; deadlines counted in hours (MPCI 24 h
   and 6 h before loading, UCI 2 h after departure) and malware scanning need a web and worker that never sleep and a
   ClamAV service. Move UAE Production to paid always-on instances?
5. **Standing authority for filing through the API.** May a forwarder's system file MPCI (and other acts you name)
   through the API under a standing authority signed once in Sila by a person who signs for the company, instead of each
   filing signed in Sila? (Today a key never signs: ADR 0027.)
6. **Searching people by name abroad.** Due diligence searches signatories' names on Wikidata (in the US) for
   politically exposed people. GOV-043 designs the way that sends no name abroad: a local mirror of Wikidata's holders
   of public positions, fetched in bulk and refreshed monthly (`ref_peps`). Use the local mirror (no name leaves Sila),
   or keep the PEP check off in the UAE until an in-country source is licensed?

## Outside the scope, noted

- Separate databases or separate deployments per administration (a federated split): the scope has one system for the
  UAE; logical isolation with a database barrier (ARC-006 to ARC-010) carries it. Revisit only if an administration
  makes it a condition.
- Replacing or hosting any emirate's customs system, a national single window or a port community system (gate
  appointments, e-tokens, terminal payments): not in scope.
- Connectors for land transit to Oman and Saudi Arabia (FASAH, Bayan, ICP truck tracking, Dubai's Shahin e-seals): next
  phase with land transit.
- SWIFT MT7xx, Komgo and haifin connectors, and the seller's bank: set aside (SCOPE §5, §10).
- Peppol e-invoicing (a partnership with an accredited provider): not in scope.
- A cross-emirate trade and logistics observatory built on the authorities' own data (SILS, terminals, airports): beyond
  the per-administration analytics and integrity brief the scope holds.
- In-Country Value certification and supplier registrations with emirate finance departments: procurement, outside the
  product.
- E-commerce parcel clearance: outside the scope's trade flows.
- AI document reading: later (SCOPE §8), FIL's hook; no runtime in this section.

---

The scope this section works to: [`../SCOPE.md`](../SCOPE.md). Research: [`../research/`](../research/).
