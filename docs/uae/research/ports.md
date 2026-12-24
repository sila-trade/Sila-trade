# Sila and the UAE's non-Dubai, non-Abu Dhabi ports: operators, systems, 2026 pains, and how to approach them (late Dec 2026)

Numbers in brackets point to the Sources list. "Unconfirmed" means I found no primary source.

## Bottom line

- **Only two UAE gateways sit outside Hormuz: Khor Fakkan (Sharjah) and Fujairah.** RAK, Ajman and UAQ are on the Gulf side. Mina Saqr port calls ran at 57% of normal into October 2026 [46]. For the northern emirates, the 2026 story is cargo that lands on the east coast and has to be moved into their customs, not cargo arriving at their own quays [40][13].
- **The real 2026 pain is the move from quay to destination emirate, not the quay itself.** Transfers from Khor Fakkan or Fujairah to Jebel Ali, Sharjah or Abu Dhabi stretched from about 5 days to 12–15 [14]. Each destination emirate built its own bonded corridor with its own operator (DP World for Dubai, AD Ports/Noatum for Abu Dhabi, Hutchison for RAK), with different rules on seals, manifests and B/Ls [82][69][40].
- **No system carries one shipment file across emirates.** The federal layer covers pre-load risk (MPCI) and the exchange of declaration data between customs departments. It does not cover the bonded leg, delivery orders, charges or delivery to the consignee [93][63].
- **Incumbents already overlap with parts of Sila.** Gulftainer launched pre-arrival screening (UCI) and is building an AI platform with a wallet [8][2]. Fujairah is building the MarHub PCS with Endava [57], and RAK Ports has its own PCS [47]. 7X's ADEED platform adds LC finance in Abu Dhabi [78][79]. Pitch Sila as the neutral shipment file *between* these systems, not as another PCS.
- **Best federal wedge: the MPCI approved-intermediary model.** NAIC certifies private filing providers that compete with each other, and CargoX was the first [94][95]. Becoming a certified provider puts Sila into every one of the seven emirates under federal law.

---

## 1. Gulftainer: Khor Fakkan (KCT), Sharjah Container Terminal, Sajaa and Al Dhaid

**Ownership and strategy.** Gulftainer is a Sharjah-headquartered operator working under a "strategic partnership" with SPCFZA [2]. I did not verify its shareholding. In July 2026 it announced a US$2bn plan in four businesses: GT Ports, GT Logistics, GT Parks and GT Maritime [1][2]. The capacity path for KCT is 3.5m → 5m TEU, then 7m within 24 months and 10m within 36 months [3]. Weekly throughput rose from about 8,000 to about 65,000 TEU, and the target is 100,000 [3]. Daily truck moves went from about 100 to about 7,000 [16]. Drewry puts KCT's practical *gateway* capacity at only about 3–3.5m TEU, because the port was designed for transhipment [17]. The inland network is Sajaa (bonded, 90 km away, a record 150k TEU in one month, no rail link) and Al Dhaid. Together they plan 2.3m TEU/yr, and Gulftainer plans a link to Etihad Rail [17][18][2]. Gulftainer is also buying 1,000 trucks (450 by end-November 2026) [17].

**Systems and vendors.**
- Terminal operating system: MACH, implemented with TCS. ERP: SAP, now moving to RISE with SAP [4][5].
- Customer portal: tos.gulftainer.com. All local charges are paid there [10].
- Payments run through an eServices platform powered by Qwiik [6].
- February 2026: a reported partnership with UnifyApps for AI agents (headline only; details unconfirmed) [7].
- Listed technology partners: SAP, Oracle, Microsoft, AWS, CargoWise and TCS [19].
- The July strategy describes an "AI-powered" platform with supply-chain management, self-service, visibility, payments and "one of the region's first" logistics wallets. No vendor is named [2].

**UAE Cargo Intelligence (UCI).** UCI launched on 23 March 2026. Lines must file a full manifest, including the 12-digit HS code and the consignee's name, email and phone, within 2 hours of leaving the last port. Gulftainer can refuse a berth or handling if the manifest is late or inaccurate [8]. UCI is a terminal-run pre-arrival risk desk, so it overlaps directly with Sila's module.

**Fees that show where documents turn into revenue (KCT tariff, 1 June 2026)** [9]:
- E-token: AED 25 per truck, online only. Penalties of AED 100–1,000 apply for trucks that arrive without a valid token or a pre-gate lift order from the marshalling yard.
- Document processing: AED 60 per document.
- DO-validity monitoring: AED 16.
- Container release: AED 10.5.
- Infrastructure fee: AED 25–50 per TEU.

**Pains in 2026.**
- Yard density: containers are being moved to ICD Sajaa.
- Some carriers run "double-bonded" moves (Khor Fakkan to Sajaa, then on to Jebel Ali or Abu Dhabi) [13].
- Waits at anchor averaged 7.25 days at end-October [14].
- Truck waiting times are long [13]. Hauliers were scarce all year [17].
- Gulftainer asked clearing agents to set up desks physically inside Khor Fakkan to speed up documentation [GT-CA].
- From 15 December 2026, cargo for Ajman must terminate at Khor Fakkan and clear in Sharjah. Inland delivery to Ajman is excluded (per Gulftainer advisory GT/26/036, reported by Maersk) [13].

