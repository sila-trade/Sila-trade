// Every kind of party, one import by road from a GCC country, from an empty database: steel office furniture from
// Saudi Arabia by truck through the Nuwaiseeb border, paid in advance. The supplier's GCC certificate of origin makes
// it duty-free; the forwarder sends the CMR consignment note; the broker files, customs at the border is told, the
// truck is released and delivers. BASE=http://localhost:8080 node tests/e2e-live/everyone-road.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, signHere, until, day, openOnLink, send, release } = t;
  const { adm, brk, clerk, imp, col, desk, brokerOrg } = await parties(t);

  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Al-Jazeera Steel Furniture Factory"); await col.fill("#new-email", "sales@jazeerasteel.example"); await col.selectOption("#new-country", "SA");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["940310100000"]); // metal office desks
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^(Land|Road)/ }).click();
  await col.getByRole("button", { name: /^DAP|^EXW|^FCA/ }).first().click().catch(() => {});
  await col.getByRole("button", { name: /Paid in advance/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickPlace(col, "Dammam"); await col.fill("#etd", day(0)); await col.fill("#eta", day(0));
  await col.selectOption("#forwarder", "__new");
  await col.fill("#fwd-name", "Dammam Overland Transport"); await col.fill("#fwd-email", "ops@dammamoverland.example"); await col.selectOption("#fwd-country", "SA");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Open the file/ }).click(); await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId) && st.requests.filter((r) => r.shipment === fileId).length >= 2);
  const s0 = opened.shipments.find((x) => x.id === fileId);
  ok(s0?.mode === "land" && s0?.payment === "advance", `the colleague opens the file (${fileId}): by road from Saudi Arabia, paid in advance (${s0?.mode}, ${s0?.post})`);
  ok(s0.post === "nuwaiseeb" && ["CMR", "PRE"].every((ty) => s0.checklist.some((i) => i.type === ty)), "by road: the Nuwaiseeb border post, a CMR consignment note, and the broker's land pre-clearance");
  const orgNamed = (n) => Object.values(opened.orgs).find((o) => o.name.en.startsWith(n));
  const sup = orgNamed("Al-Jazeera Steel"), fwd = orgNamed("Dammam Overland");
  const tok = (org) => opened.requests.find((r) => r.shipment === fileId && r.to === org?.id)?.token;

  // Sila's reviewer checks the supplier in its registry (registered to make goods) and with its chamber, signed
  const kyb = async (check, note, activity) => {
    await adm.goto("about:blank"); await adm.goto(`${B}/admin/monitoring/`); await adm.waitForTimeout(1500);
    await adm.getByRole("tab", { name: /Companies/ }).click().catch(() => adm.getByRole("button", { name: /Companies/ }).click()); await adm.waitForTimeout(600);
    const card = adm.locator("main > div, main section, main [class*=card]").filter({ hasText: "Al-Jazeera Steel" }).filter({ hasText: check }).last();
    const row = card.locator("li").filter({ hasText: check });
    const mark = row.getByRole("button", { name: "Mark checked" });
    if (!(await mark.count())) return ok(false, `the reviewer can't mark ${check.toLowerCase()} checked: ${(await main(adm)).split("\n").slice(0, 40).join(" / ")}`);
    await mark.first().click(); await adm.waitForTimeout(400);
    await adm.getByLabel("Note").fill(note);
    if (activity) await adm.selectOption("#kyb-activity", activity);
    await adm.getByRole("button", { name: "Continue to sign" }).click();
    await signHere(adm, PW.staff);
    return ok(true, `Sila's reviewer checks the supplier's ${check.toLowerCase()}, signed`);
  };
  await kyb("Company registry", "Ministry of Commerce, Saudi Arabia: CR 2050118870, registered to manufacture metal furniture", "maker");
  await kyb("Chamber of commerce", "Asharqia Chamber: member 118870, in good standing");
  const kybd = await until(col, (st) => st.orgs[sup.id]?.activity === "maker" && st.orgs[sup.id]?.kyb?.checks.chamber.state === "ok");
  ok(kybd.orgs[sup.id]?.activity === "maker" && kybd.orgs[sup.id]?.kyb?.checks.chamber.state === "ok", "the supplier is on record as a producer, its chamber confirmed");

  // the supplier's documents: a GCC certificate of origin makes the goods duty-free
  const sp = await page("supplier"); sp.link = tok(sup);
  const docOnLink = async (who, token, signer, name, fill) => {
    if (!(await openOnLink(who, token, name))) return ok(false, `the link has no ${name.toLowerCase()} to upload: ${(await main(who)).split("\n").slice(0, 30).join(" / ")}`);
    await fill();
    return ok(await send(who, signer, name), `${name.toLowerCase()} sent, signed`);
  };
  await docOnLink(sp, tok(sup), "Faisal Al-Qahtani", "Commercial invoice", async () => {
    await sp.fill("#e-number", "JSF-INV-26-0814"); await sp.fill("#e-date", day(0));
    // a Saudi supplier invoices in riyals, whatever currency the importer opened the file in
    await sp.locator("#e-currency").selectOption("SAR");
    await sp.fill("#l0-desc", "Steel office desks, 160 x 80 cm"); await sp.fill("#l0-hs", "940310100000"); await sp.fill("#l0-qty", "60"); await sp.fill("#l0-unitPrice", "640");
    if (await sp.locator("#l0-origin").count()) await sp.locator("#l0-origin").selectOption("SA");
  });
  await docOnLink(sp, tok(sup), "Faisal Al-Qahtani", "Packing list", async () => {
    await sp.fill("#e-number", "JSF-PL-26-0814"); await sp.fill("#e-date", day(0));
    await sp.fill("#l0-packages", "60"); await sp.fill("#l0-netKg", "3300"); await sp.fill("#l0-grossKg", "3720");
  });
  await docOnLink(sp, tok(sup), "Faisal Al-Qahtani", "Certificate of origin", async () => {
    await sp.fill("#e-number", "SCC-GCC-26-118870");
    if (await sp.locator("#e-issuingBody").count()) await sp.fill("#e-issuingBody", "Asharqia Chamber");
    await sp.selectOption("#e-form", "gcc"); await sp.selectOption("#e-issuedIn", "SA");
    await sp.getByText("as the producer", { exact: false }).click();
  });
  // the forwarder's CMR consignment note, with the truck
  const fw = await page("forwarder"); fw.link = tok(fwd);
  await docOnLink(fw, tok(fwd), "Saeed Al-Dosari", "CMR", async () => {
    await fw.fill("#e-number", "DOT-CMR-26-55102"); if (await fw.locator("#e-plate").count()) await fw.fill("#e-plate", "KSA 4721 RBA");
    if (await fw.locator("#e-date").count()) await fw.fill("#e-date", day(0));
    if (await fw.locator("#l0-packages").count()) { await fw.fill("#l0-packages", "60"); await fw.fill("#l0-grossKg", "3720"); }
  });
  const sent = await until(col, (st) => { const x = st.shipments.find((y) => y.id === fileId); return ["INV", "PL", "COO", "CMR"].every((ty) => x?.checklist.find((i) => i.type === ty)?.state === "checked"); });
  const s1 = sent.shipments.find((x) => x.id === fileId);
  ok(["INV", "PL", "COO", "CMR"].every((ty) => s1.checklist.find((i) => i.type === ty)?.state === "checked"), `the supplier's documents and the CMR are in and checked (${s1.checklist.map((i) => `${i.type} ${i.state}`).join(", ")})`);
  console.error(JSON.stringify(s1.checks.filter((c) => c.state !== "pass").map((c) => `${c.key}:${c.state}:${c.detail.en}`)));
  const invoice = sent.docs[s1.checklist.find((i) => i.type === "INV")?.doc];
  ok(invoice?.currency === "SAR" && invoice?.total === 38400, `the invoice is in riyals (${invoice?.currency} ${invoice?.total}), the file in ${s1.currency}`);

  // the importer's signature authentication; the broker's pre-clearance in MicroClear before the truck reaches the border
  const submitOwn = async (who, pw, base, name, fill) => {
    await who.goto("about:blank"); await who.goto(`${B}${base}?id=${fileId}#documents`); await who.waitForTimeout(1800);
    const row = who.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Submit|Send a correction|Upload)$/ });
    if (!(await row.count())) return ok(false, `${name}: no way to submit it on the file (${base}): ${(await who.locator("main li").allInnerTexts()).map((x) => x.split("\n")[0]).join(" / ")}`);
    await row.first().click(); await who.waitForTimeout(500);
    await who.locator("input[type=file]").first().setInputFiles(t.file(`${name.replace(/\W+/g, "-")}.pdf`, name)); await who.waitForTimeout(1500);
    await fill(who);
    return ok(await send(who, pw, name), `${base.startsWith("/broker") ? "the broker" : "the importer"} submits the ${name.toLowerCase()}, signed`);
  };
  const fillIn = (number, body, valid) => async (w) => { await w.fill("#e-number", number); for (const [id, v] of [["#e-issuingBody", body], ["#e-validUntil", valid], ["#e-date", day(0)]]) if (await w.locator(id).count()) await w.fill(id, v); };
  await submitOwn(col, PW.colleague, "/trade/shipment/", "Signature authentication", fillIn("KCCI-SA-26-55109", "Kuwait Chamber of Commerce and Industry", day(365)));
  await submitOwn(brk, PW.broker, "/broker/file/", "Land pre-clearance", fillIn("PRE-NWS-26-20881", "KGAC, MicroClear", day(30)));

  // everything reaches the importer first: released to the broker and customs at Nuwaiseeb, signed
  await release(col, PW.colleague, fileId, [/^Customs/]);
  const rel = await until(brk, (st) => !st.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.held));
  ok(!rel.shipments.find((x) => x.id === fileId)?.checklist.some((i) => i.held), "the importer's colleague releases the documents to the broker and customs, signed");
  // declared with no duty (GCC origin), checked, released at the border, delivered
  const ready = await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.checklist.every((i) => i.state === "checked"), 20000);
  const rs = ready.shipments.find((x) => x.id === fileId);
  ok(rs?.checklist.every((i) => i.state === "checked"), `every document is in and checked (${rs?.checklist.filter((i) => i.state !== "checked").map((i) => `${i.type} ${i.state}`).join(", ") || "all"})`);
  await clerk.goto(`${B}/broker/declaration/?id=${fileId}`); await clerk.waitForTimeout(1800);
  await clerk.getByRole("button", { name: /Prepare the declaration/ }).click().catch(() => {}); await clerk.waitForTimeout(1500);
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1800);
  await brk.getByRole("button", { name: /Approve and sign/ }).click();
  await signHere(brk, PW.broker, /Approve declaration/);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "approved");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  const est = (await main(brk)).match(/Sila's estimate: (KWD.[\d,.]+)/)?.[1];
  ok(/KWD.0\.000/.test(est ?? ""), `Sila's duty estimate: none, goods of GCC origin (${est})`);
  const sheet = await main(brk);
  ok(/SAR 38,400|Value \(SAR\)[\s\S]*38,400/.test(sheet), "the declaration sheet totals the invoice in its own currency, riyals");
  await brk.fill("#d-temp", "TD-26-0940881"); await brk.fill("#d-duty", "0");
  await brk.getByRole("button", { name: "Record the declaration" }).click(); await brk.waitForTimeout(1500);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "filed");
  await desk.goto(`${B}/customs/pack/?id=${fileId}`); await desk.waitForTimeout(2000);
  ok(/Desks/.test(await main(desk)), "customs' pre-arrival desk sees the file for the Nuwaiseeb border");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1500);
  await brk.fill("#d-final", "KW-26-0940881");
  await brk.getByRole("button", { name: "Record the result" }).click(); await brk.waitForTimeout(1500);
  await until(brk, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "audited");
  // the release opens once the page has the audited result: on a busy machine that is a moment after it loads
  let relBtn;
  for (let i = 0; i < 3; i++) {
    await brk.goto("about:blank"); await brk.goto(`${B}/broker/declaration/?id=${fileId}`);
    relBtn = brk.getByRole("button", { name: "Record the release" });
    if (await relBtn.waitFor({ timeout: 10000 }).then(() => relBtn.isEnabled(), () => false)) break;
    await brk.waitForTimeout(2000);
  }
  if (await relBtn.isEnabled()) { await relBtn.click(); await brk.waitForTimeout(1500); }
  else ok(false, `the broker can't record the release: ${(await main(brk)).split("\n").slice(-12).join(" / ")}`);
  const relSt = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.declaration.state === "released");
  ok(relSt.shipments.find((x) => x.id === fileId)?.declaration.state === "released", "released at the border (recorded from MicroClear)");
  await brk.goto("about:blank"); await brk.goto(`${B}/broker/file/?id=${fileId}`); await brk.waitForTimeout(1800);
  const collect = brk.getByRole("button", { name: /^Mark collected/ });
  await collect.first().waitFor({ timeout: 10000 }).catch(() => {});
  if (await collect.count()) { await collect.first().click(); await brk.waitForTimeout(1500); }
  const done = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.port?.collectedAt);
  ok(!!done.shipments.find((x) => x.id === fileId)?.port?.collectedAt, "the truck leaves the border post and delivers: done");
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}`); await col.waitForTimeout(1800);
  await col.screenshot({ path: `${t.OUT}/road-2-done.png`, fullPage: true });

  await col.screenshot({ path: `${t.OUT}/road-1-file.png`, fullPage: true });

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
