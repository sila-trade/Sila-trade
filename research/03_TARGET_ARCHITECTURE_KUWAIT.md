# 03 — Target architecture: a CargoX-class platform for Kuwait

This is a design proposal, built on:
- CargoX's reconstructed architecture (02) and functional spec (01);
- Kuwait's legal and regulatory environment (note 13);
- the eBL standards and competitor landscape (note 12).

Everything here is a recommendation, not a CargoX fact. Items marked **[verify]** need confirming with the authority or vendor before we commit to them.

---

## 1. Design principles

1. **Keep CargoX's proven functional model; drop its historical baggage.**
   - Keep: the envelope/inbox/document-type engine, title vs possession, DCSA 3.0 + PINT, envelope specialisations for customs, consent-based API access.
   - Drop: five API surfaces, five front-ends, token economics, blind signing.
2. **Legal validity first.** Kuwait has not adopted the UN model law on electronic transferable records (MLETR), but **Decree-Law 148/2025** removed the exclusions in Law 20/2014 and gives electronic registers legal effect. The design must therefore:
   - (a) produce evidence that satisfies Law 20/2014: protected signatures, time-stamps, and the record metadata required by the Executive Regulations (Art. 2(4));
   - (b) work under a contractual rulebook, with English law (ETDA) or another MLETR-type law selectable for eBLs;
   - (c) be ready to become a **designated electronic register / Control Tracking Registry** once Kuwait legislates.
3. **Sovereign by default.** All personal and business data stays in Kuwait, or in an NCSC-approved cloud. Only hashes, with no personal data, may leave, and only if we choose public anchoring.
4. **One platform, many tenants.** The commercial platform, government "authority" tenants and white-label deployments all run on the same codebase, as CargoX does with `cargox`/`est`/`demo`.
5. **Standards-native.** DCSA eBL 3.0 (ISS, SUR, PINT), ISO 5909 data, UN/EDIFACT for customs, UN/LOCODE, ISO 6346, and DCSA party codes (LEI/DUNS, plus a Kuwaiti commercial registration number) for identifying companies.
6. **Arabic-first, bilingual.** Arabic RTL and English everywhere: UI, PDFs, notifications and API error messages.

---

## 2. The key decision: how title and control are recorded

| Criterion | **A. Registry-first + hash-chained ledger + batch anchoring** (recommended) | B. One token per document on a public chain (CargoX / TradeTrust model) | C. Permissioned DLT hosted in Kuwait (e.g. Hyperledger Besu or Fabric with nodes at KGAC, KPA and banks) |
|---|---|---|---|
| Legal fit in Kuwait | **Best.** DL 148/2025 gives *electronic registers* legal effect. Control is a single authoritative record, as in Bolero and ICE. | Relies on the contractual rulebook anyway. A public-chain token adds no statutory recognition in Kuwait. | Same as A, plus consortium governance |
| Data residency (NCSC framework) | **Nothing leaves Kuwait.** Optional anchoring publishes only Merkle roots. | Per-document on-chain footprint on a foreign public network | Stays in Kuwait |
| Exclusive control and singularity | Enforced by the registry (a single holder row, serialised signed commands) and provable through the signed hash chain | Enforced by token ownership, but in practice depends on the operator's key registry (CargoX's recovery practice shows this) | Enforced by ledger state and consensus |
| Cost | Very low: one anchor transaction per batch, e.g. every 10 minutes | Per-document gas plus relayer infrastructure (CargoX spends about US$4M a year on CXO rewards) | Operating many nodes plus governance overhead |
| Interoperability | **DCSA PINT + CTR** fits naturally, since PINT is itself a JWS hash chain. TradeTrust can be added later through an adapter. | Native for TradeTrust; PINT needs a bridge | PINT bridge; consortium politics |
| Perceived neutrality and "blockchain" trust | Public anchoring gives third-party verifiability without the operator holding keys to history | High | Medium: TradeLens, Contour and Marco Polo failed on governance, not technology |
| Time to market | **Fastest** | Medium | Slowest |

