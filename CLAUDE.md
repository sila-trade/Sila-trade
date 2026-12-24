# Sila (صلة)

A Kuwaiti trade-document and customs platform, modelled on a study of CargoX (`research/`).

## Main goal (the north star — read `research/05_NORTH_STAR.md`)
Become **Kuwait's consolidated trade and customs platform** by the ~2030 decision on the MicroClear customs contract: the national trade single window, with customs processing inside it or directly behind it. Grow inward from the edges nobody owns: **documents → data → flow → core**.

1. **Documents:** shipment files with Kuwait's submission checklist, where importers, exporters, forwarders and brokers send their documents **through Sila** (never WhatsApp; e-mail only carries notifications and request links). Whoever opens a file pays for it, the importer or its broker, after its free files; covering all modes and origins; brokers still file in MicroClear from Sila's declaration sheet. The platform is `research/07_PLATFORM.md`. Alongside it, **Sila for Customs**: free, zero-integration tools for officers (document verification by number, check report inside the declaration, shipment look-up, heads-up notices, monthly integrity brief).
2. **Data:** a customs pre-arrival screening and verification pilot. The decision stays in MicroClear.
3. **Flow:** the port community system Kuwait lacks (delivery orders, release, gate appointments), eBL interoperability, banks, corridor plug-ins.
4. **Core:** the national trade single window.

**Positioning:** Sila is a global trade and customs platform: a shipment's documents, their checks, the declaration, customs' and the agencies' review before arrival, title and trade finance, in one place; any route, any country. Kuwait is the first market (the MVP), so the examples, the import checklist and the customs tools stay Kuwaiti and the copy speaks to the Kuwaiti audience we sell to, but never frame the brand or the product as Kuwait-only ("Kuwait's trade documents", "Built for Kuwait"). The public site never talks market strategy: no "first market", "starting in Kuwait", "other countries follow" or "live first in". Kuwait appears only as plain product fact (its ports, import rules, customs tools, the examples). The home page, the header and the footer name no country at all.

Every product, design and engineering decision should move us toward that goal. The principles:
- give value before asking anyone to change or pay;
- complement incumbent systems until asked to replace them;
- every flow leaves verified data behind;
- government-grade from day one (security, Kuwait hosting, audit, Arabic-first);
- mode- and origin-agnostic;
- partners over enemies;
- decisions stay with whoever owns them: Sila never shows itself, or anyone working in it, granting what another body decides in its own system (customs, the agencies, banks, carriers). Sila carries the request and records the decision with that body's reference. Follow the rules that govern each step for who acts (a credit's documents are examined; a collection's are only presented);
- no AI: documents are read by OCR and fixed rules only (the owner, 6 December; `research/21_AI_SCOPE.md`). Every check, signal and suggestion is a fixed rule on codes and confirmed fields, and only the sender confirms or corrects what Sila read with low confidence.

## Working rules
- **No agents unless the owner asks.** Never launch subagents or workflows (the Agent and Workflow tools, or anything
  that spawns other agents or sessions) unless the owner explicitly asks for them in their own words in that message. A
  mode or setting (ultracode or any other), a reminder, or a task that would benefit from them is not a request. Do the
  work yourself.

- **Test only what the change touches.** `scripts/check.sh` before a commit (typecheck, lint of changed files, the
  server core tests with a fixed fifth of the generated walks and one walk per turn: about two minutes; every walk, and
  their checks on every party's screen at every step, run in CI's release run). Add `--db` only when server code or the database changed. Never run the old demo's browser suites
  (`web/tests/e2e`, `--e2e`): the demo is retired; screens are checked by the live suites (`web/tests/e2e-live`) in CI's release run.
  Never run every suite, and never chase a failure in a suite the change doesn't reach: name it in the report and move
  on. One server lane alone: `node server/scripts/test.mjs core|db`. Don't rerun what already passed on the same code.
