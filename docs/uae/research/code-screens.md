# Code map: screens and wording (24 Dec 2026), condensed

## Screens by workspace

**Trade workspace**
- Home ("Needs you"); shipments; new-file wizard (goods from the tariff, mode, post, Incoterm, payment, bill type, suppliers, forwarder, broker).
- The file: importer view with 3 tabs; other parties see the same screen as their request link.
- Bill of lading / eBL screen (line, forwarder); bank set; documents; messages; company papers; partners; settings (billing, verification, team); library (importers in the home country only).

**Broker workspace**
- Desk and client page; all files; requests; messages; questions; team (broker and clerk); office papers; library.
- **Declaration sheet** (values from checked documents with their box numbers, two-step approval, the customs system's number recorded); filing package PDF; bank set.

**Customs workspace**
- Pre-arrival desk ranked by findings, filtered by post and window.
- Read-only file pack (check report, checks, value against benchmark, questions, agencies).
- Look-up and verify by number; questions; library; monthly integrity brief; officers and access; post settings.

**Agency workspace**
- Desk (to do / planned / finished); file with plan and outcome under the body's reference; look-up; measures; questions; settings.

**Admin**
- Verification, screening, organisations, help, suggestions, analytics, platform health, document rules (watcher, circulars), autofill reviews, desk previews, team, audit log.

**Outside the workspaces**
- Request links (`/request`, BL, bank set), register (trading and brokers only), join, accept, account, login.
- `/show` product shots; public site (home, about, contact, FAQ, 4 platform pages, 6 solutions pages, privacy, terms, eBL rulebook).
- **No public "verify a document" page** (removed; the wording check still lists it).

**What the tests prove**
- `crawl.cjs` opens every route for admin, customs, broker, importer and links, in EN on a laptop and AR on a phone.
- `public.cjs`: 20 public pages in 3 languages.
- Agency screens only partly covered. Banks, carriers and forwarders mostly tested through their links; their own workspace screens thinly.
- `functions.json`: 92 functions.

## Tied to one country

**Data, one per deployment:** HOME (country, capital, time zone, locale, weekend, currency); holidays.

**Partly:** `isHome` (20 call sites: who registers, gets verified, is the local agent).

**Written into the code**
- `CUSTOMS = "kgac"` (86 uses, plus 93 literal "kgac"); `customsSees` gives every customs person every shared file.
- `POSTS`.
- `KW_BANKS`.
- `law.ts` (about 125 of the 153 instruments are national).
- Desk records (the model is generic).
- Requirements content.
- Library document names that carry national issuers ("Gate pass (KPA)", "Food release (PAFN)").
- Company papers (KCCI, KPALIC, register page).
- Declaration form (`FORM_BOXES` follows one national instruction; 48A/48B "levies no such tax").
- FX source (central bank) and Comtrade reporter.
- "Kuwait Mobile ID" sign-in button; billing labels "KWD" and "KNET".
- Contact address (`sila.team.kw@gmail.com`); legal pages (national law and courts, liability caps in KWD).

**Places data:** UAE LOCODE file has 71 places, but lacks regions for Ajman, UAQ and Jebel Ali port.

**Text volume**
- Catalogue: 3,353 entries; 46 name the country.
- Word modules: 3,935 strings; 55 name it. Other core modules: about 202 lines.
- Public site: about 405 strings, about 15 name it (exempt from the wording checks).
- Legal pages: 714 lines. Walk expectations: 19 strings.

**The wording architecture**
- **Carries over:** document names come from the library (renaming one renames it everywhere); companies, dates and places are typed values; Arabic plurals are generic; screens say "the customs system"; each desk can be switched on or off per body (`env.ts`).
- **Does not carry over:**
  - one EN and one AR per entry, with no `ar-AE` variant or per-deployment override;
  - "سند الشحن" is written into about 169 entries, while the glossary bans "بوليصة", which is UAE practice;
  - the country is written as a word, not a typed `{home}` value;
  - body initials are spelled out from a national list.
- **Needed:** a typed `{home}` value; a deployment profile; a library overlay per deployment; a term placeholder or a per-deployment override catalogue (`msg-catalogue.ae.ts`); a UAE glossary.

## UAE gaps
(Sizes in this review: S up to 1 week, M 2–4 weeks, L 1–3 months, XL more than 3 months.)

**A. Works as is**
- File, links, hand-overs, checks, messages, questions.
- **Bank screens** (no country wording; Murabaha exists); BL / eBL / telex / shipping guarantee / DO as a document.
- Broker two-step approval and filing package.
- Customs desk within one administration; agency desk model; admin; AR/EN with RTL.
- The tariff code set (already from Dubai Customs).

**B. Wording or data**

| Item | Size |
|---|---|
| HOME config | S |
| Bank list | S |
| Billing labels (Tap works in the UAE; KNET doesn't) | S |
| Country as a typed value | M |
| UAE document names and issuers (bill of entry, importer code, broker card, trade licence, TRN) | M |
| UAE Arabic glossary | M–L |
| Public site | S–M |
| Legal pages (plus a lawyer) | M |
| UAE PASS button | S; sign-in M; signing L |
| FX, VAT, reference prices | M |
| Agency, law and requirement content | XL |

**C. Generalise**

| Item | Size |
|---|---|
| Deployment profile with emirates (an emirate selector; `Org` has no emirate) | L |
| **Several customs administrations, each seeing only its own files** (must come before any UAE customs desk) | XL |
| One broker desk across emirates (licences and codes per administration) | L |
| Declaration sheet per emirate (VAT 48A/48B, TRN) | L for the first, M each after |
| Agency routing post → emirate → agency | M |

**D. New screens**

| Item | Size |
|---|---|
| Transit / bonded move between emirates | XL |
| Re-export and deposit tracker (reuse the ending.ts RECORDED pattern) | L |
| Free-zone flows (the existing `freeZone` field means the opposite) | XL |
| MPCI sheet for forwarders | M to record; L to submit |
| Terminal view (new organisation kind) | M |
| Municipality food-transfer certificate | M |
| Chamber view (certificate issue and verify; restore a public verify page) | M |
| Importer desk across emirates | S |

## Risks

1. Cross-emirate data leak by default if each emirate becomes a customs org without the change above.
2. The project's own research (`research/09_FINANCIAL_POTENTIAL.md` §9) already lists Dubai Trade and ATLP as taken cores: delivery orders, gates and terminals there should be recorded and read, not issued.
3. `transit` and `freeZone` already exist with the opposite meaning; they need new names and types.
4. Changing an Arabic term for the UAE without an override mechanism changes the other deployment's text too.
5. Tests are tied to the national scenario and to English button labels; a UAE deployment needs its own scenario, expected messages, wording baselines and live suites.
6. Hosting is in the EU (Neon eu-central-1) while the site claims regional residency.
7. Credibility details: the gmail "kw" contact, the "Kuwait Mobile ID" button, national product shots, national courts in the terms.
8. **Good:** the tariff code set is already Dubai Customs'.
9. **Good:** the bank screens are reusable as they are.
10. The agency workspace is the least proven, and it is what the UAE leans on most.
11. Sharjah's government week differs from the federal one.
