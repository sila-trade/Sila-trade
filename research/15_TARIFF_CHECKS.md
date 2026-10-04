# 15 · Checks against Kuwait's public rules

What Sila checks a shipment's goods against, where the data comes from, and how it drives the checklist. Written October 2026 when the checks went into the shell.

## What it adds

- **Every HS code is a line of Kuwait's tariff.** The 12-digit integrated GCC tariff (in force since January 2025). An invoice code that has fewer digits, or isn't a line, fails the check before the broker types it into MicroClear.
- **Duty per line.** Each line's rate (5%, free, 100% for tobacco and a few others) gives the duty estimate on the goods card and on the declaration sheet. GCC-origin goods pay nothing. The estimate is on the invoice value; the card says what the incoterm leaves out of the customs value (freight, insurance).
- **Which agency releases which goods.** KGAC configures, per tariff line, the agencies whose release the goods need, by its own agency numbers. Sila reads them and adds the matching approvals to the checklist, instead of guessing from the type of goods.
- **Prohibitions.** Lines KGAC marks as prohibited (pork, alcohol, narcotics, asbestos and others) fail the check, and the new-shipment form won't open a file for them.
- **PAI's conformity list.** The Public Authority for Industry's list of goods under KUCAS conformity, with the ministerial decree, adds the certificate of conformity.

The checks stay advisory: the broker confirms the codes, MicroClear calculates the duty, and the agencies decide in their own systems.

## Sources

| Data | Source | Retrieved |
| --- | --- | --- |
| Tariff lines, duty, unit, import restrictions and prohibitions by KGAC agency number | hscode-kw.com, which publishes KGAC's integrated tariff with its restriction fields (search endpoint, one query per group of headings) | 2 Oct 2026; HS 2022's six new headings 4 Oct 2026 |
| Goods under conformity, with the decree | PAI Kuwait Standards and Metrology, `ksm.pai.gov.kw` HS code list | 2 Oct 2026 |
| Subheading and group names (English context for lines named "Other") | HS 2017 nomenclature (UNCTAD TRAINS) | 2 Oct 2026 |

KGAC's own sites (customs.gov.kw, kgac.gov.kw) don't answer from outside Kuwait, so the tariff comes from the published copy. Before production the data should come from KGAC directly (the same agency numbers), and be refreshed when KGAC changes it.

**What was downloaded:** every HS 2022 heading, 13,412 twelve-digit lines under 1,226 of them, 35 agencies. Duty: 11,665 lines at 5%, 1,712 free, 35 at 100% (tobacco and others). 115 lines are prohibited. 1,217 lines fall under PAI's conformity list.

The first download walked HS 2017's 1,222 headings, so it missed the six HS 2022 added (2404 nicotine products, 3827 refrigerant and halon mixtures, 8524 flat panel display modules, 8549 electrical and electronic waste, 8806 unmanned aircraft, 8807 aircraft parts) and Sila refused their codes as not in the tariff. Their 100 lines were fetched on 4 Oct 2026. They carry the agencies as KGAC configures them: a drone fitted with a camera needs the Interior Ministry's security systems release (83), any other drone Civil Aviation's (13); refrigerant mixtures the Environment Public Authority's ozone and waste departments (31, 32).

**How:** hscode-kw.com's database allows 500 connections an hour across all its visitors, and its search returns at most 150 rows. The download queried a group of ten headings at a time, paced at one request every 12 seconds, and split any answer that hit 150 rows into narrower queries until each was complete (about 400 requests in all). A first, faster run hit the hourly limit and was stopped.

**Refreshing it:** `npm run ref:tariff -- fetch`, `-- pai`, `-- compile` and `-- core` in `server/` (`server/scripts/refresh-tariff.ts`) do the same: the tariff heading group by heading group over HS 2022's headings (`server/scripts/tariff/hs2022-headings.txt`, resumable, at the site's pace), PAI's list, the file the rules read with what changed against the one before (lines added or removed, a new duty, agency, prohibition or decree), and the lines the seeded files use. The server takes a new file as a new tariff version when it starts. The file records the day its oldest part was read; Sila's System tab marks the tariff as behind once that is more than four months ago. When Kuwait adopts HS 2027, its headings go into the list.

## Agencies to checklist items

| KGAC number | Agency | Checklist items |
| --- | --- | --- |
| 2 | Public Authority for Food and Nutrition (PAFN) | Food release (broker), health certificate (exporter) |
| 1, 24 | PAAF, animal health | Agriculture permit (broker), veterinary certificate (exporter) |
| 26 | PAAF, plant resources | Agriculture permit (broker), phytosanitary certificate (exporter) |
| 4, 29, 37, 38 | Ministry of Health (drugs, rodent control, radiation) | Medical clearance (broker) |
| 5, 51, 52, 53, and PAI's conformity list | Public Authority for Industry | KUCAS certificate of conformity (importer) |
| 28 | CITRA | Type approval (importer) |
| 14, 30, 32, 81, 88 | Environment Public Authority (chemical safety, waste), Fire Force, Interior forensic labs, Defence CWC committee | Chemical import approval (importer); safety data sheet (exporter) |
| 7, 8, 10, 11, 12, 13, 15, 19, 27, 31, 71, 72, 82, 83, 85, 86, 99 | Information (media), Interior (explosives, weapons, security systems, vehicle inspection, forgery), Central Bank, Communications, Defence, Civil Aviation, Kuwait Petroleum Corporation, National Council for Culture, precious metals, Environment Public Authority (ozone), another agency | Release from that agency (broker), named on the item |

Halal certificates follow the meat chapters (0201–0210, 1601, 1602), since the tariff doesn't name a halal body.

## Origin

Where the goods are made (asked when the file opens; the supplier's country unless the importer says otherwise, as for a trader re-exporting) sets the certificate of origin and the duty:

| Origin | Certificate | Duty |
| --- | --- | --- |
| A GCC state | GCC certificate of origin (national product) | Free under the customs union |
| An Arab state in the Greater Arab Free Trade Area (Egypt, Jordan, Lebanon, Morocco, Tunisia, Algeria, Iraq, Syria, Sudan, Libya, Yemen, Palestine) | Arab certificate of origin under GAFTA's rules of origin | Free with the certificate |
| Anywhere else | Certificate of origin, certified by the chamber and legalised by the Kuwaiti embassy | The tariff's rate |

The new-shipment form shows what each answer adds, grouped by why: every import, the origin, the transport (bill of lading, air waybill, or road note and pre-clearance), the goods (their approvals) and the terms (insurance under CIF and CIP).

## How the checklist uses it

- An importer who knows the codes picks the 12-digit lines when opening the file (search by code or by words). The tariff then decides the approvals, line by line.
- An importer who doesn't picks the type of goods, as before; Sila adds that type's usual approvals.
- When the supplier's invoice arrives with codes that are all lines of the tariff, Sila adds the approvals they call for and drops the open ones they don't (never one already applied for or submitted), records it in the file's history, and tells whoever owes the new document.
- Each approval names the agencies the tariff gives for it ("Applied to PAAF (plant resources)").
- The document rules (admin, and each customs post's head) show the agencies behind each rule.

## Not yet

- Sanctions and denied-party screening of the parties.
- The duty on specific-rate lines (estimated at 5% and flagged).
- Export restrictions (in the data, not used yet).
- Refreshing the tariff from KGAC on a schedule.
