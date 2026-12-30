// The turns a file takes on the demo data, each party on its own screens (ROLLOUT-PLAN Phase 4, turns): the importer
// cancels a file whose goods arrived before its declaration (the owner, 9 December), and everyone on it reads who
// cancelled it and why; customs suspends imports of goods at sea, from its circular, which Sila's staff record, and the
// importer and its broker read it on the file, until the circular lifting it; and a file filed in the customs system
// takes no more changes (the owner, 6 December, DOC-001). BASE=http://localhost:8080 node tests/e2e-live/turns.cjs
const { start } = require("./lib.cjs");

const PW = "sila-dev-password-2026";
let t;
(async () => {
  t = await start();
  const { B, ok, page, signIn } = t;
  const post = (u, b) => fetch(`${B}${u}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
  ok((await post("/api/test/reset", { scenario: "demo", password: PW })).ok, "the server is back to the demo scenario");
  const at = (p) => p.locator("main");
  const text = async (p) => (await at(p).innerText()).replace(/\s+/g, " ");
  // (a ban, its lift and the like reach a file as a page of background work does, seconds after the act: ops/pages.ts)
  const reads = async (p, re) => { for (let i = 0; i < 50 && !re.test(await text(p)); i++) await p.waitForTimeout(400); return re.test(await text(p)); };
  const readsNo = async (p, re) => { for (let i = 0; i < 50 && re.test(await text(p)); i++) await p.waitForTimeout(400); return !re.test(await text(p)); };
  const open = async (p, url) => { await p.goto(`${B}${url}`); await p.waitForTimeout(2000); };

  // ---- the importer cancels a file whose goods arrived, before its declaration: SF-26-0398, by air
  const imp = await page("Al-Dhow");
  await signIn(imp, "saud@aldhow.example.com", PW, /\/trade\//);
  await open(imp, "/trade/shipment/?id=SF-26-0398");
  await at(imp).getByRole("button", { name: "Close this file" }).click(); await imp.waitForTimeout(500);
  const asked = (await imp.getByRole("dialog").innerText()).replace(/\s+/g, " ");
  ok(/stays in everyone's records as cancelled, with your reason/.test(asked), "closing a file others worked on says it stays in their records, cancelled with the reason");
  await imp.selectOption("#cx-reason", "other");
  await imp.fill("#cx-why", "The buyer in Kuwait cancelled its order");
  await imp.getByRole("dialog").getByRole("button", { name: "Close the file" }).click();
  ok(await reads(imp, /You cancelled it: The buyer in Kuwait cancelled its order\./), "the importer reads the file cancelled, by it, with its reason");
  const fwd = await page("Al-Wafra");
  await signIn(fwd, "bader@alwafra.example.com", PW, /\/trade\//);
  await open(fwd, "/trade/shipment/?id=SF-26-0398");
  ok(await reads(fwd, /Al-Dhow Foodstuff cancelled it: The buyer in Kuwait cancelled its order\./), "its forwarder reads who cancelled it and why");
  const brk = await page("Al-Mirqab");
  await signIn(brk, "khalid@almirqab.example.com", PW, /\/broker\//);
  await open(brk, "/broker/file/?id=SF-26-0398");
  ok(await reads(brk, /Al-Dhow Foodstuff cancelled it: The buyer in Kuwait cancelled its order\./), "and so does its broker");

  // ---- customs suspends imports of the goods while they are at sea: SF-26-0416, tiles from Spain
  const adm = await page("Sila");
  await signIn(adm, "mariam@sila.example.com", PW, /\/admin\//);
  await open(adm, "/admin/rules/");
  await adm.getByRole("tab", { name: /^Sources/ }).click(); await adm.waitForTimeout(500);
  await adm.getByRole("button", { name: "Check a circular" }).click(); await adm.waitForTimeout(300);
  await adm.fill("#circ-text", "Kuwait General Administration of Customs. Imports of ceramic tiles under 6907 from Spain are suspended pending a safety review.");
  await adm.getByRole("dialog").getByRole("button", { name: /^(Record a measure from it|Correct it)$/ }).click(); await adm.waitForTimeout(500);
  await adm.fill("#ban-ref", "Circular 88/2026");
  await adm.fill("#ban-product", "Ceramic tiles"); await adm.fill("#ban-hazard", "Pending a safety review"); await adm.fill("#ban-hs", "6907");
  await adm.getByRole("dialog").getByRole("button", { name: "Record it" }).click(); await adm.waitForTimeout(1200);
  const sah = await page("Sahara");
  await signIn(sah, "hamad@saharabm.example.com", PW, /\/trade\//);
  await open(sah, "/trade/shipment/?id=SF-26-0416");
  ok(await reads(sah, /suspended/i) && await reads(sah, /Circular 88\/2026/), "the importer reads the goods at sea suspended, by customs' circular and its number");
  const bah = await page("Al-Bahar");
  await signIn(bah, "ali@albaharclearing.example.com", PW, /\/broker\//);
  await open(bah, "/broker/file/?id=SF-26-0416");
  ok(await reads(bah, /suspended/i), "its broker reads it too");
  // the circular lifting it
  await open(adm, "/admin/rules/");
  await adm.getByRole("tab", { name: /^Sources/ }).click(); await adm.waitForTimeout(500);
  await adm.locator("li").filter({ hasText: "Circular 88/2026" }).getByRole("button", { name: "The body lifted it" }).first().click(); await adm.waitForTimeout(300);
  await adm.fill("#lift-ref", "Circular 95/2026");
  await adm.getByRole("dialog").getByRole("button", { name: "Record the lift" }).click(); await adm.waitForTimeout(1200);
  await open(sah, "/trade/shipment/?id=SF-26-0416");
  ok(await readsNo(sah, /Imports of these goods are suspended/), "lifted, the importer's file goes on as before");

  // ---- the broker declines a file its client gives it: Al-Dhow opens one, Al-Mirqab declines it with its reason
  await open(imp, "/trade/new/");
  await imp.getByRole("button", { name: /A new supplier/ }).click();
  await imp.fill("#new-name", "Izmir Steel Furniture A.S."); await imp.fill("#new-email", "export@izmirsteel-new.example"); await imp.selectOption("#new-country", "TR");
  await imp.getByRole("button", { name: /^Continue/ }).click(); await imp.waitForTimeout(400);
  await t.pickGoods(imp, ["940310100000"]);
  await imp.getByRole("button", { name: /^Continue/ }).click(); await imp.waitForTimeout(400);
  await imp.getByRole("button", { name: /^Sea$/ }).click();
  await imp.getByRole("button", { name: /^CIF/ }).click();
  await imp.getByRole("button", { name: /^Open account/ }).click();
  await imp.getByRole("button", { name: /^Paper bill of lading/ }).click();
  await imp.getByRole("button", { name: /^Continue/ }).click(); await imp.waitForTimeout(400);
  await imp.selectOption("#post", "shuwaikh").catch(() => {});
  await imp.getByRole("button", { name: /^Continue/ }).click(); await imp.waitForTimeout(400);
  await imp.getByRole("button", { name: /^Open the file/ }).click();
  if (await imp.getByLabel("Review and sign").waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await t.signHere(imp, PW, /^Sign appointment/);
  await imp.waitForURL(/trade\/shipment/, { timeout: 15000 }); await imp.waitForTimeout(1500);
  const fresh = new URL(imp.url()).searchParams.get("id");
  await open(brk, "/broker/requests/");
  await brk.locator("li").filter({ hasText: fresh }).getByRole("button", { name: /^Decline$/ }).first().click(); await brk.waitForTimeout(400);
  await brk.fill("#decline-why", "No capacity at Shuwaikh this month");
  await brk.getByRole("dialog").getByRole("button", { name: /^Decline$/ }).click(); await brk.waitForTimeout(1200);
  await open(imp, `/trade/shipment/?id=${fresh}`);
  const declined = await text(imp);
  ok(/Al-Mirqab Brokerage declined/.test(declined) && /No capacity at Shuwaikh this month/.test(declined), `the importer reads its broker declined the file, with its reason (${declined.slice(0, 300)})`);
  ok(/(Name|Appoint|Choose) (a|another|your) (customs )?broker/i.test(declined), "and its file leads with naming another broker");

  // ---- filed in the customs system, nothing on the file changes: SF-26-0377
  const gul = await page("Gulf Horizon");
  await signIn(gul, "fatima@gulfhorizon.example.com", PW, /\/trade\//);
  await open(gul, "/trade/shipment/?id=SF-26-0377");
  ok(!(await at(gul).getByRole("button", { name: "Correct the details" }).count()), "a filed file offers no correction");
  await at(gul).getByRole("tab", { name: /^Documents/ }).first().click(); await gul.waitForTimeout(1000);
  ok(!(await at(gul).getByRole("button", { name: "Add it to the list" }).count()), "nor a document to add to its list");

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
