# Parked for later: team, calendar and hosting

The owner, 25 Dec 2026: the system first; team, hosting and infrastructure later. Moved here from 08-BUILD-PLAN.md
unchanged. The hosting and compliance items themselves stay in 01-ARCHITECTURE.md (ARC-048, ARC-049, ARC-051, ARC-053).

## Team plan and calendar

### 7.1 Four engineers

Each engineer owns a lane and borrows across lanes where a package takes two or three people. Loads are the sum of the
packages each owns.

| Lane | Owns | Load (ew) |
|---|---|---|
| E1 · Platform and integration | WP-01 (with E2), WP-05, WP-06, WP-08, WP-11, WP-18, WP-21, WP-25, WP-27, WP-28, WP-35, WP-45 | 267 |
| E2 · File, obligations and flows | WP-09, WP-10, WP-15, WP-24, WP-31, WP-32, WP-34, WP-37, WP-38, WP-39, WP-40, WP-41, WP-46 | 255 |
| E3 · Rules pack and declarations | WP-03, WP-04, WP-07, WP-12, WP-13, WP-14, WP-16, WP-17, WP-19, WP-30, WP-33 | 287 (about 40 of it content for the analyst) |
| E4 · Words, screens, money and carriage | WP-02, WP-20, WP-22, WP-23, WP-26, WP-29, WP-36, WP-42, WP-43, WP-44, WP-47, WP-48 | 270 |

Around the engineers:

| Role | Does | Load |
|---|---|---|
| Rules analyst (trade law, Arabic) | Writes the content of WP-16 and WP-19, the data of WP-13 to WP-15 and WP-17, keeps the "To confirm" register | about half to one person, from M1 |
| Arkan Labs' authority liaison | The requests register (GOV-055): NAIC, Sharjah, RAK, each administration, MOFA, FTA, EOCN; meetings and letters | the owner or a business lead, ongoing |
| Pilot brokers (one per emirate, or one for all: OQ-28) | Arabic sign-off, document samples, profile checks | a few days a quarter |
| Counsel, tax adviser, ISO auditor | Legal pages and retention; VAT on Sila's fees; ISO 27001 | external |

### 7.2 Three engineers

E4's packages split between the others: money and carriage (WP-20, WP-22, WP-23, WP-26, WP-29, WP-47) go to E1;
screens (WP-02, WP-43, WP-44, WP-48) to E2; the broker desk and banks (WP-36, WP-42) to E3. The lanes then carry about
390 (E1), 370 (E2) and 320 (E3) engineer-weeks, E3's including the content the analyst writes.

### 7.3 The calendar

Milestone dates in working weeks from 4 January 2027, with the month they fall in (46 working weeks a year). "Rate" is
the team's speed against the sections' sizes: ×1 is as sized; ×2 and ×3 show what a measured rate would do.

| Team | Rate | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 |
|---|---|---|---|---|---|---|---|---|---|
| 3 | ×1 | 64 (May 2028) | 133 (Nov 2029) | 158 (Jun 2030) | 285 (Mar 2033) | 297 (Jun 2033) | 334 (Mar 2034) | 370 (Jan 2035) | 380 (Mar 2035) |
| 4 | ×1 | 54 (Mar 2028) | 112 (Jun 2029) | 126 (Oct 2029) | 214 (Aug 2031) | 226 (Nov 2031) | 256 (Jul 2032) | 289 (Apr 2033) | 299 (Jun 2033) |
| 6 | ×1 | 43 (Dec 2027) | 88 (Dec 2028) | 92 (Dec 2028) | 154 (May 2030) | 160 (Jun 2030) | 184 (Dec 2030) | 206 (Jun 2031) | 216 (Sep 2031) |
| 8 | ×1 | 43 (Dec 2027) | 88 (Dec 2028) | 92 (Dec 2028) | 124 (Sep 2029) | 128 (Oct 2029) | 150 (Apr 2030) | 166 (Aug 2030) | 176 (Oct 2030) |
| 3 | ×2 | 32 (Sep 2027) | 68 (Jun 2028) | 80 (Oct 2028) | 144 (Feb 2030) | 150 (Apr 2030) | 170 (Sep 2030) | 188 (Jan 2031) | 192 (Mar 2031) |
| 4 | ×2 | 27 (Aug 2027) | 56 (Mar 2028) | 64 (May 2028) | 108 (May 2029) | 114 (Jun 2029) | 129 (Oct 2029) | 146 (Mar 2030) | 151 (Apr 2030) |
| 6 | ×2 | 22 (Jun 2027) | 45 (Dec 2027) | 46 (Jan 2028) | 78 (Sep 2028) | 80 (Oct 2028) | 93 (Jan 2029) | 104 (Apr 2029) | 110 (May 2029) |
| 8 | ×2 | 22 (Jun 2027) | 45 (Dec 2027) | 46 (Jan 2028) | 63 (May 2028) | 65 (Jun 2028) | 76 (Aug 2028) | 84 (Nov 2028) | 90 (Dec 2028) |
| 3 | ×3 | 22 (Jun 2027) | 46 (Jan 2028) | 56 (Mar 2028) | 100 (Mar 2029) | 104 (Apr 2029) | 116 (Jul 2029) | 129 (Oct 2029) | 132 (Nov 2029) |
| 4 | ×3 | 18 (May 2027) | 38 (Nov 2027) | 44 (Dec 2027) | 74 (Aug 2028) | 78 (Sep 2028) | 90 (Dec 2028) | 101 (Mar 2029) | 104 (Apr 2029) |
Reading the table:

