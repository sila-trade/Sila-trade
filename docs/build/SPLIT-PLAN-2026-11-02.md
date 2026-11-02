# Two platforms: the test platform moved, a clean production on `main`

The owner, 2 November: move the current platform to a different Render, and stand up a clean one on `main`, identical
to it, ready to ship: no data, only Sila's own people as admins.

Nothing here runs without the owner's word, step by step: it moves hosted services, databases and a domain.

## Where it stands (2 November, about 04:00 UTC)

The owner's word, 2 November: do it now, in the Render account and Neon project already in use (the keys given were
those), the current plan for production. So, unlike the plan below, nothing moved between accounts: the test platform
stays on the services it has always run on, renamed, and production was built new beside it.

| | **Test** | **Production** |
|---|---|---|
| Code | `sila-redesign` | `main` (fast-forwarded to 90c77dda, the release then on Test) |
| App | `sila-test` (`srv-db1q8vgu01pc73fk4kc0`), https://sila-iyj8.onrender.com | `sila-production` (`srv-dbk0g67b9u1s73f8u640`), https://sila-production.onrender.com; `PUBLIC_URL` is `https://sila-trading.com` |
| Sign-in | `sila-test-signin` (`srv-db1qabh42hec73drlht0`), its realm as it was | `sila-production-signin` (`srv-dbk0g8mtlv9c73efpff0`), the realm imported fresh: accepts `https://sila-trading.com` only |
| Plan | as before (app 0.5 CPU / 512 MB, sign-in free) | the same: app 0.5 CPU / 512 MB, sign-in free |
| Database | `sila` (app; Keycloak in schema `keycloak`) | `sila_production` (app) and `keycloak_production` (Keycloak), same Neon project |
| Data | every test company and file | the base scenario (Kuwait's tariff, the document rules, customs and its posts), loaded by a Render job; no company, no file |
| Secrets | unchanged | all new (`APP_SECRET`, `CHAIN_KEY_SEED`, both Keycloak client secrets, Keycloak's bootstrap admin), kept in the scratchpad |
| `SANDBOX` | on | off; no test routes |

Done since (04:35 UTC): CI's release run passed on 90c77dda; it is on Test (app and sign-in) and, `main`
fast-forwarded to it, on Production (app and sign-in). Both checked: health, headers, the realm, the sign-in page in
Arabic ("البريد الإلكتروني أو كلمة المرور غير صحيحة."), and on Test two test accounts signed in. The two platforms run
the same code; Test differs only in its address, its data and `SANDBOX`.

Left for the owner (this session's permissions refuse domain changes and making an account with Sila's admin rights):
1. **The domain.** Render, `sila-test` › Settings › Custom Domains: delete `sila-trading.com` (and `www`);
   `sila-production` › Settings › Custom Domains: add `sila-trading.com`, Verify. Wix already points at Render; if
   Render asks for `www`, its CNAME becomes `sila-production.onrender.com`.
2. **The admin**, the same as Test's Sila staff account (Sila admin, username `admin`, the owner's e-mail): Render,
   `sila-production` › Shell, one line, with a password of 12 characters or more that isn't the e-mail's name:
   `ADMIN_PASSWORD='…' node dist/scripts/create-admin.js <the owner's e-mail> "Sila admin" admin`. Then sign in at
   `sila-trading.com` and set up two-step sign-in.
3. **The mailbox:** from Sila's admin home, once the domain and the admin are in (the Google client knows
   `sila-trading.com`).
4. **Optional:** the production sign-in on a paid instance, so it never sleeps.

Done on the owner's word (2 November, about 09:30 UTC): `sila-trading.com` and `www` moved from `sila-test` to
`sila-production` and verified there; the owner's admin account (`admin`, the same e-mail) made on Production by a
one-off job running the app's admin script, its password then set to the owner's own from Test, so the sign-in is the
same; Sila's sending mailbox (`sila.team.kw@gmail.com`) carried from Test's database to Production's, re-encrypted with
Production's secret. Test stays at https://sila-iyj8.onrender.com. A Render job runs its command without a shell: one
plain `node` command (no `NAME=value` prefix, no `&&`).

From here on all work and testing is on Test; Production is not touched until the owner says.

## What we end with

| | **Test** (the platform today, moved) | **Production** (new, clean) |
|---|---|---|
| Code | `sila-redesign` | `main`, which only ever takes a commit that passed CI's release run and the owner's check on Test |
| Render | the new Render workspace: `sila-test` (app), `sila-test-signin` (Keycloak) | `sila` (app), `sila-signin` (Keycloak), on paid plans that don't sleep |
| Database | today's Neon project, unchanged (`sila` and Keycloak's `neondb`): every test company, file, upload and sign-in stays | a new Neon project on a paid plan with point-in-time restore: `sila` and `keycloak`, empty |
| Address | `test.sila-trading.com`, sign-in `auth-test.sila-trading.com` | `sila-trading.com`, sign-in `auth.sila-trading.com` |
| `SANDBOX` | on (the Sila Test Bank, admins open any seat, read the mail) | off |
| Test routes | off | off |
| Data | as it is | Kuwait's tariff, the document rules, customs and its posts (the `base` scenario); no company, no file |
| People | as they are | the owner and the team as Sila admins (`admin:create`), each with two-step sign-in; then customs' heads, added by them |
| Secrets | carried over unchanged (below: uploads and signatures depend on them) | all new |
| Mail | as today (Gmail, `MAIL_FROM`) | a sender on the domain (`no-reply@sila-trading.com` through Brevo, SPF, DKIM and DMARC set at Cloudflare) |

