// FD audit 4: proof walk on the stand (not part of any suite). A broker admin assigns a client to its team; the
// carrier's agent's delivery-order desk and a file; each in English and Arabic, at laptop and phone width.
const path = require("path");
const lib = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const SHOTS = "/home/user/audit4/docs/audit/4/shots/FD", PW = "sila-dev-password-2026";
const PHONE = { width: 390, height: 844 };
const VIEWS = [["en", false], ["ar", false], ["en", true], ["ar", true]];
const tag = (lang, phone) => `${lang}${phone ? "-phone" : ""}`;
(async () => {
  const t = await lib.start(); const { B, ok } = t;
  const look = async (p, name) => {
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const probs = await lib.layoutProblems(p);
    ok(over <= 1 && probs.length === 0, `${name}: sideways ${over}px; layout ${probs.slice(0, 3).join(" / ") || "none"}`);
    await p.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: false });
  };
  // A. the broker's admin assigns Gulf Horizon to Mona; Ravi's desk is unchanged; back to the whole team
  for (const [lang, phone] of VIEWS) {
    const p = await t.page(`khalid-${tag(lang, phone)}`, { lang, ...(phone ? { viewport: PHONE } : {}) });
    await t.signIn(p, "khalid@almirqab.example.com", PW, /\/broker\//);
    await p.goto(`${B}/broker/clients/?id=gulf`); await p.waitForTimeout(2000);
    const tabName = lang === "ar" ? "التفويض والأوراق" : "Appointment and papers";
    const tab = p.getByRole("tab", { name: tabName }); if (await tab.count()) await tab.first().click(); else await p.getByText(tabName, { exact: true }).first().click().catch(() => {});
    await p.waitForTimeout(600);
    const change = p.getByRole("button", { name: lang === "ar" ? "غيّروا" : "Change", exact: true });
    ok(await change.count() > 0, `assign ${tag(lang, phone)}: the admin is offered to change who handles the client`);
    if (lang === "en" && !phone) {
      await change.first().click();
      await p.getByLabel("Mona Al-Kandari").check();
      await p.getByRole("button", { name: "Save", exact: true }).click(); await p.waitForTimeout(1200);
      const row = await p.locator("main").innerText();
      ok(/Handled by\s*Mona Al-Kandari/.test(row), "assign en: Handled by Mona Al-Kandari after saving");
      await look(p, "assign-1-saved-en");
      const st = await t.state(p); const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab");
      ok(JSON.stringify(m?.team) === '["p-mona"]', `assign: the appointment's team is ${JSON.stringify(m?.team)}`);
      // Ravi, not ticked: the same files as before (the assignment is the brokerage's own work list)
      const r = await t.page("ravi"); await t.signIn(r, "ravi@almirqab.example.com", PW, /\/broker\//);
      const rs = await t.state(r);
      console.log(`ravi sees ${rs.shipments.filter((s) => s.importer === "gulf").length} of gulf's files after the assignment`);
      // Mona's desk: Gulf Horizon's card first
      const mo = await t.page("mona"); await t.signIn(mo, "mona@almirqab.example.com", PW, /\/broker\//);
      await mo.goto(`${B}/broker/`); await mo.waitForTimeout(2000);
      const notices = (await t.state(mo)).notices?.filter((n) => /assign|handle/i.test(n.title?.en ?? "")).length ?? 0;
      console.log(`mona: notices of the assignment ${notices}`);
      await mo.screenshot({ path: path.join(SHOTS, "assign-2-mona-desk-en.png") });
    } else await look(p, `assign-1-${tag(lang, phone)}`);
  }
  // back to the whole team
  { const p = await t.page("khalid-reset"); await t.signIn(p, "khalid@almirqab.example.com", PW, /\/broker\//);
    const st = await t.state(p); const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab");
    const me = await p.request.get(`${B}/api/auth/me?quiet=1`).then((r) => r.json());
    const r = await p.request.post(`${B}/api/commands/assignClient`, { headers: { "x-sila-csrf": me.csrf, "content-type": "application/json" }, data: { args: [m.id, []], key: `fd-assign-reset-${Date.now()}` } });
    ok(r.status() === 200, `assign: back to the whole team (${r.status()})`); }
  // C. the carrier's agent at its desk and on a file waiting for its delivery order
  for (const [lang, phone] of VIEWS) {
    const p = await t.page(`gma-${tag(lang, phone)}`, { lang, ...(phone ? { viewport: PHONE } : {}) });
    await t.signIn(p, "do@gulfmaritime.example.com", PW, /\/(carrier|trade)\//);
    await p.waitForTimeout(1500); await look(p, `carrier-1-desk-${tag(lang, phone)}`);
    const st = await t.state(p); const f = st.shipments.find((s) => s.id === "SF-26-0412") ?? st.shipments[0];
    const home = new URL(p.url()).pathname.split("/")[1];
    await p.goto(`${B}/${home}/shipment/?id=${f.id}`); await p.waitForTimeout(2500);
    await look(p, `carrier-2-file-${tag(lang, phone)}`);
  }
  console.log(t.out.join("\n")); console.log("page errors:", t.errs.join(" | ") || "none");
  await t.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
