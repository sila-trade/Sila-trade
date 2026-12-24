# Sila in the UAE: who competes, and where Sila fits

24 December 2026. From two research passes (government systems, commercial products), with the key claims checked again against independent sources.

## The short answer

- **Nothing in the UAE is as complete as Sila.** No product, government or private, puts every party around one import shipment into one shared file: the supplier, forwarder, carrier, broker, banks, customs, the approving agencies, the eBL and state analytics. To match Sila, a UAE trader today would need five or six separate vendors, and no shared shipment record would join them.
- **The UAE is already highly digitised.** In particular:
  - pre-arrival risk checks by customs are already law;
  - AI reading of documents is already being built by the state itself.
- **So pitching Sila as a "customs system" in the UAE means fighting the government's own builds.** Sila's opening is everything around the customs system, not the customs system itself.

## What the UAE already has

### Government and semi-government

| Who | What it does | How close to Sila |
|---|---|---|
| **Federal (NAIC, the national advance information centre)** | **MPCI**: every container shipment to the UAE must send its bill-of-lading data before loading abroad; NAIC can say "do not load". Mandatory since **1 Oct 2026** (delayed from March by the Iran war). Filed through accredited private providers: **CargoX**, ODeX, Trade Tech. | Pre-arrival risk: yes. But it covers **transport data only**: no invoice, packing list or certificate of origin. |
| **Dubai** (Dubai Customs, Dubai Trade, run by DP World) | Mirsal 2 declarations. AI risk engine. **Advance Cargo Information at Jebel Ali since 4 Nov 2026**: manifest and bills 2–48 h before arrival. Digital delivery orders (Trade+, AED 100 each). Satellite truck tracking. | Strong on customs risk and filing. No shared file across parties, no banks, no eBL title. |
| **Abu Dhabi** (ATLP / Maqta, part of AD Ports Group; Abu Dhabi Customs) | ATLP is the single window: 800+ services, 70 government entities. **CustomsGX** (launched Dec 2026, built with CrimsonLogic): AI reads invoices, bills, certificates of origin and packing lists, checks HS codes and pre-fills the declaration. **TradeChain** blockchain with CargoX. Food agency releases trusted products before arrival ("Golden Food List"). | **The closest of all.** It already does Sila's document reading, declaration prep and food-inspection planning. No banks, no shared file across parties. |
| **Northern emirates** (Sharjah, RAK, etc.) | Digitising late; RAK is linking up with Abu Dhabi. | Small. |
| **Ministry of Foreign Trade** | Building an AI trade-analytics platform with **Presight (G42)**. | Overlaps Sila's state analytics. |

### Private

| Who | What it does | How close to Sila |
|---|---|---|
| **CargoX** | The MPCI filer, eBLs, and Abu Dhabi's TradeChain partner. Abu Dhabi–Shanghai corridor (Dec 2025). | Document transfer and filing only. No broker declaration, no agencies, almost no bank work. |
| **DP World CARGOES** | Shipment tracking, trade finance ($1bn+ lent), and a customs system it sells abroad (Kenya). | Separate products, not one file. |
| **eBL networks**: WaveBL, GSBN/IQAX, Bolero (WiseTech), ICE Digital Trade (ex-essDOCS), edoxOnline | Electronic bills of lading. Carriers already chose their side: MSC uses WaveBL; the GSBN carriers use IQAX; Evergreen and HMM use CargoX. | eBL only. |
| **Bank tools**: Komgo, Traydstream, and Emirates NBD, Mashreq and FAB portals | LC requests and AI checking of LC documents. | Banks only; they never see customs data. |
| **Customs AI vendors**: CrimsonLogic, Webb Fontaine, BigBear.ai (with AD Ports, Jan 2026), Altana | Sold to governments: risk, valuation, inspection. | Customs side only. |
| **Freight and broker software**: CargoWise, ODeX, Shipmnts, Shipa | Forwarders' systems, filing. | One slice each. |

**Failed attempts at "everyone on one platform":** TradeLens (closed 2023), we.trade, Marco Polo, and Contour (closed 2023; ownership changed since, current operation unconfirmed). All failed because not enough parties joined. This is the biggest lesson for Sila.

## How Sila compares, module by module

Y = the UAE has it; P = partly; N = nobody has it.

