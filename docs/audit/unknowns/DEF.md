# DEF: to verify, and what this pass did not cover

## To verify (suspected, not proved)

1. `web/src/lib/sila/filing.ts:142` (`samplesClaimNow`) and `filing.ts:103` (`sheetDutyNow`, the repair's share): with
   two invoices in two currencies `docOf` gives no total, so both add every line's value across currencies and convert
   the sum at the first invoice's rate (DEF-001's class). Not run: needs a no-commercial-value file with two invoices,
   and a repair exemption on a two-currency file.
2. `recordIndustry` (`actions.ts:5913`) after the declaration is prepared: refused in the probe (the seed importer
   holds no PAI certificate). It is `recordDutyExempt` with basis "industry", so DEF-004 very likely applies.
3. `dropInvoice` and `recordExemption` after the declaration is prepared: not run (both need an item still unsent,
   which a prepared declaration normally has none of). If reachable, DEF-004 applies.
4. Owner's question (not a defect under the outbox's own rule): an account e-mail (sign-up confirmation, signing code,
   password reset) whose provider call times out is marked `unsure` and never sent again, and nobody is told
   (`server/src/mail/outbox.ts:217-224`; probe F2: 30,023 ms then `unsure`). The person has to ask again. Whether the
   monitoring page or the person should hear of it is the owner's call.
5. DEF-007's five screens were traced, not run in a browser.
6. An upload cut off on the wire (HTTP body short of its length) was not sent to a running server; the database
   step was proved atomic (F3), and the route reads the whole body before it writes (`routes/api.ts:413-445`).
7. Two processes screening or running due diligence at once: the sanctions lists take a per-list advisory lock
   (`screening.ts:90`); diligence (`diligence.ts`) was not probed for double outside calls.

## Not covered (stopped here; state of coverage)

Classes from the sources tried at every site: 11 (money to cents, currency mixed, hours vs Kuwait days, weekend and
holiday shift, twin commands, change not resetting, command changing a file it only read, Arabic-Indic digits, refused
act shown as done, lead naming an impossible act (left to ACT's matrix), a failed refresh erasing data).

Classes named in the sources and not re-tried in this pass:
1. A figure that can't be counted shown as zero (NIGHT-DEFECTS 1, 2; AUDIT-15NOV N11).
2. A cancelled file still on a desk (FINDINGS 47, 101): customs' fix not re-tried on the agencies', banks' and the
   broker's desks.
3. The last licensed person leaving (FINDINGS 67): not re-tried for a post's last head, a bank's last officer or a
   company's last admin.
4. A missing date sorting first (FINDINGS 17).
5. A check digit not validated where a number is typed (MANUAL-RUNS M43, V27): container, air waybill, IBAN beyond
   the forms already fixed.
6. An amount stated in the file's currency instead of its document's (NIGHT-DEFECTS 59).
7. Two counts of one thing disagreeing on a screen (NIGHT-DEFECTS 24, AUDIT-15NOV N13).
8. The wording classes (Arabic agreement, singular address, a name said twice): WRD's matrix.

Failures not injected here: the database dropped mid-act (SEC OP11 covers a restart under a running server); the
browser going back or a stale tab (live suite `stale.cjs`, not run: browser stacks out of scope).
