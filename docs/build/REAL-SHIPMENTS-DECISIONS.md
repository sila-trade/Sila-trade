# Decisions before the first real shipments

Six decisions are the owner's before real companies put real shipments through Sila. Each: what it is, what it
blocks, the options and a recommendation. The facts are from `LAUNCH.md` and `READINESS.md`, with their sources there.

| Decision | Blocks the first real shipment? | Recommendation |
|---|---|---|
| 1. Hosting in Kuwait | Yes: real trade data belongs in Kuwait | A CITRA-licensed provider in Kuwait now |
| 2. Penetration test | Yes: gate G1 before real data | One outside test on the Kuwait-hosted stack |
| 3. Terms of use and privacy notice | Yes: owed to every user under CITRA's regulation | One Kuwaiti firm for all the legal text |
| 4. eBL rulebook | No, if the first shipments run on paper bills | Start on paper bills, waybills and telex release; eBL once the rulebook is signed |
| 5. Support | Yes, in practice | A support mailbox and a phone line in working hours; help in the product switched on |
| 6. Design partners | It is the first shipment | Two or three importers with their brokers, on simple configurations |

## 1. Hosting in Kuwait

The hosted app runs in Frankfurt on simulated data. Real companies' documents and customs data belong in Kuwait, and
KGAC's sites only answer from there. Google and Microsoft have announced Kuwait regions with no opening date.

- **A CITRA-licensed local provider now.** What Sila needs is already packaged: Postgres with backups to a second
  Kuwaiti site, the app and Keycloak containers (the images build), object storage for uploads, ClamAV.
- **Wait for a global provider's Kuwait region.** No date, so no first shipment until then.

Recommendation: a local provider now; the move to a global region later is a database restore and the same images.
Until then, the hosted plan should be always on: today it sleeps after 15 idle minutes and sign-in takes about
3 minutes to wake. Changing the plan is the owner's (billing).

## 2. Penetration test

Sila's own security pass found nothing above low, but gate G1 asks for an outside test before real data.

- **Scope:** the web app and its API, sign-in (Keycloak), uploads and the document reader, request links, the bank's
  and the customs officers' links, and the admin's pages.
- **When:** on the Kuwait-hosted stack, once it is up, so the test covers what real users will reach.

Recommendation: one test with that scope, its findings fixed and retested before the first real file.

## 3. Terms of use and privacy notice

CITRA's Data Privacy Protection Regulation (No. 26 of 2024, in force since 1 January 2025) asks for:
- terms and a privacy notice in Arabic and English;
- consent before collecting;
- a way to ask for correction or deletion;
- deletion when the contract ends;
- notice of a breach to CITRA within 24 hours.

The product carries placeholders for the text, and the account deletion and the consent steps are built.

Recommendation: one Kuwaiti law firm writes all the legal text in one engagement: the terms of use, the privacy
notice, the broker appointment's wording (it is signed in Sila for each shipment), and the eBL rulebook below.

## 4. eBL rulebook

An electronic bill of lading carries title only among parties bound by a common rulebook. Sila issues, endorses and
surrenders eBLs, but no rulebook binds its users yet.

- **Start without eBL.** The first shipments run on paper bills of lading, sea waybills and telex release, which Sila
  already handles end to end; the eBL stays off for real files.
- **Write Sila's rulebook now**, with counsel confirming how Kuwait's electronic transactions law treats an
  electronic bill as a document of title.
- **Interoperate first.** Register Sila's platform code with DCSA, so a carrier's eBL issued on its own platform can
  be received.

Recommendation: start without eBL, have the rulebook written in the same legal engagement, and switch the eBL on for
real files once it is signed.

## 5. Support

During the first shipments someone answers the importers, brokers, suppliers and banks within the working day.
Documents never travel by WhatsApp, and support doesn't either.

- **A support mailbox** (replies to SilaTeam@proton.me already reach one) and **a phone line** Sunday to Thursday
  in working hours, with a reply the same working day.
- **Help inside the product**, built and switched off until the owner decides: it answers how to do something in
  Sila, from Sila's own pages.

Recommendation: both, with the help switched on for the design partners first.

## 6. Design partners

Two or three importers that ship often, each with its own broker, and one forwarder. Free.

- **Configurations to start with:**
  - sea, containers, to Shuwaikh;
  - open account or a letter of credit with a bank willing to take its link;
  - goods without an agency's approval, or with one approval.
- **What Sila asks of them:**
  - written consent;
  - their real files, from the supplier's proforma to the declaration;
  - a short call each week on what read wrong.
- **What they get:**
  - the documents checked as they arrive;
  - the broker's declaration sheet;
  - customs' review before arrival where the post takes part.

Recommendation: choose them now, and run their first files once decisions 1, 2, 3 and 5 are done. The owner's run
of 28 October (`OWNER-RUN_2026-10-28.md`) is the rehearsal for these files.