- **At 3 to 4 engineers the plan is bound by people.** Four engineers at the sized rate finish the core in June 2033;
  three in March 2035. Beyond about eight engineers the critical path binds (at least 147 working weeks as sized), so
  more people stop helping.
- **The first revenue (M3, MPCI live) comes after 438 engineer-weeks** of foundations, file model, carriage and MPCI.
  It also waits for NAIC's accreditation, whose calendar is not Sila's.
- **The business plan's 2027 figures** (1% of shipment files, 2% of MPCI filings) need M3 and M4 in 2027. In the table,
  M3 falls in 2027 only with four engineers at three times the sized rate (December 2027), and M4 comes in 2028 at the
  earliest (May 2028, eight engineers at twice the rate).
- **Agencies (M9)** follow M8 by about 20 working weeks at the sized rate (two packages in sequence), about 10 at twice
  the rate. **Later items** run when their trigger comes.

The computed schedule for four engineers at the sized rate (critical packages marked):

```mermaid
gantt
  title Commercial core: 4 engineers at the sized rate
  dateFormat YYYY-MM-DD
  axisFormat %Y
  section Foundations
  WP-01 Profile and environments :crit, w01, 2027-01-04, 119d
  WP-02 Wording and glossary :w02, 2027-05-03, 253d
  WP-03 Pack mechanism :crit, w03, 2027-05-03, 107d
  WP-04 Administrations and posts :crit, w04, 2027-08-18, 114d
  WP-05 Time and scheduler :w05, 2027-08-18, 134d
  WP-06 Compliance and capacity :w06, 2027-12-30, 63d
  WP-07 Feeds :w07, 2028-03-02, 40d
  WP-08 Connector framework :w08, 2028-09-04, 103d
  section File model and split
  WP-09 File flows and legs :crit, w09, 2028-01-11, 119d
  WP-10 Declarations per file :crit, w10, 2029-06-04, 87d
  WP-11 Per-administration split :w11, 2032-05-15, 135d
  section Rules content
  WP-12 Tariff :w12, 2028-04-11, 51d
  WP-13 Money and levies :w13, 2029-08-30, 95d
  WP-14 Origin and preference :w14, 2031-08-20, 123d
  WP-15 Requirements mechanism :w15, 2029-10-01, 87d
  WP-16 Marks and agency content :w16, 2031-11-23, 174d
  WP-17 Documents and checks :w17, 2029-12-27, 67d
  WP-18 Reading UAE layouts :w18, 2032-05-15, 64d
  WP-19 Law corpus and watcher :w19, 2030-11-13, 87d
  section Money and trust
  WP-20 Billing in AED :w20, 2028-03-02, 127d
  WP-21 Screening and records :w21, 2029-05-23, 107d
  section Carriage and MPCI
  WP-22 Carriage and bills :w22, 2028-05-09, 71d
  WP-23 Consolidation :w23, 2028-07-19, 55d
  WP-24 Opening a file :w24, 2028-07-07, 59d
  WP-25 MPCI engine :w25, 2028-12-16, 83d
  WP-26 MPCI lifecycle and desk :w26, 2029-03-09, 87d
  WP-27 MPCI upload and API :w27, 2031-05-25, 87d
  WP-28 MPCI accreditation :w28, 2029-09-07, 24d
  WP-29 DOs terminals and warnings :w29, 2030-07-25, 103d
  section Declarations and brokers
  WP-30 Broker identities :crit, w30, 2029-12-03, 87d
  WP-31 Obligations :w31, 2030-02-28, 99d
  WP-32 Deposits ledger :w32, 2030-06-07, 91d
  WP-33 Declaration sheet :crit, w33, 2030-03-04, 143d
  WP-34 After filing :crit, w34, 2030-11-05, 63d
  WP-35 SILS and Al Saqr files :w35, 2031-05-25, 87d
  WP-36 Broker desk and self-clearance :w36, 2031-03-19, 135d
  WP-37 Wizard branches :w37, 2030-09-06, 68d
  section Flows
  WP-38 Import end to end :crit, w38, 2031-01-07, 71d
  WP-39 Bonded transfer :w39, 2031-08-01, 79d
  WP-40 Re-export and zone moves :crit, w40, 2031-12-21, 111d
  WP-41 Split and proof :w41, 2032-04-10, 95d
  WP-42 Banks :w42, 2031-08-20, 95d
  section Screens
  WP-43 Shell and notices :w43, 2028-09-12, 127d
  WP-44 File on screen :w44, 2031-01-07, 138d
  section Customs and federal
  WP-45 Customs desk :w45, 2032-09-27, 103d
  WP-46 Signals brief and federal :crit, w46, 2033-01-08, 91d
  section Operating and launch
  WP-47 Consoles and public site :w47, 2029-01-17, 126d
  WP-48 End-to-end paths :crit, w48, 2033-04-09, 79d
  section Milestones
  M1 Foundations :milestone, m1, 2028-03-02, 0d
  M2 MPCI on simulator :milestone, m2, 2029-06-04, 0d
  M3 MPCI live :milestone, m3, 2029-10-01, 0d
  M4 Import for home use :milestone, m4, 2031-08-20, 0d
  M5 Bonded transfer :milestone, m5, 2031-11-23, 0d
  M6 Re-export and zone moves :milestone, m6, 2032-07-18, 0d
  M7 Customs desks :milestone, m7, 2033-04-09, 0d
  M8 Core complete :milestone, m8, 2033-06-27, 0d
```
### 7.4 Recommendation

