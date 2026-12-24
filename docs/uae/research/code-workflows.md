# Code map: workflows, parties and documents (24 Dec 2026), condensed

## Parties

**Workspaces:** trade, broker, customs, agency, admin (`types.ts:10`).

**Organisation kinds:** trading, broker, customs, agency, operator, carrier, bank (`types.ts:17`).

**What each party does**

| Party | What it does |
|---|---|
| Importer | Opens the file; names the parties; appoints the broker; consents to sharing; releases documents; requests, sends and returns documents; records payment, exemptions and release; cancels |
| Supplier (link or account) | Answers the order; sends documents; hands over to its forwarder; presents to the bank; sends originals |
| Forwarder | Transport documents, house bills, DO under a house bill |
| Carrier: line / NVOCC / agent | Bill drafting through issue and amendment; eBL title; telex; arrival notice and DO by the agent; takes back the shipping guarantee |
| Bank | Credits: issue, amend, decline, cancel. Presentations and examination. Collections. Trust receipt and Murabaha. Shipping guarantee. A reference is required on every act |
| Broker | Accepts the appointment and each shipment; confirms HS codes; prepares and approves the declaration (licensed broker only); records the filing number; filing package and check report PDF; answers customs; assigns its team |
| Customs | **One org, "kgac"**, with posts, a head of post and the pre-arrival desk. Review, questions, document requests, pack view, post notice, integrity brief. After-filing steps are flagged off |
| Agency | 6 desks driven by data (`desk.ts`): view, check, plan, book, sample, result, outcome. **Off in the MVP** (`env.ts:51`) |
| Admin / operator | Company and person verification (KYB, sanctions, due diligence); rules; bans from circulars; regulation review; suspend or remove |

## Commands

- About 200 commands; 34 are signed acts.
- The `COMMANDS` wrapper:
  - refuses unverified companies;
  - forces bank references;
  - auto-distributes documents;
  - auto-presents to the bank;
  - sends notices from the acts table;
  - links the companies on a file to each other.
- Jobs on the clock: due reminders (including the free-time warning), digests, rechecks, retariffing.

## Document lifecycle

- **107 document types.** Already defined: DO, MANIFEST, MASTER, ARRIVAL, EXPORTDECL, ENTRYDECL, TIR, ATA, GUARANTEE ("not carried yet"), NODISPOSE.
- **Checklist** built in layers by rule (102 goods requirements).
- **Due milestones:** before shipping / arrival / declaration / release, counted **in days** (`dueBy`).
- **Document states:** to_submit → in_review (OCR, sender confirms) → checked / needs_correction.
- **Lifecycle features:** versions, routing matrix, explicit or automatic release, deliveries recorded as tokens on the chain, request links with full state.
- **Signatures:** Keycloak re-authentication for seats; e-mailed code on links.
- **Records:** hashed event ledger; filing package and check report PDFs; WCO data-model export (`wco.ts`).
- **End states:** "declared" once the declaration is approved; "done" at release. After-filing steps are flagged off.

## Configurations supported (imports only)

| Dimension | Supported |
|---|---|
| Modes | Sea, air, land; multimodal bill (FBL) |
| Incoterms | All 11 |
| Payment | Advance, open account, D/P, D/A, LC (UCP 600, ISBP, eUCP), no commercial value |
| Financing | Trust receipt, Murabaha |
| Carriage | Paper bill, sea waybill, eBL, telex, charter bulk, LCL house bills, AWB/HAWB, CMR, TIR as a document |
| Regimes | Home use; exemptions by decision; inbound GCC transit, with duty paid at first entry read from ENTRYDECL; supplier in a free zone abroad |
| **Not possible** | Export, re-export, outbound transit, temporary admission, home free zone, personal effects, customs bank guarantee, seller's bank acts |

## Assumptions built into the code

