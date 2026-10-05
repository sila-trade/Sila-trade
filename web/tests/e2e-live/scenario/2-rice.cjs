// Stage 2, a food import by sea on open account, with an eBL: Al-Sanabel's logistics coordinator opens a file for
// basmati rice from India. The supplier and its forwarder finish sign-up from their links and Sila verifies them (and
// checks the supplier's registry and chamber). The supplier sends its documents; the importer sends the health
// certificate back once for its verification reference; PAFN asks for the residue analysis, checks the documents,
// plans samples and agrees the goods may wait in the importer's warehouse; the forwarder issues an eBL to order that
// the supplier endorses once paid and the importer surrenders for the delivery order; customs reviews it before
// arrival; the broker declares it; customs releases it into the importer's warehouse, where PAFN's lab result releases
// it; the container goes back. Messages go both ways on the file and between the broker and its client.
const { stage } = require("./kit.cjs");
const { flows } = require("./flows.cjs");
const C = require("./cast.cjs");

stage("rice", async (k) => {
  const { ok, ctx, day, until, signHere, main, go, shot, seen, mail, B } = k;
  const F = flows(k);
  const f = { ...C.RICE };
  // dates on the documents, from today in Kuwait
  const D = { inv: day(-2), pl: day(-2), coo: day(-1), hc: day(-1), phyto: day(-1), etd: day(1), eta: day(16) };
  for (const l of f.lines) { l.produced = day(l.producedDays); l.expires = day(l.expiresDays); }
  f.invoiceNo = "SAA/EXP/26-27/0418"; f.marks = "AL-SANABEL / KUWAIT / BASMATI";

  const col = await k.as(C.SANABEL.colleague.email, /\/trade\//);
  const imp = await k.as(C.SANABEL.personEmail, /\/trade\//);
  const brk = await k.as(C.BROKER.personEmail, /\/broker\//);
  const clerk = await k.as(C.BROKER.clerk.email, /\/broker\//);
  const pafn = await k.as(C.AGENCIES.pafn.email, /\/agency\//);
  const officer = await k.as(C.CUSTOMS.shuwaikhOfficer.email, /\/customs\//);
  const head = await k.as(C.CUSTOMS.shuwaikhHead.email, /\/customs\//);
  const desk = await k.as(C.CUSTOMS.desk.email, /\/customs\//);
  const adm = k.admin;

  // ---------------------------------------------------------------- the file
  const o = await F.openFile(col, f, { payment: /open account/i, category: /Food and drink/, mode: /^Sea$/, etd: D.etd, eta: D.eta, incoterm: "CFR", tag: "rice" });
  const id = o.id; ctx.rice = { id, sup: o.sup?.id, fwd: o.fwd?.id, supTok: o.supTok, fwdTok: o.fwdTok };
  ok(/^SF-\d{2}-\d{5}$/.test(id ?? "") && o.s?.payment === "open" && o.s?.post === "shuwaikh" && !!o.supTok && !!o.fwdTok, `${C.SANABEL.colleague.name} opens ${id}: ${f.goods} from India on open account to Shuwaikh, the supplier and the forwarder each on a link`);
  await shot(col, "rice-file-opened");
  // a word to the supplier on the file, before anything is sent
  await F.message(col, `/trade/shipment/?id=${id}#messages`, "Dear Rajesh, file opened for PO SAN-PO-2026-118. Please upload the invoice, packing list and certificates here; the health certificate must carry the EIC verification code.", "Shree Annapurna");

  // ---------------------------------------------------------------- the supplier and the forwarder sign up from their links; Sila checks them
  const sp = await F.claim(o.supTok, f.supplier, { title: "Certificate of incorporation", number: f.supplier.reg, date: day(-2600), issuer: "Registrar of Companies, Delhi and Haryana", place: "Ministry of Corporate Affairs, India", activity: "milling and export of rice" });
  const fw = await F.claim(o.fwdTok, f.forwarder, { title: "Certificate of incorporation", number: f.forwarder.reg, date: day(-2200), issuer: "Registrar of Companies, Mumbai", place: "Ministry of Corporate Affairs, India", activity: "freight forwarding" });
  await go(adm, "/admin/verifications/", 1500);
  await shot(adm, "rice-sila-verifications");
  for (const name of [f.supplier.name, f.forwarder.name]) {
    await go(adm, "/admin/verifications/", 1500);
    const row = adm.locator("div").filter({ has: adm.getByText(name, { exact: true }) }).filter({ has: adm.getByRole("button", { name: "Verify" }) }).last();
    if (!(await row.count())) { ok(false, `Sila has no ${name} to verify: ${await seen(adm)}`); continue; }
    await row.getByRole("button", { name: "Verify" }).click(); await adm.waitForTimeout(300);
    await adm.getByRole("button", { name: "Continue to sign" }).click();
    await signHere(adm, k.PW);
  }
  const ver = await until(col, (st) => [o.sup?.id, o.fwd?.id].every((x) => st.orgs[x]?.verified === "verified"));
  ok([o.sup?.id, o.fwd?.id].every((x) => ver.orgs[x]?.verified === "verified"), "Sila verifies the supplier and the forwarder, signed");
  // the supplier's continuous checks: its registry and its chamber, each with where it was made
  const kyb = async (check, note, activity) => {
    await go(adm, "/admin/monitoring/", 1500);
    await adm.getByRole("tab", { name: /Companies/ }).click().catch(() => {}); await adm.waitForTimeout(600);
    // the supplier's own card: the nearest block around its name that lists its checks
    const card = adm.getByText(f.supplier.name, { exact: true }).first().locator("xpath=ancestor::*[.//li][1]");
    const mark = card.locator("li").filter({ hasText: check }).getByRole("button", { name: "Mark checked" });
    if (!(await mark.count())) return ok(false, `Sila can't mark the supplier's ${check.toLowerCase()} checked: ${await seen(adm, 40)}`);
    await mark.first().click(); await adm.waitForTimeout(400);
    await adm.getByLabel("Note").fill(note);
    if (activity && (await adm.locator("#kyb-activity").count())) await adm.selectOption("#kyb-activity", activity);
    await adm.getByRole("button", { name: "Continue to sign" }).click();
    await signHere(adm, k.PW);
    const key = check === "Company registry" ? "registry" : check === "Chamber of commerce" ? "chamber" : check === "Signatory" ? "signatory" : "bank";
    const made = await until(adm, (st) => Object.values(st.orgs).find((o) => o.name.en === f.supplier.name)?.kyb?.checks[key]?.state === "ok");
    return ok(Object.values(made.orgs).find((o) => o.name.en === f.supplier.name)?.kyb?.checks[key]?.state === "ok", `Sila checks the supplier's ${check.toLowerCase()}, signed`);
  };
  await kyb("Company registry", `MCA21 master data, ${f.supplier.reg}: active, rice milling and export`, "maker");
  await kyb("Chamber of commerce", "Federation of Indian Export Organisations: RCMC 0187/2023, valid");
  await go(adm, "/admin/monitoring/", 1500); await shot(adm, "rice-sila-monitoring");

  // ---------------------------------------------------------------- the supplier's documents, printed and sent from its link
  const supTok = o.supTok;
  await go(sp, `/request/?t=${supTok}`);
  ok(/file opened for PO SAN-PO-2026-118/.test(await main(sp)), "the importer's message is on the supplier's link");
  await shot(sp, "rice-supplier-link");
  await F.onLink(sp, supTok, "Commercial invoice", await k.pdf("rice-invoice.pdf", C.invoice(f, { number: f.invoiceNo, date: D.inv, payment: "Telegraphic transfer, 30 days from B/L" })), F.invoiceFields(f, f.invoiceNo, D.inv, "USD"), f.supplier.contact);
  await F.onLink(sp, supTok, "Packing list", await k.pdf("rice-packing.pdf", C.packing(f, { number: "SAA/PL/0418", date: D.pl })), F.packingFields(f, "SAA/PL/0418", D.pl), f.supplier.contact);
  await F.onLink(sp, supTok, "Certificate of origin", await k.pdf("rice-origin.pdf", C.origin(f, { number: "EIC/COO/KNL/26/55821", date: D.coo, chamber: "Export Inspection Council of India", issuedIn: "India" })),
    async (p) => { await p.fill("#e-number", "EIC/COO/KNL/26/55821"); if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", "Export Inspection Council of India"); if (await p.locator("#e-issuedIn").count()) await p.selectOption("#e-issuedIn", "IN"); }, f.supplier.contact);
  // the health certificate, first without the code to verify it with the issuer
  const hc = (verify) => C.certificate(f, { title: "Health certificate for export of food", number: "EIC/HC/KNL/26/10944", date: D.hc, issuer: "Export Inspection Council of India", issuerColor: "#1e5a3a",
    lines: ["Ministry of Commerce and Industry, Government of India", "Export Inspection Agency, Kochi-Karnal"],
    text: `The products described were produced, processed and stored under conditions that meet the food safety requirements of India and of the importing country, were found fit for human consumption and are free from pests.${verify ? ` Verify at eic.gov.in with code ${verify}.` : ""}`, extra: [["Latest production", f.lines[0].produced]] });
  await F.onLink(sp, supTok, "Health certificate", await k.pdf("rice-health-v1.pdf", hc(null)), F.certFields("EIC/HC/KNL/26/10944", "Export Inspection Council of India", day(120), D.hc).bind(null), f.supplier.contact)
    .then(async () => { await sp.waitForTimeout(300); });
  await F.onLink(sp, supTok, "Phytosanitary certificate", await k.pdf("rice-phyto.pdf", C.certificate(f, { title: "Phytosanitary certificate", number: "PQ/MUM/26/77412", date: D.phyto, issuer: "Plant Quarantine Station, Mumbai", issuerColor: "#335c2e",
    lines: ["Directorate of Plant Protection, Quarantine and Storage", "Government of India"], text: "This is to certify that the plants or plant products described have been inspected and found free from quarantine pests, and conform with the phytosanitary requirements of the importing country." })),
    F.certFields("PQ/MUM/26/77412", "Plant Quarantine Station, Mumbai", day(60), D.phyto), f.supplier.contact);
  const sent = await until(col, (st) => ["INV", "PL", "COO", "HEALTH", "PHYTO"].every((t) => F.item(st, id, t)?.doc));
  ok(["INV", "PL", "COO", "HEALTH", "PHYTO"].every((t) => F.item(sent, id, t)?.doc), `the supplier's five documents are on the file (${["INV", "PL", "COO", "HEALTH", "PHYTO"].map((t) => `${t} ${F.item(sent, id, t)?.state}`).join(", ")})`);

  // the importer reads the health certificate and sends it back: no code to verify it with the issuer
  await go(imp, `/trade/shipment/?id=${id}#documents`, 2000);
  await shot(imp, "rice-importer-documents");
  const done = imp.getByRole("button", { name: /^Done/ });
  if (await done.count()) { await done.first().click(); await imp.waitForTimeout(400); }
  const back = imp.locator("li").filter({ hasText: "Health certificate" }).getByRole("button", { name: /Return for correction|Send back/ });
  if (await back.count()) {
    await back.first().click(); await imp.waitForTimeout(400);
    await imp.locator("[role=dialog] textarea").fill("The certificate has no EIC verification code: PAFN verifies every health certificate with the issuer. Please send the copy with the code.");
    await imp.getByRole("button", { name: "Send back" }).click(); await imp.waitForTimeout(800);
    const r = await until(col, (st) => F.item(st, id, "HEALTH")?.state === "needs_correction");
    ok(F.item(r, id, "HEALTH")?.state === "needs_correction", "the importer sends the health certificate back, with the reason");
    const m = await mail(f.supplier.email, /correct|back|Health/i);
    ok(!!m, `the supplier is e-mailed (${m?.subject ?? "no mail"})`);
    await F.onLink(sp, supTok, "Health certificate", await k.pdf("rice-health-v2.pdf", hc("EIC-HC-KNL-10944-7Q2")),
      async (p) => { await F.certFields("EIC/HC/KNL/26/10944", "Export Inspection Council of India", day(120), D.hc)(p); if (await p.locator("#e-verifyRef").count()) await p.fill("#e-verifyRef", "EIC-HC-KNL-10944-7Q2"); if (await p.locator("#e-produced").count()) await p.fill("#e-produced", f.lines[0].produced); }, f.supplier.contact);
    const fixed = await until(col, (st) => F.item(st, id, "HEALTH")?.state === "checked");
    ok(F.item(fixed, id, "HEALTH")?.state === "checked", "the supplier sends the certificate with the code; it is checked");
  } else ok(false, `the importer has no way to send the health certificate back: ${await seen(imp)}`);

  // ---------------------------------------------------------------- what came in, released to the broker, customs and PAFN
  const held = await k.state(brk);
  ok(!!F.item(held, id, "INV")?.held, "the broker doesn't see the supplier's documents yet: they reach the importer first");
  await F.release(imp, id, [/^Customs/, /^PAFN$/]);
  const rel1 = await until(brk, (st) => !F.fileOf(st, id)?.checklist.some((i) => i.held && i.doc));
  ok(!!rel1 && !F.fileOf(rel1, id)?.checklist.some((i) => i.held && i.doc), "the importer releases them to the broker, customs at Shuwaikh and PAFN, signed");

  // ---------------------------------------------------------------- PAFN before arrival: a question, the check, the plan
  await go(pafn, "/agency/", 1800);
  ok((await main(pafn)).includes(id), "PAFN's desk lists the food file before arrival");
  await shot(pafn, "rice-pafn-desk");
  await go(pafn, `/agency/file/?id=${id}#questions`, 2000);
  const q = pafn.locator("main textarea").first();
  if (await q.count()) {
    await q.fill("Please send the laboratory analysis for batch SAA-2609-B14: aflatoxin B1 and total, and pesticide residues.");
    const about = pafn.getByLabel("About");
    if (await about.count()) await about.selectOption({ label: "Certificate of analysis" }).catch(() => {});
    await pafn.getByRole("button", { name: "Send question" }).click(); await pafn.waitForTimeout(1200);
    const asked = await until(col, (st) => (F.fileOf(st, id)?.customs?.questions ?? []).some((x) => /aflatoxin/.test(x.text.en)));
    ok((F.fileOf(asked, id)?.customs?.questions ?? []).some((x) => /aflatoxin/.test(x.text.en)), "PAFN asks for the residue analysis on the file");
  } else ok(false, `PAFN has no way to ask a question: ${await seen(pafn)}`);
  const labItem = F.fileOf(await k.state(col), id)?.checklist.find((i) => i.type === "COA");
  ok(!!labItem && labItem.owner === o.sup?.id, `the question is an item on the file for the exporter, who owes the analysis (${labItem?.type} for ${labItem?.owner === o.sup?.id ? "the supplier" : labItem?.owner})`);
  if (labItem) {
    const lab = C.certificate(f, { title: "Certificate of analysis", number: "TUV-IN-26-AF-30915", date: day(-3), issuer: "Interfield Laboratories, Kochi", issuerColor: "#4b3c8f",
      lines: ["NABL accredited, ISO/IEC 17025 (TC-5219)"], text: "Aflatoxin B1: 0.6 µg/kg (limit 2). Total aflatoxins: 1.1 µg/kg (limit 4). Pesticide residues (LC-MS/MS, 210 compounds): none above 0.01 mg/kg. The sample complies.",
      table: { cols: [["Test", "l"], ["Method", "l"], ["Result", "r"], ["Limit", "r"]], rows: [["Aflatoxin B1", "AOAC 991.31", "0.6 µg/kg", "2 µg/kg"], ["Total aflatoxins", "AOAC 991.31", "1.1 µg/kg", "4 µg/kg"], ["Pesticide residues", "LC-MS/MS", "< 0.01 mg/kg", "MRL"]] } });
    const ownerIsSupplier = labItem.owner === o.sup?.id;
    if (ownerIsSupplier) await F.onLink(sp, supTok, "Certificate of analysis", await k.pdf("rice-lab.pdf", lab), F.certFields("TUV-IN-26-AF-30915", "Interfield Laboratories, Kochi", day(90), day(-3)), f.supplier.contact);
    else await F.onFile(imp, "/trade/shipment/", id, "Certificate of analysis", await k.pdf("rice-lab.pdf", lab), F.certFields("TUV-IN-26-AF-30915", "Interfield Laboratories, Kochi", day(90), day(-3)), "the importer");
    await F.release(imp, id, [/^Customs/, /^PAFN$/]);
    const answered = await until(pafn, (st) => (F.fileOf(st, id)?.customs?.questions ?? []).some((x) => /aflatoxin/.test(x.text.en) && x.state === "answered"));
    ok((F.fileOf(answered, id)?.customs?.questions ?? []).some((x) => /aflatoxin/.test(x.text.en) && x.state === "answered"), "the analysis comes in and is released to PAFN: the question is answered");
  }
  await go(pafn, `/agency/file/?id=${id}`, 2000);
  await shot(pafn, "rice-pafn-file");
  const check = pafn.getByRole("button", { name: /Mark documents checked/ });
  if (await check.count() && await check.isEnabled()) { await check.click(); await pafn.waitForTimeout(400); await signHere(pafn, k.PW); }
  else ok(false, `PAFN can't mark the documents checked: ${(await main(pafn)).split("\n").slice(0, 40).join(" / ")}`);
  await go(pafn, `/agency/file/?id=${id}`, 1800);
  const sample = pafn.locator("label").filter({ hasText: /Samples for the lab/ }).first();
  if (await sample.count()) await sample.click();
  if (await pafn.locator("#ag-day").count()) await pafn.fill("#ag-day", day(17));
  await pafn.getByRole("button", { name: /Save the plan/ }).click().catch(() => {}); await pafn.waitForTimeout(1500);
  const planned = await until(col, (st) => { const x = F.fileOf(st, id)?.agencies?.pafn; return !!x?.checked && !!x?.plan; });
  const side = F.fileOf(planned, id)?.agencies?.pafn;
  ok(!!side?.checked && side?.plan?.path === "sample", `PAFN checks the documents (signed) and plans samples for the lab (${side?.plan?.path}, expected ${side?.booked?.on?.slice(0, 10)})`);
  // the importer asks to wait for the lab in its own licensed warehouse; PAFN agrees in its system and records it
  await go(imp, `/trade/shipment/?id=${id}#customs`, 2000);
  const askWh = imp.getByRole("button", { name: /Request to wait in your warehouse/ });
  if (await askWh.count()) {
    await askWh.first().click(); await imp.waitForTimeout(400);
    await imp.fill("#rel-wh", "Al-Sanabel cold store, Sabhan, block 8, plot 112"); await imp.fill("#rel-lic", "PAFN-WH-2025-0442");
    await imp.getByRole("dialog").locator("input[type=checkbox]").check();
    await imp.getByRole("button", { name: "Send the request" }).click(); await imp.waitForTimeout(1200);
    const asked = await until(pafn, (st) => !!F.fileOf(st, id)?.agencies?.pafn?.release);
    ok(!!F.fileOf(asked, id)?.agencies?.pafn?.release, "the importer asks PAFN to let the goods wait for the lab in its licensed warehouse");
    await go(pafn, `/agency/file/?id=${id}`, 1800);
    await pafn.locator("label").filter({ hasText: /^Agreed/ }).first().click();
    await pafn.fill("#rel-ref", "PAFN-WR-26-3318");
    await pafn.getByRole("button", { name: "Record the decision" }).click(); await pafn.waitForTimeout(1200);
    const agreed = await until(col, (st) => !!F.fileOf(st, id)?.agencies?.pafn?.release?.answer);
    ok(F.fileOf(agreed, id)?.agencies?.pafn?.release?.answer?.agreed === true, "PAFN records its decision from its own system: agreed, with its reference");
  } else ok(false, `the importer has no way to ask for the warehouse release: ${await seen(imp, 40)}`);

  // ---------------------------------------------------------------- customs before arrival: the desk reviews it, the head assigns it
  await go(desk, "/customs/", 1800);
  await shot(desk, "rice-customs-desk");
  await go(head, `/customs/pack/?id=${id}`, 2200);
  const assign = head.locator("#assign");
  if (await assign.count()) {
    const officerId = ctx.people[C.CUSTOMS.shuwaikhOfficer.email];
    await assign.selectOption(officerId); await head.waitForTimeout(1200);
    const as = await until(officer, (st) => F.fileOf(st, id)?.customs?.assignee === officerId);
    ok(F.fileOf(as, id)?.customs?.assignee === officerId, "the head of the post assigns the file to an officer");
  } else ok(false, `the head can't assign the file: ${await seen(head)}`);
  await go(officer, `/customs/pack/?id=${id}`, 2200);
  await shot(officer, "rice-customs-pack");
  ok(/Basmati rice/.test(await main(officer)), "the officer opens the shared file before arrival (the importer sees the visit)");
  const review = officer.getByRole("button", { name: /Mark reviewed|Review before arrival|Reviewed/ });
  if (await review.count()) {
    await review.first().click(); await officer.waitForTimeout(400);
    await signHere(officer, k.PW, /Sign review/);
    const rv = await until(col, (st) => !!F.fileOf(st, id)?.customs?.reviewed);
    ok(!!F.fileOf(rv, id)?.customs?.reviewed, "the officer marks it reviewed before arrival, signed; the importer is told");
  } else ok(false, `the officer can't mark it reviewed: ${await seen(officer)}`);

  // ---------------------------------------------------------------- the eBL: drafted, approved, issued to order, endorsed when paid
  const fwTok = o.fwdTok;
  await go(fw, `/request/?t=${fwTok}`);
  await fw.getByRole("link", { name: "Issue the bill of lading" }).click(); await fw.waitForURL(/request\/bl/); await fw.waitForTimeout(1200);
  const fillForm = fw.getByRole("button", { name: /Fill in the form/ });
  if (await fillForm.count()) { await fillForm.click(); await fw.waitForTimeout(500); }
  const sharedBox = fw.locator("label").filter({ hasText: "Part of a shared container" }).locator("input[type=checkbox]");
  if (await sharedBox.count() && await sharedBox.isChecked()) { await sharedBox.uncheck(); await fw.waitForTimeout(300); }
  // the form states no container until someone does (the packing list may): the forwarder adds its own
  if (!(await fw.locator("#bl-c0").count())) { await fw.getByRole("button", { name: "Add a container" }).click().catch(() => {}); await fw.waitForTimeout(300); }
  const ids = await fw.locator("main input, main select, main textarea").evaluateAll((xs) => xs.map((x) => x.id).filter(Boolean));
  for (const [sel, v] of [["#bl-number", f.bl], ["#bl-booking", f.booking], ["#bl-vessel", f.vessel], ["#bl-voyage", f.voyage], ["#bl-p0", "960"], ["#bl-w0", "24288"], ["#bl-m0", "28.4"], ["#bl-c0", f.container], ["#bl-s0", f.seal], ["#bl-marks", f.marks]]) if (ids.includes(sel.slice(1))) await fw.fill(sel, v);
  await shot(fw, "rice-bl-draft");
  await fw.getByRole("button", { name: /Send to Shree Annapurna/ }).click(); await fw.waitForTimeout(1500);
  await go(sp, `/request/?t=${supTok}`);
  await sp.getByRole("button", { name: "Approve the draft" }).click(); await sp.waitForTimeout(1200);
  await go(fw, `/request/bl/?t=${fwTok}`);
  await fw.locator("label").filter({ hasText: "eBL to order" }).click();
  const terms = fw.getByText("We accept Sila's eBL terms", { exact: false });
  if (await terms.count()) await terms.first().click();
  await fw.getByRole("button", { name: /Sign and issue/ }).click(); await fw.waitForTimeout(400);
  await F.sign(fw, f.forwarder.contact);
  const issued = await until(col, (st) => Object.values(st.docs).some((d) => d.ebl && d.number === f.bl), 20000);
  const ebl = Object.values(issued.docs).find((d) => d.ebl && d.number === f.bl);
  ok(ebl?.ebl?.state === "active" && ebl.ebl.holder === o.sup?.id, `the forwarder issues the eBL ${f.bl} to order, signed; the supplier holds title`);
  await shot(fw, "rice-ebl-issued");
  // the public eBL page and the verifier: anyone can check it by its number
  const pub = await k.page("public");
  await go(pub, "/verify/", 1500);
  await pub.locator("main input").first().fill(f.bl); await pub.keyboard.press("Enter"); await pub.waitForTimeout(2500);
  ok(/Found on Sila[\s\S]*WCFF2609881[\s\S]*Westcoast Freight Forwarders[\s\S]*held by\s+Shree Annapurna/.test(await main(pub)), `anyone can look the eBL up by its number: who issued it and who holds it (${(await main(pub)).match(/held by\s+[^\n]+/)?.[0] ?? "not found"})`);
  await shot(pub, "rice-ebl-public");
  // paid by transfer: the supplier endorses the eBL to the importer
  await go(sp, `/request/?t=${supTok}`);
  const sTerms = sp.getByText("We accept Sila's eBL terms", { exact: false });
  if (await sTerms.count()) await sTerms.first().click();
  await sp.getByRole("button", { name: /^Transfer to Al-Sanabel/ }).click(); await sp.waitForTimeout(400);
  await F.sign(sp, f.supplier.contact);
  const endorsed = await until(col, (st) => Object.values(st.docs).find((d) => d.number === f.bl)?.ebl?.holder === F.fileOf(st, id)?.importer, 20000);
  ok(Object.values(endorsed.docs).find((d) => d.number === f.bl)?.ebl?.holder === F.fileOf(endorsed, id)?.importer, "once paid, the supplier endorses the eBL to Al-Sanabel, signed: title passes");

  // ---------------------------------------------------------------- the importer's own, the broker's approvals, messages
  // the importer's signature authentication is its company paper, kept once and used on every file
  const sig = F.item(await k.state(col), id, "SIG");
  ok(!sig || sig.state === "checked", `the importer's signature authentication comes from its company papers (${sig ? sig.state : "not asked per file"})`);
  const paafItem = F.item(await k.state(brk), id, "PAAF");
  if (paafItem) await F.onFile(brk, "/broker/file/", id, paafItem.label?.en ?? "Agriculture permit (PAAF)", await k.pdf("rice-paaf.pdf", C.kuwaitPaper(C.SANABEL, { title: "Agricultural import permit", titleAr: "إذن استيراد زراعي", number: "PAAF-PR-26-30417", date: day(0), validUntil: day(30), issuer: "Public Authority for Agriculture Affairs and Fish Resources", issuerAr: "الهيئة العامة لشؤون الزراعة والثروة السمكية", text: "Permission to import 24,000 kg of milled rice from India, subject to phytosanitary inspection on arrival.", textAr: "يسمح باستيراد الأرز المضروب من الهند." })),
    F.certFields("PAAF-PR-26-30417", "PAAF, plant resources", day(30), day(0)), "the broker");
  // the broker applies to PAFN for the food release in PAFN's system and notes it here
  const applied = await F.press(brk, `/broker/file/?id=${id}`, "Apply and track it");
  if (applied) {
    await brk.getByLabel("Application reference").fill("PAFN-IMP-26-60412");
    await brk.getByRole("button", { name: "Mark applied" }).click(); await brk.waitForTimeout(1500);
    const ap = await until(brk, (st) => !!F.item(st, id, "FOOD")?.progress);
    ok(F.item(ap, id, "FOOD")?.progress?.ref === "PAFN-IMP-26-60412", "the broker applies to PAFN for the food release and notes the reference");
  } else ok(false, `the broker has no way to track PAFN's release: ${await seen(brk, 40)}`);
  // the broker confirms the tariff codes it will declare
  await go(brk, `/broker/file/?id=${id}#goods`, 2000);
  const confirm = brk.getByRole("button", { name: /Confirm the codes/ });
  if (await confirm.count() && await confirm.first().isEnabled()) {
    await confirm.first().click(); await brk.waitForTimeout(1200);
    const cc = await until(brk, (st) => !!F.fileOf(st, id)?.codes);
    ok(!!F.fileOf(cc, id)?.codes, "the broker confirms the 12-digit codes it will declare");
  } else ok(false, `the broker can't confirm the codes: ${await seen(brk, 30)}`);
  await shot(brk, "rice-broker-goods");
  // the broker and its client talk outside any file, and on the file
  await go(brk, "/broker/messages/", 1500);
  await shot(brk, "rice-broker-messages");
  await F.message(brk, `/broker/file/?id=${id}#messages`, "Abdulaziz, PAFN has booked samples on arrival. Please keep the truck for the cold store ready; we file as soon as the delivery order is in.");
  const heard = await until(imp, (st) => st.messages.some((m) => /cold store ready/.test(m.text.en)));
  ok(heard.messages.some((m) => /cold store ready/.test(m.text.en)), "the broker's message on the file reaches the importer");
  await F.message(imp, `/trade/shipment/?id=${id}#messages`, "Thank you Hamad. The truck is booked with Gulf Cold Chain for the morning after discharge.");

  // ---------------------------------------------------------------- arrival: the date firms up, the notice, the charges, the eBL surrendered, the delivery order
  await go(fw, `/request/?t=${fwTok}`);
  // the voyage, compressed: the vessel is two days out when its ETA firms up (the arrival notice opens five days before)
  await fw.getByLabel("New arrival date").fill(day(2));
  await fw.getByRole("button", { name: /^Update$/ }).click(); await fw.waitForTimeout(1500);
  const kwd = (iso) => (iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(iso)) : "");
  const moved = await until(col, (st) => kwd(F.fileOf(st, id)?.eta) === day(2));
  ok(kwd(F.fileOf(moved, id)?.eta) === day(2), "the forwarder updates the arrival date as the vessel's ETA firms up; everyone on the file is told");
  const an = C.certificate(null, { title: "Arrival notice", number: "WCFF-AN-26-9881", date: day(0), issuer: f.forwarder.name, issuerColor: f.forwarder.color, lines: f.forwarder.addr,
    text: `${f.vessel} voyage ${f.voyage} is expected at Shuwaikh Port on ${day(2)}. Container ${f.container} (40' HC) for ${C.SANABEL.name}. Charges due before release of the delivery order: THC, documentation and port dues KWD 96.250. Free time at the port until ${day(9)}; return the empty container by ${day(16)}.`,
    table: { cols: [["Charge", "l"], ["KWD", "r"]], rows: [["Terminal handling", "62.000"], ["Documentation", "15.000"], ["Port dues", "19.250"]], foot: [{ text: "Total" }, "96.250"] } });
  await F.onLink(fw, fwTok, "Arrival notice", await k.pdf("rice-arrival.pdf", an), async (p) => { await p.fill("#e-number", "WCFF-AN-26-9881"); await p.fill("#n-charges", "96.25"); await p.fill("#n-free", day(9)); if (await p.locator("#n-return").count()) await p.fill("#n-return", day(16)); }, f.forwarder.contact);
  await until(brk, (st) => F.item(st, id, "ARRIVAL")?.state === "checked");
  if (await F.press(brk, `/broker/file/?id=${id}`, /Mark as paid/)) { const pd = await until(brk, (st) => !!F.fileOf(st, id)?.port?.paidAt); ok(!!F.fileOf(pd, id)?.port?.paidAt, "the broker pays the forwarder's charges from its arrival notice and marks it"); }
  else ok(false, `the broker can't mark the charges paid: ${await seen(brk, 30)}`);
  await F.release(col, id, [/^Customs/]);
  if (await F.press(col, `/trade/shipment/?id=${id}`, /^Surrender to Westcoast/)) {
    await signHere(col, k.PW, "Surrender for delivery");
    const gone = await until(col, (st) => Object.values(st.docs).find((d) => d.number === f.bl)?.ebl?.state !== "active", 20000);
    ok(Object.values(gone.docs).find((d) => d.number === f.bl)?.ebl?.steps.some((x) => x.kind === "surrendered"), "the importer surrenders the eBL to the forwarder for delivery, signed");
  } else ok(false, `the importer can't surrender the eBL: ${await seen(col, 30)}`);
  const dor = C.certificate(null, { title: "Delivery order", number: "WCFF-DO-26-9881", date: day(0), issuer: f.forwarder.name, issuerColor: f.forwarder.color, lines: f.forwarder.addr,
    text: `To the terminal operator, Shuwaikh Port: please deliver container ${f.container} (${f.vessel} ${f.voyage}, B/L ${f.bl}) to ${C.SANABEL.name} or their broker ${C.BROKER.name}. Charges paid; eBL surrendered.` });
  await F.onLink(fw, fwTok, "Delivery order", await k.pdf("rice-do.pdf", dor), async (p) => { await p.fill("#e-number", "WCFF-DO-26-9881"); }, f.forwarder.contact);
  await until(col, (st) => F.item(st, id, "DO")?.state === "checked");
  await F.release(col, id, [/^Customs/]);

  // ---------------------------------------------------------------- declared, released to the warehouse, PAFN's lab result, the container back
  const ready = await until(brk, (st) => F.fileOf(st, id)?.checklist.filter((i) => i.type !== "FOOD").every((i) => i.state === "checked"), 20000);
  ok(F.fileOf(ready, id)?.checklist.filter((i) => i.type !== "FOOD").every((i) => i.state === "checked"), `every document but PAFN's release is in and checked (${F.fileOf(ready, id)?.checklist.filter((i) => i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ")})`);
  // PAFN decides on the declaration (core procedure.ts): before it is filed, PAFN's screen says so and records nothing
  await go(pafn, `/agency/file/?id=${id}`, 1800);
  ok(!(await pafn.getByRole("button", { name: "Record the outcome" }).count()), "PAFN records nothing before the declaration is filed");
  await F.declare(clerk, brk, id, { temp: "TD-26-1009881", duty: 0 });
  ok(F.item(await k.state(col), id, "FOOD")?.state === "to_submit", "the declaration is filed before PAFN's release, which follows it");
  await go(brk, `/broker/declaration/?id=${id}`, 1800);
  const wco = brk.getByRole("button", { name: /WCO|Download the declaration data/ });
  if (await wco.count()) {
    const [dl] = await Promise.all([brk.waitForEvent("download", { timeout: 15000 }).catch(() => null), wco.first().click()]);
    ok(!!dl, `the broker downloads the declaration data in the WCO data model (${dl?.suggestedFilename() ?? "no file"})`);
  } else ok(false, `no WCO download on the declaration sheet: ${await seen(brk, 20)}`);
  await F.result(brk, id, "KW-26-1009881");
  // PAFN agreed the goods may wait for the lab in Al-Sanabel's licensed warehouse (temporary release, Resolution 6/2023
  // Art. 46): customs releases them there without waiting for the result, and PAFN decides on them afterwards
  await go(brk, `/broker/declaration/?id=${id}`, 1500);
  const relBtn = brk.getByRole("button", { name: "Record the release" });
  ok(await relBtn.count() > 0 && await relBtn.isEnabled() && !/PAFN hasn't released the goods yet/.test(await main(brk)), "with PAFN's warehouse agreement, customs' release doesn't wait for the lab");
  await F.releaseGoods(brk, id);
  if (await F.press(brk, `/broker/file/?id=${id}`, /^Mark collected/)) { const cl = await until(brk, (st) => !!F.fileOf(st, id)?.port?.collectedAt); ok(!!F.fileOf(cl, id)?.port?.collectedAt, "the broker collects the goods into Al-Sanabel's licensed warehouse, where they wait for the lab"); }
  else ok(false, `the broker can't mark the goods collected: ${await seen(brk, 30)}`);
  ok(F.item(await k.state(col), id, "FOOD")?.state === "to_submit", "the food release itself still waits for PAFN's lab result");
  // PAFN records the lab result decided in its own system, with its reference: that is the food release on the file
  await go(pafn, `/agency/file/?id=${id}`, 1800);
  const rel = pafn.locator("label").filter({ has: pafn.locator("input[name=outcome]") }).filter({ hasText: /^Released/ }).first();
  if (await rel.count()) { await rel.click(); await pafn.fill("#out-ref", "PAFN-LAB-26-60412"); await pafn.getByRole("button", { name: "Record the outcome" }).click(); await pafn.waitForTimeout(1500); }
  else ok(false, `PAFN can't record its lab result on goods released to the warehouse: ${(await main(pafn)).split("\n").slice(0, 40).join(" / ")}`);
  const out = await until(col, (st) => !!F.fileOf(st, id)?.agencies?.pafn?.outcome);
  ok(F.fileOf(out, id)?.agencies?.pafn?.outcome?.kind === "released", "PAFN records the lab result from its system: released");
  { const st = await k.state(brk), food = F.item(st, id, "FOOD");
    ok(food?.state === "checked" && st.docs?.[food.doc]?.number === "PAFN-LAB-26-60412", `PAFN's own record is the food release on the file, and the broker sees it without waiting for the importer (${food?.state}, ${st.docs?.[food?.doc]?.number})`); }
  if (await F.press(col, `/trade/shipment/?id=${id}`, /^Mark returned/)) {
    const fin = await until(col, (st) => !!F.fileOf(st, id)?.port?.returnedAt);
    ok(!!F.fileOf(fin, id)?.port?.returnedAt, `the empty container is returned by ${day(16)}: ${id} is done`);
  } else ok(false, `no way to mark the container returned: ${await seen(col, 30)}`);
  await go(col, `/trade/shipment/?id=${id}`, 2000);
  await shot(col, "rice-done");
  await go(col, `/trade/shipment/?id=${id}#history`, 2000);
  await shot(col, "rice-history");
  void [B];
});
