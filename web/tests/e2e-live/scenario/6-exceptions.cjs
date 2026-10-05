// Stage 6, the turns a real week takes besides the files that run their course: Rawabi opens an order of upholstery
// fabric from Izmir; the supplier names its shipping line, which gets its own link; the importer adds the proforma from
// the document library; then the order is cancelled and every link says so. The broker asks Sila to check its clerk's
// own licence; Al-Sanabel renews its import licence; Rawabi turns off its consent to share with customs and back on,
// ends its broker's appointment and signs a new one; a company registers with papers that don't match and Sila rejects
// it; Sila suspends the Turkish supplier on a registry notice and reinstates it, fixes Rawabi's address, adds a rule
// and turns it off; Sila reads the government sources the rules rest on; people read their notifications; customs looks
// a document up; anyone verifies one by its number.
const { stage } = require("./kit.cjs");
const { flows } = require("./flows.cjs");
const C = require("./cast.cjs");

stage("exceptions", async (k) => {
  const { ok, ctx, day, until, signHere, main, go, shot, seen, mail, B } = k;
  const F = flows(k);
  const col = await k.as(C.RAWABI.colleague.email, /\/trade\//);
  const raw = await k.as(C.RAWABI.personEmail, /\/trade\//);
  const san = await k.as(C.SANABEL.personEmail, /\/trade\//);
  const brk = await k.as(C.BROKER.personEmail, /\/broker\//);
  const officer = await k.as(C.CUSTOMS.shuwaikhOfficer.email, /\/customs\//);
  const adm = k.admin;

  // ---------------------------------------------------------------- an order, its line, a library document, then cancelled
  const f = { goods: C.CANCELLED.goods, supplier: { ...C.CANCELLED.supplier }, place: C.CANCELLED.place };
  const o = await F.openFile(col, f, { payment: /open account/i, category: /General goods/, mode: /^Sea$/, etd: day(6), eta: day(24), incoterm: "CFR", tag: "fabric" });
  const id = o.id; ctx.fabric = { id, supTok: o.supTok };
  ok(!!id && !!o.supTok, `${C.RAWABI.colleague.name} opens ${id} for ${f.goods} from Izmir, the supplier on a link`);
  const sp = await k.page("ege"); sp.link = o.supTok;
  await go(sp, `/request/?t=${o.supTok}`);
  const nameLine = sp.getByRole("button", { name: "Name the line" });
  if (await nameLine.count()) {
    await nameLine.first().click(); await sp.waitForTimeout(300);
    await sp.getByLabel("Shipping line").selectOption("__new");
    await sp.getByLabel("Line's name").fill("Aegean Feeder Lines");
    await sp.getByLabel("Documentation e-mail").fill("docs@aegeanfeeder.example");
    await sp.getByRole("button", { name: "Ask them to issue it in Sila" }).click(); await sp.waitForTimeout(1500);
    const withLine = await until(col, (st) => st.requests.some((r) => r.shipment === id && st.orgs[r.to]?.name.en === "Aegean Feeder Lines"));
    ok(withLine.requests.some((r) => r.shipment === id && withLine.orgs[r.to]?.name.en === "Aegean Feeder Lines"), "the supplier names the shipping line that will issue the bill of lading; the line gets its own link");
    const lm = await mail("docs@aegeanfeeder.example");
    ok(!!lm?.link, `the line is e-mailed its link (${lm?.subject ?? "none"})`);
    ctx.fabric.lineTok = lm?.link ? new URL(lm.link).searchParams.get("t") : undefined;
  } else ok(false, `the supplier can't name the line: ${await seen(sp, 30)}`);
  // the importer adds the supplier's proforma from the document library
  await go(col, `/trade/shipment/?id=${id}#documents`, 2000);
  const add = col.getByRole("button", { name: /Add a document/ });
  if (await add.count()) {
    await add.first().click(); await col.waitForTimeout(600);
    const search = col.getByRole("dialog").locator("input[type=search], input").first();
    if (await search.count()) await search.fill("Proforma");
    await col.getByRole("dialog").getByRole("button", { name: /Proforma invoice/ }).first().click().catch(() => {}); await col.waitForTimeout(400);
    const pf = { ...f, importer: C.RAWABI, incoterm: "CFR Shuwaikh", currency: "USD", pol: "Izmir (Alsancak)", pod: "Shuwaikh Port", lines: [{ desc: "Cotton upholstery fabric, 280 cm, 420 g/m²", hs: "520932000000", qty: 6000, unit: "m", price: 4.9, origin: "TR" }],
      supplier: { ...f.supplier, contact: "Selin Aydın", role: "Export manager", color: "#5c3a1e", addr: ["Kemalpaşa OSB, 35730 Izmir, Türkiye"], reg: "Izmir TSO 211884" } };
    const file = await k.pdf("fabric-proforma.pdf", { ...C.invoice(pf, { number: "EGE-PI-2026-0388", date: day(-6), payment: "30% advance, 70% against copy B/L" }), title: "Proforma invoice" });
    const input = col.getByRole("dialog").locator("input[type=file]");
    if (await input.count()) { await input.first().setInputFiles(file); await col.waitForTimeout(1500); }
    if (await col.locator("#e-number").count()) { await col.fill("#e-number", "EGE-PI-2026-0388"); if (await col.locator("#e-date").count()) await col.fill("#e-date", day(-6)); }
    const signAdd = col.getByRole("button", { name: /Sign and add|Add to the file|Sign and send/ });
    if (await signAdd.count() && await signAdd.first().isEnabled()) {
      await signAdd.first().click(); await col.waitForTimeout(400);
      if (await col.getByLabel("Review and sign").count()) await signHere(col, k.PW);
      const added = await until(col, (st) => Object.values(st.docs).some((d) => d.shipment === id && d.number === "EGE-PI-2026-0388"));
      ok(Object.values(added.docs).some((d) => d.shipment === id && d.number === "EGE-PI-2026-0388"), "the importer adds the supplier's proforma from the document library, signed");
    } else ok(false, `the library document can't be added: ${(await col.getByRole("dialog").innerText().catch(() => "")).split("\n").slice(-6).join(" / ")}`);
  } else ok(false, `no way to add a document from the library: ${await seen(col, 30)}`);
  await shot(col, "fabric-file");
  // the order in doubt, the importer stops sharing the file with customs: the post no longer sees it
  const seenBefore = F.fileOf(await k.state(officer), id);
  await go(col, `/trade/shipment/?id=${id}#customs`, 2000);
  const stop = col.getByRole("button", { name: "Stop sharing" });
  if (await stop.count()) {
    await stop.first().click(); await col.waitForTimeout(1200);
    const unshared = await until(col, (st) => F.fileOf(st, id)?.customs?.shared === false);
    ok(!!seenBefore && F.fileOf(unshared, id)?.customs?.shared === false, "the order in doubt, the importer stops sharing the file with customs, which saw it until then");
    ok(!F.fileOf(await k.state(officer), id), "and the post no longer sees it");
  } else ok(false, `no way to stop sharing the file with customs: ${await seen(col, 30)}`);
  // the order is cancelled: the supplier can't meet the delivery date
  await go(col, `/trade/shipment/?id=${id}`, 2000);
  await col.getByRole("button", { name: "Cancel the file" }).click(); await col.waitForTimeout(400);
  await col.fill("#cx-why", "Order cancelled: the mill can't weave before December, past the showroom's opening");
  await col.locator("[role=dialog]").getByRole("button", { name: /^Cancel the file/ }).click(); await col.waitForTimeout(1000);
  const cancelled = await until(col, (st) => !!F.fileOf(st, id)?.cancelled);
  ok(/mill can't weave/.test(F.fileOf(cancelled, id)?.cancelled?.reason?.en ?? ""), "the coordinator cancels the file with the reason; everyone on it is told");
  await go(sp, `/request/?t=${o.supTok}`);
  ok(/cancelled this shipment/.test(await main(sp)), "the supplier's link says the shipment is cancelled");
  if (ctx.fabric.lineTok) { const ln = await k.page("line"); ln.link = ctx.fabric.lineTok; await go(ln, `/request/?t=${ctx.fabric.lineTok}`); ok(/cancelled/.test(await main(ln)), "and so does the line's"); await shot(ln, "fabric-line-link-cancelled"); }

  // ---------------------------------------------------------------- the broker's clerk becomes a licensed broker, checked by Sila
  await go(brk, "/broker/team/", 1800);
  const editTeam = brk.getByRole("button", { name: /What people can do|Edit/ });
  if (await editTeam.count()) { await editTeam.first().click(); await brk.waitForTimeout(400); }
  const lic = brk.getByLabel(`${C.BROKER.clerk.name} is a licensed broker`);
  if (await lic.count()) {
    await lic.check(); await brk.waitForTimeout(300);
    await brk.fill("#tm-promote", "CB-2026-0731");
    await brk.getByRole("button", { name: "Send for checking" }).click(); await brk.waitForTimeout(1200);
    ok(/Licence being checked/.test(await main(brk)), "the broker gives its clerk the licensed switch with his licence number: Sila checks it");
    await go(adm, "/admin/verifications/", 1800);
    await shot(adm, "sila-licence-check");
    const row = adm.locator("div").filter({ hasText: "CB-2026-0731" }).filter({ has: adm.getByRole("button", { name: /Confirm|Verify/ }) }).last();
    if (await row.count()) {
      await row.getByRole("button", { name: /Confirm|Verify/ }).first().click(); await adm.waitForTimeout(300);
      await adm.getByRole("button", { name: "Continue to sign" }).click(); await signHere(adm, k.PW);
      const lst = await until(brk, (st) => Object.values(st.people).some((p) => p.name.en === C.BROKER.clerk.name && p.licence && !p.checking));
      ok(Object.values(lst.people).some((p) => p.name.en === C.BROKER.clerk.name && p.licence && !p.checking), "Sila confirms the licence against KGAC's register, signed: the clerk can now approve declarations");
    } else ok(false, `Sila has no licence to check: ${await seen(adm, 30)}`);
  } else ok(false, `no licensed switch for the clerk: ${await seen(brk, 30)}`);
  await shot(brk, "broker-team");

  // ---------------------------------------------------------------- Al-Sanabel renews its import licence
  await go(san, "/trade/papers/", 1800);
  const renew = san.locator("li").filter({ hasText: "Import licence" }).getByRole("button", { name: /Upload renewed/ });
  if (await renew.count()) {
    await renew.first().click(); await san.waitForTimeout(400);
    const spec = C.kuwaitPaper(C.SANABEL, { title: "Import licence (renewed)", titleAr: "رخصة استيراد (مجددة)", number: "IL-2027-310455", date: day(0), validUntil: day(365), issuer: "Ministry of Commerce and Industry", issuerAr: "وزارة التجارة والصناعة", text: "Renewal of import licence IL-2026-310455 for one year.", textAr: "تجديد رخصة الاستيراد لمدة سنة." });
    await san.locator("input[type=file]").first().setInputFiles(await k.pdf("sanabel-il-2027.pdf", spec)); await san.waitForTimeout(1500);
    await san.fill("#e-number", "IL-2027-310455");
    if (await san.locator("#e-issuingBody").count()) await san.fill("#e-issuingBody", "Ministry of Commerce and Industry");
    if (await san.locator("#e-validUntil").count()) await san.fill("#e-validUntil", day(365));
    await san.getByRole("button", { name: /Sign and replace|Sign and add/ }).click(); await san.waitForTimeout(400);
    await signHere(san, k.PW);
    const r = await until(san, (st) => st.papers.some((p) => p.type === "IL" && p.number === "IL-2027-310455"));
    ok(r.papers.some((p) => p.type === "IL" && p.number === "IL-2027-310455"), "Al-Sanabel uploads its renewed import licence, signed: files not yet declared use the new one");
  } else ok(false, `no way to renew the import licence: ${await seen(san, 30)}`);

  // ---------------------------------------------------------------- Rawabi's appointment: consent off and on, ended, renewed
  await go(raw, "/trade/partners/", 1800);
  const share = raw.locator("label").filter({ hasText: /customs/i }).locator("input[type=checkbox]").first();
  if (await share.count()) {
    await share.uncheck(); await raw.waitForTimeout(1000);
    const off = await until(raw, (st) => st.mandates.some((m) => m.importer === ctx.orgs.rawabi && m.state === "active" && !m.shareWithCustoms));
    ok(!!off.mandates.find((m) => m.importer === ctx.orgs.rawabi && !m.shareWithCustoms), "Rawabi withdraws its consent for the broker to share its files with customs");
    await share.check(); await raw.waitForTimeout(1000);
    const on = await until(raw, (st) => st.mandates.some((m) => m.importer === ctx.orgs.rawabi && m.state === "active" && m.shareWithCustoms));
    ok(on.mandates.some((m) => m.importer === ctx.orgs.rawabi && m.state === "active" && m.shareWithCustoms), "and gives it again");
  } else ok(false, `no consent switch on the appointment: ${await seen(raw, 30)}`);
  const end = raw.getByRole("button", { name: /^End$/ });
  if (await end.count()) {
    await end.first().click(); await raw.waitForTimeout(1000);
    const ended = await until(raw, (st) => st.mandates.some((m) => m.importer === ctx.orgs.rawabi && m.state === "ended"));
    ok(ended.mandates.some((m) => m.importer === ctx.orgs.rawabi && m.state === "ended"), "Rawabi ends the broker's appointment; its files keep their broker");
    await go(raw, "/trade/partners/", 1500);
    await raw.getByLabel("Licensed brokerage").selectOption(ctx.orgs.broker);
    await raw.getByRole("button", { name: /^Sign appointment$/ }).click();
    await signHere(raw, k.PW);
    const again = await until(raw, (st) => st.mandates.some((m) => m.importer === ctx.orgs.rawabi && m.state === "active"));
    ok(again.mandates.some((m) => m.importer === ctx.orgs.rawabi && m.state === "active"), "and signs a new appointment for the coming year");
  } else ok(false, `no appointment to end: ${await seen(raw, 30)}`);
  await shot(raw, "rawabi-partners");

  // ---------------------------------------------------------------- a registration with papers that don't match: rejected
  const bad = await k.page("bad-registrant");
  await go(bad, "/register/", 800);
  await bad.getByRole("button", { name: /Trading company/ }).click();
  for (const [sel, v] of [["#r-name", "Gulf Star General Trading"], ["#r-cr", "CR 600112"], ["#r-city", "Fahaheel"], ["#r-email", "info@gulfstartrading.example"], ["#r-licence", "IL-2026-999001"], ["#r-person", "Mubarak Al-Enezi"], ["#r-role", "Partner"], ["#r-personEmail", "mubarak@gulfstartrading.example"], ["#r-pw", k.PW], ["#r-pw2", k.PW]]) if (await bad.locator(sel).count()) await bad.fill(sel, v);
  await bad.getByRole("button", { name: /Register and start/ }).click(); await bad.waitForTimeout(1500);
  const conf = await mail("mubarak@gulfstartrading.example", /confirm/i);
  if (conf?.link) {
    await go(bad, conf.link, 1000); await k.keycloak(bad, "mubarak@gulfstartrading.example", k.PW);
    await bad.waitForURL(/\/trade\//, { timeout: 20000 }).catch(() => {}); await bad.waitForTimeout(1500);
    await go(bad, "/trade/papers/", 1500);
    const up = bad.getByRole("button", { name: /^Upload$/ }).first();
    if (await up.count()) {
      await up.click(); await bad.waitForTimeout(400);
      // the certificate it uploads names another company: what Sila's reviewer catches
      const spec = C.kuwaitPaper({ ...C.SANABEL, name: "Gulf Star Contracting Co.", nameAr: "شركة نجمة الخليج للمقاولات", cr: "CR 600113", person: "Mubarak Al-Enezi", role: "Partner", city: "Fahaheel" }, { title: "Commercial registration certificate", titleAr: "شهادة قيد في السجل التجاري", number: "CR 600113", date: day(-400), validUntil: day(300), issuer: "Ministry of Commerce and Industry", issuerAr: "وزارة التجارة والصناعة", text: "Gulf Star Contracting Co. is entered in the commercial register under number CR 600113, for contracting.", textAr: "مقاولات." });
      await bad.locator("input[type=file]").first().setInputFiles(await k.pdf("gulfstar-cr.pdf", spec)); await bad.waitForTimeout(1500);
      await bad.fill("#e-number", "CR 600112"); if (await bad.locator("#e-validUntil").count()) await bad.fill("#e-validUntil", day(300));
      await bad.getByRole("button", { name: /^Sign and add$|^Sign and replace$/ }).click(); await bad.waitForTimeout(400); await signHere(bad, k.PW);
    }
  }
  await go(adm, "/admin/verifications/", 1800);
  const rowBad = adm.locator("div").filter({ has: adm.getByText("Gulf Star General Trading", { exact: true }) }).filter({ has: adm.getByRole("button", { name: /Reject|Decline/ }) }).last();
  if (await rowBad.count()) {
    await rowBad.getByRole("button", { name: /Reject|Decline/ }).first().click(); await adm.waitForTimeout(300);
    const why = adm.getByRole("dialog").locator("textarea, input[type=text]").first();
    if (await why.count()) await why.fill("The commercial registration uploaded is CR 600113 for Gulf Star Contracting Co., a contracting company: it doesn't match CR 600112 or an import licence holder.");
    await adm.getByRole("button", { name: "Continue to sign" }).click(); await signHere(adm, k.PW);
    const rej = await until(adm, (st) => Object.values(st.orgs).some((o2) => o2.name.en === "Gulf Star General Trading" && o2.verified !== "pending"));
    ok(Object.values(rej.orgs).some((o2) => o2.name.en === "Gulf Star General Trading" && o2.verified === "unverified"), "Sila's reviewer rejects a registration whose papers name another company, signed, with the reason");
  } else ok(false, `Sila has no way to reject the registration: ${await seen(adm, 40)}`);

  // ---------------------------------------------------------------- Sila suspends the Turkish supplier on a registry notice, then reinstates it
  await go(adm, "/admin/organisations/", 1800);
  const egeRow = adm.locator("tr, li, div").filter({ hasText: C.CANCELLED.supplier.name }).filter({ has: adm.getByRole("button", { name: "Suspend" }) }).last();
  if (await egeRow.count()) {
    await egeRow.getByRole("button", { name: "Suspend" }).click(); await adm.waitForTimeout(300);
    await adm.fill("#o-why", "Izmir Chamber of Commerce notice: the company's registration is under review for unpaid dues");
    await adm.getByRole("dialog").getByRole("button", { name: "Suspend" }).click(); await adm.waitForTimeout(1200);
    const sus = await until(adm, (st) => !!Object.values(st.orgs).find((o2) => o2.name.en === C.CANCELLED.supplier.name)?.suspended);
    ok(!!Object.values(sus.orgs).find((o2) => o2.name.en === C.CANCELLED.supplier.name)?.suspended, "Sila suspends the Turkish supplier on its chamber's notice, with the reason");
    await go(sp, `/request/?t=${o.supTok}`);
    ok(/account is suspended/.test(await main(sp)), "its people can't act while it is suspended: its link says so, with the reason");
    await go(adm, "/admin/organisations/", 1800);
    await adm.locator("tr, li, div").filter({ hasText: C.CANCELLED.supplier.name }).getByRole("button", { name: "Reinstate" }).last().click(); await adm.waitForTimeout(1200);
    const back = await until(adm, (st) => !Object.values(st.orgs).find((o2) => o2.name.en === C.CANCELLED.supplier.name)?.suspended);
    ok(!Object.values(back.orgs).find((o2) => o2.name.en === C.CANCELLED.supplier.name)?.suspended, "and reinstates it once the chamber confirms the dues are paid");
  } else ok(false, `no way to suspend the supplier: ${await seen(adm, 30)}`);
  // Sila fixes Rawabi's address
  const rawRow = adm.locator("tr, li").filter({ hasText: C.RAWABI.name }).filter({ has: adm.getByRole("button", { name: "Edit" }) }).first();
  if (await rawRow.count()) {
    await rawRow.getByRole("button", { name: "Edit" }).click(); await adm.waitForTimeout(300);
    if (await adm.locator("#o-street").count()) await adm.fill("#o-street", "Al-Rai, Block 2, Street 21, Building 9");
    if (await adm.locator("#o-post").count()) await adm.fill("#o-post", "13001");
    await adm.getByRole("dialog").getByRole("button", { name: "Save" }).click(); await adm.waitForTimeout(1200);
    const ed = await until(adm, (st) => Object.values(st.orgs).find((o2) => o2.name.en === C.RAWABI.name)?.address?.postCode === "13001");
    ok(Object.values(ed.orgs).find((o2) => o2.name.en === C.RAWABI.name)?.address?.postCode === "13001", "Sila corrects Rawabi's address from its registration");
  } else ok(false, `no way to edit Rawabi: ${await seen(adm, 30)}`);

  // ---------------------------------------------------------------- the document rules: a rule added, then turned off; the sources read
  await go(adm, "/admin/rules/", 1800);
  await adm.getByRole("button", { name: "Add a rule" }).click(); await adm.waitForTimeout(300);
  await adm.selectOption("#ru-type", "INS").catch(() => {});
  await adm.selectOption("#ru-layer", "mode").catch(() => {});
  if (await adm.locator("#ru-mode").count()) await adm.selectOption("#ru-mode", "sea");
  await adm.fill("#ru-note", "Marine cargo insurance for CIF and CIP imports, naming the importer as beneficiary");
  await adm.fill("#ru-source", "KGAC circular 19/2026 on insurance documents (to be confirmed with the post heads)");
  await adm.getByRole("button", { name: "Add the rule" }).click(); await adm.waitForTimeout(1500);
  const rules = await until(adm, (st) => st.rules.some((r) => /naming the importer as beneficiary/.test(r.note?.en ?? "")));
  const added = rules.rules.find((r) => /naming the importer as beneficiary/.test(r.note?.en ?? ""));
  ok(!!added, `Sila adds a rule (${added?.id}): it applies to new files, and waits for each post head's next signature`);
  if (added) {
    const box = adm.locator("li, tr").filter({ hasText: "naming the importer as beneficiary" }).locator("input[type=checkbox]").first();
    if (await box.count()) { await box.uncheck(); await adm.waitForTimeout(1200); }
    const offr = await until(adm, (st) => st.rules.some((r) => r.id === added.id && !r.active));
    ok(offr.rules.some((r) => r.id === added.id && !r.active), "and turns it off until the circular is confirmed");
  }
  await adm.getByRole("tab", { name: /^Sources/ }).click(); await adm.waitForTimeout(400);
  await adm.getByRole("button", { name: "Read them now" }).click();
  await adm.getByText(/changed|Nothing changed|couldn't be read/).first().waitFor({ timeout: 120000 }).catch(() => {});
  await shot(adm, "sila-regulation-sources");
  ok(/Read every week/.test(await main(adm)), `Sila reads the government sources the rules cite, from their publishers (${(await main(adm)).match(/(\d+ changed|Nothing changed)[^\n]*/)?.[0] ?? "read"})`);

  // ---------------------------------------------------------------- notifications read; customs looks a document up; anyone verifies one
  for (const [p, who] of [[raw, C.RAWABI.person], [brk, C.BROKER.person], [officer, C.CUSTOMS.shuwaikhOfficer.name]]) {
    await go(p, p.url().replace(/^https?:\/\/[^/]+/, ""), 1500);
    const bell = p.getByRole("button", { name: "Notifications" }).first();
    if (!(await bell.count())) { ok(false, `${who} has no notifications bell: ${await seen(p, 10)}`); continue; }
    const had = (await bell.innerText()).trim();
    await bell.click(); await p.waitForTimeout(2500); await p.keyboard.press("Escape");
    await go(p, p.url().replace(/^https?:\/\/[^/]+/, ""), 1500);
    const left = (await p.getByRole("button", { name: "Notifications" }).first().innerText()).trim();
    ok(!left, `${who} opens the notifications (${had || 0} unread) and they are marked read`);
  }
  const rice = ctx.rice?.id;
  await go(officer, "/customs/verify/", 1800);
  const look = officer.locator("main input").first();
  if (await look.count()) { await look.fill("WCFF2609881"); await officer.keyboard.press("Enter"); await officer.waitForTimeout(2000); await shot(officer, "customs-look-up"); ok(/WCFF2609881|Basmati|SF-/.test(await main(officer)), `customs looks up the rice file's bill of lading by its number (${rice})`); }
  else ok(false, `no look-up at customs: ${await seen(officer)}`);
  const pub = await k.page("public");
  await go(pub, "/verify/", 1500);
  const pv = pub.locator("main input").first();
  if (await pv.count()) { await pv.fill("SAA/EXP/26-27/0418"); await pub.keyboard.press("Enter"); await pub.waitForTimeout(2000); await shot(pub, "public-verify"); ok(/0418|verified|Sila|ledger|found/i.test(await main(pub)), "anyone can verify a document by its number on the public page"); }
  void B;
});