1. **One country per deployment:** `HOME` in `home.ts` (KW, Asia/Kuwait, KWD 3 decimals). "A deployment for another country changes this, not the code."
2. **One customs org:** `CUSTOMS = "kgac"`; any officer sees every file (`customsSees`).
3. **One post per file**, from a fixed `POSTS` list; `post` is a database column.
4. **One declaration per file**, with a linear state: not_ready → draft → approved → filed → audited → released.
5. **Import only; the importer is the pivot** (~1,000 `.importer` references); the supplier is foreign by construction.
6. **Only the importer opens a file** (`client_opens`, `actions.ts:1112`).
7. **A broker is always required;** no self-clearance.
8. **One customs code and one broker licence.**
9. **Consent is per file, to the single customs.**
10. **Nothing after filing** (`afterFiling` off).
11. **Deadlines in days only** (`kwDay`, 164 uses).
12. **Agencies are national,** keyed to the tariff's agency numbers.
13. **Banks from one country's list** (`KW_BANKS`); the seller's bank is passive.
14. **The filing system is named MicroClear** in act names; the declaration sheet uses the GCC form, boxes 1–59.
15. **Structured bills only as eBLs;** paper bills and waybills are uploaded and read by OCR.

## UAE gap list

**Works as is**
- The document engine.
- LC, collections and guarantees.
- Islamic banks (Murabaha exists; swap the bank list: S).
- Carriage, Incoterms and LCL.
- eBL (cite UAE law instead; keep the flag off until UAE rules exist).
- Financing.

**Configuration (S–M):** HOME → AE; registration papers by role (trade licence, customs code, Emirates ID); billing in AED and fils; periods; FX from CBUAE; wording.

**Generalise**

| # | Gap | Size |
|---|---|---|
| G1 | 7 customs administrations: one org per administration; posts owned by one; visibility scoped by administration | L |
| G2 | Importer codes and broker cards per emirate | M |
| G3 | Self-clearance | M |
| G4 | A filing-system profile per emirate (number format, sheet box map, act names) | M each, L total |
| G5 | After-filing obligations (MOFA within 14 days, documents within 30 days) | M |
| G6 | Deadlines counted in hours | M |
| G7 | DO charges and re-issue | S–M |
| G8 | Storage from day one, separate from demurrage | M |
| G9 | Agencies by emirate, plus UAE bodies | M + M each; registry L |
| G10 | UAE PASS signing | M |
| G11 | Who may open a file (forwarder, broker) | S + owner decision |

**New**

| # | Gap | Size |
|---|---|---|
| N1 | Transit / bonded transfer across two administrations: legs, several declarations, consent per administration, exit proof. Reuses ENTRYDECL, TIR, the shipping-guarantee lifecycle as a bond template, and the walk harness | XL |
| N2 | Re-export, exit proof and deposit refund | L on top of an import-shaped file; XL with the outbound side |
| N3 | Free-zone flows | XL |
| N4 | Export (plus seller's bank acts) | XL |
| N5 | Deposit and guarantee ledger to closure | L |
| N6 | MPCI | M to record the provider's reference; XL as an accredited provider |
| N7 | Dubai ACI and Gulftainer UCI manifests | M to record; XL to integrate |
| N8 | DO via Dubai Trade | S–M to record; L–XL to integrate |
| N9 | Food certificate for moves between emirates | M, after N1 |

## Risks

1. The owner ruled out export, re-export, transit, free zones and post-filing steps ("Just imports"), and the UAE's distinctive value sits there. **Needs an owner decision.**
2. One customs org would let one emirate's officers see another's files: G1 must come first.
3. One deployment per country, with no federation between deployments.
4. The importer as pivot runs deep: transit and free-zone files often have no local importer.
5. The test regime (pairwise walks, every screen checked, no example tests) multiplies the cost of each new flow.
6. Day granularity only.
7. Agency triggers depend on the tariff's per-line agency numbers, which the UAE tariff doesn't have; agencies are also off in the MVP.
8. Seller's bank acts dropped, though UAE banks often advise, confirm or negotiate.
9. eBL is off and tied to one country's law.
10. **Useful surprise:** the platform already models the far end of UAE flows (goods re-exported from Jebel Ali, free-zone origin, GCC first point of entry with duty paid or suspended, inbound transit under seal). That is the seed for N1 and N2.
11. Self-clearance and who opens a file are owner rulings: cheap to change in code.
12. 618 mentions of the country name in `lib/sila`, mostly comments and law citations.
