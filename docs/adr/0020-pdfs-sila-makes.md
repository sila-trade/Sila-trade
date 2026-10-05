# 0020 · The PDFs Sila makes are made on the server from the documents' own files, and kept

**Context.** Sila hands parties PDFs it puts together: the document set for the bank, the filing package the broker
attaches in MicroClear. Until now the browser printed them: each document redrawn from its fields, the bytes
different on every print, nothing kept by Sila, nothing to check a copy against, and no way to put Sila's seal on
them.

**Decision.**
- **Made on the server, from the files.** A set's PDF is a schedule Sila writes (the case, the parties, its check
  against the terms, the documents with their fingerprints, how to verify) followed by each document as the company
  that sent it uploaded it: a PDF's own pages, a photo on a page; a document with no file of its own (an electronic
  record), or a file a PDF can't carry, gets a page of its details. Every page carries the set's reference and its
  place in the set (`server/src/pdf/bank-set.ts`).
- **Made once, kept, the same after.** The first request makes it from the whole set (so it doesn't depend on who
  asked), keeps it as a file and records its SHA-256, size and pages on the set through `recordSetPdf`, a command only
  Sila takes, so the record is in the ledger like any other change. Every request after gets the kept bytes. Its
  dates are the set's, not the clock's.
- **Who gets it.** Whoever sees the set in their own state (`/api/bank-sets/:id/pdf`); anyone else is told it isn't
  there.
- **The filing package** (`/api/files/:id/package`, `server/src/pdf/filing.ts`) follows the same path: the check
  report, the declaration's values in the order they are keyed into MicroClear, then each document as its sender
  uploaded it. It is the broker's alone and is made from the documents as the broker holds them (so nothing the
  importer hasn't released reaches it). It is kept for the file's current check report (`recordPackagePdf`); a change
  on the file gives a new report and a new package, and the ledger keeps each.
- **Verifiable.** `/api/verify` takes the PDF's SHA-256 and answers with the set it is, or, for a package, the check
  report it is and when it was made.
- **Sila's seal.** The kept PDF is where Sila's PAdES seal goes once there is a certificate to seal with (an HSM or a
  qualified provider): the owner's choice, still open.
- The demo keeps printing the page.

**Costs.** Documents uploaded as TIFF or WebP appear as a details page, not as the image. The schedule is written in
the standard PDF fonts, so names are in English. A set's PDF is kept for good once made: a later change to a document
in it (a correction) makes a new document, and a new set carries it.
