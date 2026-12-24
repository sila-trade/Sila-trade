# Code map: core domain and rules (24 Dec 2026), condensed

## What exists in `lib/sila`

| # | Capability | What it is | State |
|---|---|---|---|
| 1 | Data model | `types.ts` (1,757 lines); `Shipment` = one import | Built |
| 2 | Checklist engine | Layers: baseline, mode, origin, goods, terms, payment; 22 rules plus 21 goods rules; rebuilt when codes, origin, terms or carriage change | Built |
| 3 | Document checks | About 39 fixed-rule checks, each citing its law; findings split into refusals and flags | Built |
| 4 | Requirements registry | 102 requirements; a trigger language (agency-on-line, HS prefix, prohibited, decree, origin group, country, shipped-from, party country, date, mode, first import, all/any/not) | Built |
| 5 | Law corpus | 51 bodies, 153 instruments, 43 article texts; regulation watcher | Built |
| 6 | Tariff | 12-digit, 13,467 lines: duty, unit, agencies per line, prohibited, decree | Built |
| 7 | Duty estimate | GCC/GAFTA zero rate, failed claims, anti-dumping, exemptions, repair; **no VAT, excise or fees** | Built |
| 8 | Origin and preference | GCC and GAFTA only | Built |
| 9 | Agency desks | 6 defined as data; risk, sampling, conformity | Built |
| 10 | Posts and places | 7 posts; UN/LOCODE places | Built |
| 11 | Declaration | Sheet for one GCC form; WCO DM export; filing package | Built |
| 12 | Procedure and workflow | About 60 ordering rules, trace, breach checker, generated walks | Built, imports only |
| 13 | Price benchmarks | Comtrade HS6 by origin; signals; monthly brief per post | Built |
| 14 | Screening and diligence | UN/EU/OFAC/UK/US lists, PEP, LEI, ownership, adverse media, FATF | Built; no national list |
| 15 | Money | One currency per deployment; rates kept on the declaration | Built |
| 16 | Dates | One time zone, weekend, holiday list | Built |
| 17 | Entry rules | What each document form asks and refuses | Built |

Tests: 573 server test files. The guards (every requirement fires, every citation resolves, every walk checked against every ordering rule) are the best asset, once parameterised by country pack.

## How tied each part is to one country

**Swappable data (one per deployment):** HOME (time zone, weekend, locale, currency), periods, places, trigger language.

**Partly tied (shape generic, content national):**
- requirements (59 triggers keyed to the national agency numbers);
- tariff (fixed path, a single module-level copy, agency numbering);
- duty (GCC/GAFTA zero rate, postponed rates);
- checks (about 14 of the 39 embed agency numbers);
- desks;
- FX source;
- benchmarks;
- sanctions (closed list);
- message text (37 sentences name the country).

**Written into the code:**
- `BodyId` and other closed unions;
- `CUSTOMS = "kgac"` (about 88 references);
- `POSTS`;
- the declaration form (`FORM_LAW`, box 3 "Import for home use");
- identities (one customs code, one broker licence);
- exemption bases;
- party papers;
- banks;
- document types named after national agencies.

## What a country pack needs (UAE)

The pack holds, as data:
- country, currency, time zone, weekend, holidays;
- **administrations[]** (7 emirates plus the federal layer);
- **posts[]** (each with its administration and kind: port, airport, land, inland, zone);
- **zones[]** (free zones);
- bodies, instruments, requirements, desks, lists;
- the tariff, with federal approval marks and overlays per emirate;
- **agreements[]** (GCC, GAFTA, 14 CEPAs);
- **taxes[]** (customs duty, anti-dumping, VAT 5%, excise) and **fees[]** (customs service fees, MOFA AED 150);
- **identities per administration** (importer code, broker card);
- **regimes[]** (home use, transit, re-export, FZ in, FZ out, FZ to FZ, export, temporary);
- **forms per administration** (declaration profiles);
- party papers, banks, sanctions lists, FX source, Comtrade reporter, messages.

