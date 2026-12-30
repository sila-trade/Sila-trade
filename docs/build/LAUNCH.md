# From the sandbox to a shipping product

What Sila needs, beyond its code, before real companies and customs work in it with real shipments.
7 October 2026

**Where it stands.** The product works end to end on the hosted sandbox (Render, free plan; Postgres on Neon in
Frankfurt; sign-in on Keycloak): every party, every step from opening a file to returning the container, with the
checks, the declaration sheet and filing package, customs' and the agencies' review, eBLs, signatures and the evidence
ledger. What is missing is mostly outside the code: a Kuwaiti company, a domain, hosting in Kuwait, the security and
legal work, and the agreements that let Sila talk to government systems.

## 1. Built, waiting for a key or an account

Each of these is in the code and switched by configuration. Nothing to build; something to obtain.

| Plug-in | What it does | Today | What it takes |
|---|---|---|---|
| E-mail | Requests, reminders, the day's e-mail | Through Sila's Gmail account over Gmail's API (Render's free plan blocks SMTP) | A mailbox on Sila's own domain (step 4) and its API key: `MAIL_TRANSPORT`, `MAIL_FROM` |
| Seal on Sila's PDFs | A standard PDF signature on the filing package, the bank set and the monthly brief | Built and tested; PDFs go out unsealed | A document-signing certificate (step 8): `SEAL_KEY`, `SEAL_CERT` |
| Upload antivirus | Scans every upload before it is kept | Built; off on the sandbox | A ClamAV instance beside the app: `CLAMAV=host:port` |
| Chain anchoring | Puts the ledger's roots on a public chain, so evidence is checkable without trusting Sila | Built, tested on a local chain; off | A chain (Base recommended), the contracts deployed, a funded key: `ANCHOR_*`, `CHAIN_*`. Optional for launch |
| eBLs with other platforms | DCSA PINT, Issuance and Surrender | Built, tested against partners Sila registers itself | DCSA registers Sila's platform code |
| Reading uploads (AI) | Fills a document's fields for the sender to confirm | Built; off on the sandbox | Off until it runs in Kuwait or each customer consents (gate G2). The product works without it |
| Always-on server | Mail, reminders, screening and jobs run while nobody is signed in | Sleeps after 15 idle minutes | Any paid always-on plan; moot once hosted in Kuwait (step 5) |

Already live from public sources: sanctions screening, the Central Bank of Kuwait's exchange
rates, UN Comtrade value benchmarks, the regulation watcher. KGAC's own sites answer only from inside Kuwait, so the
watcher reads them once Sila is hosted there.

**Before a deployment takes real files: the bans.** Sila's reviewer loads the researched bans and measures
(`research/kuwait/T1…T3*.json`, checked against PAFN's list at nifs.pafn.gov.kw and the bodies' own circulars) and
approves each as read, corrects it or sets it aside. Until then the status page's "bans and measures" line is red
("none in force"), and every food file warns that Sila's list was never checked. Loading them again every
fortnight, with each record's `checked_on` set to the day it was checked at its source, keeps the list fresh; a list
older than that turns the line red again and food files warn with the day it was last checked (audit 228 KRC-08).

## 2. Not built: needs a counterpart's agreement first

Each of these is an integration with a system Sila doesn't own. Sila works today without them (the broker keys the
declaration, an agency records its decision with its reference); each removes typing once its owner agrees.