| Sila module | UAE today | Who |
|---|---|---|
| 1. One shipment file for every party, showing who still owes what | **N** | Single windows handle filings, not a shared file |
| 2. Ask the issuer for a document by link (supplier needs no account) | **N** | Nothing found |
| 3. Read documents and check them against each other, the rules and import prices | **P → Y** | Abu Dhabi CustomsGX; Dubai AI valuation |
| 4. Declaration prepared from checked data | **Y** | Abu Dhabi pre-fills it; brokers file in Mirsal / ATLP |
| 5. Customs risk desk before arrival | **Y** | NAIC MPCI, Dubai ACI, Abu Dhabi (89% pre-arrival) |
| 6. Agencies plan inspections while goods are at sea | **P** | Abu Dhabi food only |
| 7. Bank LC and collection work on the same documents | **N** (as one flow) | Komgo and bank portals, cut off from customs |
| 8. eBL title plus delivery order | **P** | eBL networks; Dubai's delivery orders aren't linked to eBL title |
| 9. Analytics for the state | **P** | Presight (MoFT), Dubai's Customer Insights Platform |
| 10. Signed, chained records verifiable by anyone | **P** | Piecemeal: certificate-of-origin QR codes, MoIAT blockchain |

## Where Sila is genuinely different in the UAE

1. **Commercial documents taken from their issuer before loading.** The UAE's advance rules collect bill-of-lading data only. Nobody makes the supplier's invoice, packing list or certificate of origin arrive before the goods. This is exactly what CargoX does in Egypt, and it is **the clearest gap**.
2. **One file across every party, and across emirates.** Customs is split across seven emirates, plus NAIC at federal level. Dubai and Abu Dhabi each built their own stack.
3. **Banks on the same documents customs sees.** LC examination and customs checks are separate worlds in the UAE today.
4. **Import-price checks from real deals.** These come from contracts and bank documents, across emirates, not one emirate's own declarations.
5. **Agencies other than food planning inspections while goods are at sea**: standards, health, and others.

## Where Sila is weaker

- **The state builds it itself, and for free.** Abu Dhabi's CustomsGX and Dubai's in-house AI already do Sila's modules 3–5.
- **The single windows belong to port groups that sell their own products abroad.** DP World and AD Ports are more likely rivals than customers, and AD Ports is already exporting its stack (Pakistan, and AI work with BigBear.ai).
- **Local preference.** "Sovereign AI" vendors like Presight (G42) are favoured.
- **The carriers have already picked their eBL networks.**
- **The law on eBLs is still soft.** The Maritime Law (43/2023, Art. 163) allows electronic bills. Whether the UAE has formally adopted the UN model law that makes them work as title (MLETR) is unclear; lawyers still see gaps.

## Realistic ways in

1. **Become an accredited MPCI filer (federal NAIC)**, as CargoX, ODeX and Trade Tech are. This is the lowest-risk entry. Then offer NAIC and ICP a federal layer that adds the commercial documents from their issuers before arrival (modules 2, 3, 6, 10).
3. **Partner with Abu Dhabi Customs** as a document-source and corridor partner feeding CustomsGX, as CargoX does, rather than competing with it.
4. **Banks**: Emirates NBD and Mashreq, for the bank set (module 7). They already run pilots with Komgo, WaveBL, Enigio and Traydstream.
5. **Partner with CargoX, not against it.** It already holds the MPCI and Abu Dhabi positions. Sila adds what CargoX lacks: the broker, the agencies, the banks and the shared file.

## Risks to watch

- AD Ports or DP World package their emirate stack and sell it to the region.
- Not enough parties join, as with TradeLens, we.trade, Marco Polo and Contour.
- Seven emirates means seven separate sales.
- Data must stay in the UAE, and local vendors are preferred.
- Regional conflict delays (the Iran war already delayed MPCI).
- **WaveBL is headquartered in Israel.** No restriction under UAE law (Federal Decree-Law 4/2021 repealed the boycott law).

## Key sources

