# Arabic walkthrough films, and the website from here

Two things the owner asked for on 6 October: how Sila's demo videos get made, in Arabic, one per actor; and what would
make the public site state of the art. Part 1 is the plan, with a working first cut. Part 2 is the brainstorm, ranked.

## Part 1: walkthrough films in Arabic

### What we make

One short film per actor, each the jobs that actor does in Sila, from the real product. Arabic first; the English cut
comes from the same script.

| Film | Length | What it shows |
|---|---|---|
| Importer | 90 s | Open a file (supplier, goods from the tariff, the deal, transport, broker); the checklist and who owes what; a mismatch flagged and corrected; release to the broker, the bank and customs |
| Exporter or supplier | 60 s | The request link with no account; upload; Sila reads the fields and the sender confirms; a mismatch comes back at once; the corrected version |
| Forwarder and shipping agent | 60 s | The transport document into the client's file; a bill of lading issued as an eBL and handed over; the arrival notice and the delivery order |
| Customs broker | 75 s | The desk across clients; a file ready to declare; the declaration sheet and the filing package; filing stays in the customs system |
| Bank | 45 s | The link the importer shares; the documents, each signed and verifiable; uploading the letter of credit it was asked for; a message to the importer |
| Customs officer | 75 s | A shared file before arrival; what to look at first and the duty at stake; scan-to-verify; the monthly integrity brief |
| Approving agency | 45 s | The heads-up desk: regulated goods before arrival, measures, the decision recorded with the agency's reference |
| The whole shipment | 90 s | One file across every actor, opening on the sea film; for the home page and meetings |

Rules for every film, from CLAUDE.md: only what the product does today; the decision always stays with its owner
(customs, the agencies and banks decide in their own systems, Sila is never shown granting); the example companies are
the demo's own, with no invented stories; Kuwait appears as product fact.

### How they are made (`brand/film/walkthrough.cjs`)

Everything is code, so a film is re-cut in minutes whenever a screen changes, and the Arabic and English cuts never
drift apart.

1. **Script as data.** Each scene is a narration line, its on-screen caption and what happens on screen (pages, clicks,
   a slow scroll). The films live in one file, one list per actor.
2. **Voice first.** Each line is spoken before anything is recorded, and the scene then holds exactly as long as its
   line, so voice and picture line up with no editing.
3. **Capture from the product.** Playwright drives the demo build in Arabic (right to left) with the demo's own data,
   so every take is identical. A pointer moves to what it clicks and pulses on the click; captions sit in a bar at the
   foot. Frames come over the browser's screencast, sharper than a screen recorder.
4. **Assembly.** ffmpeg turns the frames into 30 fps H.264, lays each line on at its scene's start, and writes MP4 with
   the index at the front (it starts playing while it downloads). AV1 and a 9:16 phone cut (the same script on a phone
   viewport) follow the same way as the hero reel.
5. **Where they go.** `/media/films/` beside the reel; each solutions page gets its actor's film, the home page the
   whole-shipment film. Captions also ship as WebVTT for viewers who watch without sound.

### The voice

| Option | Quality | Cost | Notes |
|---|---|---|---|
| Piper, open source, offline (`ar_JO-kareem`) | Clear but synthetic; misreads some words without diacritics | Free | Used for the first cut and for drafts: timing and script review |
| Azure neural voices, Kuwaiti Arabic (`ar-KW-FahedNeural`, `ar-KW-NouraNeural`) | Natural, Gulf accent | Pay per character; a 70-second film is a few cents | Needs an Azure account: the owner's decision (spending money) |
| A Kuwaiti presenter, recorded per script | Best for government and bank audiences | A session fee | The script and timings come from the same file; the recording replaces the lines |

Recommendation: drafts with Piper now; the published films with a Kuwaiti voice (Azure ar-KW or a presenter) once the
owner picks one. Swapping the voice is one setting; the films re-cut themselves around the new lines.

### First cut (6 October)

The importer's film, 71 seconds, 1600 × 900, Arabic interface, captions, pointer and Piper's draft voice. Seven
scenes: the site, the importer's home, the shipment file and its checklist, the checks, the supplier's request link,
the release, the close. What the next cut adds:

- Actions, not only screens: opening a new file through the wizard, a correction coming back, a release being signed.
- 1920 × 1080 at double pixel density (text stays crisp on a large screen), with the product zoomed slightly for reading.
- Diacritics on the narration where Piper misreads (or the final voice).
- A three-second open on the sea film and a close on the logo.

## Part 2: making the site state of the art

What makes a B2B site stand out now is showing the product working rather than describing it, and being fast and
calm while doing it. Ranked by what it does for a visitor deciding whether Sila is for them:

1. **The product, live, in place of mock-ups.** The previews on the site are hand-built copies of product screens, and
   they drift (the bank preview still showed the old model until today). Render them from the product's own
   components and the demo's data instead, in both languages, so the site always shows what Sila does now.
2. **A guided try-it.** "See it as an importer": five steps through the real demo (open a file, a document arrives, a
   mismatch is flagged, release, the declaration sheet), with a one-line note per step. The demo already runs in the
   browser; this adds the guide layer. One per actor, linked from each party's panel on the home page.
3. **One shipment, told by scrolling.** A pinned section where the shipment moves from supplier to customs as the
   visitor scrolls and the file beside it fills in: documents arriving, checks turning green, the release. Built on
   the scroll-driven animation the site already uses, so it costs nothing on a phone and stays still with reduced
   motion.
4. **The films (Part 1)**, each on its actor's page, with chapters.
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

Suggested order from here: 1 (correctness first), then 2, 3 and 4 together, as they share the scripted demo.
