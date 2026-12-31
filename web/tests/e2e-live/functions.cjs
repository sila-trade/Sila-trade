// Functions no other suite does through the screens, each by the party it belongs to (audit FUN-016, functions.json):
// an importer gives its customs code and its contact address; Sila's staff fix a company's details, suspend and
// reinstate a company, and switch a document rule off and on again. From an empty database.
// BASE=http://localhost:8080 node tests/e2e-live/functions.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, until, page, signIn } = t;
  const { adm, imp, brokerOrg } = await parties(t);
  const row = (p, label) => p.locator("dl > div").filter({ has: p.locator("dt", { hasText: label }) });

  // ---- the importer's customs code and contact address, on its settings
  await imp.goto(`${B}/trade/settings/`); await imp.waitForTimeout(1500);
  await row(imp, "Customs code").getByRole("button", { name: /^(Add|Change)$/ }).click();
  await imp.getByLabel("Customs code").fill("104777");
  await row(imp, "Customs code").getByRole("button", { name: "Save" }).click(); await imp.waitForTimeout(1200);
  // a verified company's customs code changes once Sila's reviewer approves it; until then its record keeps what it had
  // (audit 228 KON-01)
  await adm.goto("about:blank"); await adm.goto(`${B}/admin/verifications/`); await adm.waitForTimeout(1500);
  await t.onPages(adm, "Bayan Foods Trading");
  { const card = adm.locator("div").filter({ has: adm.getByText("Bayan Foods Trading", { exact: true }) }).filter({ has: adm.getByRole("button", { name: "Verify", exact: true }) }).last();
    for (let i = 0; i < 6 && await card.getByRole("button", { name: "Checked with the issuer" }).count(); i++) { await card.getByRole("button", { name: "Checked with the issuer" }).first().click(); await adm.waitForTimeout(1200); }
    await card.getByRole("button", { name: "Verify", exact: true }).click(); await adm.waitForTimeout(600);
    const note = adm.getByRole("dialog").locator("textarea"); if (await note.count()) await note.fill("Customs code confirmed with Kuwait Customs.");
    await adm.getByRole("dialog").getByRole("button").last().click(); await adm.waitForTimeout(1200); }
  const coded = await until(imp, (st) => Object.values(st.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.ids.customsCode === "104777"));
  ok(Object.values(coded.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.ids.customsCode === "104777"), "the importer gives its code in Kuwait Customs' system");
  await row(imp, "Contact").getByRole("button", { name: "Change" }).click();
  await imp.getByLabel("Contact e-mail").fill("imports@bayanfoods.example");
  await row(imp, "Contact").getByRole("button", { name: "Save" }).click();
  const contact = await until(imp, (st) => Object.values(st.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.email === "imports@bayanfoods.example"));
  ok(Object.values(contact.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.email === "imports@bayanfoods.example"), "and its own contact address");

  // ---- Sila's staff: a company's details fixed, the company suspended and reinstated
  const orgRow = async (name) => {
    await adm.goto(`${B}/admin/organisations/`); await adm.waitForTimeout(1200);
    await adm.getByPlaceholder("Search by name, e-mail or identifier").fill(name); await adm.waitForTimeout(400);
    return adm.locator("tr").filter({ hasText: name }).first();
  };
  await (await orgRow("Al-Waha Customs Clearance")).getByRole("button", { name: "Edit" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#o-name", "Al-Waha Customs Clearance Co.");
  await adm.getByRole("dialog").getByRole("button", { name: "Save" }).click(); await adm.waitForTimeout(800);
  const renamed = await until(adm, (st) => st.orgs[brokerOrg.id]?.name.en === "Al-Waha Customs Clearance Co.");
  ok(renamed.orgs[brokerOrg.id]?.name.en === "Al-Waha Customs Clearance Co.", "Sila's staff fix a company's details");
  await (await orgRow("Al-Waha Customs Clearance Co.")).getByRole("button", { name: "Suspend" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#o-why", "Commercial registration under review");
  await adm.getByRole("dialog").getByRole("button", { name: "Suspend" }).click(); await adm.waitForTimeout(800);
  const suspended = await until(adm, (st) => !!st.orgs[brokerOrg.id]?.suspended);
  ok(!!suspended.orgs[brokerOrg.id]?.suspended, "suspend it, with the reason");
  await (await orgRow("Al-Waha Customs Clearance Co.")).getByRole("button", { name: "Reinstate" }).click(); await adm.waitForTimeout(800);
  const back = await until(adm, (st) => !st.orgs[brokerOrg.id]?.suspended);
  ok(!back.orgs[brokerOrg.id]?.suspended, "and reinstate it");

  // ---- Sila's due diligence finds something on a company (here a new e-mail domain, as the register would answer):
  // Sila's reviewer reviews the finding on the monitoring screen, with a note
  { const bayan = Object.values((await t.state(adm)).orgs).find((o) => o.name.en === "Bayan Foods Trading");
    const found = await fetch(`${B}/api/test/diligence`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ org: bayan.id, checks: [
      { key: "domain", state: "found", at: new Date().toISOString(), source: { en: "RDAP", ar: "RDAP" }, note: { en: "Registered 21 days ago", ar: "سُجّل قبل 21 يوماً" }, ageDays: 21 }] }) });
    ok(found.ok, "Sila's due diligence records what it found on the importer: a new e-mail domain");
    await adm.goto(`${B}/admin/monitoring/`); await adm.waitForTimeout(1800);
    const row = adm.locator("main li").filter({ hasText: "New e-mail domain" }).first();
    if (await row.count()) {
      await row.getByRole("button", { name: "Not a concern" }).click(); await adm.waitForTimeout(400);
      await adm.getByRole("dialog").locator("textarea").fill("The company moved to a new domain; its registry extract and letterhead show it.");
      await adm.getByRole("dialog").getByRole("button", { name: "Save" }).click(); await adm.waitForTimeout(800);
    } else ok(false, `Sila's reviewer isn't shown the finding: ${(await t.main(adm)).split("\n").slice(0, 20).join(" / ")}`);
    const reviewed = await until(adm, (st) => st.orgs[bayan.id]?.dd?.checks?.some((c) => c.key === "domain" && c.review && !c.review.relevant));
    ok(!!reviewed.orgs[bayan.id]?.dd?.checks?.some((c) => c.key === "domain" && c.review && !c.review.relevant), "Sila's reviewer finds it isn't a concern, with a note: it no longer counts in the company's risk"); }

  // ---- one person working for two companies: the importer invites the brokerage's clerk, who already has a seat
  // there; she accepts on her workspaces page, opens the importer's, and switches back to the brokerage's
  await imp.goto(`${B}/trade/settings/`); await imp.waitForTimeout(1500);
  await imp.getByRole("button", { name: /Add a (colleague|person|member)|Add someone|Invite/ }).first().click(); await imp.waitForTimeout(300);
  await imp.fill("#tm-name", "Mona Al-Saleh"); await imp.fill("#tm-email", "mona@alwaha.example"); await imp.fill("#tm-title", "Customs coordinator");
  await imp.getByRole("button", { name: "Send the invitation" }).click(); await imp.waitForTimeout(1500);
  { const mona = await page("two companies");
    await signIn(mona, "mona@alwaha.example", PW.clerk, /\/(broker|workspaces)\//);
    await mona.goto(`${B}/workspaces/`); await mona.waitForTimeout(1800);
    const invited = mona.locator("section").filter({ hasText: "Bayan Foods Trading" }).getByRole("button", { name: /^Accept the invitation and open/ });
    if (await invited.count()) { await invited.click(); await mona.waitForURL(/\/trade\//, { timeout: 20000 }).catch(() => {}); }
    else ok(false, `the clerk isn't shown the importer's invitation: ${(await t.main(mona)).split("\n").slice(0, 20).join(" / ")}`);
    ok(/\/trade\//.test(mona.url()), "the brokerage's clerk accepts the importer's invitation on her workspaces page and opens the importer's workspace");
    await mona.goto(`${B}/workspaces/`); await mona.waitForTimeout(1800);
    const back = mona.locator("section").filter({ hasText: "Al-Waha Customs Clearance" }).getByRole("button", { name: /^Open/ });
    if (await back.count()) { await back.click(); await mona.waitForURL(/\/broker\//, { timeout: 20000 }).catch(() => {}); }
    ok(/\/broker\//.test(mona.url()), "and chooses the brokerage again from the same page: one person, two companies, one workspace at a time"); }

  // ---- a document rule switched off and on again
  await adm.goto(`${B}/admin/rules/`); await adm.waitForTimeout(1500);
  // (the rule by its row: switched off, it may move in the list; its rule read from the state, by what changed)
  const before = new Map((await t.state(adm)).rules.map((r) => [r.id, r.active]));
  await adm.locator('main li input[type="checkbox"]:not([disabled])').first().click(); await adm.waitForTimeout(800);
  const after = await t.state(adm), rule = after.rules.find((r) => before.get(r.id) !== r.active);
  ok(!!rule, `Sila's staff switch a document rule (${rule?.id ?? "none changed"})`);
  if (rule) {
    // (its row by its place in the layer's list, as the page lists them: the state's order, read again as it is now)
    const now = await until(adm, (st) => st.rules.find((r) => r.id === rule.id)?.active === rule.active);
    const place = now.rules.filter((r) => r.layer === rule.layer).findIndex((r) => r.id === rule.id);
    await adm.locator('main li:has(input[type="checkbox"])').nth(place).locator('input[type="checkbox"]').click();
    const again = await until(adm, (st) => st.rules.find((r) => r.id === rule.id)?.active === before.get(rule.id));
    ok(again.rules.find((r) => r.id === rule.id)?.active === before.get(rule.id), "and back");
  }

  // ---- and a document rule added, with its note and its source (a goods rule on a tariff heading)
  await adm.goto("about:blank"); await adm.goto(`${B}/admin/rules/`); await adm.waitForTimeout(1500);
  const rulesBefore = (await t.state(adm)).rules.length;
  await adm.getByRole("button", { name: "Add a rule" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#ru-hs", "0804");
  await adm.fill("#ru-note", "A rule added in the test run, for dates");
  await adm.fill("#ru-source", "The test run's own rule");
  await adm.getByRole("dialog").getByRole("button").last().click();
  const ruled = await until(adm, (st) => st.rules.length > rulesBefore);
  ok(ruled.rules.length > rulesBefore, "Sila's staff add a document rule, with its note and source");

  // ---- Sila's own team: a seat added with one permission, given another, and removed
  await adm.goto(`${B}/admin/team/`); await adm.waitForTimeout(1500);
  await adm.getByRole("button", { name: "Add a seat" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#st-name", "Hessa Al-Ghanim"); await adm.fill("#st-email", "hessa@sila.example"); await adm.fill("#st-title", "Operations");
  await adm.locator("#st-new-mail").check();
  await adm.getByRole("button", { name: "Send the invitation" }).click();
  const seat = (st) => Object.values(st.people).find((p) => p.email === "hessa@sila.example" && !p.left);
  const added = await until(adm, (st) => !!seat(st));
  const hessa = seat(added);
  ok(!!hessa && (hessa.perms ?? []).includes("mail"), "Sila's staff add a seat to their own team, with its permission");
  if (hessa) {
    await adm.locator(`#st-${hessa.id}-ops`).check();
    const given = await until(adm, (st) => (st.people[hessa.id]?.perms ?? []).includes("ops"));
    ok((given.people[hessa.id]?.perms ?? []).includes("ops"), "give the seat another permission");
    // she accepts, and Sila's owner hands her the ownership; she hands it back (each a confirmed act of the owner's)
    const hes = await t.accept("hessa@sila.example", "ops-seat-2026-h", /\/admin\//);
    const hand = async (p, to) => {
      await p.goto("about:blank"); await p.goto(`${B}/admin/team/`); await p.waitForTimeout(1500);
      const go = p.locator("li").filter({ hasText: to }).getByRole("button", { name: "Make owner" });
      if (!(await go.count())) return ok(false, `"Make owner" isn't offered for ${to}: ${(await t.main(p)).replace(/\n+/g, " / ").slice(0, 1500)}`);
      await go.first().click(); await p.waitForTimeout(300);
      await p.getByRole("dialog").getByRole("button", { name: "Make owner" }).click();
    };
    await hand(adm, "hessa@sila.example");
    const owned = await until(adm, (st) => !!st.people[hessa.id]?.owner);
    ok(!!owned.people[hessa.id]?.owner, "Sila's owner hands the ownership to another seat");
    await hand(hes, "reviewer@sila.example");
    const backHome = await until(adm, (st) => !st.people[hessa.id]?.owner);
    ok(!backHome.people[hessa.id]?.owner, "who hands it back");
    await hes.context().close();
    await adm.goto("about:blank"); await adm.goto(`${B}/admin/team/`); await adm.waitForTimeout(1500);
    await adm.locator("li").filter({ hasText: "hessa@sila.example" }).getByRole("button", { name: "Remove" }).click(); await adm.waitForTimeout(300);
    await adm.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
    const gone = await until(adm, (st) => !seat(st));
    ok(!seat(gone), "and remove the seat");
  }

  // ---- research records loaded for review: each decision in them waits as a change (MOCI's poultry decisions of 12
  // February 2026, research/kuwait)
  await adm.goto(`${B}/admin/rules/`); await adm.waitForTimeout(1500);
  await adm.getByRole("tab", { name: /^Sources/ }).click(); await adm.waitForTimeout(500);
  await adm.locator("input[type=file][accept*=json]").setInputFiles(require("path").resolve(__dirname, "../../../research/kuwait/T2-moci-poultry-2026.json"));
  const researched = await until(adm, (st) => (st.regChanges ?? []).filter((c) => c.source === "research").length >= 4);
  ok((researched.regChanges ?? []).filter((c) => c.source === "research").length >= 4, "Sila's staff load research records, each decision waiting for review");

  // ---- a body's circular: Sila's staff record the ban it orders, with its reference, then the circular that lifts it
  await adm.goto(`${B}/admin/rules/`); await adm.waitForTimeout(1500);
  await adm.getByRole("tab", { name: /^Sources/ }).click(); await adm.waitForTimeout(500);
  await adm.getByRole("button", { name: "Check a circular" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#circ-text", "Kuwait General Administration of Customs. Imports of poultry and its products under 0207 from Viet Nam are suspended for avian influenza.");
  await adm.getByRole("dialog").getByRole("button", { name: /^(Record a measure from it|Correct it)$/ }).click(); await adm.waitForTimeout(500);
  await adm.fill("#ban-ref", "Circular 77/2026");
  await adm.fill("#ban-product", "Poultry and its products"); await adm.fill("#ban-hazard", "Avian influenza"); await adm.fill("#ban-hs", "0207");
  await adm.getByRole("dialog").getByRole("button", { name: "Record it" }).click();
  const banned = await until(adm, (st) => (st.measures ?? []).some((m) => m.ref === "Circular 77/2026" && !m.lifted));
  ok((banned.measures ?? []).some((m) => m.ref === "Circular 77/2026" && !m.lifted), "Sila's staff record a body's ban from its circular, with its reference");
  await adm.goto(`${B}/admin/rules/`); await adm.waitForTimeout(1500);
  await adm.getByRole("tab", { name: /^Sources/ }).click(); await adm.waitForTimeout(500);
  await adm.locator("li").filter({ hasText: "Circular 77/2026" }).getByRole("button", { name: "The body lifted it" }).first().click(); await adm.waitForTimeout(300);
  await adm.fill("#lift-ref", "Circular 91/2026");
  await adm.getByRole("dialog").getByRole("button", { name: "Record the lift" }).click();
  const lifted = await until(adm, (st) => (st.measures ?? []).filter((m) => m.ref === "Circular 77/2026").every((m) => m.lifted));
  ok((lifted.measures ?? []).filter((m) => m.ref === "Circular 77/2026").every((m) => m.lifted?.circular?.ref === "Circular 91/2026"), "and the circular that lifts it");

  // ---- a person asks Sila to delete their account: Sila's staff delete it, with the reason
  await (await orgRow("Bayan Foods Trading")).getByRole("button", { name: "People" }).click(); await adm.waitForTimeout(400);
  await adm.getByRole("dialog").locator("li").filter({ hasText: "Faisal Al-Otaibi" }).getByRole("button", { name: "Delete account" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#p-erase", "Asked by e-mail on 9 December");
  await adm.getByRole("dialog").getByRole("button", { name: "Delete the account" }).click();
  const erased = await until(adm, (st) => !Object.values(st.people).some((p) => p.email === "faisal@bayanfoods.example" && !p.left));
  ok(!Object.values(erased.people).some((p) => p.email === "faisal@bayanfoods.example" && !p.left), "Sila's staff delete a person's account at their request");
  await adm.keyboard.press("Escape");

  // ---- last, the importer closes its company's account, signed (no file of its own being in progress)
  await imp.goto(`${B}/trade/settings/`); await imp.waitForTimeout(1500);
  await imp.getByRole("button", { name: "Close the account" }).click(); await imp.waitForTimeout(400);
  await t.signHere(imp, PW.imp, /^Close the account$/);
  const closed = await until(adm, (st) => Object.values(st.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.removed));
  ok(Object.values(closed.orgs).some((o) => o.name.en === "Bayan Foods Trading" && o.removed?.reason === "Closed by the company"), "the importer's admin closes the company's account");

  // ---- and Sila's staff remove a company from Sila, with the reason
  await (await orgRow("Al-Waha Customs Clearance Co.")).getByRole("button", { name: "Remove" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#o-rm", "Registered twice; the brokerage works from its other account");
  await adm.getByRole("dialog").getByRole("button").last().click();
  const removed = await until(adm, (st) => !!st.orgs[brokerOrg.id]?.removed);
  ok(!!removed.orgs[brokerOrg.id]?.removed, "Sila's staff remove a company, with the reason");

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