**Decision:** build **A**.
- An authoritative title/control registry in PostgreSQL.
- Every state change is a **signed command**.
- Every document has its own **append-only, hash-chained event log**.
- **Merkle-batch anchoring** every N minutes to a public chain, plus an RFC 3161 time-stamp from a licensed time-stamping authority. Polygon PoS or an Ethereum L2 are candidates for the chain; this is configurable and can be turned off for government-only tenants.
- The design keeps two options open:
  - **option B**: a TradeTrust-compatible token adapter for corridors that ask for it;
  - **option C**: government nodes can run *verifier/replica* services that read the event log, which gives most of what a consortium offers without consortium governance.

---

## 3. Logical architecture

```mermaid
flowchart TB
  subgraph Channels
    WEB[Web app — Next.js, AR/EN RTL<br/>envelopes · eBL editor · filings · admin]
    MOB[Mobile signing companion<br/>(later phase; PACI Mobile ID hand-off)]
    API[Public REST API v1 + webhooks<br/>OAuth2 client-credentials / auth-code]
    EDI[EDI/SFTP gateway<br/>EDIFACT CUSCAR/CUSRES, XML]
  end
  subgraph Core["Core platform (modular monolith, Kubernetes, in-Kuwait)"]
    IAM[Identity & Access<br/>OIDC, MFA, SSO, consents, RBAC]
    KYB[KYB & Registry<br/>MOCI licence, UBO, LEI/DUNS]
    SIG[Signing service<br/>passkeys · PACI Mobile ID · API keys · org seal (HSM)]
    DOC[Documents<br/>upload, AV, render, hash, encrypt, search]
    ENV[Envelopes / BDT engine<br/>drafts → seal → price → sign → deliver]
    TIT[Title & Control Registry<br/>holder/possessor, state machines, eBL]
    LED[Evidence ledger<br/>hash-chained events, Merkle batches, TSA]
    FIL[Filings engine<br/>country/authority plug-ins]
    BIL[Billing<br/>units ledger, subscriptions, invoices]
    NOT[Notifications & rules<br/>in-app, email, SMS, WebSocket, webhooks]
    ADM[Back office<br/>verification review, support, flags, tenants]
  end
  subgraph Data
    PG[(PostgreSQL — primary + replicas)]
    OBJ[(Object storage — encrypted per document)]
    SRCH[(OpenSearch)]
    MQ[(Message broker + outbox)]
    HSM[(HSM / KMS — data keys, org seal, anchor keys)]
  end
  subgraph Adapters["Integration adapters (each isolated, retryable, mock-able)"]
    AKG[KGAC customs<br/>pre-arrival / declarations]
    APA[PACI Kuwait Mobile ID]
    AMO[MOCI registry · e-CoO]
    ABK[Banks — SWIFT MT7xx / ISO 20022 / API]
    APY[CBK-registered PSP — KNET, cards]
    ACR[Carriers — DCSA EBL_ISS / SUR]
    APT[Other eBL platforms — DCSA PINT + CTR]
    AAI[AI document extraction/validation]
    AAN[Anchoring — public chain + RFC 3161 TSA]
  end
  WEB & MOB & API & EDI --> IAM
  IAM --> ENV & TIT & FIL & BIL & KYB & ADM
  ENV --> DOC & SIG & TIT & LED & BIL & NOT
  TIT --> LED & SIG
  FIL --> ENV & AKG
  SIG --> APA & HSM
  KYB --> AMO
  BIL --> APY
  TIT --> ACR & APT
  ENV --> ABK
  DOC --> AAI & OBJ & SRCH
  LED --> AAN
  Core --> PG & MQ & HSM
```

**Why a modular monolith.** CargoX's split into many micro-services and five apps came from growth; about 53 people now run it. A single deployable made of strictly separated modules can be split later along the adapter boundaries. The adapters should be separate workers from the start, because each external system has its own availability and security zone.

---

## 4. Domain and data model (adapted from CargoX)