**Customs interface.** Sharjah Customs runs counters at KCT, SICD, Sajaa and SCT. A bill of entry can be filed at any of them, wherever the box physically sits. Municipality inspection is on site 24/7, and clearing runs through SILS [10]. Gulftainer's import guide covers local clearance, bonded off-dock moves and bonded corridor cargo [11].

**Implication.** Gulftainer is a natural *partner* but also a potential *competitor*: it owns the UCI data and is building a wallet. The angle Sila can offer is consignee-side document quality feeding UCI, plus one cross-emirate file for the bonded legs onward from Sajaa. Charge visibility (e-tokens, storage, haulage) would map into Sila's who-owes-what ledger.

## 2. SPCFZA: Sharjah Ports, Customs and Free Zones Authority

**Mandate.** Decree-Law No. 5 of 2020 turned the Seaports and Customs Department into SPCFZA. It runs ports, customs, free zones and border crossings, and is chaired by Sheikh Khaled bin Abdullah Al Qasimi [21].

**Assets.**
- Ports: Port Khalid, Khor Fakkan and Hamriyah [22].
- Free zones: Hamriyah (HFZA) and SAIF [29].
- The Oman corridor through the Khatmat Malaha and Al Madam crossings [28].

**Systems.**
- **SILS** is Sharjah's online customs and port system. Shipping agents use it to file voyages for all three ports (free of charge) [22] and to file manifests covering all B/Ls [23]. It also handles DO issuance to customers [24], B/L sharing between agents with container-level validity dates [25], and bills of entry. Users need an agent or importer code (AED 125 new, AED 25 renewal) [10]. The SILS vendor is unconfirmed.
- In 2024 SPCFZA's chairman told the Consultative Council it was pushing AI and digitisation across its services [30]. A reported "single window" project for customs services is unconfirmed.
- Sharjah adopted a Digital Transformation Strategy for 2026–2028 [33].
- HFZA is piloting an Integrated Compliance Management System that automates inspections, and its digital twin won an award at GITEX 2026 [31].

**2026 moves.** The Sharjah–Oman integrated corridor went live on 14 May 2026. It offers fast-track lanes, pre-processed data, clearance at the border crossing and real-time data exchange with Oman Customs [26]. It moved Dh1.7bn of cargo on 34,000+ truck trips in its first three months, with cargo value up 66% [27]. Corridor trucks are also exempt from Sharjah toll gates [28]. In November, SPCFZA pitched "integrated transport, customs, warehousing and distribution" to ASEAN forwarders [29].

**Pains.**
- Khor Fakkan is now the national gateway, but the inland legs to other emirates run under *their* customs rules [13][69][82].
- Sharjah is also absorbing clearance work for Ajman [13].
- Corridor data exchange is bilateral with Oman. Nothing comparable links Sharjah with Dubai or Abu Dhabi customs (unconfirmed absence).

**Implication.** SPCFZA is the strongest *government* customer for analytics plus a cross-emirate file, built on top of SILS rather than in place of it. The pitch: what lands in Sharjah, where it clears, how long each leg takes, duty collected versus cargo bonded out, and corridor performance. Approach routes: SPCFZA leadership (its Director of Ports and Border Points Affairs publicly co-owns the Khor Fakkan plan with Gulftainer [2]) and the Sharjah Digital Department's programmes, such as its Agentic AI Challenge with Microsoft and Inception42 [32].

## 3. Hutchison Ports UAE: RAK (Saqr container terminal), Ajman and UAQ

**Concessions.**
- **RAK:** 25-year concession from 2017 [34]; container services extended to 2037 [35].
- **Ajman:** HAJT has run the container terminal since 2012. In June 2025 Hutchison and Ajman's Department of Ports and Customs signed an MoU for an AED 1bn co-funded upgrade, a 15-year operating concession and "AI-powered" port programmes [36].
- **UAQ:** Ahmed bin Rashid Port since November 2017 [37].

**Systems.** Hutchison's group-wide terminal system is its in-house **nGen** [38], with an AI layer called "Veronica" [39]. Whether nGen runs at the UAE terminals is unconfirmed. IT decisions are probably made at group level (inference).

**2026 role.** All three terminals are inside Hormuz. Their value in 2026 is as bonded *destinations*.
- **RAK:** under RAK Customs Circular 3/2026, FCL boxes from Khor Fakkan or Fujairah move in bond with no paperwork or deposit at the discharge port, and clear at Hutchison Ports RAK. Hutchison or the line arranges the move, but Hutchison does not clear cargo. LCL is excluded. The line must be told 24 hours before arrival to change the place of delivery. A transfer from Jebel Ali needs a B/L amendment and is "extremely difficult" [40].
- **Oman cargo:** Circular 4/2026 uses a broker's documentary guarantee instead of a cash deposit [40].
- **Ajman:** as of 15 December, Ajman-bound cargo landing at Khor Fakkan clears in Sharjah [13].

**Ajman and UAQ customs.**
- Ajman runs **Enjaz** by Webb Fontaine, with AI-assisted HS classification and business intelligence [42]. In December 2026 it showcased its "Suhail" assistant and a smart HS tool [43]. In 2022 ICP discussed linking Ajman to federal systems, including a national truck and shipment tracking system [92].
- UAQ's Ports, Customs and Free Zone Corporation: systems unconfirmed.

**Implication (assessment).** Hutchison is unlikely to buy a platform, since it has its own group tools. It does benefit when bonded files arrive clean, with the B/L place of delivery, DO and declaration ready before the truck leaves the east coast. Sila's value goes to the RAK, Ajman and UAQ *customs* departments (visibility on inbound bonded cargo) and to importers. Treat Hutchison as a *partner and integration point*, approached locally through the RAK terminal and RAKEZ, which already coordinates the bonded flow [40]. AD Ports and Hutchison have had a strategic MoU since 2022 [44].

