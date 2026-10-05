// Stage 5, regulated goods by air, opened by the broker for its client: Ras Salmiya opens a file for Al-Fanar
// (circuit breakers and LED floodlights from Cologne), cash against documents through Sharq Commercial Bank, the
// forwarder's house air waybill. The supplier signs up from its link and Sila verifies it; it changes the bank account
// on its invoices, which holds that check until Sila clears the alert. The airport's officer asks the exporter for its
// export declaration, which Sila compares with the invoice. PAI checks the conformity documents and plans clearance on
// the inspection report; the bank presents the documents and releases them once paid; the broker collects the
// delivery order at the cargo terminal, declares, the client pays the duty; PAI gives its certificate on the
// declaration, customs releases the goods after it, and they are collected.
const { stage } = require("./kit.cjs");
const { flows } = require("./flows.cjs");
const C = require("./cast.cjs");

stage("breakers", async (k) => {
  const { ok, ctx, day, until, signHere, main, go, shot, seen, mail } = k;
  const F = flows(k);
  const f = { ...C.BREAKERS };
  f.invoiceNo = "RW-2026-EX-04417"; f.marks = "AL-FANAR KWI 1-70";
  const D = { inv: day(-1), etd: day(1), eta: day(2) };

  const brk = await k.as(C.BROKER.personEmail, /\/broker\//);
  const clerk = await k.as(C.BROKER.clerk.email, /\/broker\//);
  const fan = await k.as(C.FANAR.personEmail, /\/trade\//);
  const pai = await k.as(C.AGENCIES.pai.email, /\/agency\//);
  const air = await k.as(C.CUSTOMS.airportOfficer.email, /\/customs\//);
  const adm = k.admin;
  const fanarId = ctx.orgs?.fanar;
  ok(!!fanarId, "Al-Fanar is a client of the brokerage, from stage 1");

  // ---------------------------------------------------------------- the broker opens the file for its client
  const o = await F.openFile(brk, f, { forClient: fanarId, payment: /Cash against documents/, bank: "Sharq Commercial Bank", category: /Electrical goods/, mode: /^Air$/, etd: D.etd, eta: D.eta, incoterm: "FCA", tag: "breakers" });
  const id = o.id; ctx.breakers = { id, sup: o.sup?.id, fwd: o.fwd?.id, supTok: o.supTok, fwdTok: o.fwdTok };
  ok(o.s?.importer === fanarId && o.s?.mode === "air" && o.s?.post === "airport" && o.s?.payment === "cad", `the broker opens ${id} for Al-Fanar: by air to the airport, a collection through Sharq Commercial Bank`);
  const s0 = F.fileOf(await k.state(fan), id);
  ok(!!s0, "the client sees the file its broker opened");
  ok(!!s0?.checklist.some((i) => i.type === "COC"), `the codes bring in PAI's certificate of conformity: ${s0?.checklist.map((i) => i.type).join(", ")}`);

  // ---------------------------------------------------------------- the supplier signs up, is verified, and changes its bank account
  const sp = await F.claim(o.supTok, f.supplier, { title: "Handelsregisterauszug (commercial register extract)", number: f.supplier.reg, date: day(-30), issuer: "Amtsgericht Köln, Handelsregister B", place: "Cologne, Germany", activity: "manufacture of electrical installation equipment" });
  await go(adm, "/admin/verifications/", 1500);
  const row = adm.locator("div").filter({ has: adm.getByText(f.supplier.name, { exact: true }) }).filter({ has: adm.getByRole("button", { name: "Verify" }) }).last();
  if (await row.count()) { await row.getByRole("button", { name: "Verify" }).click(); await adm.waitForTimeout(300); await adm.getByRole("button", { name: "Continue to sign" }).click(); await signHere(adm, k.PW); }
  else ok(false, `Sila has no ${f.supplier.name} to verify: ${await seen(adm)}`);
  await until(fan, (st) => st.orgs[o.sup?.id]?.verified === "verified");
  for (const [check, note] of [["Company registry", `Handelsregister Köln ${f.supplier.reg}: GmbH, active, electrical installation equipment`], ["Signatory", "Katrin Vogel, Prokuristin, entered in the register 2021"], ["Bank account", "Sparkasse KölnBonn confirms DE44 3705 0198 0012 8841 77 is held by Rheinwerk Elektrotechnik GmbH"], ["Chamber of commerce", "IHK Köln member 4471882"]]) {
    await go(adm, "/admin/monitoring/", 1500);
    await adm.getByRole("tab", { name: /Companies/ }).click().catch(() => {}); await adm.waitForTimeout(600);
    // the supplier's own card: the nearest block around its name that lists its checks
    const card = adm.getByText(f.supplier.name, { exact: true }).first().locator("xpath=ancestor::*[.//li][1]");
    const mark = card.locator("li").filter({ hasText: check }).getByRole("button", { name: "Mark checked" });
    if (!(await mark.count())) { ok(false, `Sila can't mark the supplier's ${check.toLowerCase()} checked: ${await seen(adm, 30)}`); continue; }
    await mark.first().click(); await adm.waitForTimeout(400);
    await adm.getByLabel("Note").fill(note);
    if (check === "Company registry" && (await adm.locator("#kyb-activity").count())) await adm.selectOption("#kyb-activity", "maker");
    await adm.getByRole("button", { name: "Continue to sign" }).click();
    await signHere(adm, k.PW);
  }
  const checked = await until(fan, (st) => ["registry", "signatory", "bank", "chamber"].every((x) => st.orgs[o.sup?.id]?.kyb?.checks?.[x]?.state === "ok"));
  ok(["registry", "signatory", "bank", "chamber"].every((x) => checked.orgs[o.sup?.id]?.kyb?.checks?.[x]?.state === "ok"), "Sila checks the supplier's registry, signatory, bank account and chamber, each signed with where it was checked");
  // the supplier changes the bank account on its invoices, signed in to its workspace (a request link can't): the check
  // holds until Sila confirms the new account
  await go(sp, `/request/?t=${o.supTok}`);
  ok(/To change the bank account on your invoices, sign in to your workspace/.test(await main(sp)), "the supplier's link shows Sila's checks on it; changing the bank account takes signing in");
  await go(sp, "/trade/settings/", 1800);
  const changeAcct = sp.getByRole("button", { name: /Change the bank account on your invoices/ });
  if (await changeAcct.count()) {
    await changeAcct.first().click(); await sp.waitForTimeout(300);
    await sp.getByLabel("Bank").fill("Commerzbank AG, Cologne"); await sp.getByLabel("Account number (IBAN)").fill("DE91 3704 0044 0532 0130 00");
    await sp.getByRole("button", { name: "Change the account" }).last().click(); await sp.waitForTimeout(1200);
    const held = await until(fan, (st) => st.orgs[o.sup?.id]?.kyb?.checks?.bank?.state === "suspended");
    ok(held.orgs[o.sup?.id]?.kyb?.checks?.bank?.state === "suspended" && (held.orgs[o.sup?.id]?.kyb?.alerts ?? []).some((a) => a.state === "open"), `the supplier changes its bank account: the check is held, Sila has an alert, and the buyer sees it changed (${held.orgs[o.sup?.id]?.kyb?.checks?.bank?.state})`);
    await go(fan, "/trade/partners/", 2000);
    ok(/Changed the bank account on its invoices/.test(await main(fan)), "Al-Fanar sees the warning by its supplier: don't pay the new account until Sila confirms it");
    await shot(fan, "breakers-buyer-sees-bank-change");
    await go(adm, "/admin/monitoring/", 1500);
    await adm.getByRole("tab", { name: /^Alerts/ }).click().catch(() => {}); await adm.waitForTimeout(600);
    await shot(adm, "breakers-sila-alert");
    const alert = adm.getByText(f.supplier.name, { exact: true }).first().locator("xpath=ancestor::*[.//button[starts-with(normalize-space(.),'Clear')]][1]").getByRole("button", { name: /^Clear/ });
    if (await alert.count()) {
      await alert.first().click(); await adm.waitForTimeout(400);
      const note = adm.getByLabel("Note"); if (await note.count()) await note.fill("Called Rheinwerk's finance desk (number from the register, not the e-mail): the move to Commerzbank is genuine; Commerzbank confirms the holder.");
      await adm.getByRole("button", { name: "Continue to sign" }).click(); await signHere(adm, k.PW);
      const cleared = await until(fan, (st) => (st.orgs[o.sup?.id]?.kyb?.alerts ?? []).every((a) => a.state !== "open"));
      ok((cleared.orgs[o.sup?.id]?.kyb?.alerts ?? []).every((a) => a.state !== "open"), "Sila confirms the new account with the supplier and clears the alert, signed");
    } else ok(false, `Sila has no alert to clear: ${await seen(adm, 40)}`);
  } else ok(false, `the supplier can't change its bank account: ${await seen(sp, 40)}`);

  // ---------------------------------------------------------------- the supplier's documents and the forwarder's air waybill
  await F.onLink(sp, o.supTok, "Commercial invoice", await k.pdf("breakers-invoice.pdf", C.invoice(f, { number: f.invoiceNo, date: D.inv, payment: "Documents against payment through Sharq Commercial Bank" })), F.invoiceFields(f, f.invoiceNo, D.inv, "EUR"), f.supplier.contact);
  await F.onLink(sp, o.supTok, "Packing list", await k.pdf("breakers-packing.pdf", C.packing(f, { number: "RW-PL-04417", date: D.inv })), F.packingFields(f, "RW-PL-04417", D.inv), f.supplier.contact);
  await F.onLink(sp, o.supTok, "Certificate of origin", await k.pdf("breakers-origin.pdf", C.origin(f, { number: "IHK-K-26-0418821", date: D.inv, chamber: "IHK Köln (Cologne Chamber of Commerce and Industry)", issuedIn: "Germany", chamberColor: "#1f3b70" })),
    async (p) => { await p.fill("#e-number", "IHK-K-26-0418821"); if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", "IHK Köln"); if (await p.locator("#e-issuedIn").count()) await p.selectOption("#e-issuedIn", "DE"); }, f.supplier.contact);
  const ktir = C.certificate(f, { title: "Technical inspection report (KUCAS)", number: "TUVR-KUCAS-26-55180", date: day(-2), issuer: "TÜV Rheinland LGA Products GmbH", issuerColor: "#1d4f91",
    lines: ["Am Grauen Stein, 51105 Cologne", "Approved by PAI for the Kuwait conformity scheme"], text: "Pre-shipment inspection on 3 October: models RW-MCB-2P32C (IEC 60898-1) and RW-FL150 (IEC 60598-1, IP66) found in conformity with the Kuwaiti standards; quantities and markings verified against the invoice.",
    table: { cols: [["Model", "l"], ["Standard", "l"], ["Quantity", "r"], ["Result", "l"]], rows: [["RW-MCB-2P32C", "IEC 60898-1", "3,000", "Conforms"], ["RW-FL150", "IEC 60598-1", "400", "Conforms"]] } });
  await F.onLink(sp, o.supTok, "Technical inspection report", await k.pdf("breakers-ktir.pdf", ktir), async (p) => {
    await p.fill("#e-number", "TUVR-KUCAS-26-55180"); await p.fill("#e-body", "TÜV Rheinland LGA Products GmbH"); await p.fill("#e-date", day(-2)); await p.fill("#e-validUntil", day(363));
    if (await p.locator("#e-inspectedAt").count()) await p.fill("#e-inspectedAt", day(-2));
    await p.fill("#e-ter", "TER-TUVR-26-30981"); await p.fill("#e-ter-tested", day(-140));
    if (await p.locator("#c-models").count()) await p.fill("#c-models", "RW-MCB-2P32C, RW-FL150");
  }, f.supplier.contact);
  const fw = await k.page("hanseatic"); fw.link = o.fwdTok;
  const awb = C.certificate(null, { title: "House air waybill", number: "HAF-FRA-26-118204", date: D.etd, issuer: f.forwarder.name, issuerColor: f.forwarder.color, lines: f.forwarder.addr,
    text: `Master AWB ${f.awb}, flight ${f.flight} Frankfurt to Kuwait. Shipper ${f.supplier.name}; consignee ${C.FANAR.name}, Kuwait. 70 pieces, 2,070 kg gross, chargeable 2,240 kg.` });
  await F.onLink(fw, o.fwdTok, "Air waybill", await k.pdf("breakers-awb.pdf", awb), async (p) => {
    await p.fill("#e-number", "HAF-FRA-26-118204"); if (await p.locator("#e-flight").count()) await p.fill("#e-flight", f.flight);
    if (await p.locator("#e-date").count()) await p.fill("#e-date", D.etd);
    for (const [sel, v] of [["#e-packages", "70"], ["#e-grossKg", "2070"], ["#e-pol", "Frankfurt"], ["#e-pod", "Kuwait"]]) if (await p.locator(sel).count()) await p.fill(sel, v);
    if (await p.locator("#e-consignee").count()) await p.locator("#e-consignee").selectOption({ label: C.FANAR.name }).catch(() => {});
  }, f.forwarder.contact);
  const sent = await until(fan, (st) => ["INV", "PL", "COO", "KTIR", "AWB"].every((t) => F.item(st, id, t)?.doc));
  ok(["INV", "PL", "COO", "KTIR", "AWB"].every((t) => F.item(sent, id, t)?.doc), `the supplier's documents and the air waybill are in (${["INV", "PL", "COO", "KTIR", "AWB"].map((t) => `${t} ${F.item(sent, id, t)?.state}`).join(", ")})`);
  await F.release(fan, id, [/^Customs/, /^PAI$/]);

  // ---------------------------------------------------------------- customs at the airport asks the exporter for its export declaration
  await go(air, `/customs/pack/?id=${id}#questions`, 2200);
  await shot(air, "breakers-customs-pack");
  const q = air.locator("main textarea").first();
  if (await q.count()) {
    await q.fill("Please provide the German export declaration (ABD) for this consignment.");
    const about = air.getByLabel("About");
    if (await about.count()) await about.selectOption({ label: "Export declaration" }).catch(() => {});
    await air.getByRole("button", { name: "Send question" }).click(); await air.waitForTimeout(1200);
  } else ok(false, `the airport officer can't ask: ${await seen(air)}`);
  const exItem = await until(fan, (st) => !!F.item(st, id, "EXPORTDECL"));
  ok(F.item(exItem, id, "EXPORTDECL")?.owner === o.sup?.id, "the question becomes an item for the exporter: its export declaration");
  const abd = { ...f, supplier: f.supplier };
  await F.onLink(sp, o.supTok, "Export declaration", await k.pdf("breakers-abd.pdf", { ...C.invoice(abd, { number: "26DE355004417A1B2", date: D.inv, payment: "—" }), title: "Export accompanying document (Ausfuhrbegleitdokument)", issuer: { name: "Zollamt Köln-Niehl, German customs", lines: ["ATLAS export, MRN 26DE355004417A1B2"], color: "#3a3a3a", mark: "DE" } }),
    F.invoiceFields(f, "26DE355004417A1B2", D.inv, "EUR"), f.supplier.contact);
  await F.release(fan, id, [/^Customs/]);
  const answered = await until(air, (st) => !!F.item(st, id, "EXPORTDECL")?.doc);
  const s2 = F.fileOf(answered, id);
  ok(!!F.item(answered, id, "EXPORTDECL")?.doc, "the export declaration comes in; released to customs, the question is answered");
  ok(s2?.checks?.some((c) => /export/i.test(c.label?.en ?? c.key)), `Sila compares the invoice with the export declaration (${s2?.checks?.filter((c) => /export/i.test(c.label?.en ?? c.key)).map((c) => `${c.state}: ${c.detail?.en}`).join("; ")})`);

  // ---------------------------------------------------------------- PAI, the bank, the approvals, the declaration
  await go(pai, `/agency/file/?id=${id}`, 2200);
  await shot(pai, "breakers-pai-file");
  const check = pai.getByRole("button", { name: /Mark documents checked/ });
  if (await check.count() && await check.isEnabled()) { await check.click(); await pai.waitForTimeout(400); await signHere(pai, k.PW); }
  else ok(false, `PAI can't mark the documents checked: ${(await main(pai)).split("\n").slice(0, 40).join(" / ")}`);
  await go(pai, `/agency/file/?id=${id}`, 1800);
  const docsOnly = pai.locator("label").filter({ hasText: /Clearance on the inspection report/ }).first();
  if (await docsOnly.count()) await docsOnly.click();
  await pai.getByRole("button", { name: /Save the plan/ }).click().catch(() => {}); await pai.waitForTimeout(1500);
  const planned = await until(fan, (st) => !!F.fileOf(st, id)?.agencies?.pai?.plan);
  ok(!!F.fileOf(planned, id)?.agencies?.pai?.checked && F.fileOf(planned, id)?.agencies?.pai?.plan?.path === "documents", "PAI checks the documents, signed, and plans clearance on the inspection report");
  const bm = await mail("collections@sharqbank.example");
  ok(!!bm?.link, `every document the collection lists is in: Sila e-mails Sharq Commercial Bank its link (${bm?.subject ?? "none"})`);
  if (bm?.link) {
    const bk = await k.page("sharq"); bk.link = new URL(bm.link).searchParams.get("t");
    await go(bk, bm.link, 2000);
    await shot(bk, "breakers-bank-collection");
    const terms = await main(bk);
    ok(/Presented for payment/.test(terms) && /once EUR 35,800 is paid/.test(terms) && /Invoice EUR 35,800; collection EUR 35,800/.test(terms),
      `the bank's link: the collection is for the invoice's amount in its currency, presented for payment (${(terms.match(/once [A-Z]{3} [\d,.]+ is paid/) ?? ["no amount"])[0]})`);
    const relB = bk.getByRole("button", { name: /Paid: release the documents/ });
    if (await relB.count()) { await relB.click(); await bk.waitForTimeout(400); await signHere(bk, "Yousef Al-Mutawa"); }
    const r = await until(fan, (st) => F.fileOf(st, id)?.bank?.state === "released");
    ok(F.fileOf(r, id)?.bank?.state === "released", "Al-Fanar pays against the documents; the bank releases them, signed");
  }
  const sig = F.item(await k.state(fan), id, "SIG");
  ok(!sig || sig.state === "checked", `Al-Fanar's signature authentication comes from its company papers (${sig ? sig.state : "not asked per file"})`);
  // the certificate of conformity is PAI's decision on the declaration (core procedure.ts): Al-Fanar applies to PAI with
  // TÜV Rheinland's report and notes it; its row says the certificate follows the declaration
  await go(fan, `/trade/shipment/?id=${id}#documents`, 1800);
  { const row = fan.locator("main li").filter({ hasText: "Certificate of conformity" }).first();
    ok(/after the declaration|once the declaration is filed|declaration/i.test(await row.innerText()), `the certificate says it follows the declaration: ${(await row.innerText()).replace(/\n+/g, " | ")}`); }
  await fan.locator("main button", { hasText: "Certificate of conformity" }).first().click(); await fan.waitForTimeout(500);
  const applyRef = fan.getByRole("dialog").getByLabel("Application reference");
  if (await applyRef.count()) { await applyRef.fill("KUCAS-APP-26-0417"); await fan.getByRole("dialog").getByRole("button", { name: "Mark applied" }).click(); await fan.waitForTimeout(1200); }
  else ok(false, `Al-Fanar can't note its application to PAI: ${(await fan.getByRole("dialog").innerText().catch(() => "no sheet")).split("\n").slice(0, 12).join(" / ")}`);
  await fan.keyboard.press("Escape").catch(() => {});
  const applied = await until(fan, (st) => !!F.item(st, id, "COC")?.progress);
  ok(F.item(applied, id, "COC")?.progress?.ref === "KUCAS-APP-26-0417", "Al-Fanar applies to PAI with the inspection report and notes the reference");
  await F.onFile(brk, "/broker/file/", id, "Delivery order", await k.pdf("breakers-do.pdf", C.kuwaitPaper(C.FANAR, { title: "Delivery order", titleAr: "إذن تسليم", number: "KAC-DO-26-88214", date: day(0), validUntil: day(5), issuer: "Kuwait International Airport, cargo terminal", issuerAr: "مطار الكويت الدولي، مبنى الشحن", text: `Release 70 pieces under HAWB HAF-FRA-26-118204 / MAWB ${f.awb} to ${C.BROKER.name}.`, textAr: "يسلم إلى المخلّص." })),
    F.certFields("KAC-DO-26-88214", "Kuwait airport cargo terminal", day(5), day(0)), "the broker");
  await F.release(fan, id, [/^Customs/]);
  const ready = await until(brk, (st) => F.fileOf(st, id)?.checklist.filter((i) => i.type !== "COC").every((i) => i.state === "checked"), 20000);
  ok(F.fileOf(ready, id)?.checklist.filter((i) => i.type !== "COC").every((i) => i.state === "checked"), `every document but PAI's certificate is in and checked (${F.fileOf(ready, id)?.checklist.filter((i) => i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ") || "all"})`);
  const { est } = await F.declare(clerk, brk, id, { temp: "TD-26-1044417", duty: "174.180" });
  ok(!!est, `Sila estimates the duty from the tariff and the Central Bank's euro rate (${est})`);
  await go(fan, `/trade/shipment/?id=${id}`, 2000);
  const payDuty = fan.getByRole("button", { name: /^Mark as paid/ });
  if (await payDuty.count()) { await payDuty.first().click(); await fan.waitForTimeout(1500); }
  else ok(false, `Al-Fanar has no way to mark the duty paid: ${await seen(fan, 30)}`);
  const dutyPaid = await until(fan, (st) => !!F.fileOf(st, id)?.declaration.duty?.paidAt);
  ok(!!F.fileOf(dutyPaid, id)?.declaration.duty?.paidAt, "Al-Fanar pays the duty on KGAC's eServices and marks it");
  await F.result(brk, id, "KW-26-1044417");
  // customs' release waits for PAI's, and the broker's page says so
  await go(brk, `/broker/declaration/?id=${id}`, 1500);
  await brk.getByRole("button", { name: "Record the release" }).click(); await brk.waitForTimeout(300);
  { const ask = brk.getByRole("alertdialog");
    ok(/PAI hasn't released the goods yet/.test(await main(brk)) && /PAI hasn't released the goods yet/.test(await ask.innerText()), "the release follows PAI's: the broker's page says so, and recording it now asks first");
    await ask.getByRole("button", { name: "Not now" }).click(); }
  await go(pai, `/agency/file/?id=${id}`, 1800);
  const conform = pai.locator("label").filter({ has: pai.locator("input[name=outcome]") }).filter({ hasText: /^Released/ }).first();
  if (await conform.count()) { await conform.click(); await pai.fill("#out-ref", "KUCAS-REL-26-0417"); await pai.getByRole("button", { name: "Record the outcome" }).click(); await pai.waitForTimeout(1500); }
  else ok(false, `PAI can't record its outcome: ${await seen(pai, 40)}`);
  const paiOut = await until(fan, (st) => !!F.fileOf(st, id)?.agencies?.pai?.outcome);
  ok(F.fileOf(paiOut, id)?.agencies?.pai?.outcome?.kind === "released", `PAI records its decision from its own system, with its reference (${F.fileOf(paiOut, id)?.agencies?.pai?.outcome?.kind ?? "none"})`);
  { const st = await k.state(brk), coc = F.item(st, id, "COC");
    ok(coc?.state === "checked" && st.docs?.[coc.doc]?.number === "KUCAS-REL-26-0417", `PAI's decision is the certificate on the file, seen by the broker (${coc?.state}, ${st.docs?.[coc?.doc]?.number})`); }
  await F.releaseGoods(brk, id);
  if (await F.press(brk, `/broker/file/?id=${id}`, /^Mark collected/)) {
    const fin = await until(fan, (st) => !!F.fileOf(st, id)?.port?.collectedAt);
    ok(!!F.fileOf(fin, id)?.port?.collectedAt, `the broker collects the goods from the cargo terminal: ${id} is done`);
  } else ok(false, `the broker can't mark the goods collected: ${await seen(brk, 30)}`);
  await go(fan, `/trade/shipment/?id=${id}`, 2000);
  await shot(fan, "breakers-done");
});
