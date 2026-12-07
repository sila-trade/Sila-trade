# LW: Law, countries and goods (second audit)

Agent LW. Commit audited: `7f1b7a95` on `sila-redesign` (checkout `/home/user/wt`, whose head adds only the prompt),
7 December 2026. Stand: core tests only (no database needed), Node and vitest in `server/`; Keycloak not touched; no
server started (LW has none). Proofs: `server/test/zz-audit/LW/LW-01.test.ts` to `LW-08.test.ts`, run together with
`cd server && npx vitest run test/zz-audit/LW/` (18 assertions fail on `7f1b7a95`, each for the reason its card gives;
4 controls pass). No screenshots: every finding sits in the rules engine and the curated research data and was proved
by a test; where it shows on a screen is named on each card for the UI agent or the lead to capture.

Started from the first audit's matrices (M1-gcc-kuwait, M1-circulars, M1-agencies, M1-international, M3,
M4-tariff-headings, M13) and its register (LKW, AGT, HLD, CR9). Fixed findings were re-checked, not re-reported (notes
at the end). Findings by severity: **critical 1, high 2, medium 3, low 2.**

---

## LW-01 Goods shipped from Israel, or bought from a supplier in Israel, open and pass as any other file

| Field | |
|---|---|
| **ID** | LW-01 |
| **Severity** | Critical |
| **Section** | Countries |
| **Title** | Only goods stated as of Israeli origin are barred: goods re-shipped from Israel, or bought from a supplier established there, go through |
| **Where** | Importer → New shipment (wizard) → Origin, Shipped from, Supplier → Open; then every check on the file. Server: `createShipment`, `runChecks` |
| **What it's about** | Kuwait's boycott law (Law 21/1964, the Unified Law for the Boycott of Israel) bars Israeli goods from entering Kuwait and any dealing with persons resident in Israel. The law defines Israeli goods widely: not only goods made in Israel but also goods re-shipped from Israel. Sila applies it when the file is opened and on every check. |
| **What's wrong** | Sila bars a file only when its stated origin is `IL`. `BARRED_ORIGINS` is built from the `boycott` requirement's `{ country: ["IL"] }` and `barredOrigin(cc)` is asked only of the origin country (at opening, for other suppliers' goods, in the origin check). Proved: `createShipment` with `country: "CN", from: "IL", locode: "ILHFA"` (cotton fabric 520821000000 loaded at Haifa) opens as `SF-26-0417`, and its checks show no ban (the origin check reads "Waiting for the invoice"). An importer can `inviteOrg(…, "Haifa Trading", "IL", "sales@example.com")` and open a file with that supplier and origin `CN`: no ban either. The control (origin `IL`) is refused with `prohibited`. The port of loading the bill of lading gives later (`origin.from` from `polCode`) is not read by the origin check either. |
| **What it threatens** | An importer may conclude and declare a purchase the law forbids. Art. 6 punishes a breach of Arts. 1 to 3 with temporary hard labour of three to ten years and a fine of up to KD 5,000, and the goods and the means of transport used are confiscated. For Sila: the platform shows such a file as clean. |
| **How it should be** | A file is barred, at opening and on every check, when (a) its origin or any line's origin is `IL` (as now), (b) the goods are shipped from Israel (`origin.from === "IL"`, or the place of loading is an Israeli UN/LOCODE, by the wizard or from the transport document), or (c) a supplier on the file is a company whose country is `IL`. The same refusal code and words as today (`prohibited`, citing Law 21/1964 Art. 1 or Art. 2 as the case is). |
| **The fix** | 1) `web/src/lib/sila/regulation/requirements.ts:138`: `R("boycott", "kgac", { any: [{ country: ["IL"] }, { shippedFrom: ["IL"] }] }, …)` and cite `kw-law-21-1964` Arts. 1, 2. 2) `web/src/lib/sila/engine.ts:2619`: build `BARRED_ORIGINS` from every country a prohibition's `country` or `shippedFrom` trigger names at top level or inside a top-level `any`; add `barredFrom(cc)` for the shipped-from countries and `barredParty(st, orgId)` = `barredOrigin(st.orgs[orgId]?.country)`. 3) `engine.ts:2851` (`originCheck`): fail with `ban: true` also when `barredFrom(s.origin.from ?? s.origin.locode?.slice(0, 2))` or `barredParty(st, s.exporter)` or any `s.suppliers` is barred. 4) `actions.ts:1114` (`createShipment`): `needSaid(!barredOrigin(d.country) && !barredFrom(d.from ?? d.locode?.slice(0, 2)) && !barredParty(st, d.exporter ?? ""), "prohibited", …)`; `actions.ts:1108` the same for each `others[].exporter`; `actions.ts:376` and `:3475` (supplier added, origin changed) the same for the supplier named and the place. 5) `wizard-page.ts:154`: show the bar for the shipped-from country and the supplier too. |
| **The test** | `server/test/zz-audit/LW/LW-01.test.ts`: a file of Chinese goods loaded at Haifa (`from: "IL"`, `ILHFA`), and a file with a supplier invited with country `IL`, are each refused `prohibited` or carry a check with `ban: true`; a file of Israeli origin stays refused (control). Move it into `server/test/full-bans.test.ts` once fixed. |
| **Basis** | Law 21 of 1964 on the Unified Law for the Boycott of Israel (Official Gazette Kuwait Al-Youm No. 479, 31 May 1964; in force, the Government told the National Assembly's foreign affairs committee in June 2021 it holds to it), Art. 1 (no agreement with bodies or persons resident in Israel or of its nationality), Art. 2 (Israeli goods: made in Israel or containing any Israeli part, "whether they come from Israel directly or indirectly"; "goods re-shipped from Israel" are deemed Israeli), Art. 5 (free zones and transit), Art. 6 (penalties, confiscation). Text read from almohami.com's copy of the Gazette text (secondary; Sila's registry holds the law by reference only, `law.ts:238`). |
| **How checked** | Core test on `7f1b7a95`: `cd server && npx vitest run test/zz-audit/LW/LW-01.test.ts` (2 of 3 fail: shipped from Israel, supplier in Israel; the control passes). File `SF-26-0417` in the seeded state. |
| **Confidence** | Checked (code and test). The law's text from a secondary copy of the Gazette; whether customs today applies Art. 2's "re-shipped" limb to a third-country product transhipped at Haifa: not confirmed in practice. |
| **For the developer** | `web/src/lib/sila/regulation/requirements.ts:138`; `web/src/lib/sila/engine.ts:2619`, `:2621`, `:2851`; `web/src/lib/sila/actions.ts:376`, `:1108`, `:1114`, `:3475`, `:5882` (`inviteOrg` takes any country); `web/src/lib/sila/wizard-page.ts:154` |
| **Screenshot** | None taken (LW has no stand). On screen: importer → New shipment, origin China, shipped from Israel, place Haifa → the file opens with no bar. |

---

## LW-02 Goods the UN bars from North Korea open and pass

| Field | |
|---|---|
| **ID** | LW-02 |
| **Severity** | High |
| **Section** | Countries |
| **Title** | A file of North Korean textiles, seafood, iron ore or machinery opens with no ban and no condition |
| **Where** | Importer → New shipment → Origin "North Korea" → goods → Open; the file's checks. Server: `createShipment`, `runChecks` |
| **What it's about** | The UN Security Council's resolutions on the DPRK, binding on every Member State (UN Charter Art. 25), oblige States to prohibit buying from North Korea a long list of goods: coal, iron, iron ore and seafood, textiles, and since 2017 food and agricultural products, machinery, electrical equipment, earth and stone, wood and vessels. Sila already models one UN import ban (Somali charcoal) and screens parties against the UN list; the DPRK's goods bans are not there. |
| **What's wrong** | No requirement names `KP` (`requirements.ts`: only `IL` and the Somali charcoal carry countries). Proved: files of origin `KP` for cotton T-shirts `610910000001`, shrimps `030617000000`, iron ore `260111000001` and engines `840734100000` all open; their checks carry no ban and no condition. Sila knows the DPRK is under UN sanctions: `diligence.ts:80, 94, 102` fail a bank account there (FATF call for action; "Iran and North Korea are under UN sanctions too") but nothing reaches goods. |
| **What it threatens** | An importer may buy and declare goods every UN Member State must prohibit; customs may seize them and the importer may face whatever penalty Kuwait's implementing measures set. Sila would have carried the file as clean. |
| **How it should be** | Goods of North Korean origin (any line's origin `KP`, or shipped from `KP`) under a code the resolutions list are refused at opening like a boycotted origin (a full ban: no condition the goods can meet). The ban names each resolution and paragraph. A line outside the lists is unaffected. |
| **The fix** | `web/src/lib/sila/regulation/lists.ts`: `export const DPRK_BANNED` with the codes the resolutions name, each entry commented with its paragraph: `"07", "08", "12", "25", "44", "84", "85", "89"` (Res. 2397 para. 6); `"03", "1604", "1605"` (seafood in all forms, Res. 2371 para. 9); `"2601", "7201", "7202", "7203"` (iron ore and iron) and `"2701"` (coal) (Res. 2371 para. 8); chapters `"50"` to `"63"` (textiles, Res. 2375); the metals, ores and statues of Res. 2270 paras. 29-30 and Res. 2321 once those paragraphs are read at source. `requirements.ts`: `R("unsc-dprk", "kgac", { all: [{ hs: DPRK_BANNED }, { any: [{ country: ["KP"] }, { shippedFrom: ["KP"] }] }] }, "prohibition", …, cite("unsc-2397-2017", "6"), …)`, and register the resolutions in `law.ts` (as `unsc-2036-2012` is). `engine.ts`: a prohibition whose trigger is a list of codes plus a country (no other condition) is a full ban: give `Requirement` a `full?: true` flag, set it here, and in `lawBars` (`engine.ts:1497`) push a `{ key: "measures", state: "fail", ban: true }` check for a `full` prohibition instead of adding it to `conditions`; in `createShipment` (`actions.ts:1114`) refuse `prohibited` when a `full` prohibition meets the opening's lines. |
| **The test** | `server/test/zz-audit/LW/LW-02.test.ts`: four files of `KP` origin (T-shirts, shrimps, iron ore, engines) are refused `prohibited` or carry a ban; the same T-shirts of Chinese origin do not (control). |
| **Basis** | UN Security Council Res. 2397 (22 December 2017) para. 6 (food and agricultural products HS 12, 08, 07; machinery 84; electrical equipment 85; earth and stone 25; wood 44; vessels 89: "all States shall prohibit the procurement of the above-mentioned commodities and products from the DPRK"), text read (securitycouncilreport.org copy of S/RES/2397); Res. 2371 (5 August 2017) para. 8 (coal, iron, iron ore: its operative words read) and para. 9 (seafood: from the UN 1718 Committee's summary); Res. 2375 (11 September 2017) textiles ban: paragraph number not read at source (to verify). In force: the DPRK measures carry no end date (the Panel of Experts' mandate ended in 2024, the measures did not). Kuwait's own implementing instrument: not found (uncertain). |
| **How checked** | Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-02.test.ts` (4 fail, control passes). |
| **Confidence** | Checked for the code and for Res. 2397 para. 6 and Res. 2371 paras. 8-9; medium for the textiles paragraph number and for Kuwait's implementing measure. |
| **For the developer** | `web/src/lib/sila/regulation/requirements.ts:135-139` (where the other UN ban and the boycott sit); `web/src/lib/sila/engine.ts:1488-1497` (`lawBars`: every prohibition without an age limit becomes a condition), `:2619`; `web/src/lib/sila/actions.ts:1114`; `web/src/lib/sila/law.ts:434-437` (the UN instruments registered) |
| **Screenshot** | None taken. On screen: importer → New shipment, origin North Korea, T-shirts → opens; file → Checks: nothing. |

---

## LW-03 A ban on "processed" poultry or ruminant meat "and its derivatives" misses sausages and animal fats

| Field | |
|---|---|
| **ID** | LW-03 |
| **Severity** | High |
| **Section** | Goods and permits |
| **Title** | Approved as read, the curated food bans leave poultry and beef sausages and poultry fat outside the ban: such a file passes |
| **Where** | Sila admin → Rules → Research records → Load `T3-pafn-food-bans-2018-2026.json` → Changes at the sources → Approve; then importer → file of Spanish chicken sausages → Checks |
| **What it's about** | The first audit's LKW-006 (the food bans in force not in Sila) was answered by 30 curated records the reviewer loads and approves (commit `f4799678`). Customs' circulars ban "all poultry meat (fresh, chilled, frozen, processed) of all kinds, its derivatives and products" (e.g. Instruction 44/2025, Spain) and "meat of cattle, sheep and goats and its products (fresh, chilled, frozen, processed)" (e.g. Circular 70/2018, Russia). Each record's tariff codes decide which goods lines the ban reaches. |
| **What's wrong** | `scripts/research/kuwait-curate.mjs:151-153` gives every poultry ban `0207, 1602.31, 1602.32, 1602.39` (+ `0407.21`) and every ruminant ban `0201, 0202, 0204, 0206.x, 0210.20, 1602.50, 1602.90`. Left out: sausages of poultry (`1601.00.30`, "Of poultry Sausages", "Franks", "Mortadella") and of bovine animals (`1601.00.20`), poultry fat (`0209.90`, `1501.90.10/20`), tallow of cattle, sheep and goats (`1502`), salted, dried or smoked poultry and mutton (`0210.99`). Proved: with Instruction 44/2025 (Spain) approved as read, Spanish poultry sausages `160100300013` and poultry fat `150190100000` show no ban and no condition; with Circular 70/2018 (Russia) approved, Russian beef sausages `160100200019` show nothing. Spanish frozen chicken `020714000015` is held (control). |
| **What it threatens** | The importer is told nothing and ships; PAFN refuses food a ban covers (Resolution 6/2023 Art. 5: food "not covered by a decision banning its entry"; Art. 29: the inspector checks the food is not banned), and the goods are held, re-exported or destroyed at the importer's cost (Arts. 41-42, 54). |
| **How it should be** | A ban on poultry meat "processed, of all kinds, its derivatives and products" reaches every tariff line of poultry meat in any form: 0207, 0209.90, 0210.99 (poultry), 1501.90, 1601.00.30, 1602.31-39; one on ruminant meat reaches 0201, 0202, 0204, 0206, 0210.20, 0210.99 (sheep, goat), 1502, 1601.00.20, 1602.50, 1602.90. Where the circular excepts heat-treated products, the cooked forms (1601, 1602, 1501, 1502) are the exception's codes (`except_hs`), shown as a condition, not dropped. |
| **The fix** | `scripts/research/kuwait-curate.mjs:151-153`: `POULTRY = ["0207", "020990", "160100300", "160231", "160232", "160239", "150190"]`, `RUMINANT = [...RUMINANT, "1502", "160100200"]`, `BEEF = [...BEEF, "150210", "150290", "160100200"]`, and `except_hs: ["1601", "1602", "1501"]` where `meat` (line 230); rerun the script to regenerate `research/kuwait/T3-pafn-food-bans-2018-2026.json`; MOCI's 2026 poultry decisions in `T2-moci-poultry-2026.json` (same goods words) take the same codes, and `server/test/research-load.test.ts:49` then expects the new `hs`. |
| **The test** | `server/test/zz-audit/LW/LW-03.test.ts`: after approval as read, Spanish poultry sausages and poultry fat are held or named as a condition citing 44/2025; Russian beef sausages are held under 70/2018; frozen chicken stays held (control). |
| **Basis** | Customs Instruction 44/2025 (5 October 2025) and Circular 70/2018 (24 April 2018), subject lines as customs' list gives them (`research/kuwait/source-2026-11-13/customs-circulars-list-841.tsv`; Instruction 44/2025's PDF read in OCR); PAFN Resolution 6/2023 Arts. 5, 29, 41, 42, 54 (corpus `pafn-res-6-2023`, text); Kuwait's 12-digit tariff (`web/public/data/kw-tariff.json`) for the lines. |
| **How checked** | Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-03.test.ts` (3 fail, control passes). |
| **Confidence** | Checked for the code and data. The reach of "derivatives" to fats is the plain reading of the subject lines (medium); sausages are "processed meat" without doubt. |
| **For the developer** | `scripts/research/kuwait-curate.mjs:151`, `:152`, `:153`, `:228`, `:230`; `research/kuwait/T3-pafn-food-bans-2018-2026.json` (every record's `scope.hs`); `research/kuwait/T2-moci-poultry-2026.json`; `server/test/research-load.test.ts:49` |
| **Screenshot** | None taken. On screen: importer → file (Spanish poultry sausages) → Checks: no "No ban on these goods" failure after the reviewer approved 44/2025. |

---

## LW-04 Twelve curated poultry bans carry an exception their source doesn't state

| Field | |
|---|---|
| **ID** | LW-04 |
| **Severity** | Medium |
| **Section** | Countries |
| **Title** | Sila adds "except products heat-treated at 70 °C" to twelve avian-influenza bans whose text states no exception: prepared poultry from those countries shows only as a condition |
| **Where** | Sila admin → Rules → Research records → Load T3 → Approve; importer → file of Dutch prepared chicken → Checks ("Conditions the law sets on these goods") |
| **What it's about** | A ban's exception decides what still enters. Customs' circulars on avian influenza from 2025 except products heat-treated at 70 °C; the older ones (2020-2023) read "a ban on importing all kinds of poultry meat of all kinds" with no exception. Sila marks an excepted code (`exceptOn`) as a condition the certificate settles, not a ban. |
| **What's wrong** | `kuwait-curate.mjs:223` gives every poultry record without a condition the exception `HEATED` ("products heat-treated at 70 °C") and `except_hs: ["1602"]` (line 230), and line 236 notes "The heat-treated exception is the one every avian influenza text read carries; this subject line doesn't state it." Twelve records carry it with no source: T3-CZ, T3-GB-ENG, T3-GB-SCT, T3-CA, T3-NL, T3-SE, T3-SN, T3-BE, T3-NE, T3-RO, T3-SK, T3-LS. Proved: the Netherlands' Circular 15/2021 ("حظر استيراد جميع انواع لحوم الطيور بكافة انواعها من هولندا") approved as read, a file of Dutch prepared chicken `160232100000` has no ban (`measures` absent), only a condition. |
| **What it threatens** | The importer reads that prepared poultry may enter with a certificate, ships, and PAFN applies the circular as written: the goods are held and re-exported or destroyed (Resolution 6/2023 Arts. 41-42). It also puts a rule in Kuwait's name that its text doesn't hold (principle: decisions stay with the body). |
| **How it should be** | A record carries an exception only where the text read states it. Where the subject line names none and the full text isn't read, the record carries no exception and a `missing: ["except"]` note for the reviewer, who reads the circular and adds it, with its words, if it is there. |
| **The fix** | `scripts/research/kuwait-curate.mjs:223`: set `exceptions`/`exceptions_ar` only when `/فيما عدا|المعالج/.test(subject)`; line 230: `except_hs` only then; line 236: replace the note by "The subject line states no exception: read the circular before approving."; `web/src/lib/sila/regulation/research.ts`: a poultry ban record without `exceptions` gets `missing: ["except"]` in its proposal so the reviewer is shown it. Regenerate T3. |
| **The test** | `server/test/zz-audit/LW/LW-04.test.ts`: no T3 record carries `exceptions` unless its `text_ar` states one; Dutch prepared chicken under 15/2021 approved as read is held (`measures.ban === true`). |
| **Basis** | The circulars' subject lines in customs' list (`research/kuwait/source-2026-11-13/customs-circulars-list-841.tsv`, rows for 15/2021, 11/2021, 12/2021, 13/2021, 36-41/2021, 67/2021, 83/2022, 27/2025); prompt rule 6 (law only at its source; otherwise uncertain). |
| **How checked** | Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-04.test.ts` (2 fail). |
| **Confidence** | Medium: the code adds the exception without source (checked); whether the full texts of these circulars carry the exception is not known (their PDFs were not read). |
| **For the developer** | `scripts/research/kuwait-curate.mjs:223`, `:230`, `:236`; `research/kuwait/T3-pafn-food-bans-2018-2026.json` (the twelve records' `exceptions`, `scope.except_hs`) |
| **Screenshot** | None taken. On screen: importer → file (Dutch prepared chicken) → Checks: "Conditions the law sets on these goods … except products heat-treated at 70 °C". |

---

## LW-05 Charcoal of Somali origin is only named as a condition; nothing stops it

| Field | |
|---|---|
| **ID** | LW-05 |
| **Severity** | Medium |
| **Section** | Countries |
| **Title** | The UN ban on Somali charcoal shows as a warning, so the broker can approve and file a declaration for Somali charcoal |
| **Where** | Importer → New shipment, origin Somalia, wood charcoal → file → Checks ("Conditions the law sets on these goods"); broker → Declaration → Approve |
| **What it's about** | The Security Council requires every Member State to prevent the direct or indirect import of charcoal from Somalia, whether or not it originated there. The owner set what stops the broker's approval: a full ban (OD-04, OD-05: "a full ban is a full ban"); everything else warns. |
| **What's wrong** | `requirements.ts:135` models it as a prohibition with a goods-and-country trigger; `engine.ts:1497` (`lawBars`) puts every prohibition without an age limit into the "conditions" check (`state: "warn"`, no `ban`). Proved: a file of wood charcoal `440290000001`, origin Somalia, opens; its only check on it is `conditions` / `warn`, `ban` falsy. There is no condition the goods could meet: charcoal (4402) of Somali origin is the ban's whole object. |
| **What it threatens** | The broker can approve and file; the goods may be seized at the port. The owner's rule that a full ban stops approval is not kept for this ban. |
| **How it should be** | Wood charcoal (4402) of Somali origin, or shipped from Somalia, is a full ban: refused at opening, and a `measures`-style check with `ban: true` on an open file whose lines or origin change to it. |
| **The fix** | As LW-02's mechanism: add `full: true` to `R("unsc-somali-charcoal", …)` at `requirements.ts:135`; in `engine.ts` `lawBars` (line 1497) a `full` prohibition met by the file's lines pushes `{ key: "measures", label: "No ban on these goods", state: "fail", ban: true, bars: "Only a document that states the origin or the place of loading wrongly, corrected by its sender, lifts it." }`; in `actions.ts:1114` (`createShipment`) refuse `prohibited` when a `full` prohibition meets the opening. `server/test/somali-charcoal.test.ts:33` (`expect(c.ban).toBeFalsy()`) changes with it. |
| **The test** | `server/test/zz-audit/LW/LW-05.test.ts`: Somali-origin charcoal is refused `prohibited` or carries a check with `ban: true`. |
| **Basis** | UN Security Council Res. 2036 (2012) para. 22 and its renewal as Sila cites it (`law.ts:434`, `:437`: Res. 2776 (2025) para. 14); the owner's decision OD-04/OD-05 (`docs/audit/OWNER-ANSWERS.md`, batch 3, Q1). |
| **How checked** | Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-05.test.ts` (fails). |
| **Confidence** | Checked for the code. The renewal's paragraph as Sila's registry gives it was not re-read at the UN (Sila's own citation). |
| **For the developer** | `web/src/lib/sila/regulation/requirements.ts:135-137`; `web/src/lib/sila/engine.ts:1488-1497`, `:1534`; `web/src/lib/sila/actions.ts:1114`; `server/test/somali-charcoal.test.ts:33` |
| **Screenshot** | None taken. On screen: file → Checks: "Conditions the law sets on these goods: Charcoal from Somalia may not be imported…" in amber, and the broker's Approve enabled. |

---

## LW-06 Nothing tells the supplier, before shipping, that food must carry its Arabic label

| Field | |
|---|---|
| **ID** | LW-06 |
| **Severity** | Medium |
| **Section** | Goods and permits |
| **Title** | The food label PAFN requires is only an inspection point at the border; the supplier is never asked for it before the goods ship |
| **Where** | Supplier → request link → what is asked; importer → file (food) → Documents and Conditions; server: `requirementsAt("pafn", …)` |
| **What it's about** | Food entering Kuwait must carry a label that meets the technical regulations and standards (GSO 9 sets Arabic), written by the maker abroad before the food enters; PAFN checks it before release. A label is fixed at the factory, so it is the supplier's to get right before shipping. |
| **What's wrong** | No requirement cites PAFN Resolution 6/2023 Art. 12 (searched: `pafn("12")` nowhere; the only label is `regulation/tests.ts:63` `LABEL`, an inspection item for PAFN's desk citing Arts. 17, 31). Proved: sweet biscuits `190531000000` (agency 2) bring in PAFN's requirements (release, registration, health certificate, packing list and the rest) and none on the label, due before shipment, from the exporter. |
| **What it threatens** | Food that arrives without a conforming Arabic label is held at the border; an unintended error may be corrected in the customs zone under PAFN's supervision (Art. 14), otherwise the food is re-exported or destroyed at the importer's cost (Arts. 41-42). |
| **How it should be** | A food file (agency 2) asks the supplier, before shipping, to label every pack as Kuwait's technical regulations require (Arabic, GSO 9; small packs carrying what the outer ones do, Art. 13), shown on the supplier's request and the importer's file, citing Art. 12. It is a statement, not a document Sila checks: no check reads the label. |
| **The fix** | `web/src/lib/sila/regulation/requirements.ts` after line 169: `R("pafn-label", "pafn", { kgac: [2] }, "document", b("Every pack labelled by its maker before shipping as Kuwait's technical regulations require: in Arabic (GSO 9), the same particulars on small packs as on the outer ones", "…"), "before-shipment", pafn("12", "13"), "text", { by: "exporter", unmet: { what: b("Held; re-exported or destroyed unless PAFN lets an unintended error be corrected", "…"), cite: pafn("14", "41", "42") } })`; register GSO 9 in `law.ts` by reference. |
| **The test** | `server/test/zz-audit/LW/LW-06.test.ts`: biscuits (1905) bring in a PAFN requirement citing Resolution 6/2023 Art. 12, due before shipment or import, by the exporter. |
| **Basis** | PAFN Resolution 6/2023 (Executive Regulation on imported food), Arts. 12, 13, 14, 17, 41, 42 (corpus `web/public/law/pafn-res-6-2023.json`, Arabic, from the Official Gazette via naserlawyer.com). GSO 9 (labelling of prepackaged food, Arabic): named as Sila names it in `tests.ts`; its clause not read (uncertain). |
| **How checked** | Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-06.test.ts` (fails: "no requirement cites PAFN Resolution 6/2023 Art. 12"). First audit: M1-agencies rows `M1A-pafn-res-6-2023-12`, `-13` "Works, unproven" (label at the border only). |
| **Confidence** | Checked for the code and Art. 12. |
| **For the developer** | `web/src/lib/sila/regulation/requirements.ts:158-192` (PAFN's requirements, none on the label); `web/src/lib/sila/regulation/tests.ts:63` |
| **Screenshot** | None taken. On screen: supplier request for a food file: invoice, packing list, health certificate, halal…, nothing on the label. |

---

## LW-07 Iraqi and Syrian antiquities: the UN's trade bans are not named

| Field | |
|---|---|
| **ID** | LW-07 |
| **Severity** | Low |
| **Section** | Countries |
| **Title** | A file of archaeological pieces or antiques of Iraqi or Syrian origin shows nothing of the UN's prohibition on trading in looted cultural property |
| **Where** | Importer → New shipment, origin Iraq or Syria, goods 97.05/97.06 → file → Checks |
| **What it's about** | The Security Council requires States to prohibit trade in Iraqi cultural property removed illegally since 6 August 1990 and Syrian cultural property removed illegally since 15 March 2011, including items reasonably suspected of it. Whether a piece was removed illegally turns on its provenance, which the file doesn't show: a condition for customs and the National Council for Culture, Arts and Letters, as Sila treats other bars that turn on what the file doesn't say. |
| **What's wrong** | No requirement reads 97.05/97.06 with origin IQ or SY. Proved: a collectors' piece of archaeological interest `970510000000` from Iraq and an antique over 250 years `970610000000` from Syria show no condition and no ban (`conditions` absent). |
| **What it threatens** | An importer may buy a piece whose provenance it cannot show; customs may seize it. Low: rare in trade files. |
| **How it should be** | For 9705 and 9706 lines of Iraqi or Syrian origin (or shipped from there), the conditions check names the prohibition with its resolution and asks nothing Sila checks. |
| **The fix** | `requirements.ts` near line 372: `R("unsc-iraq-heritage", "kgac", { all: [{ hs: ["9705", "9706"] }, { any: [{ country: ["IQ"] }, { shippedFrom: ["IQ"] }] }] }, "prohibition", b("Iraqi cultural property removed illegally since 6 August 1990 may not be traded; customs decides on its provenance", "…"), "before-import", cite("unsc-1483-2003", "7"), "text")` and the same for Syria with `unsc-2199-2015` para. 17; register both resolutions in `law.ts`. |
| **The test** | `server/test/zz-audit/LW/LW-07.test.ts`: the Iraqi piece's checks name 1483; the Syrian antique's name 2199. |
| **Basis** | UN Security Council Res. 1483 (22 May 2003) para. 7; Res. 2199 (12 February 2015) para. 17. Recalled from the resolutions' texts, not re-read at the UN in this audit (to verify). |
| **How checked** | Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-07.test.ts` (2 fail). |
| **Confidence** | Checked for the code; medium for the paragraph numbers (not re-read at source). |
| **For the developer** | `web/src/lib/sila/regulation/requirements.ts:135-139`, `:372` |
| **Screenshot** | None taken. |

---

## LW-08 Meat extracts and food made with animal fats are not asked a halal certificate

| Field | |
|---|---|
| **ID** | LW-08 |
| **Severity** | Low |
| **Section** | Goods and permits |
| **Title** | Meat extracts, hydrogenated animal fats and liquid margarine of animal origin bring in no halal certificate |
| **Where** | Supplier → request for a food file → documents asked; importer → file → Documents |
| **What it's about** | PAFN asks an original halal certificate from an Islamic body Kuwait accredits for food made with meat, fats or any ingredient of animal origin. Sila asks it by tariff code (`HALAL_HS`). |
| **What's wrong** | `regulation/lists.ts:14` `HALAL_HS` = meat, offal, 15.01-15.03, 15.06, gelatin, soups, stuffed pasta. Missing lines the rule plainly covers: meat extracts and meat juices `160300100000`, animal fats hydrogenated or re-esterified `151610100000` / `151610200000`, liquid margarine of animal origin `151790110000`. Proved: none brings in `pafn-halal`; gelatin `350300100000` does (control). |
| **What it threatens** | The supplier isn't asked; the consignment arrives without the certificate PAFN Art. 18 lists among the documents, and may be held until it comes. |
| **How it should be** | Those lines bring in PAFN's halal certificate like the other animal fats. |
| **The fix** | `web/src/lib/sila/regulation/lists.ts:14`: `HALAL_HS = [...MEAT_HS, "0504", "1501", "1502", "1503", "1506", "151610", "15179011", "160300100", "3503", "2104", "190220"]`. |
| **The test** | `server/test/zz-audit/LW/LW-08.test.ts`: the three lines bring in `pafn-halal`; gelatin still does. |
| **Basis** | PAFN Resolution 6/2023 Arts. 18, 26 (corpus `pafn-res-6-2023`, text). |
| **How checked** | Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-08.test.ts` (3 fail, control passes). |
| **Confidence** | Checked. |
| **For the developer** | `web/src/lib/sila/regulation/lists.ts:14`; `web/src/lib/sila/regulation/requirements.ts:167` |
| **Screenshot** | None taken. |

---

## Notes: what was re-checked and holds

1. **First audit's fixes in this area, confirmed on `7f1b7a95`** (their tests pass: `research-lifts`, `research-load`,
   `ban-regions`, `law-bars`, `somali-charcoal`, `full-bans`, `origin-per-line`, `first-entry`, `regulation`; 75
   tests): a lift ends only the codes and countries it names, the rest of the ban stays (CR9-001, W1-002); PAAF's
   live-bird bans cover every bird (W1-004); the Import Law's excluded goods (fresh vegetables and fruit, livestock)
   no longer bring in an import licence (LKW-007, goods half); LPG cylinders only through KOTC and KNPC (AGT-005);
   customs' bars by substance (methanol, MDA-19, ethanol, R22 air conditioners, cosmetics, magnetic beads) registered
   (LKW-016); origin rules per supplier (CR9-003); no KUCAS report shown missing for Group III goods (AGT-001).
2. **Full bans in the tariff block**: every line the tariff marks prohibited (123 lines, asbestos 2524/6811.40/6812/
   6813.20 among them) is refused at opening and on correction (`full-bans.test.ts`).
3. **Goods of Israeli origin** are refused at opening and held on every check when any document states that origin.
4. **GAFTA membership** in `catalog.ts:386` matches the 18 members (the six GCC states plus Egypt, Jordan, Lebanon,
   Morocco, Tunisia, Algeria, Iraq, Syria, Sudan, Libya, Yemen, Palestine); goods of Arab origin are asked the Arab
   certificate of origin and estimated duty-free with it; anti-dumping stays on Arab goods (EAA-07).
5. **GCC re-exports**: foreign goods trucked or shipped from another GCC state are asked the first point of entry's
   declaration and charged no duty it collected; at Abdali Kuwait is the first point of entry (`first-entry.test.ts`).
6. **Every tariff agency number** (35 in the tariff) maps to a body with at least its release requirement; the desks'
   numbers are PAFN 2, PAAF 1/24/26, PAI 5/51-53, MOH 4/29, EPA 30, CITRA 28.
7. **Halal slaughter** for meat (PAFN Arts. 23-24) and the halal certificate for gelatin, animal fats of 15.01-15.03,
   soups and stuffed pasta (Art. 26) are asked of the supplier before shipping.

## Notes: still open from the first audit, not reported again

LKW-018 (GCC-EFTA preferential origin) is on the roadmap's "later" list; the GCC-Singapore FTA (in force 2013) belongs
with it and is not carried either (`tariff.ts:1028` exempts only GCC and GAFTA origin). LKW-002, LKW-005, LKW-010,
LKW-012 stand as the roadmap places them.

## Notes: looked at, not reported (source not settled)

1. UN measures on Iran re-imposed in September 2025 (arms from Iran): their standing is disputed among Council members
   and Kuwait's position was not found; arms need MOI's licence in Sila anyway (`weapons-licence`).
2. The 51% GCC-citizen ownership condition in `requirements.ts:130` (`gcc-origin`) against `law.ts`'s note that
   practice follows only the 40% value-added rule: whether the ownership condition still applies was not found at a
   source in force.
3. A minimum remaining shelf life on arrival (GSO 150): not read at source; Sila checks only that food is in date on
   arrival (PAFN Art. 17).
4. England's 2021 poultry ban (T3-GB-ENG, whole England) beside MOCI 216/2026 (13 UK areas): whether the 2026 decision
   replaced the 2021 one is not settled by the texts held.