## Decisions for the owner

1. **Which Render is which.** Proposed: one new Render workspace for the company (`sila-trade`, connected to the GitHub
   organisation the repository moved to) holding both platforms, Test and Production apart by name and environment
   group; the old personal workspace is emptied once Test runs from the new one. (If Production should sit in a
   workspace of its own, nothing below changes but where it is created.)
2. **Who the admins are:** each person's name and work e-mail.
3. **Plans:** Production can't sleep. Render: the app and Keycloak each on a plan with 2 GB (Keycloak needs about 1 GB
   to start; Render's Standard); Neon: a paid plan with scale-to-zero off and point-in-time restore. The prices on each
   provider's page that day; Test can stay on the plans it uses today.
4. **The domain:** Production takes `sila-trading.com`; Test moves to `test.sila-trading.com`. Old e-mailed test links
   (`sila-trading.com/request/?t=…`) then reach Production and say "not found": acceptable for test data, or Test keeps
   the old address a week while Production waits.
5. **Where it runs:** Render and Neon have no region in Kuwait; both stay in Frankfurt for now. Kuwait hosting
   (`infra/stack`, government-grade from day one) is its own step, before a government contract, not part of this.
6. **The reader** (AI reading uploads into fields): Production needs `ANTHROPIC_API_KEY`, and `READER_ALLOW_ABROAD`
   to read through Anthropic's servers outside Kuwait, or it starts with the reader off.

## Phase 0: ready, nothing changes yet (the owner, about 30 minutes)

1. Create the Render workspace, add billing, install Render's GitHub app on the `sila-trade` organisation with access
   to `Sila-trade`.
2. Make an API key in it and put it in the environment's settings as `RENDER_API_KEY_NEW` (never in the repo).
3. Create the Neon project for Production (Frankfurt, `aws-eu-central-1`) and an API key for it, as `NEON_API_KEY`.
4. A Cloudflare API token limited to the `sila-trading.com` zone's DNS, as `CLOUDFLARE_API_TOKEN`.
5. In Google Cloud (the Gmail sender Test uses): nothing yet; in Brevo, the sending domain for Production.

With those keys Claude does the rest through the providers' APIs; without them, each step below names the screen.

## Phase 1: move Test (about 1 hour; Test is down about 15 minutes)

The databases don't move: only the services do, pointed at the same Neon databases, so nothing has to be copied.

1. **Read today's settings** (Render API): every environment variable of `sila` and `sila-signin`, kept in the
   scratchpad's `hosted.env`, never committed.
2. **Create the two services** in the new workspace from `render.yaml` (Blueprint), named `sila-test` and
   `sila-test-signin`, branch `sila-redesign`, with **the same values**, above all:
   - `APP_SECRET`: every upload is encrypted with a key made from it, and sessions and links are signed with it; a new
     one makes every file unreadable;
   - `CHAIN_KEY_SEED`: every company's and person's signing key comes from it;
   - `KEYCLOAK_CLIENT_SECRET` and `KEYCLOAK_ADMIN_CLIENT_SECRET`, the same on the app and on Keycloak;
   - `DATABASE_URL` and Keycloak's `KC_DB_*`: today's Neon databases;
   - `SILA_KC_IMPORT_REALM=false`: the realm is already in its database.
