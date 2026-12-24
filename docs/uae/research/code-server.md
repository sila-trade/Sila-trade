# Code map: server, integrations and infrastructure (24 Dec 2026), condensed

## What runs

| Area | What it does | Key files |
|---|---|---|
| Size | 136 files, about 19.6k lines in `server/src`. Runs the rules core (`web/src/lib/sila`, about 50.7k lines) unchanged via `@core`. 46 migrations. 573 test files, about 3,300 tests in 2 lanes | — |
| Server | Fastify 5. One image, run as web, worker or both. `BUS=pg` passes changes between instances (LISTEN/NOTIFY) | — |
| Command pipeline | 231 Zod-checked commands. Each one: load the slice → rules → diff → write with versions → idempotency key → command log, outbox and ledger in one transaction | `core/registry`, `execute`, `slice`, `persist`, `projection` |
| Data | JSONB aggregates plus indexed columns. Append-only triggers on audit, ledger and charges. Separate owner, app and backup logins | — |
| Identity | Keycloak realm `sila` (2 clients, en/ar theme). The server is the OIDC client: PKCE, back-channel logout, refresh every 5 minutes. Sila creates accounts through the admin API. API keys, request links, rate limits | — |
| Signatures | A digest of the statement shown. Seats prove it by signing in again (ID token as evidence); links by an e-mailed code. Used once, named in the ledger. A qualified signature is still to come | `auth/signing.ts` |
| Files | Type sniffed from the bytes; active PDFs refused; ClamAV fails closed (off on Render); each file has its own AES-256-GCM key wrapped by `FILES_KEY`; stored as chunks in Postgres | — |
| PDFs and seal | Filing package, bank sets, briefs, records. CMS seal (needs `SEAL_KEY`) | — |
| Reader | Fixed rules plus Tesseract (Arabic and English). A document type is read onto forms only at 98% accuracy. `rules.ts` is 2,139 lines | — |
| Ledger and chain | Hash chain per history; RFC 6962 Merkle batches; EVM anchoring off unless configured. No HSM | — |
| Screening | UN, EU, OFAC SDN, UK and the US CSL. Arabic transliteration in the matcher | — |
| Due diligence | Wikidata (PEPs), GLEIF, RDAP, DNS, VIES, FATF lists | — |
| Feeds | FX, Comtrade, tariff import, the release's rules, regulation watcher (off on Render) | — |
| DCSA eBL | PINT 3.0.0 and Issuance/Surrender 3.0.2, Ajv-checked; JWS signatures; partner registry; outbox delivery. `EBL_INTEROP=off` | — |
| Payments | `Gateway` interface, Tap Charges, a simulator (Test). Tap is not live | — |
| Mail | Outbox, each e-mail sent once (`unsure` never resent), burst limits | — |
| Ops | 17 status checks, alerts, retention with key destruction, storage guard | — |
| Production stack | 2 web, 1 worker, Postgres with log archiving, Keycloak, OCR, ClamAV, Caddy, encrypted backups, monitor. Rehearsed once (25 Oct); not in service | `infra/stack` |
| Hosted today | Render free plan, Frankfurt; Neon eu-central-1. Gate G1 (in-country hosting, penetration test, DPIA) not passed | `render.yaml` |

## Tied to one country

**One build serves one country**
- `HOME` is a build-time constant, also baked into the browser bundle.
- The tariff, the FX table and `setEnv` are module-level singletons.
- The tariff JSON is baked into the image.

**Written into the code**
- Holidays.
- Time zone literals in SQL and in compose.
- FX from the central bank's page (CBK), stored in column `ref_fx_rates.kwd`.
- The sanctions set is closed (no national list).
- Comtrade reporter `KUWAIT = 414`.
- Regulation watcher sources (the mechanism itself is generic).
- `CUSTOMS = "kgac"`: in `projection.ts:187`, `if (v.ws === "customs") return ["shared and not cancelled", []]`. **Every officer sees every shared file, and every customs or agency desk hears every customs change.**
- `POSTS`.
- Agency desks.
- Payments: KWD, KNET, 3 decimals; the pay route refuses any other currency.
- Seal location.
- Filing package text ("in the order they are keyed into MicroClear").
- Retention periods.
- Compliance documents (national laws only).

**Data or config (fine as is):** Keycloak (no identity providers yet), `MAIL_FROM`, the global due-diligence sources.

## Integration today

**No connector framework, and no government system is connected.**
- The broker files from the PDF (ADR 0024/0028).
- The only B2B connector is DCSA, and it is off.
- The planned adapter layer and tenant model (`research/03_TARGET_ARCHITECTURE`) were never built.

**Patterns to reuse**
1. **Pulled feeds:** the `Getter` (deadline, size cap, SSRF block, proxy); base URLs that can point at a mirror; timers with status checks.
2. **Strategy interfaces:** the payment `Gateway`, the mail transport, the OCR, the anchor signer.
3. **Durable outbox:** written in the command's own transaction; `skip locked`; backoff; failed after 10 tries; send-once (`MaybeSent`/`unsure`, `Later` on a 429). The right base for MPCI and Mirsal submissions.
4. **DCSA inbound endpoints:** hashed partner keys, Ajv against OpenAPI, JWS, envelope and request tables, the result fed through the rules as a system command. The nearest thing to a framework.
5. **Record another body's decision with its reference:** `recordFiled`, `recordStep`, `recordAfterFiling`, `recordRelease`. Where CUSRES, Mirsal and DO statuses would land.
6. **`wcoDataset()`:** the WCO Data Model with EDIFACT code lists. Only tests use it. A ready start for CUSCAR and declaration mappers.

