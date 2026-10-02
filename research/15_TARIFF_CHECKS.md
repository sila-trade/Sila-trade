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
| Tariff lines, duty, unit, import restrictions and prohibitions by KGAC agency number | hscode-kw.com, which publishes KGAC's integrated tariff with its restriction fields (search endpoint, one query per group of headings) | 2 Oct 2026 |
| Goods under conformity, with the decree | PAI Kuwait Standards and Metrology, `ksm.pai.gov.kw` HS code list | 2 Oct 2026 |
| Subheading and group names (English context for lines named "Other") | HS 2017 nomenclature (UNCTAD TRAINS) | 2 Oct 2026 |

KGAC's own sites (customs.gov.kw, kgac.gov.kw) don't answer from outside Kuwait, so the tariff comes from the published copy. Before production the data should come from KGAC directly (the same agency numbers), and be refreshed when KGAC changes it.

hscode-kw.com's database allows 500 connections an hour across all its visitors. The download is paced at one request every 15 seconds, one per group of ten headings, so it never takes the site down for anyone else.

## Agencies to checklist items

| KGAC number | Agency | Checklist items |
| --- | --- | --- |
| 2 | Public Authority for Food and Nutrition (PAFN) | Food release (broker), health certificate (exporter) |
| 1, 24 | PAAF, animal health | Agriculture permit (broker), veterinary certificate (exporter) |
| 26 | PAAF, plant resources | Agriculture permit (broker), phytosanitary certificate (exporter) |
| 4, 29, 37, 38 | Ministry of Health (drugs, rodent control, radiation) | Medical clearance (broker) |
| 5, 51, 52, and PAI's conformity list | Public Authority for Industry | KUCAS certificate of conformity (importer) |
| 14, 30, 31, 32, 81, 88 | Environment Public Authority (chemical safety, ozone, waste), Fire Force, Interior forensic labs, Defence CWC committee | Chemical import approval (importer); safety data sheet (exporter) |
| 8, 15, 71, 99 | Interior, Kuwait Petroleum Corporation, Information (artistic works), another agency | Release from that agency (broker), named on the item |

Halal certificates follow the meat chapters (0201–0210, 1601, 1602); CITRA type approval follows 8517 and 8525–8529, since the tariff doesn't name CITRA.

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
