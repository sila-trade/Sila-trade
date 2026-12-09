# Audit 3: findings for the developers

Audited commit `fbaa3707` (`sila-redesign`, 9 December 2026). In the order to fix them. Each finding's proof test fails on the audited commit for the reason given, and is kept out of CI (it runs only with `SILA_AUDIT=1`) until its fix lands; then move it into the suite its card names.

## 1. RL-01 (Critical) A file opened at a Chinese port whose bill or sea waybill says the goods were loaded in Israel (or North Korea, or Somalia for charcoal) passes every check: the full ban never holds it

- **Verifier:** corrected: The penalty under Art. 6 restated as the second audit's verifier fixed it; the law's text marked uncertain
- **Reopens:** LW-01 (its fix holds at opening, not for the place of loading the transport document states)
- **Steps to reproduce:** Supplier → request link → Sea waybill (or bill of lading, air waybill, road consignment note) → place of loading "Haifa" → Send; then Importer and Broker → file → Checks → Origin; Broker → Declaration → Approve. Server: `submitDocument`, `runChecks`. Core test on the audited commit, no database: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-01.test.ts`: 2 fail (`expected [ 'pass', undefined ] to deeply equal [ 'fail', true ]` for Haifa; `[ 'pending', undefined ]` for Nampo), the Shanghai control passes. File opened in the seeded state (`SF-26-0417`).
- **What's wrong:** The ban reads only the country the importer typed at opening. `actions.ts:1455` (`loadedAt`) copies the transport document's place of loading onto the file only when the file has no place yet (`if (s.origin.place ...) return`), and `engine.ts:2647` (`banFacts`) and `engine.ts:2881-2883` (`originCheck`) read `s.origin.from` alone. Proved: a file opened with origin China, place `CNSGH` (Shanghai), cotton fabric `520821000000`; the supplier sends the sea waybill with place of loading `ILHFA` (Haifa) and the invoice: the waybill holds `polCode: "ILHFA"`, the file's origin stays `{ country: "CN", place: Shanghai, locode: "CNSGH" }` with no `from`, and the origin check reads `pass`, "China on the file and the invoice", no `ban`. The same with shrimps `030617000000` loaded at Nampo (`KPNAM`): no ban (the check waits on the health certificate). The second audit's card asked for exactly this ("the place of loading is an Israeli UN/LOCODE, by the wizard or from the transport document"). The same early return also leaves a re-export from Jebel Ali unseen when the importer named the supplier's own country's port.
- **Where in the code:** `web/src/lib/sila/actions.ts:1455` (early return), `:1542`, `:2513` (its callers); `web/src/lib/sila/engine.ts:118-120` (`factsOf`), `:2647` (`banFacts`), `:2881-2883` (`originCheck`)
- **The fix:** `web/src/lib/sila/engine.ts:2647` `banFacts`: return, beside the file's facts, every country a transport document on the file states as its place of loading: `const loaded = [...new Set(s.checklist.filter((i) => TRANSPORT_ITEMS.includes(i.type) && i.doc).map((i) => st.docs[i.doc!]?.polCode?.slice(0, 2)).filter(Boolean))]` (give `banFacts` the `docs` it needs). `engine.ts:2882`: run `fullBanAt(lines, facts)` once per shipped-from country (`[facts.from, ...loaded]`) and take the first ban found. `web/src/lib/sila/actions.ts:1455` `loadedAt`: when the file already has a place and the document's `polCode` is in another country, set `s.origin.from` to that country (keep the importer's place), so every other rule that reads `from` (the GCC first point of entry, the free zone) sees it too.
- **The test:** `server/test/zz-audit/RL/RL-01.test.ts`: the Haifa file's origin check is `["fail", true]` (state, ban); the Nampo shrimps' likewise; the same file loaded at Shanghai passes (control). Move it into `server/test/full-bans.test.ts` once fixed.
- **Proof test:** `server/test/zz-audit/RL/RL-01.test.ts`

## 2. RL-02 (High) A file of pistols or rifles made in Iran, or shipped from Iran, opens and asks only the Minister of Interior's licence; the UN's ban on procuring arms from Iran is not in Sila

- **Verifier:** corrected: Basis and confidence: the law is now read at the UN's own texts (official) and stands in force; date made exact; the fix's link to the resolution replaced; the CRS paper dropped
- **Reopens:** new
- **Steps to reproduce:** Importer → New shipment → origin Iran (or shipped from Iran) → goods of chapter 93 → Open; the file's checks. Server: `createShipment`, `runChecks`. Core test on the audited commit: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-02.test.ts`: 2 fail (`expected 'SF-26-0417' to be 'refused:prohibited'`), the controls pass.
- **What's wrong:** No requirement names `IR` (`regulation/requirements.ts`: the full bans name `IL`, `KP`, `SO`, and the antiquities `IQ`, `SY`); Iran appears only in the banks' country risk (`diligence.ts:94`, `:102`). Proved: `createShipment` with origin `IR` and pistols `930200000001` returns `SF-26-0417` (opened); sporting rifles `930330000000` of Turkish origin shipped from Iran (`from: "IR"`) open too. The only rule that fires is the Minister of Interior's weapons licence (`requirements.ts:397-398`).
- **Where in the code:** `web/src/lib/sila/regulation/requirements.ts:156-162` (the full bans, none on Iran); `web/src/lib/sila/regulation/lists.ts:12-22`; `web/src/lib/sila/law.ts:472-490` (the UN resolutions registered)
- **The fix:** `web/src/lib/sila/regulation/lists.ts`: `export const IRAN_ARMS = ["93", "8710"] as const` (commented with Res. 1747 para. 5). `web/src/lib/sila/regulation/requirements.ts` beside `unsc-dprk` (line 156): `R("unsc-iran-arms", "kgac", { all: [{ hs: IRAN_ARMS }, { any: [{ country: ["IR"] }, { shippedFrom: ["IR"] }, { party: ["IR"] }] }] }, "prohibition", b("Arms and related materiel from Iran: every UN Member State prohibits their procurement, whether or not they originate there", "الأسلحة والأعتدة ذات الصلة من إيران: تحظر جميع الدول الأعضاء في الأمم المتحدة شراءها، سواء كان منشؤها إيران أم لا"), "before-import", cite("unsc-1747-2007", "5"), "list", { full: true, unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("unsc-1747-2007", "5") } })`. `web/src/lib/sila/law.ts` beside `unsc-1718-2006` (line 472): register `unsc-1747-2007` (`text: "reference"`, `https://documents.un.org/doc/undoc/gen/n07/281/40/pdf/n0728140.pdf`, note: reapplied 27 September 2025 by the snapback under Res. 2231 para. 11-12). Add the code to the journeys' requirement coverage (`journeys.test.ts:3745`) as the DPRK's is.
- **The test:** `server/test/zz-audit/RL/RL-02.test.ts`: pistols of Iranian origin and rifles shipped from Iran are `refused:prohibited`; Iranian dates and Turkish rifles open (controls). Move into `server/test/full-bans.test.ts` once fixed.
- **Proof test:** `server/test/zz-audit/RL/RL-02.test.ts`

