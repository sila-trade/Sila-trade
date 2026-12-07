// Sila's admin's recent e-mails (sandbox mail view) after a file's dates moved and moved back: what it shows of the
// correction that was held.
const { open, go, ring, close } = require("./ui.cjs");
(async () => {
  const p = await open({ email: "mariam@sila.kw" });
  await go(p, "/admin/health/");
  await p.getByRole("button", { name: /Show recent e-mails/ }).first().click(); await p.waitForTimeout(1500);
  const t = await p.locator("main").innerText();
  const i = t.indexOf("Show recent");
  console.log(t.slice(i, i + 2500));
  const held = p.getByText(/khalid@almirqab\.com\.kw · 20:13 · Held: the same e-mail/).first();
  console.log("held row:", await held.count());
  await held.scrollIntoViewIfNeeded();
  console.log(await ring(p, [held], "UI-03-held"));
  await close();
})();
