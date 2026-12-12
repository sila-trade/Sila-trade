// FD audit 4: the opening's carriage choices added since the third audit (OO-08, OO-09): one multimodal bill into the
// airport, bulk on a sea waybill, the multimodal bill into the port on a paper bill only. English and Arabic, laptop and
// phone. Nothing is opened (not part of any suite).
const path = require("path");
const lib = require("/home/user/audit4/web/tests/e2e-live/lib.cjs");
const SHOTS = "/home/user/audit4/docs/audit/4/shots/FD", PW = "sila-dev-password-2026";
(async () => {
  const t = await lib.start(); const { B, ok } = t;
  const lang = (p, l) => p.evaluate((l) => { localStorage.setItem("lang", l); window.dispatchEvent(new Event("sanad-lang")); }, l).then(() => p.waitForTimeout(500));
  const look = async (p, name) => {
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const probs = await lib.layoutProblems(p);
    ok(over <= 1 && probs.length === 0, `${name}: sideways ${over}px; layout ${probs.slice(0, 3).join(" / ") || "none"}`);
    await p.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
  };
  for (const phone of [false, true]) {
    const w = phone ? "-phone" : "";
    const p = await t.page(`fatima${w}`, phone ? { viewport: { width: 390, height: 844 } } : {});
    await t.signIn(p, "fatima@gulfhorizon.example.com", PW, /\/trade\//);
    await p.goto(`${B}/trade/new/`); await p.waitForTimeout(1500);
    if (!(await p.getByRole("button", { name: /A new supplier/ }).count())) { console.log("WIZARD AT START:", (await p.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 300)); continue; }
    await p.getByRole("button", { name: /A new supplier/ }).click();
    await p.fill("#new-name", "Audit Carriage Supplier Co."); await p.fill("#new-email", "carriage@fdaudit.example.com"); await p.selectOption("#new-country", "CN");
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    await t.pickGoods(p, ["940542000000"]);
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    // by air: the airline's air waybill or one multimodal bill to the airport
    await p.getByRole("button", { name: /^Air$/ }).click(); await p.getByRole("button", { name: /^CPT/ }).click();
    await p.getByRole("button", { name: /^Documentary collection/ }).first().click().catch(async () => { await p.getByRole("button", { name: /^Open account/ }).click(); });
    await p.waitForTimeout(300);
    const fbl = p.getByRole("button", { name: /^Multimodal bill of lading/ });
    ok(await fbl.count() > 0 && /the last by air/.test(await fbl.first().innerText()), `air${w}: one multimodal bill to the airport offered`);
    await fbl.first().click(); await p.waitForTimeout(300);
    console.log(`air${w} means:`, (await p.locator("main").innerText()).split("\n").filter((l) => /multimodal|delivery order|bank/i.test(l)).slice(0, 6).join(" | "));
    await look(p, `carriage-1-air-multimodal-en${w}`); await lang(p, "ar"); await look(p, `carriage-1-air-multimodal-ar${w}`); await lang(p, "en");
    // by sea, on a sea waybill: bulk offered, the multimodal bill not
    await p.getByRole("button", { name: /^Sea$/ }).click(); await p.getByRole("button", { name: /^CFR/ }).click().catch(() => {});
    await p.waitForTimeout(300);
    await p.getByRole("button", { name: /^Sea waybill/ }).click(); await p.waitForTimeout(300);
    const bulk = p.getByRole("button", { name: /^On a chartered vessel/ }), mm = p.getByRole("button", { name: /^Multimodal bill of lading/ });
    ok(await bulk.count() > 0 && await mm.count() === 0, `sea waybill${w}: bulk offered (${await bulk.count()}), no multimodal bill (${await mm.count()})`);
    await bulk.click(); await p.waitForTimeout(300);
    await look(p, `carriage-2-swb-bulk-en${w}`); await lang(p, "ar"); await look(p, `carriage-2-swb-bulk-ar${w}`); await lang(p, "en");
    // on a paper bill: the multimodal bill into the port offered
    await p.getByRole("button", { name: /^Paper bill of lading/ }).click(); await p.waitForTimeout(300);
    ok(await mm.count() > 0 && /the last by sea/.test(await mm.first().innerText()), `paper bill${w}: one multimodal bill into the port offered`);
  }
  console.log(t.out.join("\n")); console.log("page errors:", t.errs.join(" | ") || "none");
  await t.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
