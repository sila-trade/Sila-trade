# How Sila keeps its data

Written 30 October 2026 for the owner's question: is the back end organised, does each party have its own place. It
says how Sila's data is laid out, why it is laid out that way, what changed tonight, and what is left to decide. The
tables themselves are in `ARCHITECTURE.md` §4; this is the map above them.

## The short answer

Yes, each party has its own place, but the place is a **key on every row**, not a folder on a disk. A database keeps
everything one company owns findable, countable, exportable and deletable by that key, and every read is filtered by
it; that is the standard way for a platform with many companies (the "pool" model in AWS's and Microsoft's guidance for
multi-tenant software). Real folders per company would make the one thing Sila does hardest: **a shipment file is
shared by six or seven companies at once**, each seeing its own part.

So Sila keeps three kinds of place:

```
Sila
├── Companies/<company>            what is the company's own, and no one else's
│   ├── its details and papers       (CR, import or broker licence, signatories, chamber membership)
│   ├── its team                     (people; each person's sign-in under Accounts)
│   ├── its sign-in rules            (org_security: idle time, e-mail domains, office network)
│   ├── its activity log             (audit, by company)
│   ├── what it was told and sent    (notices, messages, e-mails)
│   └── its checks                   (verification, sanctions screening, due diligence)
├── Files/<SF-26-…>                one per shipment, shared by its parties, owned by its importer
│   ├── the checklist, the checks, the declaration
│   ├── Documents/<document>/v1, v2… each version kept, each with its fingerprint
│   ├── requests (the links each party works from), bank document sets
│   └── its record                   (a hash-chained history, anchored)
├── Accounts/<person>              a person's sign-in, sessions, API keys, signatures
└── Reference                      Sila's own: the tariff, the rules from law, exchange rates, sanctions lists
```

and a fourth, underneath, for the bytes of every uploaded file:

```
Files' bytes/<fingerprint>         each file once, encrypted under a key of its own
```

## How each place is kept

| Place | Kept in | Keyed by | Who reads it |
|---|---|---|---|
| A company's own | `orgs`, `people`, `papers`, `verifications`, `org_security`, `audit`, `notices`, `messages`, `mails`, `screened`, `diligence_runs` | the company's id on every row | the company; Sila's staff; others see only its public details (name, country, verified) |
| A file | `shipments`, `docs`, `requests`, `bank_sets`, `reviews`, `ledger_events` | the file's number on every row, and the list of its parties (`parties`, indexed) | each party, only what is released to it (ADR 0014); customs once the file reaches its post |
| A person | `users`, `sessions`, `api_keys`, `signatures` | the person's account | the person; their company sees their name and role |
| Files' bytes | `blobs`, `blob_chunks`, `blob_uploads` | the file's SHA-256 | whoever sees a document that carries it (checked on every download) |
| Reference | `ref_*`, `rules`, `posts`, `sanction_*` | | everyone, as the rules need it |

Every read goes through one place that filters by who is asking (`server/src/core/projection.ts`), and every change
through the rules' commands, which check who may make it (`web/src/lib/sila/policy.ts`). Nothing reads a table around
them. The isolation tests (`server/test/isolation.test.ts` and others) ask every route as every kind of party, and as
no one.

## Why the bytes are kept by fingerprint, once

The same PDF is often sent by two parties (the supplier's invoice, attached again by the forwarder). Keeping it once by
its SHA-256 means the fingerprint Sila signs, anchors and verifies is the file itself, and nothing is stored twice.
Who may read it is never decided by the bytes: only by the documents that carry them, on the files the reader sees.

## What changed tonight (on the work branch, not deployed)

- **Every file encrypted under a key of its own** (AES-256-GCM; `server/src/core/blobs.ts`). The key is kept wrapped
  under Sila's files key, which lives in the environment, never in the database: a copy of the database, or a backup,
  opens no document. Deleting a file deletes its key with it. Files kept before are encrypted in place in the
  background after the first start.
- **A company's own place, in one download.** A company's admin downloads everything it holds as folders in one ZIP:
  `Company.json`, `Team.csv`, `Activity log.csv`, `Papers/`, and `Files/<SF-…>/` with `File.json` and every document
  version it sees, decrypted. Read exactly as the company reads Sila, so nothing another party keeps to itself is in
  it. That is the "folder" the owner asked for, made real, and the data portability the privacy rules ask for.
- **A company's own security**: its sign-in rules (`org_security`) and its activity log, by company.

## What is left, and the owner's decisions

1. **Kuwait hosting.** Today's sandbox runs in Frankfurt (Render and Neon), with test data only. Real customs data stays
   in Kuwait with a CITRA-licensed provider (Resolution 112). The layout above moves as it is; the files key goes into
   that provider's key service (a hardware security module) instead of an environment variable.
2. **Files outside the database.** Uploads are in Postgres today (`blob_chunks`), which keeps one thing to back up and
   one transaction for a file and its document. Past a few hundred GB they belong in object storage, already encrypted
   as above, under `files/<fingerprint>`; the `storage` column on each file says where it is, so the move is one file
   at a time with no change to any reader.
3. **A second wall in the database.** Postgres row-level security keyed by the company would refuse a row even if a
   query in Sila's code forgot its filter. It needs every query to run with the company set on its connection; it is a
   week of careful work and belongs before real customs data.
4. **How long things are kept.** The GCC's unified guide to procedures at the first point of entry has the declarant keep
   the records five years (`docs/build/TRADE-FLOWS.md` §10, point 4); the privacy rules want personal data kept no
   longer than needed. A written retention schedule per place above, then a daily
   sweep that applies it.
