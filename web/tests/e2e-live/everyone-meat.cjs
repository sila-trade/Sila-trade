// Every party to a food import whose documents PAFN finds wanting, from an empty database: frozen bovine half-carcasses
// from Saudi Arabia by truck through the Nuwaiseeb border, paid in advance, the supplier booking the transport. The
// supplier's packing list gives no batch or expiry, and its health certificate carries nothing to verify it with: PAFN
// asks for both before the goods arrive, each party sees the request where it works, the supplier sends them put right,
// and PAFN signs the documents off. BASE=http://localhost:8080 node tests/e2e-live/everyone-meat.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, until, day, openOnLink, send, giveChecklist, verifyApp, release } = t;
  const { adm, pafn, brk, col } = await parties(t);
  // what each party sees, kept for the report beside the checks
  const seen = (who, text) => console.log(`SEE ${who}: ${text.replace(/\s+/g, " ").trim().slice(0, 600)}`);

  // ================================================================ the file: frozen meat from Saudi Arabia by road
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Al-Safi Meat Processing Co."); await col.fill("#new-email", "export@alsafimeat.example"); await col.selectOption("#new-country", "SA");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["020210000002"]); // frozen half-carcasses of bovine animals
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^(Land|Road)/ }).click();
  await col.getByRole("button", { name: /^DAP/ }).first().click();
  await col.getByRole("button", { name: /Paid in advance/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  if (await col.locator("#post option[value=nuwaiseeb]").count()) await col.selectOption("#post", "nuwaiseeb");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  await t.setDates(col, day(0), day(2));
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.some((r) => r.shipment === fileId));
  const s0 = opened.shipments.find((x) => x.id === fileId);
  const sup = Object.values(opened.orgs).find((o) => o.name.en.startsWith("Al-Safi Meat"));
  const tok = (st) => st.requests.find((r) => r.shipment === fileId && r.to === sup?.id && r.state === "open")?.token ?? st.requests.find((r) => r.shipment === fileId && r.to === sup?.id)?.token;
  ok(s0?.mode === "land" && s0?.payment === "advance" && !!tok(opened), `the colleague opens the file (${fileId}): frozen meat by road from Saudi Arabia, paid in advance, the supplier on a link`);
  // PAFN's release comes in MicroClear after the declaration, so it is not a document Sila asks for
  ok(["HEALTH", "HALAL", "PL"].every((ty) => s0.checklist.some((i) => i.type === ty)) && !s0.checklist.some((i) => i.type === "FOOD"),
    `the checklist asks for the health and halal slaughter certificates, not PAFN's release (${s0.checklist.map((i) => i.type).join(", ")})`);

  // ================================================================ the supplier verifies itself, then sends its documents
  const sp = await page("supplier"); sp.link = tok(opened);
  ok(await giveChecklist(sp, `/request/?t=${tok(opened)}`, "Khalid Al-Safi", { registryNo: "1010442871", authority: "Ministry of Commerce, Saudi Arabia", issued: day(-60),
    signatory: "Khalid Al-Safi", title: "Managing director", iban: "SA44 2000 0001 2345 6789 1234", bank: "Saudi National Bank, NCBKSAJE" }), "the supplier gives its registry extract, signatory and account from its link, signed");
  await verifyApp(adm, "Al-Safi Meat Processing Co.", "Extract: CR 1010442871, slaughter and processing of meat", "maker");
  await until(col, (st) => st.orgs[sup.id]?.verified === "verified");
  await sp.goto(`${B}/request/?t=${tok(opened)}`); await sp.waitForTimeout(1800);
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
    await sp.fill("#l0-desc", "Frozen bovine half-carcasses, halal slaughtered"); await sp.fill("#l0-hs", "020210000002"); await sp.fill("#l0-qty", "120"); await sp.fill("#l0-unitPrice", "1450");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("SA");
  });
  // the packing list leaves out each item's batch and expiry
  await docOnLink("Packing list", async () => {
    await sp.fill("#e-number", "ASM-PL-26-1207"); await sp.fill("#e-date", day(0)); await sp.fill("#l0-desc", "Frozen bovine half-carcasses, halal slaughtered");
    await sp.fill("#l0-packages", "120"); await sp.fill("#l0-netKg", "9600"); await sp.fill("#l0-grossKg", "9900");
    // said before it is signed: the food rules want each item's batch and expiry, and what follows without them
    await sp.waitForTimeout(400);
    const form = await sp.locator("[role=dialog]").last().innerText();
    seen("supplier's packing list form", form.split("\n").filter((l) => /batch|seize/i.test(l)).join(" / "));
    ok(/No batch number or expiry date/.test(form) && /can seize the consignment until it is put right/.test(form), "before signing, the supplier's form says the batch and expiry are missing and that the consignment can be seized without them");
    await sp.screenshot({ path: `${t.OUT}/meat-0-supplier-form.png`, fullPage: true });
  });
  await docOnLink("Certificate of origin", async () => {
    await sp.fill("#e-number", "RCC-GCC-26-44190");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "Riyadh Chamber");
    await sp.selectOption("#e-form", "gcc"); await sp.selectOption("#e-issuedIn", "SA");
    await sp.fill("#l0-desc", "Frozen bovine half-carcasses"); await sp.fill("#l0-hs", "020210"); await sp.selectOption("#l0-origin", "SA");
    const producer = sp.getByText("as the producer", { exact: false }); if (await producer.count()) await producer.click();
  });
  // the health certificate gives no reference number or QR code to verify it with
  await docOnLink("Health certificate", async () => {
    await sp.fill("#e-number", "MEWA-HC-26-33012");
    await fillIf([["#e-issuingBody", "Ministry of Environment, Water and Agriculture"], ["#e-validUntil", day(30)], ["#e-produced", day(-10)], ["#e-date", day(0)], ["#c-packages", "120"], ["#c-net", "9600"]]);
  });
  for (const name of asked.filter((n) => /halal/i.test(n))) await docOnLink(name, async () => {
    await sp.fill("#e-number", "SAHC-HS-26-0778");
    await fillIf([["#e-issuingBody", "Saudi Halal Center"], ["#e-validUntil", day(60)], ["#e-date", day(0)], ["#e-produced", day(-10)]]);
  });
  for (const name of asked.filter((n) => /CMR|consignment note/i.test(n))) await docOnLink(name, async () => {
    await sp.fill("#e-number", "ASM-CMR-26-1207"); await sp.selectOption("#e-consignee", s0.importer); await fillIf([["#e-plate", "KSA 7713 RBD"], ["#e-date", day(0)], ["#l0-packages", "120"], ["#l0-grossKg", "9900"]]);
  });
  await sp.screenshot({ path: `${t.OUT}/meat-1-supplier.png`, fullPage: true });
  // sent as they are, the supplier's link and the importer's file say it before PAFN looks: what the rules find, what follows
  const spSent = await main(sp);
  ok((spSent.match(/can seize the consignment until it is put right/g) ?? []).length >= 2, "the supplier's link flags the packing list and the health certificate, with what follows");
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await col.waitForTimeout(2200);
  const impDocs = await main(col);
  seen("importer's documents before PAFN looks", impDocs.split("\n").filter((l) => /batch|QR|seize|arrival/i.test(l)).join(" / "));
  ok(/No batch number or expiry date/.test(impDocs) && /No reference number or QR code/.test(impDocs) && /can seize the consignment/.test(impDocs), "the importer's file flags both documents, with what follows, before PAFN looks");
  await col.screenshot({ path: `${t.OUT}/meat-1b-importer-flags.png`, fullPage: true });

  // ================================================================ the importer sends them on; PAFN finds the two problems
  await release(col, PW.colleague, fileId, [/^Customs/, /^PAFN$/]);
  await until(col, (st) => !st.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.held));
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(2200);
  const before = await main(pafn);
  await pafn.screenshot({ path: `${t.OUT}/meat-2-pafn-before.png`, fullPage: true });
  ok(/No batch number or expiry date/.test(before) && /No reference number or QR code/.test(before), "PAFN sees the packing list without batch or expiry, and the health certificate it can't verify");
  ok(/grounds to seize/i.test(before), "PAFN's plan names them as grounds to seize the consignment until put right, with the articles");
  seen("PAFN before asking", before.split("\n").filter((l) => /batch|QR|seize|Samples|held|Ask for/i.test(l)).join(" / "));
  const ask = pafn.getByRole("button", { name: /^Ask for (the \d+ documents again|an amended|a replacement)/ });
  ok(await ask.count() > 0, `PAFN's one button asks for the documents again (${(await ask.allInnerTexts()).join(", ")})`);
  await ask.first().click(); await pafn.waitForTimeout(1500);
  const askedSt = await until(col, (st) => (st.shipments.find((x) => x.id === fileId)?.checklist.filter((i) => i.question) ?? []).length >= 2);
  const sA = askedSt.shipments.find((x) => x.id === fileId);
  const added = sA.checklist.filter((i) => i.question);
  ok(added.length === 2, `two items go on the checklist, one per document (${added.map((i) => `${i.label.en} → ${askedSt.orgs[i.owner]?.short.en}`).join("; ")})`);
  ok(added.every((i) => i.owner === sup.id), "each is the supplier's to send, as it sent the documents");
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(1800);
  const pafnAfter = await main(pafn);
  seen("PAFN after asking", pafnAfter.split("\n").filter((l) => /asked|requested|amended|replacement/i.test(l)).join(" / "));
  ok(/Documents requested: waiting on Al-Safi Meat/.test(pafnAfter) && !/ask for them to be put right/.test(pafnAfter), "PAFN's file now says the documents are requested and who owes them");

  // ================================================================ where the request shows up, party by party
  seen("history", sA.events.slice(-4).map((e) => e.action.en).join(" / "));
  ok(["packing list", "health certificate"].every((d) => sA.events.some((e) => new RegExp(`^PAFN asked Al-Safi Meat .* for (amended|replacement) ${d}: `).test(e.action.en))), "the history says what PAFN asked for, of whom, and why");
  const notes = (st, org) => st.notices.filter((n) => n.org === org && (n.href ?? "").includes(fileId)).map((n) => `${n.title.en} — ${n.body.en}`);
  // the importer
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(2000);
  await col.screenshot({ path: `${t.OUT}/meat-3-importer.png`, fullPage: true });
  const impText = await main(col);
  seen("importer's file", impText.split("\n").filter((l) => /PAFN|Food and Nutrition|requested|asks|Amended|Replacement|seize/i.test(l)).join(" / "));
  seen("importer's notices", notes(await t.state(col), sA.importer).join(" | ") || "none");
  ok(/PAFN/.test(impText), "the importer's file shows PAFN's request");
  const impNotes = notes(await t.state(col), sA.importer).filter((n) => /Public Authority for Food and Nutrition asks/.test(n));
  ok(impNotes.length === 1 && /asks for 2 documents/.test(impNotes[0]), `the importer is told once, with both documents (${impNotes.length})`);
  // the broker
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(2000);
  await brk.screenshot({ path: `${t.OUT}/meat-4-broker.png`, fullPage: true });
  const brkText = await main(brk);
  seen("broker's file", brkText.split("\n").filter((l) => /PAFN|Food and Nutrition|requested|asks|Amended|Replacement|seize/i.test(l)).join(" / "));
  await brk.goto(`${B}/broker/questions/`); await brk.waitForTimeout(1800);
  await brk.screenshot({ path: `${t.OUT}/meat-5-broker-questions.png`, fullPage: true });
  seen("broker's questions page", (await main(brk)).split("\n").slice(0, 25).join(" / "));
  seen("broker's notices", notes(await t.state(brk), sA.broker).join(" | ") || "none");
  ok(notes(await t.state(brk), sA.broker).filter((n) => /Public Authority for Food and Nutrition asks/.test(n)).length === 1, "the broker is told once");
  // the supplier, on its link and in its e-mail
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(askedSt)}`); await sp.waitForTimeout(1800);
  await sp.screenshot({ path: `${t.OUT}/meat-6-supplier-asked.png`, fullPage: true });
  const spText = await main(sp);
  seen("supplier's link", spText.split("\n").filter((l) => /PAFN|Food and Nutrition|requested|Amended|Replacement|batch|QR|seize/i.test(l)).join(" / "));
  ok(/Amended packing list/.test(spText) && /Replacement health certificate/.test(spText), "the supplier's link lists both: an amended packing list, a replacement health certificate, each with what PAFN found");
  ok((spText.match(/Asked by the Public Authority for Food and Nutrition/g) ?? []).length === 2, "each names who asked, in full");
  const mail = (await (await fetch(`${B}/api/test/mail?to=${encodeURIComponent("export@alsafimeat.example")}`)).json())?.payload;
  const subject = mail?.subject?.en ?? mail?.rendered?.subject ?? "";
  seen("supplier's last e-mail", `${subject} :: ${(mail?.rendered?.text ?? "").slice(0, 400)}`);
  ok(/Public Authority for Food and Nutrition asks for 2 documents/.test(subject), `the supplier gets one e-mail for both, the agency named in full (${subject})`);

  // ================================================================ the supplier puts them right; PAFN signs the documents off
  await docOnLink("Amended packing list", async () => {
    await sp.fill("#e-number", "ASM-PL-26-1207-A"); await sp.fill("#e-date", day(0)); await sp.fill("#l0-desc", "Frozen bovine half-carcasses, halal slaughtered");
    await sp.fill("#l0-packages", "120"); await sp.fill("#l0-netKg", "9600"); await sp.fill("#l0-grossKg", "9900");
    await fillIf([["#l0-batch", "ASM-B-2610-07"], ["#l0-produced", day(-10)], ["#l0-expires", day(360)]]);
  });
  await docOnLink("Replacement health certificate", async () => {
    await sp.fill("#e-number", "MEWA-HC-26-33012-R");
    await fillIf([["#e-issuingBody", "Ministry of Environment, Water and Agriculture"], ["#e-validUntil", day(30)], ["#e-verifyRef", "MEWA-HC-26-33012-R"], ["#e-produced", day(-10)], ["#e-date", day(0)], ["#c-packages", "120"], ["#c-net", "9600"], ["#c-batches", "ASM-B-2610-07"]]);
  });
  await release(col, PW.colleague, fileId, [/^Customs/, /^PAFN$/]);
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(2200);
  const after = await main(pafn);
  await pafn.screenshot({ path: `${t.OUT}/meat-7-pafn-after.png`, fullPage: true });
  ok(!/No batch number or expiry date/.test(after) && !/No reference number or QR code/.test(after), "with both put right, PAFN's checks pass");
  const signOff = pafn.getByRole("button", { name: /Mark the documents checked/ });
  ok(await signOff.count() > 0 && await signOff.isEnabled(), "and PAFN can sign the documents off");
  if (await signOff.count() && await signOff.isEnabled()) { await signOff.click(); await pafn.waitForTimeout(1200); }
  const checked = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.agencies?.pafn?.checked);
  ok(!!checked.shipments.find((x) => x.id === fileId)?.agencies?.pafn?.checked, "PAFN's sign-off is on the file");

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