```mermaid
erDiagram
  TENANT ||--o{ COMPANY : hosts
  COMPANY ||--o{ INBOX : owns
  COMPANY ||--o{ USER : employs
  COMPANY ||--o{ VERIFICATION : "KYB checks (MOCI, bank, LEI, DUNS)"
  COMPANY ||--o{ CONSENT : "3rd-party app grants"
  USER ||--o{ SIGNING_CREDENTIAL : "passkey | Mobile ID | API key | HSM seal"
  USER }o--o{ ROLE : "RBAC (maker/checker)"
  INBOX ||--o{ CONTACT : "private connections"
  INBOX ||--o{ ENVELOPE : "outgoing / incoming pair"
  ENVELOPE ||--o{ ATTACHMENT : contains
  ATTACHMENT }o--|| DOCUMENT_INSTANCE : "transferable instance"
  DOCUMENT_INSTANCE ||--|| DOCUMENT : "file + metadata + sha256"
  DOCUMENT }o--|| DOCUMENT_TYPE : "class full|partial|none, hops, retention, release rules"
  DOCUMENT_INSTANCE ||--o| TITLE_RECORD : "holder, possessor, state, version (full class)"
  TITLE_RECORD ||--o| EBL : "DCSA 3.0 transport document, parties, endorsement"
  DOCUMENT_INSTANCE ||--o{ LEDGER_EVENT : "hash-chained, signed"
  LEDGER_EVENT }o--|| ANCHOR_BATCH : "Merkle root, tx hash, TSA token"
  ENVELOPE }o--o| FILING : "specialisation (e.g. KGAC pre-arrival)"
  FILING ||--o{ FILING_EVENT : "authority responses"
  COMPANY ||--|| UNIT_ACCOUNT : "balances"
  UNIT_ACCOUNT ||--o{ UNIT_TXN : "double-entry"
  COMPANY ||--o{ RULE : "event → conditions → actions"
  RULE ||--o{ WEBHOOK_DELIVERY : "signed, retried"
```

What changes relative to CargoX:
- **`DOCUMENT_INSTANCE`** replaces the "document token". It is the transferable instance, identified by a UUID. It may optionally map to a token id on a chain.
- **`TITLE_RECORD`** is the authoritative registry row for full-class documents: `holder_inbox_id`, `possessor_inbox_id`, `state`, `version`, `hop_count`. It is updated only by the registry command handler, inside a serialisable transaction guarded by optimistic version checks.
- **`LEDGER_EVENT`** holds `{event_id, instance_id, seq, type, actor_user, actor_company, payload_canonical_json, payload_sha256, prev_event_hash, signature(s), signer_credential_id, tsa_token?, created_at}`. Rows are append-only, enforced by DB permissions and triggers, and hash-chained per instance.
- **`ANCHOR_BATCH`** holds `{batch_id, merkle_root, event_range, chain, tx_hash, block_time, tsa_token}`. Any event can be proven with a Merkle inclusion proof.
- **Record metadata required by the Executive Regulations (Art. 2(4))** is kept for every record: creator, sender, recipient, reference, time created, sent and received, and the history of resends, amendments and cancellations.
- **Billing** uses a proper double-entry ledger in place of CargoX's balance fields.

---

## 5. Signing and identity

### 5.1 Who signs, and with what

| Signer | Credential | Legal / evidential weight | Use |
|---|---|---|---|
| Kuwaiti natural person (citizen now, residents later) | **PACI Kuwait Mobile ID digital signature** (in-app activation since 9 Jul 2026 for citizens) **[verify SDK access and terms with PACI]** | "Protected electronic signature" under Law 20/2014 (Arts 18–19): full weight of a handwritten signature | Issue, endorse, surrender, filing submission, legal-representative acts |
| Any user, including foreign parties | **WebAuthn passkey** (P-256, device-bound, phishing-resistant), with the signature over canonical JSON bound to the user | Simple electronic signature, plus the rulebook and KYB-linked identity | Everyday transfers, approvals |
| Integrator systems | Per-company API signing key (ES256 JWS). Private keys are held by the integrator, or in our HSM under the "remote signing" model. | Contract plus consent | Machine-to-machine issuance and transfers |
| The platform itself | **Organisation seal in an HSM** | Platform attestation | DCSA JWS (PINT, ISS/SUR responses), anchoring transactions, PDF sealing |

### 5.2 What gets signed

