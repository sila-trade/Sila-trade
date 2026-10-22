# Films on the functionality pages, and the website from here

Two things the owner asked for on 6 October: how Sila's films get made, one per functionality page, each the job as its
actor does it, with an Arabic voiceover; and what would make the public site state of the art. Part 1 is the plan.
Part 2 is the brainstorm, ranked.

## Part 1: a film on every functionality page, in Arabic

Decided with the owner on 6 October: no general films per actor. Each functionality page of the site (a use case:
`/use-cases/<slug>/`) gets one short film of that job as its actor does it in Sila, with an Arabic voiceover. The
films are made once the workflows are final; until then each page shows the real product screen it shows today
(`ProductShot`). This is how they will be made, so that making them, and making them again, is a command.

### What is filmed

One film per page, 30 to 60 seconds, the actor's own steps from the real product, in Arabic (right to left) with the
Arabic voice. The English page gets the English cut of the same script.

| Page | Actor | The workflow on screen |
|---|---|---|
| supplier-document-collection | Importer | Open a file; the checklist names who owes each document and by when; requests go out; a document arrives |
| pre-arrival-document-checks | Importer, broker | A document arrives, the checks run, a mismatch is flagged with the field and the rule; the corrected version clears it |
| document-release | Importer | Documents wait for the importer; it releases them to the broker, customs and the bank, signed; each sees only its part |
| export-document-submission | Exporter | The request link with no account; upload; Sila reads the fields, the sender confirms the low-confidence ones; sent |
| bank-presentation | Exporter | The document set for the bank, made from the file; the bank's link |
| transport-documents | Forwarder | The forwarder's files; the transport document into the client's file; the arrival notice |
| bill-of-lading-issuing | Carrier, exporter | The B/L drafted, checked, issued as an eBL; title endorsed to the next holder |
| client-file-management | Broker | The desk across clients; what needs the broker first; opening a client's file |
| declaration-preparation | Broker | The declaration sheet, line by line from the documents; what to copy into MicroClear |
| filing-package | Broker | The filing package with its check report, made and fingerprinted |
| credit-examination | Bank | The link to a letter of credit file; the documents examined against the credit; the bank's decision recorded with its reference |
| documentary-collection | Bank | The link to a collection; the documents presented; acceptance or payment recorded with the bank's reference |
| pre-arrival-review | Customs | A shared file before arrival; what to look at first, the duty at stake, the signals; questions to the broker |
| agency-pre-arrival | Agency | The agency's desk; a regulated file; the tests its goods call for; the plan; the decision recorded with the agency's reference |
| integrity-monitoring | Customs head | The month's integrity brief for the post, its figures and the files behind them |
| document-verification | Anyone | A document's number entered or its file dropped; the result; on the public chain |

The rules for every film are CLAUDE.md's: only what the product does that day; the decision always with its owner
(customs, the agencies, banks and carriers decide in their own systems, and Sila only records it); the demo's own
companies, no invented stories; Kuwait only as product fact.

### How a film is made

Everything is code in the repo, so a film can't drift from the product and is re-cut by a command.

1. **The script, as data** (`web/src/lib/films.ts`, beside `scenes.ts`). A film names its page, its actor (the same
   persona as the page's product view) and its starting state (the example scenario, prepared as `scene-prep.ts`
   prepares the views). Each beat is a narration line in Arabic (with diacritics, for the voice) and in English, its
   caption (the same line without diacritics), and what happens on screen: a page, a click, typing, a scroll. Targets
   are named by `data-show` marks on the product's own elements, never by position or wording, so a copy change
   doesn't break a film.
2. **Played in the real product.** Playwright opens the page in show mode (`/show/`), which runs the real product as
   that person on the example scenario, in memory: every take is identical and nothing a visitor holds is touched. Here
   the page is opened directly, not framed, so it can be clicked. A pointer moves to each target and pulses on the
   click; the browser's screencast gives the frames, at 1920 × 1080 and double pixel density.
3. **Voice first, then picture.** Each line is spoken before recording, and its beat holds exactly as long as the line,
   so voice and picture meet without editing.
