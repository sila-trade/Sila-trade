# RL: rules, law and the declaration (third audit)

Auditor RL, on the audited commit `fbaa3707` (worktree `/home/user/sila-audit3`), tests' database `sila_test_rl`, no
server of its own. Written as the work goes; the sections below fill in order.

## 1. Covered and not covered

**Covered**
1. The re-check: all 83 rows of `recheck-RL.csv`. 82 hold with a passing proof that names the id; LW-01 holds at
   opening but not for the place of loading a transport document states (card RL-01, reopens LW-01). Two rows with no
   proof anywhere (AGT-002, DEF-003) got one; five more (AGT-004, 006, 008, 009, 023) are proved by `law-corpus.test.ts`.
2. DT-05 (still open, as the prompt says): confirmed in one line: `server/test/zz-audit/DT/DT-05.test.ts` run on
   `sila_test_rl` still fails, `USD: the Bank's 309.5 fils: expected 0.309502 to be 0.3095` (the mirror's rounded
   quotes, inverted). No new card.
3. The functions: all 24 RL rows of `functions-91.csv` tested as their party (`functions-RL.test.ts`, 22 tests, all
   pass). None failed.
4. Coverage gap G6: the value card's two acts (asking for proof of the price paid, marking reviewed) through the
   server's command path for a customs seat, on `sila_test_rl` (`G6-value-card.test.ts`, 3 tests, pass).
5. New findings, from the commits since the second audit in RL's area (`f6bcec4c`, `ff43ba47`, `076feb39`,
   `eb2b56ca`, `984809ba`, `593b45b2`, `e6f5f937`, `0cad0b76`, `4d66e271`, `f30e5aba`, `b83bb8a0`, `ebdeed24`) and
   what they touch: the full bans (boycott, DPRK, Somali charcoal, antiquities) at opening and on documents; the UN's
   Iran measures; GAFTA's member list (`catalog.ts:386`: the 12 Arab states plus the GCC, as GAFTA's 18 members); the
   customs value (`value.ts`) and the duty per item (`filing.ts`, `tariff.ts` dutyLine, cifsTo) against the GCC
   implementing rules on value held in the corpus (`gcc-ccl.json` R1, official GCC SG English reference text); the
   anti-dumping measures' dates (`regulation/antidumping.ts`, all with a start and, where given, an end after today);
   the opening's place by UN/LOCODE; the shelf-life checks (`engine.ts:1965`, `agency.ts:474`) against PAFN Res.
   6/2023 Arts. 15, 17, 31 (corpus, unofficial naserlawyer.com copy). Cards RL-01 to RL-04.

**Not covered, and why**
1. Matrices M1, M2, M3, M4, M4-headings, M5, M13, M17 were not walked row by row (about 16,000 rows with M4): the
   re-check and the functions came first and took most of the time. Their rows were used only where a new finding
   touched them (M1-international for the UN measures).
2. Kuwait's 2026 and 2027 holidays (`home.ts:26`) were not checked against the Central Bank's own list (its site was
   not fetched); 2027's Hijri holidays are absent by design (added as announced).
