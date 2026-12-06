# SEC: what this agent could not settle, and what would settle it

Agent SEC, 6 December 2026. Each item names the matrix rows it leaves Unknown or partly evidenced.

1. U1. Render's live settings for Test and Production (`TRUST_PROXY`, `APP_DB_ROLE`, `FILES_KEY`, `CLAMAV`,
   `MAIL_TRANSPORT`, `MAIL_FROM`, `MONITOR_TOKEN`, `STORAGE_LIMIT_MB`, `SANDBOX`, `NODE_ENV`, the plan of each service).
   This agent was told never to touch Render; every Render item was proved on the local stack with the same settings
   as `render.yaml`. Settles it: the lead's wave 1 read of Render's API (read only). Rows: SEC-A004 to SEC-A008, OP15,
   OP33, M10-asvs V1.9.x, V14.1.3.
2. U2. TLS on the hosted platforms (versions, ciphers, certificate, HSTS as served, OCSP). Not tested: no request to
   Test or Production was allowed. Settles it: an SSL Labs style scan by the lead or the owner. Rows: M10-asvs V9.1.1 to
   V9.1.3, V9.2.1, V9.2.4, V13.2.6.
3. U3. Neon: the plan, its point-in-time restore window, its own backups' encryption and region. Settles it: the
   owner's Neon console. Rows: OP15, OP16, M10-asvs V8.1.6.
4. U4. Costs per month today and at launch. `render.yaml` says plan free for both services; Neon's, Wix's, the mail
   provider's and GitHub Actions' bills are not in the repository. Settles it: the owner's invoices, and the Kuwait host
   chosen (SEC-A011). Rows: OP33, OP34.
5. U5. Whether a consistent rewrite of the evidence ledger (events, heads and batch roots recomputed) by the app's own
   database login is detectable while anchoring is off. Careless rewrites were detected (`tamper.out`, `tamper2.out`);
   a consistent one was not attempted (it needs the ledger's hashing reimplemented). Settles it: a script that rewrites
   one file's chain with recomputed hashes and runs `/api/ledger/check`, then the same with anchoring on a local chain.
   To TO-VERIFY. Rows: KW05, TH29.
6. U6. How CITRA's Cloud Computing Regulatory Framework classifies customs and trade documents (which data class must
   stay in Kuwait), and the transfer conditions of the Data Privacy Protection Regulation 26/2024 for Sila's
   sub-processors. Graded Body here; needs the texts. For RESEARCH-BRIEF. Rows: KW01, KW02, SEC-A011.
7. U7. An eBL's title moved through a holder's request link (the e-mailed code) and by a stolen link: not exercised
   (no eBL in that state on the demo). M8 and M9 own the walks. Row: TH12.
8. U8. Keycloak's stored password hash (algorithm, iterations) and the size and source of `sila.txt`, the breached
   password list. Read only as configuration. Settles it: `select type, credential_data from credential` in Keycloak's
   schema, and the file in `infra/keycloak`. Rows: M10-asvs V2.1.7, V2.4.1 to V2.4.3.
9. U9. Whether the hosted Keycloak realms carry the repository's settings (a realm is imported only on first start,
   CLAUDE.md): brute-force protection, password policy, `sslRequired`. Locally `sslRequired` reads `none` (the local
   import's value); the file defaults to `external`. Settles it: the realm's settings read in each hosted admin console.
10. U10. Whether the nightly load workflow runs and passes on `main` (it runs from the default branch's copy). GitHub's
    run history was not opened. Row: OP30.
11. U11. Coverage note on M10-asvs: of 183 "Works and right" rows, 54 rest on a run of this audit and 129 on reading
    the code or its configuration only; those 129 carry "[read, not run]" in their evidence. A later pass by browser
    (password show toggle, strength meter, the account page's flows) and by a db test lane would turn them into runs.
12. U12. The signing code e-mailed to a bank: whether it is stored hashed (M10-asvs V2.7.5); read not settled.
13. U13. Subdomain takeover exposure of `sila-trading.com` (only the records seen by public DNS: apex, `www`, TXT).
    Row: M10-asvs V10.3.3.

What the route matrix does not reach: the PINT routes with interop on (six routes, 404 everywhere because
`EBL_INTEROP` is hard-coded false), the anchoring route with a chain connected, the reader with a model, the regulation
watcher, screening and diligence with their switches on (each answered 409 "off" to staff); the Gmail flow with real
Google credentials. Each was called and refused as switched off, not exercised switched on.
