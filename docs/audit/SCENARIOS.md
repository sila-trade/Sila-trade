# M9 scenarios: what ran, what it showed, what didn't run (agent SCN, 6 December 2026)

On `release0`, local stack one (server :8080, Keycloak :8180, database `sila_manual`, the reader off). Two kinds of
run, as PROMPT §3 rule 6 asks:

1. **By hand, visually:** one browser window per person, signed in at Keycloak, driven one act at a time on the demo
   scenario (reset before each run, every seeded person on the audit password), screenshots at deviceScaleFactor 1.
   Scripts and logs in the session scratchpad (`audit/SCN/scripts`, `audit/SCN/runs`), 140-odd screenshots in
   `audit/SCN/shots`; logged in `docs/build/MANUAL-RUNS-LOG.md` under "Audit runs, 6 December 2026". Two live suites run
   unchanged with a screenshot hook (`samples.cjs`, `exempt.cjs`).
2. **Walks and probes:** the generated walks (`server/test/journeys*.test.ts`), focused on each exception with
   `SILA_FOCUS` and journals written with `JOURNEY_OUT` (`audit/SCN/walks/<group>/*.md`), and probe tests
   (`server/test/zz-audit-SCN-*.test.ts`) for what no walk takes. One walk process at a time (the machine is shared).

Matrices: `matrices/M9-exceptions.csv` (Parts A and C), `matrices/M9-generated.csv` (Part B). Findings:
`findings/SCN.md`. Unknowns: `unknowns/SCN.md`.

## Part A: what was never run

1. **E4 agencies.** The server has no setting that turns agencies' acts on (`env.ts`; only `AGENCY_PREVIEW` reaches
   `server/src/main.ts`), so the agency's own acts were not run (W1-017). What the trade sees was run by hand: Sila's
   reviewer checked and recorded two PAFN circulars from their text and lifted one; a file before arrival went Held and
   came back Ready on the lift; a file was cancelled under a ban; a file whose goods had arrived showed "You can also
   close the file" with no Close offered and no way to send the goods back (SCN-003). Walks: 60 (measures, bans,
   lifts, exemptions, rules, tariff), all held.
2. **E8 cancelling.** By hand on four demo files at four stages, and under a credit. Deleting an untouched file,
   refusing once arrived, and the credit's cancellation through the bank work. A file whose goods are at sea on a paper
   bill closes with one click, and so does one under a collection the seller has instructed (SCN-001). Walks: 47.
3. **E9 changing the file.** By hand on three files: payment, Incoterms rule, mode, dates, broker. The guards on the
   payment and the bill under a credit work; the Incoterms rule under an issued credit changes with no amendment and
   sends the seller's invoice back (SCN-002). Walks: 81, plus probe `zz-audit-SCN-changes.test.ts` (10 changes).
4. **E10 several parties.** By hand: a second supplier added to a file paid in advance gets no deal or payment of its
   own (SCN-007). Walks: 33 (two invoices, shared container, forwarders handing on).
5. **E11 companies and people.** By hand: a supplier suspended at sea (its lead offers an act Sila refuses: SCN-006), a
   person removed, a verification rejected. Walks: 111.
6. **E12 timing.** By hand: the arrival moved by the importer and seen by the agent, the agent's own dates dialog.
   Walks: 67. Not run: the issuing bank late beyond five banking days (no path; unknowns #7).
7. **Configurations left on 1 December.** No commercial value by air: by hand to the broker's sheet (`samples.cjs`),
   past the delivery order by walk only. Goods returned after repair by air: by hand (`exempt.cjs`). Credits by eBL,
   air, road and bulk; D/P by every carriage; D/A by eBL, air and road; Murabaha and a trust receipt: walked with every
   party's screen checked at every step (`SILA_WALKS=full`, 15 walks, all passed), not by hand.

## Part B: generated scenarios

Run in parts, one walk process at a time, and tallied in `matrices/M9-generated.csv` by the brief's ten dimensions
(mode, origin group, Incoterms rule, payment, transport document, goods class, direction, agencies, suppliers and
lines, partial or full): 45 pair rows and 10 triples the law treats specially.

1. **What ran:** every pair share in full, every party's screen checked at every step (`journeys-pairs-1` to `-4`,
   `SILA_WALKS=full`: 281 walks, all passed; pairs-1 includes the test that the generator's list meets every pair of its
   own 22 dimensions, passed); the quick fifth of the pairs (57), of the regulated goods (48) and of the turns (36), and
   the deals' sample (6), all passed; the 42 probe walks below; and the 823 focused walks of Parts A and C. 1,077 walk
   runs in all, every one passed its own checks.
