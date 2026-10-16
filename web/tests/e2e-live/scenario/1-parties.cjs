// Stage 1, every party, the way production starts: an empty database (the base scenario) and one Sila staff account.
// Sila's admin brings in customs (the heads of four posts and the pre-arrival desk), PAFN and PAI, and a shipping agent
// (banks aren't added: each works through the link the importer sends it); each head signs the post's document rules and manages its officers. Two importers and a brokerage
// register, confirm their e-mail, upload their papers (printed as the ministry and the chamber issue them) and are
// verified; each importer appoints the brokerage; the broker invites a client, who registers from the invitation.
// SCENARIO_PW=… BASE=http://localhost:8080 node tests/e2e-live/scenario/1-parties.cjs
const { stage } = require("./kit.cjs");
const C = require("./cast.cjs");

stage("parties", async (k) => {
  const { B, ok, PW, ctx, day, until, signHere, main, go, shot, mail, seen } = k;
  const reset = await fetch(`${B}/api/test/reset`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenario: "base", staff: { email: C.SILA.email, name: C.SILA.name, username: C.SILA.username, password: PW } }) });
  ok(reset.ok, "an empty database: the base scenario (Sila, customs, the agencies, the posts, the rules) and one Sila staff account");
  for (const key of Object.keys(ctx)) delete ctx[key];
  const adm = k.admin = await k.as("admin", /\/admin\/$/);
  ctx.adminReady = true;
  await shot(adm, "sila-admin-first-sign-in");

  // ---------------------------------------------------------------- an invitation, accepted from its e-mail
  const accept = async (email, home) => {
    const m = await mail(email, /added you|invit/i);
    if (!m?.link) { ok(false, `no invitation e-mail for ${email}`); return null; }
    const p = await k.page(email);
    await go(p, m.link, 1200);
    await p.fill("#password", PW); await p.fill("#again", PW);
    await p.getByRole("button", { name: /^Accept$/ }).click();
    await k.keycloak(p, email, PW);
    await p.waitForURL(home, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(800);
    return ok(home.test(p.url()), `${email} accepts the invitation e-mailed to them, sets a password and signs in`) ? p : null;
  };
  const addPerson = async (orgRow, who) => {
    await go(adm, "/admin/organisations/", 1200);
    const row = adm.locator("tr").filter({ hasText: orgRow }).filter({ has: adm.getByRole("button", { name: "Add a person" }) }).first();
    await row.getByRole("button", { name: "Add a person" }).click(); await adm.waitForTimeout(300);
    await adm.fill("#m-name", who.name); await adm.fill("#m-email", who.email); await adm.fill("#m-title", who.title);
    if (who.post !== undefined) await adm.selectOption("#m-post", who.post);
    await adm.getByRole("button", { name: "Add and invite" }).click(); await adm.waitForTimeout(1500);
  };

  // ---------------------------------------------------------------- customs: four heads of post and the pre-arrival desk
  const heads = {};
  for (const [key, who] of [["shuwaikh", C.CUSTOMS.shuwaikhHead], ["airport", C.CUSTOMS.airportHead], ["nuwaiseeb", C.CUSTOMS.borderHead], ["shuaiba", C.CUSTOMS.shuaibaHead]]) {
    await addPerson("Customs", who);
    heads[key] = await accept(who.email, /\/customs\//);
  }
  await addPerson("Customs", C.CUSTOMS.desk);
  const desk = await accept(C.CUSTOMS.desk.email, /\/customs\//);
  await shot(adm, "sila-admin-organisations");

  // each head signs the post's document rules (production starts with none signed); Shuwaikh's head first sets how
  // much notice the post asks for and turns off a rule the post doesn't use
  const sh = heads.shuwaikh;
  if (sh) {
    await go(sh, "/customs/post/");
    ok(/Not signed\. All rules apply until you sign\./.test(await main(sh)), "Shuwaikh's document rules start unsigned: every rule applies");
    await shot(sh, "customs-post-rules-unsigned");
    const notice = sh.locator("#post-notice, input[type=number]").first();
    if (await notice.count()) { await notice.fill("3"); const saveN = sh.getByRole("button", { name: /^Save/ }).first(); if (await saveN.count()) { await saveN.click(); await sh.waitForTimeout(1200); } }
  }
  for (const [key, p] of Object.entries(heads)) {
    if (!p) continue;
    await go(p, "/customs/post/");
    const signBtn = p.getByRole("button", { name: "Sign the rules for this post" });
    if (!(await signBtn.count())) { ok(false, `the head of ${key} has no rules to sign: ${await seen(p)}`); continue; }
    await signBtn.click(); await p.waitForTimeout(400);
    await signHere(p, PW, "Sign the rules");
    const signed = await until(p, (st) => !!st.posts?.[key]?.approved);
    ok(!!signed.posts?.[key]?.approved && signed.posts[key].approved.rules.length > 10, `the head of ${key} signs the post's document rules (${signed.posts?.[key]?.approved?.rules.length} rules)`);
  }
  if (sh) await shot(sh, "customs-post-rules-signed");

  // Shuwaikh's head adds three officers; one moves to another post the same week and is removed
  const addOfficer = async (head, who) => {
    await go(head, "/customs/officers/", 1500);
    await head.getByRole("button", { name: /Add an officer/ }).click(); await head.waitForTimeout(300);
    await head.fill("#tm-name", who.name); await head.fill("#tm-email", who.email); await head.fill("#tm-title", who.title);
    await head.getByRole("button", { name: "Send the invitation" }).click(); await head.waitForTimeout(1500);
    return accept(who.email, /\/customs\//);
  };
  const officer = sh && await addOfficer(sh, C.CUSTOMS.shuwaikhOfficer);
  const valuer = sh && await addOfficer(sh, C.CUSTOMS.shuwaikhValuer);
  const leaver = sh && await addOfficer(sh, C.CUSTOMS.shuwaikhLeaver);
  if (sh && leaver) {
    await go(sh, "/customs/officers/", 1500);
    const row = sh.locator("li, tr").filter({ hasText: C.CUSTOMS.shuwaikhLeaver.name }).first();
    const remove = row.getByRole("button", { name: /Remove/ });
    if (await remove.count()) {
      await remove.first().click(); await sh.waitForTimeout(400);
      const confirm = sh.getByRole("dialog").getByRole("button", { name: /Remove/ });
      if (await confirm.count()) await confirm.first().click();
      await sh.waitForTimeout(1200);
      const gone = await until(sh, (st) => Object.values(st.people).some((p) => p.name.en === C.CUSTOMS.shuwaikhLeaver.name && p.left));
      ok(Object.values(gone.people).some((p) => p.name.en === C.CUSTOMS.shuwaikhLeaver.name && p.left), "the head removes an officer who moved to another post; their seat is gone");
      await go(leaver, "/customs/", 1500);
      ok(!/\/customs\/$/.test(leaver.url()) || /seat|signed out|sign in/i.test(await main(leaver).catch(() => "")), `the removed officer can't work at the post any more (${leaver.url()})`);
    } else ok(false, `no way to remove an officer: ${await seen(sh)}`);
    await shot(sh, "customs-officers");
  }
  const airportOfficer = heads.airport && await addOfficer(heads.airport, C.CUSTOMS.airportOfficer);

  // ---------------------------------------------------------------- the agencies
  await addPerson("PAI", C.AGENCIES.pai);
  const pai = await accept(C.AGENCIES.pai.email, /\/agency\//);
  await addPerson("PAFN", C.AGENCIES.pafn);
  const pafn = await accept(C.AGENCIES.pafn.email, /\/agency\//);

  // ---------------------------------------------------------------- the directory: a shipping agent
  await go(adm, "/admin/organisations/", 1200);
  await adm.getByRole("button", { name: "Add a shipping line or agent" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#n-en", C.DESKS.agent.name); await adm.fill("#n-ar", "وكالة الشامية البحرية"); await adm.fill("#n-email", C.DESKS.agent.email); await adm.fill("#n-city", "Kuwait City");
  await adm.getByRole("button", { name: /^Add$/ }).click(); await adm.waitForTimeout(1200);
  const dir = await until(adm, (st) => Object.values(st.orgs).some((o) => o.name.en === C.DESKS.agent.name));
  ok(Object.values(dir.orgs).some((o) => o.name.en === C.DESKS.agent.name && o.kind === "carrier"), "Sila adds a shipping agent to the directory");

  // ---------------------------------------------------------------- companies register themselves
  const register = async (co) => {
    const p = await k.page(co.personEmail);
    await go(p, "/register/", 800);
    await p.getByRole("button", { name: co.kind }).click();
    await p.fill("#r-name", co.name); await p.fill("#r-cr", co.cr); await p.fill("#r-city", co.city); await p.fill("#r-email", co.email);
    if (co.licence && (await p.locator("#r-licence").count())) await p.fill("#r-licence", co.licence);
    if (await p.locator("#r-customsCode").count()) await p.fill("#r-customsCode", co.customsCode ?? `1${co.cr.replace(/\D/g, "").slice(-5)}`);
    await p.fill("#r-person", co.person); await p.fill("#r-role", co.role); await p.fill("#r-personEmail", co.personEmail);
    await p.fill("#r-pw", PW); await p.fill("#r-pw2", PW);
    await shot(p, `register-${co.name.split(" ")[0]}`);
    await p.getByRole("button", { name: /Register and start/ }).click(); await p.waitForTimeout(1500);
    const m = await mail(co.personEmail, /confirm/i);
    if (!m?.link) { ok(false, `no confirmation e-mail for ${co.personEmail}`); return p; }
    await go(p, m.link, 1000);
    await k.keycloak(p, co.personEmail, PW);
    await p.waitForURL((u) => !/\/realms\/|verify-email/.test(u.toString()), { timeout: 20000 }); await p.waitForTimeout(2000);
    ok(/\/(trade|broker)\//.test(p.url()), `${co.name} registers, confirms its e-mail from the message Sila sent, and signs in`);
    return p;
  };
  /** registering's second step: each paper the workspace asks for, printed as its issuer would issue it, uploaded and signed */
  const papers = async (p, co, base) => {
    await go(p, `${base}/`, 1500);
    ok(await p.getByRole("heading", { name: "Finish registering" }).count() > 0, `${co.name}: the workspace asks for its papers before anything else`);
    const PAPERS = {
      "Commercial registration": () => C.kuwaitPaper(co, { title: "Commercial registration certificate", titleAr: "شهادة قيد في السجل التجاري", number: co.cr, date: day(-900), validUntil: day(560), issuer: "Ministry of Commerce and Industry", issuerAr: "وزارة التجارة والصناعة",
        text: `${co.name} is entered in the commercial register under number ${co.cr}, at ${co.city}, Kuwait.`, textAr: `قيدت ${co.nameAr} في السجل التجاري برقم ${co.cr}.` }),
      "Import licence": () => C.kuwaitPaper(co, { title: "Import licence", titleAr: "رخصة استيراد", number: co.licence, date: day(-120), validUntil: day(245), issuer: "Ministry of Commerce and Industry", issuerAr: "وزارة التجارة والصناعة",
        text: `${co.name} is licensed to import goods into the State of Kuwait in its own name for one year.`, textAr: "مرخص للشركة باستيراد البضائع إلى دولة الكويت باسمها لمدة سنة." }),
      "Signature authentication (KCCI)": () => C.kuwaitPaper(co, { title: "Authentication of authorised signatories", titleAr: "اعتماد المفوضين بالتوقيع", number: `KCCI-SIG-${co.cr.replace(/\D/g, "")}`, date: day(-60), validUntil: day(305), issuer: "Kuwait Chamber of Commerce and Industry", issuerAr: "غرفة تجارة وصناعة الكويت",
        text: `The Chamber authenticates the signature of ${co.person}, ${co.role}, as authorised to sign for ${co.name}.`, textAr: `تعتمد الغرفة توقيع ${co.person} مفوضاً بالتوقيع عن الشركة.` }),
      "Chamber membership (KCCI)": () => C.kuwaitPaper(co, { title: "Chamber membership certificate", titleAr: "شهادة عضوية", number: `KCCI-M-${co.cr.replace(/\D/g, "")}`, date: day(-200), validUntil: day(165), issuer: "Kuwait Chamber of Commerce and Industry", issuerAr: "غرفة تجارة وصناعة الكويت",
        text: `${co.name} is a member in good standing of the Kuwait Chamber of Commerce and Industry.`, textAr: "الشركة عضو في غرفة تجارة وصناعة الكويت." }),
      "Customs broker licence": () => C.kuwaitPaper(co, { title: "Customs clearance licence", titleAr: "رخصة تخليص جمركي", number: co.licence, date: day(-150), validUntil: day(215), issuer: "General Administration of Customs", issuerAr: "الإدارة العامة للجمارك",
        text: `${co.name} is licensed to clear goods through Kuwait's customs posts for others, its licensed broker ${co.person}.`, textAr: "مرخّص للمكتب بتخليص البضائع للغير في المنافذ الجمركية الكويتية." }),
    };
    let n = 0;
    for (let i = 0; i < 8; i++) {
      // the next paper the step asks for
      const row = p.locator("main li").filter({ has: p.getByRole("button", { name: /^Add$/ }) }).first();
      if (!(await row.count())) break;
      const name = (await row.innerText()).split("\n")[0].trim();
      if (!PAPERS[name]) { ok(false, `${co.name}: no printed paper for "${name}"`); break; }
      await row.getByRole("button", { name: /^Add$/ }).click(); await p.waitForTimeout(400);
      const spec = PAPERS[name]();
      await p.locator("input[type=file]").first().setInputFiles(await k.pdf(`${co.cr.replace(/\W/g, "")}-${name.replace(/\W+/g, "-")}.pdf`, spec)); await p.waitForTimeout(1500);
      await p.fill("#e-number", spec.meta[0][1]);
      if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", spec.issuer.name);
      if (await p.locator("#e-validUntil").count()) await p.fill("#e-validUntil", spec.meta[2][1]);
      await p.getByRole("button", { name: /^Sign and add$|^Sign and replace$/ }).click(); await p.waitForTimeout(400);
      await signHere(p, PW); n++;
    }
    const st = await until(p, (s) => s.papers.filter((x) => s.docs[x.doc]?.file).length >= n);
    ok(n === 4 && st.papers.filter((x) => st.docs[x.doc]?.file).length >= n, `${co.name} uploads its ${n} papers, each signed`);
    await go(p, `${base}/`, 1500);
    ok(!(await p.getByRole("heading", { name: "Finish registering" }).count()), `${co.name} has finished registering: its workspace opens`);
    await shot(p, `papers-${co.name.split(" ")[0]}`);
  };
  const addColleague = async (p, base, who) => {
    await go(p, `${base}/${base === "/broker" ? "team" : "settings"}/`, 1500);
    await p.getByRole("button", { name: /Add a (colleague|person|member)|Add someone|Invite/ }).first().click(); await p.waitForTimeout(300);
    await p.fill("#tm-name", who.name); await p.fill("#tm-email", who.email); await p.fill("#tm-title", who.title);
    await p.getByRole("button", { name: "Send the invitation" }).click(); await p.waitForTimeout(1500);
    return accept(who.email, new RegExp(`\\${base}\\/`));
  };

  const brk = await register(C.BROKER);
  await papers(brk, C.BROKER, "/broker");
  const clerk = await addColleague(brk, "/broker", C.BROKER.clerk);
  const san = await register(C.SANABEL);
  await papers(san, C.SANABEL, "/trade");
  const sanCol = await addColleague(san, "/trade", C.SANABEL.colleague);
  const raw = await register(C.RAWABI);
  await papers(raw, C.RAWABI, "/trade");
  const rawCol = await addColleague(raw, "/trade", C.RAWABI.colleague);

  // ---------------------------------------------------------------- Sila's reviewer verifies each, signed
  await go(adm, "/admin/verifications/", 1500);
  await shot(adm, "sila-verifications-queue");
  const verify = async (name) => {
    // the reviewer decides once the sanctions screening (every two minutes) has put its result on the evidence
    const line = (st) => { const o = Object.values(st.orgs).find((x) => x.name.en === name); const v = o && st.verifications.find((x) => x.org === o.id && !x.person && x.state === "pending_review"); return v?.evidence.find((e) => e.label.en === "Sanctions lists"); };
    const sc = line(await until(adm, (st) => line(st)?.ok === true || line(st)?.ok === false, 240000));
    ok(sc?.ok === true && sc.note.en === "No match on the lists", `${name} is screened against the UN, EU and US sanctions lists before Sila's reviewer decides (${sc ? sc.note.en : "no screening line"})`);
    await go(adm, "/admin/verifications/", 1500);
    const row = adm.locator("div").filter({ has: adm.getByText(name, { exact: true }) }).filter({ has: adm.getByRole("button", { name: "Verify" }) }).last();
    if (!(await row.count())) return ok(false, `Sila has no ${name} to verify: ${await seen(adm)}`);
    for (let i = 0; i < 12 && await row.getByRole("button", { name: "Checked with the issuer" }).count(); i++) { await row.getByRole("button", { name: "Checked with the issuer" }).first().click(); await adm.waitForTimeout(1200); }
    await row.getByRole("button", { name: "Verify" }).click(); await adm.waitForTimeout(300);
    await adm.getByRole("dialog").getByRole("button").last().click(); await adm.waitForTimeout(1200);
  };
  for (const co of [C.BROKER, C.SANABEL, C.RAWABI]) await verify(co.name);
  const v = await until(adm, (st) => [C.BROKER, C.SANABEL, C.RAWABI].every((co) => Object.values(st.orgs).some((o) => o.name.en === co.name && o.verified === "verified")));
  ok([C.BROKER, C.SANABEL, C.RAWABI].every((co) => Object.values(v.orgs).some((o) => o.name.en === co.name && o.verified === "verified")), "Sila verifies the brokerage and both importers against their papers, signed");
  const orgId = (name) => Object.values(v.orgs).find((o) => o.name.en === name)?.id;
  ctx.orgs = { broker: orgId(C.BROKER.name), sanabel: orgId(C.SANABEL.name), rawabi: orgId(C.RAWABI.name), shamiya: orgId(C.DESKS.agent.name) };
  // the broker's licence: Sila checks the licensed broker's own licence
  const lic = v.verifications.find((x) => x.state === "pending_review");
  if (lic) {
    await go(adm, "/admin/verifications/", 1500);
    const btn = adm.getByRole("button", { name: /Confirm|Verify/ }).first();
    if (await btn.count()) { await btn.click(); await adm.waitForTimeout(300); await adm.getByRole("dialog").getByRole("button").last().click(); await adm.waitForTimeout(1200); }
  }

  // ---------------------------------------------------------------- each importer appoints the brokerage, with consent to share with customs
  const appoint = async (p, who) => {
    // added by the brokerage's e-mail: the importer sees only the brokers it added
    await require("../lib.cjs").addBroker(p, B, (await until(p, (s) => !!s.orgs[ctx.orgs.broker])).orgs[ctx.orgs.broker]);
    await signHere(p, PW);
    const st = await until(p, (s) => s.mandates.some((m) => m.broker === ctx.orgs.broker && m.state === "requested"));
    ok(st.mandates.some((m) => m.broker === ctx.orgs.broker && m.state === "requested"), `${who} appoints ${C.BROKER.name}, signed: it waits for the broker's answer`);
  };
  await appoint(san, C.SANABEL.name);
  await appoint(raw, C.RAWABI.name);
  // the brokerage answers each in its requests: accepted, the appointment is in force and the client hears it
  await go(brk, "/broker/requests/", 1500);
  ok(/Al-Sanabel/.test(await main(brk)) && /Rawabi/.test(await main(brk)), "the broker's requests: both appointments to answer");
  await shot(brk, "broker-requests");
  for (let i = 0; i < 2; i++) { await brk.getByRole("button", { name: /^Accept$/ }).first().click(); await brk.waitForTimeout(1200); }
  const acc = await until(brk, (s) => [ctx.orgs.sanabel, ctx.orgs.rawabi].every((o) => s.mandates.some((m) => m.importer === o && m.broker === ctx.orgs.broker && m.state === "active")));
  ok([ctx.orgs.sanabel, ctx.orgs.rawabi].every((o) => acc.mandates.some((m) => m.importer === o && m.state === "active")), "the broker accepts both: the appointments are in force");
  const heard = await until(san, (s) => s.notices.some((n) => /accepted your appointment/.test(n.title.en)));
  ok(heard.notices.some((n) => /accepted your appointment/.test(n.title.en)), "Al-Sanabel is told the broker accepted");
  await go(brk, "/broker/clients/", 1500);
  ok([C.SANABEL.name, C.RAWABI.name].every((n) => (async () => true)()) && /Al-Sanabel/.test(await main(brk)) && /Rawabi/.test(await main(brk)), "the broker sees both clients");
  await shot(brk, "broker-clients");

  // ---------------------------------------------------------------- the broker invites a client, who registers from the invitation
  await go(brk, "/broker/clients/", 1500);
  const inviteBtn = brk.getByRole("button", { name: /Invite a client|Add a client/ });
  if (await inviteBtn.count()) {
    await inviteBtn.first().click(); await brk.waitForTimeout(300);
    const dlg = brk.getByRole("dialog");
    await dlg.getByLabel("Company name").fill(C.FANAR.name);
    await dlg.getByLabel("Their e-mail").fill(C.FANAR.personEmail);
    await shot(brk, "broker-invites-client");
    await dlg.getByRole("button", { name: "Send the invitation" }).click(); await brk.waitForTimeout(1500);
    // the broker can send the invitation itself too: a one-time link of its own, on WhatsApp or copied
    const wa = await dlg.getByRole("link", { name: "WhatsApp" }).getAttribute("href").catch(() => "");
    ok(/register%2F%3Finvite%3D[^&]{20,}/.test(wa ?? ""), "after inviting, the broker has the invitation's link to send on WhatsApp or copy");
    await dlg.getByRole("button", { name: "Done" }).click().catch(() => {});
    const m = await mail(C.FANAR.personEmail);
    if (m?.link) {
      const fan = await k.page(C.FANAR.personEmail);
      await go(fan, m.link, 1500);
      for (const [id, v2] of [["#r-name", C.FANAR.name], ["#r-cr", C.FANAR.cr], ["#r-city", C.FANAR.city], ["#r-email", C.FANAR.email], ["#r-licence", C.FANAR.licence], ["#r-customsCode", `1${C.FANAR.cr.replace(/\D/g, "").slice(-5)}`], ["#r-person", C.FANAR.person], ["#r-role", C.FANAR.role], ["#r-personEmail", C.FANAR.personEmail], ["#r-pw", PW], ["#r-pw2", PW]]) if (await fan.locator(id).count() && await fan.locator(id).isEditable()) await fan.fill(id, v2);
      await shot(fan, "client-registers-from-invitation");
      await fan.getByRole("button", { name: /Register|Accept|Join/ }).last().click(); await fan.waitForTimeout(1500);
      const conf = await mail(C.FANAR.personEmail, /confirm/i);
      if (conf?.link && conf.link !== m.link) { await go(fan, conf.link, 1000); await fan.locator("#kc-form-login").waitFor({ timeout: 10000 }).catch(() => {}); }
      if (/\/realms\//.test(fan.url()) || await fan.locator("#kc-form-login").count()) await k.keycloak(fan, C.FANAR.personEmail, PW);
      await fan.waitForURL(/\/trade\//, { timeout: 20000 }).catch(() => {}); await fan.waitForTimeout(1500);
      ok(/\/trade\//.test(fan.url()), `${C.FANAR.name} registers from the broker's invitation and signs in (${fan.url()})`);
      if (/\/trade\//.test(fan.url())) { await papers(fan, C.FANAR, "/trade"); await verify(C.FANAR.name); }
      const fv = await until(adm, (st) => Object.values(st.orgs).some((o) => o.name.en === C.FANAR.name && o.verified === "verified"));
      ctx.orgs.fanar = Object.values(fv.orgs).find((o) => o.name.en === C.FANAR.name)?.id;
      const mandate = await until(brk, (st) => st.mandates.some((x) => x.importer === ctx.orgs.fanar));
      const mm = mandate.mandates.find((x) => x.importer === ctx.orgs.fanar);
      ok(!!mm, `the invitation made a pending appointment the client confirms (${mm?.state})`);
      if (mm && mm.state !== "active") {
        // the client comes back to it from its partners page, signed in afresh
        const fan2 = await k.as(C.FANAR.personEmail, /\/trade\//);
        await go(fan2, "/trade/partners/", 1500);
        const sign = fan2.getByRole("button", { name: /^Sign the appointment$/ });
        if (await sign.count()) { await sign.first().click(); await signHere(fan2, PW); }
        else ok(false, `no appointment for the client to sign: ${await seen(fan2, 30)}`);
        const act = await until(fan2, (st) => st.mandates.some((x) => x.importer === ctx.orgs.fanar && x.state === "active"));
        ok(act.mandates.some((x) => x.importer === ctx.orgs.fanar && x.state === "active"), "the client signs the appointment the broker proposed");
      }
    } else ok(false, `no invitation e-mail reached ${C.FANAR.personEmail}`);
  } else ok(false, `the broker has no way to invite a client: ${await seen(brk)}`);

  // ---------------------------------------------------------------- the people, for the next stages
  const fin = await k.state(adm);
  ctx.people = Object.fromEntries(Object.values(fin.people).filter((p) => !p.left).map((p) => [p.email, p.id]));
  ok(!!ctx.orgs.broker && !!ctx.orgs.sanabel && !!ctx.orgs.rawabi, `the parties: ${Object.values(fin.orgs).length} organisations, ${Object.values(fin.people).filter((p) => !p.left).length} people`);
  await go(adm, "/admin/organisations/", 1500);
  await shot(adm, "sila-admin-organisations-all");
  void [officer, valuer, desk, pai, pafn, sanCol, rawCol, clerk, airportOfficer];
});
