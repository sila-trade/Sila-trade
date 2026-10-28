# What Sila should do: the expectations it is checked against

Stage 1 of `FINISH-PLAN.md`. What each rule should do, from the law, the trade's rules and the owner's decisions,
written apart from the app's code. The rules that a test can compare are in the core's spec (`server/test/spec/`), as
data; this page indexes them, holds what isn't data, and lists what is open. Stage 2 compares the app with every line.

## Facts: what exists (read in the code and on hosted, 28 October)

| Subject | Fact | Where |
|---|---|---|
| Workspaces | The trading company (importer, supplier, forwarder), the customs broker, customs, Sila's admin. Agencies' desks are switched off in the MVP: an agency comes in only through its permits and certificates on the file | `app/workspaces`, `env.ts` `agenciesOn` (off), `MVP-PLAN.md` §1 |
| Kinds of company | Trading (importer, exporter, forwarder), broker, customs, carrier, bank, operator; agency (off) | `types.ts` `OrgKind` |
| Link or account | The supplier, forwarder, line, shipping agent and bank work from a request link or an account | `app/request` |
| Customs posts | Seven: Shuwaikh (the pilot), Shuaiba, Doha, the airport, Nuwaiseeb, Salmi, Abdali | `catalog.ts` `POSTS` |
| Modes | Sea, air, land; one multimodal bill only by land; bulk only by sea | `types.ts` |
| Incoterms | The eleven of Incoterms 2020 | `incoterms.ts` |
| Payment | In advance, open account, documentary collection (D/P, D/A), letter of credit, no commercial value | `types.ts` `PAYMENT_KINDS` |
| Financing | Import loan against a trust receipt; Murabaha | `types.ts` `FINANCING` |
| Transport document | Paper bill, sea waybill, eBL; telex release; a bank's shipping guarantee | `types.ts` |
| Duty exemptions | Industry, investment, military, diplomatic, charity, returned, repaired | `types.ts` `DUTY_BASES` |
| Tariff | 13,430 lines of 12 digits (version 3, imported 6 days ago on hosted); 35 bodies; duty 5% (11,671 lines), free (1,713), 100% (46); 11 units; prohibited (column 99) on 121 lines | `web/public/data/kw-tariff.json`, hosted ops |
| Requirements registry | 109 requirements: 74 on an article held, 23 on an official list, 8 on a secondary source, 4 on an agency's service page | `regulation/requirements.ts` |
| Document rules | 35 on hosted | hosted ops |
| Document checks | 26 with their rule and source | `check-law.ts` |
| Law texts held | 43 instruments | `web/public/law/` |
| On hosted | E-mail through Gmail; sanctions lists (UN, EU, OFAC, UK, US) daily; due diligence; Comtrade benchmarks; the Central Bank of Kuwait's rates daily; FATF lists; the regulation watcher (one change waiting for a reviewer); eBL on. The document reader is not connected; the blockchain is for later | hosted ops, `render.yaml` |

## A. The goods and the documents

**A1. The tariff.** Every line is 12 digits, with its names in English and Arabic, its duty (5%, free or 100%), its unit
and the bodies whose release it needs; a line marked prohibited (99) opens no file. Sila's copy is built from published
copies, as KGAC's own sites answer only from Kuwait (`research/15_TARIFF_CHECKS.md`): checked against KGAC's own file
(attached to Instruction 57/2024) once Sila runs in Kuwait. Prohibited and not prohibited lines: `spec/goods.ts`.

**A2. The requirements registry.** A requirement fires on the lines whose tariff entry names its body, within the goods
its law covers, and on no other line; it asks its document of the party it names, by the moment it names; several
answered by one document share one item; mixed goods bring each line's requirements once. Where the decision is a
body's (an approval, a release), Sila records it with the body's reference and never grants it. The bodies' cards:
`spec/bodies.ts`, `spec/goods.ts`. To check in stage 2: each of the 74 requirements on an article against the article;
the 23 on lists against the lists held; the 12 on a secondary source or a service page named as such, to confirm once
Sila runs in Kuwait.

**A3. The 26 document checks:** `spec/checks.ts`. Each check's rule, whether it holds the broker's approval or flags
(the owner's decision of 18 October), who puts it right, its cases at its limits, and its source.

**A4. The customs value and the duty:** `spec/value.ts` (`ADDS`, `VALUE_CASES`). **A5. Customs' signals:** the same
file (`SIGNALS`). The declaration's fields: `spec/declaration.ts`.

## B. The normal path per configuration

The documents each shape of shipment needs, from whom and by when, and who sees them: `spec/core.ts` (one setting at a
time). Still to write: the order of the trade's steps and who acts at each, per setting; what every party (not only the
broker and customs) sees and must not see; the due dates.

## C. The wrong turns

`DEFECTS.md` lists them with who resolves each and the walk. Still to write: for each, who is told, who corrects, who
decides, what the record keeps and where the file resumes, from its source.

## Open points for the owner

1. **Shelf life.** PAFN Resolution 6/2023 Art. 17 checks expiry dates as the technical regulations and GCC standards
   set; a [2005 USDA report](https://apps.fas.usda.gov/gainfiles/200507/146130208.pdf) says Kuwait refuses food past
   half its shelf life on arrival (Qatar applies the same rule:
   [US Commercial Service](https://trade.gov/country-commercial-guides/qatar-labelingmarking-requirements)); the GCC
   standard's guiding part ([GSO 150-2](https://www.gso.org.sa/store/standards/GSO%3A611525?lang=en)) doesn't state
   it. Sila checks only that each expiry falls after arrival, and PAFN's packing list carries expiry dates, not
   production dates. Should Sila check the half-life rule?
2. **A lapsed certificate:** hold the broker's approval (it is in effect a missing required document) or flag it (its
   agency decides)?
3. **The rounding allowed** in the invoice's sums: the currency's smallest unit per line is assumed.
4. **The tariff's prohibition column** carries 4 or 5 on two lines, not 99: what they mean is to confirm.
5. **A check's signal level** (high where duty is at stake, else medium) is Sila's own rule, not a decision.
6. **Insurance under CFR or FOB** where the buyer took none: whether customs adds a notional amount to the value is
   to confirm; Sila adds only actual figures.
