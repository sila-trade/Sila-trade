# FL: file flow, roles and money (second audit)

Agent FL. Commit audited: `7f1b7a95` on `sila-redesign` (checkout `/home/user/wt`, its head adding only the prompt).
Area: section 6, row 4. Proofs: `server/test/zz-audit/FL/FL-01.test.ts` … `FL-08.test.ts` (one per card, `<ID>.test.ts`), core lane, no database
(`cd server && npx vitest run test/zz-audit/FL/`). On `7f1b7a95` all 11 tests in the 8 files fail, each for the reason its card gives.
No screenshots were taken: FL ran no server of its own (section 3 gives it none), and every card is proved through the
commands and the rules the screens are drawn from.

Summary: 8 findings: 0 critical, 2 high, 5 medium, 1 low.

| ID | Severity | Section | Title |
|---|---|---|---|
| FL-01 | High | The file's flow and roles | The seller closes the importer's file after the importer has paid for the goods, or while it holds the original bills |
| FL-02 | High | The file's flow and roles | The broker files a declaration after the importer has ended its appointment, and the file can't go to another broker |
| FL-03 | Medium | Banks and money | Under a credit, the importer records that its bank released documents the bank hasn't examined yet |
| FL-04 | Medium | Banks and money | After the importer records that its bank released the documents, the bank can still record them unpaid and return them |
| FL-05 | Medium | Banks and money | A credit that pays at maturity tells the importer to settle now, and says the documents are released only after it pays |
| FL-06 | Medium | Banks and money | A credit "available with any bank" (or with the issuing bank) isn't extended when it expires on Kuwait's weekend |
| FL-07 | Medium | Banks and money | A credit's maturity is counted from the wrong date ("after B/L date", "after sight"), and the bank's correct date is flagged |
| FL-08 | Low | E-mails and notices | The importer's notice of a credit honoured at maturity runs two sentences together |


---

## FL-01 · High · The file's flow and roles

**Title.** The seller closes the importer's file after the importer has paid for the goods, or while it holds the
original bills.

**Where.** Seller → file → Close the file (the seller's "End"), on a file whose goods are at sea. Server: `cancelShipment`.

**What it's about.** Once the goods are shipped, the importer can no longer close the file. The owner decided (OD-17,
batch 3) that such a file ends when the goods are cleared, or when the seller takes them elsewhere. The seller can take the goods
elsewhere only while it still controls them: it hasn't been paid, and it hasn't given up the transport document that
carries title.

**What's wrong.** `policy.ts sellerEnds` lets the seller close any file whose goods are on their way. It does not check
whether the seller was paid or whether it has given up title. Two cases, both proved:
1. The file is paid in advance. The seller confirmed that the importer's money reached it (`confirmPayment`). The goods
   are shipped on a sea waybill naming the importer as consignee. The seller then calls
   `cancelShipment(…, "Sold to another buyer")`, and the file is cancelled for everyone.
2. The file is on open account with a paper bill of lading. The seller recorded sending the full set of originals to the
   importer (`sendOriginals`), and the importer recorded receiving them (`receiveBills`). The seller still closes the file.
In both cases the importer cannot reopen the file or stop the closing. Its broker loses the file. Every party is told the
file was closed "Sold to another buyer".

**What it threatens.** The importer may lose the file it clears its goods on, for goods it has paid for or holds the bill
for, by the other party's act alone. Its clearance may be delayed while it opens a new file, and the goods may be held at
the port meanwhile. The file's record shows a sale ended that the law does not let the seller end.

**How it should be.** After shipment, the seller may close the file only while it still holds the goods' title and has
not been paid:
- paid in advance (`advanceReceived` recorded): refused;
- the original bills sent to the importer or received by it, or an eBL whose holder is the importer: refused;
- a sea waybill naming the importer as consignee on a file paid in advance or on open account: refused, unless the
  importer agrees;
- under a collection or a credit, the existing bank rules apply (`bankHolds`, `creditStands`).

