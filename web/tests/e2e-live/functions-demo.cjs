// Functions no other suite does through the screens, on the demo data's files, each by the party it belongs to (audit
// FUN-016, functions.json): the forwarder adds its booking confirmation; the broker confirms a file's tariff codes, the importer sends a document on to another
// company on its file, the forwarder declines a booking and the agent a delivery order, each with its reason, and the
// seller makes the document set it presents to the bank under the credit; the seller and the bank write on the file;
// the importer records its bank's release of the goods;
// and, last, Sila's staff clear every file as a sandbox starts over.
// BASE=http://localhost:8080 node tests/e2e-live/functions-demo.cjs
const { start } = require("./lib.cjs");

const PW = "sila-dev-password-2026";
let t;
(async () => {
  t = await start();
  const { B, ok, until, page, signIn, main } = t;
  const reset = await fetch(`${B}/api/test/reset`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenario: "demo", password: PW }) });
  ok(reset.ok, "the server is back to the demo scenario");
  // ---- first, the forwarder adds a document of its own to a booking it holds (its booking confirmation), signed; kept,
  // and the demo started again (the same booking is the one it declines below: a forwarder that sent one can't)
  {
    const fw = await page("forwarder");
    await signIn(fw, "bader@alwafra.example.com", PW, /\/trade\//);
    await fw.goto(`${B}/trade/shipment/?id=SF-26-0409`); await fw.waitForTimeout(2000);
    await fw.getByRole("button", { name: "Add a document" }).first().click(); await fw.waitForTimeout(400);
    await fw.getByRole("dialog").getByRole("button", { name: /^Booking confirmation/ }).click(); await fw.waitForTimeout(400);
    await fw.locator("input[type=file]").first().setInputFiles(t.file("booking-confirmation.pdf")); await fw.waitForTimeout(1500);
    if (await fw.locator("#e-number").count()) await fw.fill("#e-number", "WAF-BC-26-0409");
    await fw.getByRole("button", { name: /Sign and add/ }).click(); await fw.waitForTimeout(400);
    await t.signHere(fw, PW, /Sign and add/);
    for (let i = 0; i < 30 && !((await (await fetch(`${B}/api/test/acts`)).json()) ?? []).some((x) => x.name === "addDocument" && x.party === "forwarder"); i++) await fw.waitForTimeout(400);
    ok(((await (await fetch(`${B}/api/test/acts`)).json()) ?? []).some((x) => x.name === "addDocument" && x.party === "forwarder"), "the forwarder adds its booking confirmation to the file, signed");
    await t.holdActs();
    ok((await fetch(`${B}/api/test/reset`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenario: "demo", password: PW }) })).ok, "the demo again, for the steps that follow");
  }
  const acted = async (name, party) => ((await (await fetch(`${B}/api/test/acts`)).json()) ?? []).some((x) => x.name === name && x.party === party);
  const wait = async (name, party) => { for (let i = 0; i < 30 && !(await acted(name, party)); i++) await new Promise((r) => setTimeout(r, 400)); return acted(name, party); };

  // ---- the month just ended: Sila makes each post's integrity brief, as its daily round does on the first, and the head
  // of the post opens it
  { const made = await (await fetch(`${B}/api/test/briefs`, { method: "POST" })).json();
    ok((made.made ?? []).some((x) => /^BRF-SHUWAIKH-/.test(x)) && await wait("recordBrief", "sila"), `Sila makes the post's integrity brief for the month just ended (${(made.made ?? []).join(", ")})`);
    const head = await page("head of the post");
    await signIn(head, "f.alrashidi@customs.example.com", PW, /\/customs\//);
    await head.goto(`${B}/customs/brief/`); await head.waitForTimeout(2000);
    await head.getByRole("tab", { name: /^Monthly briefs/ }).or(head.getByRole("button", { name: /^Monthly briefs/ })).first().click(); await head.waitForTimeout(800);
    const id = (made.made ?? []).find((x) => /^BRF-SHUWAIKH-/.test(x)) ?? "";
    const text = await main(head);
    ok(text.includes(id) || /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}\b/.test(text), `the head of Shuwaikh Port's post opens its brief (${text.split("\n").slice(0, 12).join(" / ")})`); }

  // ---- the broker confirms the codes of a file it clears, against the tariff
  const brk = await page("broker");
  await signIn(brk, "ali@albaharclearing.example.com", PW, /\/broker\//);
  await brk.goto(`${B}/broker/file/?id=SF-26-0416`); await brk.waitForTimeout(2000);
  await brk.getByRole("tab", { name: /^Customs/ }).click(); await brk.waitForTimeout(600);
  await brk.getByRole("button", { name: "Confirm the codes" }).click();
  ok(await wait("confirmCodes", "broker"), "the broker confirms the file's tariff codes");

  // ---- the importer sends a document on to another company on the file
  const imp = await page("importer");
  await signIn(imp, "fatima@gulfhorizon.example.com", PW, /\/trade\//);
  await imp.goto(`${B}/trade/shipment/?id=SF-26-0377`); await imp.waitForTimeout(2000);
  await imp.getByRole("tab", { name: /^Documents/ }).click(); await imp.waitForTimeout(600);
  let sent = false;
  for (let i = 0; i < 5 && !sent; i++) {
    const view = imp.locator("main").getByRole("button", { name: "View" }).nth(i);
    if (!(await view.count())) break;
    await view.click(); await imp.waitForTimeout(800);
    const send = imp.getByRole("button", { name: "Send to…" });
    if (await send.count()) {
      await send.click(); await imp.waitForTimeout(300);
      await imp.locator("fieldset input[type=checkbox]").first().check();
      await imp.locator("fieldset").getByRole("button", { name: "Send", exact: true }).click();
      sent = await wait("sendDoc", "importer");
    }
    await imp.keyboard.press("Escape"); await imp.waitForTimeout(300);
  }
  ok(sent, "the importer sends a document on to another company on its file");
  // and asks a company on one of its files still collecting documents for one the file doesn't list yet
  let asking = false;
  for (const f of (await t.state(imp)).shipments.filter((x) => !x.cancelled).slice(0, 12)) {
    await imp.goto("about:blank"); await imp.goto(`${B}/trade/shipment/?id=${f.id}`); await imp.waitForTimeout(1500);
    if (!(await imp.getByRole("button", { name: "Request a document" }).count())) continue;
    await imp.getByRole("button", { name: "Request a document" }).click(); await imp.waitForTimeout(300);
    await imp.fill("#ask-title", "Fumigation certificate");
    const from = await imp.locator("#ask-from option").evaluateAll((xs) => xs.map((x) => x.value).filter((v) => v && v !== "__new"));
    if (from.length) await imp.selectOption("#ask-from", from[0]);
    const reqIt = imp.getByRole("button", { name: "Request it" });
    if (!(await reqIt.isEnabled())) { await imp.keyboard.press("Escape"); continue; }
    await reqIt.click(); await imp.waitForTimeout(800); asking = true; break;
  }
  ok(asking, "the importer finds a file of its own to ask a document on");
  ok(await wait("askDocument", "importer"), "the importer asks a company on its file for a document");

  // ---- the forwarder declines a booking it can't take, with its reason
  const fwd = await page("forwarder");
  await signIn(fwd, "bader@alwafra.example.com", PW, /\/trade\//);
  await fwd.goto(`${B}/trade/shipment/?id=SF-26-0409`); await fwd.waitForTimeout(2000);
  await fwd.getByRole("button", { name: "Decline the booking" }).click(); await fwd.waitForTimeout(300);
  await fwd.fill("#asked-why", "No air capacity from Frankfurt before the 20th");
  await fwd.getByRole("button", { name: "Decline the booking" }).click();
  ok(await wait("declineRequest", "forwarder"), "the forwarder declines a booking, with its reason");

  // ---- the shipping agent declines a delivery order, with its reason
  const agent = await page("agent");
  await signIn(agent, "do@gulfmaritime.example.com", PW, /\/trade\//);
  await agent.goto(`${B}/trade/shipment/?id=SF-26-0412`); await agent.waitForTimeout(2000);
  await agent.getByRole("button", { name: "Decline the delivery order" }).click(); await agent.waitForTimeout(300);
  await agent.fill("#asked-why", "The vessel calls at Shuaiba, not Shuwaikh: our Shuaiba office issues it");
  await agent.getByRole("button", { name: "Decline the delivery order" }).click();
  ok(await wait("declineRequest", "agent"), "the shipping agent declines a delivery order, with its reason");

  // ---- the seller makes the document set it presents to the issuing bank under the credit (UCP 600)
  const sup = await page("supplier");
  await signIn(sup, "somchai@siamtyre.example.com", PW, /\/trade\//);
  await sup.goto(`${B}/trade/bank-set/?id=SF-26-0415`); await sup.waitForTimeout(2000);
  await sup.getByRole("button", { name: "Make the set" }).click();
  const made = await until(sup, (st) => (st.bankSets ?? []).some((x) => x.shipment === "SF-26-0415"));
  ok((made.bankSets ?? []).some((x) => x.shipment === "SF-26-0415"), "the seller makes the document set it presents to the bank");

  // ---- the seller writes to its buyer about the file, and the issuing bank writes on the file through its seat
  const message = async (p, text) => {
    await p.locator("main textarea").first().fill(text);
    await p.getByRole("button", { name: "Send", exact: true }).first().click(); await p.waitForTimeout(1200);
  };
  await sup.goto(`${B}/trade/messages/?file=SF-26-0415&with=kap`); await sup.waitForTimeout(2000);
  await message(sup, "The vessel sails on the 12th; the bill of lading follows the same day.");
  ok(await wait("sendMessage", "supplier"), "the seller writes to its buyer about the file");
  const bank = await page("bank");
  await signIn(bank, "d.alajmi@qiblabank.example.com", PW, /\/trade\//);
  await bank.goto(`${B}/trade/shipment/?id=SF-26-0415`); await bank.waitForTimeout(2000);
  await bank.getByRole("button", { name: /^Message / }).first().click(); await bank.waitForTimeout(1500);
  await message(bank, "Please confirm the latest shipment date under the credit before you ship.");
  ok(await wait("sendMessage", "bank"), "the bank writes on the file");

  // ---- the bank asks the seller for a document; the seller sends it from its account; the bank opens what came in
  await bank.goto(`${B}/trade/shipment/?id=SF-26-0415`); await bank.waitForTimeout(2000);
  await bank.getByRole("button", { name: "Request a document" }).first().click(); await bank.waitForTimeout(400);
  await bank.fill("#ask-title", "Insurance certificate");
  { const opt = (await bank.locator("#ask-from option").evaluateAll((os) => os.map((o) => ({ v: o.value, t: o.textContent })))).find((o) => /Siam/.test(o.t));
    if (opt) await bank.selectOption("#ask-from", opt.v); }
  await bank.getByRole("button", { name: "Request it" }).click(); await bank.waitForTimeout(1000);
  ok(await wait("askDocument", "bank"), "the bank asks the seller for its insurance certificate");
  await sup.goto("about:blank"); await sup.goto(`${B}/trade/shipment/?id=SF-26-0415`); await sup.waitForTimeout(2000);
  const upIns = sup.locator("li").filter({ hasText: "Insurance certificate" }).getByRole("button", { name: /^(Upload|Send)$/ });
  if (await upIns.count()) {
    await upIns.first().click(); await sup.waitForTimeout(500);
    await sup.locator("input[type=file]").first().setInputFiles(t.file("Insurance-certificate.pdf")); await sup.waitForTimeout(1500);
    if (await sup.locator("#e-number").count()) await sup.fill("#e-number", "TIP-MC-26-40871");
    ok(await t.send(sup, PW, "the insurance certificate"), "the seller sends the insurance certificate the bank asked for");
  } else ok(false, `the seller has no insurance certificate to send: ${(await main(sup)).split("\n").slice(0, 25).join(" / ")}`);
  await bank.goto("about:blank"); await bank.goto(`${B}/trade/shipment/?id=SF-26-0415`); await bank.waitForTimeout(2000);
  const openIt = bank.getByRole("button", { name: "Open it" });
  if (await openIt.count()) await openIt.first().click();
  else ok(false, `the bank isn't shown what came in: ${(await main(bank)).split("\n").slice(0, 20).join(" / ")}`);
  ok(await wait("openAsked", "bank"), "the bank opens what came in for its ask, and its step moves on");

  // ---- last, a sandbox starts over: Sila's staff delete every shipment file, with the reason (the companies stay)
  const sandbox = (on) => fetch(`${B}/api/test/sandbox`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ on }) });
  // ---- the importer records the release its bank gave for the goods consigned to it, with the bank's reference
  const kap = await page("importer");
  await signIn(kap, "talal@kap.example.com", PW, /\/trade\//);
  await kap.goto(`${B}/trade/shipment/?id=SF-26-0415`); await kap.waitForTimeout(2000);
  await kap.getByRole("button", { name: "Record the release" }).first().click(); await kap.waitForTimeout(400);
  await kap.fill("#br-ref", "QB-REL-26-0418");
  if (!(await kap.locator("#br-on").inputValue())) await kap.fill("#br-on", t.day(0));
  await kap.getByRole("dialog").getByRole("button", { name: "Review and sign" }).click(); await kap.waitForTimeout(400);
  await t.signHere(kap, PW, /^Sign and record$/);
  ok(await wait("recordBankRelease", "importer"), "the importer records its bank's release of the goods, with the bank's reference");

  await t.holdActs();
  ok((await sandbox(true)).ok, "a sandbox, for this step");
  const adm = await page("Sila");
  await signIn(adm, "mariam@sila.example.com", PW, /\/admin\//);
  await adm.goto(`${B}/admin/reset/`); await adm.waitForTimeout(1500);
  await adm.getByLabel("Reason").fill("The training sandbox starts a new course");
  await adm.locator("main").getByRole("button", { name: "Delete every file" }).click(); await adm.waitForTimeout(300);
  await adm.getByRole("dialog").getByRole("button", { name: "Delete every file" }).click();
  const cleared = await until(adm, (st) => st.shipments.length === 0);
  ok(cleared.shipments.length === 0 && Object.keys(cleared.orgs).length > 0, "Sila's staff clear every file in a sandbox, the companies staying");
  ok((await sandbox(null)).ok, "and back as the server started");

  await t.finish();
})().catch(async (e) => { if (t) { console.log(t.out.join("\n")); } console.log("ERROR " + e.message); process.exit(1); });