| Plug-in | Counterpart | What it replaces |
|---|---|---|
| Declaration into MicroClear, status back | KGAC, and GCS (MicroClear's operator under its BOT contract) | The broker keying the declaration from Sila's sheet, and recording the release |
| Kuwait Mobile ID (sign-in and signatures) | PACI, which approves each service provider's integration (Zain and Ooredoo use it today) | Signing with Keycloak re-authentication or a typed name; gives signatures legal weight under the E-Transactions Law (No. 20 of 2014) |
| Agency decisions | PAFN, PAI (KUCAS), PAAF, MOH | The agency recording its outcome by hand with its reference |
| Delivery orders and gate | KPA and the shipping agents | The agent uploading its delivery order |
| Company registry | MOCI | Checking a commercial licence from its upload (MOCI has no public API) |
| Letters of credit | Banks (SWIFT MT700, or a bank API) | The bank uploading the credit through its link |
| KNET payments | A Kuwaiti acquiring bank | Only needed if Sila charges in Kuwait |

## 3. External steps, in order

1. **The company.** A Kuwaiti company with a commercial licence from MOCI whose activity covers software and IT
   services, membership of the Chamber (KCCI), and a bank account. Every later step asks for the licence: the
   `.com.kw` domain, KNET, CITRA, government agreements.
2. **The name.** Register "Sila / صلة" as a trademark at MOCI's trademark office.
3. **The domain.** Second-level `.kw` names (`sila.kw`) have been open to everyone since 24 October 2025, through a
   CITRA-accredited registrar; `.com.kw` needs a commercial licence whose name matches the domain. Until then the site
   and the one-pagers show Sila's Gmail address, `sila.team.kw@gmail.com`.
4. **E-mail on the domain.** A business mailbox provider for `sila.kw`, with SPF, DKIM and DMARC published in DNS, and
   the app sending through the provider's API. This retires the Gmail account and its unverified-app limit.
5. **Hosting in Kuwait.** A CITRA-licensed cloud provider with data centres in Kuwait (CITRA licenses the providers
   that may host sensitive data in-country). Customs data and companies' trade documents belong there; the sandbox in
   Frankfurt stays on simulated data only. Google and Microsoft have announced Kuwait regions but no opening date, so
   the choice today is a local provider. What Sila needs there: Postgres with backups to a second Kuwaiti site, the
   app and Keycloak containers (the Docker images already build), object storage for uploads, ClamAV.
6. **Security and privacy.** An outside penetration test before real data (gate G1). CITRA's Data Privacy Protection
   Regulation (No. 26 of 2024, in force since 1 January 2025) sets what Sila owes the people whose data it holds:
   terms and a privacy notice in Arabic and English, consent before collecting, a way to ask for correction or
   deletion, deletion when the contract ends, and notice of a breach to CITRA within 24 hours.
7. **Legal text.** Counsel writes the terms of use, the privacy notice, the broker appointment's wording and the
   eBL rulebook (gates G3 and G5). The product carries placeholders until then.
8. **Signatures with legal weight.** A document-signing certificate for Sila's seal (section 1), and
   PACI's approval for Kuwait Mobile ID (section 2).
9. **Customs.** An agreement with KGAC for a pre-arrival pilot at one post, Sila for Customs used by its officers
   (free, nothing to integrate), and access to KGAC's sources from the Kuwaiti host. The MicroClear connection follows
   a successful pilot, with GCS.
10. **Agencies.** The same with PAFN, PAI and PAAF for their heads-up desks.
11. **DCSA.** Register Sila's platform code, so carriers' eBL platforms can exchange with it.
12. **Payments.** A KNET merchant account through a Kuwaiti bank, once Sila charges (brokers and customs stay free).

Steps 1 to 6 open real use with importers and brokers. Steps 7 to 12 add legal weight and the government
connections, one counterpart at a time.

## Sources

- CITRA's cloud computing regulatory framework and data classification: [Al Tamimi](https://www.tamimi.com/law-update/october-2021/articles/cloud-computing-data-classification-in-the-state-of-kuwait/), [Chambers, Kuwait data protection 2025](https://practiceguides.chambers.com/practice-guides/data-protection-privacy-2025/kuwait)
- Data Privacy Protection Regulation No. 26 of 2024: [Al Tamimi](https://www.tamimi.com/news/communications-and-information-technology-regulatory-authority-has-issued-new-data-privacy-regulations/)
- `.kw` second level: [Gandi](https://news.gandi.net/en/2024/10/cctld-koweit-kw-disponible/); `.com.kw` and the commercial licence: [AE Server](https://my.aeserver.com/knowledgebase/140/Kuwait-.com.kw.html)
- Cloud regions announced for Kuwait: [Google (DCD)](https://datacenterdynamics.com/en/news/google-to-bring-cloud-region-to-kuwait), [Microsoft](https://news.microsoft.com/en-xm/2025/03/06/microsoft-strengthens-partnership-with-kuwait-government-announces-intent-to-establish-ai-powered-azure-region-to-accelerate-ai-transformation-and-drive-economic-growth/)
- Kuwait Mobile ID in private services: [Kuwait Times, Zain](https://kuwaittimes.com/zain-implements-kuwait-mobile-id-app-for-digital-identity-verification-in-branches/)
- MicroClear and GCS's BOT contract; the GCC customs link of January 2026: [Kuwait Times](https://kuwaittimes.com/customs-department-implement-x-ray-screening-technologies-gcs-smiths-detection), [Lexis](https://www.lexis.ae/2026/01/08/kwt-government-launches-gcc-customs-link-system/)
- KNET merchant accounts: [PayTabs](https://support.paytabs.com/en/support/solutions/articles/60000692059-knet-activation-and-workflow)

How it runs today: `READINESS.md`. The build's resume point: `STATUS.md`.
