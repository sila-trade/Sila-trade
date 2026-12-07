# The second audit: the owner's answers

Asked in rounds of five, 7 December 2026, on the findings in `REGISTER.csv` that need the owner's call. The others
(plain defects whose fix follows from the law, the code or an earlier decision) are fixed as their cards say. Once every
round is answered, the findings and these answers are compiled into the work plan.

## Round 1

1. **LW-01, goods tied to Israel** (Law 21/1964: goods made in Israel, goods shipped from there, and dealings with
   anyone resident there). **A full ban:** the port of loading in Israel, or a supplier registered there, stops the
   broker's approval as any full ban does.
2. **LW-02 and LW-05, the UN's bans on goods** (North Korea; Somali charcoal). The owner asked whether Kuwait is bound
   to comply. Answered in round 2 (below); the decision is asked again there.
3. **FL-01, when the seller may close the file.** **(a)** The seller may close it only until the importer has paid or
   holds title (the original bills or the eBL); after that, closing needs the importer's agreement.
4. **DT-02, the freight invoice under EXW, FCA, FAS and FOB.** **(a)** It stops the broker's approval while it is
   missing: its figure is part of box 28. The owner asked whether it needs a step of its own: it already is a document
   of its own on the checklist (rule T-FREIGHT, asked of whoever pays the freight, due before the declaration); the fix
   makes its absence hold the approval instead of only warning.
5. **SC-05, a file's signatures and audit lines after ten years.** **(a)** Deleted with the file; the ledger keeps only
   hashes, which still prove nothing was changed.

## Round 2

The owner's question from round 1 (Q2), answered: yes. Security Council decisions taken under Chapter VII bind every UN
member (UN Charter, Art. 25), and Kuwait has been a member since 1963. The North Korea goods bans (Res. 1718 (2006) and
the resolutions after it, up to Res. 2397 (2017)) and the Somali charcoal ban (Res. 2036 (2012), reaffirmed most
recently by Res. 2806 (2025)) are such decisions. The audit did not find Kuwait's own measure implementing these goods
bans; that point stays marked uncertain.

6. **LW-02 and LW-05, the UN's goods bans.** **(a) A full ban:** North Korean goods the UN bans, and Somali charcoal,
   stop the broker's approval as any full ban does.
7. **SC-03, one large brokerage holding the server.** **(a)** Fixed before any real company is on Production: a desk's
   files load in pages, never the whole state at once.
8. **SC-08, memory for large filing packages.** The owner asked for the efficient way rather than trimming memory: the
   package is built once, in the background, when the declaration is filed (or when it is first asked for), kept in
   storage like any other file, and streamed to whoever downloads it, piece by piece. The server never assembles a
   package in memory on a request. The hosting plan stays as it is.
9. **UI-04, "Ask Sila's team" for banks, shipping agents and lines.** **(a)** They may ask too, with a Messages page for
   the answer.
10. **UI-05, what the public verify page shows.** The owner asked which page: asked again in round 3.

## Round 3

10. **UI-05, the public page "Verify a document" (`/verify/`).** **Removed** (the owner: useful to no one). Officers
    keep their look-up of any number inside the customs desk, and the parties on a file see its fingerprints there. The
    page, its links (header, footer, sign-in page, the not-found page, the FAQ entry), `GET /api/verify` and the
    monthly brief's line "Check this PDF at /verify/ by its SHA-256" go with it.
11. **UI-07, the language of e-mails.** Every e-mail carries both languages, as today (the owner: anyone outside
    Kuwait must see English too). Which comes first: the person's own language once they have signed in; before that,
    their company's country (Arabic first for Kuwait, customs, the agencies and other Arabic-speaking countries; English
    first elsewhere).
12. **DR-12, the AI reader.** The owner asked when this was decided: on 6 December, batch 5 of the first audit's
    questions (`docs/audit/OWNER-ANSWERS.md`, item 5, on OD-27): "no AI reader; Sila reads documents by OCR and fixed
    rules only; the AI provider stays off for good" (the owner: AI invents answers). Arabic is read by the same OCR.
    So **(a)**: the reader's AI code and its setting are removed, and CLAUDE.md's line says documents are read by OCR
    and fixed rules only.
13. **Screenshots.** **(a)** Taken while fixing: each fix's proof has a before and after screenshot.
14. **How the fixes ship.** **One release** (the owner): all fixes collect on the work branch, each its own commit
    with its tests, in order of severity; then one CI release run and Test, on the owner's word.
