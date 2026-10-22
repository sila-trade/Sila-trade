// Every party to a food import whose documents PAFN finds wanting, from an empty database: frozen bovine half-carcasses
// from Saudi Arabia by truck through the Nuwaiseeb border, paid in advance, the supplier booking the transport. The
// supplier's packing list can't be signed without what Kuwait's food rules require of it (each item's batch and expiry,
// marked red with the article), and the health certificate without its reference. Two defects are planted: the
// certificate names the wrong batch, which Sila's own check sends back to the supplier at once; the one sent in its
// place is dated before the goods were made, which PAFN finds and asks to be replaced before the goods arrive. The
// request goes to the importer, who passes it on to the supplier; the supplier sends it put right, and PAFN signs the
// documents off.
// BASE=http://localhost:8080 node tests/e2e-live/everyone-meat.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, until, day, openOnLink, send, release } = t;
  const { pafn, brk, col } = await parties(t);
  // what each party sees, kept for the report beside the checks
  const seen = (who, text) => console.log(`SEE ${who}: ${text.replace(/\s+/g, " ").trim().slice(0, 600)}`);

  // ================================================================ the file: frozen meat from Saudi Arabia by road
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Al-Safi Meat Processing Co."); await col.fill("#new-email", "export@alsafimeat.example"); await col.selectOption("#new-country", "SA");
  // a GCC supplier's country isn't assumed to be the origin (that origin is a duty-free claim): the importer states it
  await col.selectOption("#origin", "SA");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["020210000002"]); // frozen half-carcasses of bovine animals
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^(Land|Road)/ }).click();
  await col.getByRole("button", { name: /^DAP/ }).first().click();
  await col.getByRole("button", { name: /^Advance payment/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  if (await col.locator("#post option[value=nuwaiseeb]").count()) await col.selectOption("#post", "nuwaiseeb");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click();
  // opening the file with a broker signs its appointment for this shipment (GCC Common Customs Law Art. 111)
  if (await col.getByLabel("Review and sign").waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await t.signHere(col, PW.colleague, /^Sign appointment/);
  await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  // the broker takes the shipment on from its requests: each shipment is its to accept or decline
  await t.takeShipment(brk, fileId);
  await t.setDates(col, day(0), day(2));
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.some((r) => r.shipment === fileId));
  const s0 = opened.shipments.find((x) => x.id === fileId);
  const sup = Object.values(opened.orgs).find((o) => o.name.en.startsWith("Al-Safi Meat"));
  const tok = (st) => st.requests.find((r) => r.shipment === fileId && r.to === sup?.id && r.state === "open")?.token ?? st.requests.find((r) => r.shipment === fileId && r.to === sup?.id)?.token;
  ok(s0?.mode === "land" && s0?.payment === "advance" && !!tok(opened), `the colleague opens the file (${fileId}): frozen meat by road from Saudi Arabia, paid in advance, the supplier on a link`);
  // PAFN's release comes in MicroClear after the declaration, so it is not a document Sila asks for
  ok(["HEALTH", "HALAL", "PL"].every((ty) => s0.checklist.some((i) => i.type === ty)) && !s0.checklist.some((i) => i.type === "FOOD"),
    `the checklist asks for the health and halal slaughter certificates, not PAFN's release (${s0.checklist.map((i) => i.type).join(", ")})`);

  // ================================================================ paid in advance, in the trade's order: the proforma, the
  // importer's transfer through its bank, the seller's confirmation the money arrived; then the shipping documents. A GCC
  // producer isn't asked to verify its company for it (only an eBL passing through it would)
  const sp = await page("supplier"); sp.link = tok(opened);
  await sp.goto(`${B}/request/?t=${tok(opened)}`); await sp.waitForTimeout(1800);
  ok(/Proforma invoice/.test(await main(sp)) && !(await sp.getByRole("button", { name: "Give the details" }).count()), "the supplier's link asks for its proforma invoice first, not its company's details");
  await t.proformaOnLink(sp, tok(opened), "Khalid Al-Safi", { number: "ASM-PI-26-1207", currency: "SAR", desc: "Frozen bovine half-carcasses, halal slaughtered", hs: "020210000002", qty: 120, unitPrice: 1450, origin: "SA", bank: "Saudi National Bank", bic: "NCBKSAJE" });
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await col.waitForTimeout(1800);
  const mt103 = col.locator("li").filter({ hasText: "Bank transfer confirmation" }).getByRole("button", { name: /^(Submit|Upload)$/ });
  if (await mt103.count()) {
    await mt103.first().click(); await col.waitForTimeout(500);
    await col.locator("input[type=file]").first().setInputFiles(t.file("MT103.pdf")); await col.waitForTimeout(1500);
    for (const [sel, v] of [["#e-number", "NBK-MT103-26-1207"], ["#e-date", day(0)], ["#e-total", "174000"]]) if (await col.locator(sel).count()) await col.fill(sel, v);
    if (await col.locator("#e-currency").count()) await col.selectOption("#e-currency", "SAR");
    ok(await send(col, PW.colleague, "the transfer confirmation"), "the importer pays through its bank and uploads the transfer confirmation (MT103), signed");
  } else ok(false, `the importer has no transfer confirmation to upload: ${(await main(col)).split("\n").slice(0, 30).join(" / ")}`);
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(opened)}`); await sp.waitForTimeout(1800);
  const arrived = sp.getByRole("button", { name: /^Confirm the payment arrived$/ });
  if (await arrived.count()) { await arrived.click(); await sp.waitForTimeout(300); await sp.locator("#payment").getByRole("button", { name: /^Confirm$/ }).click(); await sp.waitForTimeout(1200); }
  const paid = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.advanceReceived);
  ok(!!paid.shipments.find((x) => x.id === fileId)?.advanceReceived, "the supplier confirms the payment arrived: it is asked for its shipping documents now");
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(paid)}`); await sp.waitForTimeout(1800);
  const asked = (await sp.locator("main li").allInnerTexts()).map((x) => x.split("\n")[0]).filter(Boolean);
  seen("supplier's link asks for", asked.join(" / "));
  const docOnLink = async (name, fill) => {
    if (!(await openOnLink(sp, tok(await t.state(col)), name))) return ok(false, `the supplier's link has no ${name.toLowerCase()} to upload: ${(await main(sp)).split("\n").slice(0, 30).join(" / ")}`);
    await fill();
    return ok(await send(sp, "Khalid Al-Safi", name), `the supplier sends the ${name.toLowerCase()}, signed`);
  };
  const fillIf = async (pairs) => { for (const [id, v] of pairs) if (await sp.locator(id).count()) await sp.fill(id, v); };
  await docOnLink("Commercial invoice", async () => {
    await sp.fill("#e-number", "ASM-INV-26-1207"); await sp.fill("#e-date", day(0)); await sp.locator("#e-currency").selectOption("SAR");
    await sp.fill("#l0-desc", "Frozen bovine half-carcasses, halal slaughtered"); if (await sp.locator("#l0-hs").count()) await sp.fill("#l0-hs", "020210000002"); await sp.fill("#l0-qty", "120"); await sp.fill("#l0-unitPrice", "1450");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("SA");
  });
  // the packing list: Kuwait's food rules require each item's batch and expiry, so the form won't sign without them
  await docOnLink("Packing list", async () => {
    await sp.fill("#e-number", "ASM-PL-26-1207"); await sp.fill("#e-date", day(0)); await sp.fill("#l0-desc", "Frozen bovine half-carcasses, halal slaughtered");
    await sp.fill("#l0-packages", "120"); await sp.fill("#l0-netKg", "9600"); await sp.fill("#l0-grossKg", "9900");
    await sp.waitForTimeout(400);
    const dlg = sp.locator("[role=dialog]").last();
    const form = await dlg.innerText();
    seen("supplier's packing list form, batch and expiry empty", form.split("\n").filter((l) => /batch|expir|Required|marked red/i.test(l)).join(" / "));
    const signBtn = dlg.getByRole("button", { name: /Sign and (send into the file|add)/ });
    ok(/Required for food in Kuwait: Resolution 6\/2023 of the Public Authority for Food and Nutrition, Art\. 15/.test(form) && /Fill the fields marked red/.test(form) && await signBtn.isDisabled(),
      "the batch and expiry are marked required, red, with the article that requires them, and the form can't be signed without them");
    ok(!/can seize|what follows/i.test(form), "no warning about what follows: only what the law requires, where it is required");
    await sp.screenshot({ path: `${t.OUT}/meat-0-supplier-form.png`, fullPage: true });
    await sp.fill("#l0-batch", "ASM-B-2610-07"); await sp.fill("#l0-produced", day(-10)); await sp.fill("#l0-expires", day(360));
    await sp.waitForTimeout(300);
    ok(await signBtn.isEnabled(), "filled in, it can be signed");
  });
  await docOnLink("Certificate of origin", async () => {
    await sp.fill("#e-number", "RCC-GCC-26-44190");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "Riyadh Chamber");
    await sp.selectOption("#e-form", "gcc"); await sp.selectOption("#e-issuedIn", "SA");
    await sp.fill("#l0-desc", "Frozen bovine half-carcasses"); if (await sp.locator("#l0-hs").count()) await sp.fill("#l0-hs", "020210"); await sp.selectOption("#l0-origin", "SA");
    const producer = sp.getByText("as the producer", { exact: false }); if (await producer.count()) await producer.click();
  });
  // the health certificate: its reference is required to verify it; the batches it covers are good to add. It names the
  // wrong batch: ASM-B-2610-06, where the packing list has ASM-B-2610-07
  await docOnLink("Health certificate", async () => {
    await sp.fill("#e-number", "MEWA-HC-26-33012");
    await fillIf([["#e-issuingBody", "Ministry of Environment, Water and Agriculture"], ["#e-validUntil", day(30)], ["#e-produced", day(-10)], ["#e-date", day(0)], ["#c-packages", "120"], ["#c-net", "9600"]]);
    await sp.waitForTimeout(300);
    const dlg = sp.locator("[role=dialog]").last();
    const form = await dlg.innerText();
    seen("supplier's health certificate form", form.split("\n").filter((l) => /Required|Good to add|marked red/i.test(l)).join(" / "));
    ok(/Required in Kuwait, to check the certificate with the authority that issued it/.test(form) && await dlg.getByRole("button", { name: /Sign and (send into the file|add)/ }).isDisabled(),
      "the certificate's reference is required, with why, and the form waits for it");
    ok(/Good to add: the batches let the Public Authority for Food and Nutrition match the certificate to the packing list/.test(form), "the batches it covers are marked good to add, with what they're for");
    await sp.fill("#e-verifyRef", "MEWA-HC-26-33012"); await sp.fill("#c-batches", "ASM-B-2610-06");
  });
  for (const name of asked.filter((n) => /halal/i.test(n))) await docOnLink(name, async () => {
    await sp.fill("#e-number", "SAHC-HS-26-0778");
    await fillIf([["#e-issuingBody", "Saudi Halal Center"], ["#e-validUntil", day(60)], ["#e-date", day(0)], ["#e-produced", day(-10)]]);
  });
  for (const name of asked.filter((n) => /CMR|consignment note/i.test(n))) await docOnLink(name, async () => {
    await sp.fill("#e-number", "ASM-CMR-26-1207"); await sp.selectOption("#e-consignee", s0.importer); await fillIf([["#e-plate", "KSA 7713 RBD"], ["#e-date", day(0)], ["#l0-packages", "120"], ["#l0-grossKg", "9900"]]);
  });
  await sp.screenshot({ path: `${t.OUT}/meat-1-supplier.png`, fullPage: true });
  // nothing said in advance on either side: no warnings before anyone asks
  ok(!/can seize|what follows/i.test(await main(sp)), "the supplier's link carries no warnings once the documents are sent");
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await col.waitForTimeout(2200);
  { const docs = await main(col); ok(!/can seize/i.test(docs) && !/(^|\n)To note(\n|$)/.test(docs), "nor does the importer's file"); }

  // ================================================================ Sila's check sends the certificate back: the wrong batch
  const back = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "HEALTH")?.state === "needs_correction");
  const hcBack = back.shipments.find((x) => x.id === fileId).checklist.find((i) => i.type === "HEALTH");
  ok(/names batch ASM-B-2610-06, not on the packing list \(ASM-B-2610-07\)/.test(hcBack?.reason?.en ?? ""), `Sila's check sends the health certificate back to the supplier at once: ${hcBack?.reason?.en ?? hcBack?.state}`);
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(back)}`); await sp.waitForTimeout(1800);
  ok(/ASM-B-2610-06/.test(await main(sp)), "the supplier's link says why, on the certificate");
  // the supplier puts the batch right; the certificate it sends is dated before the goods were made
  await docOnLink("Health certificate", async () => {
    await sp.fill("#e-number", "MEWA-HC-26-33012");
    await fillIf([["#e-issuingBody", "Ministry of Environment, Water and Agriculture"], ["#e-validUntil", day(30)], ["#e-verifyRef", "MEWA-HC-26-33012"], ["#e-produced", day(-2)], ["#e-date", day(-6)], ["#c-packages", "120"], ["#c-net", "9600"], ["#c-batches", "ASM-B-2610-07"]]);
  });

  // ================================================================ the importer sends them on; PAFN finds the certificate's date
  await release(col, PW.colleague, fileId, [/^Customs/, /^PAFN$/]);
  await until(col, (st) => !st.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.held));
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(2200);
  const before = await main(pafn);
  await pafn.screenshot({ path: `${t.OUT}/meat-2-pafn-before.png`, fullPage: true });
  ok(/before the goods were made/.test(before) && !/Doesn't cover batch/.test(before), "PAFN sees the health certificate was issued before the goods were made (its batches now match)");
  seen("PAFN before asking", before.split("\n").filter((l) => /batch|seize|Samples|held|Ask for/i.test(l)).join(" / "));
  const ask = pafn.getByRole("button", { name: /^Ask for (the \d+ documents again|an amended|a replacement)/ });
  ok(await ask.count() > 0, `PAFN's one button asks for the document again (${(await ask.allInnerTexts()).join(", ")})`);
  await ask.first().click(); await pafn.waitForTimeout(1500);
  const askedSt = await until(col, (st) => (st.shipments.find((x) => x.id === fileId)?.checklist.filter((i) => i.question) ?? []).length >= 1);
  const sA = askedSt.shipments.find((x) => x.id === fileId);
  const added = sA.checklist.filter((i) => i.question);
  ok(added.length === 1 && added[0].type === "HEALTH" && added[0].label.en === "Replacement health certificate", `one item goes on the checklist: ${added.map((i) => i.label.en).join(", ")}`);
  ok(added.every((i) => i.owner === sA.importer && i.from === sup.id), "it is the importer's to decide on, the supplier named as who issues it");
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(1800);
  const pafnAfter = await main(pafn);
  seen("PAFN after asking", pafnAfter.split("\n").filter((l) => /asked|requested|amended|replacement/i.test(l)).join(" / "));
  ok(/Documents requested: waiting on/.test(pafnAfter), "PAFN's file says the document is requested and who it waits on");

  // ================================================================ the importer decides: it asks the supplier
  seen("history", sA.events.slice(-3).map((e) => e.action.en).join(" / "));
  ok(sA.events.some((e) => /^PAFN asked .+ for replacement health certificate: /.test(e.action.en)), "the history says what PAFN asked for, of whom, and why");
  const notes = (st, org) => st.notices.filter((n) => n.org === org && (n.href ?? "").includes(fileId)).map((n) => `${n.title.en} — ${n.body.en}`);
  const impNotes = notes(await t.state(col), sA.importer).filter((n) => /Public Authority for Food and Nutrition asks/.test(n));
  seen("importer's notices", impNotes.join(" | ") || "none");
  ok(impNotes.length === 1 && /ask Al-Safi Meat .* for it, or reply instead/.test(impNotes[0]), "the importer is told once, with its choice: ask the supplier, or reply");
  ok(notes(await t.state(brk), sA.broker).filter((n) => /Public Authority for Food and Nutrition asks/.test(n)).length === 1, "and so is the broker");
  const lastSupplierMail = async () => (await (await fetch(`${B}/api/test/mail?to=${encodeURIComponent("export@alsafimeat.example")}`)).json())?.payload;
  const beforePass = await lastSupplierMail();
  ok(!/Public Authority for Food and Nutrition/.test(`${beforePass?.subject?.en ?? beforePass?.rendered?.subject ?? ""} ${beforePass?.rendered?.text ?? ""}`), "the supplier hears nothing until the importer decides");
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(2000);
  await col.screenshot({ path: `${t.OUT}/meat-3-importer.png`, fullPage: true });
  const impText = await main(col);
  seen("importer's next step", impText.split("\n").filter((l) => /PAFN|asks for|Ask Al-Safi|yourself/i.test(l)).slice(0, 6).join(" / "));
  const passBtn = col.getByRole("button", { name: /^Ask Al-Safi Meat.* for it$/ }).first();
  ok(/(PAFN|Public Authority for Food and Nutrition( \(PAFN\))?) asks for the replacement health certificate/.test(impText) && await passBtn.count() > 0, "the importer's next step: PAFN asks for the replacement certificate, with Ask Al-Safi Meat for it");
  await passBtn.click(); await col.waitForTimeout(1200);
  const passed = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.question)?.owner === sup.id);
  const sP = passed.shipments.find((x) => x.id === fileId);
  ok(sP.checklist.find((i) => i.question)?.owner === sup.id && sP.events.some((e) => /asked Al-Safi Meat .* for replacement health certificate/.test(e.action.en)), "passed on: the supplier owes it now, and the history says the importer asked");
  // the supplier, in its e-mail and on its link
  const mail = await lastSupplierMail();
  const subject = mail?.subject?.en ?? mail?.rendered?.subject ?? "";
  seen("supplier's e-mail", `${subject} :: ${(mail?.rendered?.text ?? "").slice(0, 400)}`);
  ok(/asks for the replacement health certificate/.test(subject) && /Asked by the Public Authority for Food and Nutrition/.test(mail?.rendered?.text ?? ""), `the supplier gets one e-mail: what is asked, and who asked, in full (${subject})`);
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(passed)}`); await sp.waitForTimeout(1800);
  await sp.screenshot({ path: `${t.OUT}/meat-6-supplier-asked.png`, fullPage: true });
  const spText = await main(sp);
  seen("supplier's link", spText.split("\n").filter((l) => /Food and Nutrition|Replacement|batch/i.test(l)).join(" / "));
  ok(/Replacement health certificate/.test(spText) && /Asked by the Public Authority for Food and Nutrition/.test(spText), "the supplier's link lists the replacement certificate, with who asked");

  // ================================================================ the supplier puts it right; PAFN signs the documents off
  await docOnLink("Replacement health certificate", async () => {
    await sp.fill("#e-number", "MEWA-HC-26-33012-R");
    await fillIf([["#e-issuingBody", "Ministry of Environment, Water and Agriculture"], ["#e-validUntil", day(30)], ["#e-verifyRef", "MEWA-HC-26-33012-R"], ["#e-produced", day(-2)], ["#e-date", day(0)], ["#c-packages", "120"], ["#c-net", "9600"], ["#c-batches", "ASM-B-2610-07"]]);
  });
  await release(col, PW.colleague, fileId, [/^Customs/, /^PAFN$/]);
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(2200);
  const after = await main(pafn);
  await pafn.screenshot({ path: `${t.OUT}/meat-7-pafn-after.png`, fullPage: true });
  ok(!/Doesn't cover batch|before the goods were made/.test(after), "with it put right, PAFN's checks pass");
  const signOff = pafn.getByRole("button", { name: /Mark the documents checked/ });
  ok(await signOff.count() > 0 && await signOff.isEnabled(), "and PAFN can sign the documents off");
  if (await signOff.count() && await signOff.isEnabled()) { await signOff.click(); await pafn.waitForTimeout(1200); }
  const checked = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.agencies?.pafn?.checked);
  ok(!!checked.shipments.find((x) => x.id === fileId)?.agencies?.pafn?.checked, "PAFN's sign-off is on the file");

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