## 4. RAK Ports (government; Saqr bulk) and RAK Customs

**Profile.**
- Government owned. Runs Saqr, RAK Port, Al Jazeera and Al Jeer ports plus RAK Maritime City free zone [RAKP].
- About 85m tonnes a year, mainly aggregates, limestone, cement and clinker. There are 47 berths [45].
- **Saqr 2.0** (US$1bn, project cargo, liquid bulk, ship recycling): phase 1 slipped to late 2028, and capacity rises to about 150m tonnes. The CCO says the conflict has had "little effect" on the build [45]. There is a project-cargo MoU with APT Global [53].

**Systems.**
- A "fully integrated digitisation programme": a Port Operations System backed by a single-window PCS for all service requests, an online gate-pass system, and dynamic under-keel clearance [47].
- PCS vendor reported as Envision (unconfirmed) [48].
- Member of IPCSA since 2023. The INBISCO HSEQ suite plugs into the PCS by API [49].
- **RAK Customs** runs the "Al Saqr" system: e-manifest for sea centres at AED 100 per vessel registration (Notice 11/2025) [50], electronic document upload (Notice 17) [51], and Saqr export centres added under Notice 8/2026 [40].
- Abu Dhabi Customs and RAK Customs signed an integration MoU at GITEX 2025 [52].

**Pains.** Port calls are down because Saqr is inside Hormuz [46]. Dredger access was disrupted [45]. Inbound container cargo now arrives over land and in bond from the east coast [40].

**Implication.** RAK Ports runs its own PCS, so offering Sila as a PCS would compete with it. The fit is project-cargo files for Saqr 2.0: multi-party documents, permits, inspection planning and LC-backed EPC shipments. RAK Customs is the better *government* buyer for inbound-bonded analytics. Approach RAK Ports' commercial team, RAK Customs (Director of Customs Affairs) and RAKEZ.

## 5. Fujairah: Fujairah Ports Authority, Port of Fujairah, FOIZ, Fujairah Customs, and DP World's planned terminals

**Fujairah Ports Authority (FPA).** Created by Emiri Decree No. 2 of 2026 (June) as an independent public body, amending the 1984 Port of Fujairah decree [55]. It is chaired by Sheikh Saleh bin Mohamed Al Sharqi, with Capt. Mousa Murad as Managing Director [54]. On 22 July FPA agreed *in principle* to a 50-year DP World concession for two terminals:
- Al Rugaylat: up to 2.5m TEU, 1.7m tonnes general cargo, 190k CEU.
- Dibba: 3.6m tonnes general cargo.

The terminals will be linked to Jebel Ali and integrated with Jafza, with 24–30 months of construction [54]. MEED said that as of August no binding agreement had been signed [56].

**Port of Fujairah.** About 120m tonnes a year, 5,000 port calls and 12,000+ anchorage calls [57]. **MarHub**, a PCS built by Endava, is a five-year programme in six modules covering vessel calls, dry and liquid bulk, gate passes and analytics. It is API-first and hosted on Azure UAE. Phase 1 was due in Q4 2025; go-live is unconfirmed [57].

**FOIZ.** Landlord and regulator for about 70m barrels of storage [61]. It has been hit by repeated drone attacks in 2026 [62].

**Fujairah Customs.** The first local customs department linked to ICP's federal platform (2022) [63]. Customs Notice 9/2026, as cited by RAKEZ (issuing authority not stated), sets Fujairah export manifests at 96 hours before ETA and a gate-in window of 24 to 12 hours before departure [40].

**Pains in 2026.**
- Fujairah is "regularly" taking container ships for the first time, and dozens of trucks queue at the gate [16].
- Container ships waited an average of 8.86 days at end-October [14].
- Fujairah accounted for 28% of waiting bulk carriers in November [60].
- Full boxes bound for Jebel Ali are being shifted to the Al Hayl off-dock yard, with the extra cost charged to the merchant [13].
- Dangerous goods need authority approval [13].

**Implication.** FPA is new and regulates a *multi-operator* port: AD Ports' Fujairah Terminals, DP World's planned terminals, Port of Fujairah's own berths and FOIZ. Each brings a different system: ATLP, Dubai Trade and MarHub. That makes FPA the best candidate for a *neutral* cargo and customs data layer and for regulator analytics, alongside MarHub (which is vessel- and bulk-centric) rather than replacing it. Approach FPA's Managing Director's office, with Endava as a possible integration partner. Expect DP World to push Dubai Trade onto its future terminals.

## 6. AD Ports: Fujairah Terminals (on ATLP)

**Profile.**
- 35-year concession since 2017 [64]. Fujairah joined ATLP in 2021 [65].
- Container capacity in Fujairah: 720k TEU [66].
- AD Ports' UAE container volume fell 65% in Q2 2026 [67].
- By April it had moved 54,000 TEU through Fujairah and Khor Fakkan, using 800 trucks and four daily Etihad Rail trips, plus "new freight management platforms" [68].

**Bonded rules (FAQ) [69].**
- From Fujairah Terminals, bonded movement to Khalifa Port starts automatically. From Khor Fakkan it must be requested through the line.
- Noatum runs the trucks (and the rail leg from Fujairah).
- Fujairah Terminals seals containers; Khor Fakkan does not.
- A one-time manifest is filed at the discharge port.
- Clearance is with Abu Dhabi Customs only, using the consignee's Abu Dhabi licence and importer code.

