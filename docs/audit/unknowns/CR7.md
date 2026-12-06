# CR7: unknowns, and the runs that settle them

Suspicions from CR7's review of the screens that need a browser, a server run or another agent's area. CR3's unknowns
(`docs/audit/unknowns/CR3.md`) are not repeated.

## To settle in the browser (SCR, the local stack on `release0`)

1. **CR7-001 on the supplier's link page.** The probe proves the disabled test; the run shows what the supplier sees.
   Run: SF-26-0412 as the supplier on its link, the order accepted and a forwarder on the file (or any CFR/CIF file
   with a forwarder before the bill is in): type a ship date after the arrival. Is "Update" greyed with no reason?
2. **Which refusals reach the document form after its own checks pass (CR7-006 item 5).** `SubmitModal` and
   `AddDocument` close on signing whatever the server answers. Run: send a document the server refuses after the
   screen let it through (a link closed or the file cancelled by another party in another tab, the session ended, a
   number Sila refuses). Is the whole form gone, and what does the toast say?
3. **Tabs without arrow keys.** `components/sila/messages.tsx:205-212` and `:382-386` give buttons and links
   `role="tab"` with no `tabpanel` and no arrow-key handling. Run with a screen reader (VoiceOver or NVDA) on Messages:
   is the folder's party list announced and usable as tabs?
4. **Two focus traps at once.** `DocModal` (`paper.tsx:346`, its own `useFocusTrap`) opens over a `Modal` (for
   example the requirement sheet's "View", or `CameIn` inside the party page while a dialog is open). Run: open a
   document from inside a dialog, press Tab and Escape: does focus stay in the document, and does one Escape close
   only it?
5. **CR7-011 in practice.** On a paper bill without banks (telex offered), type a tracking number, open "released by
   telex": is the reference prefilled with it?

## To settle by a server run (RUN or CR2)

6. **The filing package's PDF from the server.** CR7-003 is on the package page. The server makes its own PDF
   (`/api/files/:id/package`, `app/broker/package/page.tsx:85`): does it build the items from the first invoice whole
   too? No seeded file has a partial invoice (probe: `package: []`). Run: a file carrying part of an invoice (an
   invoice marked partial, its packing list giving the lot), then compare the sheet, the page and the PDF.
7. **A GCC claim not met, on the package.** Run: a GCC-origin line whose certificate doesn't bear the claim out
   (`gccClaimUnmet`): the sheet shows the rate and "claim not met", the package "0% GCC" beside a duty (CR7-003 part 2).

## Left to other agents' areas

8. **Two-decimal rounding in the rules core.** `lib/sila/engine.ts:1270` rounds a partial invoice's total to two
   decimals (`Math.round(total * 100) / 100`), as `entry-rules.ts:53` `r2` does (CR7-005). For a KWD, BHD or OMR
   invoice the part's total loses its fils. CR1's to check across `lib/sila` (every `* 100) / 100`).
9. **The goods search and Arabic digits** sit in `lib/sila/tariff.ts:449` (CR1's file); CR7-004 raises it from the
   screen. Whether the reader (`server/src/reader`) and the server's own number reading normalise Arabic digits the
   same way is CR2's or CR4's.
10. **`planAgency` takes a booking without a place** (`lib/sila/actions.ts:7394-7410`, CR7-008): a rule for CR1 before
    agencies' acts are switched on.

## Files not read line by line

157 of the 186 files CR3 left `partly` were not read line by line by CR7 (`docs/audit/matrices/F2-code-web-2.csv`
marks them `partly`, with CR3's scan and CR7's grep pass for results ignored, Arabic-digit stripping and clickable
non-buttons). The largest: `components/site/shell.tsx` (521), `lib/legal.ts` (450), `app/globals.css` (371),
`app/account/page.tsx` (366), `components/ui.tsx` (360, Modal and focus trap read), `components/sila/bits.tsx` (334),
`lib/i18n.ts` (325), `components/sila/circulars.tsx` (287, lines 100-120 read), `app/admin/organisations/page.tsx`
(281), `components/sila/kb.tsx` (273), `components/hero-video.tsx` (273), `lib/legal-ebl.ts` (263),
`app/verify/live-verify.tsx` (253), `components/sila/bill.tsx` (228), `app/admin/monitoring/page.tsx` (222),
`components/sila/kyb.tsx` (212, lines 180-212 read), `components/sila/checks.tsx` (201),
`components/sila/tariff-codes.tsx` (200). Wave 3's control-by-control pass (F2 method 2) covers their controls.