When refused, the file ends only by clearance. The importer may still close the file with the seller's agreement. Where
the importer has neither paid nor received the title, today's behaviour stays.

**The fix.** In `web/src/lib/sila/policy.ts`, function `sellerEnds`, add to the condition:
`&& !s.advanceReceived && !s.advanceSent && !s.originals?.receivedAt && !s.originalsSent?.what?.bills && !(eblHolderOf(eblDoc) === s.importer)`,
where `eblDoc` is the file's active eBL. Do this with a helper `titleWithImporter(st, s)` in `bills.ts`.
`cancelShipment` (`actions.ts:3109`) reads `sellerEnds`, so the seller falls back to `needAmend` and is refused with
`not_importer`. Give it its own code, `paid_or_title_passed`, with words that say why. `canClose` (`policy.ts:632`) follows
`sellerEnds` and needs no change.

**The test.** `server/test/zz-audit/FL/FL-01.test.ts`. It asserts that in both cases `sellerEnds` is false,
`cancelShipment` by the seller throws, and `s.cancelled` stays undefined. It fails on `7f1b7a95`: `sellerEnds` is true and
the file is cancelled.

**Basis.** OD-17 (batch 3: the file ends when cleared "or when the seller takes the goods elsewhere"; the owner said the
logic was still to be worked through). Incoterms 2020 CIF A2 (delivery on board) and A6/B6 (the usual transport document
enables the buyer to claim the goods from the carrier). The Hague Rules 1924, Art. 3(3)–(4), as the code itself cites:
the carrier delivers against the transport document. Kuwait's Maritime Commercial Law, the articles on the bill of
lading's holder (the code cites Arts. 177, 178 and 185): **uncertain** on the exact article; for VF to check at source.

**How checked.** Core stand, seed `seed(AT)`, new files opened with `createShipment` (gulf ← ningbo, CIF Shuwaikh).
The full sequence is in `server/test/zz-audit/FL/FL-01.test.ts`.

**Confidence.** The behaviour is checked. The exact conditions under which the seller still controls the goods (the sea
waybill case) are medium: they are the owner's to settle as OD-17 said.

**For the developer.** `web/src/lib/sila/policy.ts:659` (`sellerEnds`), `:650` (`goodsUnderway`), `:632` (`canClose`);
`web/src/lib/sila/actions.ts:3105-3112` (`cancelShipment`).

**First audit.** This comes from the fix of SCN-001 (`da0879a9`). It is a new defect in that fix, not a reopening.

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## FL-02 · High · The file's flow and roles

**Title.** The broker files a declaration after the importer has ended its appointment, and the file can't go to another
broker.

**Where.** Importer → Partners → broker → End. Then Broker → file → Record the filing. Importer → file → Choose broker.

**What it's about.** A customs broker declares goods only under the owner's authorisation (the appointment). Sila's own
rule for this says: "The importer's appointment of this broker has ended. The importer has to appoint a broker again
first" (`procedure.ts NOT_APPOINTED`). The owner decided that a correction after approval and before filing sends the
declaration back to draft: until filing, the declaration is still Sila's to change.

**What's wrong.** File `SF-26-0398`: the licensed broker approves the declaration. The importer then ends the appointment
(`endMandate`, state `ended`).
- `brokerOff` takes the broker off only files that are not declared (`!isDeclared`). An approved declaration counts as
  declared, so the ended broker stays on the file.
- `fileBlockers` does not check the appointment. Its comment reads: "the appointment counts when the declaration was
  approved under it: one that lapses … doesn't undo the approval". The ended broker then records the filing
  (`recordFiled … "TD-26-778899"` succeeds), and the declaration is filed.
- The importer tries to give the file to another broker: `chooseBroker` refuses with `not_your_file`, because the file is
  declared.
- The notice tells the importer to "Name another broker for your files not yet declared". The Arabic says
  "لم يُقدَّم بيانها بعد", which means "not yet filed", so it promises the importer that this file is back with it. It is not.

