# 06 — The customs product: Kuwait Pre-Arrival Programme, run on Sila

Written 2026-09-30, after confirming that customs deals are attainable. This is the product we put in front of Kuwait Customs (KGAC) and the other border agencies. It serves the north star (05) and moves its stage 2 forward to run alongside stage 1.

---

## 1. The promise

**Verified trade data before the goods arrive, for every mode, without replacing MicroClear.**

### The insight
Customs already requires supporting documents to be uploaded electronically (Customs Instruction 50/2003 Art. 17, amended July 2018; note 14 §1.3). What arrives today are unverifiable scans, uploaded by the broker at declaration time. **Sila makes the same documents verified, structured and early.**

---

## 2. Customs' problems (from notes 13 and 14)

| Problem | Evidence |
|---|---|
| No advance data for most imports | Pre-arrival exists only for land imports (Instruction 24/2026, May 2026). The sea manifest is due 36 hours *after* the ship arrives (GCC Common Customs Law Art. 30(e)). No sea advance-manifest rule. |
| Crisis load on the land borders | After Hormuz closed (28 Feb 2026), imports moved overland through Saudi Arabia; KGAC ran emergency plans with rerouting and round-the-clock field teams; KPA coordinated with MOH, PAFN, PAI and EPA to speed clearance. |
| Documents officers can't verify | Certificates of origin, invoices and permits arrive as scans. Fake certificates, undervaluation and duplicate invoices are revenue and trade-based money-laundering risks, while Kuwait is in FATF follow-up (2024 evaluation: low effectiveness on 4 of 11 outcomes). |
| Agencies see shipments late | MicroClear routes declarations to 18 agencies (Cabinet Resolution 73/2015), but only once the declaration exists. |
| A legacy core with a contract ending ~2030 | MicroClear under the GCS build-operate-transfer contract since 2005; web portals that required Internet Explorer as late as 2022; no public API. |
| International commitments | Pre-arrival processing (WTO Trade Facilitation Agreement Art. 7.1) and advance electronic information (WCO SAFE Framework) are standard expectations for a modern customs service. |

---

## 3. How it works

1. **Expected shipment registered.** The importer or broker registers it in Sila (later, customs can issue a Kuwait pre-arrival ID, as Egypt's ACID). The exporter abroad receives a link or email.
2. **Documents sent the easy way.** The exporter or forwarder sends by email, portal, API or CargoWise. Sila reads and classifies them, cross-checks them, fingerprints them and has them signed by a verified company.
3. **Pre-arrival pack to customs and agencies.** Days before arrival, officers see the verified pack in Sila Customs. They screen risk, request information, pre-assign a green, yellow or red lane, and agencies issue permits before arrival.
4. **Declaration pre-filled.** The broker files in MicroClear from the verified data, with the lane decision attached (and, once a data channel is agreed with KGAC/GCS, delivered directly).
5. **Arrival.** Green-lane release, an electronic delivery order from the shipping agent, then a gate or border slot.
6. **After release.** A tamper-evident record of every step supports post-clearance audit, and customs gets integrity analytics: value benchmarks by HS code and origin, suspicious issuers, duplicate invoices, discrepancy rates by lane.

---

## 4. Value across the chain

| Who | What they get |
|---|---|
| **Customs (KGAC)** | Risk targeting before arrival; fewer inspections of clean cargo and a higher hit rate; protected duty revenue; fraud and trade-laundering detection; faster crisis response; a modernisation path that feeds MicroClear instead of fighting it; data hosted in Kuwait |
| **Other agencies** (food, health, environment, industry…) | See their regulated goods early; permits issued before arrival |
| **Customs brokers** | Pre-filled declarations; fewer rejections; their licensed role protected |
| **Importers** | Predictable release dates; less demurrage and truck waiting; green-lane status |
| **Foreign exporters and forwarders** | One simple way to send documents to Kuwait; fewer queries; faster payment against letters of credit |
| **Shipping agents and carriers** | Electronic delivery orders; fewer counter visits; data entered once |
| **Ports, terminals, land borders** | Arrivals known in advance for yard and gate planning; shorter truck queues at Nuwaiseeb and Salmi |
| **Banks** | Verified documents for trade finance; less fraud |
| **MOCI and KCCI** | Certificates of origin and legalisations become verifiable; forgeries stop working |
| **The state** | Supply-chain resilience; alignment with WTO and WCO pre-arrival standards; a stronger case in FATF follow-up; national trade data kept in Kuwait |

---

## 5. The deal shape

- **Incentive before mandate.** Launch a trusted pre-arrival lane that clears compliant shipments faster. Consider a requirement later, once the lane has proved itself.
- **One pilot lane first**, then expand by mode and origin. Candidates: air cargo at Kuwait International Airport (short cycle, measurable), the Nuwaiseeb land border (crisis relevance), or a Shuwaikh sea lane with willing carriers.
- **Agreed KPIs**, published: release time; share of shipments arriving pre-cleared; inspection hit rate; duty recovered from valuation corrections; truck waiting time at the border; demurrage avoided.
- **Money only after the fast lane exists.** A modest per-shipment fee that traders accept because it saves more than it costs (the Egypt pattern). Customs pays nothing, or a service fee for the desk and analytics.
- **Complement MicroClear and GCS.** Sila feeds MicroClear; a data channel with KGAC/GCS is part of the pilot plan, not a precondition.

---

## 6. Product names

| Product | For | Stage |
|---|---|---|
| **Sila Desk** | Customs brokers: intake, reading, checks, pre-filled declarations | 1 |
| **Sila Advance** | Exporters and forwarders: the pre-arrival channel to Kuwait | 1–2 |
| **Sila Customs** | KGAC and the other agencies: pre-arrival screening, lanes, permits, analytics (starts as the free zero-integration account, 05 §2) | 1–2 |
| **Sila Verify** | Anyone: public document verification by QR or fingerprint | 1 |
| **Sila Release** | Shipping agents, terminals, truckers: delivery orders, release, gate slots | 3 |

---

## 7. What the prototype should show

1. **Sila Customs:** reframe the government workspace as the pre-arrival programme desk. Lanes (green, yellow, red) are pre-assigned before arrival; decisions reference the MicroClear declaration; an agencies view handles permits; the analytics page shows the integrity brief.
2. **Sila Desk:** the fourth workspace, for brokers.
3. **Sila Advance:** a light exporter view with email-in, link invites and a status page.
