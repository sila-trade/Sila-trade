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
 * The new file's deal and transport, chosen as a user does (the form assumes none of it). The deal step: by sea unless
 * asked otherwise, the terms, how the supplier is paid. Then the transport step: Shuwaikh unless asked otherwise, the
 * dates (null: left empty), where it leaves from (none: left empty) and the forwarder. It ends on the transport step.
 */
async function transport(p, place, { mode = /^Sea$/, post = "shuwaikh", etd = 3, eta = 20, term = /^FOB/, payment = /Pay later/, forwarder } = {}) {
  await p.getByRole("button", { name: mode }).click(); await p.waitForTimeout(200);
  if (term) await p.getByRole("button", { name: term }).first().click();
  if (payment) await p.getByRole("button", { name: payment }).click();
  await p.getByRole("button", { name: /^(Continue|متابعة)$/ }).click(); await p.waitForTimeout(300);
  if (await p.locator(`#post option[value=${post}]`).count()) await p.locator("#post").selectOption(post);
  const d = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  if (etd !== null) await p.fill("#etd", d(etd));
  if (eta !== null) await p.fill("#eta", d(eta));
  if (place) await pickPlace(p, place);
  if (forwarder) await p.locator("#forwarder").selectOption({ label: forwarder });
}
/** Desks: a line no authority releases, for a file whose goods don't matter to the test */
const DESKS = "940330100000";
module.exports = { pickGoods, pickPlace, transport, dotted, DESKS };
