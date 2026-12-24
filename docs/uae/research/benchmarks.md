# Notes: benchmarks and integration report (24 Dec 2026), condensed for the strategy

## How UAE customs is layered

**Law**
- GCC Common Customs Law, ratified by Federal Decree 15/2022.
- ICP sets policy, the tariff and customs data. It absorbed the Federal Customs Authority (DL 1/2003) under DL 14/2021.
- 7 local departments run operations and collect duty.

**Emirates set their own procedures by notice, under Unified Customs Law Art. 30/32**
- Dubai Notice 19/2026: ACI.
- RAK Notice 11/2025: e-manifest.
- Abu Dhabi: 10 decisions in June 2026, including Decision 14/2026 on who may be declarant (PwC).

**Federal pipes**
- **Security:** NAIC MPCI / PLACI (DL 22/2018, Res 15/2019, Cabinet Res 23/2023). It "does not interfere" with local customs.
- **Tariff:** 12-digit, Cabinet Res 119/2024. ROW mainland imports Aug 2026–Jan 2027.

**Unifying the customs core has failed**
- 2019: all emirates agreed to adopt Mirsal.
- Abu Dhabi then built CustomsGX (Dec 2026) instead.
- Lesson: do not try to replace any customs core.

## MPCI technical facts (Business Spec Document v1.0, 15 Mar 2025; local copy naic/bsd.txt)

- **Messages:** UN/EDIFACT CUSCAR in; CONTRL and CUSRES out. CUSRES statuses: Assessment Complete, AC with Warning, RFI, DNL, Pending Sub-Filing, Expiry.
- **Portal:** NAIC's portal handles registration and monitoring only.
- **Who files:** "NAIC will depend on accredited technology service providers". Forwarders and NVOCCs must use one.
- **Becoming a TSP:** apply to mpci.inquiries@icp.gov.ae. Criteria are not published.
- **Certified TSPs:** CargoX (first, Mar 2025), CrimsonLogic, Trade Tech, ODeX. CrimsonLogic says onboarding takes about 2 weeks.
- **Deadlines:** house or direct BL 24h before loading; master BL 6h before.
- **Cascade rules:** a DNL on a house bill cascades to the master; an RFI on the master does not cascade down.
- **Fees:**
  - No government fee.
  - Carrier pass-through: CMA CGM US$35 per BL from 15 Jan 2027; RCL US$17 per BL from 16 Oct 2026.

## Integration notes

| System | What is known |
|---|---|
| Mirsal 2 | B2B web services for "eligible" high-volume partners |
| Dubai Trade+ | Digital delivery order AED 100 |
| ATLP | APIs exist for stakeholders; no public spec |
| SILS | Web manifest upload and BL entry; split BLs; importer code AED 125 / 25 |
| RAK Al Saqr | Vessel registration AED 100; declarations AED 70 (dutiable) / AED 80 (exempt) |
| Ajman Enjaz | Webb Fontaine |
| Fujairah, UAQ | Interfaces unknown |
| UAE PASS | OIDC login; PAdES/CAdES/XAdES signing; eSeal; SOAP verification; free service-provider agreement |
| MoF Peppol ASP | 2+ years of e-invoicing ops, ISO 27001 + ISO 22301, 90 working days. Partner with one instead of accrediting |
| ZAD, ECAS, MOCCAE, EDE, certificate of origin | Portals only, no APIs |
| DCSA | BL 3.0; PINT interop annex (CargoX, edoxOnline, TradeGo, WaveBL, eTEU) |
| Data models | WCO DM 4.2.0 (Jul 2025); ICC DSI KTDDE (36 documents, 189 elements) |
| Banks | MT7xx / eUCP 2.1 via Komgo or bank channels |
| haifin | Bank nodes only |

**Certifications**
- ISO 27001 and ISO 22301.
- UAE IA Standard v2.1 (Cyber Security Council, Nov 2025).
- Dubai: DESC ISR / CSP Security Standard.
- Abu Dhabi: ADISS.

## Benchmarks: fees, mandates, lessons

| Country / platform | Model and outcome | Lesson |
|---|---|---|
| Egypt ACI | Decision 38/2021; foreign exporter pays CargoX about US$160 per filing; 95% of declarations; release time 16–29 days → 3–9 days | Mandate naming an accredited gateway, paid by the foreign side, with a shipment key (ACID) |
| Saudi FASAH | Tabadul (Elm/PIF); 0.15% import fee (min SAR 15, max SAR 500); export fees scrapped | Legitimacy is the moat |
| Oman Bayan | CrimsonLogic; SLA engine: permit auto-issues after 24h, release if inspection hasn't started in 2h; 9 years to full manifests | SLAs are what governments value |
| Singapore TradeNet | Flat fees S$0.90 + S$0.21 + S$2.08 per permit; 9 certified front-end providers | Small flat fees, many front ends |
| Kenya | US$5–10 per transaction (state funding gaps) | — |
| Malaysia Dagang Net | Fined RM10.3m for exclusivity | Never lock out other software |
| EU ICS2 | One trader interface, national risk systems behind it, multiple filing | — |
| EU SWE | Data stays at source | The template for 7 emirates |
| Ghana (0.75% FOB), Nigeria (4% FOB, suspended) | Political backlash | Avoid ad valorem fees |
| TradeLens, we.trade, Marco Polo, Contour | All dead: no mandate, one-party ownership | — |

## Recommended architecture

- **Core:** one trader-facing core; a Sila File ID that links all references. Canonical data model: WCO DM 4.2 + KTDDE + DCSA BL 3.0.
- **Trust:** UAE PASS / eSeal, or a TDRA-licensed trust service provider.
- **Federal adapter:** an MPCI TSP module.
- **Emirate adapters:** one per customs system.
- **Agencies:** an agency SLA engine.
- **Carriers:** DCSA + PINT; receive eBL title rather than issue it at first.
- **Banks:** via Komgo / MT7xx.
- **Hosting:** in the UAE, split by emirate.

**Phases**
1. MPCI + core.
2. Northern-emirate adapters + agency SLAs.
3. Dubai and Abu Dhabi adapters (needs partnerships).
4. Banks + eBL.

## Route to mandate

1. Get on the accredited lists: NAIC TSP, UAE PASS service-provider agreement, partnership with a Peppol ASP.
2. Win emirate notices that accept Sila files as the pre-arrival or attachment source. Northern emirates first; offer the risk desk and SLA engine free to the department.
3. Federal: offer ICP's risk engine and restrictions platform validated files.

**Business model:** flat per-file fees on the private side, foreign exporters paying for submissions, banks paying for verified feeds, and the government side free.