**Engine changes**
1. Customs is looked up per post (`customsOf`), not a single org.
2. Identities per administration.
3. The shipment gains a regime, legs, several declarations, guarantees and a direction; its post is derived from the first entry leg.
4. New trigger conditions: administration, regime, zone, agreement, value threshold.
5. Closed unions become pack data.
6. A tax engine replaces `dutyLine`.
7. Declaration profiles per administration.
8. Registries keyed by pack.

**Stays as is:** the trigger evaluator, the Requirement and Rule shapes, the layers, the generic checks, CIF and Incoterms, UCP/URC, eBL, the workflow language and walks, the corpus build, the watcher, the circular reader, screening and KYB, UN/LOCODE, ISO data, messages, periods, the ledger.

## UAE gaps, sized

**A. Works as is**
- trigger evaluator;
- about 25 generic checks; G-mark and food shelf life;
- CIF and Incoterms; UCP/URC; eBL;
- workflow and walks;
- screening against UN/EU/UK/US lists; FATF;
- anti-dumping (GCC; only dates differ);
- GCC and GAFTA origin;
- WCO export (with a small destination fix).

**B. UAE data**

| Item | Size |
|---|---|
| Home config, holidays, FX and Comtrade reporter | S each |
| Posts and zones (25–35 posts, 40+ zones) | M |
| UAE tariff (**the current tariff already takes its GCC code set from Dubai Customs' HS Code Master**) | M |
| CEPA schedules and origin rules | L |
| Bodies and instruments | XL |
| Requirements registry | XL |
| Agency desks | L |
| Agency documents | M |
| Party papers and banks | M |
| EOCN list | M |
| Message wording | S–M |

**C. Generalise**

| Item | Size |
|---|---|
| `CUSTOMS` per administration | L |
| Identities per administration | M |
| Closed unions to data | L |
| Agency numbers out of the logic | M |
| Tariff schema with emirate overlays | M |
| **Tax engine (VAT 5% with TRN reverse charge, excise, fees): nothing exists today** | M–L |
| Agreement registry for origin | L |
| Trigger extensions | M |
| Declaration profiles (Dubai first) | L, then M per emirate |
| WCO destination fix | S |
| Re-baselining tests by pack | L |

**D. New**

| Item | Size |
|---|---|
| **Regime, legs and several declarations per file (the foundation)** | XL |
| Transit / bonded moves | L |
| Re-export, exit proof and refund | L |
| Free zones | L–XL |
| Export | L |
| Land transit to Oman and Saudi Arabia | L |
| Customs deposits and guarantees | L |
| MPCI CUSCAR (the BL form already holds the fields; `wco.ts` already maps the EDIFACT code lists) | L (M for the message alone) |
| MOFA attestation | M |

**Total for this layer:** about 45–65 engineer-weeks: generalise 14–20, data 12–18, new regimes 17–24, tests 2–4. Excludes UI, server and connectors.

## Risks

1. One file = one import, one post, one declaration. The place check requires the port of discharge to equal the file's post, so a Khor Fakkan discharge declared at Jebel Ali fails it by design.
2. ADR 0024: Sila stops at the declaration. Deposits, exit proof and MOFA attestation all come after that point. **This reverses an architecture decision and the owner's "just imports" ruling.**
3. The single customs org runs through access control.
4. Agencies are keyed to the national agency numbers. In the UAE, food release differs by emirate, so the same tariff line needs different approvals per post.
5. **Rules to reverse, not inherit:**
   - the boycott requirement (`requirements.ts:176`: bans goods from Israel, goods shipped from there, and dealings with parties there). In the UAE, Israel is a CEPA partner;
   - the free-zone rule (free-zone goods treated as foreign). In the UAE, a free-zone to mainland move is a domestic regime.
6. **VAT and excise are absent** (boxes 48A/48B marked "notLevied"). UAE imports pay 5% VAT.
7. **Positive:** the UAE tariff source is already in the build pipeline.
8. Closed type unions block swapping packs.
9. Tests are tied to the current country's data.
10. Small hard-codings: 3-decimal rounding (AED has 2), a holiday list that ends Feb 2027.
11. UAE sources may block requests from abroad, and emirate field guides may not be published (partner access needed).
12. EOCN control covers import, export, re-export and transit; today only the import side is checked.
