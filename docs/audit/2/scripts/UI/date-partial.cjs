// A date field commits each prefix that reads as a day while it is typed (date-field.tsx `typed`): "4/12/202" (the
// year left one digit short) is already 4 Dec 2020 when Save is pressed, and that is what is saved.
// node date-partial.cjs <lang> <file suffix>
const { open, go, ring, close, sql } = require("./ui.cjs");
const lang = process.argv[2] ?? "en", id = "SF-26-" + (process.argv[3] ?? "0409");
const etdOf = async () => (await sql("select data->>'etd' as etd from shipments where id = $1", [id]))[0].etd;
async function setEtd(p, typed) {
  await p.getByRole("button", { name: /^(Change dates|Add dates|تغيير التواريخ|غيّروا التواريخ|أضيفوا التواريخ)$/ }).first().click(); await p.waitForTimeout(400);
  const dlg = p.getByRole("dialog").last();
  const etd = dlg.locator("input[data-date-field]").nth(0);
  await etd.click(); await etd.fill(""); await etd.pressSequentially(typed, { delay: 60 });
  const shot = typed.length < 9 ? await ring(p, [etd, dlg.locator("p.text-bad").first()], `UI-02-typed`) : null;
  await dlg.locator("button.bg-navy-800, button[class*=primary]").last().click().catch(async () => dlg.getByRole("button").last().click());
  await p.waitForTimeout(1500);
  return shot;
}
(async () => {
  const p = await open({ email: "hamad@saharabm.com.kw", lang });
  await go(p, `/trade/shipment/?id=${id}`);
  console.log("buttons:", (await p.getByRole("button").allInnerTexts()).filter((t) => /date|تاريخ|التواريخ/i.test(t)));
  await setEtd(p, lang === "ar" ? "8/12/2026" : "8 Dec 2026");
  console.log("reset to:", await etdOf());
  const shot = await setEtd(p, "4/12/202");
  console.log("typed 4/12/202 and saved:", await etdOf(), "dialog open:", await p.getByRole("dialog").count(), shot);
  if (await p.getByRole("dialog").count()) await p.keyboard.press("Escape");
  await go(p, `/trade/shipment/?id=${id}`);
  const shown = p.getByText(/2020/).first();
  console.log("page shows:", await shown.innerText().catch(() => "(none)"));
  console.log(await ring(p, [shown], `UI-02-saved`));
  await close();
})();
