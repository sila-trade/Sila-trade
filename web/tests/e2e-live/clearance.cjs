// Who arranges the customs clearance (docs/build/WORKFLOW-GAPS.md §1), from an empty database: the importer opens a
// shipment by sea under CFR and leaves the clearance to its forwarder in Kuwait, new to Sila; the forwarder names the
// brokerage from its link, the importer's broker already; the importer signs its authorization for this shipment (a broker
// is appointed per shipment: the owner, 1 January, audit run 2 t2-06), and the shipment is then asked
// of it at once with nothing for the importer to sign (the owner, 7 November); the broker takes the shipment. BASE=http://localhost:8080 node tests/e2e-live/clearance.cjs
const { start } = require("./lib.cjs");
const { parties, PW } = require("./parties.cjs");

let t;
(async () => {
  t = await start();
  const { B, ok, page, main, until } = t;
  const { brk, col, brokerOrg } = await parties(t);

  // ---- the importer opens the shipment and leaves the clearance to its forwarder
  await col.goto(`${B}/trade/new/`); await col.waitForTimeout(1500);
  await col.getByRole("button", { name: /A new supplier/ }).click();
  await col.fill("#new-name", "Shenzhen Brightline Electronics"); await col.fill("#new-email", "export@brightline.example"); await col.selectOption("#new-country", "CN");
  // (an e-mail box: a phone shows the keyboard with @)
  ok(await col.getAttribute("#new-email", "type") === "email", "the new supplier's e-mail box is an e-mail box");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await t.pickGoods(col, ["940542000000"]);
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.getByRole("button", { name: /^Sea$/ }).click();
  await col.getByRole("button", { name: /^CFR/ }).click();
  await col.getByRole("button", { name: /^Open account/ }).click();
  await col.getByRole("button", { name: /^Paper bill of lading/ }).click();
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  await col.selectOption("#post", "shuwaikh");
  await col.getByRole("button", { name: /^Continue/ }).click(); await col.waitForTimeout(400);
  ok(/Who arranges the customs clearance\?/.test(await main(col)), "the broker step asks who arranges the customs clearance");
  await col.getByRole("button", { name: /^Your forwarder/ }).click();
  await col.selectOption("#clr-org", "__new");
  await col.fill("#clr-name", "Shuwaikh Clearing & Delivery"); await col.fill("#clr-email", "ops@shuwaikh-cd.example"); await col.selectOption("#clr-country", "KW");
  ok(/Shuwaikh Clearing & Delivery is asked to name the customs broker/.test(await main(col)), "the summary says the forwarder names the broker");
  await col.getByRole("button", { name: /^Open the file/ }).click();
  await col.waitForURL(/trade\/shipment/, { timeout: 15000 }); await col.waitForTimeout(1500);
  const fileId = new URL(col.url()).searchParams.get("id");
  const opened = await until(col, (st) => st.shipments.some((x) => x.id === fileId && x.clearance));
  const s0 = opened.shipments.find((x) => x.id === fileId);
  const fwd = Object.values(opened.orgs).find((o) => o.name.en === "Shuwaikh Clearing & Delivery");
  ok(s0?.clearance?.by === fwd?.id && s0.clearance.as === "forwarder" && !s0.broker && !s0.awaitingBroker, `the file is opened with the clearance left to the forwarder (${JSON.stringify(s0?.clearance ?? null)})`);

  // ---- the forwarder names the brokerage from its link
  const tok = (await until(col, (st) => st.requests.some((r) => r.shipment === fileId && r.to === fwd?.id))).requests.find((r) => r.shipment === fileId && r.to === fwd?.id)?.token;
  const fp = await page("forwarder"); fp.link = tok;
  await fp.goto(`${B}/request/?t=${tok}`); await fp.waitForTimeout(1800);
  ok(/Name the customs broker for shipment/.test(await main(fp)), "the forwarder's link asks it to name the customs broker");
  await fp.getByRole("button", { name: /^Name the broker$/ }).click(); await fp.waitForTimeout(400);
  await fp.selectOption("#nb-broker", brokerOrg.id);
  await fp.getByRole("dialog").getByRole("button", { name: /^Name the broker$/ }).click(); await fp.waitForTimeout(1200);
  const named = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.clearance?.named);
  const asked = named.shipments.find((x) => x.id === fileId);
  ok(asked?.awaitingBroker === brokerOrg.id && !asked?.brokerAskedAt, "the forwarder names the brokerage, the importer's broker already: the shipment waits for the importer's authorization for it");

  // ---- the importer signs the brokerage's authorization for this shipment, the goods owner's (GCC Common Customs Law
  // Arts. 110-111): its appointment for other shipments doesn't cover this one
  await col.goto("about:blank"); await col.goto(`${B}/trade/shipment/?id=${fileId}#broker`); await col.waitForTimeout(1800);
  const bw = col.getByRole("dialog");
  ok(/Named by Shuwaikh Clearing & Delivery, and your broker already: sign its authorization for this shipment/.test(await bw.innerText()), "the importer's broker choice names the brokerage the forwarder named, to sign for this shipment");
  await bw.getByRole("button", { name: new RegExp(brokerOrg.short?.en ?? brokerOrg.name.en) }).first().click(); await col.waitForTimeout(300);
  await bw.getByRole("button", { name: /^Sign the appointment$/ }).click();
  await t.signHere(col, PW.colleague);
  const signed = await until(col, (st) => !!st.shipments.find((x) => x.id === fileId)?.brokerAskedAt);
  ok(signed.shipments.find((x) => x.id === fileId)?.awaitingBroker === brokerOrg.id, "signed for this shipment, it is asked of the brokerage");
  await t.takeShipment(brk, fileId);
  const done = await until(col, (st) => st.shipments.find((x) => x.id === fileId)?.broker === brokerOrg.id);
  ok(done.shipments.find((x) => x.id === fileId)?.broker === brokerOrg.id, "the broker takes the shipment: the file is its to declare");

  await t.finish();
})().catch(async (e) => { console.log("ERROR " + e.message); if (t) await t.finish().catch(() => {}); process.exit(1); });
