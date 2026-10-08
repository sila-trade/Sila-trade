// Every kind of party, one food import paid on open account, from an empty database: rice from India by sea. The
// supplier and its forwarder finish sign-up from their links and Sila verifies them, so the bill of lading is issued
// in Sila as an eBL to order: the supplier holds it until paid, then endorses it to the importer, whose broker
// surrenders it to the forwarder for the delivery order. PAFN checks the documents and plans its sample before
// arrival and records its result after. BASE=http://localhost:8080 node tests/e2e-live/everyone-ebl.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, day, openOnLink, send, release } = t;
  const { adm, pafn, brk, clerk, imp, col, brokerOrg } = await parties(t);

  // ================================================================ the file: rice from India, open account, a forwarder booked
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Deccan Grain Exports Pvt. Ltd."); await col.fill("#new-email", "exports@deccangrain.example"); await col.selectOption("#new-country", "IN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["100630000000"]); // milled rice
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.getByRole("button", { name: /^FOB/ }).click().catch(() => {});
  await col.getByRole("button", { name: /open account/i }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.selectOption("#post", "shuwaikh");
  await col.selectOption("#forwarder", "__new");
  await col.fill("#fwd-name", "Nhava Sheva Cargo Movers"); await col.fill("#fwd-email", "docs@nscargo.example"); await col.selectOption("#fwd-country", "IN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  await t.setDates(col, day(0), day(5));
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.filter((r) => r.shipment === fileId).length >= 2);
  const s0 = opened.shipments.find((x) => x.id === fileId);
  const orgNamed = (n) => Object.values(opened.orgs).find((o) => o.name.en.startsWith(n));
  const sup = orgNamed("Deccan Grain"), fwd = orgNamed("Nhava Sheva Cargo");
  const tok = (org) => opened.requests.find((r) => r.shipment === fileId && r.to === org?.id)?.token;
  ok(s0?.payment === "open" && s0?.forwarder === fwd?.id && !!tok(sup) && !!tok(fwd), `the colleague opens the file (${fileId}): rice from India on open account, the forwarder named`);
  console.error(JSON.stringify(s0.checklist.map((i) => `${i.type}:${i.state}:${opened.orgs[i.owner]?.short.en}`)));
  await col.screenshot({ path: `${t.OUT}/ebl-1-file.png`, fullPage: true });

  // ================================================================ the supplier and the forwarder finish sign-up from their links
  const SUP_PW = "deccan-grain-2026-x", FWD_PW = "nhava-cargo-2026-y";
  const claim = async (who, token, name, pw) => {
    const p = await page(who); p.link = token;
    await p.goto(`${B}/request/?t=${token}`); await p.waitForTimeout(1800);
    await p.getByLabel("Your name").fill(name); await p.fill("#claim-pw", pw);
    await p.getByRole("button", { name: "Create my account" }).click(); await p.waitForTimeout(2000);
    ok(/Your Sila account is set up/.test(await main(p)), `${who} finishes sign-up from its link`);
    // into its own workspace through Keycloak's sign-in, the address filled in
    await p.getByRole("link", { name: "Sign in to your workspace" }).click();
    await t.keycloak(p, null, pw); await p.waitForURL(/\/trade\//, { timeout: 20000 }); await p.waitForTimeout(800);
    // its papers: a foreign company's registry extract, from its own workspace
    await p.goto(`${B}/trade/papers/`); await p.waitForTimeout(1500);
    await p.locator("main li").filter({ hasText: "Trade-registry extract" }).getByRole("button", { name: /^Add$/ }).click(); await p.waitForTimeout(400);
    await p.locator("input[type=file]").first().setInputFiles(t.file(`extract-${name.split(" ")[0]}.pdf`)); await p.waitForTimeout(1500);
    await p.fill("#e-number", `REG-${name.split(" ")[0].toUpperCase()}-2019-4471`);
    if (await p.locator("#e-validUntil").count()) await p.fill("#e-validUntil", day(300));
    await p.getByRole("button", { name: /^Sign and add$/ }).click(); await p.waitForTimeout(400);
    await signHere(p, pw);
    // its own view now, as a company on Sila (not the link's)
    const viaLink = p.link; p.link = undefined;
    const has = await until(p, (st) => st.papers.some((x) => x.type === "EXTRACT" && st.docs[x.doc]?.file));
    ok(has.papers.some((x) => x.type === "EXTRACT" && has.docs[x.doc]?.file), `${who} uploads its registry extract, signed`);
    p.link = viaLink;
    return p;
  };
  const sp = await claim("the supplier", tok(sup), "Arvind Rao", SUP_PW);
  const fw = await claim("the forwarder", tok(fwd), "Priya Nair", FWD_PW);
  await adm.goto(`${B}/admin/verifications/`); await adm.waitForTimeout(1500);
  for (const name of ["Deccan Grain Exports Pvt. Ltd.", "Nhava Sheva Cargo Movers"]) {
    const row = adm.locator("div").filter({ has: adm.getByText(name, { exact: true }) }).filter({ has: adm.getByRole("button", { name: "Verify" }) }).last();
    if (!(await row.count())) { ok(false, `Sila's reviewer has no ${name} to verify: ${(await main(adm)).slice(0, 400)}`); continue; }
    await row.getByRole("button", { name: "Verify" }).click(); await adm.waitForTimeout(300);
    await adm.getByRole("dialog").getByRole("button").last().click(); await adm.waitForTimeout(1200);
  }
  const verified = await until(col, (st) => [sup.id, fwd.id].every((id) => st.orgs[id]?.verified === "verified"));
  ok([sup.id, fwd.id].every((id) => verified.orgs[id]?.verified === "verified"), "Sila verifies the supplier and the forwarder, signed");

  // ================================================================ the supplier's documents
  // a member of the supplier's company signs in again at Keycloak; on its link, it types the signer's name
  const sign = async (p, pw) => {
    const sd = p.getByLabel("Review and sign");
    await sd.getByText(/^(Sign in again|Your full name)$/).first().waitFor({ timeout: 10000 });
    await signHere(p, (await sd.locator("#sign-name").count()) ? "Arvind Rao" : pw);
  };
  const docOnLink = async (name, fill) => {
    if (!(await openOnLink(sp, tok(sup), name))) return ok(false, `the supplier's link has no ${name.toLowerCase()} to upload`);
    await fill();
    const b = sp.getByRole("button", { name: /Sign and (send into the file|add)/ });
    if (await b.isDisabled()) return ok(false, `${name}: can't be signed: ${(await sp.locator("[role=dialog]").innerText()).split("\n").slice(-4).join(" / ")}`);
    await b.click(); await sp.waitForTimeout(400); await sign(sp, SUP_PW);
    return ok(true, `the supplier sends the ${name.toLowerCase()}, signed`);
  };
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(sup)}`); await sp.waitForTimeout(1800);
  const asked = (await sp.locator("li").allInnerTexts()).map((x) => x.split("\n")[0]).filter(Boolean);
  ok(["Commercial invoice", "Packing list", "Certificate of origin", "Health certificate"].every((x) => asked.includes(x)), `the supplier's link asks for its invoice, packing list, certificate of origin and health certificate`);
  await docOnLink("Commercial invoice", async () => {
    await sp.fill("#e-number", "DGE-INV-26-0388"); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-desc", "Basmati rice, 1121 sella, 25 kg bags"); await sp.fill("#l0-hs", "100630000000"); await sp.fill("#l0-qty", "38000"); await sp.fill("#l0-unitPrice", "1.12");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("IN");
  });
  await docOnLink("Packing list", async () => {
    await sp.fill("#e-number", "DGE-PL-26-0388"); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-packages", "1520"); await sp.fill("#l0-netKg", "38000"); await sp.fill("#l0-grossKg", "38456");
    for (const [id, v] of [["#l0-batch", "DGE-B-2609-14"], ["#l0-produced", day(-20)], ["#l0-expires", day(700)]]) if (await sp.locator(id).count()) await sp.fill(id, v);
  });
  await docOnLink("Certificate of origin", async () => {
    await sp.fill("#e-number", "EIC-COO-26-55821");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "Export Inspection Council of India");
  });
  await docOnLink("Health certificate", async () => {
    await sp.fill("#e-number", "EIC-HC-26-10944");
    for (const [id, v] of [["#e-issuingBody", "Export Inspection Council of India"], ["#e-validUntil", day(120)], ["#e-verifyRef", "EIC-HC-26-10944"], ["#e-produced", day(-20)], ["#e-date", day(0)]]) if (await sp.locator(id).count()) await sp.fill(id, v);
  });
  // the invoice's code brings in the plant-health side too (the tariff names PAAF for rice): the phytosanitary certificate
  await docOnLink("Phytosanitary certificate", async () => {
    await sp.fill("#e-number", "PQ-MUM-26-77412");
    for (const [id, v] of [["#e-issuingBody", "Plant Quarantine Station, Mumbai"], ["#e-validUntil", day(60)], ["#e-date", day(0)]]) if (await sp.locator(id).count()) await sp.fill(id, v);
  });
  const sent = await until(col, (st) => ["PQ-MUM-26-77412", "DGE-INV-26-0388", "DGE-PL-26-0388", "EIC-COO-26-55821", "EIC-HC-26-10944"].every((n) => Object.values(st.docs).some((d) => d.number === n)));
  const s1 = sent.shipments.find((x) => x.id === fileId);
  ok(["INV", "PL", "COO", "HEALTH", "PHYTO"].every((ty) => s1.checklist.find((i) => i.type === ty)?.state === "checked"), `the supplier's five documents are in and checked (${s1.checklist.filter((i) => ["INV", "PL", "COO", "HEALTH", "PHYTO"].includes(i.type)).map((i) => `${i.type} ${i.state}`).join(", ")})`);
  ok(s1.checklist.some((i) => i.type === "PAAF" && i.owner === brokerOrg.id), "and the broker is asked for PAAF's plant-health release");

  // ================================================================ the forwarder issues the bill of lading in Sila as an eBL
  await fw.goto("about:blank"); await fw.goto(`${B}/request/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  await fw.getByRole("link", { name: "Issue the bill of lading" }).click(); await fw.waitForURL(/request\/bl/); await fw.waitForTimeout(1200);
  const fill = fw.getByRole("button", { name: /Fill in the form/ });
  if (await fill.count()) { await fill.click(); await fw.waitForTimeout(500); }
  // a full container of the supplier's own (FCL): not a share of a consolidation
  const shared = fw.locator("label").filter({ hasText: "Part of a shared container" }).locator("input[type=checkbox]");
  if (await shared.count() && await shared.isChecked()) { await shared.uncheck(); await fw.waitForTimeout(300); }
  // the form states no container until someone does: the forwarder adds its own
  if (!(await fw.locator("#bl-c0").count())) { await fw.getByRole("button", { name: "Add a container" }).click().catch(() => {}); await fw.waitForTimeout(300); }
  const blIds = await fw.locator("main input, main select, main textarea").evaluateAll((xs) => xs.map((x) => x.id).filter(Boolean));
  for (const [id, v] of [["#bl-number", "NSCM2609881"], ["#bl-booking", "NSCM-BK-9881"], ["#bl-vessel", "MAERSK KENSINGTON"], ["#bl-voyage", "641W"], ["#bl-p0", "1520"], ["#bl-w0", "38456"], ["#bl-m0", "46.2"], ["#bl-c0", "MRKU5308412"], ["#bl-s0", "IN7781204"]]) if (blIds.includes(id.slice(1))) await fw.fill(id, v);
  await fw.getByRole("button", { name: /Send to Deccan Grain/ }).click(); await fw.waitForTimeout(1500);
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(sup)}`); await sp.waitForTimeout(1800);
  await sp.getByRole("button", { name: "Approve the draft" }).click(); await sp.waitForTimeout(1200);
  await fw.goto("about:blank"); await fw.goto(`${B}/request/bl/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  ok(!(await fw.locator("input[name=bl-kind]").first().isDisabled()), "with both companies verified, an eBL can be issued (suggested for open account)");
  await fw.locator("label").filter({ hasText: "eBL to order" }).click();
  // a forwarder abroad names its agent at Shuwaikh, who issues the delivery order there
  await fw.selectOption("#bl-agent", "__new"); await fw.fill("#bl-agent-name", "Gulf Gateway Shipping Agencies"); await fw.fill("#bl-agent-email", "do@gulfgateway-kw.example");
  const terms = fw.getByText("We accept Sila's eBL terms", { exact: false });
  if (await terms.count()) await terms.first().click();
  await fw.getByRole("button", { name: /Sign and issue/ }).click(); await fw.waitForTimeout(400);
  await sign(fw, FWD_PW);
  const issued = await until(col, (st) => Object.values(st.docs).some((d) => d.ebl && d.number === "NSCM2609881"), 20000);
  const ebl = Object.values(issued.docs).find((d) => d.ebl && d.number === "NSCM2609881");
  ok(ebl?.ebl?.state === "active" && ebl.ebl.holder === sup.id, `the forwarder issues the eBL in Sila, signed; the supplier holds title (${ebl?.ebl?.holder === sup.id ? "supplier" : ebl?.ebl?.holder})`);
  await fw.screenshot({ path: `${t.OUT}/ebl-2-issued.png`, fullPage: true });

  // paid on open account: the supplier endorses the eBL to the importer from its link
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${tok(sup)}`); await sp.waitForTimeout(1800);
  const sTerms = sp.getByText("We accept Sila's eBL terms", { exact: false });
  if (await sTerms.count()) await sTerms.first().click();
  await sp.getByRole("button", { name: /^Transfer to Bayan Foods/ }).click(); await sp.waitForTimeout(400);
  await sign(sp, SUP_PW);
  const endorsed = await until(col, (st) => Object.values(st.docs).find((d) => d.number === "NSCM2609881")?.ebl?.holder !== sup.id, 20000);
  const e2 = Object.values(endorsed.docs).find((d) => d.number === "NSCM2609881");
  ok(e2?.ebl?.holder === endorsed.shipments.find((x) => x.id === fileId)?.importer && e2.ebl.steps.some((x) => x.kind === "endorsed"), "once paid, the supplier endorses the eBL to the importer, signed: title passes");
  console.error(JSON.stringify(s1.checks.filter((c) => c.state !== "pass").map((c) => `${c.key}:${c.state}:${c.detail.en}`)));

  // ================================================================ PAFN's desk before arrival; the importer's own; the releases from the agencies' systems
  // what came in, with the importer first: released to the broker, customs and PAFN, signed
  await release(col, PW.colleague, fileId, [/^Customs/, /^PAFN$/]);
  const rel1 = await until(brk, (st) => !st.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.held));
  ok(!rel1.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.held), "the importer's colleague releases the supplier's documents and the eBL to the broker, customs and PAFN");
  await pafn.goto(`${B}/agency/`); await pafn.waitForTimeout(1800);
  ok((await main(pafn)).includes(fileId), "PAFN's desk lists the food file before arrival");
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(2000);
  await pafn.screenshot({ path: `${t.OUT}/ebl-3-pafn.png`, fullPage: true });
  const checkDocs = pafn.getByRole("button", { name: /Mark documents checked/ });
  if (await checkDocs.count() && await checkDocs.isEnabled()) { await checkDocs.click(); await pafn.waitForTimeout(1200); }
  else ok(false, `PAFN can't mark the documents checked: ${(await main(pafn)).split("\n").slice(0, 40).join(" / ")}`);
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(1800);
  const sample = pafn.locator("label").filter({ hasText: /Samples for the lab/ }).first();
  if (await sample.count()) await sample.click();
  if (await pafn.locator("#ag-day").count()) await pafn.fill("#ag-day", day(6));
  await pafn.getByRole("button", { name: /Save the plan/ }).click().catch(() => {}); await pafn.waitForTimeout(1500);
  const planned = await until(col, (st) => { const x = st.shipments.find((y) => y.id === fileId); return !!x?.agencies?.pafn?.checked && !!x?.agencies?.pafn?.plan; });
  const side = planned.shipments.find((x) => x.id === fileId)?.agencies?.pafn;
  ok(!!side?.checked && side?.plan?.path === "sample", `PAFN checks the documents (signed) and plans samples for the lab, with the day expected (${side?.plan?.path}, ${side?.booked?.on?.slice(0, 10)})`);

  const submitOwn = async (who, pw, base, name, fill) => {
    await who.goto(`${B}${base}?id=${fileId}#documents`); await who.waitForTimeout(1800);
    const row = who.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Submit|Send a correction|Upload)$/ });
    if (!(await row.count())) return ok(false, `${name}: no way to submit it on the file (${base})`);
    await row.first().click(); await who.waitForTimeout(500);
    await who.locator("input[type=file]").first().setInputFiles(t.file(`${name.replace(/\W+/g, "-")}.pdf`, name)); await who.waitForTimeout(1500);
    await fill(who);
    return ok(await send(who, pw, name), `${base.startsWith("/broker") ? "the broker" : "the importer"} submits the ${name.toLowerCase()}, signed`);
  };
  // the releases are decided in PAFN's and PAAF's own systems; the broker puts each on the file with its reference
  await submitOwn(brk, PW.broker, "/broker/file/", "Agriculture permit (PAAF)", async (w) => { await w.fill("#e-number", "PAAF-PR-26-30417"); for (const [id, v] of [["#e-issuingBody", "PAAF, plant resources"], ["#e-validUntil", day(30)], ["#e-date", day(0)]]) if (await w.locator(id).count()) await w.fill(id, v); });

  // the broker applies to PAFN for the food release in PAFN's system, and notes the application here
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const apply = brk.getByRole("button", { name: "Apply and track it" });
  await apply.first().waitFor({ timeout: 10000 }).catch(() => {});
  ok(await apply.count() > 0, "the broker's next step: apply to PAFN for the food release");
  if (await apply.count()) {
    await apply.first().click(); await brk.waitForTimeout(600);
    await brk.getByLabel("Application reference").fill("PAFN-IMP-26-60412");
    await brk.getByRole("button", { name: "Mark applied" }).click(); await brk.waitForTimeout(1500);
  }
  const appliedSt = await until(brk, (st) => !!st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "FOOD")?.progress);
  ok(appliedSt.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "FOOD")?.progress?.ref === "PAFN-IMP-26-60412", "and notes the application with PAFN's reference");

  // ================================================================ arrival: the notice, the charges, the eBL surrendered, the delivery order
  // the agent the forwarder named at Shuwaikh sends the arrival notice and the delivery order, from its own link
  const named = await until(col, (st) => st.requests.some((r) => r.shipment === fileId && st.orgs[r.to]?.email === "do@gulfgateway-kw.example"));
  const agentReq = named.requests.find((r) => r.shipment === fileId && named.orgs[r.to]?.email === "do@gulfgateway-kw.example");
  ok(named.shipments.find((x) => x.id === fileId)?.agent === agentReq?.to, "the forwarder's agent at Shuwaikh is the file's shipping agent, with its own request link");
  const ag = await page("agent");
  const fwdDoc = async (name, number, extra) => {
    await ag.goto("about:blank"); await ag.goto(`${B}/request/?t=${agentReq?.token}`); await ag.waitForTimeout(1800);
    const row = ag.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Upload|Send a correction)$/ });
    if (!(await row.count())) return ok(false, `the agent's link has no ${name.toLowerCase()} to send: ${(await main(ag)).split("\n").slice(0, 30).join(" / ")}`);
    await row.first().click(); await ag.waitForTimeout(500);
    await ag.locator("input[type=file]").first().setInputFiles(t.file(`${name.replace(/\W+/g, "-")}.pdf`, name)); await ag.waitForTimeout(1500);
    await ag.fill("#e-number", number);
    if (extra) await extra();
    const b = ag.getByRole("button", { name: /Sign and (send into the file|add)/ });
    if (await b.isDisabled()) return ok(false, `${name}: can't be signed: ${(await ag.locator("[role=dialog]").innerText()).split("\n").slice(-4).join(" / ")}`);
    await b.click(); await ag.waitForTimeout(400); await signHere(ag, "Khaled Al-Enezi");
    return ok(true, `the agent sends the ${name.toLowerCase()}, signed`);
  };
  // the vessel is two days out: the forwarder updates the arrival date on its link, and everyone on the file is told
  await fw.goto("about:blank"); await fw.goto(`${B}/request/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  await fw.getByLabel("New arrival date").fill(day(2));
  await fw.getByRole("button", { name: /^Update$/ }).click(); await fw.waitForTimeout(1500);
  const kwd = (iso) => (iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(iso)) : "");
  const moved = await until(col, (st) => kwd(st.shipments.find((x) => x.id === fileId)?.eta) === day(2));
  ok(kwd(moved.shipments.find((x) => x.id === fileId)?.eta) === day(2), "the forwarder updates the arrival date as the vessel's ETA firms up");
  await fwdDoc("Arrival notice", "NSCM-AN-26-9881", async () => { await ag.fill("#n-charges", "96.25"); await ag.fill("#n-free", day(9)); if (await ag.locator("#n-return").count()) await ag.fill("#n-return", day(14)); });
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "ARRIVAL")?.state === "checked");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const pay = brk.getByRole("button", { name: /Mark as paid/ });
  await pay.first().waitFor({ timeout: 10000 }).catch(() => {});
  if (!(await pay.count())) { console.error("BRK AT", brk.url(), JSON.stringify(await brk.locator("main button").allInnerTexts())); await brk.screenshot({ path: `${t.OUT}/ebl-debug-pay.png`, fullPage: true }); }
  ok(await pay.count() > 0, "the broker's next step: pay the agent's charges from its arrival notice");
  if (await pay.count()) { await pay.first().click(); await brk.waitForTimeout(1500); }
  // the arrival notice reached the importer first: it releases it to the broker and customs
  await release(col, PW.colleague, fileId, [/^Customs/]);
  // the importer holds the eBL: it surrenders it to the agent at Shuwaikh for the delivery order
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  const surrender = col.getByRole("button", { name: /^Surrender to Gulf Gateway/ });
  await surrender.first().waitFor({ timeout: 10000 }).catch(() => {});
  ok(await surrender.count() > 0, `the importer's next step: surrender the eBL for delivery (${(await main(col)).split("\n").slice(12, 20).join(" / ")})`);
  if (await surrender.count()) { await surrender.first().click(); await col.waitForTimeout(400); await signHere(col, PW.colleague, "Surrender for delivery"); await col.waitForTimeout(1500); }
  const gone = await until(col, (st) => Object.values(st.docs).find((d) => d.number === "NSCM2609881")?.ebl?.state !== "active", 20000);
  const e3 = Object.values(gone.docs).find((d) => d.number === "NSCM2609881");
  ok(e3?.ebl?.state !== "active" && e3?.ebl?.steps.some((x) => x.kind === "surrendered"), `the importer surrenders the eBL to the agent (${e3?.ebl?.state})`);
  await fwdDoc("Delivery order", "NSCM-DO-26-9881");
  const dod = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked");
  ok(dod.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked", "the delivery order is in: the goods are here");

  // the arrival notice, the delivery order and the importer's own, released to the broker and customs
  await release(col, PW.colleague, fileId, [/^Customs/]);
  // ================================================================ the declaration, no duty on rice, the release, collection and the container
  // everything the declaration is made from; PAFN's release follows it (core procedure.ts)
  const before = (i) => i.type !== "FOOD";
  const ready = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.filter(before).every((i) => i.state === "checked"), 20000);
  const rs = ready.shipments.find((x) => x.id === fileId);
  ok(rs?.checklist.filter(before).every((i) => i.state === "checked"), `every document the declaration is made from is in and checked (${rs?.checklist.filter((i) => before(i) && i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ") || "all"})`);
  await clerk.goto(`${B}/broker/declaration/?id=${fileId}`); await clerk.waitForTimeout(1800);
  await clerk.getByRole("button", { name: /Prepare the declaration/ }).click().catch(() => {}); await clerk.waitForTimeout(1500);
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1800);
  await brk.getByRole("button", { name: /Approve and sign/ }).click();
  await signHere(brk, PW.broker, /Approve declaration/);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "approved");
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  ok(/Sila's estimate: KWD.0\.000/.test(await main(brk)), "Sila's duty estimate for rice is nil (0% in Kuwait's tariff)");
  await brk.fill("#d-temp", "TD-26-0919881"); await brk.fill("#d-duty", "0");
  await brk.getByRole("button", { name: "Record the declaration" }).click(); await brk.waitForTimeout(1500);
  const filed = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "filed");
  const d2 = filed.shipments.find((x) => x.id === fileId)?.declaration;
  ok(d2?.tempNo === "TD-26-0919881" && d2?.duty?.amount === 0 && !!d2?.duty?.paidAt, "filed in MicroClear with no duty to pay");
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  await brk.fill("#d-final", "KW-26-0919881");
  await brk.getByRole("button", { name: "Record the result" }).click(); await brk.waitForTimeout(1500);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "audited");
  // customs' release follows PAFN's: the broker's page says so, and recording it now asks first
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: "Record the release" }).click(); await brk.waitForTimeout(300);
  { const ask = brk.getByRole("alertdialog");
    ok(/PAFN hasn't released the goods yet/.test(await main(brk)) && /PAFN hasn't released the goods yet/.test(await ask.innerText()), "customs' release follows PAFN's: the broker's page says so, and recording it now asks first");
    await ask.getByRole("button", { name: "Not now" }).click(); }
  // PAFN takes its samples on the filed declaration; the results are in its system: it records the outcome there
  await pafn.goto(`${B}/agency/file/?id=${fileId}`); await pafn.waitForTimeout(1800);
  const released = pafn.locator("label").filter({ has: pafn.locator("input[name=outcome]") }).filter({ hasText: /^Released/ }).first();
  if (await released.count()) { await released.click(); await pafn.fill("#out-ref", "PAFN-LAB-26-60412"); await pafn.getByRole("button", { name: "Record the outcome" }).click(); await pafn.waitForTimeout(1500); }
  else ok(false, `PAFN can't record its outcome: ${(await main(pafn)).split("\n").slice(0, 40).join(" / ")}`);
  const out = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.agencies?.pafn?.outcome);
  ok(out.shipments.find((x) => x.id === fileId)?.agencies?.pafn?.outcome?.kind === "released", "PAFN records the lab result from its system: released");
  const food = out.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "FOOD");
  ok(food?.state === "checked" && out.docs[food.doc]?.number === "PAFN-LAB-26-60412", `PAFN's own record is the food release on the file (${food?.state})`);

  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: "Record the release" }).click(); await brk.waitForTimeout(1500);
  const rel = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "released");
  ok(rel.shipments.find((x) => x.id === fileId)?.declaration.state === "released", "customs releases the goods (recorded from MicroClear)");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  await brk.getByRole("button", { name: /^Mark collected/ }).first().click().catch(() => {}); await brk.waitForTimeout(1500);
  // a full container: the importer returns it, empty, by the date on the arrival notice
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  const ret = col.getByRole("button", { name: /^Mark returned/ });
  ok(/Return the empty container by/.test(await main(col)) && await ret.count() > 0, "collected; the importer's next step: return the empty container by the date on the arrival notice");
  if (await ret.count()) { await ret.first().click(); await col.waitForTimeout(1500); }
  const fin = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.port?.returnedAt);
  ok(!!fin.shipments.find((x) => x.id === fileId)?.port?.returnedAt, "the empty container is returned: the file is done");
  await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  await col.screenshot({ path: `${t.OUT}/ebl-4-done.png`, fullPage: true });

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
