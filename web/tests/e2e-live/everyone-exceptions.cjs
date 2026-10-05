// The turns a file takes when something is wrong, from an empty database, each party on its own screens: the importer
// releases the supplier's documents to its broker, who sends the invoice back for correction, and the supplier sends a
// corrected one, which goes to the importer first; the supplier asks the
// forwarder to change the draft bill before approving it; the bank finds a discrepancy under the credit, the importer
// waives it (signed) and the bank accepts the waiver; the importer shares the file with customs, whose officer asks the
// broker a question the broker answers; a second file is cancelled, and its supplier's link says so; the importer ends
// the broker's mandate. BASE=http://localhost:8080 node tests/e2e-live/everyone-exceptions.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, day, openOnLink, send, release, state } = t;
  const { brk, imp, col, officer } = await parties(t);

  // ================================================================ a file under a letter of credit
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /Someone new/ }).click();
  await col.fill("#new-name", "Foshan Hongda Furniture Co., Ltd."); await col.fill("#new-email", "sales@hongda.example"); await col.selectOption("#new-country", "CN");
  await col.getByRole("button", { name: /Letter of credit/ }).click();
  await col.selectOption("#bank", { label: "Burgan Bank" });
  await col.fill("#lc-ref", "BB-ILC-26-005120"); await col.fill("#lc-amount", "18000"); await col.fill("#lc-latest", day(10)); await col.fill("#lc-expiry", day(30));
  await col.selectOption("#forwarder", "__new");
  await col.fill("#fwd-name", "Shunde Pearl River Freight"); await col.fill("#fwd-email", "docs@pearlfreight.example"); await col.selectOption("#fwd-country", "CN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.fill("#goods", "Office desks"); await col.getByRole("button", { name: /General goods/ }).click().catch(() => {});
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.fill("#place", "Nansha"); await col.fill("#etd", day(0)); await col.fill("#eta", day(16));
  await col.getByRole("button", { name: /^FOB/ }).click().catch(() => {});
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.filter((r) => r.shipment === fileId).length >= 2);
  const orgNamed = (st, n) => Object.values(st.orgs).find((o) => o.name.en.startsWith(n));
  const sup = orgNamed(opened, "Foshan Hongda"), fwd = orgNamed(opened, "Shunde Pearl River");
  const tok = (st, org, file = fileId) => st.requests.find((r) => r.shipment === file && r.to === org?.id)?.token;
  ok(!!fileId && opened.shipments.find((x) => x.id === fileId)?.bank?.amount === 18000 && !!tok(opened, sup) && !!tok(opened, fwd), `the colleague opens ${fileId} under Burgan Bank's credit for 18,000, with a supplier and a forwarder on links`);
  const fileOf = (st) => st.shipments.find((x) => x.id === fileId);

  // ================================================================ the invoice, sent back and corrected
  const sp = await page("supplier"); sp.link = tok(opened, sup);
  const invoice = async (number, price) => {
    await sp.fill("#e-number", number); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-desc", "Steel office desks, 140 x 70 cm"); await sp.fill("#l0-hs", "940310100000"); await sp.fill("#l0-qty", "150"); await sp.fill("#l0-unitPrice", price);
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("CN");
  };
  if (await openOnLink(sp, sp.link, "Commercial invoice")) { await invoice("HD-INV-26-0311", "128"); ok(await send(sp, "Chen Jie", "the invoice"), "the supplier sends its commercial invoice (USD 19,200)"); }
  else ok(false, "the supplier's link has no invoice to upload");
  for (const [name, fill] of [
    ["Packing list", async () => { await sp.fill("#e-number", "HD-PL-26-0311"); await sp.fill("#e-date", day(0)); await sp.fill("#l0-packages", "150"); await sp.fill("#l0-netKg", "5250"); await sp.fill("#l0-grossKg", "5700"); }],
    ["Certificate of origin", async () => { await sp.fill("#e-number", "CCPIT-FS-26-40177"); if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "CCPIT Foshan"); }],
  ]) {
    if (await openOnLink(sp, sp.link, name)) { await fill(); ok(await send(sp, "Chen Jie", name), `the supplier sends the ${name.toLowerCase()}`); }
    else ok(false, `the supplier's link has no ${name.toLowerCase()} to upload`);
  }
  await until(col, (st) => ["INV", "PL", "COO"].every((ty) => fileOf(st)?.checklist.find((i) => i.type === ty)?.state === "checked"));
  // they reach the importer first; the broker can't send back what it hasn't been given
  const before = fileOf(await state(brk))?.checklist.find((i) => i.type === "INV");
  ok(!!before?.held && !before.doc, "the invoice is with the importer: the broker doesn't see it yet");
  await release(col, PW.colleague, fileId);
  await until(brk, (st) => !fileOf(st)?.checklist.find((i) => i.type === "INV")?.held);
  // the licensed broker reads the invoice against the credit and sends it back
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}#documents`); await brk.waitForTimeout(2000);
  // documents already checked are under "Done", folded away while others are still open
  const doneRows = brk.getByRole("button", { name: /^Done/ });
  if (await doneRows.count()) { await doneRows.first().click(); await brk.waitForTimeout(400); }
  const back = brk.locator("li").filter({ hasText: "Commercial invoice" }).getByRole("button", { name: "Return for correction" });
  if (await back.count()) {
    await back.first().click(); await brk.waitForTimeout(400);
    await brk.locator("[role=dialog] textarea").fill("The invoice is over the credit's 18,000: the unit price should be USD 120, as in the proforma.");
    await brk.getByRole("button", { name: "Send back" }).click(); await brk.waitForTimeout(800);
  } else ok(false, `the broker has no way to send the invoice back: ${(await main(brk)).split("\n").slice(0, 20).join(" / ")}`);
  const returned = await until(col, (st) => fileOf(st)?.checklist.find((i) => i.type === "INV")?.state === "needs_correction");
  const inv1 = fileOf(returned)?.checklist.find((i) => i.type === "INV");
  ok(inv1?.state === "needs_correction" && /unit price should be USD 120/.test(inv1?.reason?.en ?? ""), `the broker sends the invoice back for correction, with the reason (${inv1?.state})`);
  // the supplier hears it by e-mail, sees the reason on its link and sends a corrected invoice
  let mail; for (let i = 0; i < 20 && !mail; i++) { mail = await t.mailTo("sales@hongda.example"); if (!mail) await sp.waitForTimeout(500); }
  ok(!!mail && mail.includes(sp.link), "the supplier is e-mailed its link");
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  ok(/unit price should be USD 120/.test(await main(sp)), "its link shows what needs correcting");
  if (await openOnLink(sp, sp.link, "Commercial invoice")) { await invoice("HD-INV-26-0311-A", "120"); ok(await send(sp, "Chen Jie", "the corrected invoice"), "the supplier sends a corrected invoice (USD 18,000)"); }
  else ok(false, `the link offers no correction: ${(await main(sp)).split("\n").slice(0, 20).join(" / ")}`);
  const fixed = await until(col, (st) => { const it = fileOf(st)?.checklist.find((i) => i.type === "INV"); return it?.state === "checked" && st.docs[it.doc]?.number === "HD-INV-26-0311-A"; });
  const inv2 = fileOf(fixed)?.checklist.find((i) => i.type === "INV");
  ok(inv2?.state === "checked" && fixed.docs[inv2.doc]?.total === 18000, `the corrected invoice replaces it and is checked (${fixed.docs[inv2?.doc]?.number}, ${fixed.docs[inv2?.doc]?.total})`);
  ok(fileOf(fixed).events.some((e) => /returned for correction/.test(e.action.en)), "the file's history keeps the return");
  // the correction goes to the importer first too; it releases it to the broker, who had the first one
  ok(!!fileOf(await state(brk))?.checklist.find((i) => i.type === "INV")?.held, "the corrected invoice is with the importer, not yet the broker's");
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  ok(/Release the commercial invoice/.test(await main(col)), `the importer's next step: release the corrected invoice (${(await main(col)).split("\n").slice(0, 6).join(" / ")})`);
  await release(col, PW.colleague, fileId);
  const seen2 = await until(brk, (st) => { const it = fileOf(st)?.checklist.find((i) => i.type === "INV"); return !it?.held && st.docs[it?.doc]?.number === "HD-INV-26-0311-A"; });
  ok(seen2.docs[fileOf(seen2)?.checklist.find((i) => i.type === "INV")?.doc]?.number === "HD-INV-26-0311-A", "released, the broker has the corrected invoice");

  // ================================================================ the draft bill, changed once before it is approved
  const fw = await page("forwarder"); fw.link = tok(opened, fwd);
  const draft = async (marks) => {
    await fw.goto("about:blank"); await fw.goto(`${B}/request/bl/?t=${fw.link}`); await fw.waitForTimeout(1800);
    const fill = fw.getByRole("button", { name: /Fill in the form/ });
    if (await fill.count()) { await fill.click(); await fw.waitForTimeout(500); }
    // the form states no container until someone does: the forwarder adds its own
    if (!(await fw.locator("#bl-c0").count())) { await fw.getByRole("button", { name: "Add a container" }).click().catch(() => {}); await fw.waitForTimeout(300); }
    const ids = await fw.locator("main input, main select, main textarea").evaluateAll((xs) => xs.map((x) => x.id).filter(Boolean));
    for (const [id, v] of [["#bl-number", "PRFSZ2605120"], ["#bl-booking", "PRF-BK-265120"], ["#bl-vessel", "COSCO NEBULA"], ["#bl-voyage", "071W"], ["#bl-p0", "150"], ["#bl-w0", "5700"], ["#bl-m0", "42.5"], ["#bl-c0", "CSNU6184402"], ["#bl-s0", "PR5120771"], ["#bl-marks", marks]]) if (ids.includes(id.slice(1))) await fw.fill(id, v);
    const go = fw.getByRole("button", { name: /Send to Foshan Hongda/ });
    if (!(await go.count()) || await go.isDisabled()) return ok(false, `the forwarder can't send the draft: ${(await main(fw)).split("\n").slice(-6).join(" / ")}`);
    await go.click(); await fw.waitForTimeout(1200); return true;
  };
  ok(await draft("HONGDA / KUWAIT"), "the forwarder drafts the bill of lading and sends it to the supplier");
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  const change = sp.getByRole("button", { name: "Ask for a change" });
  if (await change.count()) {
    await change.click(); await sp.waitForTimeout(300);
    await sp.fill("#bl-change", "Marks should read BAYAN / SHUWAIKH, as on the cartons.");
    await sp.getByRole("button", { name: "Send to the issuer" }).click(); await sp.waitForTimeout(1000);
  } else ok(false, `the supplier's link has no draft to answer: ${(await main(sp)).slice(0, 300)}`);
  const asked = await until(col, (st) => fileOf(st)?.bl?.state === "changes");
  ok(fileOf(asked)?.bl?.state === "changes" && (fileOf(asked)?.bl?.notes ?? []).some((n) => /BAYAN \/ SHUWAIKH/.test(n.text)), `the supplier asks for a change, and the draft goes back to the forwarder (${fileOf(asked)?.bl?.state})`);
  await fw.goto("about:blank"); await fw.goto(`${B}/request/bl/?t=${fw.link}`); await fw.waitForTimeout(1800);
  ok(/BAYAN \/ SHUWAIKH/.test(await main(fw)), "the forwarder sees what to change");
  ok(await draft("BAYAN / SHUWAIKH"), "the forwarder corrects the marks and sends the draft again");
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  const approve = sp.getByRole("button", { name: "Approve the draft" });
  if (await approve.count()) { await approve.click(); await sp.waitForTimeout(1200); ok(true, "the supplier approves the corrected draft"); }
  else ok(false, `no corrected draft to approve: ${(await main(sp)).slice(0, 300)}`);
  await fw.goto("about:blank"); await fw.goto(`${B}/request/bl/?t=${fw.link}`); await fw.waitForTimeout(1800);
  await fw.locator("label").filter({ hasText: "Paper bill of lading" }).click();
  const issue = fw.getByRole("button", { name: /Sign and issue/ });
  if (await issue.isEnabled()) { await issue.click(); await fw.waitForTimeout(400); await signHere(fw, "Liang Wei"); }
  else ok(false, `the forwarder can't issue: ${(await main(fw)).split("\n").slice(-8).join(" / ")}`);
  const issued = await until(col, (st) => fileOf(st)?.bl?.state === "issued" && fileOf(st)?.checklist.find((i) => i.type === "BL")?.state === "checked", 30000);
  const bl = issued.docs[fileOf(issued)?.bl?.doc];
  ok(fileOf(issued)?.bl?.state === "issued" && fileOf(issued)?.bl?.marks === "BAYAN / SHUWAIKH", `the bill of lading is issued with the corrected marks (${bl?.number}: ${fileOf(issued)?.bl?.marks})`);

  // ================================================================ a discrepancy under the credit, waived and accepted
  let bankUrl; for (let i = 0; i < 20 && !bankUrl; i++) { bankUrl = await t.mailTo("tradefinance@burgan.example"); if (!bankUrl) await col.waitForTimeout(500); }
  ok(!!bankUrl, "every document the credit calls for is in: the bank gets its link");
  const bk = await page("bank"); bk.link = new URL(t.local(bankUrl)).searchParams.get("t");
  await bk.goto(t.local(bankUrl)); await bk.waitForTimeout(2000);
  await bk.fill("#disc", "Packing list not signed by the beneficiary.");
  await bk.getByRole("button", { name: "Record the discrepancies" }).click(); await bk.waitForTimeout(400);
  await signHere(bk, "Hamad Al-Ghanim");
  const discrepant = await until(col, (st) => fileOf(st)?.bank?.state === "discrepant");
  ok(fileOf(discrepant)?.bank?.state === "discrepant" && /not signed by the beneficiary/.test(fileOf(discrepant)?.bank?.discrepancies ?? ""), "the bank finds a discrepancy, signed");
  // the importer's manager waives it, signed; it stays with the bank to accept
  await imp.goto("about:blank"); await imp.goto(`${B}/trade/shipment/?id=${fileId}`); await imp.waitForTimeout(2000);
  ok(/Burgan Bank found discrepancies/.test(await main(imp)), "the importer's next step: the bank's discrepancies, to waive or have corrected");
  await imp.getByRole("button", { name: "Waive the discrepancies" }).click(); await imp.waitForTimeout(400);
  await signHere(imp, PW.imp, "Sign the waiver");
  const waived = await until(col, (st) => !!fileOf(st)?.bank?.waived);
  ok(!!fileOf(waived)?.bank?.waived && fileOf(waived)?.bank?.state === "discrepant", "the importer waives the discrepancy, signed; the bank decides");
  await bk.goto("about:blank"); await bk.goto(t.local(bankUrl)); await bk.waitForTimeout(1800);
  await bk.getByRole("button", { name: "Accept the waiver" }).click(); await bk.waitForTimeout(400);
  await signHere(bk, "Hamad Al-Ghanim");
  const accepted = await until(col, (st) => fileOf(st)?.bank?.state === "payable");
  ok(fileOf(accepted)?.bank?.state === "payable" && fileOf(accepted).events.some((e) => /accepted .*waiver/.test(e.action.en)), "the bank accepts the waiver, signed: payable");
  await bk.goto("about:blank"); await bk.goto(t.local(bankUrl)); await bk.waitForTimeout(1800);
  await bk.getByRole("button", { name: /Paid: release the documents/ }).click(); await bk.waitForTimeout(400);
  await signHere(bk, "Hamad Al-Ghanim");
  const released = await until(col, (st) => fileOf(st)?.bank?.state === "released");
  ok(fileOf(released)?.bank?.state === "released", "paid: the bank releases the documents");

  // ================================================================ customs asks the broker a question before arrival
  await imp.goto("about:blank"); await imp.goto(`${B}/trade/shipment/?id=${fileId}#customs`); await imp.waitForTimeout(1800);
  // (shared already when the importer's appointment of the broker says so)
  const share = imp.getByRole("button", { name: "Share with customs" });
  if (await share.count()) { await share.click(); await imp.waitForTimeout(1000); }
  ok(fileOf(await until(imp, (st) => !!fileOf(st)?.customs?.shared))?.customs?.shared && /Customs at the post sees this file before arrival/.test(await main(imp)), "the file is shared with customs before arrival");
  await officer.goto("about:blank"); await officer.goto(`${B}/customs/pack/?id=${fileId}#questions`); await officer.waitForTimeout(2000);
  await officer.locator("main textarea").first().fill("Please confirm the desks are flat-packed, and the number of cartons per desk.");
  await officer.getByRole("button", { name: "Send question" }).click(); await officer.waitForTimeout(1000);
  const askedQ = await until(brk, (st) => (fileOf(st)?.customs?.questions ?? []).some((q) => q.state === "open"));
  ok((fileOf(askedQ)?.customs?.questions ?? []).some((q) => /flat-packed/.test(q.text.en)), "the officer at the post asks the broker a question on the file");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/questions/`); await brk.waitForTimeout(1800);
  ok(/flat-packed/.test(await main(brk)), "the broker finds it among its questions");
  await brk.getByPlaceholder("Answer in words").first().fill("Yes: flat-packed, one carton per desk, 150 cartons in all.");
  await brk.getByRole("button", { name: "Answer" }).first().click(); await brk.waitForTimeout(1000);
  const answered = await until(officer, (st) => (fileOf(st)?.customs?.questions ?? []).some((q) => q.state === "answered"));
  ok((fileOf(answered)?.customs?.questions ?? []).some((q) => q.state === "answered" && /150 cartons/.test(q.answer?.text?.en ?? "")), "the broker answers, and customs sees the answer");

  // ================================================================ a second file, cancelled
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /Someone new/ }).click();
  await col.fill("#new-name", "Izmir Textile Mills A.S."); await col.fill("#new-email", "export@izmirtextile.example"); await col.selectOption("#new-country", "TR");
  await col.getByRole("button", { name: /open account/i }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.fill("#goods", "Cotton fabric"); await col.getByRole("button", { name: /General goods/ }).click().catch(() => {});
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.fill("#place", "Izmir"); await col.fill("#etd", day(3)); await col.fill("#eta", day(20));
  await col.getByRole("button", { name: /^FOB/ }).click().catch(() => {});
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const second = new URL(col.url()).searchParams.get("id");
  const opened2 = await until(col, (st) => st.shipments.some((x) => x.id === second) && st.requests.some((r) => r.shipment === second));
  const izmir = orgNamed(opened2, "Izmir Textile");
  const izTok = tok(opened2, izmir, second);
  ok(!!second && second !== fileId && !!izTok, `the colleague opens a second file (${second}), its supplier on a link`);
  await col.getByRole("button", { name: "Cancel the file" }).click(); await col.waitForTimeout(400);
  await col.fill("#cx-why", "Order cancelled by the supplier");
  await col.locator("[role=dialog]").getByRole("button", { name: /^Cancel the file/ }).click(); await col.waitForTimeout(1000);
  const cancelled = await until(col, (st) => !!st.shipments.find((x) => x.id === second)?.cancelled);
  ok(cancelled.shipments.find((x) => x.id === second)?.cancelled?.reason?.en === "Order cancelled by the supplier", "the colleague cancels it, with the reason");
  const iz = await page("cancelled supplier"); iz.link = izTok;
  await iz.goto(`${B}/request/?t=${izTok}`); await iz.waitForTimeout(1800);
  ok(/cancelled this shipment/.test(await main(iz)), "the supplier's link says the shipment is cancelled");

  // ================================================================ the importer ends the broker's mandate
  await imp.goto("about:blank"); await imp.goto(`${B}/trade/partners/`); await imp.waitForTimeout(1800);
  const end = imp.getByRole("button", { name: /^End$/ });
  if (await end.count()) { await end.first().click(); await imp.waitForTimeout(1000); }
  else ok(false, `no mandate to end: ${(await main(imp)).split("\n").slice(0, 20).join(" / ")}`);
  const ended = await until(imp, (st) => st.mandates.some((m) => m.state === "ended"));
  ok(ended.mandates.some((m) => m.state === "ended"), "the importer ends the broker's mandate");

  await t.finish();
})().catch(async (e) => { console.log(`ERROR ${e.message}`); if (t) await t.finish().catch(() => {}); process.exit(1); });
