// The workflow simulation (docs/adr/0017), against a sandbox whose start is saved (`npm run simulation -- start` after
// a base reset and Sila's admin): the admin sees the imaginary parties, one person each in a workspace of their own,
// opens the importer's seat and opens a file there, then deletes the simulation with one button; the file and the
// supplier it named are gone, the parties are back as they started, and the admin is back in their own seat.
// SCENARIO_PW=… BASE=http://localhost:8080 node tests/e2e-live/simulation.cjs
const { start, keycloak, enrol } = require("./lib.cjs");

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
    ok(await adm.getByRole("button", { name: "Delete the simulation" }).count() === 1, "one button deletes the simulation");

    // the admin works as the importer and opens a file
    await adm.locator("li").filter({ hasText: "Abdulaziz Al-Roumi" }).getByRole("button", { name: /Open/ }).click();
    await adm.waitForURL(/\/trade\//, { timeout: 15000 }).catch(() => {});
    ok(/\/trade\//.test(adm.url()), "the importer's seat opens in the trade workspace");
    const made = await adm.evaluate(async () => {
      const me = await (await fetch("/api/auth/me")).json();
      const cmd = async (name, args) => {
        const r = await fetch(`/api/commands/${name}`, { method: "POST", headers: { "content-type": "application/json", "x-sila-csrf": me.csrf }, body: JSON.stringify({ args, key: `sim-${name}-${Date.now()}` }) });
        return { status: r.status, body: await r.json() };
      };
      const sup = await cmd("inviteOrg", ["Shree Annapurna Agro Exports Pvt. Ltd.", "IN", "export@annapurnaagro.example", "exporter"]);
      const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
      const file = await cmd("createShipment", [{ goods: { en: "Basmati rice", ar: "أرز بسمتي" }, category: "food", mode: "sea", country: "IN", place: { en: "Mundra", ar: "موندرا" }, post: "shuwaikh", etd: day(3), eta: day(20), exporter: sup.body.result, currency: "USD", incoterm: "CFR Shuwaikh", share: true }]);
      return { sup: sup.status, file: file.status, ref: file.body.result };
    });
    ok(made.sup === 200 && made.file === 200, `the importer names a supplier and opens a file (${made.sup}, ${made.file})`);
    ok((await state(adm)).shipments.length === 1, "the file is there");

    // one button: the simulation is deleted
    await adm.goto(`${B}/sandbox/`); await adm.waitForTimeout(2000);
    await adm.getByRole("button", { name: "Delete the simulation" }).click();
    await adm.getByRole("alertdialog").getByRole("button", { name: "Delete it" }).click();
    await adm.getByRole("status").filter({ hasText: "The simulation is deleted" }).waitFor({ timeout: 30000 }).catch(() => {});
    ok(/The simulation is deleted/.test(await main(adm)), "the page says the simulation is deleted");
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
