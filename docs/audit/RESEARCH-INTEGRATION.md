# Fawaz's Kuwait research: why it was done and how it enters Sila

## Why it was done

Sila tells an importer, before the goods ship, whether they can enter Kuwait and what the border will ask for. It also
shows customs and the agencies what to check, and gives the broker a declaration sheet to copy into MicroClear. Every
one of those answers is only as good as the official text behind it.

Omar's audit of 4 December found gaps that only Kuwaiti government sites can fill, and those sites answer only from
inside Kuwait. Fawaz ran the brief from Kuwait on 5 December. Per task, what it protects (the brief's Appendix A):

| Task | If Sila gets it wrong |
|---|---|
| T1 live-animal bans, T2 food bans, T6 certificates, T9 origin rules | Goods refused at the border, or a lawful purchase cancelled |
| T3 anti-dumping | The landed-cost estimate and the letter of credit short by up to 56% of the goods' value |
| T4 prohibited and restricted, T8 agencies on the tariff | Goods held at the port for an approval Sila never asked for |
| T5 halal, T7 tests | Customs and the agencies shown checks that don't match what they do |
| T10 declaration form, T11 tariff lines | The broker copies boxes and codes into MicroClear that don't match it |
| T12 laws | Sila doesn't notice when these laws change |
| T13 broker questions | Practice the texts don't settle |

## Where each file lands

| File | Lands in | How | Grade it rests on | State |
|---|---|---|---|---|
| T2 food bans (25 regional records for 216 and 217/2026, lifts 139 and 140) | Bans on open files: a full ban blocks, the rest flag | The research loader (`regulation/research.ts`), then the reviewer approves each decision (`publishBan`, `liftBan`) | Text for 216 and 217 | **Blocked:** the loader drops the issuers. Also add 2161–2167/2025 from the PAFN list excerpt (no records for them) |
| T1 PAAF bans (≈60 in force, ≈35 lifts) | Live animals, birds and hatching eggs, by country | The same loader, lifts resolved against the bans in the same file | 15 Text; the rest Body (customs' circular titles, the 2012 list) | **Blocked:** issuers, lifts marked "in force", 11 summary records |
| T6 certificates | Requirements on meat and food | Code: a condition on the Dutch beef measure (143/2025), the WOAH bovine exception on BSE bans (2165/2025) | Body, Text | To add |
| T8 agencies | Requirements by tariff line | Code: MOH release on the 53 lines of 26/2026 (check it covers them all), PAI's inspection certificate for tyres | Text, Body | To check and add |
| T9 origin | Origin requirements | Code: customs' rule (43/2024, already in) beside PAFN's certificate of origin for food; Jordan's e-certificates | Text | To check |
| T5 halal | The halal requirements | Code: the accreditation wording (GAC plus one Gulf state) | Text | Embassy attestation waits on you |
| T7 tests | `regulation/tests.ts` | Mark PAFN's risk classes as official (Res. 6/2023 Art. 1); the rest stays inferred | Text | To add |
| T3 anti-dumping | `regulation/antidumping.ts` | Code; every rate already matches | Text | The two GCC measures with no Kuwaiti instruction wait on you |
| T10 declaration form | The broker's sheet and its data | Code: number each field by its box (1–59, 12A, 37A, 37B, 48A–C) with the form's Arabic and English labels; anti-dumping in 37A, 37B and 48C (Omar's DEC-05, DEC-07) | Text | To add |
| T11 tariff | `kw-tariff.json` (`scripts/tariff/build.py`) | Data: add the 37 live lines Sila lacks; mark the 6 customs' search doesn't show | Body (customs' search) | To add |
| T4 prohibited and restricted (283) | Requirements and bans | **Not loaded.** A worklist for the reviewer: each entry mapped to an existing rule, a new rule, or obsolete. It's the 2012 lists, OCR'd, most summaries keyword-made | Body | Your decision on the 2012 conditions |
| T12 laws | The law watcher (`server/src/regulation/sources.ts`) | The pages' addresses; they answer from Kuwait only | Body | Waits on Kuwait hosting or a subscriber copy |
| T13 broker questions | Nothing loads | The open questions list, each tied to the rule it would settle | | Not asked |

## The order

All of it is one release ("release 0"), before the audit. The audit then checks the integration instead of
rediscovering these gaps.

1. Merge Omar's branch with ours. It carries the loader and his fixes.
2. Fix the loader:
   - read an issuer that carries a suffix ("MOCI (relayed by KGAC)");
   - treat a record whose topic says "lift" as a lift whatever its status;
   - resolve lifts against bans in the same file, in date order;
   - skip summary records;
   - refuse files that aren't bans (T3, T4, T10, T11), with a reason.
   
   Add a test on Fawaz's real files.
3. Load T2, then T1, as decisions waiting for review. You approve or correct them on the rules page.
4. Code: T6, T8, T9, T5, T7 requirements; T10 box numbers; T11 tariff lines; T3 per your decision.
5. Prove it: tests on each, the walk record (only the named differences), `scripts/check.sh`, one CI release run, Test.
6. Write the T4 worklist and the open questions (T12, T13, what's still not found) into the audit's inputs.

## Settled (6 December)

1. **Body-graded bans.** Resolved by the owner's rule that a full ban blocks, applied by source:
   - **Text** (the decision itself read): blocks once the reviewer approves it.
   - **Body, from customs' own circulars of 2018–2026:** blocks once approved. The circular's subject ("بشأن حظر
     استيراد ...") is customs announcing that it applies the ban at the border. The list is complete for those years,
     and Fawaz's December pass rebuilt every chain from it. That pass corrected two November chains: live birds from
     Brazil were lifted in 2022 (PAAF 1094/2022), and from Denmark in 2020 (circular 87/2020).
   - **Body, from customs' 2012 list or circulars before 2018:** flags only, labelled with its source and year. The
     list is thin for 2009–2017, so a lift may sit in years it doesn't show.
   - **Still open:** the decision texts of the 2018–2021 circulars. They have no local copy, and customs.gov.kw
     refuses requests from outside Kuwait. They go into Fawaz's next brief; nothing waits on them.
2. **The two GCC duties** (the owner): estimated and shown, marked "GCC measure, no Kuwaiti instruction found:
   customs may not collect it". Cement keeps 67.5% under Instruction 22/2025 as the Kuwaiti rate.
3. **Halal attestation** (the owner: not asked). Sila's halal rules already ask none; nothing changes. The PAAF
   veterinary certificate of origin keeps its embassy attestation, which is a separate rule.
4. **The 2012 customs conditions, checked against the November and December research:**
   - **Tyres: superseded.** The conformity bodies' practice (November, PAI answer sheet 3c) is that new tyres are
     KUCAS Group III and go through the local customs procedure, with no pre-shipment report. Used tyres (4012) are
     prohibited GCC-wide, and Sila already marks them so. **Finding:** Sila asks a pre-shipment PAI report on every
     line under agency 52 (`requirements.ts` "pai-report"), new tyres 4011 included. Fix: Group III goods under the
     local procedure.
   - **Fish from China, India, Bangladesh, Madagascar and Pakistan: not an origin rule today.** No circular since
     2012; the fish chain (2006 ban, lifted 2007) ends in no ban. PAFN samples fish as high-risk food from every origin
     (Res. 6/2023 Art. 1), which Sila's fish tests already cover. Nothing added.
   - **Red tide on fish from the UAE and Iran (2009):** no later circular. Not loaded.
   - **Iranian sheep's veterinary certificate (1999):** covered by Sila's veterinary certificate on all non-GCC
     animals. Nothing added.

## Also to load: the November chains

Fawaz's December T2 covers food bans from February 2026 on. The earlier poultry and red-meat bans are in the November
research: the PAFN answer sheet's Appendix A, with 21 poultry and 6 red-meat bans in force. Madagascar's poultry ban
(circular 57/2021) is one of them. They load with T1 and T2 under the same rule, after checking which are already
reviewed bans on Test.
