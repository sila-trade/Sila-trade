# CR3: unknowns and the browser runs wave 3 must do

Suspicions from the code review of the screens that could not be proved without a browser, a hosted read or another
agent's area. Each names the run that settles it.

## To settle in the browser (wave 3, local stack on `release0`)

1. **The 401 in the console on every signed-in page** (PLATFORM-REVIEW §6.6). No screen-side call that answers 401 to
   a signed-in seat was found: `/api/auth/me`, `/api/state`, `/api/events`, `/api/health` and the sign-in wake ping
   (`lib/live/wake.ts:58`, a no-cors fetch of Keycloak's discovery document) all look signed-in-safe in code. Run: open
   `/trade/` signed in, DevTools Network with "Preserve log", record the request URL, initiator and status of the 401.
2. **Escape and focus with a dialog and the sign drawer open together.** Most dialogs close while the drawer is open
   (`open && !sign`), but `components/sila/file-view.tsx` (8 `Modal`s), `bank-space.tsx` and `bank-acts.tsx` have
   `Modal open={open}` forms; both `Modal` (`components/ui.tsx:290`) and the drawer (`sign-drawer.tsx:123`) close on
   Escape from a window listener, and both run a focus trap. Run: open each signed act from inside a dialog, press
   Escape once and Tab through: does only the drawer close, and does focus stay in it?
3. **Second press within five seconds after a refusal.** `lib/live/keys.ts:131-137` reuses the first press's key for
   the same act and arguments within 5 s; the server replays a stored refusal under that key
   (`server/src/core/execute.ts:124-131`). Run: provoke a refusal whose cause the screen can remove at once (for
   example a signed act sent before its signature settles, or an act refused because another party's act was still
   being fetched), fix it and press again within 5 s: is the old refusal replayed?
4. **Status shown twice on the file screens.** `FileHeader` draws `StageBadge` (`file-view.tsx:96`) above `NextStep`'s
   lead, and the checklist rows carry their own badges. Run: each party's file screen in every stage, count where the
   file's status is said.
5. **Large PDFs drawn page by page in the browser.** `components/live/original.tsx:158-179` renders every page of an
   upload to a PNG in memory before showing any; a 200-page scan may stall a phone. Run: open a 200-page PDF on a
   390 px phone profile; time to first page, memory.
6. **The customs desk switching posts after a failure.** `components/sila/customs.tsx:50` swallows a failed
   `wantPosts`; the desk then shows the old post's files under the new post's name. Run: switch post with the network
   offline, then online.
7. **Arabic at 390 px on the sign drawer**: the signer's name line truncates (`sign-drawer.tsx:180`), the method
   labels in `LIVE_METHODS` are not in the catalogue (CR3-002). Screenshot each signing method in Arabic.
8. **The login page's tagline** sits at `left-10` (`app/login/page.tsx:43`), physical left in Arabic too, while the card
   is on the right in both directions. Screenshot in Arabic, landscape: does it read as intended?

## To settle on hosted systems (read only, SEC or the lead)

9. **Is Production a sandbox?** `render.yaml:105-106` sets `SANDBOX=on` for the blueprint (the test deployment).
   If Production also runs with `SANDBOX=on`: Sila's admins act through any party's request link as that party
   (`server/src/http/caller.ts:91-95`), and "Clear every file" is live for a seat with "ops" (`canClearFiles`,
   `policy.ts:1147`; the menu shows it, `shell.tsx:144`). Read Production's env through Render's API.

## Left to other agents' areas

10. **Why `leadAct` leads with the viewer's own waiting act** (`release.record` on `time: arrived`) over the broker's
    declaration on SF-26-0418, while SF-26-0377 leads with the broker (CR3-001). The cause sits in
    `lib/sila/workflow/acts.ts:683` (CR1).
11. **The seed's B/Ls fail the consignee check without fabricated documents.** With `fabricate: false`, SF-26-0398,
    0415, 0416 and 0418 lead with "The consignee on the B/L isn't the holder of import licence …" (probe output
    `scratchpad/audit/CR3/leads.json`, first run). The local stack loads with `fabricate: true`, so it does not show
    there; whether any hosted path seeds without it is CR1's or the data matrix's to check.
12. **Refused commands kept under their key**: whether a refusal should be stored for replay at all (DAT-13's design)
    is CR2's.

13. **An Incoterm stored with the spaces typed** ("CIF   Jebel Ali", "CIF Shuwaikh ", probe `zz-audit-CR3-incoterm`):
    `incotermOf` trims it when read, but any rule that compares the raw `incoterm` text across documents (the invoice
    against the proforma, the credit) would see a difference. Whether every comparison goes through `incotermOf` is
    CR1's to check (`lib/sila/engine.ts`, `checks`).

## Files not read line by line

189 of the 258 files were scanned for every defect class this review looks for (listed in the matrix's notes) but not
read line by line; `docs/audit/matrices/F2-code-web.csv` marks them `partly`. The largest: `components/sila/party-screen.tsx`
(1,035), `file-view.tsx` (995), `bank-acts.tsx` (938), `agency.tsx` (835), `new-shipment.tsx` (645), `checklist.tsx`
(602), `bank-space.tsx` (451), `messages.tsx` (435), `paper.tsx` (414), `entry.tsx` (400), `app/account/page.tsx` (366),
`app/broker/declaration/page.tsx` (352). Wave 3's control-by-control pass (F2 method 2) covers their controls.
