// Stage 4, food from a GCC country by road: PAFN first puts a precautionary measure on processed cheese from the UAE
// (sample every consignment). Al-Sanabel's coordinator opens a file for UHT milk and processed cheese from Al Ain,
// paid in advance, trucked by an overland carrier through the Nuwaiseeb border, and corrects the goods' description.
// Sila checks the producer's registry and chamber, so the GCC certificate of origin makes the goods duty-free. The
// supplier sends its documents (the health certificate covering both batches), the carrier its CMR; the broker files
// the land pre-clearance; PAFN sees the measure on the file, checks and plans its samples; the border post's head sees
// the file; the broker declares it without duty; PAFN releases it from its lab; the truck is released and delivers.
// PAFN lifts the measure once the alert is closed.
const { stage } = require("./kit.cjs");
const { flows } = require("./flows.cjs");
const C = require("./cast.cjs");

stage("dairy", async (k) => {
  const { ok, ctx, day, until, signHere, main, go, shot, seen } = k;
  const F = flows(k);
  const f = { ...C.DAIRY };
  for (const l of f.lines) { l.produced = day(l.producedDays); l.expires = day(l.expiresDays); }
  f.invoiceNo = "RDI/EX/2026/1187"; f.marks = "AL-SANABEL KUWAIT";
  const D = { inv: day(-1), etd: day(0), eta: day(2) };

  const pafn = await k.as(C.AGENCIES.pafn.email, /\/agency\//);
  const col = await k.as(C.SANABEL.colleague.email, /\/trade\//);
  const imp = await k.as(C.SANABEL.personEmail, /\/trade\//);
  const brk = await k.as(C.BROKER.personEmail, /\/broker\//);
  const clerk = await k.as(C.BROKER.clerk.email, /\/broker\//);
  const border = await k.as(C.CUSTOMS.borderHead.email, /\/customs\//);
  const adm = k.admin;

  // ---------------------------------------------------------------- PAFN's precautionary measure, from a GCC rapid alert
  await go(pafn, "/agency/measures/", 1800);
  await pafn.getByRole("button", { name: "Add a measure" }).click(); await pafn.waitForTimeout(300);
  await pafn.fill("#m-product", "Processed cheese"); await pafn.fill("#m-hs", "0406"); await pafn.selectOption("#m-country", "AE").catch(() => {});
  await pafn.fill("#m-hazard", "Listeria monocytogenes: GCC rapid alert GCC-RASFF 2026/118 on processed cheese");
  await pafn.fill("#m-ref", "PAFN-PM-26-044");
  await pafn.locator("label").filter({ hasText: "Sample every consignment" }).click().catch(() => {});
  await pafn.getByRole("button", { name: "Add the measure" }).click(); await pafn.waitForTimeout(1500);
  const measured = await until(pafn, (st) => (st.measures ?? []).some((m) => m.ref === "PAFN-PM-26-044"));
  ok((measured.measures ?? []).some((m) => m.ref === "PAFN-PM-26-044" && !m.lifted), "PAFN puts a precautionary measure on processed cheese from the UAE: sample every consignment");
  await shot(pafn, "dairy-pafn-measure");

  // ---------------------------------------------------------------- the file, and a correction to its details
  // the order starts as the milk alone; the cheese is added once the supplier confirms it
  const o = await F.openFile(col, f, { codes: [f.lines[0].hs], payment: /Paid in advance/, mode: /^(Land|Road)/, etd: D.etd, eta: D.eta, incoterm: "DAP", tag: "dairy" });
  const id = o.id; ctx.dairy = { id, sup: o.sup?.id, fwd: o.fwd?.id, supTok: o.supTok, fwdTok: o.fwdTok };
  ok(o.s?.mode === "land" && o.s?.post === "nuwaiseeb" && o.s?.payment === "advance", `${C.SANABEL.colleague.name} opens ${id}: dairy from Al Ain by road through Nuwaiseeb, paid in advance`);
  await go(col, `/trade/shipment/?id=${id}`, 2000);
  await col.getByRole("button", { name: "Correct the details" }).click(); await col.waitForTimeout(400);
  await k.pickGoods(col, [f.lines[1].hs]);
  await col.getByRole("button", { name: "Save the corrections" }).click(); await col.waitForTimeout(1200);
  const corrected = await until(col, (st) => F.fileOf(st, id)?.lines?.length === 2);
  const cs = F.fileOf(corrected, id);
  ok(cs?.lines?.map((l) => l.hs).join() === f.lines.map((l) => l.hs).join() && /and processed cheese/i.test(cs?.goods?.en ?? "") && cs.events.some((e) => /^Details corrected: goods/.test(e.action.en)),
    `the coordinator adds the cheese to the goods from Kuwait's tariff (${cs?.goods?.en}); everyone on the file is told`);
  // the forwarder hasn't sent its CMR yet; the coordinator would remind it a day on (asked today, so not yet)
  await go(col, `/trade/shipment/?id=${id}#documents`, 2000);
  ok(/Asked today/.test(await main(col)) || !(await col.getByRole("button", { name: "Remind" }).count()), "a party asked today isn't reminded the same day");

  // ---------------------------------------------------------------- Sila checks the producer, for the GCC origin
  const kyb = async (check, note, activity) => {
    await go(adm, "/admin/monitoring/", 1500);
    await adm.getByRole("tab", { name: /Companies/ }).click().catch(() => {}); await adm.waitForTimeout(600);
    // the supplier's own card: the nearest block around its name that lists its checks
    const card = adm.getByText(f.supplier.name, { exact: true }).first().locator("xpath=ancestor::*[.//li][1]");
    const mark = card.locator("li").filter({ hasText: check }).getByRole("button", { name: "Mark checked" });
    if (!(await mark.count())) return ok(false, `Sila can't mark the producer's ${check.toLowerCase()} checked: ${await seen(adm, 40)}`);
    await mark.first().click(); await adm.waitForTimeout(400);
    await adm.getByLabel("Note").fill(note);
    if (activity && (await adm.locator("#kyb-activity").count())) await adm.selectOption("#kyb-activity", activity);
    await adm.getByRole("button", { name: "Continue to sign" }).click();
    await signHere(adm, k.PW);
    const key = check === "Company registry" ? "registry" : check === "Chamber of commerce" ? "chamber" : check === "Signatory" ? "signatory" : "bank";
    const made = await until(adm, (st) => Object.values(st.orgs).find((o) => o.name.en === f.supplier.name)?.kyb?.checks[key]?.state === "ok");
    return ok(Object.values(made.orgs).find((o) => o.name.en === f.supplier.name)?.kyb?.checks[key]?.state === "ok", `Sila checks the producer's ${check.toLowerCase()}, signed`);
  };
  await kyb("Company registry", `Abu Dhabi Department of Economic Development, licence ${f.supplier.reg}: dairy manufacturing, active`, "maker");
  await kyb("Chamber of commerce", "Abu Dhabi Chamber, member 77-104418, in good standing");
  const producer = await until(col, (st) => st.orgs[o.sup?.id]?.activity === "maker");
  ok(producer.orgs[o.sup?.id]?.activity === "maker", "the supplier is on record as the producer");

  // ---------------------------------------------------------------- the producer's documents and the carrier's CMR
  const sp = await k.page("rawdah"); sp.link = o.supTok;
  await F.onLink(sp, o.supTok, "Commercial invoice", await k.pdf("dairy-invoice.pdf", C.invoice(f, { number: f.invoiceNo, date: D.inv, payment: "Paid in advance by transfer, 3 October" })), F.invoiceFields(f, f.invoiceNo, D.inv, "AED"), f.supplier.contact);
  await F.onLink(sp, o.supTok, "Packing list", await k.pdf("dairy-packing.pdf", C.packing(f, { number: "RDI/PL/2026/1187", date: D.inv })), F.packingFields(f, "RDI/PL/2026/1187", D.inv), f.supplier.contact);
  await F.onLink(sp, o.supTok, "Certificate of origin", await k.pdf("dairy-origin.pdf", C.origin(f, { number: "ADCCI-GCC-26-118870", date: D.inv, chamber: "Abu Dhabi Chamber of Commerce and Industry", issuedIn: "United Arab Emirates", form: "gcc", chamberColor: "#20506b" })),
    async (p) => { await p.fill("#e-number", "ADCCI-GCC-26-118870"); if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", "Abu Dhabi Chamber of Commerce and Industry"); await p.selectOption("#e-form", "gcc"); await p.selectOption("#e-issuedIn", "AE"); await p.getByText("as the producer", { exact: false }).click(); if (await p.getByText("Stamped and legalised").count()) await p.getByText("Stamped and legalised").click(); }, f.supplier.contact);
  const hc = C.certificate(f, { title: "Health certificate for food exports", number: "ADAFSA-HC-26-55318", date: D.inv, issuer: "Abu Dhabi Agriculture and Food Safety Authority", issuerColor: "#2b5d34",
    lines: ["Food Safety Sector, Al Ain"], text: `The dairy products listed, batches ${f.lines.map((l) => l.batch).join(" and ")}, were produced in an approved establishment (ADAFSA-EST-0418), stored and transported under hygienic conditions, and are fit for human consumption. Verify with code ADAFSA-55318-QK.`, extra: [["Latest production", f.lines[0].produced]] });
  await F.onLink(sp, o.supTok, "Health certificate", await k.pdf("dairy-health.pdf", hc), async (p) => {
    await F.certFields("ADAFSA-HC-26-55318", "Abu Dhabi Agriculture and Food Safety Authority", day(90), D.inv)(p);
    if (await p.locator("#e-verifyRef").count()) await p.fill("#e-verifyRef", "ADAFSA-55318-QK");
    if (await p.locator("#e-produced").count()) await p.fill("#e-produced", f.lines[0].produced);
    if (await p.locator("#c-batches").count()) await p.fill("#c-batches", f.lines.map((l) => l.batch).join(", "));
    if (await p.locator("#c-packages").count()) await p.fill("#c-packages", "2200");
  }, f.supplier.contact);
  const fw = await k.page("overland"); fw.link = o.fwdTok;
  const cmr = C.certificate(null, { title: "CMR international consignment note", number: f.cmr, date: D.etd, issuer: f.forwarder.name, issuerColor: f.forwarder.color, lines: f.forwarder.addr,
    text: `Sender: ${f.supplier.name}, Al Ain. Consignee: ${C.SANABEL.name}, Kuwait. Place of taking over: Al Ain. Place of delivery: Nuwaiseeb border, Kuwait, in transit through Saudi Arabia (Batha, Al Khafji). Refrigerated truck ${f.truck}, 4 °C. 2,200 cases, 26,120 kg gross.` });
  await F.onLink(fw, o.fwdTok, "CMR", await k.pdf("dairy-cmr.pdf", cmr), async (p) => {
    await p.fill("#e-number", f.cmr); if (await p.locator("#e-plate").count()) await p.fill("#e-plate", f.truck);
    if (await p.locator("#e-date").count()) await p.fill("#e-date", D.etd);
    for (const [sel, v] of [["#e-packages", "2200"], ["#e-grossKg", "26120"], ["#e-pol", "Al Ain"], ["#e-pod", "Nuwaiseeb"]]) if (await p.locator(sel).count()) await p.fill(sel, v);
    if (await p.locator("#e-consignee").count()) await p.locator("#e-consignee").selectOption({ label: C.SANABEL.name }).catch(() => {});
  }, f.forwarder.contact);
  const sent = await until(col, (st) => ["INV", "PL", "COO", "HEALTH", "CMR"].every((t) => F.item(st, id, t)?.doc));
  ok(["INV", "PL", "COO", "HEALTH", "CMR"].every((t) => F.item(sent, id, t)?.state === "checked"), `the producer's documents and the CMR are in (${["INV", "PL", "COO", "HEALTH", "CMR"].map((t) => `${t} ${F.item(sent, id, t)?.state}`).join(", ")})`);
  const s1 = F.fileOf(sent, id);
  ok(s1.checks.some((c) => /origin/i.test(c.label?.en ?? c.key) && c.state === "pass"), `the GCC origin is backed: ${s1.checks.filter((c) => /origin/i.test(c.label?.en ?? c.key)).map((c) => `${c.key} ${c.state}`).join(", ")}`);
  await F.release(col, id, [/^Customs/, /^PAFN$/]);

  // ---------------------------------------------------------------- the broker's pre-clearance; PAFN with its measure
  const sig = F.item(await k.state(col), id, "SIG");
  ok(!sig || sig.state === "checked", `the importer's signature authentication comes from its company papers (${sig ? sig.state : "not asked per file"})`);
  await F.onFile(brk, "/broker/file/", id, "Land pre-clearance", await k.pdf("dairy-pre.pdf", C.kuwaitPaper(C.SANABEL, { title: "Land pre-clearance", titleAr: "تخليص مسبق بري", number: "PRE-NWS-26-31877", date: day(0), validUntil: day(15), issuer: "General Administration of Customs", issuerAr: "الإدارة العامة للجمارك", text: `Pre-clearance for truck ${f.truck}, CMR ${f.cmr}, at the Nuwaiseeb border.`, textAr: "تخليص مسبق للشاحنة في منفذ النويصيب." })),
    F.certFields("PRE-NWS-26-31877", "KGAC, MicroClear", day(15), day(0)), "the broker");
  await go(pafn, `/agency/file/?id=${id}`, 2200);
  await shot(pafn, "dairy-pafn-file");
  ok(/PAFN-PM-26-044|Sample every consignment|precautionary/i.test(await main(pafn)), "PAFN's file shows the measure that covers the cheese");
  const check = pafn.getByRole("button", { name: /Mark documents checked/ });
  if (await check.count() && await check.isEnabled()) { await check.click(); await pafn.waitForTimeout(400); await signHere(pafn, k.PW); }
  else ok(false, `PAFN can't mark the documents checked: ${(await main(pafn)).split("\n").slice(0, 40).join(" / ")}`);
  await go(pafn, `/agency/file/?id=${id}`, 1800);
  const sample = pafn.locator("label").filter({ hasText: /Samples for the lab/ }).first();
  if (await sample.count()) await sample.click();
  if (await pafn.locator("#ag-day").count()) await pafn.fill("#ag-day", day(3));
  await pafn.getByRole("button", { name: /Save the plan/ }).click().catch(() => {}); await pafn.waitForTimeout(1500);
  const planned = await until(col, (st) => !!F.fileOf(st, id)?.agencies?.pafn?.plan);
  ok(F.fileOf(planned, id)?.agencies?.pafn?.plan?.path === "sample", "PAFN checks the documents, signed, and plans samples at the border as its measure asks");

  // ---------------------------------------------------------------- the border post; the declaration before the truck arrives
  await go(border, "/customs/", 1800);
  await shot(border, "dairy-border-overview");
  await go(border, `/customs/pack/?id=${id}`, 2200);
  ok(/UHT milk/.test(await main(border)), "the head of the Nuwaiseeb border post sees the file before the truck arrives");
  await go(border, "/customs/arrivals/", 1800);
  const digest = border.getByRole("checkbox").first();
  if (await digest.count()) {
    if (!(await digest.isChecked())) await digest.check();
    const dg = await until(border, (st) => Object.values(st.people).some((p) => p.name.en === C.CUSTOMS.borderHead.name && p.digest));
    ok(Object.values(dg.people).some((p) => p.name.en === C.CUSTOMS.borderHead.name && p.digest), "the head turns on the shift-start e-mail of the post's arrivals");
  } else ok(false, `no shift-start e-mail switch on the arrivals: ${await seen(border, 20)}`);
  await shot(border, "dairy-border-arrivals");
  const ready = await until(brk, (st) => F.fileOf(st, id)?.checklist.filter((i) => i.type !== "FOOD").every((i) => i.state === "checked"), 20000);
  ok(F.fileOf(ready, id)?.checklist.filter((i) => i.type !== "FOOD").every((i) => i.state === "checked"), `every document but PAFN's release is in (${F.fileOf(ready, id)?.checklist.filter((i) => i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ")})`);
  // PAFN's release follows the declaration (core procedure.ts): the clerk prepares it without it, and it is filed before
  // the truck reaches the border, as the land pre-clearance asks (Customs Instructions No. 24 of 2026)
  const { est } = await F.declare(clerk, brk, id, { temp: "TD-26-1031877", duty: 0 });
  ok(/KWD.0\.000/.test(est ?? ""), `Sila's duty estimate: none, GCC origin backed by the producer's certificate (${est})`);
  ok(F.item(await k.state(col), id, "FOOD")?.state === "to_submit", "the declaration is filed before PAFN's release, which follows it");
  await F.result(brk, id, "KW-26-1031877");
  // before the truck arrives, PAFN's decision and customs' release are early: each screen says so, and leaves the step
  // to whoever owns it (PAFN may record its decision now; the broker's release asks first). Both wait for the truck
  await go(pafn, `/agency/file/?id=${id}`, 1800);
  ok(/The goods aren't here yet/.test(await main(pafn)) && await pafn.getByRole("button", { name: "Record it now" }).count() > 0 && !(await pafn.getByRole("button", { name: "Record the outcome" }).count()), "PAFN's screen says the goods aren't here yet, and leaves recording its decision to PAFN");
  await go(brk, `/broker/declaration/?id=${id}`, 1500);
  await brk.getByRole("button", { name: "Record the release" }).click(); await brk.waitForTimeout(300);
  { const ask = brk.getByRole("alertdialog");
    ok(/The goods aren't here yet/.test(await ask.innerText()), "recording the release before the truck arrives asks the broker first, and says why");
    await ask.getByRole("button", { name: "Not now" }).click(); }
  // the truck reaches Nuwaiseeb: the carrier updates the arrival from its link, and PAFN samples it there
  await go(fw, `/request/?t=${o.fwdTok}`);
  await fw.getByLabel("New arrival date").fill(day(0));
  await fw.getByRole("button", { name: /^Update$/ }).click(); await fw.waitForTimeout(1500);
  const arrived = await until(col, (st) => F.fileOf(st, id)?.eta?.slice(0, 10) <= new Date().toISOString().slice(0, 10));
  ok(!!F.fileOf(arrived, id) && new Date(F.fileOf(arrived, id).eta).getTime() <= Date.now(), `the truck reaches the Nuwaiseeb border: the carrier updates the arrival from its link (${F.fileOf(arrived, id)?.eta})`);
  // here, no duty: customs' release still waits for PAFN, and the broker's declaration page says so
  await go(brk, `/broker/declaration/?id=${id}`, 1500);
  await brk.getByRole("button", { name: "Record the release" }).click(); await brk.waitForTimeout(300);
  { const ask = brk.getByRole("alertdialog");
    ok(/PAFN hasn't released the goods yet/.test(await main(brk)) && /PAFN hasn't released the goods yet/.test(await ask.innerText()), "the release follows PAFN's: the broker's page says so, and recording it now asks first");
    await ask.getByRole("button", { name: "Not now" }).click(); }
  // PAFN samples at the border and records its lab result from its own system: that is the food release on the file
  await go(pafn, `/agency/file/?id=${id}`, 1800);
  const rel = pafn.locator("label").filter({ has: pafn.locator("input[name=outcome]") }).filter({ hasText: /^Released/ }).first();
  if (await rel.count()) { await rel.click(); await pafn.fill("#out-ref", "PAFN-LAB-26-71877"); await pafn.getByRole("button", { name: "Record the outcome" }).click(); await pafn.waitForTimeout(1500); }
  else ok(false, `PAFN can't record its outcome: ${await seen(pafn, 40)}`);
  const lab = await until(col, (st) => !!F.fileOf(st, id)?.agencies?.pafn?.outcome);
  ok(!!F.fileOf(lab, id)?.agencies?.pafn?.outcome, `PAFN records its lab result from its own system, with its reference: released (${JSON.stringify(F.fileOf(lab, id)?.agencies?.pafn?.outcome ?? null).slice(0, 80)})`);
  const food = F.item(await k.state(col), id, "FOOD");
  ok(food?.state === "checked", `PAFN's own record is the food release on the file, with its reference (${food?.state})`);
  await F.releaseGoods(brk, id);
  if (await F.press(brk, `/broker/file/?id=${id}`, /^Mark collected/)) {
    const fin = await until(col, (st) => !!F.fileOf(st, id)?.port?.collectedAt);
    ok(!!F.fileOf(fin, id)?.port?.collectedAt, `the truck leaves the border post and delivers to the cold store: ${id} is done`);
  } else ok(false, `the broker can't mark the goods collected: ${await seen(brk, 30)}`);
  await go(col, `/trade/shipment/?id=${id}`, 2000);
  await shot(col, "dairy-done");

  // ---------------------------------------------------------------- the alert closes: PAFN lifts its measure
  await go(pafn, "/agency/measures/", 1800);
  const lift = pafn.locator("li, tr, div").filter({ hasText: "PAFN-PM-26-044" }).getByRole("button", { name: "Lift" });
  if (await lift.count()) {
    await lift.first().click(); await pafn.waitForTimeout(400);
    const why = pafn.getByRole("dialog").locator("textarea, input").first();
    if (await why.count()) await why.fill("GCC rapid alert 2026/118 closed on 4 October: the producer's recall is complete.");
    const yes = pafn.getByRole("dialog").getByRole("button", { name: /Lift/ });
    if (await yes.count()) await yes.first().click();
    await pafn.waitForTimeout(1200);
    const lifted = await until(pafn, (st) => (st.measures ?? []).some((m) => m.ref === "PAFN-PM-26-044" && m.lifted));
    ok((lifted.measures ?? []).some((m) => m.ref === "PAFN-PM-26-044" && m.lifted), "PAFN lifts the measure once the alert is closed");
  } else ok(false, `PAFN has no way to lift the measure: ${await seen(pafn)}`);
  void imp;
});