3. The circulars, the regulation watcher beyond DT-04's proof, labelling (beyond LW-06's proof), halal (beyond LW-08's),
   the exemptions, ports, carriers, and the agency desks' plans and outcomes beyond the functions' tests: not looked
   at in depth for want of time. The agency desks rank after the trade flow (the prompt).
4. Countries in depth: China (places, RL-04), Iran (RL-02), North Korea (RL-03), Israel (RL-01), the GCC and GAFTA
   states (member list) were looked at; India, Pakistan, Bangladesh, Vietnam, Thailand, Japan, Korea, Turkey, the EU,
   the US, the UK, EFTA, Egypt, Jordan and Iraq only through the existing proofs (the GCC-EFTA preference is LKW-018,
   left by the owner for later).
5. Screens: RL has no server; no screenshot taken. Each card names where it shows, for the lead to capture.
6. The journeys' requirement-coverage test (`journeys.test.ts:3745`) runs only in a CI share and was skipped when run
   alone; it passed in the lead's baseline (`docs/audit/3/BASELINE.md`).
7. Not new findings, as the prompt says: AGT-010, AGT-021, W1-006, LKW-014, LKW-004's forms, PST-008, PST-009.


## 2. Cards

### RL-01 Goods loaded at Haifa pass when the importer named another port at opening

| Field | |
|---|---|
| **ID** | RL-01 |
| **Reopens** | LW-01 (its fix holds at opening, not for the place of loading the transport document states) |
| **Severity** | Critical |
| **Section** | Countries (what regressed) |
| **Title** | A file opened at a Chinese port whose bill or sea waybill says the goods were loaded in Israel (or North Korea, or Somalia for charcoal) passes every check: the full ban never holds it |
| **Where** | Supplier → request link → Sea waybill (or bill of lading, air waybill, road consignment note) → place of loading "Haifa" → Send; then Importer and Broker → file → Checks → Origin; Broker → Declaration → Approve. Server: `submitDocument`, `runChecks` |
| **What it's about** | Kuwait's boycott law bars goods "re-shipped from Israel", not only goods made there; the UN's bans on North Korea and on Somali charcoal bar goods shipped from those countries whatever their origin. Sila made these full bans on the place of loading after the second audit (LW-01, LW-02, LW-05). The place of loading is known for sure only when the carrier's transport document comes in. |
| **What's wrong** | The ban reads only the country the importer typed at opening. `actions.ts:1455` (`loadedAt`) copies the transport document's place of loading onto the file only when the file has no place yet (`if (s.origin.place ...) return`), and `engine.ts:2647` (`banFacts`) and `engine.ts:2881-2883` (`originCheck`) read `s.origin.from` alone. Proved: a file opened with origin China, place `CNSGH` (Shanghai), cotton fabric `520821000000`; the supplier sends the sea waybill with place of loading `ILHFA` (Haifa) and the invoice: the waybill holds `polCode: "ILHFA"`, the file's origin stays `{ country: "CN", place: Shanghai, locode: "CNSGH" }` with no `from`, and the origin check reads `pass`, "China on the file and the invoice", no `ban`. The same with shrimps `030617000000` loaded at Nampo (`KPNAM`): no ban (the check waits on the health certificate). The second audit's card asked for exactly this ("the place of loading is an Israeli UN/LOCODE, by the wizard or from the transport document"). The same early return also leaves a re-export from Jebel Ali unseen when the importer named the supplier's own country's port. |
| **What it threatens** | An importer may declare goods the boycott law, or a UN resolution binding on Kuwait, bars; the licensed broker may approve and file them with Sila showing a clean file. Under Law 21/1964 Art. 6 the goods and the means of transport may be confiscated and a breach is punishable (as LW-01 set out). For Sila: it shows as clean a file its own rule calls barred. |
| **How it should be** | Whenever a transport document (bill of lading, sea waybill, air waybill, road consignment note, house bills) on the file states a place of loading (`polCode`) in a country a full ban names as shipped-from (`IL`, `KP` for the listed goods, `SO` for charcoal), the origin check fails with `ban: true` and the full ban's words, holding the approval, exactly as a file opened with `from: "IL"` does. A place of loading in a country the file didn't name still updates `origin.from` (or at least is read by the ban) even where the importer named a place at opening. |
| **The fix** | `web/src/lib/sila/engine.ts:2647` `banFacts`: return, beside the file's facts, every country a transport document on the file states as its place of loading: `const loaded = [...new Set(s.checklist.filter((i) => TRANSPORT_ITEMS.includes(i.type) && i.doc).map((i) => st.docs[i.doc!]?.polCode?.slice(0, 2)).filter(Boolean))]` (give `banFacts` the `docs` it needs). `engine.ts:2882`: run `fullBanAt(lines, facts)` once per shipped-from country (`[facts.from, ...loaded]`) and take the first ban found. `web/src/lib/sila/actions.ts:1455` `loadedAt`: when the file already has a place and the document's `polCode` is in another country, set `s.origin.from` to that country (keep the importer's place), so every other rule that reads `from` (the GCC first point of entry, the free zone) sees it too. |
| **The test** | `server/test/zz-audit/RL/RL-01.test.ts`: the Haifa file's origin check is `["fail", true]` (state, ban); the Nampo shrimps' likewise; the same file loaded at Shanghai passes (control). Move it into `server/test/full-bans.test.ts` once fixed. |
| **Basis** | Law 21 of 1964 (the Unified Law for the Boycott of Israel), Art. 2 ("goods re-shipped from Israel" are Israeli goods), Art. 6 (penalties, confiscation), in force (as LW-01 and the verifier of audit 2 established; Sila holds it by reference only, `law.ts:238`, no official copy in the corpus: uncertain as to the exact wording here). UN Security Council Res. 2397 (2017) para. 6, Res. 2371 (2017) paras. 8-9 (procurement from the DPRK, whether or not originating there), binding under the UN Charter Art. 25 (registry by reference, `law.ts`). The owner's decision of 7 December: a full ban on origin, place of loading or supplier (`full-bans.test.ts` header). |
| **How checked** | Core test on the audited commit, no database: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-01.test.ts`: 2 fail (`expected [ 'pass', undefined ] to deeply equal [ 'fail', true ]` for Haifa; `[ 'pending', undefined ]` for Nampo), the Shanghai control passes. File opened in the seeded state (`SF-26-0417`). |
| **Confidence** | Checked (code and test). The legal reach of Art. 2 to a third-country product transhipped at Haifa is as LW-01 put it (not confirmed in customs' practice); the rule Sila itself states is the owner's. |
| **For the developer** | `web/src/lib/sila/actions.ts:1455` (early return), `:1542`, `:2513` (its callers); `web/src/lib/sila/engine.ts:118-120` (`factsOf`), `:2647` (`banFacts`), `:2881-2883` (`originCheck`) |
| **Screenshot** | None (RL has no stand). On screen: Importer → the file → Checks → Origin reads "China on the file and the invoice" with the waybill's place of loading Haifa shown on the Documents tab and on the declaration sheet's box 18. For the lead to capture on FD's or PS's stand. |


### RL-02 Arms from Iran open as any other file, though the UN's ban on procuring them is back in force

| Field | |
|---|---|
| **ID** | RL-02 |
| **Reopens** | new |
| **Severity** | High |
| **Section** | Countries |
| **Title** | A file of pistols or rifles made in Iran, or shipped from Iran, opens and asks only the Minister of Interior's licence; the UN's ban on procuring arms from Iran is not in Sila |
| **Where** | Importer → New shipment → origin Iran (or shipped from Iran) → goods of chapter 93 → Open; the file's checks. Server: `createShipment`, `runChecks` |
| **What it's about** | The UN Security Council's Iran resolutions oblige every Member State to prohibit procuring arms and related materiel from Iran, whatever their origin (Res. 1747 (2007), para. 5). They were lifted by Res. 2231 (2015) and came back with the "snapback" completed on 27-28 September 2025. Sila carries the same kind of ban for North Korea as a full ban (`unsc-dprk`). |
| **What's wrong** | No requirement names `IR` (`regulation/requirements.ts`: the full bans name `IL`, `KP`, `SO`, and the antiquities `IQ`, `SY`); Iran appears only in the banks' country risk (`diligence.ts:94`, `:102`). Proved: `createShipment` with origin `IR` and pistols `930200000001` returns `SF-26-0417` (opened); sporting rifles `930330000000` of Turkish origin shipped from Iran (`from: "IR"`) open too. The only rule that fires is the Minister of Interior's weapons licence (`requirements.ts:397-398`). |
| **What it threatens** | An importer may buy and declare goods a UN resolution binding on Kuwait bars; customs may seize them. Sila would carry the file as clean, as LW-02 found for North Korea. Rare in trade (an import licence for weapons is the Minister's), hence high, not critical. |
| **How it should be** | A file whose goods are arms or related materiel (chapter 93, heading 8710, as RL-03 sets out for North Korea) and whose origin is Iran, or that is shipped from Iran or bought from a supplier there, is refused at opening with `prohibited`, and a document stating it later holds the file (`ban: true`), citing Res. 1747 para. 5. Iran's other goods open as before. |
| **The fix** | `web/src/lib/sila/regulation/lists.ts`: `export const IRAN_ARMS = ["93", "8710"] as const` (commented with Res. 1747 para. 5). `web/src/lib/sila/regulation/requirements.ts` beside `unsc-dprk` (line 156): `R("unsc-iran-arms", "kgac", { all: [{ hs: IRAN_ARMS }, { any: [{ country: ["IR"] }, { shippedFrom: ["IR"] }, { party: ["IR"] }] }] }, "prohibition", b("Arms and related materiel from Iran: every UN Member State prohibits their procurement, whether or not they originate there", "الأسلحة والأعتدة ذات الصلة من إيران: تحظر جميع الدول الأعضاء في الأمم المتحدة شراءها، سواء كان منشؤها إيران أم لا"), "before-import", cite("unsc-1747-2007", "5"), "list", { full: true, unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("unsc-1747-2007", "5") } })`. `web/src/lib/sila/law.ts` beside `unsc-1718-2006` (line 472): register `unsc-1747-2007` (`text: "reference"`, `https://digitallibrary.un.org/record/595373`, note: reapplied 27 September 2025 by the snapback under Res. 2231 para. 11-12). Add the code to the journeys' requirement coverage (`journeys.test.ts:3745`) as the DPRK's is. |
| **The test** | `server/test/zz-audit/RL/RL-02.test.ts`: pistols of Iranian origin and rifles shipped from Iran are `refused:prohibited`; Iranian dates and Turkish rifles open (controls). Move into `server/test/full-bans.test.ts` once fixed. |
| **Basis** | UN Security Council Res. 1747 (2007), para. 5 ("all States shall prohibit the procurement of such items from Iran by their nationals ... whether or not originating in the territory of Iran"), read in UN News's account of the resolution (UN, official, secondary to the resolution's text: the UN's own PDF could not be fetched from here); its reapplication on 27 September 2025 by the UN Secretariat's account, contested by Russia and China (UN press SC/16316, CRS IF11583 of 13 October 2026, read through search results; not read in full). Binding on Kuwait under the UN Charter Art. 25. Kuwait's own implementing measure: not found. |
| **How checked** | Core test on the audited commit: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-02.test.ts`: 2 fail (`expected 'SF-26-0417' to be 'refused:prohibited'`), the controls pass. |
| **Confidence** | Medium: Sila's behaviour is checked; the law is uncertain in two points the verifier should settle at source: the paragraph's full wording at the UN's own text, and whether the reapplied measures stand in force on 9 December 2026 as Kuwait applies them (the reapplication is disputed by two permanent members). |
| **For the developer** | `web/src/lib/sila/regulation/requirements.ts:156-162` (the full bans, none on Iran); `web/src/lib/sila/regulation/lists.ts:12-22`; `web/src/lib/sila/law.ts:472-490` (the UN resolutions registered) |
| **Screenshot** | None (RL has no stand). On screen: Importer → New shipment → Iran → pistols → the file opens. |

### RL-03 North Korea's arms ban leaves out tanks and armoured combat vehicles

| Field | |
|---|---|
| **ID** | RL-03 |
| **Reopens** | new (LW-02's fix, incomplete on one heading) |
| **Severity** | Low |
| **Section** | Countries |
| **Title** | Tanks, armoured fighting vehicles and their parts (heading 8710) from North Korea open: Sila's list of the goods the UN bars takes the arms ban as chapter 93 only |
| **Where** | Importer → New shipment → origin North Korea → heading 8710 → Open. Server: `createShipment` |
| **What it's about** | Res. 1718 (2006) para. 8(b) obliges Member States to prohibit procuring from North Korea the items of para. 8(a)(i): battle tanks, armoured combat vehicles, large calibre artillery, combat aircraft, attack helicopters, warships, missiles, and related materiel including spare parts. Sila lists the DPRK's banned goods by tariff code (`DPRK_BANNED`). |
| **What's wrong** | `lists.ts:13` gives the arms ban as `"93"` alone. Heading 8710 ("Tanks and other armoured fighting vehicles, motorised, ... and parts", tariff lines `871000000001` to `871000000003`) is in none of the list's entries, so `unsc-dprk` doesn't fire on it. Warships (89) and missiles (9306) are covered by other entries; combat aircraft and attack helicopters share civil headings (8802, 8806) and can't be told apart by code. |
| **What it threatens** | A file of North Korean armoured vehicles or their parts would open with no ban: a UN prohibition not applied. In practice such an import needs the Ministry of Defence's or Interior's approval in any case, hence low. |
| **How it should be** | Heading 8710 is in `DPRK_BANNED` with its paragraph; a file of those goods from North Korea is refused at opening like chapter 93's. |
| **The fix** | `web/src/lib/sila/regulation/lists.ts:13`: `"93", "8710", // arms and related materiel, tanks and armoured combat vehicles and their parts (Res. 1718 (2006), para. 8(a)(i), (b))`. |
| **The test** | `server/test/zz-audit/RL/RL-03.test.ts`: `DPRK_BANNED` covers `871000000001`, `-02`, `-03`; still covers `930190100000` (control). |
| **Basis** | UN Security Council Res. 1718 (2006), para. 8(a)(i) and 8(b), read in the resolution's text as Wikisource reproduces it (unofficial copy of the UN text; the UN's own PDF is `documents.un.org` N0657208, not fetched). In force (the DPRK measures have no end date). |
| **How checked** | Core test: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-03.test.ts`: `871000000001: expected false to be true`; the control passes. |
| **Confidence** | Checked for the code; the paragraph's wording from an unofficial copy (the verifier to confirm at the UN's text). |
| **For the developer** | `web/src/lib/sila/regulation/lists.ts:12-22`; `web/src/lib/sila/regulation/requirements.ts:156` |
| **Screenshot** | None (no screen beyond the opening's refusal). |

### RL-04 A sea file opened at a carrier's code for a Chinese port is named after the city's airport

| Field | |
|---|---|
| **ID** | RL-04 |
| **Reopens** | new |
| **Severity** | Low |
| **Section** | Reference data |
| **Title** | A sea file opened at CNNGB or CNSHA (as carriers print Ningbo's and Shanghai's ports) says the goods leave from "Ningbo Lishe International Airport" or "Shanghai Hongqiao International Airport" |
| **Where** | Importer → New shipment → by sea → China → place of loading typed as the booking prints it ("CNNGB") → Open; the file's header and route. Server: `createShipment` |
| **What it's about** | UN/LOCODE now gives CNSHA, CNNGB, CNTAO, CNXMN, CNDLC and CNSZX to the cities' airports and lists the seaports under other codes; carriers still print the old codes for the ports. The owner decided (8 November) that a sea or road document with such a code means the port (`places.ts:153-160`, `CARRIER_PORTS`, `placeOn`). |
| **What's wrong** | `createShipment` (`actions.ts:1124`) resolves the opening's code with `placeOf`, not `placeOn`: a sea file opened at `CNNGB` gets `origin.place` "Ningbo Lishe International Airport", at `CNSHA` "Shanghai Hongqiao International Airport", while its sea waybill with the same code reads "Ningbo" and "Shanghai". The wrong name then stays: `loadedAt` (`actions.ts:1455`) never replaces a place the file has (see RL-01). Sila's own test helper opens China's sea files at `CNNGB` (`server/test/form.ts`, `LOADED_AT`). |
| **What it threatens** | Confusion: every party reads a sea file as leaving from an airport; the broker may key the wrong place of loading. No duty or hold follows. |
| **How it should be** | A sea or road file opened at one of `CARRIER_PORTS`' codes is named after the port, as its documents are; by air the code stays the airport. |
| **The fix** | `web/src/lib/sila/actions.ts:1124`: `const at = d.locode ? placeOn(d.locode, d.mode === "air") ?? undefined : undefined;` (the Incoterms named place, `actions.ts:3392`, resolves a code with `placeOf` too: the same change there, by the file's mode). |
| **The test** | `server/test/zz-audit/RL/RL-04.test.ts`: a sea file at `CNNGB` and `CNSHA` has `origin.place.en` equal to `placeOn(code, false).name` ("Ningbo", "Shanghai"); an air file at `CNSHA` stays the airport (control). |
| **Basis** | The owner's decision of 8 November (`places.ts:151-158` comment); UN/LOCODE China list as Sila holds it (`web/public/data/locode/CN.json`: `SHA` "Shanghai Hongqiao International Apt", function `a`; `NGB` "Ningbo Lishe International Apt", `a`). |
| **How checked** | Core test: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-04.test.ts`: `expected 'Ningbo Lishe International Airport' to be 'Ningbo'`, and the same for Shanghai; the air control passes. |
| **Confidence** | Checked (code and test). Whether the wizard's picker offers CNNGB by sea when the importer types "Ningbo" (it sorts sea ports first) was not seen on a screen: it does when the code itself is typed. |
| **For the developer** | `web/src/lib/sila/actions.ts:1124`, `:3392`; `web/src/lib/sila/places.ts:153-160` |
| **Screenshot** | None (RL has no stand). On screen: Importer → the file → its route reads "Ningbo Lishe International Airport". |