**Other context.**
- A bonded rail corridor MoU (October 2025) brings together Etihad Rail, AD Customs, Fujairah Customs, AD Ports and Noatum [70]. A Fujairah–ICAD rail service has run three times a week since September 2026, with clearance at ICAD [71].
- ATLP handles more than 70% of Abu Dhabi clearances [72].
- AD Customs launched CustomsGX at GITEX 2026 [77].

**Implication.** This is a *competitor ecosystem* (ATLP/Maqta is an exportable PCS, see §9). Sila should integrate as a data source for importers whose cargo is not destined for Abu Dhabi, rather than sell to AD Ports.

## 7. Etihad Rail Freight

In nine days in March 2026 Etihad Rail ran 100+ trains carrying 459k tonnes and 7,900 containers, and added services to the Al Ghail dry-port terminal [80]. Its digital booking and tracking platform has been built with Transportr since 2021 [81]. There is no rail link yet to Khor Fakkan or Sajaa [17]. **Implication:** a *partner*, because its bonded corridors need the same shared file (manifest, seal, guarantee, destination customs) [70]. It is not a priority customer.

## 8. Sharjah and RAK airport cargo

Sharjah handled 204k tonnes in 2025, including 16,770 tonnes of sea-air [113]. Air DO requests flow automatically from Sharjah Customs to Sharjah Aviation Services [SHJ-DO]. I found nothing on RAK airport cargo for 2026. Both are low priority.

---

## 9. Port community system benchmark

| System | Owner / model | How it is paid for | Lesson for Sila |
|---|---|---|---|
| **Portbase (NL)** | Not-for-profit, owned by the Rotterdam and Amsterdam port authorities [100] | Shareholders fund the infrastructure. Users pay per service on a cost-recovery basis: "Basic" (transaction fee only) or "Basic Plus" (monthly fee + transactions), plus a one-time €249.50 connection fee. Prices are set in user working groups [99] | Neutrality works when port owners subsidise the core and users co-design the prices. Reported savings: €245m a year [101] |
| **Dubai Trade (DP World)** | Port-owned single window; DP World's digital arm [88] | Since 2025, AED 100 per Digital DO on Trade+ for agents and forwarders, under Administrative Decision 2/2023, which *mandates* digital DOs through Dubai Trade [87]. 300m+ transactions since 2003 [89] | A government mandate plus a per-DO fee makes the DO a toll booth. Sila cannot compete inside Dubai |
| **ATLP / Maqta (AD Ports)** | Port-owned; mandated by the Abu Dhabi Executive Council and supervised by ADDED [72][65] | Fee schedule not public (unconfirmed). Exports: Maqta Ayla JV in Aqaba (51% Maqta) [74], Pakistan Single Window partnership [73], Indra alliance for PCS and single windows [75], BigBear.ai on customs [76] | An emirate-level mandate gives scale. Exporting it abroad creates a direct competitor for Sila in third countries |
| **Kale Logistics** | Vendor that builds and operates for others: Oman's National PCS for MTCIT (2025, with Novel Muscat) [102]; Calogi for dnata in Dubai [105]; UPLIFT with India's forwarders' association [104] | Per-transaction and partner models; Calogi fees are published to registered users [CALOGI]. Public fee levels not found | Vendors win national PCS tenders, so Sila would compete with Kale on any "PCS" RFP |
| **Saudi FASAH / Tabadul** | ZATCA's national single window; Mawani–Tabadul MoU for a PCS [107] | Import service fee of 0.15% of goods value [108] | Ad-valorem fees are politically visible. Saudi Arabia cut them |
| **Oman Bayan / ASYAD** | Bayan is the ROP customs single window; ASYAD's 2017 PCS plan was designed to work with Bayan [103]; the NPCS has been run by MTCIT since 2025 [102] | Not public | National PCS ownership moved from the port group (ASYAD) to the ministry, so the regulator owns the PCS |
| **CrimsonLogic TradeNet (SG)** | PPP operator of the government single window [110] | S$0.21 messaging + S$2.08 processing per application, plus statutory fees (S$0.90 per permit; S$4.00 per CO) [109] | Low, flat, per-message fees under a long PPP keep adoption universal |
| **India PCS1x** | Indian Ports Association; implemented by Portall [112] | e-DO, e-invoice and e-payment are free to all users [111]. Users grew from 6,000 to 16,000+ in year one [112] | Free government-funded core drives adoption, and monetisation moves to value-added services |
| **MarHub (Fujairah)** / **RAK PCS** | Port-owned, vendor-built (Endava / Envision, the latter unconfirmed) [57][48] | Not public | Northern and eastern ports are buying their own PCSs. Integrate with them; don't duplicate them |

**Takeaways.**
1. Every UAE PCS is owned by a port or operator, and none is neutral *across* emirates.
2. Adoption follows mandates: Dubai's Decision 2/2023, the Abu Dhabi Executive Council, and Federal Law 52/2022 for MPCI.
3. The models that scale fund the core centrally and charge low per-message fees (Portbase, TradeNet, PCS1x).
4. MPCI's "approved intermediary" design is the template for a neutral layer: the authority sets the standard and many providers compete on user experience [95].

## 10. The cross-emirate gap