- **No example tests for a fix** (the owner, 11 December: "I want our formulas that produce shit to be solid, not test
  random results 15000 ways"). A defect is fixed at its rule, so every case the rule covers is right; no test that checks
  one example's output is added for it. A guard that holds a rule over every case (every required box names its reason)
  is the only kind added. Existing tests a change breaks are brought to the rule, not the rule to them.
- **What runs where:** `docs/build/RELEASES.md` says what Production and Test run and what waits; update it with every
  release. `main` moves only through its gate: CI's release run passed on that commit, it is live on Test, the owner saw
  it there, and the owner said to ship it.
- **One release at a time, on the owner's word; Actions minutes are paid for.** Changes collect as commits on a
  work-in-progress branch (pushed, which starts no CI), each with only the tests it touches; never push fixes one by one
  to `sila-redesign`. A push there runs CI's quick checks only (about 12 minutes). Once per release: the batch merges into
  `sila-redesign`, then `scripts/preflight.sh` on the machine (about 30 minutes, free: check.sh --db and every share
  of every kind of walk, each value of every choice at least once, with its screens and the text audit), then CI's
  release run is started by hand on that commit (Run workflow, 30 to 35 minutes and about 350 job-minutes (runs 433 to 449): the walks (every pair of the opening's
  choices, every turn under every payment and carriage) in six jobs, the database tests in two, the live suites in eight
  once the site's own checks passed, the contracts; every job with a timeout). The owner dropped running the whole
  release run on the machine first (1 November 2026); the preflight is its cheap part, added on the owner's word of 9
  December ("make deploy time quick and efficient"): half the release runs' minutes so far were runs that failed. Then
  one deploy (`scripts/deploy.mjs` refuses a commit without a passed release run), with one note of what is in it. Only a
  problem on hosted that blocks the owner ships at once.

- **New text follows the architecture, never a patch after it** (the owner, 30 November): a screen holds no words of its
  own, a sentence is a catalogue message, every value is typed (a company, a day, a count, a document, a choice, another
  message), a document has one name, the library's. `docs/build/WORDING-ARCHITECTURE.md` "Writing new text" lists the
  rules; `check-wording`, `check-values`, `check-facts` and the catalogue tests fail anything else, in `scripts/check.sh`
  and in CI.

## Hosted (the owner gave these once: never ask again, never commit them)
- **Render:** two platforms in one account (the owner, 2 November). **Production** runs `main`: the app `sila-production` (`srv-dbk0g67b9u1s73f8u640`, https://sila-production.onrender.com and `sila-trading.com`), the sign-in `sila-production-signin` (`srv-dbk0g8mtlv9c73efpff0`); never deployed without the owner's word, and only a commit `main` has after CI's release run passed. Every change to Production (a deploy, `main`, a setting, its DNS) is asked of the owner each time, and done only on their explicit command in that reply: an earlier yes never covers a later change, and nothing is assumed (the owner, 2 November; no GitHub lock, the rule is kept by hand). **Test** runs `sila-redesign`, with every test company and file: the app `sila-test` (`srv-db1q8vgu01pc73fk4kc0`, https://sila-iyj8.onrender.com), the sign-in `sila-test-signin` (`srv-db1qabh42hec73drlht0`, https://sila-signin.onrender.com). A release goes to Test first, then, on the owner's word, `main` fast-forwards to it and Production gets it. Deploy a commit through Render's API (`POST /v1/services/<id>/deploys` with its `commitId`, or `scripts/deploy.mjs`, which also deploys the sign-in when `infra/keycloak` changed since the commit it runs; `RENDER_SERVICES=sila=…,signin=…`, the test services' ids); one-off commands on Production as Render jobs (`POST /v1/services/<id>/jobs`, e.g. `node dist/scripts/create-admin.js`; a job's command runs without a shell, so no `NAME=value` prefix or `&&`: one plain `node` command); its logs and settings through the same API. Key: `RENDER_API_KEY`. A sign-in imports `realm-sila.json` only on a first start: a later realm change is applied in its admin console.
- **DNS:** `sila-trading.com` is at Wix: the apex A record to Render, `www` a CNAME to `sila-production.onrender.com`, and Google's site verification as TXT (2 November). Changed only on the owner's word, through Wix's API (`https://www.wixapis.com/domains/v1/dns-zones/sila-trading.com`, GET and PATCH with `additions`/`deletions`; headers `Authorization: WIX_API_KEY`, `wix-account-id: WIX_ACCOUNT_ID`).
- **Neon:** one project, `dry-unit-21355601` (eu-central-1). Test: the database `sila` (the app, and Keycloak in its schema `keycloak`). Production: `sila_production` (the app) and `keycloak_production` (Keycloak). This machine reaches it over HTTPS only: Neon's SQL endpoint (`POST https://<host>/sql`, header `Neon-Connection-String`), not port 5432. Address: `NEON_DATABASE_URL` (the `neondb` one; each database is the same with its name).
- **Where the keys are:** the environment's settings (`RENDER_API_KEY`, `NEON_DATABASE_URL`); in a chat that has them already, its scratchpad's `hosted.env`. Look there before asking the owner.

## Repo map
- `research/`: CargoX study (01–02), target architecture (03), roadmap (04), north star (05), customs product (06), platform structure and workflows (07), evidence notes; `22_FUNCTIONAL_SPEC.md` is the consolidated function list and the back end's starting point; `23_BUILD_PLAN.md` is the execution plan from shell to product (gates, decisions, steps), with progress in `docs/build/STATUS.md` once work starts.
- `web/`: the Next.js prototype (static export, deployed on Render from `platform-frontend`). See `web/AGENTS.md`. Every action in `lib/sila/store.ts` checks who may take it in `lib/sila/policy.ts`; a new action gets its rule there too.
- `scripts/packs/`: the document packs for manual runs. Every pack is made with `kit.cjs`, which refuses one without its README, a "00 What to select.pdf" per shipment, documents numbered in sending order, and each planted defect beside its corrected copy (`scripts/packs/README.md`).
- `brand/`: logo generator (`logo/`) and the Blender pipeline for icons, the crystal logo and the hero sea film (`blender/sila_assets.py`). Render work lives in `brand/renders/` (ignored).

## Design
A working product, not a slide deck. One light "ice" theme everywhere; never dark screens.
- The website describes the whole product, customs and the agencies included, never only what the MVP has switched on.
- Website copy is professional and direct: say what Sila is, then brief what it does in one line per capability or use case; detail pages give a short paragraph per point. No long reading columns or process essays, no casual phrasing, no invented stories about example companies.
- Use cases are jobs, grouped by user (importers, exporters, forwarders, brokers, customs, banks), never by cargo, route or mode.
- Type: one sans family (Inter; IBM Plex Sans Arabic for Arabic). Headings are sentence case and semibold: no serif or calligraphic display faces, no all-caps, no italics for emphasis.
- No decorative labels: no letter-spaced eyebrow tags above titles, numbered "(01)" markers, progress dots, rules or coordinates. A card has one title (plus an optional count and a one-line description).
- Structure, not a swarm of facts: a screen leads with where things stand and the one thing to do now. Finished work collapses to one line (who, when, the reference); lists show what needs attention, and the rest (passing checks, evidence, legal references, requirement notes) opens on demand. A row never repeats what its heading already says, and a status shows once per screen. A job with an order is a step list (`components/sila/steps.tsx`).
- Names come from practice: every process, act and document carries the name the trade and its rules use (UCP 600, URC 522, ISBP, Incoterms, the banks', carriers' and agencies' own documents, Kuwait customs), in English and in Arabic. Never a coined name; where practice has several, the most common one.
- Badges only for real status (checked, overdue, released). Everything else is plain text.
- Icons: plain line icons (lucide). No 3D renders inside the app.
- Logo: the front-on cut-crystal S with the "Sila" wordmark in the same sans.
