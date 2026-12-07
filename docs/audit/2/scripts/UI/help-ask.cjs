// The header's Help ("Ask Sila's team") as each party in the trade workspace: what happens when the question is sent.
const { open, go, ring, close, B } = require("./ui.cjs");
const who = { bank: "d.alajmi@qiblabank.com.kw", carrier: "do@gulfmaritime.com.kw", line: "ebl@pearlgulfline.ae", importer: "saud@aldhow.com.kw" };
(async () => {
  for (const [party, email] of Object.entries(who)) for (const lang of (process.argv[2] ?? "en").split(",")) {
    const p = await open({ email, lang });
    const said = [];
    p.on("response", async (r) => { if (r.url().includes("/api/commands/sendMessage")) said.push(`${r.status()} ${(await r.text().catch(() => "")).slice(0, 250)}`); });
    await go(p, "/trade/");
    const help = p.getByRole("button", { name: /^(Help|المساعدة|مساعدة)$/ }).first();
    const shown = await help.count();
    if (!shown) { console.log(party, lang, "no Help button"); await p.context().close(); continue; }
    await help.click(); await p.waitForTimeout(300);
    const dlg = p.getByRole("dialog").last();
    await dlg.locator("textarea").fill(lang === "ar" ? "كيف نسجّل مرجعنا على الملف؟" : "How do we record our reference on a file?");
    await dlg.getByRole("button").last().click(); await p.waitForTimeout(1500);
    const text = await dlg.innerText().catch(() => "(closed)");
    const toast = await p.locator("[role=alert], [role=status]").allInnerTexts().catch(() => []);
    console.log(party, lang, "| sent:", said.join(" / "), "| dialog:", text.replace(/\n/g, " / ").slice(0, 300), "| alerts:", toast.join(" / ").slice(0, 300));
    if (party === "bank") console.log(await ring(p, [dlg.locator("textarea"), p.locator("[role=alert]").first()], `UI-04-${party}-${lang}`));
    await p.context().close();
  }
  await close();
})();
