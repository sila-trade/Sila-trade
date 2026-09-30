# Sanad — platform front end (prototype)

Next.js 16 (App Router) + React 19 + Tailwind CSS 4. Arabic/English with full RTL. Sample data only — no backend yet.

## Workspaces

| Path | Who | What |
|---|---|---|
| `/login` | everyone | one sign-in for companies, government and operator staff (password today; Kuwait Mobile ID and passkeys planned) |
| `/workspaces` | demo account | picks a workspace; in production the account type decides |
| `/company/*` | exporters, importers, forwarders, carriers, banks | dashboard, envelopes (inbox/drafts/sent/archive), envelope detail + signing, new envelope wizard, eBLs (transfer/endorse/surrender), customs filings, contacts, users & security, billing, API |
| `/gov/*` | customs and other agencies | overview, risk-sorted review queue, filing review with signed decisions (accept / request information / reject), registered companies, trade statistics |
| `/admin/*` | platform operator | system health & integrations, company verification reviews, tenants |
| `/verify` | public | check a document by file fingerprint or reference |

## Configuration (environment variables)

| Variable | Purpose |
|---|---|
| `DEMO_USERNAME`, `DEMO_PASSWORD` | the single demo account (compared on the server; never sent to the browser) |
| `SESSION_SECRET` | 32+ random characters used to sign the session cookie |

Local development: put the three variables in `web/.env.local` (git-ignored), then `npm install && npm run dev`.

## Structure

- `src/proxy.ts` — route guard (Next 16 "proxy", formerly middleware)
- `src/lib/session.ts` — HMAC-signed, httpOnly session cookie
- `src/lib/actions.ts` — server actions: login, logout, workspace, language
- `src/lib/i18n.ts` — English/Arabic dictionary; `src/lib/mock.ts` — sample data
- `src/components/shell.tsx` — per-workspace navigation and chrome
- `src/components/sign-drawer.tsx` — the human-readable signing step used by every signed action