- Canonical JSON (RFC 8785) of the command, for example `{action: TRANSFER_POSSESSION, instance, from_inbox, to_inbox, title_version, document_sha256, nonce, expires_at}`.
- The UI shows a **human-readable rendering of exactly those fields** before signing. This fixes CargoX's blind signing.
- **Two-person rule (maker/checker)**, configurable per document type and company: one user prepares and seals, and a second user with the transfer right signs.
- **Key and credential lifecycle:**
  - enrol, then approval by a company key-management admin (itself a signed ledger event);
  - suspend and revoke;
  - **recovery through a documented dual-control procedure**: two company admins, or a company admin plus platform staff, with the legal representative's Mobile ID. The rulebook states this openly, rather than contradicting it as CargoX's terms do.

---

## 6. Core flows

### 6.1 Transfer of a title document (the BDT core)

```mermaid
sequenceDiagram
  autonumber
  participant M as Maker (sender co.)
  participant C as Checker/signer (sender co.)
  participant P as Platform (Envelopes + Registry + Ledger)
  participant R as Recipient co.
  M->>P: create draft envelope, upload docs (AV scan, sha256, encrypt, store)
  M->>P: set properties (type, doc no., release agent) → seal
  P-->>C: signing request (human-readable summary + price)
  C->>P: sign canonical command (passkey / Mobile ID)
  P->>P: verify signature & rights; registry tx: holder := recipient inbox (version+1)
  P->>P: append LEDGER_EVENT (prev hash), charge units (double-entry)
  P-->>R: incoming envelope (WS push, email, webhook signed HMAC)
  P->>P: every N min: Merkle-batch events → RFC 3161 TSA + optional public-chain anchor
  R->>P: verify page: file hash ✓, event chain ✓, anchor proof ✓
```

### 6.2 Carrier-issued eBL, from issuance to surrender (DCSA 3.0)

```mermaid
sequenceDiagram
  autonumber
  participant CA as Carrier system
  participant P as Platform
  participant SH as Shipper
  participant BK as Bank (optional)
  participant CN as Consignee
  CA->>P: PUT /dcsa/v3/ebl-issuance-requests (IssuanceManifest JWS)
  P->>P: validate schema + JWS, create EBL + TITLE_RECORD (ISSUED, holder=shipper)
  P-->>CA: issuance response (JWS, org seal)
  SH->>P: endorse to order of bank / transfer possession (signed)
  P-->>BK: incoming eBL (bank API / portal)
  BK->>P: endorse / transfer to consignee on payment (signed)
  CN->>P: request surrender for delivery (signed) → possession to carrier
  P->>CA: DCSA surrender request
  CA->>P: surrender response SURR|SREJ (JWS)
  P->>P: SURR → state SURRENDER_FOR_DELIVERY_ACCEPTED, record final (ledger + anchor)
```

When the counterparty is on another platform, the same actions travel as **PINT 3.0 envelopes**: `receiver-validation` → `envelopes` → `additional-documents` → `finish-transfer`. The transfer is recorded in the chosen **CTR**, and the receiving platform returns a signed `EnvelopeTransferFinishedResponse`.

### 6.3 Pre-arrival cargo filing to Kuwait Customs (the government wedge)

```mermaid
sequenceDiagram
  autonumber
  participant IM as Kuwaiti importer
  participant KG as KGAC (customs system)
  participant P as Platform
  participant EX as Foreign exporter / forwarder
  IM->>KG: register expected shipment (or via Platform) → pre-arrival ID [verify: ID scheme to be defined with KGAC]
  KG-->>P: notification (pre-arrival ID, importer, exporter ref)
  P-->>EX: "Filing requested" envelope (invite if not on platform; KYB required)
  EX->>P: compose filing envelope: BL/AWB copy, invoice (PDF + structured), packing list, CoO
  P->>P: validate (schema, HS codes, totals; AI extraction/cross-check), price, sign
  P->>KG: submit structured data + documents (API/EDI) ; ledger event
  KG-->>P: acknowledgement / risk result / RFI
  P-->>EX: status; RFI answered as new signed submission
  IM->>KG: declaration references pre-arrival ID → faster clearance
```

