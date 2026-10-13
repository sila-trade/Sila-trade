# Industrial readiness: fix list and decisions

Merged from the five Phase 1 audits (a1 link parties, a2 banks, a3 customs and agencies, a4 importer and broker,
a5 code and text). Every finding is accepted unless it is listed under "Rejected or deferred", with the reason. The
order is the build order: core (chronology, requests, views) first, then the screens, then text and hard-coding.
"Done" marks what is built and tested; the commit is named where it helps.

## Decisions on the design questions the audits raised

1. **Customs' and the agencies' side** (reviews, views, questions, plans, outcomes, the declaration and its filing,
   officers' names) is seen by the importer, its broker, customs and the agencies only. Suppliers, the carrier's side
   and banks see that a file is shared, and the questions behind what they are asked themselves (a1-01, a2-01, a3-17).
2. **Each body sees its own questions**: an agency doesn't read customs' valuation query or another agency's question
   (a3-12). Customs keeps the agencies' status.
3. **One link per party per file**; every later ask reopens it. A non-bank link closes once the file is declared,
   unless the party still owes a document or holds the eBL (a1-03, a1-04).
4. **A bank's link runs while its role runs**: the issuing bank while its credit runs, the collecting bank until it
   records release, acceptance or non-payment, the seller's bank while a set it presented has a next act, any bank
   while goods are consigned to it unreleased or it holds the eBL. The importer can't close an issuing bank's space
   mid-examination (a2-04, a2-05, a2-06, a2-08, a4-11).
5. **The banking side outlives the declaration**: the credit or collection is separate from clearance (UCP 600
   Art. 4), so presentation, examination, waiver and release run after customs is done (a4-12).
6. **Accounts**: a company that claimed an account gets requests on its desk with an e-mail and no new links; banks
   keep their exchange space (their working surface) with an account too (a1-05, a4-09, a4-14).
7. **Link signatures** take a code sent to the company's own mailbox, for every binding act, not only a bank's or
   title acts (a1-02).
8. **Registration is asked at the point title needs it** (issuing, holding or passing an eBL), never before sending a
   proforma or a credit (a4-10).
9. **The carrier's documents**: a forwarder or line may upload a bill it issued in its own system; only an eBL must be
   issued in Sila (a1-16). A bill issued in Sila and sent back becomes an amendment by its issuer (a1-13).
10. **A bank's refusal** goes to the presenter only. A carrier asked to amend its document sees a neutral request from
    the shipper, never the bank's words (a2-03).
11. **Any agency the tariff names** is a body on Sila with a default regime (no plan step; released or refused, with
    its reference) until its own regime is written; customs post heads can't switch off another body's rules
    (a3-05..a3-09).
12. **Filing in MicroClear** waits for the goods to arrive and the delivery order by sea and air (a4-02); by land the
    declaration may be filed before arrival.
13. **Deployment settings** live in one place each: `periods.ts` (every day count), `home.ts` (country, time zone,
    date locale), `incoterms.ts` (who books, insures, bears risk), `countries.ts` (the language Sila writes in).

## Build order and status

### Done (commits e825042 and after)
- a1-01, a2-01 (most), a3-17 (pending split): customs' and agencies' side kept to the importer's side.
- a1-02 mailbox code on every link signature.
- a1-03, a1-04, a1-05, a1-30: one request per party per file; link lifetime; members on desks.
- a1-06, a1-07, a1-08, a1-28: request e-mails (who asks, consignee by terms, sea waybill sheet, signed by a named
  person or the company).
- a1-09: under a credit the importer's forwarder is asked once the credit counts.
- a1-10: freight invoice asked at loading.
- a1-11: expected arrival on a bill issued in Sila; no delivery order before the arrival is known.
- a1-13: returning a Sila-issued bill opens an amendment.
- a1-14: the supplier holding the eBL is told to pass it on.
- a1-15, a1-29: the seller's forwarder sees the seller's shipping papers; the importer can't name a forwarder under C
  and D terms.
- a1-18: a bill to the shipper's order under any terms.
- Hard-coding: periods, home country and time zone, Incoterms table, language by country, link-party rule in one
  place.

### Next
- a4-01 appointment ended or expired; a4-02 filing waits for arrival and delivery order; a4-04 nothing to send on a
  declared file; a4-03 the bank comes before the delivery order.
- a2-11 bank page crash; a2-13 sea waybill under a credit; bank link lifetimes (decision 4, 5); a2-07 no bank switch
  after the credit; a2-03 refusal to the presenter; a2-02 broker not told the banks; a2-21, a2-23, a3-01 banking out
  of others' views.
- a3-02 asks after the declaration; a3-03 agencies told of the declaration; a3-04 valuation answer reaches customs;
  a3-05..a3-10, a3-12 agencies.
- a4-05..a4-10 notices, consent, member files, requests card, registration point.
- a2-09, a2-10 bank e-mails; a2-12..a2-20 credit fields and bank acts.
- a1-12, a1-16, a1-17, a1-19..a1-27; remaining minors; text cuts; hard-coding (a5).

## Rejected or deferred

- a1-24 (posts as editable data): the missing land and sea posts are added to the posts list now; making the list
  editable by Sila's admin is deferred, as it needs a migration of every file's post reference.
- a2-17 (maturity tracking for usance credits): the credit records how it is available and its tenor, and the plans
  name the one path that applies; tracking each maturity date with reminders is deferred to the bank workstream.
