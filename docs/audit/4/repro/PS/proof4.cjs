// Audit 4, PS: the proof gaps of PS's area walked on stand PS (http://localhost:8107, the demo scenario), as each
// party, in English, in Arabic and on a touch phone. Each line "ROW|capability|ref|party|path|en|ar|phone|result|note"
// becomes a row of proof-PS.csv. Shots for the cards go to docs/audit/4/shots/PS.
// Run: cd web/tests/e2e-live && BASE=http://localhost:8107 node ../../../docs/audit/4/repro/PS/proof4.cjs
// ONLY=<step regexp> limits the steps.
const L = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const PW = "sila-dev-password-2026";
const SHOTS = "/home/user/audit4/docs/audit/4/shots/PS";
const laptop = { width: 1360, height: 900 }, phone = { width: 390, height: 844 };
const U = {
  importer: ["fatima@gulfhorizon.example.com", /\/trade\//], forwarder: ["bader@alwafra.example.com", /\/trade\//],
  bank: ["d.alajmi@qiblabank.example.com", /\/trade\//], agent: ["do@gulfmaritime.example.com", /\/trade\//],
  reviewer: ["mariam@sila.example.com", /\/admin\//], editor: ["omar@sila.example.com", /\/admin\//],
  customs: ["f.alrashidi@customs.example.com", /\/customs\//], broker: ["khalid@almirqab.example.com", /\/broker\//],
};
const step = (n) => !process.env.ONLY || new RegExp(process.env.ONLY, "i").test(n);
const row = (...c) => console.log(`ROW|${c.map((x) => String(x ?? "").replace(/[|\n]/g, " ")).join("|")}`);

(async () => {
  const t = await L.start(); const { B, browser } = t;
  // a page: in a touch context on a phone (pointer: coarse), else the suite's own
  const open = async (who, lang, viewport, touch = false) => {
    let p;
    if (touch) {
      const ctx = await browser.newContext({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: lang === "ar" ? "ar-KW" : "en-GB" });
      await ctx.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch {} }, lang);
      p = await ctx.newPage();
    } else p = await t.page(`${who}-${lang}`, { lang, viewport });
    p.errs = [];
    p.on("console", (m) => { if (m.type() === "error") p.errs.push(m.text().slice(0, 120)); });
    p.on("response", (r) => { if (r.url().includes("/api/") && r.status() >= 400) p.errs.push(`${r.status()} ${r.url().replace(B, "").slice(0, 60)}`); });
    if (who) await t.signIn(p, U[who][0], PW, U[who][1]);
    return p;
  };
  const go = async (p, path) => { await p.goto(`${B}${path}`, { timeout: 45000 }); await p.waitForTimeout(2500); };
  const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const text = (p) => p.locator("main").innerText().catch(() => "");
  // standalone controls under 44 px tall or wide (a link inside a sentence keeps the text's height: SC 2.5.8)
  const small = (p) => p.evaluate(() => [...document.querySelectorAll("main a, main button, main summary, main [role=tab], main input[type=checkbox], main input[type=radio], header a, header button")]
    .filter((e) => e.getClientRects().length && !e.disabled)
    .filter((e) => { const s = e.closest("p, li > span"); return !(e.tagName === "A" && s && s.innerText.trim().length > e.innerText.trim().length + 3); })
    .map((e) => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), t: (e.innerText || e.getAttribute("aria-label") || e.tagName).trim().replace(/\s+/g, " ").slice(0, 30) }; })
    .filter((x) => x.h < 44 || x.w < 44));
  const unnamed = (p) => p.evaluate(() => [...document.querySelectorAll("main input:not([type=hidden]), main textarea, main select, header input")]
    .filter((e) => e.getClientRects().length)
    .filter((e) => !(e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.getAttribute("title") || e.closest("label") || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`))))
    .map((e) => `${e.tagName.toLowerCase()}[${e.type || ""}] placeholder="${e.getAttribute("placeholder") ?? ""}"`));

  // 1. the file's record as a PDF: importer (en, laptop), forwarder (ar, phone)
  if (step("record")) for (const [who, id, lang, vp, tag] of [["importer", "SF-26-0412", "en", laptop, "en"], ["forwarder", "SF-26-0409", "ar", phone, "ar-phone"]]) {
    const p = await open(who, lang, vp);
    await go(p, `/trade/shipment/?id=${id}`);
    const b = p.getByRole("button", { name: lang === "ar" ? "سجل الملف (PDF)" : "Record (PDF)" }).first();
    const has = await b.count();
    let got = "no button";
    if (has) {
      await b.scrollIntoViewIfNeeded();
      const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }).catch(() => null), b.click()]);
      got = dl ? `downloaded ${dl.suggestedFilename()}` : "nothing downloaded";
    }
    row("The file's record as one PDF", "8dc96be3 / P1 record", who, `/trade/shipment/?id=${id}`, lang === "en" ? "yes" : "", lang === "ar" ? "yes" : "", vp === phone ? "yes" : "", /downloaded .*\.pdf/i.test(got) && !p.errs.length ? "pass" : "fail", `${got}${p.errs.length ? `; errors: ${p.errs.join(" ; ")}` : ""}; sideways ${await wide(p)}px`);
    await p.close();
  }

  // 2. Sila's analytics: the reviewer in English, Arabic, on a phone; the rules editor (no "ops")
  if (step("analytics")) {
    for (const [lang, vp, tag] of [["en", laptop, "en"], ["ar", phone, "ar-phone"], ["en", phone, "en-phone"]]) {
      const p = await open("reviewer", lang, vp);
      await go(p, "/admin/analytics/");
      const tx = await text(p), w = await wide(p);
      const numbers = (tx.match(/\d/g) ?? []).length;
      if (tag === "ar-phone") await p.screenshot({ path: `${SHOTS}/analytics-ar-phone.png` });
      row("Sila's analytics", "P3 analytics", "Sila reviewer", "/admin/analytics/", lang === "en" ? "yes" : "", lang === "ar" ? "yes" : "", vp === phone ? "yes" : "", numbers > 5 && w <= 1 && !p.errs.length ? "pass" : "fail", `${numbers} digits shown; sideways ${w}px${p.errs.length ? `; errors: ${p.errs.join(" ; ")}` : ""}`);
      await p.close();
    }
    const p = await open("editor", "en", laptop);
    await go(p, "/admin/analytics/");
    const tx = await text(p);
    await p.screenshot({ path: `${SHOTS}/PS-analytics-refused-en.png` });
    row("Sila's analytics refused to a staff seat without ops", "P3 analytics; SCR-008", "Sila rules editor", "/admin/analytics/", "yes", "", "", /permission|not allowed|can't|cannot/i.test(tx) ? "pass" : "fail", `main says: ${tx.replace(/\s+/g, " ").slice(0, 160)}; ${p.errs.join(" ; ")}`);
    await go(p, "/admin/");
    row("Sila's overview for a staff seat without ops", "SCR-008 / PS-04", "Sila rules editor", "/admin/", "yes", "", "", p.errs.length ? "fail" : "pass", p.errs.join(" ; ") || "no failed call");
    await p.close();
  }

  // 3. acting on a touch phone: the act opens, its controls are big enough; nothing is sent
  if (step("acts")) for (const [who, id, lang, label, party] of [
    ["bank", "SF-26-0415", "en", "Request a document", "bank"], ["bank", "SF-26-0415", "ar", "اطلبوا مستنداً", "bank"],
    ["agent", "SF-26-0412", "en", "Add a document", "shipping agent"], ["agent", "SF-26-0412", "ar", "إضافة مستند", "shipping agent"],
    ["forwarder", "SF-26-0409", "en", "Update", "forwarder"], ["importer", "SF-26-0412", "ar", null, "importer"]]) {
    const p = await open(who, lang, phone, true);
    await go(p, `/trade/shipment/?id=${id}`);
    const sm = await small(p);
    let opened = "not tried";
    if (label) {
      const b = p.locator("main button:enabled").filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) }).first();
      if (!(await b.count())) opened = "act not found (enabled)";
      else {
        await b.scrollIntoViewIfNeeded(); const bx = await b.boundingBox();
        await b.tap({ timeout: 8000 }).catch((e) => { opened = `tap failed: ${e.message.split("\n")[0]}`; });
        await p.waitForTimeout(1200);
        const dlg = p.locator("[role=dialog]");
        const after = await text(p);
        if (!/tap failed/.test(opened)) opened = `${(await dlg.count()) ? "a dialog opened" : "the page changed"}; the act is ${Math.round(bx.height)}x${Math.round(bx.width)}px; sideways after ${await wide(p)}px`;
        if (who === "bank" && lang === "ar") await p.screenshot({ path: `${SHOTS}/act-bank-ar-phone.png` });
        void after;
        await p.keyboard.press("Escape").catch(() => {});
      }
    }
    row(`${label ?? "Read the file"} on a touch phone`, "P3 phone", party, `/trade/shipment/?id=${id}`, lang === "en" ? "yes" : "", lang === "ar" ? "yes" : "", "yes (touch)",
      (!label || /opened|changed/.test(opened)) && !sm.length && !p.errs.length ? "pass" : "fail",
      `${opened}; controls under 44px: ${sm.length}${sm.length ? ` (${sm.slice(0, 5).map((x) => `${x.t} ${x.h}x${x.w}`).join(", ")})` : ""}${p.errs.length ? `; errors: ${p.errs.join(" ; ")}` : ""}`);
    if (sm.length && who === "importer") await p.screenshot({ path: `${SHOTS}/PS-tap-importer-ar-phone.png`, fullPage: true });
    await p.context().close();
  }
  // customs head on a touch phone in Arabic: marks one file reviewed before arrival (a change, on this stand only)
  if (step("customs")) {
    const p = await open("customs", "ar", phone, true);
    await go(p, "/customs/pack/?id=SF-26-0416");
    const b = p.getByRole("button", { name: "علّموه مراجَعاً قبل الوصول" }).first();
    let res = "act not found";
    if (await b.count()) {
      const bx = await b.boundingBox(); await b.tap(); await p.waitForTimeout(2500);
      const still = await p.getByRole("button", { name: "علّموه مراجَعاً قبل الوصول" }).count();
      const dlg = await p.locator("[role=dialog]").count();
      res = `tapped (${Math.round(bx.height)}px tall); ${still ? (dlg ? "a confirmation opened" : "the act is still offered") : "done: the act is gone"}`;
    }
    const sm = await small(p);
    row("Mark a file reviewed before arrival", "P3 phone; customs", "customs head", "/customs/pack/?id=SF-26-0416", "", "yes", "yes (touch)", /done|confirmation/.test(res) && !p.errs.length && !sm.length ? "pass" : "fail", `${res}; controls under 44px: ${sm.length}${sm.length ? ` (${sm.slice(0, 5).map((x) => `${x.t} ${x.h}x${x.w}`).join(", ")})` : ""}${p.errs.length ? `; errors: ${p.errs.join(" ; ")}` : ""}`);
    await p.context().close();
  }

  // 4. the keyboard: Tab reaches the file's first act, its focus is seen, Enter opens it
  if (step("keyboard")) {
    const p = await open("importer", "en", laptop);
    await go(p, "/trade/shipment/?id=SF-26-0412");
    let found = null;
    for (let i = 0; i < 80 && !found; i++) {
      await p.keyboard.press("Tab");
      const a = await p.evaluate(() => { const e = document.activeElement; if (!e || !e.closest("main")) return null; const s = getComputedStyle(e); return { t: (e.innerText || "").trim().slice(0, 40), filled: /bg-accent/.test(e.className), ring: s.outlineStyle !== "none" || s.boxShadow !== "none" }; });
      if (a?.filled) found = { ...a, tabs: i + 1 };
    }
    let opened = "";
    if (found) { await p.keyboard.press("Enter"); await p.waitForTimeout(1000); opened = (await p.locator("[role=dialog]").count()) ? "Enter opened a dialog" : "Enter: no dialog"; await p.keyboard.press("Escape"); }
    row("Reach and open the file's act by keyboard", "a11y keyboard", "importer", "/trade/shipment/?id=SF-26-0412", "yes", "", "", found && found.ring && /opened/.test(opened) ? "pass" : "fail", found ? `"${found.t}" after ${found.tabs} Tabs; focus ${found.ring ? "seen" : "NOT seen"}; ${opened}` : "no filled act reached in 80 Tabs");
    await p.close();
  }

  // 5. fields named (SCR-011): the file table's search, the admin search, customs' question box, the broker's reply box
  if (step("labels")) for (const [who, path, party] of [["importer", "/trade/shipments/", "importer"], ["reviewer", "/admin/organisations/", "Sila reviewer"], ["reviewer", "/admin/", "Sila reviewer"],
    ["customs", "/customs/questions/", "customs head"], ["broker", "/broker/questions/", "licensed broker"], ["broker", "/broker/files/", "licensed broker"], ["importer", "/trade/new/", "importer"]]) {
    const p = await open(who, "ar", laptop);
    await go(p, path);
    const u = await unnamed(p);
    row("Every field has a name a screen reader says", "SCR-011", party, path, "", "yes", "", u.length ? "fail" : "pass", u.length ? u.slice(0, 4).join(" ; ") : "every field named");
    await p.close();
  }

  // 6. a new shipment: nothing red before typing (SCR-018), the headings over the transport document (PP-02)
  if (step("new")) for (const [lang, vp] of [["en", laptop], ["ar", phone]]) {
    const p = await open("importer", lang, vp);
    await go(p, "/trade/new/");
    const red = await p.evaluate(() => [...document.querySelectorAll("main .text-bad, main [aria-invalid=true]")].filter((e) => e.getClientRects().length).map((e) => (e.innerText || e.tagName).trim().slice(0, 40)));
    row("A new shipment's form before anything is typed", "SCR-018", "importer", "/trade/new/", lang === "en" ? "yes" : "", lang === "ar" ? "yes" : "", vp === phone ? "yes" : "", red.length ? "fail" : "pass", red.length ? `red: ${red.slice(0, 4).join(" ; ")}` : `nothing red; sideways ${await wide(p)}px`);
    await p.close();
  }

  // 7. Sila's preview of a customs and an agency desk: acts drawn disabled (W1-013)
  if (step("preview")) for (const [lang, vp] of [["en", laptop], ["ar", phone]]) {
    const p = await open("reviewer", lang, vp);
    await go(p, "/admin/desks/");
    const bs = p.getByRole("button", { name: lang === "ar" ? "افتحوا كما يراه" : "Open as them" });
    const n = await bs.count();
    let res = `${n} desks offered`;
    if (n) {
      await bs.first().click(); await p.waitForTimeout(3000);
      const path0 = p.url().replace(B, "");
      await go(p, "/customs/pack/?id=SF-26-0416");
      const acts = await p.evaluate(() => [...document.querySelectorAll("main button")].filter((e) => e.getClientRects().length && /bg-accent|border-accent/.test(e.className)).map((e) => ({ t: e.innerText.trim().slice(0, 30), off: e.disabled || e.getAttribute("aria-disabled") === "true" })));
      const live = acts.filter((a) => !a.off);
      res += `; opened ${path0}; on SF-26-0416 ${acts.length} acts, ${live.length} not disabled${live.length ? ` (${live.slice(0, 3).map((a) => a.t).join(", ")})` : ""}`;
      row("Preview a customs desk as Sila, read-only", "W1-013; F1-SIL-024", "Sila reviewer", "/admin/desks/ then /customs/pack/", lang === "en" ? "yes" : "", lang === "ar" ? "yes" : "", vp === phone ? "yes" : "", acts.length && !live.length && !p.errs.length ? "pass" : (acts.length ? "fail" : "unclear"), res + (p.errs.length ? `; errors: ${p.errs.join(" ; ")}` : ""));
    } else row("Preview a customs desk as Sila, read-only", "W1-013", "Sila reviewer", "/admin/desks/", "", "", "", "fail", res);
    await p.close();
  }

  // 8. account pages opened without their token (CR3-015): said at once, with sign-in
  if (step("token")) for (const path of ["/verify-email/", "/accept/", "/join/", "/reset-password/", "/request/"]) for (const [lang, vp] of [["en", laptop], ["ar", phone]]) {
    const p = await open(null, lang, vp);
    await go(p, path);
    const tx = (await p.locator("body").innerText()).replace(/\s+/g, " ");
    const loading = /Loading…|جارٍ التحميل…/.test(tx);
    const signIn = await p.locator('a[href*="login"]').count();
    row("A bare link without its token", "CR3-015", "anyone", path, lang === "en" ? "yes" : "", lang === "ar" ? "yes" : "", vp === phone ? "yes" : "", !loading && signIn ? "pass" : "fail", `${loading ? "still loading; " : ""}${signIn ? "sign-in offered" : "no sign-in link"}; says: ${tx.slice(0, 110)}`);
    await p.close();
  }
  await browser.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