The customer API (API keys plus a JSON Schema catalogue) suits forwarders' systems. It doesn't suit government machine-to-machine links: no OAuth client credentials, no mTLS, no IP allow-list, and signed acts are refused through a key.

**Missing:**
- EDIFACT build and parse, CONTRL handling;
- SOAP/WSDL client and WS-Security;
- SFTP, AS2, VAN;
- mTLS;
- a generic partner registry; a message archive with correlation IDs;
- simulators, circuit breakers, per-partner rate limits, connector health;
- reconciling acknowledgements;
- a distributed scheduler (timers run in one worker).

**How connectors would fit**
- Generalise `dcsa_partners` into `partners(kind, authority, transport, endpoint, credentials, keys)`.
- Generalise the envelopes and requests into `exchanges(partner, direction, type, version, correlation, payload sha, state, response, file)`.
- Outbound: an outbox row of kind `exchange` → a mapper → a transport adapter.
- Inbound: a route or poller → parse and validate → a system command such as `recordAuthorityAnswer`.
- One folder per connector: `connectors/<authority>/{map,transport,parse,simulator}`, each with an on/off flag and a status check.
- **The framework itself: M (2–6 weeks).**

## UAE gaps (S ≤ 2 weeks, M 2–6, L 6–16, XL more)

**Platform, tenancy and hosting**

| Gap | Size | Note |
|---|---|---|
| UAE as a second country | L server; XL with the core | One stack per country |
| Several emirates in one deployment | L | Scope per authority in `projection`, `bus`, `kept`, `persist`; posts with an authority; federal and emirate agencies; rules, measures and posts tables are global today |
| Data split by emirate for government | L (one stack per customer); XL federated | One database, blobs keyed globally by sha256 (shared across companies), one `FILES_KEY`, one ledger, one `file_seq`. BYOK is M |
| UAE hosting | M | Postgres HA, object storage, HSM/KMS for keys, WAF, SIEM, infrastructure as code |
| PDPL | S–M | Rights tooling exists. Mail sub-processors (Gmail US, Brevo FR) to an in-country relay. Wikidata receives names in the US, while `privacy.md` says Sila "never" sends personal details; the same file still lists an Anthropic reader no longer in code |
| ISO 27001/22301, DESC CSP/ISR, ADISS, CSC cloud | L | ISMS written (93 controls) but never run; no BCMS; no penetration test |

**Identity and trust**

| Gap | Size | Note |
|---|---|---|
| UAE PASS login | M | Keycloak identity provider; account linking; keep the Emirates ID; assurance level in policy |
| UAE PASS signing, eSeal, verification | L | Statements rendered as PDFs; a new signing method. Today's seal has no timestamp and a local key: needs PAdES through UAE PASS eSeal or a qualified provider |

**Government connectors** (each on top of the framework, M)

| Connector | Size |
|---|---|
| NAIC MPCI | L, plus accreditation (CargoX live since 31 Jul 2025) |
| Mirsal 2 B2B | L (interim: a Dubai-layout package, S–M) |
| Dubai Trade digital DO | M |
| ATLP / CustomsGX | L |
| SILS | M |
| Al Saqr, Enjaz, AlFajr | M each |
| Gulftainer UCI, MarHub | M each |
| MOFA eDAS, chambers' certificates, ECAS, ZAD, MOCCAE, EDE | S–M each to verify; M–L to submit |

**Finance**

| Item | Size |
|---|---|
| DCSA PINT | S (configure) |
| SWIFT MT7xx | L (through the bank's channel or a service bureau) |
| Komgo, haifin | M each |
| Peppol | M |
| AED payments | S |

**Feeds**

| Item | Size |
|---|---|
| UAE tariff (`scripts/tariff/build.py` **already reads Dubai Customs' HS Code Master**) | M |
| CBUAE FX | S |
| EOCN list | S–M |
| Holidays | S |
| Registries (trade licences, free zones, customs codes, brokers) | M each |
| Comtrade reporter 784 | S |
| Watcher sources | S–M |
| Retention | S |

**Total:** about 35–45 engineer-weeks for a UAE stack (country pack, emirate split, hosting, UAE PASS login, connector framework, feeds). Then 4–16 weeks per government connector, plus onboarding.

## Risks

1. Multi-authority is a security issue: without the change, one emirate's data leaks to another.
2. Nothing is integrated yet. The UAE already has Dubai Trade, ATLP, SILS, MarHub and NAIC/MPCI, so Sila enters connector-first. MPCI accreditation is on the critical path, and CargoX is already live.
3. MPCI doesn't match how a file opens: it needs forwarder-led opening and filing 24h/6h before loading.
4. The government-grade stack is a rehearsal only: no HA, no HSM, no object storage, chain keys derived from a seed.
5. Personal data sent abroad (Wikidata), and a stale privacy record.
6. Signatures are not legally strong yet (re-sign-in token; seal with no timestamp).
7. **Good:** the tariff source is already in the pipeline.
8. **Good:** `wcoDataset()` exists but is unused.
9. Fixed-rule reading is costly at scale: each UAE layout needs its own rules.
10. The scheduler doesn't scale out; filings with legal cut-offs need queues and SLAs.
11. About 3,300 tests encode national outcomes and would need rebasing.
12. Documentation drifts behind the code.
13. Blob dedupe across companies complicates per-tenant deletion.
