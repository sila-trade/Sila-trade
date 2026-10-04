# Build status

The single resume point for the build (research/23). Updated 4 Oct 2026.

## Where it stands

The live product runs end to end from an empty database, the way production starts: the base scenario (Sila, customs,
the agencies, the posts, the document rules) and one Sila staff account. `web/tests/e2e-live/empty.cjs` walks a whole
import through the screens: a brokerage and an importer register, confirm their e-mail, upload their papers and are
verified by Sila; the importer appoints the broker and opens a file with a supplier abroad; the supplier sends its
invoice, packing list, certificate of origin, inspection report and bill of lading from its link; the agent the bill
names sends its arrival notice and, once the broker marks its charges paid, the delivery order; every document is in
and checked; the licensed broker prepares and approves the declaration sheet; customs at the post sees the file. Every
consequential act is signed, every document carries its uploaded file, and nothing is made up.

| Area | Where | Verified by |
|---|---|---|
| Rules core shared by browser and server | `web/src/lib/sila` (ADR 0001, 0003) | server `commands.test.ts`; the demo suite |
| Accounts, sessions, second factor, invitations, links | `server/src/auth`, `routes/auth.ts` (ADR 0004) | `api.test.ts`; `live.cjs` |
| State projection, commands, live updates, uploads | `server/src/core`, `routes/api.ts` | `api.test.ts`; `live.cjs` |
| Real document intake (no fabrication) | ADR 0007 | `live.cjs`; `empty.cjs` |
| Signatures: passkeys, codes, passwords, typed names | `server/src/auth/signing.ts` (ADR 0011) | `sign.test.ts`; `ebl.cjs` |
| Evidence ledger, Merkle batches, anchoring, open verifier | `server/src/ledger`, `contracts/` (ADR 0009) | `ledger.test.ts`, `anchor.test.ts`, Foundry tests; `live.cjs` |
| eBLs between platforms: DCSA PINT 3.0, Issuance and Surrender | `server/src/dcsa` (ADR 0010) | `dcsa.test.ts`; `ebl.cjs` |
| Reader: uploads read into fields, measured first | `server/src/reader` (ADR 0012) | `reader.test.ts`; `reader.cjs` |
| Sanctions screening (UN, EU, US SDN), GLEIF registry check, Comtrade benchmarks | `server/src/screening`, `registries`, `reference` (ADR 0013) | `screening.test.ts`, `reference.test.ts`; `screening.cjs` |
| Job monitoring | `server/src/ops`, `/api/health/jobs`, `/api/ops` | `screening.test.ts` |
| A whole import from an empty database | — | `empty.cjs` |

CI (`.github/workflows/ci.yml`) runs the server tests against PostgreSQL, the contracts' tests, the demo's browser
suite, the Docker image build, and every live run above against a real server, a local chain and stand-ins for the
other platform, the model and the sanctions lists.

## Waiting on decisions or accounts outside the code

| What | Why it waits | Who |
|---|---|---|
| Creating the Render service from `render.yaml` | Needs the Render account; the blueprint is ready (one value: `DATABASE_URL`) | Owner |
| Sending e-mail | `MAIL_TRANSPORT=log` until an SMTP account exists (`MAIL_TRANSPORT=smtp`, `SMTP_URL`); until then nobody outside can confirm a registration | Owner |
| Always-on worker | Render's free plan sleeps after 15 minutes idle; mail, screening, batching and anchoring pause while it sleeps (Starter plan or a separate worker) | Owner |
| Hosting real data in Kuwait | ADR 0006: Neon and Render (Frankfurt) are staging; production data belongs on a Kuwaiti host | Owner |
| Anchoring on a public chain | Chain, contract deployment and funded key (`ANCHOR_*`); off until set | Owner |
| DCSA platform code | DCSA registers Sila's platform code; until then PINT runs against partners Sila registers itself | Owner, DCSA |
| The reader in production | An in-country model gateway (`ANTHROPIC_BASE_URL`), or `READER_ALLOW_ABROAD` on staging | Owner |
| TradeTrust title mirror (#86) | Who holds custody of title on the mirror | Owner |
| Sila's PAdES seal on the PDFs it makes (#87) | Choice of signing infrastructure (HSM or a qualified provider) | Owner |

## Next

1. Deploy once the Render service exists: `npm run db:seed -- base`, then `npm run admin:create` for Sila's staff.
2. Vessel screening against the SDN list's vessels (the B/L names the vessel), as a signal on the file, if wanted.
3. #26 plain-language sweep; #23 the platform as a guide through the process.
