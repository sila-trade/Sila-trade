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
/** Desks: a line no authority releases, for a file whose goods don't matter to the test */
const DESKS = "940330100000";
module.exports = { pickGoods, pickPlace, dotted, DESKS };