- MPCI in force 1 Oct 2026, delayed by the Iran war: [The National](https://www.thenationalnews.com/business/2026/10/01/new-uae-shipping-regulation-takes-full-effect-with-security-in-focus/), [MSC advisory](https://www.msc.com/en/newsroom/customer-advisories/2026/february/uae-advance-cargo-manifest-implementation), [Hapag-Lloyd](https://www.hapag-lloyd.com/en/services-information/news/2026/02/here-s-an-update-about-the-uae-s-maritime-preload-cargo-informat.html)
- CargoX the first accredited MPCI provider: [CargoX](https://cargox.io/content-hub/cargox-first-certified-uae-mpci-provider); ODeX: [Transport & Logistics ME](https://www.transportandlogisticsme.com/smart-sea-freight/odex-gets-certified-for-digital-maritime-pre-load-cargo-filings-in-the-uae)
- Dubai ACI at Jebel Ali, 4 Nov 2026: [Khaleej Times](https://www.khaleejtimes.com/business/dubai-customs-implements-advance-cargo-information-system-at-jebel-ali-port), [WAM](https://www.wam.ae/en/article/c3m632q-dubai-customs-introduces-advance-cargo-information)
- Abu Dhabi CustomsGX, Dec 2026: [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/technology/abu-dhabi-advances-ai-enabled-trade-ecosystem-with-launch-of-customsgx-at-gitex-global-2026/), [Gulf News](https://gulfnews.com/uae/abu-dhabi/abu-dhabi-launches-ai-powered-customsgx-system-to-streamline-operations-1.500780566); AI document processing deck: [UNESCAP / Abu Dhabi Customs](https://www.unescap.org/sites/default/d8files/event-documents/AI-Powered%20Document%20Processing%20-%20Jan%202026_Abu%20Dhabi%20Customs_0.pdf); CrimsonLogic: [PR Newswire](https://www.prnewswire.com/apac/news-releases/abu-dhabi-customs-partners-with-crimsonlogic-to-develop-an-ai-enabled-integrated-customs-operations-system-302672407.html)
- Abu Dhabi TradeChain with CargoX: [Abu Dhabi Customs](https://adcustoms.gov.ae/Media-Centre/News/Abu-Dhabi-Customs-launches-a-digital-platform-supported-by-blockchain-technology); Shanghai corridor: [CargoX](https://cargox.io/content-hub/cargox-abu-dhabi-customs-and-shanghai-ep-digital-trade-corridor); GSBN: [Abu Dhabi Customs](https://www.adcustoms.gov.ae/Media-Centre/News/Abu-Dhabi-Customs-and-GSBN-Sign-Cooperation-Agreement-to-Enhance-Digital-Customs-Clearance)
- ATLP scale: [WCO News](https://mag.wcoomd.org/magazine/wco-news-102-issue-3-2023/customs-ports-partnership-abu-dhabi/); AD Ports and BigBear.ai: [AD Ports Group](https://www.adportsgroup.com/en/news-and-media/2026/01/28/ad-ports-group-and-bigbear-ai-announce-partnership); Maqta in Pakistan: [WAM](https://www.wam.ae/en/article/15gq1j5-maqta-technologies-group-signs-strategic)
- Dubai Trade+ digital delivery orders and fee: [WAM](https://www.wam.ae/en/article/bhytnz4-dubai-trade-builds-next-generation-digital), [Maersk](https://eascpcd.maersk.com/news/articles/2025/07/17/new-digital-delivery-order-fee-ddo-dubai-trade)
- MoFT AI platform with Presight: [The National](https://www.thenationalnews.com/business/economy/2026/01/19/uae-to-launch-ai-driven-foreign-trade-platform-in-boost-to-global-impact)
- DP World CARGOES Customs: [DP World](https://www.dpworld.com/en/digital-solutions/cargoes/customs-system); trade finance: [DP World](https://www.dpworld.com/en/news/1-billion-trades-financed)
- eBL interoperability (DCSA): [DCSA](https://dcsa.org/newsroom/five-ebl-platforms-adopt-dcsa-interoperability-annex); Komgo: [GTR](https://gtreview.com/news/digital-trade/komgo-launches-global-trade-konnect-in-major-system-upgrade)
- Failed consortia: [TradeLens](https://maersk.com/news/articles/2022/12/01/information-on-the-closure-of-tradeLens), [we.trade](https://www.gtreview.com/news/fintech/we-trade-calls-it-quits-after-running-out-of-cash/), [Marco Polo](https://www.gtreview.com/news/fintech/marco-polo-brings-in-liquidators-as-funds-run-dry/), [Contour](https://www.gtreview.com/news/fintech/exclusive-contour-to-shut-down-as-bank-shareholders-pull-funding/)
- eBL law: [MDPI (Laws, 2026)](https://www.mdpi.com/2075-471X/15/3/37/htm), [CMS on Maritime Law 43/2023](https://cms.law/en/int/legal-updates/uae-introduces-new-maritime-law-to-boost-shipping-industry)

The two full research reports, about 130 sources between them, are kept in this session and can be sent on request.
