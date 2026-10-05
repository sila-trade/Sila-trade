// Picking the goods in a new shipment as a user does: each line found in Kuwait's tariff by its code, then added.
const dotted = (hs) => hs.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, "$1.$2.$3.$4.$5");
async function pickGoods(p, codes) {
  for (const c of codes) {
    await p.fill("#goods-search", c);
    const row = p.locator("ul[aria-label] button").filter({ hasText: dotted(c) }).first();
    await row.waitFor({ timeout: 20000 });
    await row.click(); await p.waitForTimeout(150);
  }
}
/** Where the goods leave from, picked as a user does: the place found by its name in UN/LOCODE's list, then chosen. */
async function pickPlace(p, name) {
  await p.fill("#place", name.split(/[,(]/)[0].trim());
  const row = p.locator("ul[aria-label] button").first();
  await row.waitFor({ timeout: 20000 });
  await row.click(); await p.waitForTimeout(150);
}
/**
 * The new file's transport, chosen as a user does (the form assumes none of it): by sea to Shuwaikh unless asked
 * otherwise, the dates, the terms (none: the test picks them), then where it leaves from.
 */
async function transport(p, place, { mode = /^Sea$/, post = "shuwaikh", etd = 3, eta = 20, term = /^FOB/ } = {}) {
  await p.getByRole("button", { name: mode }).click(); await p.waitForTimeout(200);
  if (await p.locator(`#post option[value=${post}]`).count()) await p.locator("#post").selectOption(post);
  const d = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  await p.fill("#etd", d(etd)); await p.fill("#eta", d(eta));
  if (term) await p.getByRole("button", { name: term }).first().click();
  await pickPlace(p, place);
}
/** Desks: a line no authority releases, for a file whose goods don't matter to the test */
const DESKS = "940330100000";
module.exports = { pickGoods, pickPlace, transport, dotted, DESKS };
