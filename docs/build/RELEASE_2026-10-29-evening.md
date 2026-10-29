# Release of 29 October 2026, evening

Today's second release, on the owner's word ("push to live the latest version"), so brokers can try the current build
while the next batch is worked on. It ships the readiness sweep's and customs' value review's findings 31 to 62, fixed
with the owner's decisions of the morning (`FINDINGS.md`, each with its test), and nothing else: the Kuwait sources
review that followed changes no code.

## Fixed: what each party is told (31 to 53, 62)

- **Words that had gone stale**:
  - the supplier told the importer and its broker take it from here, with no broker on the file;
  - the delivery order promised "when the goods arrive" after they arrived;
  - "Meanwhile … is sending its documents" with nothing left to send but the delivery order;
  - the eBL's next step after loading;
  - "before arrival" once the goods are in;
  - the declaration "before the truck reaches the border" after it did;
  - "arrives" for a day already past (31–35, 36, 40, 53).
- **By road**: the goods arrive at the border, with no delivery order and no shipping agent. The chilled or frozen
  goods' temperature records are no longer Sila's to ask for (the owner's decision) (38, 39).
- **A body's ban** reads as held, not as problems to fix (41).
- **The banks**:
  - the collecting bank's row after a draft dishonoured or documents unpaid (42);
  - the seller's step after a waiver, or after the documents are returned (43);
  - the importer's notice that its bank took up refused documents on its waiver, not "as complying" (44).
- **Customs' requests and files**:
  - the broker sees a request customs sent the importer as that request (45);
  - customs hears the document it asked for is in (46);
  - a cancelled file can't be marked reviewed (47).
- **Brokers and filings**:
  - a replaced broker's prepared declaration doesn't pass to the next (48);
  - bulk has its weight on the declaration sheet from the weight certificate (50).
- **The screens**:
  - one primary act on the importer's broker card (37);
  - the forwarder's page named for its own step (51);
  - a shipping agent named after arrival is asked for what's still open (52);
  - the eBL holder told the whole step once the goods are in (62).

## Fixed: customs' value and the data behind it (49, 54 to 61)

- **No value signal where no duty is owed**: a recorded exemption, or the duty paid at the first GCC point of entry.
  Value is weighed on the part of an invoice a file carries, and proof of the price is not offered twice (49, 58–60).
- **The import prices (UN Comtrade)**:
  - a failed fetch no longer erases a price;
  - a product never fetched says so;
  - a failed fetch is retried sooner;
  - the years shown are the years used (54, 55, 57, 61).
  This is migration 0036: tries, failures and the last check kept per price.
- **Monitoring**:
  - the import prices' check turns red on a failed fetch (56);
  - Sila's admin is told, by a notification, when any check goes red or comes back (the owner's decision).

## Checks before the merge

- **Full gate** on the batch (`FINISH-PLAN.md`, 29 Oct 18:40):
  - every walk, with every party's screens checked: 139 files, 6,889 tests;
  - 390 database tests;
  - the text audit, the coverage floor and the web build.
  All passed. Since then only documents have changed.
- **Migration 0036 rehearsed** on rows shaped like hosted's (a good price, a stale price after a failed fetch, a failed
  fetch with no price, a "nothing on Comtrade" row): each kept, marked or asked again as intended.
- **Not re-run for this batch**: the 21 live suites from an empty database, the four-view crawl and the upgrade
  rehearsal, which ran for the morning's release. CI's live suites run on the merge.

## CI's first round

Merged into `sila-redesign` (fast-forward, e28d047) at 19:15 (UTC). One live suite failed, `empty.cjs` (the features
group): it looked for the importer's sharing switch by its old label, "Customs sees this file before arrival", on a file
whose goods had arrived, which finding 36 now labels "Customs sees this file". The three suites that name the switch
now find it by either label. `empty.cjs` passed with the fix (43 of 43), run from the release commit's own code on the
local stack. Not deployed on the first round.

## Released

The fix (6feb4ae) passed CI on all 8 jobs; deployed to sila at 20:26 (UTC). The hosted check after it: 25 of 25.
