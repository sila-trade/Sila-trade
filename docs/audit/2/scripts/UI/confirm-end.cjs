// The first audit's SCR-013 (End ends the broker's appointment on one press) and SCR-012 (time zones in English on the
// Arabic account page), checked again.
const { open, go, ring, close, sql } = require("./ui.cjs");
(async () => {
  const p = await open({ email: "fatima@gulfhorizon.com.kw" });
  await go(p, "/trade/partners/");
  const end = p.getByRole("button", { name: /^End/ }).first();
  console.log("End buttons:", await p.getByRole("button", { name: /^End/ }).count());
  if (await end.count()) {
    await end.click(); await p.waitForTimeout(500);
    const d = p.getByRole("dialog");
    console.log("dialog after End:", await d.count(), (await d.innerText().catch(() => "")).replace(/\n/g, " / ").slice(0, 500));
    if (await d.count()) await d.getByRole("button", { name: /Cancel|Keep/ }).first().click().catch(() => p.keyboard.press("Escape"));
  }
  console.log("mandates still:", JSON.stringify(await sql("select data->>'state' s, count(*) from mandates where data->>'importer'='gulf' group by 1")));
  await p.context().close();
  const a = await open({ email: "fatima@gulfhorizon.com.kw", lang: "ar" });
  await go(a, "/account/");
  const opts = await a.locator("select option").allInnerTexts();
  console.log("account selects (ar):", opts.slice(0, 12).join(" | "));
  await close();
})();
