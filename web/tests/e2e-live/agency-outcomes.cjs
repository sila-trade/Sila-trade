// An agency's other decisions on its own desk (docs/build/ROLLOUT-PLAN.md Phase 4: each authority with a hold, a test
// and a refusal): PAFN releases food under an undertaking pending its laboratory's results (Resolution 6/2023 Art. 56),
// the owner asks for a re-test (Art. 47), and PAFN refuses the goods for re-export (Art. 41, 42); PAI refuses goods that
// fail its inspection for re-export (KUCAS). Each decision is recorded with the body's own reference, as it decided it in
// its own system. A desk keeps its own work to itself until its side is shared (the owner, 10 December): the importer
// reads none of it, and hears the body's decision from its notice, as its broker records it. On the demo data's files,
// both desks switched on.
// BASE=http://localhost:8080 node tests/e2e-live/agency-outcomes.cjs
const { start } = require("./lib.cjs");

const PW = "sila-dev-password-2026";
let t;
(async () => {
  t = await start();
  const { B, ok, page, signIn, day } = t;
  const post = (u, b) => fetch(`${B}${u}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
  // (the desks on before the reset too: the demo seeds PAFN's and PAI's work on their files only where each desk acts as
  // it is seeded, agency-desk.cjs; release run 506)
  await post("/api/test/desks", { desks: { pafn: "act", pai: "act" } });
  ok((await post("/api/test/reset", { scenario: "demo", password: PW })).ok, "the server is back to the demo scenario");
  ok((await post("/api/test/desks", { desks: { pafn: "act", pai: "act" } })).ok, "PAFN's and PAI's desks are switched on");
  const acts = async (name) => ((await (await fetch(`${B}/api/test/acts`)).json()) ?? []).filter((x) => x.name === name && x.party === "agency").length;
  // (the acts list names each act once: a second outcome is read by its reference on the desk)
  const shows = async (p, ref) => { for (let i = 0; i < 20 && !(await text(p)).includes(ref); i++) await p.waitForTimeout(400); return (await text(p)).includes(ref); };
  const waitN = async (name, n) => { for (let i = 0; i < 30 && (await acts(name)) < n; i++) await new Promise((r) => setTimeout(r, 400)); return (await acts(name)) >= n; };
  const at = (p) => p.locator("main");
  /** A form on the desk: open already (its field there), else opened by its enabled button, once the page has drawn either. */
  const opened = async (p, field, name) => {
    const button = at(p).getByRole("button", { name }).and(p.locator(":enabled"));
    for (let i = 0; i < 40 && !(await p.locator(field).count()) && !(await button.count()); i++) await p.waitForTimeout(250);
    if (!(await p.locator(field).count())) { await button.first().click(); await p.locator(field).first().waitFor({ timeout: 10000 }); }
  };
  const text = async (p) => (await at(p).innerText()).replace(/\s+/g, " ");
  // the decision form: the outcome by its name in the body's own terms, its reference, and the reason where it refuses
  const decide = async (p, name, ref, reason) => {
    // (the form opens by itself once results ask for a decision; otherwise its button opens it)
    await opened(p, "#out-ref", "Record it now");
    await at(p).locator("label").filter({ hasText: name }).locator('input[type=radio][name="outcome"]').first().check();
    await p.fill("#out-ref", ref);
    if (reason && (await p.locator("#out-note").count())) await p.fill("#out-note", reason);
    await at(p).getByRole("button", { name: "Record the outcome" }).last().click(); await p.waitForTimeout(600);
    const anyway = at(p).getByRole("button", { name: "Record it anyway" });
    if (await anyway.count()) await anyway.first().click();
    await p.waitForTimeout(1200);
  };

  // ---- PAFN: the sample drawn and the results, the goods released under an undertaking pending them
  const pafn = await page("PAFN");
  await signIn(pafn, "d.alshatti@pafn.example.com", PW, /\/agency\//);
  await pafn.goto(`${B}/agency/file/?id=SF-26-0398`); await pafn.waitForTimeout(2000);
  // (the form is open by itself once a sample is planned, its own submit named as its opener is: wait for the page to
  // draw either, and open it only where the form isn't there; release run 474 read the page before it was drawn)
  await opened(pafn, "#sm-qty", "Record the sample");
  await pafn.fill("#sm-qty", "3 × 500 g"); await pafn.fill("#sm-seal", "PAFN-S-26-1190"); await pafn.fill("#sm-lab", "PAFN central laboratory");
  if (await pafn.locator("#sm-day").count() && !(await pafn.locator("#sm-day").inputValue())) await pafn.fill("#sm-day", day(0));
  await at(pafn).getByRole("button", { name: "Record the sample" }).last().click();
  ok(await waitN("recordSample", 1), "PAFN records the sample drawn, with its seal and laboratory");
  await pafn.waitForTimeout(1200);
  await decide(pafn, "Released under undertaking", "PAFN-UND-26-0611");
  ok(await waitN("recordOutcome", 1), "it releases the goods under the importer's undertaking, pending the results, with its own reference");
  ok(await shows(pafn, "PAFN-UND-26-0611") && /Released under undertaking/.test(await text(pafn)), "its desk shows the goods held under the undertaking, with the reference");

  // the importer reads none of the desk's work while its side isn't shared (env.ts sideShared)
  const imp = await page("importer");
  await signIn(imp, "saud@aldhow.example.com", PW, /\/trade\//);
  await imp.goto(`${B}/trade/shipment/?id=SF-26-0398`); await imp.waitForTimeout(2000);
  await imp.locator("main").getByRole("tab", { name: /^Customs/ }).first().click().catch(() => {}); await imp.waitForTimeout(1200);
  const held = await text(imp);
  ok(!/PAFN-UND-26-0611/.test(held), "the importer reads none of PAFN's desk work: its side is PAFN's until shared");
  ok(!/Released by Public Authority for Food/.test(held), "its goods lines name whose release they need, never a release not given");

  // ---- the results, then a re-test the owner asked for, then the refusal: re-export
  // (the form opens by itself once a sample waits for its results; otherwise its button opens it)
  await opened(pafn, 'input[type=radio][name^="r-"]', /Record the results|Record the laboratory/);
  // (the last choice of each result: outside the limits)
  for (const r of await at(pafn).locator('input[type=radio][name^="r-"]').all()) { const name = await r.getAttribute("name"); await at(pafn).locator(`input[type=radio][name="${name}"]`).last().check(); }
  for (const rp of await at(pafn).locator('input[id^="rp-"]').all()) await rp.fill("PAFN-LAB-26-9201");
  for (const rd of await at(pafn).locator('input[id^="rd-"]').all()) if (!(await rd.inputValue())) await rd.fill(day(0));
  await at(pafn).getByRole("button", { name: "Record the results" }).last().click();
  ok(await waitN("recordResults", 1), "PAFN records the laboratory's results, outside the limits, with the report's number");
  await pafn.waitForTimeout(1200);
  await decide(pafn, "Re-test at the owner's request", "PAFN-RT-26-0612");
  ok(await shows(pafn, "PAFN-RT-26-0612"), "the owner asks for a re-test within 15 days of the result: PAFN records it");
  await decide(pafn, "Refused: re-export", "PAFN-REF-26-0613", "Aflatoxins above the limit, confirmed on re-test");
  ok(await shows(pafn, "PAFN-REF-26-0613"), "PAFN refuses the goods for re-export within 30 days, with its reason and reference");
  ok(/Refused: re-export/.test(await text(pafn)) && /PAFN-REF-26-0613/.test(await text(pafn)), "PAFN's desk shows the refusal with its reference");

  // ---- PAI: its inspection, then the goods refused for re-export
  const pai = await page("PAI");
  await signIn(pai, "s.alqattan@pai.example.com", PW, /\/agency\//);
  await pai.waitForTimeout(1200);
  const list = await text(pai);
  const id = list.match(/SF-26-\d{4}/)?.[0];
  ok(!!id, `PAI sees the files with its goods before arrival (${id})`);
  await pai.goto(`${B}/agency/file/?id=${id}`); await pai.waitForTimeout(2000);
  const check = at(pai).getByRole("button", { name: "Mark the documents checked" });
  if (await check.count()) { await check.click(); await pai.waitForTimeout(1200); }
  await decide(pai, "Refused: re-export", "PAI-KUCAS-REF-26-0144", "Conformity test failed: photobiological safety (IEC 62471)");
  ok(await shows(pai, "PAI-KUCAS-REF-26-0144"), "PAI refuses the goods for re-export within 2 weeks, with its reason and reference");
  ok(/PAI-KUCAS-REF-26-0144/.test(await text(pai)), "its desk shows the refusal with its reference");

  ok((await post("/api/test/desks", { desks: null })).ok, "the desks back as they were");
  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