This is modelled on Egypt's ACI, which is CargoX's volume engine. Kuwait currently has no ACI-style requirement, but Customs Instruction 24/2026 already introduced electronic pre-clearance for land imports, and Saudi ZATCA has had a mandatory advance manifest since Oct 2025 (note 13). The filings engine is written as **country/authority plug-ins**, like CargoX's `/[country]/[authority]` framework, so that GCC corridors (UAE MPCI-style, Saudi) can be added later.

---

## 7. Documents, storage and evidence

- **Upload pipeline:** size and type checks → antivirus → reject encrypted archives → SHA-256 → per-document AES-256-GCM data key wrapped by the KMS/HSM → object storage in Kuwait → thumbnails → text extraction for search (OpenSearch) → optional AI classification and extraction.
- **No IPFS.** CargoX runs a *private* IPFS cluster, which adds operational cost and gives no trust benefit over object storage. Integrity comes from the hashes in the ledger.
- **PDF rendering on the server**, deterministically: fixed fonts including Arabic and a pinned renderer version. The rendered file is hashed and sealed (PAdES with the organisation seal), so a visual copy can be verified. Copies get a watermark. Law 20/2014 Art. 13 requires that documents can always be downloaded, printed and exported.
- **Verification portal:**
  - public: upload a file or scan a QR code to see whether it matches a registered document, its current status (valid, surrendered, voided) and the anchor proof;
  - authenticated: the full chain of custody.
- **Retention:** 10 years minimum, configurable per document type. Legal holds. Crypto-shredding (destroying the data key) for erasure where the law allows.

---

## 8. Integrations for Kuwait (adapters)

| Adapter | Purpose | Notes / [verify] |
|---|---|---|
| **KGAC customs** | Pre-arrival filing, manifest/declaration linkage, status and RFIs | KGAC runs a GCS/MicroClear system under a 25-year BOT from 2005 (to about 2030). Over 90% of declarations are electronic, and the GCC customs link went live in Jan 2026. **[verify interface: API, EDI or portal; the data model and ID scheme must be agreed with KGAC]** |
| **PACI Kuwait Mobile ID** | Authentication and protected signatures | Needs PACI permission and the SDK. PACI's published service-provider list already includes MOCI, KCCI, Sahel and banks. **[verify onboarding terms]** |
| **MOCI** | KYB: commercial registration and licence, UBO data (MD 4/2023 as amended); certificate-of-origin portal | Registry data access method **[verify]** |
| **KCCI** | Signature authentication and legalisation of commercial documents | Possible digital legalisation stamp flow **[verify]** |
| **Payments** | Buying units and subscriptions via **KNET**, cards and bank transfer | Use a **CBK-registered payment service provider** or a bank, so the platform itself never holds customer funds (CBK e-payment instructions, Resolution 45/471 of 2023) |
| **Banks** | Document presentation, eUCP, pledges, trade finance | SWIFT MT7xx / ISO 20022 through the bank's gateway, or a bank-facing API modelled on CargoX's BDT "cases" |
| **Carriers** | eBL issuance and surrender | DCSA EBL_ISS / EBL_SUR 3.0, and the DCSA SI/TD APIs later |
| **Other eBL platforms** | Interoperability | DCSA PINT 3.0 + CTR + **Standard Annex v2** (the legal bridge that works in jurisdictions without enabling law) |
| **Ports (KPA) / port community** | Delivery orders, release | Later phase **[verify KPA systems]** |
| **AI** | OCR, extraction, cross-document consistency checks | Host in Kuwait or use an NCSC-approved provider. No customer data used for training without consent. |
| **Anchoring** | Public-chain anchor + RFC 3161 TSA | TSA from a licensed Kuwaiti "authentication services provider" if one exists; no public register of licensed providers was found **[verify]** |

*(Note: the planned research note 14 on the Kuwait integration landscape was not completed, so the [verify] items above are the integration discovery work for Phase 0 of the roadmap.)*

---

## 9. Security, compliance and hosting