**Legal structure.** Customs law is federal: the GCC Common Customs Law, ratified by Federal Decree 15/2022 [91]. ICP owns policy, tariff and customs data [90]. *Execution* is local: each emirate's department clears goods at its own ports and borders and collects the duties [90][98]. I found no published rule on how duties are shared between emirates (unconfirmed). If duties stay with the emirate that clears the goods, each destination emirate has a reason to pull clearance home. That would explain why Dubai, Abu Dhabi and RAK each built their own corridor (my inference).

**What already exists:**
- **MPCI (NAIC/ICP).** Federal Law 52/2022; all seven emirates; house B/L due 24 hours and master B/L 6 hours before loading. Responses are Load, Do Not Load or Request for Information. Filing goes through certified intermediaries such as CargoX [93][94][95]. It is risk-only.
- **Federal–local customs link ("Emirates Customs Platform").** Exchanges declaration data. Fujairah was linked first, in 2022; the others were due on a schedule, and current status is unconfirmed [63]. A national truck and shipment tracking system was mentioned in 2022, with status unconfirmed [92].
- **Emirate pre-arrival systems.** Dubai's Maritime ACI has run at Jebel Ali since 4 November 2026 [86]. Dubai's Shahin e-seal tracking covers Dubai's entry points only [85]. Gulftainer runs UCI [8].
- **Bilateral bonded corridors**, each with different rules:
  - Dubai Notice 03/2026: DP World handles the manifest integration and the B/L must show Jebel Ali [82]. Notice 5/2026 extended transit declarations to 90 days [83].
  - Abu Dhabi: Fujairah seals, Khor Fakkan doesn't, Noatum moves the boxes [69].
  - RAK: Circular 3/2026 [40].
  - Ajman: cargo now clears in Sharjah [13].
  - Sharjah: the Oman corridor [26].
- **MoEI Maritime Bundle.** Launched December 2025: 28 services and 62 partners, including the Ajman, RAK and Fujairah ports. It is vessel-side; MoEI says commercial vessels currently face 365 procedures, 552 data fields and 117 documents [96]. A National Maritime Single Window is also planned [97].

**What's missing.** No single record follows a box from east-coast discharge, through Sharjah or Fujairah port and customs, bonded transit (seal, guarantee, transit declaration), destination customs and the inland depot, to the consignee. Nothing combines the DO, the charges owed to each party (terminal, haulier, off-dock yard, line, customs) and the status of each document. The evidence:
- Transit times grew from about 5 to 12–15 days [14].
- Carriers run double-bonded moves [13].
- B/L amendments are required [40][82].
- Phytosanitary certificates are tied to the original destination [15].
- Clearing agents were asked to move into the port [GT-CA].

**Who could own it.** ICP/NAIC is the most natural owner: it has the legal reach and already runs an open-intermediary model. MoEI's work is vessel-centric. Any operator (DP World, AD Ports, Gulftainer) would be seen as non-neutral by the other emirates. That leaves room for a certified neutral private layer. **Sila's play:** get MPCI certification, then extend the same file through the bonded leg and destination clearance, with read access for origin and destination customs and analytics for each emirate.

---

## 11. Summary table

