# The second audit: the work plan

Proposed 7 December 2026 from the 63 verified findings (`REGISTER.csv`, `FINDINGS.md`) and the owner's answers
(`OWNER-ANSWERS-2.md`). Every finding is fixed; none is dropped.

## How it ships

1. One release (the owner, round 3). All fixes collect on the work branch `wip/r0-2026-12-06`, one commit per finding
   (or per pair where two share one fix), with its tests, `scripts/check.sh`, and the db lane where server code changed.
2. Order: the 2 critical and 12 high findings first, then the 31 medium, then the 18 low, so the batch can be cut
   after the highs if the owner wants an earlier release.
3. Each finding's proof test (`server/test/zz-audit/`) moves into the normal tests once its fix passes it, so CI keeps
   checking it. A fix shown on a screen has a before and after screenshot in `docs/audit/2/shots/`.
4. When the batch is done: merge into `sila-redesign`, CI's release run by hand, then Test, on the owner's word.
   `docs/build/RELEASES.md` is updated with the release.

## The work, by area

| Area | Findings | What changes |
|---|---|---|
| 1. Bans and the law | LW-01 (C), LW-02 (H), LW-05 (M), LW-03 (H), AG-01 (H), LW-04 (M), LW-06 (M), LW-07 (L), LW-08 (L) | `law.ts`, the curated bans, the broker's approval rule |
| 2. Keys, retention and the server's safety | SC-01 (C), SC-02 (H), SC-09 (M), SC-04 (M), SC-05 (M), SC-06 (M), SC-07 (M), SC-10 (L) | `auth/yearly.ts`, `ops/retention.ts`, sessions and API keys, Keycloak timeouts, the redirect guard; plus the privacy texts' CITRA line (the verifier's note) |
| 3. Scale | SC-03 (H), SC-08 (M) | a desk's files load in pages; the filing package is built once in the background, stored, and streamed |
| 4. Appointment and closing | FL-02 (H), UI-01 (H), FL-01 (H) | ending a broker's appointment, and who may close a file once the importer has paid or holds title |
| 5. The declaration and its value | DT-02 (H), DT-01 (H), DT-03 (M), DT-04 (M), DT-06 (L), DT-07 (L), DT-08 (L), DT-09 (L), DT-10 (L), DT-11 (L), DT-05 (L), DR-10 (L) | box 28, currencies, freezing a filed declaration, rounding, the filing package, the regulation watcher, the CBK rate |
| 6. Credits and the banks | FL-03 (M), FL-04 (M), FL-05 (M), FL-06 (M), FL-07 (M), FL-08 (L) | examined versus presented, release of documents, maturity dates, Kuwait's weekend |
| 7. Reading documents | DR-01 (H), DR-02 (H), DR-03 (M), DR-04 (M), DR-05 (M), DR-06 (M), DR-07 (M), DR-08 (M), DR-09 (L), DR-11 (L), DR-12 (L) | number formats, units, multi-page tables, Hijri dates, TIFF and WebP; the AI reader removed |
| 8. The agencies' desks | AG-02 (M), AG-03 (M), AG-04 (M), AG-05 (M), AG-06 (L) | samples after release, checked marks on corrected certificates, preview to acting, PAFN's line, officers' heads |
| 9. Screens and e-mails | UI-02 (M), UI-03 (M), UI-04 (M), UI-05 (M), UI-06 (M), UI-07 (L), UI-08 (L) | date field, held e-mails, Ask Sila's team, the verify page removed, undelivered e-mails, e-mail language |

C critical, H high, M medium, L low. Each finding's card in `FINDINGS.md` says what to change, where, and the test.

## The owner's answers that change a card's fix

- LW-01, LW-02, LW-05: full bans that stop the broker's approval (Israel; the UN's North Korea goods; Somali charcoal).
- FL-01: the seller may close only until the importer has paid or holds title.
- DT-02: a missing freight invoice holds the approval under EXW, FCA, FAS and FOB.
- SC-03: paging, before any real company is on Production. SC-08: built in the background, stored, streamed.
- SC-05: a file's signatures and audit lines are deleted with it; the ledger keeps hashes only.
- UI-04: banks, shipping agents and lines may ask Sila's team, with a Messages page.
- UI-05: the public verify page is removed, with its links, `GET /api/verify` and the monthly brief's line.
- UI-07: both languages always; the person's own first after sign-in; before it, Arabic first in Kuwait, English outside.
- DR-12: the AI reader's code and setting removed; CLAUDE.md's line changed to OCR and fixed rules only.
