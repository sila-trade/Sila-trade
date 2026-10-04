// Every kind of party, one import from start to end, from an empty database (the base scenario and one Sila staff
// account). Sila brings in customs (the head of a post, who adds an officer; the pre-arrival desk), the agencies and a
// bank; a brokerage (a licensed broker and a clerk) and an importer (an admin and a colleague) register and are
// verified. The colleague opens a sea file paid by letter of credit, with a supplier and a forwarder abroad, neither
// on Sila. The supplier sends its documents; the forwarder issues the bill of lading in Sila as an eBL after the
// supplier checks the draft; the bank examines the documents; the agency, customs and the broker do their parts;
// the goods are declared, released and collected. Each party works on its own screens.
// BASE=http://localhost:8080 node tests/e2e-live/everyone.cjs
const { start } = require("./lib.cjs");

const PW = { staff: "harbour-staff-2026-k", head: "harbour-watch-2026-q", officer: "quay-watch-2026-m", desk: "desk-watch-2026-n", pai: "kucas-desk-2026-p", pafn: "food-desk-2026-f",
  broker: "waha-clearing-2026-t", clerk: "waha-clerk-2026-c", imp: "bayan-imports-2026-r", colleague: "bayan-logistics-2026-l" };

const kwd = (iso) => (iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(iso)) : "");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, signIn, accept, register, papers, day } = t;
  const reset = await fetch(`${B}/api/test/reset`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenario: "base", staff: { email: "reviewer@sila.example", name: "Layla Al-Sabah", username: "admin", password: PW.staff } }) });
  ok(reset.ok, "an empty database: the base scenario and one Sila staff account");

  // ================================================================ Part 1: every organisation and person
  const adm = await page("Sila");
  await signIn(adm, "admin", PW.staff, /\/admin\/$/);
  const addPerson = async (orgRow, name, email, title, post) => {
    await adm.goto(`${B}/admin/organisations/`); await adm.waitForTimeout(1000);
    await adm.locator("tr").filter({ hasText: orgRow }).filter({ has: adm.getByRole("button", { name: "Add a person" }) }).first().getByRole("button", { name: "Add a person" }).click(); await adm.waitForTimeout(300);
    await adm.fill("#m-name", name); await adm.fill("#m-email", email); await adm.fill("#m-title", title);
    if (post !== undefined) await adm.selectOption("#m-post", post);
    await adm.getByRole("button", { name: "Add and invite" }).click(); await adm.waitForTimeout(1500);
  };
  // customs: the head of Shuwaikh Port customs, and an officer at the pre-arrival desk (every post)
  await addPerson("Customs", "Saad Al-Azmi", "saad.azmi@customs.example", "Head of post", "shuwaikh");
  const head = await accept("saad.azmi@customs.example", PW.head, /\/customs\//);
  ok(/\/customs\//.test(head.url()), "Sila adds the head of Shuwaikh Port customs, who accepts");
  await addPerson("Customs", "Noura Al-Mutairi", "noura.desk@customs.example", "Pre-arrival desk", "");
  const desk = await accept("noura.desk@customs.example", PW.desk, /\/customs\//);
  ok(/\/customs\//.test(desk.url()), "and an officer at the pre-arrival desk, for every post");
  // the head adds an officer at the post
  await head.goto(`${B}/customs/officers/`); await head.waitForTimeout(1500);
  await head.getByRole("button", { name: /Add an officer/ }).click(); await head.waitForTimeout(300);
  await head.fill("#tm-name", "Abdullah Al-Enezi"); await head.fill("#tm-email", "a.enezi@customs.example"); await head.fill("#tm-title", "Inspection officer");
  await head.getByRole("button", { name: "Send the invitation" }).click(); await head.waitForTimeout(1500);
  const officer = await accept("a.enezi@customs.example", PW.officer, /\/customs\//);
  ok(/\/customs\//.test(officer.url()), "the head adds an officer at the post, who accepts");
  // the agencies: PAI (conformity, KUCAS) and PAFN (food)
  await addPerson("PAI", "Hessa Al-Rashidi", "h.rashidi@pai.example", "Conformity, KUCAS");
  const pai = await accept("h.rashidi@pai.example", PW.pai, /\/agency\//);
  ok(/\/agency\//.test(pai.url()), "Sila adds PAI's officer for conformity, who works at the agency desk");
  await addPerson("PAFN", "Yousef Al-Hajri", "y.hajri@pafn.example", "Imported food control");
  const pafn = await accept("y.hajri@pafn.example", PW.pafn, /\/agency\//);
  ok(/\/agency\//.test(pafn.url()), "and PAFN's officer for imported food");
  // the directory: the importer's bank
  await adm.goto(`${B}/admin/organisations/`); await adm.waitForTimeout(1000);
  await adm.getByRole("button", { name: "Add a bank or shipping agent" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#n-en", "Burgan Bank"); await adm.fill("#n-ar", "بنك برقان"); await adm.fill("#n-email", "tradefinance@burgan.example");
  await adm.getByRole("button", { name: /^Add$/ }).click(); await adm.waitForTimeout(1200);

  // a brokerage: its licensed broker registers it; the broker adds a clerk who prepares declarations
  const brk = await register(/Customs brokerage/, { name: "Al-Waha Customs Clearance", cr: "CR 518804", city: "Shuwaikh", email: "office@alwaha.example", licence: "CB-2026-0417", person: "Khalid Al-Mutairi", role: "Licensed broker", personEmail: "khalid@alwaha.example", pw: PW.broker });
  ok(/\/broker\//.test(brk.url()), "a brokerage registers and confirms its e-mail");
  ok(await papers(brk, PW.broker, "/broker") >= 1, "it uploads its papers");
  await brk.goto(`${B}/broker/team/`); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: /Add a (colleague|person|member)|Add someone|Invite/ }).first().click(); await brk.waitForTimeout(300);
  await brk.fill("#tm-name", "Mona Al-Saleh"); await brk.fill("#tm-email", "mona@alwaha.example"); await brk.fill("#tm-title", "Declarations clerk");
  await brk.getByRole("button", { name: "Send the invitation" }).click(); await brk.waitForTimeout(1500);
  const clerk = await accept("mona@alwaha.example", PW.clerk, /\/broker\//);
  ok(/\/broker\//.test(clerk.url()), "the broker adds a clerk, who accepts");

  // an importer: its manager registers it; she adds a colleague in logistics
  const imp = await register(/Trading company/, { name: "Bayan Foods Trading", cr: "CR 412233", city: "Al-Rai", email: "info@bayanfoods.example", licence: "IL-2026-120044", person: "Reem Al-Kandari", role: "General manager", personEmail: "reem@bayanfoods.example", pw: PW.imp });
  ok(/\/trade\//.test(imp.url()), "an importer registers and confirms its e-mail");
  ok(await papers(imp, PW.imp, "/trade") >= 1, "it uploads its papers");
  await imp.goto(`${B}/trade/settings/`); await imp.waitForTimeout(1500);
  await imp.getByRole("button", { name: /Add a (colleague|person|member)|Add someone|Invite/ }).first().click(); await imp.waitForTimeout(300);
  await imp.fill("#tm-name", "Faisal Al-Otaibi"); await imp.fill("#tm-email", "faisal@bayanfoods.example"); await imp.fill("#tm-title", "Logistics");
  await imp.getByRole("button", { name: "Send the invitation" }).click(); await imp.waitForTimeout(1500);
  const col = await accept("faisal@bayanfoods.example", PW.colleague, /\/trade\//);
  ok(/\/trade\//.test(col.url()), "the importer adds a colleague, who accepts");

  // Sila verifies both, signed; the importer appoints the brokerage
  await adm.goto(`${B}/admin/verifications/`); await adm.waitForTimeout(1500);
  for (const name of ["Bayan Foods Trading", "Al-Waha Customs Clearance"]) {
    await adm.locator("div").filter({ has: adm.getByText(name, { exact: true }) }).filter({ has: adm.getByRole("button", { name: "Verify" }) }).last().getByRole("button", { name: "Verify" }).click(); await adm.waitForTimeout(300);
    await adm.getByRole("button", { name: "Continue to sign" }).click();
    await signHere(adm, PW.staff);
  }
  const v = await until(imp, (st) => ["Bayan Foods Trading", "Al-Waha Customs Clearance"].every((n) => Object.values(st.orgs).some((o) => o.name.en === n && o.verified === "verified")));
  const brokerOrg = Object.values(v.orgs).find((o) => o.name.en === "Al-Waha Customs Clearance");
  ok(!!brokerOrg && Object.values(v.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.verified === "verified"), "Sila verifies the importer and the brokerage");
  await imp.goto(`${B}/trade/partners/`); await imp.waitForTimeout(1500);
  await imp.getByLabel("Licensed brokerage").selectOption(brokerOrg.id);
  await imp.getByRole("button", { name: /^Sign appointment$/ }).click();
  await signHere(imp, PW.imp);
  const appointed = await until(imp, (st) => st.mandates.some((m) => m.broker === brokerOrg.id && m.state === "active"));
  ok(appointed.mandates.some((m) => m.broker === brokerOrg.id && m.state === "active"), "the importer appoints the brokerage, signed");
  await adm.screenshot({ path: `${t.OUT}/everyone-1-people.png`, fullPage: true });

  // ================================================================ Part 2: the file, and the supplier's documents
  // the colleague opens it: LED panels from China by sea, paid by letter of credit, with a forwarder booked
  const { openOnLink, send } = t;
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /Someone new/ }).click();
  await col.fill("#new-name", "Ningbo Brightway Lighting Co., Ltd."); await col.fill("#new-email", "export@brightway.example"); await col.selectOption("#new-country", "CN");
  await col.getByRole("button", { name: /Letter of credit/ }).click();
  await col.selectOption("#bank", { label: "Burgan Bank" });
  // the credit as Burgan Bank issued it: its number, amount, latest shipment date and expiry
  await col.fill("#lc-ref", "BB-ILC-26-004417"); await col.fill("#lc-amount", "23520"); await col.fill("#lc-latest", day(10)); await col.fill("#lc-expiry", day(30));
  await col.selectOption("#forwarder", "__new");
  await col.fill("#fwd-name", "Ningbo Ocean Link Logistics"); await col.fill("#fwd-email", "ops@oceanlink.example"); await col.selectOption("#fwd-country", "CN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.fill("#goods", "LED panel lights"); await col.getByRole("button", { name: /Electrical goods, tyres/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.fill("#place", "Ningbo"); await col.fill("#etd", day(0)); await col.fill("#eta", day(14));
  await col.getByRole("button", { name: /^FOB/ }).click().catch(() => {});
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.filter((r) => r.shipment === fileId).length >= 2);
  const s0 = opened.shipments.find((x) => x.id === fileId);
  const orgNamed = (n) => Object.values(opened.orgs).find((o) => o.name.en.startsWith(n));
  const sup = orgNamed("Ningbo Brightway"), fwd = orgNamed("Ningbo Ocean Link"), bank = orgNamed("Burgan Bank");
  const tok = (org) => opened.requests.find((r) => r.shipment === fileId && r.to === org?.id)?.token;
  ok(/^SF-\d{2}-\d{5}$/.test(fileId ?? "") && s0?.payment === "lc" && s0?.bank?.org === bank?.id && s0?.bank?.ref === "BB-ILC-26-004417" && s0?.bank?.amount === 23520 && !!s0?.bank?.expiry && s0?.forwarder === fwd?.id, `the colleague opens the file (${fileId}): Burgan Bank's credit ${s0?.bank?.ref} for ${s0?.currency} ${s0?.bank?.amount}, the forwarder named`);
  ok(!!tok(sup) && !!tok(fwd), "the supplier and the forwarder each get their own request link");
  await col.screenshot({ path: `${t.OUT}/everyone-2-file.png`, fullPage: true });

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

  // ================================================================ Part 3: the forwarder issues the bill of lading in Sila
  const fw = await page("forwarder"); fw.link = tok(fwd);
  await fw.goto(`${B}/request/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  await fw.getByRole("link", { name: "Issue the bill of lading" }).click(); await fw.waitForURL(/request\/bl/); await fw.waitForTimeout(1200);
  const fill = await fw.getByRole("button", { name: /Fill in the form/ });
  if (await fill.count()) { await fill.click(); await fw.waitForTimeout(500); }
  const blIds = await fw.locator("main input, main select, main textarea").evaluateAll((xs) => xs.map((x) => x.id).filter(Boolean));
  for (const [id, v] of [["#bl-number", "OLKNB2604417"], ["#bl-booking", "OLK-BK-260417"], ["#bl-vessel", "MSC AURORA"], ["#bl-voyage", "FA642W"], ["#bl-p0", "240"], ["#bl-w0", "6860"], ["#bl-m0", "38.1"], ["#bl-c0", "MSKU1234565"], ["#bl-s0", "SL4417201"]]) if (blIds.includes(id.slice(1))) await fw.fill(id, v);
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
  const issue = fw.getByRole("button", { name: /Sign and issue/ });
  if (await issue.isEnabled()) { await issue.click(); await fw.waitForTimeout(400); await signHere(fw, "Li Ming"); }
  else ok(false, `the forwarder can't issue: ${(await main(fw)).split("\n").slice(-8).join(" / ")}`);
  const issued = await until(col, (st) => { const x = st.shipments.find((y) => y.id === fileId); return x?.bl?.state === "issued" && !!x.originals && x.checklist.find((i) => i.type === "BL")?.state === "checked"; }, 30000);
  const s2 = issued.shipments.find((x) => x.id === fileId), bl = s2.bl?.doc ? issued.docs[s2.bl.doc] : undefined;
  ok(s2.bl?.kind === "paper" && bl?.number === "OLKNB2604417" && s2.originals?.how === "bank" && s2.checklist.find((i) => i.type === "BL")?.state === "checked", `the bill of lading is issued on paper, its originals through the banks (${s2.bl?.kind}, ${bl?.number}, ${s2.originals?.how}, ${s2.checklist.find((i) => i.type === "BL")?.state})`);
  await fw.screenshot({ path: `${t.OUT}/everyone-4-bl.png`, fullPage: true });

  // ================================================================ Part 4: the bank examines the documents under the credit
  // every document the credit calls for is in: Sila e-mails Burgan Bank its link to the file
  let bankUrl; for (let i = 0; i < 20 && !bankUrl; i++) { bankUrl = await t.mailTo("tradefinance@burgan.example"); if (!bankUrl) await col.waitForTimeout(500); }
  ok(!!bankUrl, "every document the credit calls for is in: Sila e-mails the bank its link");
  const bk = await page("bank"); bk.link = new URL(t.local(bankUrl)).searchParams.get("t");
  await bk.goto(t.local(bankUrl)); await bk.waitForTimeout(2000);
  const bkText = await main(bk);
  ok(/BB-ILC-26-004417/.test(bkText) && /23,520/.test(bkText) && /Against the terms/.test(bkText), "the bank sees the credit's terms and the documents read against them");
  await bk.screenshot({ path: `${t.OUT}/everyone-5-bank.png`, fullPage: true });
  const comply = bk.getByRole("button", { name: "The documents comply" });
  if (await comply.count()) { await comply.click(); await bk.waitForTimeout(400); await signHere(bk, "Hamad Al-Ghanim"); }
  else ok(false, `the bank can't decide: ${bkText.split("\n").slice(-8).join(" / ")}`);
  const examined = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.bank?.state === "payable");
  ok(examined.shipments.find((x) => x.id === fileId)?.bank?.state === "payable", "the bank examines them and finds they comply, signed");
  // the importer pays under the credit; the bank releases the documents (and the paper originals) to it
  await bk.goto("about:blank"); await bk.goto(t.local(bankUrl)); await bk.waitForTimeout(1800);
  const release = bk.getByRole("button", { name: /Paid: release the documents/ });
  if (await release.count()) { await release.click(); await bk.waitForTimeout(400); await signHere(bk, "Hamad Al-Ghanim"); }
  else ok(false, `the bank can't release: ${(await main(bk)).split("\n").slice(-8).join(" / ")}`);
  const released = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.bank?.state === "released");
  const s3 = released.shipments.find((x) => x.id === fileId);
  ok(s3.bank?.state === "released" && !!s3.originals?.receivedAt, "paid under the credit: the bank releases the documents, and the originals are with the importer");

  // ================================================================ Part 5: the importer's own documents, and PAI's desk
  const submitOwn = async (who, pw, name, fill) => {
    await who.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await who.waitForTimeout(1800);
    const row = who.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Submit|Send a correction|Upload)$/ });
    if (!(await row.count())) return ok(false, `${name}: no way to submit it on the file`);
    await row.first().click(); await who.waitForTimeout(500);
    await who.locator("input[type=file]").first().setInputFiles(t.file(`${name.replace(/\W+/g, "-")}.pdf`, name)); await who.waitForTimeout(1500);
    await fill(who);
    return ok(await send(who, pw, name), `the importer submits its ${name.toLowerCase()}, signed`);
  };
  await submitOwn(col, PW.colleague, "Signature authentication", async (w) => { await w.fill("#e-number", "KCCI-SA-26-55102"); for (const [id, v] of [["#e-issuingBody", "Kuwait Chamber of Commerce and Industry"], ["#e-validUntil", day(365)]]) if (await w.locator(id).count()) await w.fill(id, v); });
  // PAI's officer sees the regulated file at the desk before arrival, checks the documents and plans the check
  await pai.goto(`${B}/agency/`); await pai.waitForTimeout(1800);
  ok((await main(pai)).includes(fileId), `PAI's desk lists the file before arrival (${(await main(pai)).split("\n").slice(0, 8).join(" / ")})`);
  await pai.goto(`${B}/agency/file/?id=${fileId}`); await pai.waitForTimeout(2000);
  await pai.screenshot({ path: `${t.OUT}/everyone-7-pai.png`, fullPage: true });
  const checkDocs = pai.getByRole("button", { name: /Mark documents checked/ });
  if (await checkDocs.count() && await checkDocs.isEnabled()) { await checkDocs.click(); await pai.waitForTimeout(400); await signHere(pai, PW.pai); }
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
  // PAI issues the certificate of conformity in its own system; the importer puts it on the file
  await submitOwn(imp, PW.imp, "Certificate of conformity", async (w) => { await w.fill("#e-number", "KUCAS-COC-26-0091"); for (const [id, v] of [["#e-issuingBody", "PAI, KUCAS"], ["#e-validUntil", day(180)]]) if (await w.locator(id).count()) await w.fill(id, v); });

  // ================================================================ Part 6: arrival, the agent's charges, the original, the delivery order
  // the forwarder is the agent at Shuwaikh for its house bill: its arrival notice, from the same link
  const fwdDoc = async (name, number, extra) => {
    await fw.goto("about:blank"); await fw.goto(`${B}/request/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
    const row = fw.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Upload|Send a correction)$/ });
    if (!(await row.count())) return ok(false, `the forwarder's link has no ${name.toLowerCase()} to send: ${(await main(fw)).split("\n").slice(0, 30).join(" / ")}`);
    await row.first().click(); await fw.waitForTimeout(500);
    await fw.locator("input[type=file]").first().setInputFiles(t.file(`${name.replace(/\W+/g, "-")}.pdf`, name)); await fw.waitForTimeout(1500);
    await fw.fill("#e-number", number);
    if (extra) await extra();
    return ok(await send(fw, "Li Ming", name), `the forwarder sends the ${name.toLowerCase()}, signed`);
  };
  // the vessel is two days out: the forwarder updates the arrival date on its link, and everyone on the file is told
  await fw.goto("about:blank"); await fw.goto(`${B}/request/?t=${tok(fwd)}`); await fw.waitForTimeout(1800);
  await fw.getByLabel("New arrival date").fill(day(2));
  await fw.getByRole("button", { name: /^Update$/ }).click(); await fw.waitForTimeout(1500);
  const moved = await until(col, (st) => kwd(st.shipments.find((x) => x.id === fileId)?.eta) === day(2));
  ok(kwd(moved.shipments.find((x) => x.id === fileId)?.eta) === day(2), "the forwarder updates the arrival date as the vessel's ETA firms up");
  await fwdDoc("Arrival notice", "OLK-AN-26-0417", async () => { await fw.fill("#n-charges", "142.75"); await fw.fill("#n-free", day(5)); if (await fw.locator("#n-return").count()) await fw.fill("#n-return", day(10)); });
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "ARRIVAL")?.state === "checked");
  // the broker's next step: pay the agent's charges, then hand in the original bill the bank released
  await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const brkNext = await main(brk);
  ok(/Pay Ningbo Ocean Link Logistics.{0,3}charges: KWD.142\.750/.test(brkNext), "the broker's next step: pay the agent's charges from its arrival notice");
  const pay = brk.getByRole("button", { name: /Mark as paid/ });
  if (await pay.count()) { await pay.first().click(); await brk.waitForTimeout(1500); }
  await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  await brk.screenshot({ path: `${t.OUT}/everyone-6-broker-port.png`, fullPage: true });
  const handIn = brk.getByRole("button", { name: /^Mark handed in/ });
  ok(await handIn.count() > 0, "then hand in the original bill of lading the bank released, to the agent");
  if (await handIn.count()) { await handIn.first().click(); await brk.waitForTimeout(1500); }
  const port = await until(brk, (st) => { const x = st.shipments.find((y) => y.id === fileId); return !!x?.port?.paidAt && !!x?.port?.originalAt; });
  ok(!!port.shipments.find((x) => x.id === fileId)?.port?.originalAt, "the charges are paid and the original handed in");
  await fwdDoc("Delivery order", "OLK-DO-26-0417");
  const dod = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked");
  ok(dod.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked", "the delivery order is in");

  // ================================================================ Part 7: the clerk prepares, the licensed broker approves and files
  const ready = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.every((i) => i.state === "checked"), 20000);
  const rs = ready.shipments.find((x) => x.id === fileId);
  ok(rs?.checklist.every((i) => i.state === "checked"), `every document is in and checked (${rs?.checklist.filter((i) => i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ") || "all"})`);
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
    ok(/LED panel lights/.test(pack) && /TD-26-0904417/.test(pack), `customs sees the declared file: ${label}`);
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
