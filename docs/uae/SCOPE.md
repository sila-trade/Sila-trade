# Sila in the UAE: the fixed scope

Agreed with the owner on 24–25 December 2026. **This is the scope from now on.** The build plan, the blueprint and the UAE deck all work to it. A change to it is a decision by the owner, recorded in the change log at the end.

Research behind it: [`docs/uae/research/`](research/).

---

## 1. Market

- **The United Arab Emirates, all seven emirates, from the start:** Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah, plus the federal layer (ICP, NAIC).
- **One system for the whole UAE.** The architecture doesn't change by emirate. Which emirates and bodies we speak to first is a matter of approach, not of the product, and it stays out of the product and the deck.
- **A separate UAE deployment.** The UAE materials make no comparison with any other country.
- **Legal entity:** Arkan Labs. Approvals and requests to UAE authorities go under its name.

## 2. Order of work

1. **The private-sector commercial core first:** importers, customs brokers, forwarders and NVOCCs, shipping lines and agents, suppliers abroad.
2. **Government agencies after it:** municipalities' food control, MOCCAE, MoIAT, EDE and others.
3. **Customs administrations and government agencies use Sila free,** in every phase.

## 3. Trade flows

| Flow | Status |
|---|---|
| Import for home use | **In** |
| Bonded transfer between emirates: one shipment, several legs, a declaration in each administration (e.g. landed at Khor Fakkan, cleared at Jebel Ali or in RAK; double-bonded via Sajaa) | **In** |
| Re-export of foreign goods leaving the UAE (from a free zone, a bonded store or after import), with proof of exit and the customs deposit (usually 5%) refunded | **In** |
| Free-zone moves: free zone → mainland, mainland → free zone, free zone → free zone (including across emirates), free zone → re-export | **In** |
| Land transit through the UAE to Oman and Saudi Arabia | Next phase |
| Export of UAE-made goods | Later |
| Temporary admission | Later |

## 4. After the declaration

- Sila carries what follows filing, until the file is closed:
  - invoice attestation by MOFA (AED 150 per invoice of AED 10,000 or more, within 14 days);
  - supporting documents within the deadline (30 days in Dubai);
  - transit and exit-proof deadlines (45 days in Dubai, plus 45 with a fine; transit up to 90 days; RAK 30 days; Sharjah one month);
  - customs deposits and guarantees, through to their refund or release.
- **Sila records each step with the authority's own reference. The authorities decide.**
- Deadlines can be counted in hours as well as days (MPCI 24 h / 6 h before loading; Gulftainer UCI 2 h after departure).

## 5. Parties and rights

| Topic | Rule |
|---|---|
| Who opens a shipment file | The importer, its customs broker, or a forwarder |
| Who pays | **Whoever opens the file pays for it** |
| Self-clearance | Allowed: an importer may declare without a broker, as UAE law allows (GCC Common Customs Law Art. 110). Brokers stay the main channel |
| Codes and cards | Importer codes and broker licences or cards are held **per emirate**, and per person where the emirate issues cards per person |
| Customs | **One organisation per emirate administration. Each sees only its own files.** The federal layer sees what federal law gives it |
| Banks | The existing bank set stays: the importer's bank as issuing or collecting bank, letters of credit (UCP 600, eUCP), collections, trust receipts, Murabaha, shipping guarantees. **The seller's bank (advising, confirming, negotiating) is set aside for now** |

## 6. Modules and how far each goes

