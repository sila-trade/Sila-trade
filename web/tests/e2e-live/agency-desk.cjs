// An agency acting on its own desk in Sila (audit FUN-016, R8; OD-22): PAFN's desk switched on alone (the test route
// `/api/test/desks`, as AGENCY_DESKS=pafn=act would on a pilot), every other agency still off. The importer sends its
// food file's documents; PAFN sees the files before arrival, checks the documents and plans sampling with its own
// booking's reference, draws a sample, records the laboratory's results and the release it gave in its own system with
// its reference, and asks the importer for what it needs. On the demo data's food files.
// BASE=http://localhost:8080 node tests/e2e-live/agency-desk.cjs
const { start } = require("./lib.cjs");

const PW = "sila-dev-password-2026";
let t;
(async () => {
  t = await start();
  const { B, ok, page, signIn, day } = t;
  const post = (u, b) => fetch(`${B}${u}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
  // (PAFN's desk on before the reset too: the demo seeds PAFN's work on its files, SF-26-0398's sampling plan among them,
  // only where PAFN's desk acts as it is seeded; a reset with the desks as the server started left that file to plan, as
  // a race with the switch after it, release runs 499 and 504)
  await post("/api/test/desks", { desks: { pafn: "act" } });
  ok((await post("/api/test/reset", { scenario: "demo", password: PW })).ok, "the server is back to the demo scenario");
  ok((await post("/api/test/desks", { desks: { pafn: "act" } })).ok, "PAFN's desk alone is switched on");
  const acted = async (name) => ((await (await fetch(`${B}/api/test/acts`)).json()) ?? []).some((x) => x.name === name && x.party === "agency");
  const wait = async (name) => { for (let i = 0; i < 30 && !(await acted(name)); i++) await new Promise((r) => setTimeout(r, 400)); return acted(name); };
  const at = (p) => p.locator("main");

  // ---- the importer sends its food file's documents on, to its broker and the bodies that use them
  const imp = await page("importer");
  await signIn(imp, "saud@aldhow.example.com", PW, /\/trade\//);
  await imp.goto(`${B}/trade/shipment/?id=SF-26-0389`); await imp.waitForTimeout(2000);
  await at(imp).getByRole("button", { name: "Send", exact: true }).first().click(); await imp.waitForTimeout(1200);

  // ---- PAFN's desk: the food files before arrival
  const pafn = await page("PAFN");
  await signIn(pafn, "d.alshatti@pafn.example.com", PW, /\/agency\//);
  await pafn.waitForTimeout(1200);
  ok(/SF-26-0389|Dried dates/.test(await at(pafn).innerText()), "PAFN sees the food files coming, before arrival");
  await pafn.goto(`${B}/agency/file/?id=SF-26-0389`); await pafn.waitForTimeout(2000);
  ok(await wait("viewAgencyFile"), "it opens one, and the opening is logged");

  // ---- it checks the documents and plans sampling, with the day, the place and its own booking's reference
  await at(pafn).getByRole("button", { name: "Mark the documents checked" }).click();
  ok(await wait("markAgencyChecked"), "it marks the documents checked");
  await pafn.waitForTimeout(1500);
  const planNow = at(pafn).getByRole("button", { name: "Plan now" });
  if (await planNow.count()) { await planNow.click(); await pafn.waitForTimeout(500); }
  const radio = at(pafn).locator('input[type=radio][name="plan"]');
  if (await radio.count()) await radio.first().check();
  const dayField = at(pafn).locator("#ag-day");
  if (await dayField.count()) await dayField.fill(day(3));
  if (await at(pafn).locator("#ag-ref").count()) await pafn.fill("#ag-ref", "PAFN-BK-26-7001");
  // (Sila proposes the plan the agency's rules call for, the alternative beside it; or the agency's own, chosen)
  await at(pafn).getByRole("button", { name: /^(Samples for the lab|Save the plan|Confirm the plan)$/ }).first().click();
  ok(await wait("planAgency"), "it plans the inspection, with the day and its booking's reference");

  // ---- on the file already planned for sampling: the sample drawn, the laboratory's results, and the outcome
  await pafn.goto(`${B}/agency/file/?id=SF-26-0398`); await pafn.waitForTimeout(2000);
  // (the form is on the page once the file is planned for sampling; else opened by its button)
  // (the page drawn with the file's desk work first: the form's button, or the one that opens it, before either is read)
  await at(pafn).getByRole("button", { name: "Record the sample" }).first().waitFor({ timeout: 15000 });
  if (!(await pafn.locator("#sm-qty").count())) { await at(pafn).getByRole("button", { name: "Record the sample" }).first().click(); await pafn.waitForTimeout(500); }
  await pafn.fill("#sm-qty", "3 × 500 g"); await pafn.fill("#sm-seal", "PAFN-S-26-1182"); await pafn.fill("#sm-lab", "PAFN central laboratory");
  if (await pafn.locator("#sm-day").count() && !(await pafn.locator("#sm-day").inputValue())) await pafn.fill("#sm-day", day(0));
  await at(pafn).getByRole("button", { name: "Record the sample" }).last().click();
  ok(await wait("recordSample"), "it records the sample drawn, with its seal and laboratory");
  await pafn.waitForTimeout(1200);
  const results = at(pafn).getByRole("button", { name: "Record the results" });
  if (!(await results.isVisible().catch(() => false))) { const open = at(pafn).getByRole("button", { name: /Record the results|Record the laboratory/ }); if (await open.count()) await open.first().click(); }
  for (const r of await at(pafn).locator('input[type=radio][name^="r-"]').all()) { const name = await r.getAttribute("name"); await at(pafn).locator(`input[type=radio][name="${name}"]`).first().check(); }
  // (the inspection's form and the laboratory's: the report's number in each, the results in the last)
  for (const rp of await at(pafn).locator('input[id^="rp-"]').all()) await rp.fill("PAFN-LAB-26-9188");
  for (const rd of await at(pafn).locator('input[id^="rd-"]').all()) if (!(await rd.inputValue())) await rd.fill(day(0));
  await at(pafn).getByRole("button", { name: "Record the results" }).last().click();
  ok(await wait("recordResults"), "it records the laboratory's results, with the report's number");
  await pafn.waitForTimeout(1200);
  await at(pafn).getByRole("button", { name: "Record it now" }).first().click(); await pafn.waitForTimeout(500);
  await at(pafn).locator('input[type=radio][name="outcome"]').first().check();
  await pafn.fill("#out-ref", "PAFN-REL-26-0501");
  if (await pafn.locator("#out-note").count()) await pafn.fill("#out-note", "Within limits");
  await at(pafn).getByRole("button", { name: "Record the outcome" }).last().click(); await pafn.waitForTimeout(600);
  // (what is still open on the file is listed first, before the arrival's filing: recorded all the same, as it decided)
  const anyway = at(pafn).getByRole("button", { name: "Record it anyway" });
  if (await anyway.count()) await anyway.first().click();
  ok(await wait("recordOutcome"), "it records its decision, with its own reference");

  // ---- it asks the importer for what it needs
  await pafn.goto(`${B}/agency/file/?id=SF-26-0389`); await pafn.waitForTimeout(2000);
  await pafn.getByRole("tab", { name: /^Questions/ }).click(); await pafn.waitForTimeout(600);
  const q = at(pafn).locator("textarea").last();
  if (await q.count()) {
    await q.fill("Please send the date of production of each lot of the dried dates.");
    await at(pafn).getByRole("button", { name: "Send", exact: true }).last().click();
  }
  ok(await wait("askQuestion"), "it asks the importer a question on the file");
  // and asks it for a document, with what it needs of it
  const q2 = at(pafn).locator("textarea").last();
  if (await q2.count()) {
    await q2.fill("Please send the certificate of origin for the second lot.");
    const chip = at(pafn).locator("button[aria-pressed]").first();
    if (await chip.count()) { await chip.click(); await pafn.waitForTimeout(200); }
    await at(pafn).getByRole("button", { name: /^Ask for (this document|these)/ }).last().click();
  }
  ok(await wait("askDocuments"), "it asks the importer for a document on the file");

  // ---- and looks a document up by its number
  await pafn.goto(`${B}/agency/lookup/`); await pafn.waitForTimeout(1500);
  ok(/Look up/.test(await at(pafn).innerText()), "its look-up is there");

  ok((await post("/api/test/desks", { desks: null })).ok, "the desks back as they were");
  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
