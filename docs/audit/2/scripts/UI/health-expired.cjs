// Sila's admin's health page with an invitation e-mail that timed out (status expired in the outbox): what it says.
const { open, go, ring, close } = require("./ui.cjs");
(async () => {
  const p = await open({ email: "mariam@sila.kw" });
  await go(p, "/admin/health/");
  const t = await p.locator("main").innerText();
  console.log(t.split("\n").filter((x) => /outbox|mail|e-mail|E-mail|Mail/i.test(x)).join("\n").slice(0, 1200));
  const row = p.getByText(/\d+ sent · \d+ waiting/).first();
  console.log(await row.innerText());
  await p.setViewportSize({ width: 1360, height: 900 });
  console.log(await ring(p, [row], "UI-06-health"));
  await close();
})();