2. **Coverage, by pair of the brief's dimensions:** every feasible value pair of mode, origin, Incoterms rule, payment,
   agencies and partial or full is met. Gaps that remain in what ran here: the charter party bill is walked with rice
   only (bulk), so it doesn't meet most Incoterms rules, payments or other goods; the goods classes the regulated walks
   bring in (32 classes) meet carriage, origin, payment and agencies pairwise but not the Incoterms rule (the regulated
   walks fix it by mode: CIF, CIP, DAP); two suppliers meet every Incoterms rule and carriage only with one goods line;
   the regulated shares 1 to 3 were not run in full here (their quick fifth was).
3. **Probes for pairs the generator doesn't cover** (`audit/SCN/scripts/probeB.json`, 42 walks, all passed): two
   suppliers under each of the 11 Incoterms rules, each carriage, each origin group, every agency on Sila and mixed
   goods; a further shipment under a credit (partial drawing, UCP 600 Art. 31) under each Incoterms rule, each carriage,
   each origin group, every agency and mixed goods.
4. **Direction:** imports only. Exports, re-exports and transit have no file (FUN-001); the ten direction rows are
   Missing on that finding, not raised again.
5. **Triples:** GCC origin by road duty-free, credit with eBL under eUCP, D/A with eBL, Murabaha, no commercial value by
   air with an exemption, food under an origin ban: work. Sea-only rules by air or road (INT-001), two suppliers under
   advance payment (SCN-007), the delivery terms changed under a credit (SCN-002), shipped goods and a cancelled sale
   (SCN-001): do not.

## Part C: the exception list (PROMPT M9.2)

41 rows, each run by a focused walk (180 walks in 84 turns), a probe, or a by-hand run. Where Sila has a path it held
(credits' refusals, waivers and amendments; collections unpaid, protested, returned; eBL turns; corrections;
reminders; companies and people). Where it has none: an agency's refusal (agencies off), a diversion, short or excess
landing, damage, general average, a container or seal change, demurrage, abandonment, valuation disputes, penalties,
appeals, after-release acts, a credit note, split payments, a refund, a duplicate registration. Each is a row with its
stage; the new ones are SCN-003, SCN-004, SCN-005, SCN-008, SCN-009, and the rest cite LKW-011, DOC-015, W1-017.

## Counts

| Part | Rows | Works and right | Wrong | Bug | Missing | Not applicable | Unknown |
|---|---|---|---|---|---|---|---|
| A and C (`M9-exceptions.csv`) | 103 | 74 | 4 | 3 | 16 | 3 | 3 |
| B (`M9-generated.csv`) | 55 | 42 | 3 | 0 | 10 | 0 | 0 |

## What didn't run, and why

1. **Agencies acting on Sila (E4 by the agency):** no server setting; switched off by the owner's decision (MVP-PLAN §1).
2. **By hand past the delivery order for no commercial value by air,** and the credit, D/P, D/A and Murabaha
   configurations by hand: each takes a full file through every party's forms (two to three hours by hand); covered by
   walks with every screen checked. Recommended for the next by-hand round.
3. **Round 2's runs 2 to 29 and the pass over the screens outside a file:** not in this agent's brief (M11 and the lead).
4. **The 15 checks and 5 origin proofs no walk plants (G7):** not planted here (PST-013, W1-018 hold them).
5. **Uploads (empty, protected, wrong type) and reader failures:** F2 methods 3 and 8, another agent's.
6. **The rest of the release run's walks:** the outsiders' four shares (every party's screen and every act a screen
   offers), the turns' and deals' full shares, the regulated shares in full: CI's release run holds them; here only
   their quick samples ran (the machine is shared by eight agents).
