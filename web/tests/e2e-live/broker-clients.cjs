// A customs broker opening and running files for its clients, on each party's own screens, from an empty database
// (docs/build/ROLLOUT-PLAN.md Phase 1 and its Phase 4 bar: the live suites hold the broker opening a file for each kind of
// client). A client off Sila, recorded by its broker with its import licence and its authorization: steel office desks from
// Saudi Arabia by road through the Nuwaiseeb border, on open account; the supplier and the haulier send by their links, the
// broker stands in its client's seat to the release, and the client is never e-mailed. Then a client on Sila, which named
// the broker itself: the broker opens its file, and the client reads it as its own, with its own steps.
// BASE=http://localhost:8080 node tests/e2e-live/broker-clients.cjs
const { start, acceptOrder, market } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, day, send, openOnLink } = t;
  const { brk, clerk, imp, col, desk, brokerOrg } = await parties(t);

  // ── a client off Sila ──
  await brk.goto(`${B}/broker/`); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: "Record a client" }).click(); await brk.waitForTimeout(500);
  for (const [k, v] of [["name", "Dasman General Trading"], ["nameAr", "دسمان للتجارة العامة"], ["cr", "561207"], ["code", "118734"], ["licence", "IL-2026-561207"], ["address", "Block 2, Street 21, Shuwaikh Industrial"], ["until", day(365)], ["no", "AUTH-118734-26"], ["on", day(-30)]])
    if (await brk.locator(`#rc-${k}`).count()) await brk.fill(`#rc-${k}`, v);
  await brk.locator("input[type=file]").first().setInputFiles(t.file("IL-copy.pdf")); await brk.waitForTimeout(1500);
  // (and the authorization the client signed: decision 6)
  await brk.locator("input[type=file]").nth(1).setInputFiles(t.file("authorization.pdf")); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: "Record the client" }).click(); await brk.waitForTimeout(2500);
  const recorded = await until(brk, (st) => Object.values(st.orgs).some((o) => o.name.en === "Dasman General Trading"));
  const client = Object.values(recorded.orgs).find((o) => o.name.en === "Dasman General Trading");
  ok(!!client && !client.member, `the broker records a client off Sila, with its import licence and its authorization (${client?.id})`);
  const clientPage = await main(brk);
  ok(/IL-2026-561207/.test(clientPage) && /AUTH-118734-26/.test(clientPage), "the client's page shows its import licence and the authorization it gave");

  // its file, opened by the broker: the supplier new, by link; the haulier the client's, by link
  await brk.goto(`${B}/broker/new/?for=${client.id}`); await brk.waitForTimeout(2000);
  ok(/Who is your client's supplier\?/.test(await main(brk)), "the wizard speaks of the broker's client, not of the broker's own supplier");
  await brk.getByRole("button", { name: /A new supplier/ }).click();
  await brk.fill("#new-name", "Al-Jazeera Steel Furniture Factory"); await brk.fill("#new-email", "sales@jazeerasteel.example"); await brk.selectOption("#new-country", "SA");
  if (await brk.locator("#origin").count()) await brk.selectOption("#origin", "SA");
  await market(brk);
  await brk.getByRole("button", { name: /^Continue/ }).click(); await brk.waitForTimeout(400);
  await t.pickGoods(brk, ["940310100000"]);
  await brk.getByRole("button", { name: /^Continue/ }).click(); await brk.waitForTimeout(400);
  await brk.getByRole("button", { name: /^(Land|Road)/ }).click();
  await brk.getByRole("button", { name: /^DAP/ }).first().click().catch(() => {});
  const deal = await main(brk);
  ok(!/Letter of credit|Documentary collection/.test(deal) && /Open account/.test(deal), "a client off Sila is offered no bank's payment: no credit, no collection");
  await brk.getByRole("button", { name: /^Open account/ }).click(); await brk.waitForTimeout(300);
  const means = await main(brk);
  ok(/the supplier sends them to your client/.test(means) && !/sends them to you\b/.test(means), "what the deal means says where the documents go: to the client, not to the broker");
  await brk.getByRole("button", { name: /^Continue/ }).click(); await brk.waitForTimeout(400);
  await brk.selectOption("#post", "nuwaiseeb");
  if (await brk.locator("#forwarder").count()) {
    await brk.selectOption("#forwarder", "__new");
    await brk.fill("#fwd-name", "Dammam Overland Transport"); await brk.fill("#fwd-email", "ops@dammamoverland.example"); await brk.selectOption("#fwd-country", "SA");
  }
  await brk.getByRole("button", { name: /^Continue/ }).click().catch(() => {}); await brk.waitForTimeout(400);
  await brk.getByRole("button", { name: /^Open the file/ }).click();
  await brk.waitForURL(/broker\/file/, { timeout: 15000 }); await brk.waitForTimeout(1500);
  const fileId = new URL(brk.url()).searchParams.get("id");
  const opened = await until(brk, (st) => st.shipments.some((x) => x.id === fileId));
  const s0 = opened.shipments.find((x) => x.id === fileId);
  ok(s0?.importer === client.id && s0?.broker === brokerOrg.id && s0?.mode === "land" && s0?.payment === "open", `the broker opens the file (${fileId}) for its client, by road, on open account: it is the file's broker`);
  ok(/You/.test(await main(brk)) && !/Waiting for Dasman/.test(await main(brk)), "on the broker's file it is \"You\", and nothing waits on its client");

  // the supplier: the order, then its proforma, then its shipping documents
  // (each link as its party got it: by e-mail)
  const linkOf = async (email) => { const u = await t.mailTo(email); return u ? new URL(u).searchParams.get("t") : undefined; };
  const sp = await page("supplier"); sp.link = await linkOf("sales@jazeerasteel.example");
  ok(!!sp.link, "the supplier is e-mailed its link");
  await sp.goto(`${B}/request/?t=${sp.link}`); await sp.waitForTimeout(1800);
  ok(/Dasman General Trading/.test(await main(sp)), "the supplier's link names the buyer, the broker's client");
  await acceptOrder(sp);
  await t.proformaOnLink(sp, sp.link, "Faisal Al-Qahtani", { number: "JSF-PI-26-0901", currency: "SAR", desc: "Steel office desks, 160 x 80 cm", hs: "940310100000", qty: 40, unitPrice: 640, origin: "SA", bank: "Saudi National Bank", bic: "NCBKSAJE", account: "SA03 1000 0000 1234 5678 9012" });
  const after = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.type === "PROFORMA" && i.state === "checked"));
  const docOnLink = async (who, token, signer, name, fill) => {
    if (!(await openOnLink(who, token, name))) return ok(false, `the link has no ${name.toLowerCase()} to upload: ${(await who.locator("main li").allInnerTexts()).map((x) => x.replace(/\s+/g, " ").slice(0, 80)).join(" | ")}`);
    await fill();
    return ok(await send(who, signer, name), `${name.toLowerCase()} sent, signed`);
  };
  await docOnLink(sp, sp.link, "Faisal Al-Qahtani", "Commercial invoice", async () => {
    await sp.fill("#e-number", "JSF-INV-26-0901"); await sp.fill("#e-date", day(0)); await sp.locator("#e-currency").selectOption("SAR");
    await sp.fill("#l0-desc", "Steel office desks, 160 x 80 cm"); if (await sp.locator("#l0-hs").count()) await sp.fill("#l0-hs", "940310100000"); await sp.fill("#l0-qty", "40"); await sp.fill("#l0-unitPrice", "640");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("SA");
    await t.certifyOrigin(sp);
  });
  await docOnLink(sp, sp.link, "Faisal Al-Qahtani", "Packing list", async () => {
    await sp.fill("#e-number", "JSF-PL-26-0901"); await sp.fill("#e-date", day(0)); await sp.fill("#l0-desc", "Steel office desks, 160 x 80 cm");
    await sp.fill("#l0-packages", "40"); await sp.fill("#l0-netKg", "2200"); await sp.fill("#l0-grossKg", "2480");
  });
  await docOnLink(sp, sp.link, "Faisal Al-Qahtani", "Certificate of origin", async () => {
    await sp.fill("#e-number", "SCC-GCC-26-119002");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "Asharqia Chamber");
    await sp.selectOption("#e-form", "gcc"); await sp.selectOption("#e-issuedIn", "SA");
    await sp.fill("#l0-desc", "Steel office desks, 160 x 80 cm"); if (await sp.locator("#l0-hs").count()) await sp.fill("#l0-hs", "940310"); await sp.selectOption("#l0-origin", "SA");
    { const producer = sp.getByText("as the producer", { exact: false }); if (await producer.count()) await producer.first().click(); }
  });
  // the CMR: under DAP the seller arranges the haulage, so it sends the consignment note itself (Incoterms 2020 DAP A4, A6)
  const cmrRow = (await t.state(brk)).shipments.find((x) => x.id === fileId)?.checklist.find((i) => i.type === "CMR");
  ok(cmrRow?.owner === s0.exporter, `under DAP the CMR is the supplier's to send (${cmrRow?.owner})`);
  await docOnLink(sp, sp.link, "Faisal Al-Qahtani", "Road consignment note", async () => {
    await sp.fill("#e-number", "DOT-CMR-26-55301"); if (await sp.locator("#e-plate").count()) await sp.fill("#e-plate", "KSA 5120 RBA");
    if (await sp.locator("#e-date").count()) await sp.fill("#e-date", day(0));
    if (await sp.locator("#l0-packages").count()) { await sp.fill("#l0-packages", "40"); await sp.fill("#l0-grossKg", "2480"); }
    if (await sp.locator("#e-packages").count()) { await sp.fill("#e-packages", "40"); await sp.fill("#e-grossKg", "2480"); }
    if (await sp.locator("#e-pod").count()) await sp.selectOption("#e-pod", "nuwaiseeb");
    // (the truck's day at the border, from the haulier's schedule: sailing.tsx, the sending step)
    if (await sp.locator("#sail-etd").count()) await sp.fill("#sail-etd", day(0));
    if (await sp.locator("#sail-eta").count()) await sp.fill("#sail-eta", day(0));
    if (await sp.locator("#e-consignee").count()) await sp.selectOption("#e-consignee", client.id).catch(() => {});
  });
  const sent = await until(brk, (st) => { const x = st.shipments.find((y) => y.id === fileId); return ["INV", "COO", "CMR"].every((ty) => x?.checklist.find((i) => i.type === ty)?.state === "checked"); }, 30000);
  const s1 = sent.shipments.find((x) => x.id === fileId);
  ok(["INV", "COO", "CMR"].every((ty) => s1?.checklist.find((i) => i.type === ty)?.state === "checked"), `the supplier's documents and the CMR are in and checked (${s1?.checklist.map((i) => `${i.type} ${i.state}`).join(", ")})`);
  // nothing waits for a client off Sila to send its documents on: they reach its broker, and customs once the broker shares
  ok(!s1?.checklist.some((i) => i.held), `nothing is held for the client to send on (${s1?.checklist.filter((i) => i.held).map((i) => i.type).join(", ") || "none"})`);

  // the documents customs uses, sent on by the broker in its client's seat (the client's own answer on its own files)
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}#documents`); await brk.waitForTimeout(1800);
  {
    const open = brk.getByRole("button", { name: /^Send documents$/ }).first();
    ok(await open.count() > 0, "the broker sends its client's documents on, as the importer does on its own files");
    if (await open.count()) {
      await open.click(); await brk.getByRole("dialog").waitFor(); await brk.waitForTimeout(1200);
      const next = brk.getByRole("dialog").getByRole("button", { name: /^Send$/ });
      if (!(await next.isDisabled())) { await next.click(); await brk.waitForTimeout(1500); }
    }
    await desk.goto(`${B}/customs/pack/?id=${fileId}`); await desk.waitForTimeout(2000);
    ok(/Dasman General Trading/.test(await main(desk)), "customs' pre-arrival desk reads the file before arrival, under the client's name");
  }

  // the declaration: the clerk prepares it, the licensed broker approves it
  await clerk.goto(`${B}/broker/declaration/?id=${fileId}`); await clerk.waitForTimeout(1800);
  await clerk.getByRole("button", { name: /Prepare the declaration|Send to a licensed broker to sign/ }).click().catch(() => {}); await clerk.waitForTimeout(1500);
  { const anyway = clerk.getByRole("button", { name: /Prepare it anyway|Send it anyway/ }); if (await anyway.count()) { await anyway.click(); await clerk.waitForTimeout(1500); } }
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1800);
  const sheet = await main(brk);
  ok(/Dasman General Trading/.test(sheet) && /118734/.test(sheet), "the declaration sheet names the client as importer, with its importer code");
  await brk.getByRole("button", { name: /Approve and sign/ }).click();
  await signHere(brk, PW.broker, /Approve declaration/);
  const approved = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "approved");
  ok(approved?.shipments.find((x) => x.id === fileId)?.declaration.state === "approved", "the licensed broker approves the declaration for its client");
  // filed, then released: the broker records both, in its client's seat
  await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  ok(/you mark it, in your client's place/.test(await main(brk)), "the sheet tells the broker it marks the release itself, in its client's place");
  await t.filed(brk, fileId, "TMP-NWS-26-7731");
  await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const rel = brk.getByRole("button", { name: /^Mark as released$/ });
  ok(await rel.count() > 0, "for a client off Sila the broker marks the goods released, in its client's seat");
  if (await rel.count()) {
    await rel.first().click(); await brk.waitForTimeout(600);
    const dlg = brk.getByRole("dialog");
    await dlg.locator("#rel-ref").fill("REL-NWS-26-7731");
    await dlg.getByRole("button", { name: /^Mark as released$/ }).click(); await brk.waitForTimeout(1200);
  }
  const done = await until(brk, (st) => !!st.shipments.find((x) => x.id === fileId)?.declaration.release);
  ok(!!done?.shipments.find((x) => x.id === fileId)?.declaration.release, "the goods are released; the file closes on it");
  await brk.screenshot({ path: `${t.OUT}/broker-clients-1-off.png`, fullPage: true });

  // ── a client on Sila, which appointed the broker itself (parties.cjs): the broker opens its file, the client reads it ──
  const st2 = await t.state(brk);
  const onSila = Object.values(st2.orgs).find((o) => o.name.en.startsWith("Bayan Foods"));
  await brk.goto(`${B}/broker/new/?for=${onSila?.id}`); await brk.waitForTimeout(2000);
  await brk.getByRole("button", { name: /A new supplier/ }).click();
  await brk.fill("#new-name", "Shenzhen Brightway Lighting"); await brk.fill("#new-email", "export@brightway.example"); await brk.selectOption("#new-country", "CN");
  await brk.getByRole("button", { name: /^Continue/ }).click(); await brk.waitForTimeout(400);
  await t.pickGoods(brk, ["853952000001"]);
  await brk.getByRole("button", { name: /^Continue/ }).click(); await brk.waitForTimeout(400);
  await brk.getByRole("button", { name: /^Sea$/ }).click();
  await brk.getByRole("button", { name: /^CIF/ }).first().click().catch(() => {});
  const deal2 = await main(brk);
  ok(/Letter of credit/.test(deal2) && /Documentary collection/.test(deal2), "a client on Sila is offered every payment, a bank's included");
  await brk.getByRole("button", { name: /^Letter of credit/ }).click(); await brk.waitForTimeout(300);
  ok(/Your client's bank issues the credit/.test(await main(brk)), "under a credit, the deal's meaning names the client's bank, not the broker's");
  await brk.getByRole("button", { name: /^Paper bill of lading/ }).click().catch(() => {});
  await brk.getByRole("button", { name: /^Continue/ }).click(); await brk.waitForTimeout(400);
  await brk.selectOption("#post", "shuwaikh");
  await brk.getByRole("button", { name: /^Continue/ }).click().catch(() => {}); await brk.waitForTimeout(400);
  await brk.getByRole("button", { name: /^Open the file/ }).click();
  await brk.waitForURL(/broker\/file/, { timeout: 15000 }); await brk.waitForTimeout(1500);
  const file2 = new URL(brk.url()).searchParams.get("id");
  const o2 = await until(col, (st) => st.shipments.some((x) => x.id === file2));
  const f2 = o2?.shipments.find((x) => x.id === file2);
  ok(f2?.importer === onSila?.id && f2?.broker === brokerOrg.id && f2?.payment === "lc", `the broker opens a file (${file2}) for its client on Sila, under a credit`);
  await col.goto(`${B}/trade/shipment/?id=${file2}`); await col.waitForTimeout(1800);
  const own = await main(col);
  ok(/Shenzhen Brightway/.test(own) && /Al-Waha/.test(own), "the client reads the file as its own, its broker named on it");
  ok(/letter of credit|Apply for the letter of credit|credit/i.test(own), "the client's own steps are its: the credit is its to apply for");
  await brk.screenshot({ path: `${t.OUT}/broker-clients-2-on.png`, fullPage: true });

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