| Module | Scope |
|---|---|
| Shipment file, document requests by link, reading and checks, versions, release and routing | In; extended to legs, regimes and several declarations per file |
| UAE rules pack | In: 12-digit UAE tariff; 5% duty; **5% import VAT** (TRN, reverse charge) and excise; GCC, GAFTA and the CEPAs (preference and origin proof); federal and emirate agencies' requirements; MOFA attestation; posts, airports, land crossings and free zones by emirate; AED; UAE holidays and weekend. **Rules to reverse, not inherit:** no ban on goods from Israel or on dealings with parties there (Israel is a CEPA partner of the UAE); free-zone goods moving to the mainland are a domestic regime |
| Declaration sheet and filing package | In: **one profile per emirate's system** (Dubai Mirsal 2, Abu Dhabi CustomsGX/ATLP, Sharjah SILS, Ajman Enjaz, RAK Al Saqr, Fujairah AlFajr, UAQ) |
| Broker desk | In: one desk across all the emirates a broker works in |
| Customs pre-arrival desk | In, free, per emirate administration |
| Agency desks | After the commercial core, free |
| Deposits, guarantees and proof of exit | In: a ledger per file, from deposit to refund, with deadlines per emirate |
| Federal pre-loading filing (NAIC MPCI) | In: **Sila becomes an accredited provider** (under Arkan Labs) and files from the shipment file (UN/EDIFACT CUSCAR in; CONTRL and CUSRES out) |
| Delivery orders | **Low priority.** At launch Sila records the DO and its number. Issuing comes later, and only where release does not depend on another system (Dubai mandates Dubai Trade; Abu Dhabi runs DOs on ATLP). The port-by-port check comes first. In Sharjah, Sila issues through SILS once connected |
| eBL | Built ready (issue, transfer, surrender, DCSA PINT); **off** until the Maritime Law's implementing rules are issued |
| Analytics and the integrity brief | In, per emirate administration |
| Records, signatures, verification, sanctions and due diligence | In; add the UAE (EOCN) list |
| Payments | In, in AED |

## 7. Connections with UAE systems

1. **At launch:** the broker or importer copies the values from Sila's sheet into the emirate's customs system, and records its number back in Sila. This works everywhere.
2. **From the start:** Sila produces **upload files** in the systems' own formats for **Sharjah (SILS)** and **Ras Al Khaimah (Al Saqr)**. Arkan Labs asks both authorities for their specifications.
3. **Later:** machine-to-machine links (Mirsal 2 B2B, ATLP/CustomsGX, SILS, Al Saqr, Enjaz, AlFajr, Dubai Trade, Gulftainer UCI, Fujairah MarHub), each once its authority agrees. They are built on **one connector framework**, generalised from the existing DCSA exchange and outbox.
4. **The federal MPCI filing** goes machine to machine once Sila is accredited.

## 8. Technology choices

| Topic | Decision |
|---|---|
| Document reading | OCR plus fixed rules now. **AI reading later**, once a server is in place to run it; the sender confirms every value read |
| Checks | Fixed rules that cite their law. People decide |
| Hosting in the UAE and UAE PASS (sign-in, signing, eSeal) | **Later** |
| Languages | English and Arabic in the platform. The deck is in English first |

## 9. Pricing

| Item | Rule |
|---|---|
| Shipment file | **One fee per file, paid by whoever opens it,** whatever the flow (import, bonded transfer, re-export, free-zone move). One shipment with several legs is one file |
| Re-export | Its own file, linked to the file that brought the goods in |
| Deposit tracking, deadlines and proof of exit | Included in the file fee |
| MPCI filing | **US$15 (AED 55) per bill of lading**, charged to the forwarder that files, below the carriers' charges (US$17–35). Bundled with the DO where Sila also issues it |
| Customs and government agencies | Free |
| Price per file | **AED 100** |
| Business-plan adoption | Sila's share of the UAE's shipment files rises from 1% in 2027 to 24% in 2035; of forwarders' MPCI filings, from 2% to 30% (`research/models/uae-financials/plan.py`) |

## 10. Out of scope for now

- the seller's bank;
- export of UAE-made goods;
- temporary admission;
- land transit (next phase);
- agency desks (after the commercial core);
- DO issuing (later, port by port);
- AI document reading, UAE hosting and UAE PASS (later);
- any comparison with another country in the UAE materials.

## Change log

| Date | Change | By |
|---|---|---|
| 24–25 Dec 2026 | Scope agreed | Owner |
| 25 Dec 2026 | AED 100 per file, US$15 per MPCI filing and the deck's adoption curve confirmed; the deck's Arabic version after the English is reviewed | Owner |
| 24 Dec 2026 (review) | **The UAE system is built in a new repository** from Sila's code, adjusted to the UAE. **Step one is the UAE legal corpus** (laws, regulations, each emirate's decisions and notices, the agencies' rules, practice), ingested article by article as for Kuwait; the workflow is built from it. **Forwarder opening and the MPCI filing are postponed** (architecture keeps room); files are opened by importers and brokers. No defaults: everything comes from the shipment set-up. 5 free files, then the fee; the code 1377 opens a file without its fee. No public verification page. Every CEPA in the corpus. Connections off at the start. See `docs/uae/review/ANSWERS-2026-12-24.md` | Owner |