## 3. Re-check table

All 83 rows of `docs/audit/3/recheck-RL.csv`. Run in one call on the audited commit:
`cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_rl npx vitest run <the 55 proof files>`:
55 files passed, 462 tests passed, 0 failed (`journeys.test.ts` left out: its coverage test runs only in a CI share;
the rows that cite it are proved by `law-corpus.test.ts` too). Each proof file was checked to name its id (all but the
seven with no proof listed, settled below), and the critical and high rows' proofs were read (LW-01, LW-02, LW-03,
CR9-001, LKW-006, AG-01, DT-01, DT-02): each asserts the behaviour the finding asked for. The two rows with no proof
anywhere got one: `server/test/zz-audit/RL/recheck-no-proof.test.ts` (AGT-002, DEF-003), passing.
Tally: 82 hold, 1 regressed in part (LW-01: card RL-01), 0 without a possible proof.

| id | holds / regressed | proof test (path) | note |
|---|---|---|---|
| AGT-001 | holds | server/test/conformity.test.ts; server/test/customs-agency-docs.test.ts | Proof passes and names the id. |
| AGT-002 | holds | server/test/zz-audit/RL/recheck-no-proof.test.ts | No proof listed: new test (SF-26-0415 carries no KTIR on its checklist or among its documents); passes. |
| AGT-003 | holds | server/test/law-corpus.test.ts | law-corpus "every agency the tariff names brings something of its own" passes; journeys.test.ts's walk-level coverage test runs only in a CI share (skipped when run alone) and passed in the lead's baseline. |
| AGT-004 | holds | server/test/law-corpus.test.ts | Proof found: law-corpus "broadcasting equipment cites the Media Law's Art. 27" and "every agency the tariff names brings something of its own". |
| AGT-005 | holds | server/test/law-bars.test.ts | Proof passes and names the id. |
| AGT-006 | holds | server/test/law-corpus.test.ts | Proof found: law-corpus "food lines show what PAFN's counter takes (items 7, 9 and 10)". |
| AGT-007 | holds | server/test/desk-words.test.ts | Proof passes and names the id. |
| AGT-008 | holds | server/test/law-corpus.test.ts | Proof found: law-corpus "a law Sila names in a requirement's words is one it registers"; Law 159/2025, 11/2006, 12/2006 registered (law.ts). |
| AGT-009 | holds | server/test/law-corpus.test.ts | Proof found: law-corpus "a requirement says its basis is the text only where Sila holds the text". |
| AGT-020 | holds |  | law-corpus "scales go to PAI's calibration laboratory" passes; journeys coverage as AGT-003. |
| AGT-023 | holds | server/test/law-corpus.test.ts | Proof found: law-corpus "meat products show that a halal certificate from the country that made them is needed" (shown, not asked: a country of processing is not a confirmed field). |
| AGT-024 | holds |  | law-corpus "broadcasting equipment ... cinema's projectors its Art. 50, shown and not asked" passes; journeys coverage as AGT-003. |
| CR9-001 | holds | server/test/research-lifts.test.ts | Proof passes and names the id. |
| CR9-002 | holds | server/test/research-lifts.test.ts | Proof passes and names the id. |
| CR9-003 | holds | server/test/origin-per-line.test.ts | Proof passes and names the id. |
| CR9-004 | holds | server/test/regulation.test.ts | Proof passes and names the id. |
| CR9-005 | holds | server/test/permit-issuer.test.ts | Proof passes and names the id. |
| CR9-006 | holds | server/test/regulation.test.ts | Proof passes and names the id. |
| CR9-007 | holds | server/test/research-lifts.test.ts | Proof passes and names the id. |
| CR9-008 | holds | server/test/research-load.test.ts | Proof passes and names the id. |
| CR9-009 | holds | server/test/research-load.test.ts | Proof passes and names the id. |
| CR9-010 | holds | server/test/circulars.test.ts | Proof passes and names the id. |
| CR9-011 | holds | server/test/walk-guards.test.ts | Proof passes and names the id. |
| DEF-001 | holds | server/test/parts-currencies.test.ts | Proof passes and names the id. |
| DEF-002 | holds | server/test/duty-rounding.test.ts; server/test/fils-rounding.test.ts | Proof passes and names the id. |
| DEF-003 | holds | server/test/zz-audit/RL/recheck-no-proof.test.ts | No proof listed: new test (arrival and loading by Kuwait's day: 23:30 on 9 Dec not arrived, 00:30 on 10 Dec arrived, for an ETA of 10 Dec); passes. |
| DEF-004 | holds | server/test/declaration-changes.test.ts | Proof passes and names the id. |
| DEF-005 | holds | server/test/arabic-digits.test.ts; server/test/sign.test.ts | Proof passes and names the id. |
| DEF-006 | holds | server/test/calendar.test.ts; server/test/credit-expiry-weekend.test.ts | Proof passes and names the id. |
| DEF-007 | holds | server/test/command-outcome.test.ts | Proof passes and names the id. |
| DEF-008 | holds | server/test/calendar.test.ts | Proof passes and names the id. |
| INT-001 | holds | server/test/choices.test.ts | Proof passes and names the id. |
| INT-002 | holds | server/test/calendar.test.ts; server/test/credit-expiry-weekend.test.ts | Proof passes and names the id. |
| INT-003 | holds | server/test/credit-usance.test.ts | Proof passes and names the id. |
| INT-004 | holds | server/test/credits-r4.test.ts | Proof passes and names the id. |
| INT-008 | holds | server/test/credits-r4.test.ts | Proof passes and names the id. |
| INT-009 | holds | server/test/desk-words.test.ts | Proof passes and names the id. |
| INT-010 | holds | server/test/reader-rules.test.ts | Proof passes and names the id. |
| INT-011 | holds | server/test/desk-words.test.ts | Proof passes and names the id. |
| LKW-001 | holds | server/test/law-corpus.test.ts | Proof passes and names the id. |
| LKW-003 | holds | server/test/law-corpus.test.ts | Proof passes and names the id. |
| LKW-006 | holds | server/test/research-load.test.ts | Proof passes and names the id. |
| LKW-007 | holds | server/test/law-bars.test.ts | Proof passes and names the id. |
| LKW-016 | holds | server/test/law-bars.test.ts | Proof passes and names the id. |
| LKW-017 | holds | server/test/package-producer.test.ts; server/test/parts-currencies.test.ts | Proof passes and names the id. |
| PST-001 | holds | server/test/calendar.test.ts | Proof passes and names the id. |
| PST-002 | holds | server/test/reader-rules.test.ts | Proof passes and names the id. |
| PST-003 | holds | server/test/theme-contrast.test.ts | Proof passes and names the id. |
| PST-012 | holds | server/test/api-keys.test.ts | Proof passes and names the id. |
| PST-005 | holds | server/test/retention.test.ts | Proof passes and names the id. |
| PST-006 | holds | server/test/retention.test.ts | Proof passes and names the id. |
| PST-007 | holds | server/test/retention.test.ts | Proof passes and names the id. |
| W1-001 | holds | server/test/lead-release-wait.test.ts | Proof passes and names the id. |
| W1-002 | holds | server/test/research-lifts.test.ts | Proof passes and names the id. |
| W1-003 | holds | server/test/research-load.test.ts | Proof passes and names the id. |
| W1-004 | holds | server/test/research-load.test.ts | Proof passes and names the id. |
| W1-005 | holds | server/test/research-load.test.ts | Proof passes and names the id. |
| W1-007 | holds | server/test/research-load.test.ts | Proof passes and names the id. |
| W1-010 | holds | server/test/seed-true.test.ts | Proof passes and names the id. |
| LW-01 | regressed (in part) | server/test/full-bans.test.ts; server/test/zz-audit/RL/RL-01.test.ts | full-bans.test.ts passes (opening, supplier, a document's origin), but the place of loading a transport document states is never read where the file named a place at opening, which LW-01's card asked for: card RL-01. |
| LW-02 | holds | server/test/full-bans.test.ts | Proof passes and names the id. |
| LW-03 | holds | server/test/meat-bans-reach.test.ts | Proof passes and names the id. |
| AG-01 | holds | server/test/pafn-partial-ban.test.ts | Proof passes and names the id. |
| DT-02 | holds | server/test/freight-holds-approval.test.ts | Proof passes and names the id. |
| DT-01 | holds | server/test/two-currencies.test.ts | Proof passes and names the id. |
| LW-04 | holds | server/test/curated-exceptions.test.ts | Proof passes and names the id. |
| LW-05 | holds | server/test/somali-charcoal.test.ts | Proof passes and names the id. |
| LW-07 | holds | server/test/heritage-bans.test.ts | Proof passes and names the id. |
| LW-06 | holds | server/test/food-label.test.ts | Proof passes and names the id. |
| LW-08 | holds | server/test/halal-goods.test.ts | Proof passes and names the id. |
| DT-03 | holds | server/test/declaration-kept.test.ts; server/test/kept-rates.test.ts | Proof passes and names the id. |
| DT-06 | holds | server/test/duty-rounding.test.ts | Proof passes and names the id. |
| DT-07 | holds | server/test/box28-once.test.ts | Proof passes and names the id. |
| DT-08 | holds | server/test/wco-terms.test.ts | Proof passes and names the id. |
| DT-09 | holds | server/test/package-producer.test.ts | Proof passes and names the id. |
| DT-10 | holds | server/test/package-fils.test.ts | Proof passes and names the id. |
| DT-11 | holds | server/test/declaration-boxes.test.ts | Proof passes and names the id. |
| AG-02 | holds | server/test/agency-interim-outcome.test.ts | Proof passes and names the id. |
| AG-03 | holds | server/test/agency-checked-lapses.test.ts | Proof passes and names the id. |
| AG-04 | holds | server/test/agency-desks-on-start.test.ts; server/test/preview-desks.test.ts | Proof passes and names the id. |
| AG-05 | holds | server/test/agency-desks.test.ts; server/test/agency-tests-until-plan.test.ts | Proof passes and names the id. |
| AG-06 | holds | server/test/head-removes-own-post.test.ts | Proof passes and names the id. |
| DT-04 | holds | server/test/watch-repeat-change.test.ts | Proof passes and names the id. |

## 4. Functions now tested

All 24 of `functions-91.csv`'s RL rows, as their party, in one core file `server/test/zz-audit/RL/functions-RL.test.ts` (22 tests, all pass on the audited commit; run: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/functions-RL.test.ts`). None failed, so none is a card. These are core tests (the rules in memory with the party's actor); none is a live-suite step, as RL has no server.

| function | party | test (path) | result | suite it belongs in |
|---|---|---|---|---|
| F1-IMP-017 | importer | server/test/zz-audit/RL/functions-RL.test.ts (setCustomsCode: the importer's person sets it; a broker and customs are refused (not_yours); a supplier sets only its own company's) | passes | core lane, beside `server/test/account-rules.test.ts` |
| F1-BRK-012 | broker | server/test/zz-audit/RL/functions-RL.test.ts (confirmCodes: the file's broker confirms; the importer is refused (not_the_broker)) | passes | core lane, declaration tests (codes-blocked.test.ts or journeys) |
| F1-BRK-016 | broker | server/test/zz-audit/RL/functions-RL.test.ts (wcoDataset on the broker's own view of a filed file carries its id and each line's code) | passes | core lane, beside `server/test/wco-data.test.ts` |
| F1-BRK-023 | broker, customs | server/test/zz-audit/RL/functions-RL.test.ts (recordAfterFiling with afterFiling on: broker records the examination, an officer the release with its reference; the importer is refused (not_yours)) | passes | core lane, after-filing tests (declaration-kept.test.ts) |
| F1-BRK-026 | broker | server/test/zz-audit/RL/functions-RL.test.ts (recordStep: a step of what follows the filing recorded with its reference; the supplier is refused (not_yours)) | passes | core lane, ending tests |
| F1-CUS-006 | customs | server/test/zz-audit/RL/functions-RL.test.ts (lookupPage over the files customs sees: found by bill, container, invoice and declaration number; an unshared file is not) | passes | core lane, beside `server/test/lookup-refs.test.ts` |
| F1-CUS-009 | customs officer | server/test/zz-audit/RL/functions-RL.test.ts (setDigest on, the head's notice of 10 days: sendDigests gives the officer one e-mail naming Shuwaikh's arrivals) | passes | core lane, beside `server/test/reach.test.ts` |
| F1-CUS-010 | head of post | server/test/zz-audit/RL/functions-RL.test.ts (briefPage over the post's files, its figures add up; recordBrief keeps the month's brief) | passes | core lane, beside `server/test/brief.test.ts` |
| F1-CUS-011 | head of post | server/test/zz-audit/RL/functions-RL.test.ts (setPostConfig: Shuwaikh's head sets 5 days; an officer and Shuaiba's head are refused (not_head); the post's open file keeps it) | passes | core lane, beside `server/test/practice-dates.test.ts` |
| F1-CUS-012 | customs officer, importer | server/test/zz-audit/RL/functions-RL.test.ts (viewPack logs the view; the importer's customs card counts it; an unshared file refused (not_sent)) | passes | core lane, beside `server/test/outsiders.test.ts` |
| F1-CUS-018 | importer | server/test/zz-audit/RL/functions-RL.test.ts (recordRelease with customs' reference on filed, arrived goods; the supplier is refused) | passes | core lane, release tests (lead-release-wait.test.ts) |
| F1-CUS-019 | customs | server/test/zz-audit/RL/functions-RL.test.ts (exportCard on SF-26-0416: "Differs from the invoice", a line under) | passes | core lane, export-decl tests |
| F1-CUS-021 | head of post | server/test/zz-audit/RL/functions-RL.test.ts (briefPage: caught equals the sum of the problems (with F1-CUS-010)) | passes | core lane, beside `server/test/brief.test.ts` |
| F1-CUS-022 | customs | server/test/zz-audit/RL/functions-RL.test.ts (lineCard(lineReference) of a food line: requirements with citations, every cited instrument registered, released by PAFN) | passes | core lane, beside `server/test/law-corpus.test.ts` |
| F1-AGY-001 | agency | server/test/zz-audit/RL/functions-RL.test.ts (viewAgencyFile: PAFN's view logged; PAI refused (not_visible)) | passes | core lane, beside `server/test/agency-desks.test.ts` |
| F1-AGY-002 | agency | server/test/zz-audit/RL/functions-RL.test.ts (markAgencyChecked and planAgency (sample, day, place) by PAFN acting; customs refused) | passes | core lane, beside `server/test/agency-desks.test.ts` |
| F1-AGY-003 | agency | server/test/zz-audit/RL/functions-RL.test.ts (recordSample and recordResults under the plan) | passes | core lane, beside `server/test/agency-preview.test.ts` |
| F1-AGY-004 | agency | server/test/zz-audit/RL/functions-RL.test.ts (recordOutcome released with PAFN's reference) | passes | core lane, beside `server/test/agency-desks.test.ts` |
| F1-AGY-006 | agency | server/test/zz-audit/RL/functions-RL.test.ts (askQuestion and askDocuments by PAFN acting; PAI in preview refused (view_only)) | passes | core lane, beside `server/test/agency-requests.test.ts` |
| F1-AGY-007 | agency head | server/test/zz-audit/RL/functions-RL.test.ts (setBackstop by PAFN's head; an inspector refused (not_head)) | passes | core lane, beside `server/test/agency-desks.test.ts` |
| F1-AGY-010 | agency | server/test/zz-audit/RL/functions-RL.test.ts (lookupPage(agency) finds the file sent to PAFN, not one not sent) | passes | core lane, beside `server/test/lookup-refs.test.ts` |
| F1-WEB-007 | customs, broker | server/test/zz-audit/RL/functions-RL.test.ts (with F1-BRK-016 (the same dataset)) | passes | core lane, beside `server/test/wco-data.test.ts` |
| F1-AUT-003 | agency (automatic) | server/test/zz-audit/RL/functions-RL.test.ts (correctDetails to non-food codes: the file leaves PAFN's desk, PAFN told once) | passes | core lane, beside `server/test/agency-goods-change.test.ts` |
| F1-BRK-027 | broker | server/test/zz-audit/RL/functions-RL.test.ts (LIBRARY: every type named and described in both languages, one entry each; the file's broker adds a document, another broker refused) | passes | core lane, library tests (msg-catalogue or a new library.test.ts) |

## 5. Coverage gap G6

`server/test/zz-audit/RL/G6-value-card.test.ts`, a database test on `sila_test_rl` (3 tests, all pass). It runs the
value card's two acts through the server's own command path (`parseArgs` and `execute` for a signed-in seat, as `POST
/api/commands` does) and reads each card on the officer's own projection (what the server sends the screen):
1. On SF-26-0416 (the export declaration's price above the invoice's) the card shows duty at stake and the ask for
   proof of the price paid, not yet asked.
2. A trader's seat asking it is refused; the officer (`p-enezi`, Shuwaikh) asks it (`askDocuments`, REMIT, as
   `customs.tsx:169` sends it); the card then says it was asked, and the importer's projection carries the question.
3. A trader's seat marking it reviewed is refused; the officer marks it (`markReviewed`, as `customs/pack/page.tsx:164`
   sends it); the stand card then offers to take it back.

It belongs in the database lane beside `server/test/commands.test.ts`. A live-suite step (the buttons clicked on the
pack page) needs a server, which RL doesn't have: FD's or PS's stand could add it to `web/tests/e2e-live/` from this
test's steps. Note for the fixer: on a fresh database with no exchange rates the card shows no duty at stake (the
dinar value is 0 without the euro's rate); the test loads the Central Bank's table first, as the server's refresh does.


## 6. Good things

1. The full bans hold at opening: goods of Israeli origin, loaded at Haifa when the importer names it, or bought from a
   supplier registered in Israel are refused `prohibited`, and a correction to either is refused and leaves the file as
   it was (`full-bans.test.ts`, re-run). Checked against Law 21/1964 Arts. 1-2 as LW-01 read them.
2. The DPRK list's entries each match the paragraph they cite (Res. 2397 para. 6: HS 07, 08, 12, 25, 44, 84, 85, 89;
   Res. 2371 paras. 8-10; Res. 2270 para. 30; Res. 2321 paras. 28-29; Res. 2375 para. 16), heading 8710 apart (RL-03).
3. GAFTA's members in `catalog.ts:386` with the GCC states are exactly the 18 states of the Greater Arab Free Trade Area.
4. Box 28 is one figure: the items' dinar values add up to the value row (`cifsTo`), each duty rounded half up from
   it, the anti-dumping duty apart (DT-06, DT-07 proofs re-run); no VAT or excise is computed (Kuwait levies none).
5. The customs value adds the freight and insurance the Incoterms rule leaves out, from their documents, never a
   percentage, as the GCC implementing rules on value require them added "until arrival to the port of destination"
   (`gcc-ccl.json` R1 §I.5, official GCC SG English text).
6. Every requirement's citation names an instrument Sila registers, and "text" basis only where the text is held
   (`law-corpus.test.ts`, re-run); a food line's library card carries them (`functions-RL.test.ts`, CUS-022).
7. The agency desks act as their party and refuse the others: PAFN acting checks, plans, samples, records results and
   its outcome; PAI in preview is refused with `view_only`; a file whose goods are corrected away leaves the desk and
   PAFN hears once (`functions-RL.test.ts`).
8. Customs' value card works end to end on the database for a customs seat and refuses a trader's (`G6-value-card`).

