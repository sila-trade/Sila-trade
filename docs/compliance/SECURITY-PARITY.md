# Security against CargoX, control by control

Written 30 October 2026 for the owner's brief: security on par with CargoX, two-step sign-in aside, "bulletproof".
CargoX's side is from our study of its app, help centre and price list (`research/01` §2, §4; `research/02` §6–7);
Sila's is the code. **Tonight** marks what was built on the work branch overnight: tested, not deployed until the
owner says. Everything else was already live. The full list of Sila's controls is `SECURITY.md`.

## Accounts and sign-in

| CargoX | Sila | |
|---|---|---|
| E-mailed code at every new browser, SMS fallback | A second factor (authenticator or passkey) offered to everyone, required of no one (the owner's decision) | Set aside by the owner |
| Workspace SSO (Google, Microsoft), enforceable per company | None | Keycloak can broker both; the owner's decision, with its value for Kuwaiti companies (most use their own mail) |
| Password policy: 12+ with upper, lower, digit, special (paid plan) | 12+, not the e-mail or username, not a common password (a blacklist), not one character repeated | Sila follows NIST SP 800-63B, which advises against forced character classes: length and a blacklist stop more. The classes are one line in the realm if the owner wants them. A rule against reusing the last five passwords was tried tonight and taken out: Keycloak then refused people signing in again to sign a statement; it needs a closer look before it returns |
| Lockout after failures | 10 failures and the account waits, up to 15 minutes (Keycloak) | Same |
| Idle timeout 5–120 min, set company-wide | Customs and Sila's staff 30 min; everyone 12 h; **tonight:** a company's admins set 15 min to 8 h for their people, applied to sign-ins already open | On par |
| Log out all users (paid plan) | One's own sessions; **tonight:** a company's admin signs everyone at the company out (and out of Keycloak where they work only there) | On par |
| Deactivate or activate a user | Remove a person (their name stays on what they did); removing ends their sign-ins, links and API keys | Sila has no "pause and resume" yet: removing and inviting again does it. The owner's call if a pause is wanted |
| IP allow-list, admins exempt (paid plan) | **Tonight:** a company's admins list the addresses or ranges its people work from; admins work from anywhere; API keys keep to it too | On par |
| Approved e-mail domains (paid plan) | **Tonight:** a company's admins list its domains; invitations and sign-in addresses elsewhere are refused, and a list the team isn't on already is refused | On par |
| Login-attempt logs | Keycloak's sign-in events, 90 days, for Sila's staff; **tonight:** each sign-in on the company's activity log (address, browser, second factor) | On par |
| 13 roles in 7 groups; maker and checker | Member, admin, and at a brokerage the licensed broker who approves what others prepare (maker and checker for declarations); every act checked by the rules' policy | Finer roles (who may send, who may only read) are the owner's call |

## Documents and records

| CargoX | Sila | |
|---|---|---|
| Documents encrypted, on a private IPFS cluster with Vault holding keys | Provider encryption of the disk only; **tonight:** every file encrypted (AES-256-GCM) under a key of its own, wrapped under a files key held outside the database; files kept before encrypted in place; the key rotates by rewrapping | On par; in Kuwait hosting the files key moves into the provider's key service |
| Antivirus on uploads; encrypted ZIPs blocked | Only PDFs and images, type read from the bytes; active content refused (scripts, launch actions, embedded files, forms that submit); ClamAV on every upload where it runs, failing closed | **Gap on hosted:** the sandbox runs without ClamAV (its plan can't hold it). A ClamAV service on Render is about USD 25 a month: the owner's decision before real documents |
| 5 MB a document, 100 MB an envelope | 25 MB a file, a daily byte budget per uploader, uploads stop before the database fills | On par |
| Audit log of company, user and security events; CSV and PDF export; 14 days on the free plan | Every act on the audit log, append-only; Sila's staff saw all of it, but no screen showed a company its own; **tonight:** each company's admins read theirs (search, older pages) and download it as CSV, every day of it | On par (CSV; a PDF export would be a small addition) |
| A token per document on a public chain | A token per document per recipient, signed by the person's key, recorded now, published once a chain is connected (ADR 0022) | On par once a chain is connected (the owner's decision: cost, audit) |
| — | **Tonight:** when Sila's own staff open a company's document, that company's activity log says who and when | Ahead: CargoX doesn't show customers its staff's access |
| Download of customs documents and the audit log | **Tonight:** a company's admin downloads everything it holds as folders in one ZIP | On par |

## The organisation

| CargoX | Sila | |
|---|---|---|
| ISO/IEC 27001:2022 certificate | The management system written (`isms/`), not yet certified | Paid audit: the owner's decision of when |
| Annual third-party security assessment | Automated scans in every build (ZAP, dependencies, secrets), our own reviews; no outside test yet | Paid: a penetration test before real data (gate G1) |
| Bug bounty, up to EUR 1,500 | `security.txt`; the disclosure policy drafted | Publishing it: the owner's decision, with or without rewards |
| Cloud abroad | Frankfurt sandbox, test data only | Kuwait hosting with a CITRA-licensed provider before real customs data: the owner's decision of provider |

## Still open after tonight

- **ClamAV on hosted** (above).
- **A second wall in the database** (row-level security by company): `docs/architecture/STORAGE.md`.
- **The outside penetration test** and **Kuwait hosting**: the two that matter most before real customs data.

## Also closed tonight

- **Request links' tokens sealed where they are stored** (`SECURITY_BACKLOG.md` O2): on each request and on the e-mail
  carrying it. The importer still copies a party's link from its screen and the party still opens the file with it;
  the rules and the ledger see the row as it is; a copy of the database opens no file through its links. Tokens
  stored before are sealed in place after the first start.

## Tested

- `server/test/files-encrypted.test.ts`: nothing of a file is kept as it is; read and streamed back whole; the same
  bytes from two uploaders kept once; a chunk changed or swapped is refused; older files encrypted in place; a new
  files key takes over; a key Sila doesn't hold opens nothing.
- `server/test/company-security.test.ts`: only the company's admin reads or changes its rules; nothing others read
  carries them; addresses and domains as admins write them; the idle time on open and later sign-ins; invitations and
  sign-in addresses outside the domains refused; people outside the office network refused, the admin not, another
  company not touched; everyone signed out but the admin; the activity log searchable and its CSV safe to open in a
  spreadsheet; Sila's staff opening a document on the company's log; the whole export, its folders and a document
  byte for byte.
- `server/test/links-sealed.test.ts`: tokens stored before sealed in place, the ledger matching every row after; the
  importer still sees each link and the party opens the file with it; the sealed form opens nothing; a row a command
  writes is stored sealed.
