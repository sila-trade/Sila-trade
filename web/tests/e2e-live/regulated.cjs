// Goods each government body approves, from an empty database, each on a file opened through the screens: medicines
// (the Ministry of Health), caustic soda (the Environment Public Authority), live sheep (PAAF), fireworks (the Ministry of
// Interior), wireless modems (the Ministry of Information and CITRA), and oranges made in Egypt (Arab origin, duty
// free under the Arab free trade agreement on proof of origin). For each: the file asks for that body's documents by
// the names the library gives them, the importer reads each on its file, and the supplier reads what it owes on its link.
// BASE=http://localhost:8080 node tests/e2e-live/regulated.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

const CASES = [
  { body: "the Ministry of Health", goods: "medicines", hs: "300410000001", seller: "Hikma Export Pharma", country: "JO", types: ["RELREQ", "COA"] },
  { body: "the Environment Public Authority", goods: "caustic soda", hs: "281511000000", seller: "Qingdao Alkali Chemicals", country: "CN", types: ["CHEM", "SDS"] },
  { body: "PAAF", goods: "live sheep", hs: "010410900001", seller: "Black Sea Livestock", country: "RO", types: ["PAAF", "VET"] },
  { body: "the Ministry of Interior", goods: "fireworks", hs: "360410100000", seller: "Liuyang Fireworks Export", country: "CN", types: ["AGENCY"] },
  { body: "the Ministry of Information and CITRA", goods: "wireless modems", hs: "851762200003", seller: "Shenzhen Netlink Devices", country: "CN", types: ["AGENCY", "TYPE"] },
  { body: "Arab origin", goods: "oranges", hs: "200830200000", seller: "Nile Valley Citrus", country: "EG", types: ["COO"] },
];

let t, col;
(async () => {
  t = await start();
  const { B, ok, page, main, until } = t;
  const ps = await parties(t); const brk = ps.brk; col = ps.col;

  for (const [i, c] of CASES.entries()) {
    await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
    await col.getByRole("button", { name: /A new supplier/ }).click();
    await col.fill("#new-name", c.seller); await col.fill("#new-email", `export${i}@seller${i}.example`); await col.selectOption("#new-country", c.country);
    // (an Arab supplier's origin is a duty-free claim, stated by the importer: these goods are made in its country)
    if (["JO", "EG"].includes(c.country)) await col.selectOption("#origin", c.country);
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await t.pickGoods(col, [c.hs]);
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await col.getByRole("button", { name: /^Sea$/ }).click();
    await col.getByRole("button", { name: /^CIF/ }).click().catch(() => {});
    await col.getByRole("button", { name: /^Open account/ }).click();
    await col.getByRole("button", { name: /^Paper bill of lading/ }).click().catch(() => {});
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await col.selectOption("#post", "shuwaikh").catch(() => {});
    await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
    await col.getByRole("button", { name: /^Open the file/ }).click();
    if (await col.getByLabel("Review and sign").waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await t.signHere(col, PW.colleague, /^Sign appointment/);
    const opened = await col.waitForURL(/trade\/shipment/, { timeout: 15000 }).then(() => true).catch(() => false);
    if (!ok(opened, `the importer opens a file for ${c.goods} (${c.body})`)) { console.log((await main(col)).split("\n").slice(0, 30).join(" / ")); continue; }
    await col.waitForTimeout(1500);
    const fileId = new URL(col.url()).searchParams.get("id");
    if (i === 0) await t.takeShipment(brk, fileId);
    const st = await until(col, (x) => x.shipments.some((s) => s.id === fileId));
    const s = st.shipments.find((x) => x.id === fileId);
    const items = s.checklist.filter((x) => x.state !== "waived");
    ok(c.types.every((ty) => items.some((x) => x.type === ty)), `the file for ${c.goods} asks for ${c.body}'s documents (${c.types.join(", ")}; the file has ${[...new Set(items.map((x) => x.type))].join(", ")})`);

    // the importer reads every document by its name on the file's documents
    await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await col.waitForTimeout(1800);
    const text = await main(col);
    // (the broker's appointment is the file's broker step, not a document in its list)
    const unseen = items.filter((x) => x.type !== "MANDATE" && !text.toLowerCase().includes(x.label.en.toLowerCase()));
    ok(!unseen.length, `the importer reads each of the ${items.length} documents of the ${c.goods} file by its name${unseen.length ? ` (not shown: ${unseen.map((x) => x.label.en).join(", ")})` : ""}`);

    // the supplier reads on its link what it owes
    const tok = st.requests.find((r) => r.shipment === fileId && r.to === s.exporter)?.token;
    if (!ok(!!tok, `the ${c.goods} file sends the supplier a link`)) continue;
    const sp = await page(`supplier ${i}`); sp.link = tok;
    await sp.goto(`${B}/request/?t=${tok}`); await sp.waitForTimeout(1800);
    const owes = items.filter((x) => x.owner === s.exporter);
    const linkText = await main(sp);
    // (the order names them in a sentence: "Proforma invoice, commercial invoice, …")
    const missing = owes.filter((x) => !linkText.toLowerCase().includes(x.label.en.toLowerCase()));
    ok(!missing.length, `the ${c.goods} supplier reads on its link each of the ${owes.length} documents it owes${missing.length ? ` (not shown: ${missing.map((x) => x.label.en).join(", ")})` : ""}`);
    await sp.context().close();
  }

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } if (col) console.log("SCREEN " + (await col.locator("main").innerText().catch(() => "")).split("\n").slice(0, 40).join(" / ")); console.log("ERROR " + e.message); process.exit(1); });