**What it threatens.** A declaration filed in the importer's name by a broker whose authority the importer withdrew. The
importer may answer to customs for a declaration it no longer authorised. Its goods may be held while it can't hand the
file to its new broker. This is a wrong declaration filed (high).

**How it should be.** Ending an appointment counts at once for every file not yet filed. On a file whose declaration is
approved and not filed, the declaration goes back to `not_ready` and the broker comes off the file, as on a draft. The
importer is told that this file waits for a broker. Recording the filing is refused when the importer ended the
appointment. An appointment that merely lapses can keep today's rule if the owner wants it.

**The fix.**
- `web/src/lib/sila/actions.ts` `brokerOff` (`:5854`): in the second loop, take files with
  `declStage(x) === "approved"` as well as those not declared. For those, reset the declaration as the draft branch does,
  and also delete `approvedBy`, `approvedAt` and `rates`.
- `web/src/lib/sila/procedure.ts` `fileBlockers` (`:438`): add
  `if (st.mandates.some((m) => m.importer === s.importer && m.broker === a.org && m.state === "ended") && !inForce(st, s.importer, a.org)) out.push(NOT_APPOINTED)`.
- `msg-catalogue.ts` `notice.endMandate.2` and `.4`: say "not yet filed" in English too, matching the Arabic.

**The test.** `server/test/zz-audit/FL/FL-02.test.ts`. It approves the declaration, ends the appointment, and asserts
that `recordFiled` by the ended broker throws and the declaration is not `filed`. It fails on `7f1b7a95`.

