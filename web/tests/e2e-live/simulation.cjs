// The workflow simulation (docs/adr/0017), against a sandbox whose start is saved (`npm run simulation -- start` after
// a base reset and Sila's admin): the admin sees the imaginary parties, one person each in a workspace of their own,
// opens the importer's seat and opens a file there, then deletes the simulation with one button; the file and the
// supplier it named are gone, the parties are back as they started, and the admin is back in their own seat.
// SCENARIO_PW=… BASE=http://localhost:8080 node tests/e2e-live/simulation.cjs
const { start, keycloak, enrol, pickGoods, pickPlace } = require("./lib.cjs");

const PW = process.env.SCENARIO_PW;
if (!PW) { console.log("ERROR set SCENARIO_PW: the password Sila's admin signs in with"); process.exit(1); }

(async () => {
  const t = await start();
  const { B, ok, page, main, state } = t;
  try {
    const adm = await page("admin");
    // Keycloak's set-up page comes first only for an account asked to set up the authenticator (an older deployment)
    await adm.goto(`${B}/login/`);
    await keycloak(adm, "admin", PW);
    await Promise.race([adm.waitForURL(/\/admin\/$/, { timeout: 60000 }), adm.locator("#kc-totp-settings-form").waitFor({ timeout: 60000 })]).catch(() => {});
    if (await adm.locator("#kc-totp-settings-form").count()) await enrol(adm, PW);
    await adm.waitForURL(/\/admin\/$/, { timeout: 60000 }).catch(() => {});
    if (!ok(/\/admin\/$/.test(adm.url()), "Sila's admin signs in")) return;
    const sim = await (await adm.request.get(`${B}/api/sandbox/simulation`)).json();
    if (!ok(!!sim.start, "the simulation's start is saved")) return;

    await adm.goto(`${B}/sandbox/`); await adm.waitForTimeout(2000);
    const text = await main(adm);
    ok(/Workflow simulation/.test(text), "the admin's page is the workflow simulation");
    for (const g of ["Customs", "Government agencies", "Trading companies", "Customs brokerages"]) ok(await adm.getByRole("heading", { name: g, exact: true }).count() === 1, `the parties in ${g}`);
    ok(!/Suppliers, forwarders/.test(text), "no supplier, forwarder, line, agent or bank before a file names one");
    const people = ["Abdulaziz Al-Roumi", "Hamad Al-Shatti", "Saad Al-Azmi", "Noura Al-Mutairi", "Yousef Al-Hajri", "Hessa Al-Rashidi"];
    for (const n of people) ok(/Open/.test(await adm.locator("li").filter({ hasText: n }).first().innerText().catch(() => "")), `${n}'s seat opens`);
    ok(await adm.getByRole("button", { name: "Reset the simulation" }).count() === 1, "one button resets the simulation");

    // the admin works as the importer and opens a file
    await adm.locator("li").filter({ hasText: "Abdulaziz Al-Roumi" }).getByRole("button", { name: /Open/ }).click();
    await adm.waitForURL(/\/trade\//, { timeout: 15000 }).catch(() => {});
    ok(/\/trade\//.test(adm.url()), "the importer's seat opens in the trade workspace");
    // the file is opened as the importer opens one: a supplier new to Sila, the goods picked from Kuwait's tariff, the
    // place they leave from from UN/LOCODE's list; what the file asks for follows from those on the server
    await adm.goto(`${B}/trade/new/`); await adm.waitForTimeout(1500);
    await adm.getByRole("button", { name: /A new supplier/ }).click();
    await adm.fill("#new-name", "Shree Annapurna Agro Exports Pvt. Ltd."); await adm.fill("#new-email", "export@annapurnaagro.example"); await adm.selectOption("#new-country", "IN");
    await adm.getByRole("button", { name: /^Continue/ }).click(); await adm.waitForTimeout(400);
    await pickGoods(adm, ["100630000000"]); // milled rice
    await adm.getByRole("button", { name: /^Continue/ }).click(); await adm.waitForTimeout(400);
    await adm.getByRole("button", { name: /^Sea$/ }).click(); await adm.getByRole("button", { name: /^CFR/ }).click(); await adm.getByRole("button", { name: /Pay later/ }).click();
    await adm.getByRole("button", { name: /^Continue/ }).click(); await adm.waitForTimeout(400);
    await adm.selectOption("#post", "shuwaikh");
    await pickPlace(adm, "Mundra");
    const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
    await adm.fill("#etd", day(3)); await adm.fill("#eta", day(20));
    await adm.getByRole("button", { name: /^Continue/ }).click(); await adm.waitForTimeout(400);
    await adm.getByRole("button", { name: /^Open the file/ }).click(); await adm.waitForURL(/trade\/shipment/, { timeout: 20000 }).catch(() => {}); await adm.waitForTimeout(1500);
    const fileId = new URL(adm.url()).searchParams.get("id");
    ok(/^SF-\d{2}-\d{5}$/.test(fileId ?? ""), `the importer opens a file (${fileId})`);
    const opened = (await state(adm)).shipments.find((x) => x.id === fileId);
    ok(/rice/i.test(opened?.goods?.en ?? "") && opened?.lines?.[0]?.hs === "100630000000", `its goods are the tariff line picked (${opened?.goods?.en})`);
    ok(opened?.origin?.locode === "INMUN" && opened?.origin?.place?.en === "Mundra", "it leaves from Mundra, as UN/LOCODE names it");
    const types = (opened?.checklist ?? []).map((i) => i.type);
    ok(types.includes("FOOD") && types.includes("HEALTH"), `rice brings in the food authority's release and a health certificate, from the tariff (${types.join(", ")})`);
    ok((await state(adm)).shipments.length === 1, "the file is there");

    // one button: the simulation is back at its start
    await adm.goto(`${B}/sandbox/`); await adm.waitForTimeout(2000);
    await adm.getByRole("button", { name: "Reset the simulation" }).click();
    await adm.getByRole("alertdialog").getByRole("button", { name: "Reset it" }).click();
    await adm.getByRole("status").filter({ hasText: "The simulation is back at its start" }).waitFor({ timeout: 30000 }).catch(() => {});
    ok(/The simulation is back at its start/.test(await main(adm)), "the page says the simulation is back at its start");
    const me = await (await adm.request.get(`${B}/api/auth/me`)).json();
    ok(me.sandbox && !me.sandbox.acting, "the admin is back in their own seat, still signed in");
    const st = await state(adm);
    ok(st.shipments.length === 0, "the file is gone");
    const parties = (await (await adm.request.get(`${B}/api/sandbox/parties`)).json()).orgs;
    ok(!parties.some((o) => /Annapurna/.test(o.name.en)), "the supplier it named is gone");
    const all = parties.flatMap((o) => o.people.map((p) => p.name.en));
    ok(people.every((n) => all.includes(n)), "the parties are back as they started");
    const mail = (await (await adm.request.get(`${B}/api/sandbox/mail`)).json()).mails;
    ok(!mail.some((m) => /annapurna/i.test(m.to)), "the e-mails the file sent are gone");
  } catch (e) {
    ok(false, `stopped: ${e.message.split("\n")[0]}`);
  } finally {
    await t.finish();
  }
})();
