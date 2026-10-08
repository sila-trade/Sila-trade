// Every kind of party, one import from start to end, from an empty database (parties.cjs brings everyone in). The
// importer's colleague opens a sea file paid by letter of credit, with a supplier and a forwarder abroad, neither on
// Sila. The supplier sends its documents; the forwarder drafts the house bill in Sila, the supplier approves it, and it
// is issued on paper (a credit's bill travels through the banks); the importer asks its bank for the credit through a
// link, the bank uploads it there, and the importer shares the shipping documents with it; PAI checks and plans before
// arrival; the forwarder, as the agent at Shuwaikh, sends its
// arrival notice and the delivery order; the clerk prepares and the licensed broker approves and files the
// declaration; customs sees it; the duty is paid, the goods released and collected. Each party works on its own screens.
// BASE=http://localhost:8080 node tests/e2e-live/everyone.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

const kwd = (iso) => (iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(iso)) : "");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, signIn, accept, register, papers, day, release, state } = t;
  const { adm, head, desk, officer, pai, pafn, brk, clerk, imp, col, brokerOrg } = await parties(t);
  await adm.screenshot({ path: `${t.OUT}/everyone-1-people.png`, fullPage: true });

  // ================================================================ Part 2: the file, and the supplier's documents
  // the colleague opens it: LED panels from China by sea, paid by letter of credit, with a forwarder booked
  const { openOnLink, send } = t;
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Ningbo Brightway Lighting Co., Ltd."); await col.fill("#new-email", "export@brightway.example"); await col.selectOption("#new-country", "CN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["940542000000"]); // LED luminaires
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.getByRole("button", { name: /^FOB/ }).click().catch(() => {});
  await col.getByRole("button", { name: /Letter of credit/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.selectOption("#post", "shuwaikh");
  await col.selectOption("#forwarder", "__new");
  await col.fill("#fwd-name", "Ningbo Ocean Link Logistics"); await col.fill("#fwd-email", "ops@oceanlink.example"); await col.selectOption("#fwd-country", "CN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  await t.setDates(col, day(0), day(14));
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.filter((r) => r.shipment === fileId).length >= 2);
  const s0 = opened.shipments.find((x) => x.id === fileId);
  const orgNamed = (n) => Object.values(opened.orgs).find((o) => o.name.en.startsWith(n));
  const sup = orgNamed("Ningbo Brightway"), fwd = orgNamed("Ningbo Ocean Link");
  const tok = (org) => opened.requests.find((r) => r.shipment === fileId && r.to === org?.id)?.token;
  ok(/^SF-\d{2}-\d{5}$/.test(fileId ?? "") && s0?.payment === "lc" && s0?.checklist.some((i) => i.type === "LC" && i.owner === s0.importer) && s0?.forwarder === fwd?.id, `the colleague opens the file (${fileId}): paid by letter of credit, the credit on the importer's checklist, the forwarder named`);
  ok(!!tok(sup) && !!tok(fwd), "the supplier and the forwarder each get their own request link");
  await col.screenshot({ path: `${t.OUT}/everyone-2-file.png`, fullPage: true });

  // the importer asks its bank for the credit, through a link: Sila e-mails Burgan Bank, which uploads it there
  await t.shareWithBank(col, PW.colleague, fileId, { name: "Burgan Bank", email: "tradefinance@burgan.example", ask: ["Letter of credit"] });
  let bankUrl; for (let i = 0; i < 20 && !bankUrl; i++) { bankUrl = await t.mailTo("tradefinance@burgan.example"); if (!bankUrl) await col.waitForTimeout(500); }
  ok(!!bankUrl, "Sila e-mails the bank its link");
  const bk = await page("bank"); bk.link = bankUrl ? new URL(t.local(bankUrl)).searchParams.get("t") : undefined;
  if (bk.link) await t.creditOnLink(bk, bk.link, "Hamad Al-Ghanim", { number: "BB-ILC-26-004417", date: day(-2), bank: "Burgan Bank K.P.S.C.", currency: "USD", amount: 23520, latest: day(10), expiry: day(30),
    calls: ["Commercial invoice", "Packing list", "Certificate of origin", "Bill of lading"] });
  const credited = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "LC")?.doc);
  const lcDoc = credited.docs[credited.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "LC")?.doc];
  const bank = Object.values(credited.orgs).find((o) => o.kind === "bank" && o.email === "tradefinance@burgan.example");
  ok(lcDoc?.number === "BB-ILC-26-004417" && lcDoc?.total === 23520 && !!lcDoc?.validUntil && lcDoc?.calls?.length === 4 && lcDoc?.submittedBy === bank?.id, `the bank uploads the credit from its link: ${lcDoc?.number} for ${lcDoc?.currency} ${lcDoc?.total}, the four documents it calls for`);
  await bk.screenshot({ path: `${t.OUT}/everyone-2b-bank.png`, fullPage: true });

  // the supplier's documents, from its link, signed with its name
  const sp = await page("supplier"); sp.link = tok(sup);
  if (await openOnLink(sp, tok(sup), "Commercial invoice")) {
    await sp.fill("#e-number", "BW-INV-26-0117"); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-desc", "LED panel lights 600x600 mm, 40 W"); await sp.fill("#l0-hs", "940542000000"); await sp.fill("#l0-qty", "2400"); await sp.fill("#l0-unitPrice", "9.80");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("CN").catch(() => sp.fill("#l0-origin", "CN"));
    ok(await send(sp, "Wang Lei", "the invoice"), "the supplier sends the commercial invoice");
  } else ok(false, "the supplier's link has no invoice to upload");
  if (await openOnLink(sp, tok(sup), "Packing list")) {
    await sp.fill("#e-number", "BW-PL-26-0117"); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-packages", "240"); await sp.fill("#l0-netKg", "6240"); await sp.fill("#l0-grossKg", "6860");
    ok(await send(sp, "Wang Lei", "the packing list"), "the packing list");
  } else ok(false, "the supplier's link has no packing list to upload");
  if (await openOnLink(sp, tok(sup), "Certificate of origin")) {
    await sp.fill("#e-number", "CCPIT-NB-26-77310");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "CCPIT Ningbo");
    ok(await send(sp, "Wang Lei", "the certificate of origin"), "the certificate of origin");
  } else ok(false, "the supplier's link has no certificate of origin to upload");
  if (await openOnLink(sp, tok(sup), "Technical inspection report")) {
    await sp.fill("#e-number", "KTIR-26-118204"); await sp.fill("#e-body", "Intertek Testing Services Shanghai"); await sp.fill("#e-date", day(0)); await sp.fill("#e-validUntil", day(365));
    if (await sp.locator("#e-inspectedAt").count()) await sp.fill("#e-inspectedAt", day(-2));
    await sp.fill("#e-ter", "TER-ITS-SH-26-30981"); await sp.fill("#e-ter-tested", day(-120));
    ok(await send(sp, "Wang Lei", "the inspection report"), "and the KUCAS inspection report");
  } else ok(false, "the supplier's link has no inspection report to upload");
  const sent = await until(col, (st) => ["BW-INV-26-0117", "BW-PL-26-0117", "CCPIT-NB-26-77310", "KTIR-26-118204"].every((n) => Object.values(st.docs).some((d) => d.number === n)));
  const s1 = sent.shipments.find((x) => x.id === fileId);
  ok(["INV", "PL", "COO", "KTIR"].every((ty) => s1.checklist.find((i) => i.type === ty)?.state === "checked"), `the supplier's four documents are in and checked (${s1.checklist.filter((i) => ["INV", "PL", "COO", "KTIR"].includes(i.type)).map((i) => `${i.type} ${i.state}`).join(", ")})`);
  // they reach the importer first (docs/adr/0014): the broker, customs and PAI see them once the importer releases them
  const supplierDocs = ["BW-INV-26-0117", "BW-PL-26-0117", "CCPIT-NB-26-77310", "KTIR-26-118204"];
  const brk0 = await state(brk);
  ok(!supplierDocs.some((n) => Object.values(brk0?.docs ?? {}).some((d) => d.number === n)) && brk0?.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "INV")?.held, "the broker doesn't see them yet: they are with the importer");
  await release(col, PW.colleague, fileId, [/^Customs/, /^PAI$/]);
  const rel1 = await until(brk, (st) => supplierDocs.every((n) => Object.values(st.docs).some((d) => d.number === n)));
  ok(supplierDocs.every((n) => Object.values(rel1.docs).some((d) => d.number === n)), "the importer's colleague releases them to the broker, customs at Shuwaikh and PAI, signed; the broker sees them");

  // ================================================================ Part 3: the forwarder issues the bill of lading in Sila
  const fw = await page("forwarder"); fw.link = tok(fwd);
  await fw.goto(`${B}/request/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  await fw.getByRole("link", { name: "Issue the bill of lading" }).click(); await fw.waitForURL(/request\/bl/); await fw.waitForTimeout(1200);
  const fill = await fw.getByRole("button", { name: /Fill in the form/ });
  if (await fill.count()) { await fill.click(); await fw.waitForTimeout(500); }
  // consolidated cargo from the freight station: the forwarder says it is part of a shared container
  const sharedBox = fw.locator("label").filter({ hasText: "Part of a shared container" }).locator("input[type=checkbox]");
  if (await sharedBox.count() && !(await sharedBox.isChecked())) { await sharedBox.check(); await fw.waitForTimeout(300); }
  const blIds = await fw.locator("main input, main select, main textarea").evaluateAll((xs) => xs.map((x) => x.id).filter(Boolean));
  for (const [id, v] of [["#bl-number", "OLKNB2604417"], ["#bl-booking", "OLK-BK-260417"], ["#bl-vessel", "MSC AURORA"], ["#bl-voyage", "FA642W"], ["#bl-p0", "240"], ["#bl-w0", "6860"], ["#bl-m0", "38.1"]]) if (blIds.includes(id.slice(1))) await fw.fill(id, v);
  await fw.screenshot({ path: `${t.OUT}/everyone-3-bl-draft.png`, fullPage: true });
  const toCheck = fw.getByRole("button", { name: /Send to Ningbo Brightway/ });
  if (!(await toCheck.count()) || await toCheck.isDisabled()) ok(false, `the forwarder can't send the draft to the supplier: ${(await main(fw)).split("\n").slice(-6).join(" / ")} [fields: ${blIds.join(", ")}]`);
  else { await toCheck.click(); await fw.waitForTimeout(1200); ok(true, "the forwarder drafts the bill of lading in Sila and sends it to the supplier to check"); }
  // the supplier checks the draft on its link and approves it
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(sup)}`); await sp.waitForTimeout(1800);
  const approve = sp.getByRole("button", { name: "Approve the draft" });
  if (await approve.count()) { await approve.click(); await sp.waitForTimeout(1200); ok(true, "the supplier approves the draft"); }
  else ok(false, `the supplier's link has no draft to approve: ${(await main(sp)).slice(0, 300)}`);
  // a credit's bill travels on paper through the banks: the forwarder issues it on paper, signed
  await fw.goto("about:blank"); await fw.goto(`${B}/request/bl/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  const eblOff = await fw.locator("input[name=bl-kind]").first().isDisabled();
  ok(eblOff, "an eBL is off while the forwarder isn't verified on Sila (the screen says why)");
  await fw.locator("label").filter({ hasText: "Paper bill of lading" }).click();
  // a forwarder abroad names its agent at Shuwaikh, who issues the delivery order there
  await fw.selectOption("#bl-agent", "__new"); await fw.fill("#bl-agent-name", "Ocean Link Kuwait Shipping Agencies"); await fw.fill("#bl-agent-email", "do@oceanlink-kw.example");
  const issue = fw.getByRole("button", { name: /Sign and issue/ });
  if (await issue.isEnabled()) { await issue.click(); await fw.waitForTimeout(400); await signHere(fw, "Li Ming"); }
  else ok(false, `the forwarder can't issue: ${(await main(fw)).split("\n").slice(-8).join(" / ")}`);
  const issued = await until(col, (st) => { const x = st.shipments.find((y) => y.id === fileId); return x?.bl?.state === "issued" && !!x.originals && x.checklist.find((i) => i.type === "BL")?.state === "checked"; }, 30000);
  const s2 = issued.shipments.find((x) => x.id === fileId), bl = s2.bl?.doc ? issued.docs[s2.bl.doc] : undefined;
  ok(s2.bl?.kind === "paper" && bl?.number === "OLKNB2604417" && s2.originals?.how === "bank" && s2.checklist.find((i) => i.type === "BL")?.state === "checked", `the bill of lading is issued on paper, its originals through the banks (${s2.bl?.kind}, ${bl?.number}, ${s2.originals?.how}, ${s2.checklist.find((i) => i.type === "BL")?.state})`);
  await fw.screenshot({ path: `${t.OUT}/everyone-4-bl.png`, fullPage: true });

  // ================================================================ Part 4: the bank sees the shipping documents the importer shares
  await t.shareWithBank(col, PW.colleague, fileId, { again: true, share: ["Commercial invoice", "Packing list", "Certificate of origin", "Bill of lading"] });
  await bk.goto("about:blank"); await bk.goto(t.local(bankUrl)); await bk.waitForTimeout(2000);
  const bkText = await main(bk);
  ok(/Shared with you by/.test(bkText) && /BW-INV-26-0117/.test(bkText) && /OLKNB2604417/.test(bkText), "the bank sees the documents the importer shared, on its link");
  await bk.screenshot({ path: `${t.OUT}/everyone-5-bank.png`, fullPage: true });
  // the importer pays its bank under the credit outside Sila and collects the paper originals; it records them received
  await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  const received = col.getByRole("button", { name: /^Mark received$/ });
  if (await received.count()) { await received.first().click(); await col.waitForTimeout(1500); }
  else {
    await col.screenshot({ path: `${t.OUT}/everyone-originals.png`, fullPage: true });
    ok(false, `the importer can't record the originals: ${(await col.getByRole("region", { name: "Next step" }).innerText().catch(() => "")).replace(/\n+/g, " / ").slice(0, 300)}`);
  }
  const s3 = (await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.originals?.receivedAt)).shipments.find((x) => x.id === fileId);
  ok(!!s3.originals?.receivedAt, "paid under the credit at its bank: the importer has the originals");

  // ================================================================ Part 5: the importer's papers are its account's, and PAI's desk
  {
    await col.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await col.waitForTimeout(1800);
    const listed = [];
    for (const name of ["Commercial registration", "Import licence", "Signature authentication", "Chamber membership"]) if (await col.locator("main li").filter({ hasText: name }).count()) listed.push(name);
    ok(listed.length === 0, `the file asks for none of the company's papers ${listed.join(", ")}`);
  }
  // PAI's officer sees the regulated file at the desk before arrival, checks the documents and plans the check
  await pai.goto(`${B}/agency/`); await pai.waitForTimeout(1800);
  ok((await main(pai)).includes(fileId), `PAI's desk lists the file before arrival (${(await main(pai)).split("\n").slice(0, 8).join(" / ")})`);
  await pai.goto(`${B}/agency/file/?id=${fileId}`); await pai.waitForTimeout(2000);
  await pai.screenshot({ path: `${t.OUT}/everyone-7-pai.png`, fullPage: true });
  const checkDocs = pai.getByRole("button", { name: /Mark documents checked/ });
  if (await checkDocs.count() && await checkDocs.isEnabled()) { await checkDocs.click(); await pai.waitForTimeout(1200); }
  else ok(false, `PAI can't mark the documents checked: ${(await main(pai)).split("\n").slice(0, 40).join(" / ")}`);
  const paiChecked = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.agencies?.pai?.checked);
  ok(!!paiChecked.shipments.find((x) => x.id === fileId)?.agencies?.pai?.checked, "PAI checks the documents before arrival, signed (not a release)");
  await pai.goto(`${B}/agency/file/?id=${fileId}`); await pai.waitForTimeout(1800);
  const savePlan = pai.getByRole("button", { name: /Save the plan/ });
  if (await savePlan.count()) {
    const docsOnly = pai.locator("label").filter({ hasText: /documents/i }).first();
    if (await docsOnly.count()) await docsOnly.click();
    await savePlan.click(); await pai.waitForTimeout(1500);
  }
  const planned = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.agencies?.pai?.plan);
  ok(!!planned.shipments.find((x) => x.id === fileId)?.agencies?.pai?.plan, `PAI plans the goods' check on arrival (${planned.shipments.find((x) => x.id === fileId)?.agencies?.pai?.plan?.path})`);
  // PAI gives its conformity clearance on the declaration (core procedure.ts): the importer's row says so
  await imp.goto("about:blank"); await imp.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await imp.waitForTimeout(1800);
  const cocRow = imp.locator("li").filter({ hasText: "Certificate of conformity" }).first();
  ok(/after the declaration|once the declaration is filed/i.test(await cocRow.innerText().catch(() => "")), "the certificate of conformity says it follows the declaration");
  // the bill of lading and the signature authentication, released to the broker and customs
  await release(imp, PW.imp, fileId, [/^Customs/]);
  const rel2 = await until(brk, (st) => Object.values(st.docs).some((d) => d.number === "OLKNB2604417"));
  ok(Object.values(rel2.docs).some((d) => d.number === "OLKNB2604417"), "the importer releases the bill of lading and its own documents to the broker and customs");

  // ================================================================ Part 6: arrival, the agent's charges, the original, the delivery order
  // the agent the forwarder named at Shuwaikh issues the arrival notice and the delivery order, from its own link
  const named = await until(col, (st) => st.requests.some((r) => r.shipment === fileId && st.orgs[r.to]?.email === "do@oceanlink-kw.example"));
  const agentReq = named.requests.find((r) => r.shipment === fileId && named.orgs[r.to]?.email === "do@oceanlink-kw.example");
  ok(named.shipments.find((x) => x.id === fileId)?.agent === agentReq?.to, "the forwarder's agent at Shuwaikh is the file's shipping agent, with its own request link");
  const fwdDoc = async (name, number, extra) => {
    await fw.goto("about:blank"); await fw.goto(`${B}/request/?t=${agentReq?.token}`); await fw.waitForTimeout(1800);
    const row = fw.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Upload|Send a correction)$/ });
    if (!(await row.count())) return ok(false, `the agent's link has no ${name.toLowerCase()} to send: ${(await main(fw)).split("\n").slice(0, 30).join(" / ")}`);
    await row.first().click(); await fw.waitForTimeout(500);
    await fw.locator("input[type=file]").first().setInputFiles(t.file(`${name.replace(/\W+/g, "-")}.pdf`, name)); await fw.waitForTimeout(1500);
    await fw.fill("#e-number", number);
    if (extra) await extra();
    return ok(await send(fw, "Fahad Al-Azmi", name), `the agent sends the ${name.toLowerCase()}, signed`);
  };
  // the vessel is two days out: the forwarder updates the arrival date on its link, and everyone on the file is told
  await fw.goto("about:blank"); await fw.goto(`${B}/request/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  await fw.getByLabel("New arrival date").fill(day(2));
  await fw.getByRole("button", { name: /^Update$/ }).click(); await fw.waitForTimeout(1500);
  const moved = await until(col, (st) => kwd(st.shipments.find((x) => x.id === fileId)?.eta) === day(2));
  ok(kwd(moved.shipments.find((x) => x.id === fileId)?.eta) === day(2), "the forwarder updates the arrival date as the vessel's ETA firms up");
  await fwdDoc("Arrival notice", "OLK-AN-26-0417", async () => { await fw.fill("#n-charges", "142.75"); await fw.fill("#n-free", day(5)); if (await fw.locator("#n-return").count()) await fw.fill("#n-return", day(10)); });
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "ARRIVAL")?.state === "checked");
  // the broker's next step: pay the agent's charges, then hand in the original bill the importer collected
  await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const brkNext = await main(brk);
  ok(/Pay Ocean Link Kuwait Shipping Agencies.{0,3}charges: KWD.142\.750/.test(brkNext), "the broker's next step: pay the agent's charges from its arrival notice");
  const pay = brk.getByRole("button", { name: /Mark as paid/ });
  if (await pay.count()) { await pay.first().click(); await brk.waitForTimeout(1500); }
  await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  await brk.screenshot({ path: `${t.OUT}/everyone-6-broker-port.png`, fullPage: true });
  const handIn = brk.getByRole("button", { name: /^Mark handed in/ });
  ok(await handIn.count() > 0, "then hand in the original bill of lading the importer collected, to the agent");
  if (await handIn.count()) { await handIn.first().click(); await brk.waitForTimeout(1500); }
  const port = await until(brk, (st) => { const x = st.shipments.find((y) => y.id === fileId); return !!x?.port?.paidAt && !!x?.port?.originalAt; });
  ok(!!port.shipments.find((x) => x.id === fileId)?.port?.originalAt, "the charges are paid and the original handed in");
  await fwdDoc("Delivery order", "OLK-DO-26-0417");
  const dod = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked");
  ok(dod.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked", "the delivery order is in");
  // the importer's next step names what came in; it releases the arrival notice and the delivery order
  await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  ok(/Send 2 documents on/.test(await main(col)), `the importer's next step: send what came in on (${(await main(col)).split("\n").slice(0, 6).join(" / ")})`);
  await release(col, PW.colleague, fileId, [/^Customs/]);

  // ================================================================ Part 7: the clerk prepares, the licensed broker approves and files
  // everything the declaration is made from; PAI's clearance follows it
  const before = (i) => i.type !== "COC";
  const ready = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.filter(before).every((i) => i.state === "checked"), 20000);
  const rs = ready.shipments.find((x) => x.id === fileId);
  ok(rs?.checklist.filter(before).every((i) => i.state === "checked"), `every document the declaration is made from is in and checked (${rs?.checklist.filter((i) => before(i) && i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ") || "all"})`);
  await clerk.goto(`${B}/broker/declaration/?id=${fileId}`); await clerk.waitForTimeout(1800);
  const prep = clerk.getByRole("button", { name: /Prepare the declaration/ });
  if (await prep.count()) { await prep.click(); await clerk.waitForTimeout(1500); }
  await clerk.goto(`${B}/broker/declaration/?id=${fileId}`); await clerk.waitForTimeout(1500);
  const clerkView = await main(clerk);
  ok(/Only a licensed broker can approve it/.test(clerkView) && !(await clerk.getByRole("button", { name: /Approve and sign/ }).count()), "the clerk prepares the declaration; only a licensed broker can approve it");
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1800);
  await brk.getByRole("button", { name: /Approve and sign/ }).click();
  await signHere(brk, PW.broker, /Approve declaration/);
  const appr = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "approved");
  const d1 = appr.shipments.find((x) => x.id === fileId)?.declaration;
  ok(d1?.state === "approved" && d1.preparedBy !== d1.approvedBy, `the licensed broker approves it, signed (prepared by ${appr.people[d1?.preparedBy]?.name.en}, approved by ${appr.people[d1?.approvedBy]?.name.en})`);
  // filed in MicroClear: the temporary number and the duty MicroClear calculated
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  await brk.fill("#d-temp", "TD-26-0904417"); await brk.fill("#d-duty", "361.032");
  await brk.getByRole("button", { name: "Record the declaration" }).click(); await brk.waitForTimeout(1500);
  const filed = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "filed");
  ok(filed.shipments.find((x) => x.id === fileId)?.declaration.tempNo === "TD-26-0904417", "the broker files it in MicroClear and records the temporary number and the duty");
  await brk.screenshot({ path: `${t.OUT}/everyone-8-declaration.png`, fullPage: true });

  // ================================================================ Part 8: customs at the post, the duty, the release, collection
  for (const [who, label] of [[officer, "the officer at the post"], [desk, "the pre-arrival desk"], [head, "the head of the post"]]) {
    await who.goto(`${B}/customs/pack/?id=${fileId}`); await who.waitForTimeout(2200);
    const pack = await main(who);
    ok(/LED panel lights|Luminaires/.test(pack) && /TD-26-0904417/.test(pack), `customs sees the declared file: ${label}`);
  }
  await officer.screenshot({ path: `${t.OUT}/everyone-9-customs.png`, fullPage: true });
  // the importer pays the duty on the customs eServices and marks it here
  await imp.goto(`${B}/trade/shipment/?id=${fileId}`); await imp.waitForTimeout(1800);
  ok(/Pay the duty: KWD.361\.032/.test(await main(imp)), "the importer's next step: pay the duty MicroClear calculated");
  await imp.getByRole("button", { name: /^Mark as paid/ }).first().click(); await imp.waitForTimeout(1500);
  const paid = await until(imp, (st) => !!st.shipments.find((x) => x.id === fileId)?.declaration.duty?.paidAt);
  ok(!!paid.shipments.find((x) => x.id === fileId)?.declaration.duty?.paidAt, "the duty is paid");
  // MicroClear's result, then the release, recorded by the broker
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  await brk.fill("#d-final", "KW-26-0904417");
  await brk.getByRole("button", { name: "Record the result" }).click(); await brk.waitForTimeout(1500);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "audited");
  // PAI records its outcome from its own system once the goods are here
  await pai.goto(`${B}/agency/file/?id=${fileId}`); await pai.waitForTimeout(1800);
  const conform = pai.locator("label").filter({ has: pai.locator("input[name=outcome]") }).first();
  if (await conform.count()) { await conform.click(); await pai.fill("#out-ref", "KUCAS-REL-26-0417"); await pai.getByRole("button", { name: "Record the outcome" }).click(); await pai.waitForTimeout(1500); }
  else ok(false, `PAI can't record its outcome: ${(await main(pai)).split("\n").slice(0, 40).join(" / ")}`);
  const outcome = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.agencies?.pai?.outcome);
  ok(!!outcome.shipments.find((x) => x.id === fileId)?.agencies?.pai?.outcome, `PAI records the outcome from its system (${outcome.shipments.find((x) => x.id === fileId)?.agencies?.pai?.outcome?.kind})`);
  // PAI's own record is the conformity clearance on the file, with its reference
  const coc = outcome.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "COC");
  ok(coc?.state === "checked" && outcome.docs[coc.doc]?.number === "KUCAS-REL-26-0417", `PAI's release is the certificate on the file (${coc?.state}, ${outcome.docs[coc?.doc]?.number})`);
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  const rel = brk.getByRole("button", { name: "Record the release" });
  if (await rel.isEnabled()) { await rel.click(); await brk.waitForTimeout(1500); }
  else ok(false, `the broker can't record the release: ${(await main(brk)).split("\n").slice(-12).join(" / ")}`);
  const relSt = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "released");
  ok(relSt.shipments.find((x) => x.id === fileId)?.declaration.state === "released", "customs releases the goods (recorded from MicroClear)");
  // the goods collected from the freight station (a shared container: none to return)
  await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  ok(/Al-Waha Customs Clearance collects the goods/.test(await main(col)), "the importer sees that its broker collects the goods");
  await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const collect = brk.getByRole("button", { name: /^Mark collected/ });
  ok(await collect.count() > 0, "the broker's next step: collect the goods, before the free days run out");
  if (await collect.count()) { await collect.first().click(); await brk.waitForTimeout(1500); }
  const done = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.port?.collectedAt);
  ok(!!done.shipments.find((x) => x.id === fileId)?.port?.collectedAt, "the goods are collected");
  await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  await col.screenshot({ path: `${t.OUT}/everyone-10-done.png`, fullPage: true });
  const fin = await main(col);
  ok(/Collected on/.test(fin) && !/empty container/i.test(fin), "collected; a shared container, so nothing to return");

  module.exports.ctx = { adm, head, desk, officer, pai, pafn, brk, clerk, imp, col, sp, fw, brokerOrg, sup, fwd, bank, fileId, tok, day, main };
  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