3. **Stop the old app** (suspend `sila` in the old workspace) so only one writes; deploy the two new services on the
   release commit; wait for both to be healthy (`/api/health`, Keycloak's `/realms/sila`).
4. **Addresses:** add `test.sila-trading.com` and `auth-test.sila-trading.com` as custom domains on the new services;
   CNAMEs at Cloudflare; then `PUBLIC_URL` and `KEYCLOAK_URL` (and Keycloak's `SILA_PUBLIC_URL`, `SILA_INTERNAL_URL`)
   to the new addresses.
5. **Keycloak's own record of the address:** the realm was imported with the old address, so in its admin console
   (`sila-bootstrap`, the password in its Render settings): client `sila-app`, Valid redirect URIs, Web origins and
   Post-logout redirect to the new address; the backchannel logout URL to the new app. At the same sitting, D52's two
   settings (Security defenses › Content-Security-Policy; User profile) from `infra/keycloak/realm-sila.json`.
6. **Gmail:** add the new address's callback to the Google OAuth client, then reconnect the mailbox from Sila's admin
   home.
7. **Check Test** as its people do: a test account signs in (Arabic and English), its files and uploads open (proves
   `APP_SECRET`), a signature verifies (proves the chain keys), an e-mail goes out and its link lands on the new
   address, customs' desk and the admin's pages load.
8. **Afterwards:** the old services suspended a week, then deleted; `CLAUDE.md`'s hosted section names the new ones.

Back out: resume the old `sila` (same databases, nothing lost) and point the DNS back.

## Phase 2: Production, clean, on `main` (about 2 hours, nobody waiting on it)

1. **`main` becomes the release commit.** `main` holds only the repository's first commit today (30 September), so it
   is moved to the commit this release shipped (the one push that rewrites it, on the owner's word); from then on it
   only fast-forwards. GitHub: protect `main` (no force push, CI's checks required); CI already runs its quick checks on pushes to `main`.
2. **Databases:** in the Production Neon project, databases `sila` and `keycloak`; point-in-time restore on.
3. **Keycloak `sila-signin`** from `infra/keycloak`, branch `main`, Standard plan: new client secrets,
   `KC_BOOTSTRAP_ADMIN_*` new (kept by the owner), `SILA_PUBLIC_URL=https://sila-trading.com`,
   `SILA_KC_IMPORT_REALM=true` for its first start (the realm imported fresh: D52's settings come with it), then
   `false`. Custom domain `auth.sila-trading.com`.
4. **The app `sila`** from the `Dockerfile`, branch `main`, Standard plan, health check `/api/health`. Its settings as
   `render.yaml` with these differences: `SANDBOX` unset; `TEST_ROUTES` unset; new `APP_SECRET`, `CHAIN_KEY_SEED` and
   `FILES_KEY`; `PUBLIC_URL=https://sila-trading.com`, `KEYCLOAK_URL=https://auth.sila-trading.com`;
   `MAIL_TRANSPORT=brevo` with `MAIL_FROM` on the domain; `STORAGE_LIMIT_MB` to the Neon plan's storage;
   `IDLE_AFTER_MINUTES` unset (the database doesn't sleep); the outside feeds as Test (screening, diligence, benchmarks,
   exchange rates); `CLAMAV` off until the Kuwait stack (uploads with active content are refused either way); the chain
   (`ANCHOR_*`) unset until its contracts and relayer are funded.
5. **First start** migrates the empty database by itself. Then, once, from Render's shell on the app (it reaches the
   database): `npm run db:seed -- base` (Kuwait's tariff, the document rules, customs and its posts; it refuses a
   database that has companies) and, for each admin, `ADMIN_PASSWORD=… npm run admin:create -- <e-mail> "<name>"`.
   Each admin then signs in, sets two-step sign-in, and changes the password.
6. **The domain:** `sila-trading.com` moves from Test to Production (Cloudflare: the CNAME to the new app; Render
   issues the certificate). Test already lives at `test.sila-trading.com` (Phase 1).
7. **Check Production, with no test data put in it:** `/api/health`; the security headers (as checked on 2 November);
   the sign-in page in Arabic and English with its headers; each admin signs in; the admin's pages, the health page
   (tariff, rules, rates, screening fed); the public site and the public check of a document (none yet: "not found");
   an e-mail from the admin's own account (password reset) arrives from the domain and isn't spam.
8. **Customs:** the admins add the head of each post (Sila's admin › Organisations › Customs › Add a person); heads
   then invite their officers by link, as built.

Back out: Production has no users yet; nothing to undo but the DNS.

## Phase 3: releasing after the split

1. Changes collect on a work branch, as now; a release goes to `sila-redesign`, CI's release run, then
   `scripts/deploy.mjs` to **Test** (`RENDER_SERVICES=sila=…,signin=…` of the test services).
2. The owner checks it on Test.
3. On the owner's word, `main` fast-forwards to that commit and `scripts/deploy.mjs` deploys **Production**
   (`RENDER_SERVICES` of the production services, the new workspace's key). The script already refuses a commit CI's
   release run didn't pass; it is taught the second set of services (`RENDER_SERVICES_PRODUCTION`) and refuses
   Production for a commit that isn't on `main`.
4. `CLAUDE.md`'s hosted section is rewritten for the two platforms: which is which, their keys' names, and that
   Production is never deployed without the owner's word.

## What can go wrong, and the check that catches it

| Risk | Check |
|---|---|
| Test's uploads unreadable after the move (a new `APP_SECRET`) | Phase 1, step 7: an upload opens |
| Signatures that no longer verify (a new `CHAIN_KEY_SEED`) | Phase 1, step 7: a signed document verifies |
| Sign-in loops or "invalid redirect" after the address changes | Phase 1, step 5, before the old app stops |
| E-mails from Production in spam | SPF, DKIM, DMARC at Cloudflare before the first e-mail; Phase 2, step 7 |
| A cold start on the first visit of the day | paid plans on Production (decision 3) |
| Test data reaching Production | Production's database is new and empty; `SANDBOX` and test routes off; seed refuses a database with companies |
| A release reaching Production unchecked | Phase 3: only `main`, only after CI's release run and the owner's check on Test |