1. **Start with four engineers and a rules analyst on 4 January 2027,** on M1 (WP-01 to WP-06), with WP-06's ISMS run
   and the authority requests (§9) begun in the first week.
2. **Measure the rate on M1.** M1 is 169 engineer-weeks as sized. Its actual duration gives the factor; re-plan M2 to M8
   with it at the M1 review.
3. **If the factor is below 2, grow the team to six to eight after M1**, adding to the file-and-flows and the declarations
   streams (the critical ones); the foundations do not parallelise well beyond four.
4. **Keep the order.** MPCI first after the foundations (revenue and market timing), then import for home use, bonded
   transfer, re-export and free-zone moves, then the customs desks, then agencies.
5. **Plan in milestones, commit one ahead.** Each milestone is one release on the owner's word; the next milestone's
   packages are fixed at the review of the one before.

---


## Milestone dates

Four engineers at the sized rate, and in brackets at twice the rate.

| Milestone | Date |
|---|---|
| **M1 · Foundations on UAE Test** | March 2028 (August 2027) |
| **M2 · MPCI on the simulator** | June 2029 (March 2028) |
| **M3 · MPCI live** | October 2029 (May 2028), and not before NAIC accredits |
| **M4 · Import for home use, all seven emirates** | August 2031 (May 2029) |
| **M5 · Bonded transfer between emirates** | November 2031 (June 2029) |
| **M6 · Re-export and free-zone moves** | July 2032 (October 2029) |
| **M7 · Customs desks per administration** | April 2033 (March 2030) |
| **M8 · The commercial core complete** | June 2033 (April 2030) |
| **M9 · Agencies** | about 20 working weeks after M8 (about 10) |
| **M10 · Later, by trigger** | when each trigger arrives |
