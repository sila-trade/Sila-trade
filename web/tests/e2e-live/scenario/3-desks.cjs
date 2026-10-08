// Stage 3, office furniture from China under a letter of credit: Rawabi's purchasing manager opens the file and asks
// Dasman Bank, through a link, for the credit, which the bank uploads there. The supplier, on its link, sends its
// documents; the broker sends the certificate of origin back once; the forwarder drafts the house bill in Sila, the
// supplier asks for a change, approves the corrected draft, and it is issued on paper; the supplier makes its document
// set for its own bank; Rawabi shares the shipping documents with Dasman Bank, which examines and pays in its own
// system, and records the originals collected; customs' valuation officer asks the broker a question; the broker
// declares, the duty is paid, the goods released and collected, the container returned.
const { stage } = require("./kit.cjs");
const { flows } = require("./flows.cjs");
const C = require("./cast.cjs");

stage("desks", async (k) => {
  const { ok, ctx, day, until, signHere, main, go, shot, seen, mail, B } = k;
  const F = flows(k);
  const f = { ...C.DESKS };
  const amount = C.total(f.lines);
  f.invoiceNo = "JX-EXP-2026-0731"; f.marks = "RAWABI / KUWAIT / 1-360";
  const D = { inv: day(-3), pl: day(-3), coo: day(-2), etd: day(2), eta: day(24) };

  const col = await k.as(C.RAWABI.colleague.email, /\/trade\//);
  const imp = await k.as(C.RAWABI.personEmail, /\/trade\//);
  const brk = await k.as(C.BROKER.personEmail, /\/broker\//);
  const clerk = await k.as(C.BROKER.clerk.email, /\/broker\//);
  const valuer = await k.as(C.CUSTOMS.shuwaikhValuer.email, /\/customs\//);

  // ---------------------------------------------------------------- the file, paid by letter of credit; the bank uploads the credit from its link
  const o = await F.openFile(col, f, { payment: /Letter of credit/, mode: /^Sea$/, etd: D.etd, eta: D.eta, incoterm: "FOB", tag: "desks" });
  const id = o.id; ctx.desks = { id, sup: o.sup?.id, fwd: o.fwd?.id, supTok: o.supTok, fwdTok: o.fwdTok };
  ok(o.s?.payment === "lc" && !!o.s?.checklist.some((i) => i.type === "LC" && i.owner === o.s.importer) && !!o.supTok && !!o.fwdTok, `${C.RAWABI.colleague.name} opens ${id}, paid by letter of credit: the credit is Rawabi's to bring`);
  await shot(col, "desks-file-opened");
  const DB = C.BANKS.dasman;
  await k.shareWithBank(col, k.PW, id, { name: DB.name, email: DB.email, ask: ["Letter of credit"] });
  const bm = await mail(DB.email);
  ok(!!bm?.link, `Rawabi asks Dasman Bank for the credit through a link: Sila e-mails the bank (${bm?.subject ?? "none"})`);
  const bk = await k.page("dasman"); bk.link = bm?.link ? new URL(bm.link).searchParams.get("t") : undefined;
  if (bk.link) await k.creditOnLink(bk, bk.link, DB.officer, { number: f.lc.ref, date: day(-1), bank: "Dasman Bank K.S.C.", currency: "USD", amount, latest: day(f.lc.latestDays), expiry: day(f.lc.expiryDays),
    calls: ["Commercial invoice", "Packing list", "Certificate of origin", "Bill of lading"] });
  const credited = await until(col, (st) => !!F.item(st, id, "LC")?.doc);
  const lc = credited.docs[F.item(credited, id, "LC")?.doc];
  ok(lc?.number === f.lc.ref && lc?.total === amount, `Dasman Bank uploads its credit ${f.lc.ref} for USD ${amount} from its link, signed`);
  await shot(bk, "desks-bank-credit");

  // ---------------------------------------------------------------- the supplier's documents from its link
  const sp = await k.page("jiaxin"); sp.link = o.supTok;
  await F.onLink(sp, o.supTok, "Commercial invoice", await k.pdf("desks-invoice.pdf", C.invoice(f, { number: f.invoiceNo, date: D.inv, payment: `Irrevocable documentary credit ${f.lc.ref}, Dasman Bank` })), F.invoiceFields(f, f.invoiceNo, D.inv, "USD"), f.supplier.contact);
  await F.onLink(sp, o.supTok, "Packing list", await k.pdf("desks-packing.pdf", C.packing(f, { number: "JX-PL-2026-0731", date: D.pl })), F.packingFields(f, "JX-PL-2026-0731", D.pl), f.supplier.contact);
  const cooSpec = (consignee) => { const x = C.origin({ ...f, importer: consignee }, { number: "CCPIT-FS-26-40177", date: D.coo, chamber: "CCPIT Foshan Sub-Council", issuedIn: "China", chamberColor: "#8a2a2a" }); return x; };
  await F.onLink(sp, o.supTok, "Certificate of origin", await k.pdf("desks-origin-v1.pdf", cooSpec({ name: "TO ORDER", addr: ["Kuwait"] })),
    async (p) => { await p.fill("#e-number", "CCPIT-FS-26-40177"); if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", "CCPIT Foshan Sub-Council"); if (await p.locator("#e-issuedIn").count()) await p.selectOption("#e-issuedIn", "CN"); }, f.supplier.contact);
  await until(col, (st) => ["INV", "PL", "COO"].every((t) => F.item(st, id, t)?.doc));
  await F.release(col, id, [/^Customs/]);
  await until(brk, (st) => !!F.item(st, id, "COO")?.doc);
  // the broker reads the certificate: it should name the consignee, as the credit asks
  await go(brk, `/broker/file/?id=${id}#documents`, 2000);
  const done = brk.getByRole("button", { name: /^Done/ });
  if (await done.count()) { await done.first().click(); await brk.waitForTimeout(400); }
  const back = brk.locator("li").filter({ hasText: "Certificate of origin" }).getByRole("button", { name: /Return for correction|Send back/ });
  if (await back.count()) {
    await back.first().click(); await brk.waitForTimeout(400);
    await brk.locator("[role=dialog] textarea").fill("The certificate is made out 'to order': the credit asks for the consignee, Rawabi Office Systems Co., Al-Rai, Kuwait.");
    await brk.getByRole("button", { name: "Send back" }).click(); await brk.waitForTimeout(800);
    const r = await until(col, (st) => F.item(st, id, "COO")?.state === "needs_correction");
    ok(F.item(r, id, "COO")?.state === "needs_correction" && /consignee/.test(F.item(r, id, "COO")?.reason?.en ?? ""), "the broker sends the certificate of origin back, with the reason");
    await go(sp, `/request/?t=${o.supTok}`);
    ok(/the credit asks for the consignee/.test(await main(sp)), "the supplier's link shows what to correct");
    await F.onLink(sp, o.supTok, "Certificate of origin", await k.pdf("desks-origin-v2.pdf", cooSpec(C.RAWABI)),
      async (p) => { await p.fill("#e-number", "CCPIT-FS-26-40177-R1"); if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", "CCPIT Foshan Sub-Council"); if (await p.locator("#e-issuedIn").count()) await p.selectOption("#e-issuedIn", "CN"); }, f.supplier.contact);
    const fixed = await until(col, (st) => F.item(st, id, "COO")?.state === "checked" && st.docs[F.item(st, id, "COO")?.doc]?.number === "CCPIT-FS-26-40177-R1");
    ok(!!fixed && fixed.docs[F.item(fixed, id, "COO")?.doc]?.number === "CCPIT-FS-26-40177-R1", "the corrected certificate replaces it, checked; it reaches the importer first");
    await F.release(col, id, [/^Customs/]);
  } else ok(false, `the broker has no way to send the certificate back: ${await seen(brk)}`);

  // ---------------------------------------------------------------- the house bill: drafted, changed, approved, issued on paper
  const fw = await k.page("pearl-delta"); fw.link = o.fwdTok;
  const draft = async (marks) => {
    await go(fw, `/request/bl/?t=${o.fwdTok}`);
    const fill = fw.getByRole("button", { name: /Fill in the form/ });
    if (await fill.count()) { await fill.click(); await fw.waitForTimeout(500); }
    // a full container: the forwarder enters it (the supplier's packing list didn't say which)
    const sharedBox = fw.locator("label").filter({ hasText: "Part of a shared container" }).locator("input[type=checkbox]");
    if (await sharedBox.count() && await sharedBox.isChecked()) { await sharedBox.uncheck(); await fw.waitForTimeout(300); }
    // the form states no container until someone does: the forwarder adds its own
    if (!(await fw.locator("#bl-c0").count())) { await fw.getByRole("button", { name: "Add a container" }).click().catch(() => {}); await fw.waitForTimeout(300); }
    const ids = await fw.locator("main input, main select, main textarea").evaluateAll((xs) => xs.map((x) => x.id).filter(Boolean));
    for (const [sel, v] of [["#bl-number", f.bl], ["#bl-booking", f.booking], ["#bl-vessel", f.vessel], ["#bl-voyage", f.voyage], ["#bl-p0", "360"], ["#bl-w0", "7656"], ["#bl-m0", "58.2"], ["#bl-c0", f.container], ["#bl-s0", f.seal], ["#bl-marks", marks]]) if (ids.includes(sel.slice(1))) await fw.fill(sel, v);
    const go2 = fw.getByRole("button", { name: /Send to Foshan Jiaxin/ });
    if (!(await go2.count()) || await go2.isDisabled()) return ok(false, `the forwarder can't send the draft: ${(await main(fw)).split("\n").slice(-8).join(" / ")}`);
    await go2.click(); await fw.waitForTimeout(1200); return true;
  };
  ok(await draft("JIAXIN / KUWAIT"), "the forwarder drafts the house bill of lading in Sila and sends it to the supplier to check");
  await go(sp, `/request/?t=${o.supTok}`);
  const change = sp.getByRole("button", { name: "Ask for a change" });
  if (await change.count()) {
    await change.click(); await sp.waitForTimeout(300);
    await sp.fill("#bl-change", `Marks must read ${f.marks}, as on the cartons and the packing list.`);
    await sp.getByRole("button", { name: "Send to the issuer" }).click(); await sp.waitForTimeout(1000);
    const asked = await until(col, (st) => F.fileOf(st, id)?.bl?.state === "changes");
    ok(F.fileOf(asked, id)?.bl?.state === "changes", "the supplier asks for a change to the marks; the draft goes back to the forwarder");
  } else ok(false, `the supplier's link has no draft to answer: ${await seen(sp)}`);
  ok(await draft(f.marks), "the forwarder corrects the marks and sends the draft again");
  await go(sp, `/request/?t=${o.supTok}`);
  await shot(sp, "desks-supplier-checks-draft");
  const approve = sp.getByRole("button", { name: "Approve the draft" });
  if (await approve.count()) {
    await approve.click(); await sp.waitForTimeout(1200);
    const ap = await until(col, (st) => F.fileOf(st, id)?.bl?.state === "approved");
    ok(F.fileOf(ap, id)?.bl?.state === "approved", "the supplier approves the corrected draft");
  }
  else ok(false, `no corrected draft to approve: ${await seen(sp)}`);
  await go(fw, `/request/bl/?t=${o.fwdTok}`);
  await fw.locator("label").filter({ hasText: "Paper bill of lading" }).click();
  // a forwarder abroad names its agent at Shuwaikh, from Sila's directory: it issues the delivery order there
  await fw.selectOption("#bl-agent", ctx.orgs.shamiya);
  const issue = fw.getByRole("button", { name: /Sign and issue/ });
  if (await issue.isEnabled()) { await issue.click(); await fw.waitForTimeout(400); await signHere(fw, f.forwarder.contact); }
  else ok(false, `the forwarder can't issue: ${(await main(fw)).split("\n").slice(-8).join(" / ")}`);
  const issued = await until(col, (st) => F.fileOf(st, id)?.bl?.state === "issued", 30000);
  ok(F.fileOf(issued, id)?.bl?.state === "issued" && F.fileOf(issued, id)?.bl?.marks === f.marks, `the house bill ${f.bl} is issued on paper with the agreed marks; its originals travel through the banks`);
  await shot(fw, "desks-bl-issued");

  // ---------------------------------------------------------------- the supplier's document set for its own bank
  await go(sp, `/request/?t=${o.supTok}`);
  const setBtn = sp.getByRole("link", { name: "Make a set" });
  if (await setBtn.count()) {
    await setBtn.first().click(); await sp.waitForTimeout(1800);
    const bankName = sp.locator("#bs-bank, input[id*=bank]").first();
    if (await bankName.count()) await bankName.fill("Bank of Foshan Rural Commercial, Shunde branch");
    const ref = sp.locator("#bs-ref, input[id*=ref]").first();
    if (await ref.count()) await ref.fill("FSRCB-EXP-26-0904");
    await shot(sp, "desks-bank-set");
    const make = sp.getByRole("button", { name: /Make the set|Create the set|Make a set/ });
    if (await make.count()) {
      await make.first().click(); await sp.waitForTimeout(400);
      if (await sp.getByLabel("Review and sign").count()) await F.sign(sp, f.supplier.contact);
      await sp.waitForTimeout(1500);
      const sets = await until(col, (st) => (st.bankSets ?? []).some((x) => x.shipment === id));
      const set = (sets.bankSets ?? []).find((x) => x.shipment === id);
      ok(!!set, `the supplier makes the document set for its bank (${set?.ref ?? set?.id}): each document at its version, with Sila's pre-check against the credit`);
      if (set) { const v = await k.page("verify"); await go(v, `/verify/?ref=${encodeURIComponent(set.ref ?? set.id)}`, 2000); await shot(v, "desks-bank-set-verified"); ok(/set|verified|Dasman|documents/i.test(await main(v)), "anyone can verify the set by its reference"); }
      // the set as one PDF, made by Sila from the documents' own files and kept: verifiable by its fingerprint
      const save = sp.getByRole("button", { name: /Save as PDF/ });
      if (set && await save.count()) {
        const [dl] = await Promise.all([sp.waitForEvent("download", { timeout: 60000 }).catch(() => null), save.first().click()]);
        const bytes = dl ? require("fs").readFileSync(await dl.path()) : Buffer.alloc(0);
        const sha = require("crypto").createHash("sha256").update(bytes).digest("hex");
        const v = await (await sp.request.get(`${k.B}/api/verify?q=${sha}`)).json().catch(() => ({}));
        ok(bytes.subarray(0, 5).toString() === "%PDF-" && v.by === "set" && v.set?.id === set.id, `the supplier saves the set as Sila's PDF, verifiable as ${set.id} by its SHA-256`);
      } else if (set) ok(false, `the set has no way to save it as a PDF: ${await seen(sp, 30)}`);
    } else ok(false, `no way to make the set: ${await seen(sp, 40)}`);
  } else ok(false, `the supplier's link has no document set for its bank: ${await seen(sp, 40)}`);

  // ---------------------------------------------------------------- Rawabi shares the shipping documents with Dasman Bank
  // (the bank examines them under the credit and pays in its own system; Sila carries the documents, not its decision)
  await k.shareWithBank(col, k.PW, id, { again: true, share: ["Commercial invoice", "Packing list", "Certificate of origin", "Bill of lading"] });
  if (bm?.link) {
    await go(bk, bm.link, 2000);
    const bt = await main(bk);
    ok(/Shared with you by/.test(bt) && new RegExp(f.invoiceNo).test(bt) && new RegExp(f.bl).test(bt), "Dasman Bank sees the invoice and the bill of lading Rawabi shared, on its link");
    ok(!/Record the discrepancies|Waive the discrepancies/.test(bt), "the bank's examination stays in its own system: nothing to decide in Sila");
    await shot(bk, "desks-bank-documents");
  }
  // paid at the bank, Rawabi collects the paper originals there and records them
  if (await F.press(imp, `/trade/shipment/?id=${id}`, /^Mark received$/)) {
    const got = await until(col, (st) => !!F.fileOf(st, id)?.originals?.receivedAt);
    ok(!!F.fileOf(got, id)?.originals?.receivedAt, "Rawabi collects the originals from its bank and records them received");
  } else ok(false, `Rawabi can't record the originals: ${await seen(imp, 30)}`);
  // the credit is settled: Rawabi closes the bank's space, and the bank's link shows nothing of the file any more
  if (await F.press(col, `/trade/shipment/?id=${id}#documents`, /^Close the space$/)) {
    if (bm?.link) { await go(bk, bm.link, 1800); ok(/This space is closed/.test(await main(bk)), "Rawabi closes Dasman Bank's space: its link shows nothing of the file"); }
  } else ok(false, `Rawabi can't close the bank's space: ${await seen(col, 30)}`);

  // ---------------------------------------------------------------- customs' valuation officer asks the broker; the broker answers
  await go(valuer, `/customs/pack/?id=${id}`, 2200);
  await shot(valuer, "desks-customs-pack");
  await go(valuer, `/customs/pack/?id=${id}#questions`, 2000);
  const qbox = valuer.locator("main textarea").first();
  if (await qbox.count()) {
    await qbox.fill("The desks are declared at USD 96 each. Please send the supplier's price list or the proforma that the credit was opened against.");
    await valuer.getByRole("button", { name: "Send", exact: true }).last().click(); await valuer.waitForTimeout(1200);
    await go(brk, "/broker/questions/", 1800);
    ok(/price list or the proforma/.test(await main(brk)), "the broker finds customs' question among its government questions");
    await brk.getByPlaceholder(/Answer in words/).first().fill("Proforma JX-PI-2026-0612 of 2 September quotes USD 96 per desk FOB Nansha for 120 units; it is attached to the credit at Dasman Bank and we will hand a copy at the inspection.");
    await brk.getByRole("button", { name: "Answer" }).first().click(); await brk.waitForTimeout(1200);
    const ans = await until(valuer, (st) => (F.fileOf(st, id)?.customs?.questions ?? []).some((x) => x.state === "answered"));
    ok((F.fileOf(ans, id)?.customs?.questions ?? []).some((x) => x.state === "answered" && /JX-PI-2026-0612/.test(x.answer?.text?.en ?? "")), "the broker answers; the valuation officer sees the answer");
  } else ok(false, `the valuation officer can't ask: ${await seen(valuer)}`);

  // ---------------------------------------------------------------- arrival, declared, the duty, released, collected, the container
  const sig = F.item(await k.state(col), id, "SIG");
  ok(!sig || sig.state === "checked", `the importer's signature authentication comes from its company papers (${sig ? sig.state : "not asked per file"})`);
  // the voyage, compressed: the vessel is two days out when its ETA firms up
  await go(fw, `/request/?t=${o.fwdTok}`);
  await fw.getByLabel("New arrival date").fill(day(2));
  await fw.getByRole("button", { name: /^Update$/ }).click(); await fw.waitForTimeout(1500);
  // the agent at Shuwaikh the forwarder named: the arrival notice and the delivery order, from its own link
  const named = await until(col, (st) => st.requests.some((r) => r.shipment === id && r.to === ctx.orgs.shamiya));
  const agReq = named.requests.find((r) => r.shipment === id && r.to === ctx.orgs.shamiya);
  ok(F.fileOf(named, id)?.agent === ctx.orgs.shamiya, `${f.agent.name}, from Sila's directory, is the file's shipping agent with its own link`);
  const ag = await k.page("agent");
  const an = C.certificate(null, { title: "Arrival notice", number: "SMA-AN-26-5120", date: day(0), issuer: f.agent.name, lines: ["Shuwaikh Port", "Kuwait"],
    text: `${f.vessel} voyage ${f.voyage} arrives at Shuwaikh Port. Container ${f.container} for ${C.RAWABI.name}. Charges KWD 142.750; free time until ${day(9)}; empty return by ${day(16)}.` });
  await F.onLink(ag, agReq?.token, "Arrival notice", await k.pdf("desks-arrival.pdf", an), async (p) => { await p.fill("#e-number", "SMA-AN-26-5120"); await p.fill("#n-charges", "142.75"); await p.fill("#n-free", day(9)); if (await p.locator("#n-return").count()) await p.fill("#n-return", day(16)); }, f.agent.contact);
  await until(brk, (st) => F.item(st, id, "ARRIVAL")?.state === "checked");
  if (await F.press(brk, `/broker/file/?id=${id}`, /Mark as paid/)) { const pd = await until(brk, (st) => !!F.fileOf(st, id)?.port?.paidAt); ok(!!F.fileOf(pd, id)?.port?.paidAt, "the broker pays the agent's charges"); }
  else ok(false, `the broker can't mark the charges paid: ${await seen(brk, 30)}`);
  if (await F.press(brk, `/broker/file/?id=${id}`, /^Mark handed in/)) { const hi = await until(brk, (st) => !!F.fileOf(st, id)?.port?.originalAt); ok(!!F.fileOf(hi, id)?.port?.originalAt, "and hands in the original bill Rawabi collected from its bank"); }
  else ok(false, `the broker can't mark the original bill handed in: ${await seen(brk, 30)}`);
  await F.onLink(ag, agReq?.token, "Delivery order", await k.pdf("desks-do.pdf", C.certificate(null, { title: "Delivery order", number: "SMA-DO-26-5120", date: day(0), issuer: f.agent.name, lines: ["Shuwaikh Port", "Kuwait"], text: `Deliver container ${f.container} to ${C.RAWABI.name} or ${C.BROKER.name}.` })), async (p) => { await p.fill("#e-number", "SMA-DO-26-5120"); }, f.agent.contact);
  await until(col, (st) => F.item(st, id, "DO")?.state === "checked");
  await F.release(col, id, [/^Customs/]);
  const ready = await until(brk, (st) => F.fileOf(st, id)?.checklist.every((i) => i.state === "checked"), 20000);
  ok(F.fileOf(ready, id)?.checklist.every((i) => i.state === "checked"), `every document is in and checked (${F.fileOf(ready, id)?.checklist.filter((i) => i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ") || "all"})`);
  const { est } = await F.declare(clerk, brk, id, { temp: "TD-26-1015120", duty: "297.450" });
  ok(!!est, `Sila estimates the duty from the tariff: 5% on furniture (${est})`);
  await go(imp, `/trade/shipment/?id=${id}`, 2000);
  ok(/Pay the duty: KWD.297\.450/.test(await main(imp)), "the importer's next step: pay the duty MicroClear calculated");
  await imp.getByRole("button", { name: /^Mark as paid/ }).first().click(); await imp.waitForTimeout(1500);
  const paid = await until(imp, (st) => !!F.fileOf(st, id)?.declaration.duty?.paidAt);
  ok(!!F.fileOf(paid, id)?.declaration.duty?.paidAt, "the importer pays the duty on KGAC's eServices and marks it");
  await F.result(brk, id, "KW-26-1015120");
  await F.releaseGoods(brk, id);
  if (await F.press(brk, `/broker/file/?id=${id}`, /^Mark collected/)) { const cl = await until(brk, (st) => !!F.fileOf(st, id)?.port?.collectedAt); ok(!!F.fileOf(cl, id)?.port?.collectedAt, "the broker collects the goods"); }
  else ok(false, `the broker can't mark the goods collected: ${await seen(brk, 30)}`);
  if (await F.press(col, `/trade/shipment/?id=${id}`, /^Mark returned/)) {
    const fin = await until(col, (st) => !!F.fileOf(st, id)?.port?.returnedAt);
    ok(!!F.fileOf(fin, id)?.port?.returnedAt, `the empty container is returned: ${id} is done`);
  } else ok(false, `no way to mark the container returned: ${await seen(col, 30)}`);
  await go(col, `/trade/shipment/?id=${id}`, 2000);
  await shot(col, "desks-done");
  void [B];
});