- **Hosting.**
  - In Kuwait: a local data centre, or a hyperscaler region in Kuwait. Google announced one in 2023 and Microsoft/Azure with CAIT in 2025. **[verify general availability]** Alternatively, an approved cloud under NCSC External Circular 1/2026.
  - Multi-zone Kubernetes with managed PostgreSQL (synchronous replica plus point-in-time recovery).
  - A DR site in a second location, with DR rehearsals like CargoX's.
- **Frameworks:**
  - **NCSC National Data Classification Framework (Decision 1/2025)**: classify data and get approval before sensitive data is transferred abroad;
  - **National Basic Cybersecurity Controls (Decision 2/2026**, 18-month window);
  - Law 20/2014 privacy provisions (Arts 32–37);
  - CITRA cloud registration if we host government data;
  - **ISO 27001** from the first year;
  - an independent reliability audit for **IG P&I "deemed approved"** status.
- **Controls:**
  - SSO/OIDC; MFA for everyone (passkeys); RBAC with maker/checker;
  - IP allow-lists and approved domains (as CargoX offers);
  - idle timeout; session revocation over WebSocket;
  - an HSM for keys; secrets in Vault;
  - WAF/CDN; rate limits; audit logs shipped to immutable storage;
  - signed and replay-protected webhooks (HMAC-SHA256, event id, timestamp, retries with back-off, delivery log);
  - SAST/DAST, dependency scanning, yearly pen test and a bug bounty;
  - **audited and published** smart contracts, if any are used.
- **Non-functional targets (proposed):**
  - availability 99.9% at launch, 99.95% by the end of the first year; RPO ≤ 5 minutes; RTO ≤ 1 hour;
  - sizing: CargoX peaks at about 1.2 document operations per second across all its customers, so a Kuwait launch sized for **10 operations/s sustained and 100/s burst** has two orders of magnitude of headroom;
  - p95 API latency under 300 ms, excluding external adapters.

---

## 10. Recommended technology stack

| Layer | Choice | Rationale |
|---|---|---|
| Backend | **Python 3.12 + Django 5 + django-ninja** (OpenAPI-first), Celery workers | The same family CargoX uses successfully. Strong admin/back-office tooling. Mature cryptography and EDIFACT libraries. Fast for a small team. |
| Workflows | Transactional outbox + Celery for most work; **Temporal** for long-running customs and bank workflows (timeouts, RFIs, retries) | Filings and surrenders run for days with external callbacks |
| Data | PostgreSQL 16, Redis, OpenSearch, S3-compatible object storage | Proven by CargoX (Postgres, Redis, Elasticsearch) |
| Front-end | **Next.js + React**, TypeScript, one app with modules (envelopes, creator, filings, settings, admin), i18n with RTL, a design system, server-side PDF | Avoids CargoX's five-app sprawl |
| API | One versioned public REST API (`/v1`), OpenAPI spec published, generated SDKs, sandbox, webhooks, idempotency keys on every POST | CargoX's five surfaces are an anti-pattern |
| Crypto | WebAuthn (P-256), JOSE/JWS (ES256), RFC 8785 canonical JSON, RFC 3161 TSA, PAdES, HSM (PKCS#11) | Standards-based signatures, and matches DCSA's JWS |
| Chain (optional) | An anchoring client for Polygon PoS or an Ethereum L2 (one transaction per batch); TradeTrust adapter later if a corridor requires it | Cheap public verifiability without per-document tokens |
| Infra | Kubernetes, Terraform, GitOps (Argo CD), GitLab or GitHub CI, Vault, Prometheus/Grafana/Loki/Tempo, Sentry | Mirrors CargoX's mature operations stack |

---

## 11. What we deliberately do better than CargoX

1. **Sovereign hosting and data classification compliance** from day one. Their hosting is in Frankfurt.
2. **Human-readable, typed signing, with national e-signature (Mobile ID)** where available. Theirs is blind `personal_sign` over opaque hashes.
3. **Transparent key recovery** under dual control, written into the rulebook.
4. **No token economics.** Batch anchoring costs dollars a day instead of about US$10k a day.
5. **One API, one app, signed webhooks, published service levels, a public status page.**
6. **Deterministic, sealed PDFs and a public verification portal.**
7. **Built for government plug-ins**, with the Kuwait customs pre-arrival flow and GCC corridors as first-class modules.
