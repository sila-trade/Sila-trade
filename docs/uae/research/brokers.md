# Notes: how brokers and importers work in each emirate (24 Dec 2026), condensed

## Federal and GCC level (the same everywhere)

**Rules**
- GCC Common Customs Law.
- 12-digit tariff (Cabinet Res 119/2024).
- 5% duty plus 5% VAT.

**Fees**
- Federal fee base: Cabinet Res 45/2009 (Abu Dhabi Customs publishes it). Typical amounts:
  - declaration AED 70 (dutiable), AED 80 (exempt sea or land);
  - importer code AED 100 new, AED 25 renewal;
  - clearing company licence AED 700;
  - clearing-agent card AED 150 a year;
  - amend or cancel a declaration AED 25 each.

**Federal obligations**
- Unified National Number for customs users: Cabinet Res 62/2019 (confirmed). Codes are still issued per emirate in practice.
- MOFA invoice attestation: AED 150 for invoices of AED 10,000 or more, within 14 days, AED 500 fine. Exempt: free-zone discharge, GCC goods.
  - 1.45 million attestations in Jan–May 2026.
- MPCI is filed by carriers and forwarders, not brokers.
- VAT: reverse charge only if the customs code is linked to the importer's TRN. Otherwise the broker (registered as a TINCO) pays the VAT.

## Per emirate

### Dubai

**Importer setup**
- Business code via Dubai Trade: AED 120 new, AED 25 renewal, 1–3 days.
- Suspended after 6 months with no customs transaction.

**Broker setup**
- DED licence, plus a Dubai Customs licence for each broker representative.
- AED 50k guarantee (from 2009; may be outdated).

**Market**
- H1 2026: 271 new brokers and 9,365 new declarants.
- 21.15m declarations: the top 10 clients filed 19.4%; 142 AEO firms account for 40% of transactions.
- 89.4% of declarations are air, mostly express and e-commerce.

**Sea flow**
- MPCI → Dubai ACI → delivery order via Dubai Trade → bill of entry in Mirsal 2 → release (98% automatic) → MOFA attestation within 14 days → supporting documents within 30 days (AED 5 a day, maximum AED 300).

**Charges**
- DO AED 575 per BL; late-DO surcharge AED 330 (after day 10) / 660 (after day 21); free time 4 days.
- Broker fees:
  - Scan Global: AED 175 per document + bill of entry AED 120 + 2.5% duty outlay.
  - UPS: minimum AED 90 or 2.5%.
  - FedEx: 2% disbursement fee.
- Trucking from Jebel Ali: AED 1,100 to RAK, AED 1,300 to Fujairah.

**Systems**
- Mirsal 2 B2B only for high-volume companies with digital certificates.
- Broker software lacks direct Mirsal 2 filing (Shipmnts lists it as roadmap).
- Documents arrive by e-mail and WhatsApp.

**2026 measures**
- Notice 03: bonded transfer from Khor Fakkan or Fujairah to Jebel Ali.
- Notice 05: transit period 90 days.
- Notice 12: extensions on suspended-duty cases.
- Notices 14 and 15: duty instalments and an 80% cut in fines.
- Notice 18: free-zone proof of export in 45 days.
- 1.36m deposit refunds in H1 2026.
- Moving Dubai free-zone goods through Sharjah needs a Sharjah code plus a guarantee.

### Abu Dhabi

**Setup**
- Code via TAMM, AED 100 / 25. Codes are per emirate; keep the Abu Dhabi code even for east-coast arrivals.
- 10 customs decisions of 23 June 2026 cover who may act for importers (declarants).

**Khalifa Port flow (8 steps)**
- Upload BOE, DO, BL and packing list to ATLP → pay → book a delivery slot → e-mail transport details → **attend in person** for the delivery note → attend inspection if required.

**Systems**
- ATLP handles 70–80% of clearances.
- CustomsGX.
- "Smart Self-Clearance" pilot: OCR, missing-field flags, HS suggestions, pre-filled declaration.

**Bonded routes**
- From Fujairah: automatic, sealed, truck or rail.
- From Khor Fakkan: on request via the line, no seal, trucked by Noatum.
- Duty is paid in Abu Dhabi.

### Sharjah

**Setup**
- Code fee conflicts: AED 100, 125 or 150. Valid 1 year; online services stop when it lapses.
- Self-clearing at the counter is possible (KCT, SICD, Sajaa, SCT).
- 200+ new importer codes on the Oman corridor.
- Representative-card form exists. Broker rules and broker count unknown.

**Flow**
- The agent issues the DO in the Sharjah system → bill of entry at any Sharjah point, wherever the goods are → municipality inspection 24/7.
- Containers left more than 3 days are moved to Sajaa or SICD at the owner's cost.
- Scan move AED 175 (20') / AED 225 (40').
- Gulftainer UCI manifest due 2h after departure from the last port.

**Volume**
- Most Khor Fakkan cargo leaves under bond and is never cleared in Sharjah.

### Ajman

- Code AED 100, issued in 10 minutes to 1 day.
- Broker card AED 150, with an AED 50 late fee.
- Declarations: AED 70 import; AED 100 export; AED 20 free-zone entry or exit; 1-day service.
- Enjaz (Webb Fontaine): AI HS search; port operator integrated.
- No public broker count or pricing.

### Umm Al Quwain

- Almost nothing public. Assume the federal fees.

### Ras Al Khaimah

- Code AED 100 / 25. A Dubai-licensed importer still needs a RAK code.
- Representative card AED 150; clearance company AED 700.
- Declaration AED 70 + gate pass AED 20.
- Transit: 5% refundable deposit (reclaim fee AED 50 + AED 20).
- Systems: Al Saqr; e-manifest (Notice 11/2025); electronic archiving (Notice 17/2025).
- 2026 routes:
  - Circular 3/2026: FCL only.
  - Circular 4/2026: Oman route, documentary guarantee instead of cash.
  - Via Fujairah: a Fujairah-approved broker.
  - Notice 9/2026 (exports via Fujairah): Fujairah code needed; manifest 96h before ETA.

### Fujairah

- AlFajr system, linked to the federal platform.
- Fujairah code plus a Fujairah-approved broker required; manifest 96h before ETA.
- Fees, broker rules and broker count unknown.
- Congestion: about 9 days at anchor, then about 2 weeks to clear the quay.

## Where Sila fits into the broker's and importer's day

**What Sila removes or speeds up**
1. Collecting documents by link and chasing them automatically (today: e-mail and WhatsApp).
2. Cross-checks, plus the 8→12-digit HS mapping.
3. One dataset per shipment mapped to each emirate's format. Today a broker with codes in 3 emirates re-keys the same data 3 times.
4. Pre-arrival readiness (MPCI, ACI, UCI), which avoids the 3-day move inland, late-DO surcharges and demurrage.
5. Trackers for MOFA attestation (14 days) and supporting documents (30 days).
6. Tracking bonds, deposits and guarantees across emirates.
7. eBL, DO, LC and collections on the same file.

**What Sila cannot do itself**
- File without machine access (no public APIs except Mirsal 2 B2B for high-volume firms).
- Pay duty (debited from the broker's or importer's accounts).
- In-person steps, tokens, gate passes, trucking.
- MPCI filing without becoming an accredited provider.

**Overlap with the state**
- Abu Dhabi's Smart Self-Clearance and CustomsGX already do document reading and declaration prep.
- Ajman's Enjaz has AI HS search.
- The gap is widest in Sharjah, RAK, Fujairah, UAQ and Ajman, and on bonded flows that cross emirates.