**Basis.** GCC Common Customs Law Arts. 110–111 (the broker acts under the owner's authorisation), as the code cites at
`procedure.ts:290-291` and `:415`. The owner on DOC-001 (before filing, the declaration is still corrected in Sila).
Kuwait Civil Code on the revocation of agency: **uncertain** on the article; for VF.

**How checked.** Core stand, seed file `SF-26-0398` (importer dhow, broker mirqab). Commands: `approveDeclaration`,
`endMandate`, `chooseBroker` (refused `not_your_file`), `recordFiled` (accepted).

**Confidence.** The behaviour is checked. That the ended appointment should also stop the filing is medium: MicroClear
keeps its own delegation, but Sila should not record the filing as authorised or keep the importer from moving the file.

**For the developer.** `web/src/lib/sila/actions.ts:5829` (`endMandate`), `:5863` (`brokerOff`, `!isDeclared(x)`),
`:5310` (`chooseBroker`), `:6756` (`recordFiled`); `web/src/lib/sila/procedure.ts:438-442` (`fileBlockers`);
`web/src/lib/sila/msg-catalogue.ts:607`, `:609`.

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## FL-03 · Medium · Banks and money

**Title.** Under a credit, the importer records that its bank released documents the bank hasn't examined yet.

**Where.** Importer → file → Banks → "Record its release" (`recordBankRelease`), while the issuing bank, working on Sila,
holds the originals.

**What it's about.** Under a credit, the issuing bank examines the presentation and then honours it or refuses it. Only
documents it honoured are released to the applicant. Refused documents are held or returned (UCP 600 Arts. 14–16).
Principle 7: Sila never shows a party granting what another body decides. The importer may record its bank's release
from the bank's notice, with the bank's reference. That record is meant for a bank that works outside Sila, or one that
has decided.

**What's wrong.** `policy.ts bankReleaseDue` returns true when the bank has not yet acted on any set
(`return !acted.length || …`). File `SF-26-0415`:
- the seller presents;
- the bank, working on Sila, records the originals received (`receiveOriginals`, `QB-IN-1`), and its next acts are
  `["complying","discrepant"]`;
- `canRecordBankReleaseFromNotice` is true, and `recordBankRelease(…, "QB-REL-1")` succeeds;
- the bank then refuses the documents and returns them (`discrepant` with `returning`, then `returned`), and the importer's
  "released" record stays on the file.

The same holds under a collection before the bank has presented the documents to the importer.

**What it threatens.** The file shows documents released that the bank never released, and then refused. The broker is
told the importer has the documents (`tellBrokerIfReady`). The declaration's "originals at the bank" flag goes away. The
importer may act on a release that never happened.

**How it should be.** Where the bank has recorded the originals received in Sila, the importer's record of their release
waits for the bank's decision: honoured under a credit, presented under a collection. In both cases the release must be
among the set's next acts (`nextActs` includes `released`, `accepted` or `delivered`). Where the bank works outside Sila
and has acted on no set there, today's rule stays.

**The fix.** In `web/src/lib/sila/policy.ts` `bankReleaseDue` (`:951-962`), compute the sets the bank received
(`receivedOf(x)`) or acted on. Return true only if every such set's `nextActs` includes `released`, `accepted` or
`delivered`. Keep `!acted.length` only for a bank that has neither received nor acted on any set in Sila.

**The test.** `server/test/zz-audit/FL/FL-03.test.ts`. After the originals are received and before any decision, it
asserts that `canRecordBankReleaseFromNotice` is false, `recordBankRelease` throws, and `bankRelease` stays undefined. It
fails on `7f1b7a95`.

**Basis.** UCP 600 Arts. 14(b), 15, 16(c)(iii) (ICC, 2007 revision, in force). CLAUDE.md principle 7 (decisions stay with
whoever owns them).

**How checked.** Core stand, seed file `SF-26-0415` (kap, siam, qibla). Commands: `makeBankSet`, `presentBankSet`,
`receiveOriginals`, `recordBankRelease`.

**Confidence.** Checked.

**For the developer.** `web/src/lib/sila/policy.ts:941-962`; `web/src/lib/sila/actions.ts:5030` (`recordBankRelease`).

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## FL-04 · Medium · Banks and money

**Title.** After the importer records that its bank released the documents, the bank can still record them unpaid and
return them.

**Where.** Bank → file → set → "Not paid by the importer" / "Documents returned", after Importer → "Record its release".

**What it's about.** Under a collection against payment, the collecting bank releases the documents only against
payment (URC 522 Art. 7). If the importer doesn't pay, the bank records them unpaid and acts on the seller's
instructions (Art. 26). The file should keep one account of what the bank did.

**What's wrong.** `bankAct` checks only `nextActs` and never reads `s.bankRelease`. File `SF-26-0415`, set to D/P:
- the bank presents the documents (advice `PAY-1`);
- the importer records the bank's release from its notice (`QB-REL-9`);
- the same bank then records `unpaid` (`QB-UNP`) and `returned` (`QB-RET`). Both are accepted.

The file ends with `bankRelease` (released, paid) and the set's acts `["presented","unpaid","returned"]`, with
`bankSettled` set.

**What it threatens.** Two contradicting records of the bank's decision. The importer's broker was told to declare from
documents the bank later returned unpaid to the seller. The seller and the importer read different stories.

**How it should be.** Once the importer has recorded the release from the bank's notice, that is the bank's act on the
set. Either record it on the set as `released` (with the bank's reference and `recordedBy` the importer), or refuse the
bank's contrary acts with a clear code (`released_recorded`) that names the importer's record and lets the bank correct
it.

**The fix.** In `web/src/lib/sila/actions.ts` `recordBankRelease` (`:5030`), when a set at `s.bank` has `released` (or
`accepted`) among its `nextActs`, append that act to the set:
`{ kind, ref: theirs, at: t, by: a.person, recordedBy: a.org }`. `nextActs` then moves on to `remitted`, and `unpaid` is
no longer offered. In `bankAct` (`:4524`), add
`needSaid(!s.bankRelease || !["unpaid","returned","discrepant","dishonoured"].includes(kind), "released_recorded", …)`.

**The test.** `server/test/zz-audit/FL/FL-04.test.ts`. It asserts that after the importer's record, `recordBankAct(…,
"unpaid")` throws and the set's acts don't include `unpaid`. It fails on `7f1b7a95`.

**Basis.** URC 522 Arts. 7(a)–(b), 26(c) (ICC Publication 522, 1995 revision, in force). CLAUDE.md principle 7.

**How checked.** Core stand, seed file `SF-26-0415` set to `cad`/`dp`. Commands: `answerCollection`,
`setCollectionTerms`, `makeBankSet`, `presentBankSet`, `receiveOriginals`, `sendAdvice`, `recordBankRelease`,
`recordBankAct unpaid` (accepted), `recordBankAct returned` (accepted).

**Confidence.** Checked.

**For the developer.** `web/src/lib/sila/actions.ts:4524-4528` (`bankAct`), `:5030-5048` (`recordBankRelease`);
`web/src/lib/sila/bank.ts:826-847` (`nextActs`, collection branch).

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## FL-05 · Medium · Banks and money

**Title.** A credit that pays at maturity tells the importer to settle now, and says the documents are released only
after it pays.

**Where.** Importer → file (lead "settle the documents"), and its notice "Qibla Bank accepted the documents as complying".

**What it's about.** A credit available by deferred payment or by acceptance is honoured at a maturity (UCP 600 Art. 2
"honour" (b) and (c), Art. 7(a)(iii)–(iv)). Sila added these credits in the fix of INT-003 (`f7942817`). In practice the
issuing bank releases the documents to the applicant against its undertaking, and the applicant reimburses at maturity.
What the applicant pays, and when, is the bank's to decide under its agreement with the applicant.

**What's wrong.** File `SF-26-0415`, credit set to `availableBy: "deferred"`, 90 days after sight. The bank honours it
with maturity 7 March 2027.
- `importerAsk` returns `"settle"`: under a credit it is always "settle" once the set complies (`bank.ts:588`).
- The importer's notice reads: "Reference QB-EX-1. It pays at maturity, on 7 Mar 2027.It sends you its request for
  payment, and releases the documents to you once you have settled."
- The lead reads: "Next for you: settle the documents".
- Nothing marks the bank's payment at maturity. A release by the bank ends its part (`bankSettled`) at once
  (`actions.ts:4593`, and `:2575` for an eBL).

**What it threatens.** The importer is told to pay 90 days before the credit falls due, and to wait for the documents
until it does. It may pay early or delay clearance needlessly. Sila states a term the bank sets, which goes against
principle 7.

**How it should be.** For a credit that matures, after `complying` the importer is not asked to settle at once. Its line
says the bank pays the seller at maturity on that date and releases the documents as its agreement with the importer
provides. The reimbursement is due at the maturity, and the importer is reminded before it, as for an accepted draft
(`remindDue`). The bank's part runs until the maturity.

**The fix.**
- `web/src/lib/sila/bank.ts` `importerAsk` (`:588`): for `s.payment === "lc"` and a complying act with a `maturity`,
  return `"maturity"` once `kwDay(now) >= kwDay(maturity) - 7`, else `undefined`.
- `web/src/lib/sila/actions.ts` `bankAct` (`:4642-4645`): when `maturing`, choose
  `next = b("It releases the documents to you as its agreement with you provides; you reimburse it at maturity.", …)`.
- `remindDue` (`:7078-7093`): include `s.payment === "lc"` sets whose complying act has a `maturity`.
- `:4593` and `:2575`: don't set `bankSettled` before the maturity when `creditMatures(st, s)`.

**The test.** `server/test/zz-audit/FL/FL-05.test.ts`. It asserts that `importerAsk` is not `"settle"` after the deferred
credit is honoured, and that the importer's notice doesn't say "releases the documents to you once you have settled". It
fails on `7f1b7a95` (`'settle'`).

**Basis.** UCP 600 Arts. 2, 7(a)(iii)–(iv) (ICC, 2007, in force). The owner on OD-34 and INT-003 (credits paid later
added, "to be thought through properly when built"). CLAUDE.md principle 7. The applicant's reimbursement term is bank
practice: **uncertain** in its detail.

**How checked.** Core stand, seed `SF-26-0415`. Commands: `makeBankSet`, `presentBankSet`, `receiveOriginals`,
`recordBankAct complying` with maturity. Then `importerAsk`, the notices, and `planFor` for kap (title "Waiting for Qibla
Bank to send its request for payment", body "Next for you: settle the documents").

**Confidence.** The behaviour is checked. "How it should be" is medium (bank practice; the owner said to think it
through).

**For the developer.** `web/src/lib/sila/bank.ts:585-596`; `web/src/lib/sila/actions.ts:4593`, `:4636-4649`, `:2575`,
`:7078-7093`.

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## FL-06 · Medium · Banks and money

**Title.** A credit "available with any bank" (or with the issuing bank) isn't extended when it expires on Kuwait's
weekend.

**Where.** Importer → file → Close (the credit counts as expired); Seller → Present (flagged late, not presented
automatically); the credit's last day on every screen.

**What it's about.** When a credit's expiry date, or its last day for presentation, falls on a day the bank to which
presentation is made is closed, the date moves to that bank's next banking day (UCP 600 Art. 29(a)). Sila always
presents to the issuing bank on the file (`s.bank`), which is in Kuwait.

**What's wrong.** `bank.ts lastDayOf` extends the date only when the credit names no bank it is available with
(`k.availableWith?.trim() ? iso : bankOpenFrom(iso)`). The reader fills `availableWith` from field 41a on almost every
credit, with "Any bank" or the bank's name (`server/src/reader/rules.ts:1082`, `:1753`).

A credit expiring on Friday 8 January 2027:
- with `availableWith` empty: `presentBy` is 10 Jan and the credit stands on Saturday;
- with "Any bank", or with "Sila Test Bank" (the issuing bank itself): `presentBy` is 8 Jan and `creditStands` is false
  on Saturday 9 Jan.

So the importer's cancel then closes the file outright, with no cancellation of the credit (DEF-006). A presentation on
Sunday 10 Jan is flagged late, and Sila doesn't present automatically (INT-002).

**What it threatens.** A presentation made in time under Art. 29(a) is shown late and held back. The importer can close a
file whose credit still stands for one more banking day, without the beneficiary's agreement (UCP 600 Art. 10(a)). The
seller may lose the presentation.

**How it should be.** The extension applies whenever the presentation is to a bank whose closed days Sila knows: the
file's issuing bank in Kuwait. The date is kept only when the credit names another bank (a nominated bank abroad) and the
presentation goes there.

**The fix.** In `web/src/lib/sila/bank.ts` `lastDayOf` (`:246`), use
`creditNames(k) && !sameBank(creditNames(k), issuingBankName) ? iso : bankOpenFrom(iso)`. `creditNames` (`:179`)
already treats "Any bank" as naming none. Pass the issuing bank's name (`k.bank`) to compare, or move the call sites
(`bank.ts:241, 416, 436`, `policy.ts:853`) to a `lastDayFor(st, s, iso)` that reads the file.

**The test.** `server/test/zz-audit/FL/FL-06.test.ts`. For "Any bank" and for the issuing bank's own name, it asserts
`presentBy` is `2027-01-10` and `creditStands` is true on Saturday 9 January. It fails on `7f1b7a95` (`2027-01-08`).

**Basis.** UCP 600 Art. 29(a) (ICC, 2007, in force). OD-47 (Kuwait's closed days for banks' deadlines).

**How checked.** Core stand, a new credit file issued by the bank on its link (`shareWithBank` then `submitDocument` of
the LC with `validUntil: 2027-01-08`), the clock moved to 9 January 2027.

**Confidence.** Checked.

**For the developer.** `web/src/lib/sila/bank.ts:232-246`, `:416`, `:436`; `web/src/lib/sila/policy.ts:848-854`;
`web/src/lib/sila/actions.ts:4390-4392`.

**First audit.** Reopens **DEF-006** and **INT-002** (and CR1-001) for credits that name the bank they are available
with. The fix in `39ce9146` covers only credits that name none.

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## FL-07 · Medium · Banks and money

**Title.** A credit's maturity is counted from the wrong date ("after B/L date", "after sight"), and the bank's correct
date is flagged.

**Where.** Bank → set → "Complying presentation, honoured" (maturity field). The flag "The tenor in the credit gives …"
on the act and in the parties' lines.

**What it's about.** A usance credit states its tenor as days after the bill of lading date or after sight. Banking
practice fixes which date counts:
- "after bill of lading date": the on-board date is deemed the bill of lading date, even when it is before or after the
  bill's issue date (ISBP 821 para. B2(c));
- "after sight", on a complying presentation: from the day of presentation to the bank (ISBP 821 para. B5(a)).

**What's wrong.** `bank.ts maturityFrom` (`:603-609`) uses the transport document's issue date (`.date`, never `onBoard`)
for "bl", and, under a credit, the day the bank honours (`acceptedAt`, the act's time) for "sight". It does not use the
presentation date.

- Bill of lading issued 5 Oct 2026, on board 1 Oct 2026, 90 days after B/L date: Sila gives 3 Jan 2027 instead of
  30 Dec 2026. `maturityDiffers` flags the correct 30 Dec as "The tenor in the credit gives 3 Jan 2027".
- 90 days after sight, presented 1 Oct and honoured 4 Oct with maturity 30 Dec: the act is kept with
  `tenorDue: 2027-01-03`, so it is flagged.

**What it threatens.** The bank, the importer and the seller see a wrong maturity, or a correct one flagged as wrong. The
importer may plan its reimbursement for the wrong day.

**How it should be.** Under a credit:
- "after B/L date" counts from `shippedOn(tr)` (the on-board date where there is one);
- "after sight" counts from the set's presentation to the bank (`set.presentedAt`, or the day the bank received it where
  the presentation needs originals).

For a collection, "bl" also takes the on-board date (the same reading of the transport document's date).

**The fix.** In `web/src/lib/sila/bank.ts` `maturityFrom`, change `?.date` to `shippedOn(tr)`, and add a `presentedAt`
argument used for `from === "sight"` when `s.payment === "lc"`. Pass `set.presentedAt` from `acceptedMaturity`
(`actions.ts:4512-4519`, which has the set) and from `maturityDiffers`.

**The test.** `server/test/zz-audit/FL/FL-07.test.ts`. It asserts that the "bl" maturity is `2026-12-30` and not flagged,
and that after a "sight" honour three days after presentation, the act has no `tenorDue`. It fails on `7f1b7a95`
(`2027-01-03` in both).

**Basis.** ISBP 821 (ICC, 2023) paras. B2(c) and B5(a), the same text as ISBP 745 B2(c) and B5. Wording checked at
library.iccwbo.org (ISBP 745 and the ISBP 2023 page). UCP 600 Art. 20(a)(ii) (the on-board date is the date of shipment).

**How checked.** Core stand, seed `SF-26-0415`; `maturityFrom` and `maturityDiffers` called directly, and
`recordBankAct complying` with the clock moved.

**Confidence.** Checked for credits. The collection's "bl" case is medium (URC 522 has no such rule; practice is read the
same way).

**For the developer.** `web/src/lib/sila/bank.ts:603-616`; `web/src/lib/sila/actions.ts:4512-4519`, `:4544-4545`.

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## FL-08 · Low · E-mails and notices

**Title.** The importer's notice of a credit honoured at maturity runs two sentences together.

**Where.** The importer's notice and e-mail "… accepted the documents as complying".

**What it's about.** The notice a bank's honour sends to the applicant.

**What's wrong.** The body reads "Reference QB-EX-1. It pays at maturity, on 7 Mar 2027.It sends you its request for
payment, …". The Arabic runs together the same way. The space that `edged(…, "", " ")` adds after the maturity sentence
is trimmed when the fragment is rendered. Then `act.bankAct.5` (`"{said}{next}"`) joins it to the next sentence a second
time with no space (`workflow/events.ts:305-308`).

**What it threatens.** A sloppy notice to a client, in both languages.

**How it should be.** "… on 7 Mar 2027. It sends you …", and the same in Arabic.

**The fix.** In `web/src/lib/sila/workflow/events.ts` `"credit.examined"`, join with a space:
`body: edged(x.said, "", " ")` followed by `x.next`. Or change `act.bankAct.5` in `msg-catalogue.ts:2563` to
`"{said} {next}"` and trim the result.

**The test.** `server/test/zz-audit/FL/FL-08.test.ts`. It asserts the body matches neither `/\.[A-Z]/` (English) nor
`/\.[؀-ۿ]/` (Arabic). It fails on `7f1b7a95`.

**Basis.** Sila's own wording rules (CLAUDE.md, Design).

**How checked.** Core stand, seed `SF-26-0415`, credit set to acceptance at 60 days sight, then honoured.

**Confidence.** Checked.

**For the developer.** `web/src/lib/sila/actions.ts:4646-4648`; `web/src/lib/sila/workflow/events.ts:305-308`;
`web/src/lib/sila/msg-catalogue.ts:2563`.

**Screenshot.** None: proved on the core stand (FL runs no server); the screen is the one named under Where.

---

## What holds (checked and good)

- **An issued credit and the deal's terms.** A credit issued by the bank on its link, still standing, keeps the file's
  terms in place:
  - changing the payment is refused (`bank_at_work`);
  - swapping a supplier that has sent documents is refused;
  - the importer's close becomes a request to the bank to cancel the credit, with the beneficiary's agreement
    (UCP 600 Art. 10(a)).
  The fix of SCN-002 holds: a change of Incoterms under an issued credit is refused (`credit_issued`).
- **Several invoices under one credit.** Two invoices of USD 20,000 under a USD 30,000 credit are added together on both
  the pre-check row and the file's credit check ("Invoice USD 40,000; credit USD 30,000").
- **The bank's examination order.** Nothing is examined before the originals are in. Refused with "returning", the
  documents go only back. On "holding" or "waiver", the applicant's waiver is asked once and the bank still decides. A
  refused set is never released without honour (`bank.ts nextActs`, UCP 600 Art. 16).
- **Credit amendments.** They bind only once the beneficiary accepts them (`creditDoc` walks back past a pending one;
  UCP 600 Art. 10(c)), and one is open at a time.
- **Collections.**
  - No documents go to the bank without the seller's instruction (URC 522 Art. 4) or before the bank takes the
    collection on.
  - D/A asks for the draft (`P-BOE`).
  - A draft is "dishonoured" only from its maturity.
  - The 60 days after an advice of non-payment are counted, with reminders at 30 and 7 days (URC 522 Art. 26(c)(iii)).
  - The instruction states URC 522 and takes interest and a case-of-need (Arts. 20, 25).
- **The credit is the issuing bank's to add.** The broker never adds it, and the importer adds it only while the bank
  works outside Sila (the ACT-001 fix, as the owner set it).
- **Financing.** A bank's decline of financing is the bank's alone to record (`bank_declines`, OD-11). A grant recorded by
  the importer needs the bank's letter first.
- **The latest shipment date.** It is never extended (UCP 600 Art. 29(c)). The pre-check reads it as stated.
- **Kuwait's holidays.** They are one calendar (`format.ts closedOn`) for the extended last day, working days and the
  bank rows. No other place counts weekdays on its own.

## Left for others, or not looked at

- Sila sends paper originals under an eUCP credit straight to the importer (`originals.ts:67`). This is recorded as the
  owner's decision of 5 November in the code. It is not reported. VF may wish to confirm the decision exists outside the
  code comment.
- The holiday table holds no Hijri holiday after 26 February 2027 (Isra and Mi'raj and Eid al-Fitr 2027 are not in). The
  code says they are added as each is announced (OD-47), so this is not reported. Whether CBK had announced either by
  7 December 2026 was not checked.
- Repair returns, re-export, transit and samples of no commercial value: their duty and permits are LW's and DT's.
  Exports and re-exports out of Kuwait were cut by the owner (OD-31, FUN-001). Consolidation (several buyers in one
  container) stays as FUN-005, not reported again.