| Operator | Systems & vendors | Top pains 2026 | What Sila offers them | Partner / customer / competitor | How to approach |
|---|---|---|---|---|---|
| **Gulftainer** (KCT, SCT, Sajaa, Al Dhaid) | MACH TOS (TCS), SAP/RISE, tos.gulftainer.com, Qwiik payments, UCI screening, AI platform + wallet planned, UnifyApps (reported) [4][5][6][7][8][2] | Yard density; vessels wait 7+ days; truck queues; haulier shortage; KCT→Sajaa→JA/AUH double-bonded moves; agents needed on site [14][13][17][GT-CA] | Clean consignee and HS data upstream into UCI; bonded-leg file with DO, seals and charges; inland (Sajaa/Al Dhaid) visibility | **Partner, with competitor risk** (UCI, wallet) | Group CEO / digital office. Position as an integration, not a replacement. Commercial pilot on one bonded lane (KCT→RAK or KCT→Abu Dhabi) |
| **SPCFZA / Sharjah Customs** | SILS (voyage, manifest, DO, BOE), Sharjah Customs e-portal; vendor unconfirmed [22][23][24] | National gateway load; clearing for Ajman; inland legs governed by other emirates' rules [13][69] | Government analytics (landed vs cleared vs bonded out, leg times, duty); cross-emirate file on top of SILS; corridor performance | **Customer** (government) | Chairman's office / Ports & Border Points Affairs; Sharjah Digital Department challenges; GITEX Sharjah pavilion [32] |
| **Hutchison Ports UAE** (RAK, Ajman, UAQ) | nGen (in-house), Veronica AI; UAE deployment unconfirmed [38][39] | Inside Hormuz; dependence on east-coast bonded inflow; Ajman cargo diverted to Sharjah clearance [40][13] | Pre-cleared bonded files arriving at the gate; B/L place-of-delivery and DO handled before the truck leaves | **Partner** (integration point), not a buyer | Local terminal management with RAKEZ; group IT is out of reach |
| **Ajman DPC / UAQ PCFZC** | Enjaz (Webb Fontaine), Suhail AI [42][43]; UAQ unconfirmed | Losing clearance of Khor Fakkan–landed cargo to Sharjah [13] | Bonded-inbound visibility; case for clearing at the destination emirate; analytics | **Customer** (government) | DPC leadership; build on the ICP linkage talks [92] |
| **RAK Ports + RAK Customs** | Port Ops System + PCS (Envision, unconfirmed); Al Saqr customs system [47][48][50] | Port calls 57% of normal; Saqr 2.0 slipped to 2028 [46][45] | Project-cargo document and permit files for Saqr 2.0; bonded-inbound analytics for RAK Customs | **Customer** (RAK Customs); RAK Ports is a **competitor** if Sila is pitched as a PCS | RAK Ports commercial team (CCO); RAK Customs Director of Customs Affairs; RAKEZ [40][45] |
| **Fujairah Ports Authority** | New regulator; ATLP (AD Ports), MarHub (Endava), Dubai Trade (DP World, planned) on the same coast [54][57][65] | Container ships waiting 8.86 days; bulker queues; gate truck queues; Al Hayl overflow [14][60][16][13] | Neutral cargo and customs data layer across operators; regulator analytics | **Customer** (top new-entity target) | MD's office; offer to work alongside MarHub; time it with the DP World concession |
| **Port of Fujairah / FOIZ** | MarHub PCS (Endava, go-live unconfirmed); FOIZ landlord services [57][61] | Security incidents; berth waits [62][16] | Liquid and dry bulk document files, LC/collection on cargo documents | **Partner** (integrate with MarHub) | Deputy MD / digital programme; Endava as integration partner |
| **AD Ports – Fujairah Terminals** | ATLP / Maqta, Noatum, Etihad Rail [65][69][70] | Small terminal (720k TEU) under diverted volume [66] | Little; they have their own stack | **Competitor** | Integrate via ATLP for Abu Dhabi-bound files; don't sell to them |
| **DP World (Fujairah, planned)** | Dubai Trade / Trade+ (AED 100 per DDO) [87] | Jebel Ali −90% in Q2 [114] | Nothing | **Competitor** | Avoid |
| **Etihad Rail Freight** | Transportr platform [81]; bonded rail corridor [70] | No rail link to Khor Fakkan or Sajaa yet [17] | Shared file for bonded rail legs | **Partner** | Etihad Rail Freight commercial team |
| **ICP / NAIC** (federal) | MPCI, Emirates Customs Platform [93][63] | Linking local customs systems; no data on the bonded leg | A certified MPCI intermediary extended to the inter-emirate leg | **Regulator / channel** | Apply for NAIC certification (process unconfirmed); CargoX is the precedent [94] |
| **Sharjah / RAK airports** | Sharjah Customs → SAS DO flow [SHJ-DO] | Not established | Sea-air files later | Low priority | Later |

---

## Sources