4. **Assembly** (ffmpeg): H.264 MP4 with the index at the front, AV1 WebM where browsers play it, a poster frame, and
   captions as WebVTT in both languages. Files go to `web/public/media/films/<page>.<lang>.{mp4,webm,vtt,jpg}`.
5. **On the page.** The use case page shows its film in place of its product view: poster first, played on request,
   loaded only when it comes into view, captions on for viewers without sound, and a still product view where the film
   isn't made yet. Reduced motion never autoplays.

### Keeping them current, automatically

- **A check in every build.** CI plays every film's beats against the current product without recording: a target
  that is gone, or a step that no longer leads where the script says, fails the build and names the film. A changed
  workflow can't leave a stale film on the site unnoticed.
- **Re-cut by a job.** Each film's record holds a fingerprint of its script and of the product build it was cut from.
  A workflow run (on demand, or after a merge that changes a filmed page) cuts every film whose fingerprint moved and
  commits the new files. The check in the build says which ones are due.

### The voice

| Option | Quality | Cost |
|---|---|---|
| Piper, open source, offline (`ar_JO-kareem`) | Clear but synthetic | Free: drafts, timing and script review |
| Azure neural voices in Kuwaiti Arabic (`ar-KW-FahedNeural`, `ar-KW-NouraNeural`) | Natural, Gulf accent | A few cents a film (needs an account: the owner's decision) |
| A Kuwaiti presenter, recorded from the same script | Best for government and bank audiences | A session fee |

The voice is one setting: drafts with Piper; the published films with the voice the owner picks, and every film
re-cut around it.

### When

After the workflows are final: the scripts first (one file, reviewed in both languages), then the check in CI, then the
cut. The first cut of 6 October (an importer walkthrough, 71 seconds, Piper's voice) proved the capture and assembly;
its scenes become the first pages' scripts.

## Part 2: making the site state of the art

What makes a B2B site stand out now is showing the product working rather than describing it, and being fast and
calm while doing it. Ranked by what it does for a visitor deciding whether Sila is for them:

1. **The product, live, in place of mock-ups.** Done on 6 October: every product view on the site is the real product
   page, opened as its person on the example scenario (`/show/`, `web/src/lib/scenes.ts`), in the visitor's language.
   Nothing on the site is drawn by hand, so nothing can drift; a test opens every frame the built site holds.
2. **A guided try-it.** "See it as an importer": five steps through the real demo (open a file, a document arrives, a
   mismatch is flagged, release, the declaration sheet), with a one-line note per step. The demo already runs in the
   browser; this adds the guide layer. One per actor, linked from each party's panel on the home page.
3. **One shipment, told by scrolling.** A pinned section where the shipment moves from supplier to customs as the
   visitor scrolls and the file beside it fills in: documents arriving, checks turning green, the release. Built on
   the scroll-driven animation the site already uses, so it costs nothing on a phone and stays still with reduced
   motion.
4. **The films (Part 1)**, each on its functionality page.
5. **Verify from the home page.** A field that takes a document number and shows the real result in place: the
   fastest way to show "signed at the source" to a bank or an officer.
6. **Page transitions.** The browser's View Transitions between pages (a card grows into its page, the header stays
   put), in the same easing as the opening slide.
7. **A performance budget in CI.** The opening is a film; keep the first paint under 2.5 s on 4G (poster first, AV1
   where it plays smoothly, previews loaded as they come into view) and fail the build when a page goes over.
8. **Arabic typography pass.** IBM Plex Sans Arabic weights and line heights tuned per heading size, numerals
   consistent, mirrored icons checked on every page.
9. **A trust page that proves rather than claims.** Enter a file's reference and see its record's proof: the chain of
   fingerprints and the public anchor.
10. **Accessibility to WCAG 2.2 AA.** The opening, the tabs and the menus checked with a screen reader and the
    keyboard, in both languages.

Done on 6 October: the opening is now a curtain (the film alone, then the site slides up over it by itself or with
the first scroll; the header arrives with the sheet); the home page is one section per party with that party's
product view, then how a shipment runs and why the record holds, each fact said once; the bank pages, use cases and
answers describe the bank as it works now (a link from the importer; the bank decides in its own systems).

Suggested order from here: 2, 3 and 4 together, as they share the scripted product.
