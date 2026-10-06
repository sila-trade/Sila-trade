// Every kind of party, one import by air paid against documents, from an empty database: wireless routers from China
// to Kuwait International Airport, a documentary collection through Burgan Bank. The forwarder issues the house air
// waybill from its link; the importer shares the documents with its bank by link, which presents them outside Sila; the broker files and
// records the release. BASE=http://localhost:8080 node tests/e2e-live/everyone-air.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, day, openOnLink, send, release } = t;
  const { adm, pai, brk, clerk, imp, col, officer, desk, brokerOrg } = await parties(t);
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Shenzhen Linkwave Networks Co., Ltd."); await col.fill("#new-email", "trade@linkwave.example"); await col.selectOption("#new-country", "CN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["851762200004"]); // routers, in Kuwait's tariff
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Air$/ }).click();
  await col.getByRole("button", { name: /^FCA|^EXW|^FOB/ }).first().click().catch(() => {});
  await col.getByRole("button", { name: /Cash against documents/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickPlace(col, "Shenzhen"); await col.fill("#etd", day(1)); await col.fill("#eta", day(2));
  await col.selectOption("#forwarder", "__new");
  await col.fill("#fwd-name", "Pearl River Air Logistics"); await col.fill("#fwd-email", "air@pearlriver.example"); await col.selectOption("#fwd-country", "CN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.filter((r) => r.shipment === fileId).length >= 2);
  const s0 = opened.shipments.find((x) => x.id === fileId);
  ok(s0?.mode === "air" && s0?.payment === "cad" && s0?.post === "airport", `the colleague opens the file (${fileId}): by air to the airport, paid cash against documents (${s0?.mode}, ${s0?.payment}, ${s0?.post})`);
  console.error(JSON.stringify({ checklist: s0.checklist.map((i) => `${i.type}:${i.state}:${opened.orgs[i.owner]?.short.en}`), agent: s0.agent, requests: opened.requests.filter((r) => r.shipment === fileId).map((r) => `${opened.orgs[r.to]?.short.en}:${r.keys}`) }));
  await col.screenshot({ path: `${t.OUT}/air-1-file.png`, fullPage: true });
  const orgNamed = (n) => Object.values(opened.orgs).find((o) => o.name.en.startsWith(n));
  const sup = orgNamed("Shenzhen Linkwave"), fwd = orgNamed("Pearl River Air");
  const tok = (org) => opened.requests.find((r) => r.shipment === fileId && r.to === org?.id)?.token;

  // ================================================================ the supplier's documents, from its link
  const sp = await page("supplier"); sp.link = tok(sup);
  const docOnLink = async (name, fill) => {
    if (!(await openOnLink(sp, tok(sup), name))) return ok(false, `the supplier's link has no ${name.toLowerCase()} to upload`);
    await fill();
    return ok(await send(sp, "Chen Hao", name), `the supplier sends the ${name.toLowerCase()}, signed`);
  };
  await docOnLink("Commercial invoice", async () => {
    await sp.fill("#e-number", "LW-INV-26-2210"); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-desc", "Wi-Fi 6 routers, model LW-AX3000"); await sp.fill("#l0-hs", "851762200004"); await sp.fill("#l0-qty", "1200"); await sp.fill("#l0-unitPrice", "38.50");
    if (await sp.locator("#l0-model").count()) await sp.fill("#l0-model", "LW-AX3000");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("CN");
  });
  await docOnLink("Packing list", async () => {
    await sp.fill("#e-number", "LW-PL-26-2210"); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-packages", "100"); await sp.fill("#l0-netKg", "780"); await sp.fill("#l0-grossKg", "1040");
  });
  await docOnLink("Certificate of origin", async () => {
    await sp.fill("#e-number", "CCPIT-SZ-26-90314");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "CCPIT Shenzhen");
  });
  const afterInv = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.type === "INV" && i.state === "checked"));
  const s1 = afterInv.shipments.find((x) => x.id === fileId);
  ok(["KTIR", "COC", "TYPE", "AGENCY"].every((ty) => s1.checklist.some((i) => i.type === ty)), "the routers' tariff line brings in PAI's conformity (inspection report, certificate), CITRA's type approval and the Ministry of Information's approval");
  const inv = afterInv.docs[s1.checklist.find((i) => i.type === "INV")?.doc];
  ok(inv?.total === 46200, `the invoice states the amount the collection is for (${inv?.currency} ${inv?.total})`);
  await docOnLink("Technical inspection report", async () => {
    await sp.fill("#e-number", "SGS-SZ-26-77120"); await sp.fill("#e-body", "SGS-CSTC Standards Technical Services, Shenzhen"); await sp.fill("#e-date", day(0)); await sp.fill("#e-validUntil", day(365));
    if (await sp.locator("#e-inspectedAt").count()) await sp.fill("#e-inspectedAt", day(-1));
    await sp.fill("#e-ter", "TER-SGS-26-55180"); await sp.fill("#e-ter-tested", day(-200));
  });

  // ================================================================ the forwarder's house air waybill, from its link
  const fw = await page("forwarder"); fw.link = tok(fwd);
  if (await openOnLink(fw, tok(fwd), "Air waybill")) {
    await fw.fill("#e-number", "PRA-HAWB-260412"); if (await fw.locator("#e-flight").count()) await fw.fill("#e-flight", "EK 9845");
    if (await fw.locator("#e-date").count()) await fw.fill("#e-date", day(1));
    if (await fw.locator("#l0-packages").count()) { await fw.fill("#l0-packages", "100"); await fw.fill("#l0-grossKg", "1040"); }
    ok(await send(fw, "Li Wen", "the air waybill"), "the forwarder sends the house air waybill, signed");
  } else ok(false, `the forwarder's link has no air waybill: ${(await main(fw)).split("\n").slice(0, 30).join(" / ")}`);
  const aw = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "AWB")?.state === "checked");
  const s2 = aw.shipments.find((x) => x.id === fileId);
  ok(s2.checklist.find((i) => i.type === "AWB")?.state === "checked" && s2.checklist.find((i) => i.type === "DO")?.owner === brokerOrg.id, "the air waybill is in; the broker collects the delivery order at the airport cargo terminal");

  // ================================================================ the collection: the importer shares the documents with its bank by link
  // (the bank presents them and hands them over against payment in its own system: Sila carries the documents, not the decision)
  await t.shareWithBank(col, PW.colleague, fileId, { name: "Burgan Bank", email: "tradefinance@burgan.example", share: ["Commercial invoice", "Packing list", "Certificate of origin", "Air waybill"] });
  let bankUrl; for (let i = 0; i < 20 && !bankUrl; i++) { bankUrl = await t.mailTo("tradefinance@burgan.example"); if (!bankUrl) await col.waitForTimeout(500); }
  ok(!!bankUrl, "Sila e-mails the bank its link to the documents the importer shared");
  const bk = await page("bank"); bk.link = bankUrl ? new URL(t.local(bankUrl)).searchParams.get("t") : undefined;
  if (bankUrl) {
    await bk.goto(t.local(bankUrl)); await bk.waitForTimeout(2000);
    const bt = await main(bk);
    ok(/Shared with you by/.test(bt) && /LW-INV-26-2210/.test(bt) && /PRA-HAWB-260412/.test(bt), "the bank sees the invoice and the air waybill the importer shared, on its link");
    ok(!/The documents comply|Record the discrepancies/.test(bt), "a collection: the bank only sees the documents, it examines nothing in Sila");
    await bk.screenshot({ path: `${t.OUT}/air-bank.png`, fullPage: true });
  }
  const s3 = (await t.state(col)).shipments.find((x) => x.id === fileId);

  // ================================================================ PAI checks the conformity documents and plans; the approvals come in
  // what the supplier and the forwarder sent reaches the importer first: released to the broker, customs and PAI
  await release(col, PW.colleague, fileId, [/^Customs/, /^PAI$/]);
  const rel1 = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.filter((i) => i.held).length === 0 && Object.values(st.docs).some((d) => d.type === "INV" && d.shipment === fileId));
  ok(!!rel1 && Object.values(rel1.docs).some((d) => d.type === "AWB" && d.shipment === fileId), "the importer's colleague releases what came in to the broker, customs and PAI, signed");
  await pai.goto(`${B}/agency/file/?id=${fileId}`); await pai.waitForTimeout(2000);
  const checkDocs = pai.getByRole("button", { name: /Mark documents checked/ });
  if (await checkDocs.count() && await checkDocs.isEnabled()) { await checkDocs.click(); await pai.waitForTimeout(400); await signHere(pai, PW.pai); }
  else ok(false, `PAI can't mark the documents checked: ${(await main(pai)).split("\n").slice(0, 40).join(" / ")}`);
  await pai.goto(`${B}/agency/file/?id=${fileId}`); await pai.waitForTimeout(1800);
  const docsOnly = pai.locator("label").filter({ hasText: /Clearance on the inspection report/ }).first();
  if (await docsOnly.count()) await docsOnly.click();
  await pai.getByRole("button", { name: /Save the plan/ }).click().catch(() => {}); await pai.waitForTimeout(1500);
  const paiSide = (await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.agencies?.pai?.plan)).shipments.find((x) => x.id === fileId)?.agencies?.pai;
  ok(!!paiSide?.checked && paiSide?.plan?.path === "documents", `PAI checks the documents (signed) and plans clearance on the inspection report (${paiSide?.plan?.path})`);

  const submitOwn = async (who, pw, base, name, fill) => {
    await who.goto("about:blank"); await who.goto(`${B}${base}?id=${fileId}#documents`); await who.waitForTimeout(1800);
    const row = who.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Submit|Send a correction|Upload)$/ });
    if (!(await row.count())) return ok(false, `${name}: no way to submit it on the file (${base}): ${(await who.locator("main li").allInnerTexts()).map((x) => x.split("\n")[0]).join(" / ")}`);
    await row.first().click(); await who.waitForTimeout(500);
    await who.locator("input[type=file]").first().setInputFiles(t.file(`${name.replace(/\W+/g, "-")}.pdf`, name)); await who.waitForTimeout(1500);
    await fill(who);
    return ok(await send(who, pw, name), `${base.startsWith("/broker") ? "the broker" : "the importer"} submits the ${name.toLowerCase()}, signed`);
  };
  const papersFill = (number, body, valid) => async (w) => { await w.fill("#e-number", number); for (const [id, v] of [["#e-issuingBody", body], ["#e-validUntil", valid], ["#e-date", day(0)]]) if (await w.locator(id).count()) await w.fill(id, v); };
  await submitOwn(col, PW.colleague, "/trade/shipment/", "Signature authentication", papersFill("KCCI-SA-26-55107", "Kuwait Chamber of Commerce and Industry", day(365)));
  await submitOwn(col, PW.colleague, "/trade/shipment/", "Type approval", papersFill("CITRA-TA-26-04117", "CITRA", day(700)));
  // PAI's conformity clearance comes on the declaration (core procedure.ts): nothing to upload for it yet
  await submitOwn(brk, PW.broker, "/broker/file/", "Release from the Ministry of Information", papersFill("MOI-ENG-26-3310", "Ministry of Information (engineering)", day(90)));
  await submitOwn(brk, PW.broker, "/broker/file/", "Delivery order", papersFill("KWI-DO-26-88214", "Kuwait airport cargo terminal", day(5)));

  // the importer's own documents, released to the broker and customs (the broker's are its own)
  await release(imp, PW.imp, fileId, [/^Customs/]);
  // ================================================================ declared, checked, released, collected
  const before = (i) => i.type !== "COC";
  const ready = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.filter(before).every((i) => i.state === "checked"), 20000);
  const rs = ready.shipments.find((x) => x.id === fileId);
  ok(rs?.checklist.filter(before).every((i) => i.state === "checked"), `every document the declaration is made from is in and checked (${rs?.checklist.filter((i) => before(i) && i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ") || "all"})`);
  await clerk.goto(`${B}/broker/declaration/?id=${fileId}`); await clerk.waitForTimeout(1800);
  await clerk.getByRole("button", { name: /Prepare the declaration/ }).click().catch(() => {}); await clerk.waitForTimeout(1500);
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1800);
  await brk.getByRole("button", { name: /Approve and sign/ }).click();
  await signHere(brk, PW.broker, /Approve declaration/);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "approved");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  const est = (await main(brk)).match(/Sila's estimate: (KWD.[\d,.]+)/)?.[1];
  ok(!!est, `Sila estimates the duty from the tariff (${est})`);
  await brk.fill("#d-temp", "TD-26-0930412"); await brk.fill("#d-duty", "0");
  await brk.getByRole("button", { name: "Record the declaration" }).click(); await brk.waitForTimeout(1500);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "filed");
  // the pre-arrival desk works every post; the officer at Shuwaikh Port sees only its own
  await desk.goto(`${B}/customs/pack/?id=${fileId}`); await desk.waitForTimeout(2000);
  const pack = await main(desk);
  ok(/Routers/i.test(pack) && /TD-26-0930412/.test(pack), "customs' pre-arrival desk sees the declared air file");
  await officer.goto(`${B}/customs/pack/?id=${fileId}`); await officer.waitForTimeout(2000);
  ok(!/TD-26-0930412/.test(await main(officer)), "the officer at Shuwaikh Port doesn't: the file is the airport's");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  await brk.fill("#d-final", "KW-26-0930412");
  await brk.getByRole("button", { name: "Record the result" }).click(); await brk.waitForTimeout(1500);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "audited");
  // PAI records its outcome once the goods are here
  await pai.goto(`${B}/agency/file/?id=${fileId}`); await pai.waitForTimeout(1800);
  const conform = pai.locator("label").filter({ has: pai.locator("input[name=outcome]") }).first();
  if (await conform.count()) { await conform.click(); await pai.fill("#out-ref", "KUCAS-REL-26-0412"); await pai.getByRole("button", { name: "Record the outcome" }).click(); await pai.waitForTimeout(1500); }
  else ok(false, `PAI can't record its outcome: ${(await main(pai)).split("\n").slice(0, 30).join(" / ")}`);
  const cleared = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "COC")?.state === "checked");
  const coc = cleared.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "COC");
  ok(coc?.state === "checked" && cleared.docs[coc.doc]?.number === "KUCAS-REL-26-0412", `PAI's release on the declaration is the certificate on the file (${coc?.state})`);
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  const relBtn = brk.getByRole("button", { name: "Record the release" });
  if (await relBtn.isEnabled()) { await relBtn.click(); await brk.waitForTimeout(1500); }
  else ok(false, `the broker can't record the release: ${(await main(brk)).split("\n").slice(-12).join(" / ")}`);
  const relSt = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "released");
  ok(relSt.shipments.find((x) => x.id === fileId)?.declaration.state === "released", "released (recorded from MicroClear)");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const collect = brk.getByRole("button", { name: /^Mark collected/ });
  await collect.first().waitFor({ timeout: 10000 }).catch(() => {});
  if (await collect.count()) { await collect.first().click(); await brk.waitForTimeout(1500); }
  const done = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.port?.collectedAt);
  ok(!!done.shipments.find((x) => x.id === fileId)?.port?.collectedAt, "the broker collects the goods from the airport cargo terminal: done");
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  await col.screenshot({ path: `${t.OUT}/air-2-done.png`, fullPage: true });
  ok(/Collected on/.test(await main(col)) && !/container/i.test((await main(col)).split("How this import goes")[0]), "by air: collected, no container to return");


  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