## 3. RL-03 (High) Tanks, armoured fighting vehicles and their parts (heading 8710) from North Korea open: Sila's list of the goods the UN bars takes the arms ban as chapter 93 only

- **Verifier:** corrected: Severity low to high; basis read at the UN's own text (official); Res. 1874 (2009) para. 9 added to the basis and to the fix's comment
- **Reopens:** new (LW-02's fix, incomplete on one heading)
- **Steps to reproduce:** Importer → New shipment → origin North Korea → heading 8710 → Open. Server: `createShipment`. Core test: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-03.test.ts`: `871000000001: expected false to be true`; the control passes.
- **What's wrong:** `lists.ts:13` gives the arms ban as `"93"` alone. Heading 8710 ("Tanks and other armoured fighting vehicles, motorised, ... and parts", tariff lines `871000000001` to `871000000003`) is in none of the list's entries, so `unsc-dprk` doesn't fire on it. Warships (89) and missiles (9306) are covered by other entries; combat aircraft and attack helicopters share civil headings (8802, 8806) and can't be told apart by code.
- **Where in the code:** `web/src/lib/sila/regulation/lists.ts:12-22`; `web/src/lib/sila/regulation/requirements.ts:156`
- **The fix:** `web/src/lib/sila/regulation/lists.ts:13`: `"93", "8710", // arms and related materiel, tanks and armoured combat vehicles and their parts (Res. 1718 (2006), para. 8(a)(i), (b); Res. 1874 (2009), para. 9)`.
- **The test:** `server/test/zz-audit/RL/RL-03.test.ts`: `DPRK_BANNED` covers `871000000001`, `-02`, `-03`; still covers `930190100000` (control).
- **Proof test:** `server/test/zz-audit/RL/RL-03.test.ts`

## 4. FD-01 (Medium) A seller's corrected export declaration is ignored: the file keeps failing on its first version, and customs reads the old figures

- **Verifier:** confirmed: none
- **Reopens:** new
- **Steps to reproduce:** Supplier → request link (or workspace) → file → Documents → Export declaration → "Send a new version"; then Importer/Broker → file → Checks ("Invoice matches the export declaration"); Customs → shared file → Goods and value (export card, value review). Core walk on the audited commit; proof test fails at `expect(c.detail.en).not.toContain("140 pcs")` ("LED panel lights: 140 pcs on the export declaration, 100 on the invoice"). Run: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/FD/FD-01.test.ts`.
- **What's wrong:** `exportDeclOf` (engine.ts:2937) returns `docOf(…, "EXPORTDECL")` (only a checklist row or a question's answer) or else the **first** EXPORTDECL in `s.docs`, never the version that supersedes it. Walk: SF opened by gulf (CFR, 100 pcs LED lights at USD 10); the seller adds export declaration EXP-26-1 stating 140 pcs: the check fails "LED panel lights: 140 pcs on the export declaration, 100 on the invoice". The seller adds version 2 (100 pcs, `supersedes` = v1, `version` 2): the check still fails with the same words; `exportDeclOf` returns version 1; `exportGaps(...).qty` still lists the line. The same stale document feeds customs' export card (customs-card.ts:102), the value review and the signals (signals.ts:92, 143) and the WCO data set (wco.ts:59).
- **Where in the code:** `web/src/lib/sila/engine.ts:2936-2938` (exportDeclOf); readers: `engine.ts:2954` (exportGaps), `engine.ts:2985` (exportCheck), `customs-card.ts:102`, `signals.ts:92`, `signals.ts:143`, `wco.ts:59`
- **The fix:** `web/src/lib/sila/engine.ts` `exportDeclOf`: `return docOf(st, s, "EXPORTDECL") ?? s.docs.map((id) => st.docs[id]).filter((d): d is Doc => d?.type === "EXPORTDECL" && !s.docs.some((o) => st.docs[o]?.supersedes === d.id)).sort((a, b) => b.at.localeCompare(a.at))[0];` (the same rule value.ts:57 and engine.ts:3276 already use).
- **The test:** `server/test/zz-audit/FD/FD-01.test.ts` (move to `server/test/checks.test.ts`): the seller adds v1 (140 pcs) then v2 (100 pcs) replacing it; asserts the export check's detail no longer says "140 pcs", its state is `pass`, `exportDeclOf(...).version` is 2 and `exportGaps(...).qty` is empty.
- **Proof test:** `server/test/zz-audit/FD/FD-01.test.ts`

## 5. PS-03 (Medium) A broker reads its client's declarations approved and not yet filed in the customs system as "declared" / "قُدّم البيان"

- **Verifier:** confirmed: none
- **Reopens:** SCR-005 (in part)
- **Steps to reproduce:** Licensed broker or clerk → Clients → a client (`/broker/clients/?id=gulf`) → the summary line under the client's name. Stand PS, `khalid@almirqab.com.kw`, `/broker/clients/?id=gulf` (en and ar); proof test (core).
- **What's wrong:** 205dbda7 renamed the count on the desk (`BROKER_DESK_UI.declared` "approved") and on the brief (`BRIEF_UI.declared` "Declaration approved"), not on the client page, which counts the same stage: `client-page.ts:37` `[count("declared"), b("declared", "قُدّم البيان")]`, `count` taking every open file whose `stage(s)` is `declared`, approved ones included (the badge itself, `catalog.ts:215`, says "Declared" only once filed). With SF-26-0361 approved and not filed, the summary reads "1 declared" / "1 قُدّم البيان". On the stand both of Gulf Horizon's files are filed, so the line reads "2 declared" correctly today; it reads the same for an approved file.
- **Where in the code:** `web/src/lib/sila/client-page.ts:25`, `:37`; `web/src/lib/sila/catalog.ts:214-215`; `web/src/lib/sila/broker-ui.ts:206`
- **The fix:** `web/src/lib/sila/client-page.ts:25-37`: count `stage(s) === "declared" && declStage(s) === "approved"` under `BROKER_DESK_UI.declared` ("approved"), and `stage(s) === "declared" && declStage(s) !== "approved"` under a "declared" label (move both labels into `broker-ui.ts`, `BROKER_CLIENTS_UI`).
- **The test:** `server/test/zz-audit/PS/PS-03.test.ts`: seeded SF-26-0361 set to approved (no `tempNo`); `clientPage(khalid, "gulf")`'s summary has no label "declared"/"قُدّم البيان" for it. Fails now: `expected 'declared' not to be 'declared'`.
- **Proof test:** `server/test/zz-audit/PS/PS-03.test.ts`

## 6. FD-02 (Medium) Sila's own pack credits (51, 52) are read without their expiry, latest day to ship and period for presentation; the amendment without its credit's number, its number and the new latest day to ship

- **Verifier:** corrected: Severity low to medium
- **Reopens:** new
- **Steps to reproduce:** Importer (or bank) → file → Documents → Letter of credit / Amendment → upload → the form Sila fills from its reading. `node scripts/packs/vas-48-52.cjs` then `READER_OCR=off npx tsx scripts/read-file.ts LC|LCA <file>` (and `--lines`); proof test fails on the audited commit at `expected '' to be '2026-12-15'`, `'2026-12-10'` and `'STB-ILC-26-1252'`. Run: `cd server && READER_OCR=off SILA_AUDIT=1 npx vitest run test/zz-audit/FD/FD-02.test.ts`.
- **What's wrong:** The reader knows these fields two ways, and this print fits neither: `swiftFields` (rules.ts:1097) needs the tag between colons (`SWIFT_TAG` = `:31D:`), and the label rows (rules.ts:159-161, 1831) need the whole name on one line. Generated pack 51's credit reads number, date, bank, amount, currency, available with and rules, but no `validUntil` (31D 2026-12-15), `latestShipment` (44C 2026-11-20), `presentationDays` (48: 21) nor `calls` (46A); pack 52's credit lacks the first three (15 days); its amendment (type LCA) reads only its date (0.7): no credit number, no amendment number, no new latest day to ship (44C 2026-11-20, was 2026-11-06).
- **Where in the code:** `server/src/reader/rules.ts:1085` (SWIFT_TAG), `:1097-1107` (swiftFields), `:1169-1208` (the credit block), `:1829-1849` (calls by label); `web/src/lib/sila/bank.ts:55` (default 21 days)
- **The fix:** `server/src/reader/rules.ts`: give `swiftFields` the rows (`rows`, with cells) for a credit, and accept a row whose first cell starts with a known MT700/MT707 tag (`/^(20|23|26E|27|30|31C|31D|31E|32B|33B|34B|39A|40A|40E|41A|41D|42C|42P|43P|43T|44A|44B|44C|44D|44E|44F|45A|46A|47A|48|49|50|59|71B|78|79Z)\b/`) without colons; its value is the cells at or right of that row's last cell's x, and a following row adds only its cells at or right of that x (the wrapped name's word sits left of it). In the credit block (l. 1173-1176) read each date with `swiftDate(x) ?? dateIn(x)?.slice(0,10)`, and 48's days with the existing regex (it reads "15 days after …").
- **The test:** `server/test/zz-audit/FD/FD-02.test.ts` (move to `server/test/reader-credit.test.ts` or beside `packs-43-52.test.ts`): generates pack 48-52 into a temporary folder, reads 51's and 52's credits and 52's amendment with `readWithRules`, and expects 51: `validUntil` 2026-12-15, `latestShipment` 2026-11-20, `presentationDays` 21, `calls` naming the packing list; 52: 2026-12-10, 2026-11-06, 15; the amendment: number STB-ILC-26-1252, amendment 1, latest shipment 2026-11-20.
- **Proof test:** `server/test/zz-audit/FD/FD-02.test.ts`

## 7. PS-01 (Medium) Customs is told a file's invoice, packing list or bill of lading is "still to come" when it is in and sent back for correction

- **Verifier:** confirmed: none
- **Reopens:** SCR-007 (in part)
- **Steps to reproduce:** Customs officer → Pre-arrival → file SF-26-0416 → Review → "Pre-arrival review" card. Stand PS, `n.almutairi@customs.gov.kw`, `/customs/pack/?id=SF-26-0416`; proof `server/test/zz-audit/PS/PS-01.test.ts` (`SILA_AUDIT=1 npx vitest run …`, core).
- **What's wrong:** The sentence lists every open checklist item, a document already sent and flagged for correction among them. On the stand, SF-26-0416 (invoice CL-2026-0871 and its packing list in, both "needs correction" by the duplicate check): "Al-Bahar Clearing prepares the declaration from the documents: the commercial invoice, packing list and delivery order are still to come." On the seeded file the bill of lading and the KUCAS report (both in, needs correction) are named the same way. Key facts on the same screen say "Documents in 4 of 7", the Documents tab counts 3. SCR-007's fix (205dbda7) changed only the Documents tab (`notYet`).
- **Where in the code:** `web/src/lib/sila/customs-card.ts:123-124`; `web/src/lib/sila/customs-words.ts:64`; `web/src/lib/sila/msg-catalogue.ts:274`
- **The fix:** `web/src/lib/sila/customs-card.ts` `standsCard`, line 123: `const open = s.checklist.filter((i) => isOpen(i) && !docIn(i) && gateOf(i) !== "release" && !fromFiling(i))` (`docIn` from `rows.ts`). If the documents back for correction are to be said, add a second list `back = s.checklist.filter((i) => docIn(i) && i.state === "needs_correction")` and a catalogue message beside `desk.preparing` (`msg-catalogue.ts:274`) for it.
- **The test:** `server/test/zz-audit/PS/PS-01.test.ts`: on the seeded SF-26-0416, `standsCard`'s sentence names no item that has a document and is `needs_correction` (bill of lading, KUCAS report); with the invoice and packing list set to `needs_correction`, it names neither. Fails now: `expected 'bill of lading, delivery order and te…' not to contain 'bill of lading'`. Move to `server/test/manual12-words.test.ts` once fixed.
- **Proof test:** `server/test/zz-audit/PS/PS-01.test.ts`

## 8. RL-04 (Low) A sea file opened at CNNGB or CNSHA (as carriers print Ningbo's and Shanghai's ports) says the goods leave from "Ningbo Lishe International Airport" or "Shanghai Hongqiao International Airport"

- **Verifier:** confirmed: none
- **Reopens:** new
- **Steps to reproduce:** Importer → New shipment → by sea → China → place of loading typed as the booking prints it ("CNNGB") → Open; the file's header and route. Server: `createShipment`. Core test: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/RL/RL-04.test.ts`: `expected 'Ningbo Lishe International Airport' to be 'Ningbo'`, and the same for Shanghai; the air control passes.
- **What's wrong:** `createShipment` (`actions.ts:1124`) resolves the opening's code with `placeOf`, not `placeOn`: a sea file opened at `CNNGB` gets `origin.place` "Ningbo Lishe International Airport", at `CNSHA` "Shanghai Hongqiao International Airport", while its sea waybill with the same code reads "Ningbo" and "Shanghai". The wrong name then stays: `loadedAt` (`actions.ts:1455`) never replaces a place the file has (see RL-01). Sila's own test helper opens China's sea files at `CNNGB` (`server/test/form.ts`, `LOADED_AT`).
- **Where in the code:** `web/src/lib/sila/actions.ts:1124`, `:3392`; `web/src/lib/sila/places.ts:153-160`
- **The fix:** `web/src/lib/sila/actions.ts:1124`: `const at = d.locode ? placeOn(d.locode, d.mode === "air") ?? undefined : undefined;` (the Incoterms named place, `actions.ts:3392`, resolves a code with `placeOf` too: the same change there, by the file's mode).
- **The test:** `server/test/zz-audit/RL/RL-04.test.ts`: a sea file at `CNNGB` and `CNSHA` has `origin.place.en` equal to `placeOn(code, false).name` ("Ningbo", "Shanghai"); an air file at `CNSHA` stays the airport (control).
- **Proof test:** `server/test/zz-audit/RL/RL-04.test.ts`

## 9. PS-05 (Low) An uploaded PDF whose open action, or a page's open action, is `/URI` to an outside address passes the upload screen

- **Verifier:** corrected: Basis: OWASP ASVS 5.0.0 is the version in force, not 4.0.3; the card rests on SEC-A022's own fix
- **Reopens:** SEC-A022 in part
- **Steps to reproduce:** Every upload (a party's document, a company paper, a request link's sender): `server/src/lib/scan.ts` `admissible()`. Proof test against `admissible()` on fbaa3707. No screen.
- **What's wrong:** SEC-A022 found a PDF whose open action is `/URI` to an outside address kept, and its fix asked to refuse "open actions of any kind". The fix (bba083d4) refuses polyglots, trailing data and the `ACTIVE` names (JavaScript, Launch, embedded files, RichMedia, XFA, SubmitForm, ImportData, GoToE), but not `/URI` reached from `/OpenAction` or from a page's additional actions (`/AA /O`). `scan.test.ts` has no `/URI` sample. A document built with pdf-lib with `OpenAction << /S /URI /URI (https://attacker.example.com/track?doc=1) >>` is `{ ok: true }`.
- **Where in the code:** `server/src/lib/scan.ts:13` (`ACTIVE`), `:195` (`admissible`); `server/test/scan.test.ts`
- **The fix:** `server/src/lib/scan.ts`: after loading with pdf-lib, read `catalog.get("OpenAction")` and every page's and the catalog's `/AA`; refuse when any action dictionary there (following `/Next`) has `/S` other than `/GoTo`. Add the two samples of `PS-05.test.ts` to `server/test/scan.test.ts`.
- **The test:** `server/test/zz-audit/PS/PS-05.test.ts` (core): a PDF with `/OpenAction /URI` and one with a page `/AA /O /URI` must be refused `active_content`; a plain PDF is kept. Fails now: `expected { ok: true, mime: 'application/pdf' } to match object { ok: false, code: 'active_content' }` (twice).
- **Proof test:** `server/test/zz-audit/PS/PS-05.test.ts`

## 10. PS-07 (Low) With `MAIL_TRANSPORT=log` (render.yaml's value until a transport is set up), every e-mail's address and subject goes to Render's log

- **Verifier:** corrected: Basis: OWASP ASVS 5.0.0 V16.2.5 replaces 4.0.3 V7.1.2
- **Reopens:** SEC-A008 in part
- **Steps to reproduce:** `server/src/mail/outbox.ts:283,314`; `render.yaml:49-50`. Source read; the stand's `server.log` (14 such lines). Hosted Test's setting not read (Render settings are not mine to read).
- **What's wrong:** SEC-A008's fix had two halves: say on the health page that mail isn't set up (done, bba083d4, `launch-settings.test.ts`), and "log the outbox id, never the address and subject", guarded by "a test that the log transport's line carries no @" (not done). Both lines still log `{ to: o.to, subject: o.mail.subject }`. On the stand: `{"to":"(a demo supplier's address)","subject":"Shipment SF-26-0416 to Sahara Building Materials · …","msg":"e-mail (log transport: not sent)"}`.
- **Where in the code:** `server/src/mail/outbox.ts:283,314`
- **The fix:** `server/src/mail/outbox.ts:283` and `:314`: `log.info({ outbox: r.id, kind: r.kind }, "e-mail (log transport: not sent)")` (`lead.id` at :314).
- **The test:** `server/test/zz-audit/PS/PS-07.test.ts` (static): no log-transport line logs `to: o.to` or `subject:`. Fails now: `['outbox.ts:283', 'outbox.ts:314']`.
- **Proof test:** `server/test/zz-audit/PS/PS-07.test.ts`

## 11. PS-06 (Low) "Set it up", "Add a passkey" and "Create a key" are all filled buttons on /account/; two stay filled once two-step sign-in is on

- **Verifier:** confirmed: none
- **Reopens:** new (SCR-009's rule, on a screen it did not name)
- **Steps to reproduce:** Every party → `/account/` (Account and security), en and ar. Stand PS, fatima@gulfhorizon.com.kw, `/account/` en and ar: three acts with a filled background (computed style).
- **What's wrong:** `app/account/page.tsx:106` makes two-step sign-in's act primary while it's off (right), but `:129` makes "Add a passkey" `btn.primary` always and `:282` (ApiKeysCard) "Create a key" `btn.primary` always. A person with nothing set up sees three dark buttons in a row (screenshot), an importer's clerk who never uses API keys sees "Create a key" weighted like the security step.
- **Where in the code:** `web/src/app/account/page.tsx:106,129,282`
- **The fix:** `web/src/app/account/page.tsx:129`: `className={cx(page.twoStep.status && !page.passkeys.count ? btn.primary : btn.secondary, "mt-4")}`; `:282`: `btn.secondary`.
- **The test:** `server/test/zz-audit/PS/PS-06.test.ts` (static): the passkey and key acts aren't unconditionally `btn.primary`. Fails now with both lines. Belongs in a live step (the account page: at most one filled act in main).
- **Proof test:** `server/test/zz-audit/PS/PS-06.test.ts`
