# Unknowns and not-run parts from agent RUN (wave 3 by-hand runs, 6 December 2026)

1. U-RUN-01 Switches with no server setting. agenciesOn, agenciesAct, afterFilingOn and helpOn are set only in code
   (`web/src/lib/sila/env.ts`, `setEnv`); EBL_INTEROP is a constant (`server/src/dcsa/pint.ts:53`). The server reads
   AGENCY_PREVIEW and EBL only. So W3-IMP-09, W3-LIN-01 and W3-AGY-01 ran once, as Test and Production run them (off,
   or preview for the agencies). The on cases need a build with the switch on, or the core walks; not run here.
2. U-RUN-02 States the demo can't reach without the live suites (the brief forbids running them): a document set
   presented under a credit (F1-IMP-074, BRK-019, BNK-005), a credit asked of a bank and declined (BNK-004), a
   collection's documents at a bank, on or off Sila (IMP-047, BNK-007), goods consigned to a bank (BNK-009, BNK-010),
   a D/A file (SUP-01 ran on D/P), a delivery order stating free time (IMP-084), a sea file for a forwarder (VGM).
   Each needs `everyone.cjs`, `everyone-air.cjs`, `plant.cjs` or `ebl.cjs`'s end state, or a saved walk state loaded
   with `/api/test/reset {state}`.
3. U-RUN-03 No test clock. The daily round runs once a day, keyed by the day; it was made to run by resetting and
   restarting the server on the real date. Overdue and due-soon cases came from the demo's own dates only.
4. U-RUN-04 Should a broker make a document set for a bank (F1-BRK-020, `/broker/bank-set`)? Sila refuses it on a file
   paid in advance ("A document set is for a file paid through the banks") and on a credit file ("Only the seller makes
   the document set it presents to the banks"). Owner to say whether the F1 row is wrong or the refusal.
5. U-RUN-05 ClamAV on (W3-PUB-01): no production stack with clamd here; only the CLAMAV-unset case ran (SEC-A007).
6. U-RUN-06 A red health check (W3-SIL-04): stopping the mail transport needs a setting change not in `serve3.sh`;
   not run, so the admin alert is unproved.
7. U-RUN-07 Box 43 of Instruction 19/2024's form read as "unified customs code" (Sila's sheet, `research/24` section on
   the header): not checked against the instrument's specimen here (Not found in this run).
8. U-RUN-08 Seed inconsistencies seen in passing (W1-010's class): Izmir is reminded of three overdue documents on
   SF-26-0405 while its link still asks it to accept the order; PAFN's seeded notice says SF-26-0398 arrives at
   Shuwaikh Port, though it flies to Kuwait International Airport; SF-26-0398's delivery order is from Al-Mirqab
   Brokerage; Al-Wafra says "Booking confirmed" and can still decline the booking.
9. U-RUN-09 Sila's removal of a company (W3-SIL-01) cancels its file whose goods have arrived (SF-26-0398), while the
   importer's own close is refused once goods arrive ("cleared, sent back or given up to customs under its rules", the
   owner, 6 November). Whether a removal should leave such a file open is the owner's call.
10. U-RUN-10 In W3-IMP-02 and W3-BRK-03 the volume the run asked (twenty files across five clients, everyone-ebl's
    state) was not available; the demo's eight files for Al-Mirqab were used.
