// A deposit, then the balance against a copy of the bill of lading (docs/build/WORKFLOW-GAPS.md §5.2, row 10), from an
// empty database: LED panels from China by sea, CIF, paid in advance in part. The supplier's proforma asks 30% before
// shipment; the importer pays it and uploads the transfer confirmation; the supplier confirms it arrived and ships. Once
// the bill of lading is in, the importer pays the balance against its copy; the supplier keeps the original bills until it
// confirms the balance arrived, then sends them; the shipping agent issues the delivery order against one.
// BASE=http://localhost:8080 node tests/e2e-live/balance.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, day, openOnLink, send } = t;
  const { brk, col } = await parties(t);
  const ACCOUNT = "6217 0040 0000 8812 0526";

  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Zhongshan Brightway Lighting Co., Ltd."); await col.fill("#new-email", "export@brightway-led.example"); await col.selectOption("#new-country", "CN");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["940542000000"]);
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.getByRole("button", { name: /^CIF/ }).click();
  await col.getByRole("button", { name: /^Advance payment/ }).click();
  await col.getByRole("button", { name: /^Paper bill of lading/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.selectOption("#post", "shuwaikh");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click();
  if (await col.getByLabel("Review and sign").waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await signHere(col, PW.colleague, /^Sign appointment/);
  await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  await t.takeShipment(brk, fileId);
  // the vessel sailed yesterday and berths today
  await t.setDates(col, day(-1), day(0));
  let st = await until(col, (x) => x.shipments.some((s) => s.id === fileId && s.payment === "advance" && !!s.eta));
  const s0 = st.shipments.find((x) => x.id === fileId);
  ok(s0?.payment === "advance" && s0?.billKind === "paper", `the colleague opens the file (${fileId}): by sea on a paper bill, paid in advance`);
  const sup = Object.values(st.orgs).find((o) => o.name.en.startsWith("Zhongshan Brightway"));
  const tok = (x, org) => x.requests.find((r) => r.shipment === fileId && r.to === org?.id)?.token;
  const sp = await page("supplier"); sp.link = tok(st, sup);

  // ---- the deposit: the proforma asks 30% before shipment
  await t.proformaOnLink(sp, sp.link, "Liang Wei", { number: "BW-PI-26-0526", desc: "LED panel lights, 600 x 600 mm", hs: "940542000000", qty: 2400, unitPrice: 31, origin: "CN", bank: "Bank of China, Zhongshan Branch", bic: "BKCHCNBJ45A", account: ACCOUNT, advance: 22320 });
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  { const step = await col.getByLabel("Next step").innerText().catch(() => "");
    ok(/Pay Zhongshan Brightway.* the deposit against its proforma invoice/.test(step) && /USD 22,320/.test(step) && /balance follows against a copy of the transport document/.test(step), `the importer's step: pay the deposit the proforma asks (${step.split("\n").slice(0, 3).join(" / ")})`); }
  const transfer = async (label, number, total) => {
    await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await col.waitForTimeout(1800);
    const up = col.locator("li").filter({ hasText: label }).getByRole("button", { name: /^(Submit|Upload)$/ });
    if (!(await up.count())) return ok(false, `the importer has no ${label.toLowerCase()} to upload: ${(await main(col)).split("\n").slice(0, 30).join(" / ")}`);
    await up.first().click(); await col.waitForTimeout(500);
    await col.locator("input[type=file]").first().setInputFiles(t.file(`${number}.pdf`, `MT103 ${number}`)); await col.waitForTimeout(1500);
    for (const [sel, v] of [["#e-number", number], ["#e-date", day(0)], ["#e-total", String(total)], ["#e-payAccount", ACCOUNT]]) if (await col.locator(sel).count()) await col.fill(sel, v);
    if (await col.locator("#e-currency").count()) await col.selectOption("#e-currency", "USD");
    return ok(await send(col, PW.colleague, label), `the importer pays through its bank and uploads the ${label.toLowerCase()} (MT103), signed`);
  };
  await transfer("Bank transfer confirmation", "BOC-MT103-26-0526", 22320);
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  { const b = sp.getByRole("button", { name: /^Confirm the payment arrived$/ });
    if (await b.count()) { await b.click(); await sp.waitForTimeout(300); await sp.locator("#payment").getByRole("button", { name: /^Confirm$/ }).click(); await sp.waitForTimeout(1200); } }
  st = await until(col, (x) => !!x.shipments.find((s) => s.id === fileId)?.balanceDue);
  { const due = st.shipments.find((x) => x.id === fileId)?.balanceDue;
    ok(due?.currency === "USD" && due?.amount === 52080, `the supplier confirms the deposit arrived: the file records the balance, USD 52,080 (${JSON.stringify(due)})`); }

  // ---- the supplier ships: its documents, the bill of lading to the shipper's order, naming the agent at Shuwaikh
  const docOnLink = async (name, fill) => {
    if (!(await openOnLink(sp, sp.link, name))) return ok(false, `the supplier's link has no ${name.toLowerCase()} to upload: ${(await main(sp)).split("\n").slice(0, 20).join(" / ")}`);
    await fill();
    return ok(await send(sp, "Liang Wei", name), `the supplier sends the ${name.toLowerCase()}, signed`);
  };
  await docOnLink("Commercial invoice", async () => {
    await sp.fill("#e-number", "BW-INV-26-0526"); await sp.fill("#e-date", day(-2)); await sp.selectOption("#e-currency", "USD");
    await sp.fill("#l0-desc", "LED panel lights, 600 x 600 mm"); if (await sp.locator("#l0-hs").count()) await sp.fill("#l0-hs", "940542000000"); await sp.fill("#l0-qty", "2400"); await sp.fill("#l0-unitPrice", "31");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("CN");
  });
  await docOnLink("Packing list", async () => {
    await sp.fill("#e-number", "BW-PL-26-0526"); await sp.fill("#e-date", day(-2)); await sp.fill("#l0-desc", "LED panel lights, 600 x 600 mm");
    await sp.fill("#l0-packages", "400"); await sp.fill("#l0-netKg", "7200"); await sp.fill("#l0-grossKg", "8100");
  });
  if (await openOnLink(sp, sp.link, "Certificate of origin")) {
    await sp.fill("#e-number", "CCPIT-ZS-26-30526"); await sp.selectOption("#e-issuedIn", "CN");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "CCPIT Zhongshan");
    await sp.fill("#l0-desc", "LED panel lights"); if (await sp.locator("#l0-hs").count()) await sp.fill("#l0-hs", "940542"); await sp.selectOption("#l0-origin", "CN");
    ok(await send(sp, "Liang Wei", "Certificate of origin"), "the supplier sends the certificate of origin, signed");
  }
  await docOnLink("Bill of lading", async () => {
    for (const [sel, v] of [["#e-number", "OOLU2605261"], ["#e-date", day(-1)], ["#e-vessel", "OOCL GUANGZHOU"], ["#e-voyage", "026W"], ["#e-container", "OOLU2605268"], ["#e-packages", "400"], ["#e-grossKg", "8100"]]) if (await sp.locator(sel).count()) await sp.fill(sel, v);
    if (await sp.locator("#e-pol").count() && !(await sp.locator("#e-pol").inputValue()).trim()) await t.pickPort(sp, "Zhongshan").catch(() => {});
    if (await sp.locator("#e-pod").count()) await sp.selectOption("#e-pod", "shuwaikh").catch(() => {});
    // (the seller keeps title until paid: to the shipper's order, endorsed to the buyer once the balance is in)
    const order = await sp.locator("#e-consignee option").filter({ hasText: /^To order of the shipper/ }).first().getAttribute("value").catch(() => null);
    if (order) await sp.selectOption("#e-consignee", order);
    if (await sp.locator("#sail-containers").count() && !(await sp.locator("#sail-containers").inputValue())) await sp.fill("#sail-containers", "OOLU2605268");
    if (await sp.locator("#sail-agent").count()) { await sp.selectOption("#sail-agent", "__new"); await sp.fill("#sail-agent-name", "Gulf Bridge Shipping Agencies"); await sp.fill("#sail-agent-email", "do@gulfbridge-kw.example"); }
  });
  if (await openOnLink(sp, sp.link, "Insurance certificate")) {
    await sp.fill("#e-number", "PICC-ZS-26-0526"); if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "PICC Property and Casualty, Zhongshan");
    ok(await send(sp, "Liang Wei", "Insurance certificate"), "the supplier sends the insurance certificate, signed (CIF)");
  }
  st = await until(col, (x) => { const s = x.shipments.find((y) => y.id === fileId); return s?.checklist.find((i) => i.type === "BL")?.state === "checked" && !!s.agent; }, 30000);
  ok(st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "BL")?.state === "checked", "the bill of lading is in, naming the agent at Shuwaikh");

  // ---- the balance, against the copy of the bill: the originals wait for it
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  { const card = await sp.locator("#originals").innerText().catch(() => "");
    ok(/Once you confirm .* balance reached you/.test(card) && !(await sp.locator("#orig-courier").count()), `the supplier's originals wait for the balance (${card.split("\n").slice(0, 2).join(" / ")})`); }
  await sp.screenshot({ path: `${t.OUT}/balance-1-supplier-waits.png`, fullPage: true });
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  // (the importer's documents to send on to its broker come first, where any are)
  await t.release(col, PW.colleague, fileId, [/^Customs/]);
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  { const step = await col.getByLabel("Next step").innerText().catch(() => "");
    ok(/Pay Zhongshan Brightway.* the balance/.test(step) && /USD 52,080, against the copy of the bill of lading/.test(step) && /sends you the original bills of lading/.test(step), `the importer's step: pay the balance against the copy of the bill (${step.split("\n").slice(0, 3).join(" / ")})`); }
  await col.screenshot({ path: `${t.OUT}/balance-2-importer-pays.png`, fullPage: true });
  await transfer("Transfer confirmation for the balance", "BOC-MT103-26-0527", 52080);
  st = await until(col, (x) => x.shipments.find((s) => s.id === fileId)?.checks.some((c) => c.key === "transfer-balance"));
  { const c = st.shipments.find((x) => x.id === fileId)?.checks.find((x) => x.key === "transfer-balance");
    ok(c?.state === "pass", `the transfer for the balance matches the proforma: the balance, into its account (${c?.state}: ${c?.detail.en})`); }
  // the agent can't issue the delivery order yet: no original to hand in
  const agentOrg = Object.values(st.orgs).find((o) => o.email === "do@gulfbridge-kw.example");
  const agentTok = st.requests.find((r) => r.shipment === fileId && r.to === agentOrg?.id)?.token;
  const ag = await page("agent"); ag.link = agentTok;
  await ag.goto(`${B}/request/?t=${agentTok}`); await ag.waitForTimeout(1800);
  ok(/Waiting for an original bill of lading/.test(await main(ag)), `the agent waits for an original bill (${(await main(ag)).split("\n").slice(0, 40).join(" / ")})`);
  await ag.screenshot({ path: `${t.OUT}/balance-3-agent-waits.png`, fullPage: true });

  // ---- the supplier confirms the balance arrived, and sends the originals
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  { const b = sp.getByRole("button", { name: /^Confirm the balance arrived$/ });
    ok(await b.count() > 0, `the supplier's link offers to confirm the balance arrived (${(await sp.locator("#balance").innerText().catch(() => "")).split("\n").slice(0, 2).join(" / ")})`);
    if (await b.count()) { await b.first().click(); await sp.waitForTimeout(300); await sp.locator("#balance").getByRole("button", { name: /^Confirm$/ }).click(); await sp.waitForTimeout(1200); } }
  st = await until(col, (x) => !!x.shipments.find((s) => s.id === fileId)?.balanceReceived);
  ok(!!st.shipments.find((x) => x.id === fileId)?.balanceReceived, "the supplier confirms the balance reached its account");
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  if (await sp.locator("#orig-courier").count()) {
    await sp.fill("#orig-courier", "DHL Express"); await sp.fill("#orig-ref", "DHL-1726052605");
    await sp.locator("#originals").getByRole("button", { name: /^Record sending them$/ }).click(); await sp.waitForTimeout(1200);
  } else ok(false, `the supplier has no originals to send once paid: ${(await sp.locator("#originals").innerText().catch(() => "no card"))}`);
  st = await until(col, (x) => !!x.shipments.find((s) => s.id === fileId)?.originalsSent);
  ok(st.shipments.find((x) => x.id === fileId)?.originalsSent?.courier === "DHL Express", "paid in full, the supplier sends the original bills of lading by courier");

  // ---- the agent issues the delivery order against an original
  await ag.goto("about:blank"); await ag.goto(`${B}/request/?t=${agentTok}`); await ag.waitForTimeout(1800);
  if (await openOnLink(ag, agentTok, "Delivery order")) {
    await ag.fill("#e-number", "GB-DO-26-0526");
    ok(await send(ag, "Yousef Al-Kandari", "Delivery order"), "the agent sends the delivery order, signed");
  } else ok(false, `the agent's link has no delivery order to send once the balance is in: ${(await main(ag)).split("\n").slice(0, 20).join(" / ")}`);
  st = await until(col, (x) => x.shipments.find((s) => s.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked");
  ok(st.shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "DO")?.state === "checked", "the delivery order is in");
  await sp.goto("about:blank"); await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1500);
  ok(/deposit arrived on .*, and the balance on/.test(await sp.locator("#balance").innerText().catch(() => "")), "the supplier's payment card closes to one line: the deposit and the balance, each with its day");

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