[1] https://www.worldcargonews.com/news/2026/08/gulftainer-targets-10m-teu-at-khorfakkan/
[2] https://www.zawya.com/en/press-release/companies-news/gulftainer-unveils-global-trade-infrastructure-strategy-to-build-one-of-the-middle-easts-largest-integrated-logistics-ecosystems-s95dmsus
[3] https://www.thenationalnews.com/business/energy/2026/07/07/khor-fakkan-port-terminal-capacity-to-be-doubled-amid-hormuz-disruption/
[4] https://www.gulftainer.com/?p=7219
[5] https://www.hellenicshippingnews.com/?p=1025075
[6] https://container-news.com/gulftainer-partners-with-qwiik-to-launch-digital-payments-platform/
[7] https://smartmaritimenetwork.com/2026/02/02/gulftainer-partners-with-unifyapps-to-build-digital-ecosystem/
[8] https://www.gulftainer.com/wp-content/uploads/2026/03/07_GT-Advisory_UCI_1.3.pdf
[9] https://www.gulftainer.com/brochure/GulftainerKCT_01June2026.pdf
[10] https://www.gulftainer.com/wp-content/uploads/2026/07/Sharjah-Customs.pdf
[11] https://www.gulftainer.com/wp-content/uploads/2026/06/NewImportProcess.pdf
[GT-CA] https://www.gulftainer.com/wp-content/uploads/2026/03/06_AdvisorytoCA.pdf
[13] https://www.maersk.com/news/articles/2026/12/23/middle-east-operational-update-57
[14] https://mykn.kuehne-nagel.com/news/article/uae-port-congestion-intensifies-as-delays
[15] https://mykn.kuehne-nagel.com/news/article/gulf-import-flows-rerouted-as-hormuz-closure
[16] https://gcaptain.com/gulfs-fragile-trade-lifeline-hangs-on-two-eastern-uae-ports/
[17] https://enterpriseam.com/infrastructure/2026/11/09/gulftainer-adds-1k-trucks-and-100k-sqm-logistics-park-to-khorfakkan-expansion/
[18] https://www.wam.ae/en/article/c0qkni5-sajaa-logistics-complex-emerges-srategic-hub-with
[19] https://www.gulftainer.com/partnerships/
[21] https://agsiw.org/barometer/sharjahs-ruler-issues-a-decree-law-establishing-the-sharjah-seaport-customs-free-zones-authority ; https://sharjahcustoms.gov.ae/en/history
[22] https://portal.sharjahcustoms.gov.ae/en/custom-pages/voyage-management
[23] https://portal.sharjahcustoms.gov.ae/en/custom-pages/manifest-management
[24] https://sharjahcustoms.gov.ae/en/issuedeliveryorder
[25] https://www.sharjahcustoms.gov.ae/en/billofladingnoc
[26] https://www.gulftoday.ae/business/2026/05/17/sharjah-sets-up-integrated-logistics-corridor-with-oman-dispatches-first-shipments-from-port-khalid-to-sohar-port
[27] https://khaleejtimes.com/business/sharjah-oman-corridor-cargo-value-jumps-66-in-first-3-months
[28] https://www.sharjahcustoms.gov.ae/en/newsdetails/3116
[29] https://sharjah24.ae/en/Articles/2026/11/25/mm05
[30] https://www.lexis.ae/2024/11/22/sharjah-scc-discusses-sharjah-ports-customs-free-zones/
[31] https://www.zawya.com/en/press-release/government-news/hamriyah-free-zones-digital-twin-wins-best-participating-project-award-at-gitex-global-2026-2940257
[32] https://www.wam.ae/en/article/17kiir7-ten-teams-develop-agentic-solutions-for-sharjah
[33] https://gulfnews.com/uae/sharjah-executive-council-declares-emirate-child-and-family-friendly-launches-digital-transformation-strategy-1.500359360
[34] https://gulfnews.com/business/hutchison-ports-signs-25-year-port-concession-with-uaes-ras-al-khaimah-1.2119749
[35] https://www.rakmediaoffice.ae/en/?p=12800
[36] https://enterpriseam.com/uae/2025/06/02/hong-kong-based-hph-ajman-port-and-customs-to-invest-aed-1-bn-into-port-revamp/?nb=1
[37] https://www.hutchisonportsuaq.com/
[38] https://hutchisonports.com/innovation/technology/
[39] https://hutchisonports.com/wp-content/uploads/2024/01/OPPORTUNITY-Issue-18-6.pdf
[40] https://rakez.com/en/logistics-support-advisory
[42] https://webbfontaine.com/success-stories/ajman/customs-management-system
[43] https://www.wam.ae/en/article/c3s4ec2-ajman-department-port-and-customs-showcases-ai
[44] https://www.adportsgroup.com/en/news-and-media/2022/08/02/ad-ports-group-and-hutchison-ports-ink-mou-to-form-strategic-partnership
[45] https://breakbulk.com/articles/rak-ports-advances-saqr-20-gulf-tension
[46] https://hormuz.now/ports/mina-saqr
[47] https://gulfnews.com/business/one-of-the-most-modern-and-fastest-growing-port-groups-in-the-middle-east-1.1630370056918
[48] https://issuu.com/proactivepublications/docs/rak_ports/s/22143154
[49] https://sustainableworldports.org/project/rak-ports-elevating-hseq-performance-through-integrated-digital-intelligence ; https://ec2-18-196-99-168.eu-central-1.compute.amazonaws.com/news/2023/03/15/rak-ports-joins-the-international-port-community-systems-association/
[50] https://rakcustoms.rak.ae/PublicationDocuments/2025-11.pdf
[51] https://rakcustoms.rak.ae/wp-content/uploads/Notice17.pdf
[52] https://www.adcustoms.gov.ae/Media-Centre/News/Abu-Dhabi-Customs-and-RAK-Customs-sign-agreement-during-GITEX-Global-2025
[53] https://www.rakports.ae/company-news-archive/rak-ports-secures-landmark-investment-from-apt-global-to-strengthen-project-cargo-ecosystem-driven-by-saqr-2-0/
[RAKP] https://www.rakports.ae/llms.txt
[54] https://mediaoffice.ae/en/news/2026/july/22-07/dp-world-to-expand-uae-gateway-network-with-new-fujairah-terminals
[55] https://www.wam.ae/en/article/c0scy6b-fujairah-rulers-establishes-fujairah-ports ; https://www.urdupoint.com/en/middle-east/fujairah-rulers-establishes-fujairah-ports-au-2205615.html
[56] https://guest.meed.com/dp-world-to-develop-two-new-terminals-in-fujairah/
[57] https://fujairahport.ae/wp-content/uploads/2025/06/Digital_transformation_2025.pdf ; https://www.endava.com/who-we-are/newsroom/port-of-fujairah-embarks-on-5-year-digital-transformation-with-endava-endava
[60] https://cyprusshippingnews.com/2026/11/02/gulf-congestion-rises-as-fujairah-takes-28-of-waiting-bulkers/
[61] https://foiz.gov.ae/
[62] https://www.meed.com/fujairah-oil-hub-targeted-in-fresh-drone-strike
[63] https://icp.gov.ae/en/media-center/identity-and-citizenship-completes-linking-fujairah-customs-with-the-emirates-customs-platform/
[64] https://gulfbusiness.com/en/2017/transport/abu-dhabi-ports-seals-35-year-concession-manage-expand-port-fujairah
[65] https://www.fujairahterminals.ae/?p=1686
[66] https://adportsgroup.com/wp-content/uploads/sites/38/2026/11/AD-Ports-Group-Q3-2026-MDA-English.pdf
[67] https://www.worldcargonews.com/news/2026/08/ad-ports-uae-port-volumes-fall-65-amid-hormuz-disruption/
[68] https://www.adportsgroup.com/en/news-and-media/2026/04/16/ad-ports-group-leverages-integrated-logistics-network-to-ensure-trade-resilience
[69] https://wpvip.adportsgroup.com/adports/?p=223
[70] https://www.adportsgroup.com/en/news-and-media/2025/10/01/new-customs-corridor-to-connect-khalifa-port-and-fujairah-terminals
[71] https://www.railfreight.com/railfreight/2026/09/25/uae-launches-abu-dhabi-fujairah-rail-freight-service/
[72] https://mediaoffice.abudhabi/en/technology/maqta-gateway-to-further-simplify-digital-trade-via-advanced-trade-and-logistics-platform
[73] https://www.adportsgroup.com/en/news-and-media/2025/03/13/maqta-technologies-group-signs-strategic-partnership-agreement-with-pakistan-single-window
[74] https://gulfbusiness.com/en/2024/abu-dhabi/ad-ports-to-digitalise-aqaba-port-operations
[75] https://www.eyeofriyadh.com/news/details/maqta-technologies-group-indra-group-to-develop-solutions-for-smart-ports
[76] https://www.wam.ae/en/article/bygetv7-ports-group-bigbearai-announce-partnership
[77] https://www.mediaoffice.abudhabi/en/technology/abu-dhabi-advances-ai-enabled-trade-ecosystem-with-launch-of-customsgx-at-gitex-global-2026/
[78] https://www.mediaoffice.abudhabi/en/economy/7x-and-abu-dhabi-government-entities-partner-to-launch-adeed-platform-to-strengthen-supply-chain-continuity-and-trade-facilitation/
[79] https://www.wam.ae/en/article/c0botqk-expands-‘adeed’-strengthen-uae’s-supply-chain
[80] https://www.khaleejtimes.com/uae/transport/etihad-rail-keeps-uae-supply-moving-regional-disruptions
[81] https://corporate.etihadrail.ae/en/newsroom/press/etihad-rail-collaborates-with-transportr-to-develop-integrated-digital-logistics-services
[82] https://www.tamimi.com/news/uae-bonded-trucking-to-jebel-ali-via-khorfakkan-fujairah/
[83] https://www.dubaicustoms.gov.ae/en/PoliciesAndNotices/Notices/CN5_2026.pdf
[84] https://prod.mediaoffice.ae/en/news/2026/may/17-05/dubai-customs-green-corridor-secures-trade-flows-amid-sea-lane-disruptions
[85] https://www.mediaoffice.ae/en/news/2026/may/23-05/dubai-customs-boosts-economic-security-and-trade-continuity-through-shahin
[86] https://www.khaleejtimes.com/business/dubai-customs-implements-advance-cargo-information-system-at-jebel-ali-port
[87] https://eascpcd.maersk.com/news/articles/2025/07/17/new-digital-delivery-order-fee-ddo-dubai-trade
[88] https://www.wam.ae/en/article/bhytnz4-dubai-trade-builds-next-generation-digital
[89] https://www.wam.ae/en/article/b1g1mhc-dubai-trade-platform-surpasses-300-million
[90] https://icp.gov.ae/en/overview-of-uae-customs-en/
[91] https://www.lexismiddleeast.com/pn/UnitedArabEmirates/Import-Export_and_Trade_Remedies/en
[92] https://icp.gov.ae/en/media-center/identity-and-nationality-discusses-linking-systems-and-securing-ports-with-ajman-customs
[93] https://www.maersk.com/news/articles/2025/07/21/uae-advance-cargo-manifest-implementation-operational-guidelines
[94] https://cargox.io/content-hub/cargox-first-certified-uae-mpci-provider
[95] https://www.unescap.org/sites/default/d8files/event-documents/CargoX_MPCI_for_Port_Optimization_Miha%20Lenic.pdf
[96] https://moei.gov.ae/en/media-center/news/18/12/2025/uae-redefines-the-future-of-international-maritime-navigation-with-the-launch-of-the-worlds-first ; https://moei.gov.ae/en/maritime-bundle
[97] https://moei.gov.ae/en/media-center/news/19/6/2025/national-maritime-navigation-center-to-strengthen-uaes-leadership-in-the-maritime-sector
[98] https://u.ae/en/information-and-services/finance-and-investment/taxation/clearing-the-customs-and-paying-customs-duty
[99] https://portbase.com/en/community-solutions/costs
[100] https://www.portbase.com/en/about-us/
[101] https://www.worldbank.org/en/topic/trade/publication/port-community-systems-driving-trade-in-the-21st-century
[102] https://kalelogistics.com/kale-logistics-solutions-to-develop-sultanate-of-omans-national-port-community-system/
[103] https://www.omanobserver.om/ampArticle/75548
[104] https://kalelogistics.com/uplift-multimodal-cargo-community-platform
[105] https://kalelogistics.com/dnata-chooses-kale-logistics-solutions-to-develop-the-next-generation-airport-cargo-community-e-commerce-platform-in-dubai
[CALOGI] https://www.dnata.com/en/cargo
[107] https://tankstorage.com/all-news/terminal-news/mawani-and-tabadul-sign-mou-to-develop-port-community-system/
[108] https://www.arabnews.com/node/2570542
[109] https://customs.gov.sg/files/Circular_09_2024_Ver_1.pdf
[110] https://www.customs.gov.sg/businesses/national-single-window/overview
[111] https://www.maritimegateway.com/indian-ports-association-launches-100-free-value-added-service-pcs-1x-einvoice-epayment-edo/
[112] https://jmbaxi.com/newsletter/issue-xxviii/port-community-system-pcs-1x-celebrating-one-year-of-success-in-the-new-digital-era.html
[113] https://www.wam.ae/en/article/byy9u0b-sharjah-airport-authority-showcases-cargo
[114] https://www.seatrade-maritime.com/ports-logistics/jebel-ali-volumes-plummet-90-1-in-second-quarter
[SHJ-DO] https://sharjahcustoms.gov.ae/en/requestfordeliveryorder
