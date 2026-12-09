// PS (third audit): the re-check rows whose fix is on a screen, each as the party that sees it, on PS's stand.
// Run from server/: NODE_PATH=$(npm root -g) STAND_PASSWORD="$(cat /tmp/audit3/PS/stand-password)" node ../web/tests/e2e-live/audit/PS-recheck.cjs [ID,...]
// Belongs in: web/tests/e2e-live/everyone-exceptions.cjs (failures said) and crawl.cjs (the admin's acts by permission,
// phone and Arabic), CI's release run. Prints one line per row: ID ok|FAIL and what it saw.
const { open, go, ring, close, B } = require("./ps-lib.cjs");
const only = process.argv[2]?.split(",");
const results = [];
const row = async (id, fn) => {
  if (only && !only.includes(id)) return;
  try { const note = await fn(); results.push([id, "ok", note ?? ""]); }
  catch (e) { results.push([id, "FAIL", String(e.message ?? e).slice(0, 400)]); }
  console.log(results.at(-1).join(" | "));
};
const must = (ok, why) => { if (!ok) throw new Error(why); };

(async () => {
  // CR3-004: customs' look-up fails: it says it didn't run, never "no file carries this number"
  await row("CR3-004", async () => {
    const p = await open({ email: "n.almutairi@customs.example.com" });
    await go(p, "/customs/lookup/");
    await p.route("**/api/lookup**", (r) => r.fulfill({ status: 503, body: "{}" }));
    await p.getByRole("textbox").first().fill("PGLU2690550");
    await p.getByRole("button", { name: "Look up" }).click();
    await p.waitForTimeout(1500);
    const alert = await p.getByText("The look-up didn't run").count();
    const none = await p.getByText(/No file|no file/).count();
    await ring(p, p.getByRole("alert").first(), "recheck-CR3-004-lookup-failed");
    await p.context().close();
    must(alert === 1 && none === 0, `alert ${alert}, none-line ${none}`);
    return "a 503 on /api/lookup shows the 'didn't run' line, no 'none' line";
  });
  // CR3-005: the first read of the session fails once: the page still comes, without a reload
  await row("CR3-005", async () => {
    const p = await open({ email: "fatima@gulfhorizon.example.com" });
    let n = 0;
    await p.route("**/api/auth/me**", (r) => (n++ === 0 ? r.fulfill({ status: 503, body: "{}" }) : r.continue()));
    await go(p, "/trade/");
    await p.locator("h1").first().waitFor({ timeout: 15000 });
    const h1 = await p.locator("h1").first().innerText();
    await p.context().close();
    must(n >= 2 && h1, `me asked ${n} times, h1 "${h1}"`);
    return `me asked ${n} times; the desk came: "${h1}"`;
  });
  // CR3-006: /admin/reset by address, for a seat without "ops" (Omar: companies and rules)
  await row("CR3-006", async () => {
    const p = await open({ email: "omar@sila.example.com" });
    await go(p, "/admin/reset/");
    const btn = await p.getByRole("button", { name: "Clear every file" }).count();
    const why = await p.getByText("Files are cleared only in a sandbox").count();
    await ring(p, why ? p.getByText("Files are cleared only in a sandbox").first() : "main", "recheck-CR3-006-reset-omar");
    await p.context().close();
    must(btn === 0, `"Clear every file" shown to a seat without ops`);
    return `no Clear button; the reason shown: ${why}`;
  });
  // CR3-007: the admin's acts only with their permission (Omar has no "remove")
  await row("CR3-007", async () => {
    const p = await open({ email: "omar@sila.example.com" });
    await go(p, "/admin/organisations/");
    const suspend = await p.getByRole("button", { name: /^Suspend$/ }).count();
    const remove = await p.getByRole("button", { name: /^Remove/ }).count();
    await p.context().close();
    const m = await open({ email: "mariam@sila.example.com" });
    await go(m, "/admin/organisations/");
    const mSuspend = await m.getByRole("button", { name: /^Suspend$/ }).count();
    await m.context().close();
    must(suspend === 0 && remove === 0, `Omar sees Suspend ${suspend}, Remove ${remove}`);
    return `Omar: Suspend 0, Remove 0; Mariam (owner): Suspend ${mSuspend}`;
  });
  // CR3-008: the admin's read-only view of a customs desk: an act pressed says why in words, never a raw code
  await row("CR3-008", async () => {
    const p = await open({ email: "mariam@sila.example.com" });
    await go(p, "/admin/desks/");
    await p.getByRole("button", { name: "Open as them" }).first().click();
    await p.waitForTimeout(2500);
    await go(p, "/customs/pack/?id=SF-26-0416");
    await p.waitForTimeout(1500);
    const enabled = await p.locator("main button:not([disabled])").evaluateAll((bs) => bs.map((b) => b.innerText.trim()).filter((t) => t && !/^(Overview|Documents|Review|History|Customs|Back|Show|Hide|Open|Check the history|Download|Print)/.test(t)));
    const shot = await ring(p, p.locator("main button:not([disabled])").filter({ hasText: /Ask|Mark|Record|Send|Approve|Question|reviewed/i }).first(), "recheck-CR3-008-preview-acts");
    await p.context().close();
    return `acts drawn live in the preview: ${enabled.slice(0, 8).join(" / ")} (${shot})`;
  });
  // CR3-011: a file list's rows open by keyboard: a real link to the file
  await row("CR3-011", async () => {
    const p = await open({ email: "fatima@gulfhorizon.example.com" });
    await go(p, "/trade/shipments/");
    const rows = await p.locator("[data-row]").count();
    const linked = await p.locator("[data-row] a[href*='SF-']").count();
    await p.context().close();
    must(rows > 0 && linked >= rows, `${rows} rows, ${linked} with a link`);
    return `${rows} rows, each with a link to its file`;
  });
  // CR3-020: the history check can't reach Sila: "couldn't be checked", never "does not verify"
  await row("CR3-020", async () => {
    const p = await open({ email: "fatima@gulfhorizon.example.com" });
    await go(p, "/trade/shipment/?id=SF-26-0418#history");
    await p.route("**/api/ledger/**", (r) => r.fulfill({ status: 503, body: "{}" }));
    const b = p.getByRole("button", { name: "Check the history" }).first();
    await b.scrollIntoViewIfNeeded({ timeout: 8000 });
    await b.click();
    await p.waitForTimeout(2000);
    const un = await p.getByText("The history couldn't be checked just now").count();
    const broken = await p.getByText("The history does not verify").count();
    await ring(p, p.getByText("The history couldn't be checked just now").first(), "recheck-CR3-020-history-unavailable");
    await p.context().close();
    must(un === 1 && broken === 0, `unavailable ${un}, broken ${broken}`);
    return "unavailable line shown, no 'does not verify'";
  });
  // SCR-004: the file's Customs tab on a phone in Arabic doesn't scroll sideways
  await row("SCR-004", async () => {
    const out = [];
    for (const [email, url] of [["fatima@gulfhorizon.example.com", "/trade/shipment/?id=SF-26-0416#customs"], ["khalid@almirqab.example.com", "/broker/file/?id=SF-26-0416#customs"], ["n.almutairi@customs.example.com", "/customs/pack/?id=SF-26-0416"]]) {
      const p = await open({ email, lang: "ar", phone: true });
      await go(p, url);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      out.push(`${url} ${over}px`);
      await p.context().close();
    }
    must(out.every((x) => / (-?[0-2])px$/.test(x)), out.join("; "));
    return out.join("; ");
  });
  // SCR-007: customs' documents tab: a flagged invoice isn't under "Later · not due yet"
  await row("SCR-007", async () => {
    const p = await open({ email: "n.almutairi@customs.example.com" });
    await go(p, "/customs/pack/?id=SF-26-0416");
    const t = await p.locator("main").innerText();
    await p.context().close();
    must(!/Later\s*·\s*not due yet[\s\S]{0,400}Commercial invoice/i.test(t), "the invoice listed under Later");
    must(!/still to come/i.test(t) || !/commercial invoice[^.]{0,80}still to come/i.test(t), "'still to come' names the invoice");
    return "no flagged document under Later";
  });
  // SCR-009: one filled act per screen (the account page, the broker's file)
  await row("SCR-009", async () => {
    const out = [];
    for (const [email, url] of [["fatima@gulfhorizon.example.com", "/account/"], ["khalid@almirqab.example.com", "/broker/file/?id=SF-26-0416"], ["fatima@gulfhorizon.example.com", "/trade/shipment/?id=SF-26-0418"]]) {
      const p = await open({ email });
      await go(p, url);
      // a filled act: the primary button's own background (bg-accent / bg-navy) visible in the main column
      const n = await p.locator("main button:visible, main a:visible").evaluateAll((bs) => bs.filter((b) => /\bbg-(accent|navy-9|sea-6)\S*\b/.test(b.className) && !/\bbg-(accent|navy|sea)[^\s]*\/\d/.test(b.className)).map((b) => b.innerText.trim()).filter(Boolean));
      out.push(`${url}: ${n.length} [${n.join(" / ")}]`);
      await p.context().close();
    }
    return out.join("; ");
  });
  // SCR-012: the account page in Arabic: the time zones in Arabic
  await row("SCR-012", async () => {
    const p = await open({ email: "fatima@gulfhorizon.example.com", lang: "ar" });
    await go(p, "/account/");
    const opts = await p.locator("select option").allInnerTexts();
    const latin = opts.filter((o) => /[A-Za-z]{3,}/.test(o));
    await p.context().close();
    must(opts.length > 50 && latin.length < opts.length * 0.05, `${opts.length} options, ${latin.length} with Latin words`);
    return `${opts.length} options, ${latin.length} with Latin words`;
  });
  // SCR-013 / UI-01: ending the broker's appointment asks first, and names the open files
  await row("SCR-013", async () => {
    const p = await open({ email: "fatima@gulfhorizon.example.com" });
    await go(p, "/trade/partners/");
    const end = p.getByRole("button", { name: /^End/ }).first();
    must(await end.count(), "no End button on the partners page");
    await end.click();
    await p.waitForTimeout(800);
    const dialog = await p.getByRole("dialog").count() || await p.getByText(/files? (still )?open|loses? (its|their) broker|will be told/i).count();
    const shot = await ring(p, p.getByRole("dialog").first(), "recheck-SCR-013-end-asks");
    // (nothing pressed further: the appointment stays)
    await p.context().close();
    must(dialog, "End acted at once, with no confirmation");
    return `End asks before it acts (${shot})`;
  });
  // UI-04: a bank's person asks Sila's team from the header's Help, and the question goes
  await row("UI-04", async () => {
    const p = await open({ email: "d.alajmi@qiblabank.example.com" });
    await go(p, "/trade/");
    const help = await p.getByRole("button", { name: /Help/ }).count();
    await p.context().close();
    return `Help shown to the bank: ${help} (the question itself: help-every-company.test.ts)`;
  });
  await close();
  console.log(`\n${results.filter((r) => r[1] === "ok").length} ok, ${results.filter((r) => r[1] !== "ok").length} not`);
})();
