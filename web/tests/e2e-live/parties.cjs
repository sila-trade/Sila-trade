// Every kind of party on Sila, from an empty database: Sila's staff brings in customs (the head of Shuwaikh Port, who
// signs the post's document rules and adds an officer; the pre-arrival desk), PAI and PAFN; a brokerage (a licensed broker
// who adds a clerk) and an importer (a manager who adds a colleague) register, upload their papers and are verified;
// the importer appoints the brokerage. Shared by the runs that take one import from start to end (everyone*.cjs).

const PW = { staff: "harbour-staff-2026-k", head: "harbour-watch-2026-q", officer: "quay-watch-2026-m", desk: "desk-watch-2026-n", pai: "kucas-desk-2026-p", pafn: "food-desk-2026-f",
  broker: "waha-clearing-2026-t", clerk: "waha-clerk-2026-c", imp: "bayan-imports-2026-r", colleague: "bayan-logistics-2026-l" };

async function parties(t) {
  const { B, ok, page, main, signHere, until, signIn, accept, register, papers } = t;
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
  // the head signs the post's document rules: production starts with no post's rules signed
  await head.goto(`${B}/customs/post/`); await head.waitForTimeout(1500);
  ok(/Not signed\. All rules apply until you sign\./.test(await main(head)), "the post's document rules start unsigned");
  await head.getByRole("button", { name: "Sign the rules for this post" }).click(); await head.waitForTimeout(400);
  await signHere(head, PW.head, "Sign the rules");
  const signed = await until(head, (st) => !!st.posts?.shuwaikh?.approved);
  const rules = signed.posts?.shuwaikh?.approved;
  await head.goto(`${B}/customs/post/`); await head.waitForTimeout(1500);
  ok(signed.people?.[rules?.by]?.name?.en === "Saad Al-Azmi" && rules.rules.length > 10 && /Signed by Saad Al-Azmi/.test(await main(head)),
    `the head signs the document rules for Shuwaikh Port (${signed.people?.[rules?.by]?.name?.en}, ${rules?.rules?.length} rules: ${(await main(head)).split("\n").filter((l) => /Signed|Not signed/.test(l)).join(" / ")})`);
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

  // a brokerage: its licensed broker registers it; the broker adds a clerk who prepares declarations
  const brk = await register(/Customs brokerage/, { name: "Al-Waha Customs Clearance", cr: "CR 518804", city: "Shuwaikh", email: "office@alwaha.example", licence: "CB-2026-0417", person: "Khalid Al-Mutairi", role: "Licensed broker", personEmail: "khalid@alwaha.example", pw: PW.broker });
  ok(/\/broker\//.test(brk.url()), "a brokerage registers and confirms its e-mail");
  ok(await papers(brk, PW.broker, "/broker", { cr: "CR 518804", licence: "CB-2026-0417" }) === 4, "it finishes registering with its four papers");
  await brk.goto(`${B}/broker/team/`); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: /Add a (colleague|person|member)|Add someone|Invite/ }).first().click(); await brk.waitForTimeout(300);
  await brk.fill("#tm-name", "Mona Al-Saleh"); await brk.fill("#tm-email", "mona@alwaha.example"); await brk.fill("#tm-title", "Declarations clerk");
  await brk.getByRole("button", { name: "Send the invitation" }).click(); await brk.waitForTimeout(1500);
  const clerk = await accept("mona@alwaha.example", PW.clerk, /\/broker\//);
  ok(/\/broker\//.test(clerk.url()), "the broker adds a clerk, who accepts");

  // an importer: its manager registers it; she adds a colleague in logistics
  const imp = await register(/Trading company/, { name: "Bayan Foods Trading", cr: "CR 412233", city: "Al-Rai", email: "info@bayanfoods.example", licence: "IL-2026-120044", person: "Reem Al-Kandari", role: "General manager", personEmail: "reem@bayanfoods.example", pw: PW.imp });
  ok(/\/trade\//.test(imp.url()), "an importer registers and confirms its e-mail");
  ok(await papers(imp, PW.imp, "/trade", { cr: "CR 412233", licence: "IL-2026-120044" }) === 4, "it finishes registering with its four papers");
  await imp.goto(`${B}/trade/settings/`); await imp.waitForTimeout(1500);
  await imp.getByRole("button", { name: /Add a (colleague|person|member)|Add someone|Invite/ }).first().click(); await imp.waitForTimeout(300);
  await imp.fill("#tm-name", "Faisal Al-Otaibi"); await imp.fill("#tm-email", "faisal@bayanfoods.example"); await imp.fill("#tm-title", "Logistics");
  await imp.getByRole("button", { name: "Send the invitation" }).click(); await imp.waitForTimeout(1500);
  const col = await accept("faisal@bayanfoods.example", PW.colleague, /\/trade\//);
  ok(/\/trade\//.test(col.url()), "the importer adds a colleague, who accepts");

  // Sila verifies both, signed; the importer appoints the brokerage
  await adm.goto(`${B}/admin/verifications/`); await adm.waitForTimeout(1500);
  for (const name of ["Bayan Foods Trading", "Al-Waha Customs Clearance"]) {
    { const card = adm.locator("div").filter({ has: adm.getByText(name, { exact: true }) }).filter({ has: adm.getByRole("button", { name: "Verify" }) }).last(); for (let i = 0; i < 12 && await card.getByRole("button", { name: "Checked with the issuer" }).count(); i++) { await card.getByRole("button", { name: "Checked with the issuer" }).first().click(); await adm.waitForTimeout(1200); } await card.getByRole("button", { name: "Verify" }).click(); } await adm.waitForTimeout(300);
    await adm.getByRole("dialog").getByRole("button").last().click(); await adm.waitForTimeout(1200);
  }
  const v = await until(imp, (st) => ["Bayan Foods Trading", "Al-Waha Customs Clearance"].every((n) => Object.values(st.orgs).some((o) => o.name.en === n && o.verified === "verified")));
  const brokerOrg = Object.values(v.orgs).find((o) => o.name.en === "Al-Waha Customs Clearance");
  ok(!!brokerOrg && Object.values(v.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.verified === "verified"), "Sila verifies the importer and the brokerage");
  await require("./lib.cjs").addBroker(imp, B, brokerOrg);
  await signHere(imp, PW.imp);
  const asked = await until(imp, (st) => st.mandates.some((m) => m.broker === brokerOrg.id && m.state === "requested"));
  ok(asked.mandates.some((m) => m.broker === brokerOrg.id && m.state === "requested"), "the importer appoints the brokerage, signed: it waits for the broker's answer");
  await brk.goto(`${B}/broker/requests/`); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: /^Accept$/ }).first().click(); await brk.waitForTimeout(1200);
  const appointed = await until(imp, (st) => st.mandates.some((m) => m.broker === brokerOrg.id && m.state === "active"));
  ok(appointed.mandates.some((m) => m.broker === brokerOrg.id && m.state === "active"), "the brokerage accepts: the appointment is in force");

  return { adm, head, desk, officer, pai, pafn, brk, clerk, imp, col, brokerOrg };
}

module.exports = { parties, PW };
