// The steps the scenario's files share, each through the screens the party itself uses: opening a file, a party abroad
// finishing sign-up from its link, a document printed (docs.cjs) and sent from a link or from the file, the importer's
// release to the parties, the declaration from the clerk's preparation to the release.
const C = require("./cast.cjs");

function flows(k) {
  const { B, ok, PW, ctx, day, until, signHere, main, go, shot, seen, state, pickGoods, setDates } = k;
  const fileOf = (st, id) => st?.shipments?.find((x) => x.id === id);
  const item = (st, id, type) => fileOf(st, id)?.checklist.find((i) => i.type === type);

  /** the importer's colleague (or whoever) opens a file through the new-file steps; its id and the parties' links */
  async function openFile(p, f, opts) {
    // a broker opens it for a client who appointed it: the client first
    if (opts.forClient) { await go(p, `/broker/new/?client=${opts.forClient}`, 1500); await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400); }
    else await go(p, "/trade/new/", 1500);
    // a supplier already on Sila is chosen by name; anyone else is new, with a link
    if (opts.knownSupplier) await p.getByRole("button", { name: new RegExp(f.supplier.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).first().click();
    else {
      await p.getByRole("button", { name: /A new supplier/ }).click();
      await p.fill("#new-name", f.supplier.name); await p.fill("#new-email", f.supplier.email); await p.selectOption("#new-country", f.supplier.country);
    }
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    // the goods: their lines in Kuwait's tariff, as on the supplier's pro forma (or as the importer knows them)
    await pickGoods(p, opts.codes ?? f.lines.map((l) => l.hs));
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    // the deal, as on the pro forma: how the goods travel, the terms, how the supplier is paid (a bank works through the
    // link the importer sends it from the file)
    await p.getByRole("button", { name: opts.mode }).click();
    await p.getByRole("button", { name: new RegExp(`^${opts.incoterm}`) }).first().click();
    await p.getByRole("button", { name: opts.payment }).click();
    await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForTimeout(400);
    // the transport: where it arrives (by sea, one of two ports) and the forwarder; where it leaves and when come with
    // the booking, set on the file once it is open
    const post = opts.post ?? "shuwaikh";
    if (await p.locator(`#post option[value=${post}]`).count()) await p.selectOption("#post", post);
    if (f.forwarder && opts.knownForwarder) await p.selectOption("#forwarder", { label: f.forwarder.name });
    else if (f.forwarder) {
      await p.selectOption("#forwarder", "__new");
      await p.fill("#fwd-name", f.forwarder.name); await p.fill("#fwd-email", f.forwarder.email); await p.selectOption("#fwd-country", f.forwarder.country);
    }
    // an importer has one more step (its broker); a broker opening for its client opens the file from here
    const more = p.getByRole("button", { name: /^Continue/ });
    if (await more.count()) { await more.click(); await p.waitForTimeout(400); }
    await shot(p, `${opts.tag}-new-file-review`);
    await p.getByRole("button", { name: /^Open the file/ }).click(); await p.waitForURL(/(trade\/shipment|broker\/file)/, { timeout: 15000 }); await p.waitForTimeout(1500);
    const id = new URL(p.url()).searchParams.get("id");
    await setDates(p, opts.etd.slice(0, 10), opts.eta.slice(0, 10));
    const st = await until(p, (s) => s.shipments.some((x) => x.id === id) && s.requests.filter((r) => r.shipment === id).length >= (f.forwarder ? 2 : 1));
    const named = (n) => Object.values(st.orgs).find((o) => o.name.en === n);
    const tok = (org) => st.requests.find((r) => r.shipment === id && r.to === org?.id)?.token;
    const sup = named(f.supplier.name), fwd = f.forwarder ? named(f.forwarder.name) : undefined;
    return { id, st, s: fileOf(st, id), sup, fwd, supTok: tok(sup), fwdTok: tok(fwd), tok };
  }

  /** a party abroad finishes sign-up from its request link, signs in, and uploads its registry extract */
  async function claim(token, who, extract) {
    const p = await k.page(who.email); p.link = token;
    await go(p, `/request/?t=${token}`);
    await p.getByLabel("Your name").fill(who.contact); await p.fill("#claim-pw", PW);
    await shot(p, `claim-${who.name.split(" ")[0]}`);
    await p.getByRole("button", { name: "Create my account" }).click(); await p.waitForTimeout(2000);
    ok(/Your Sila account is set up/.test(await main(p)), `${who.name} finishes sign-up from its link`);
    await p.getByRole("link", { name: "Sign in to your workspace" }).click();
    await k.keycloak(p, null, PW); await p.waitForURL(/\/trade\//, { timeout: 20000 }); await p.waitForTimeout(800);
    await go(p, "/trade/papers/", 1500);
    await p.locator("main li").filter({ hasText: "Trade-registry extract" }).getByRole("button", { name: /^Add$/ }).click(); await p.waitForTimeout(400);
    const spec = C.certificate(null, { title: extract.title, number: extract.number, date: extract.date, issuer: extract.issuer, issuerColor: "#334155",
      lines: [extract.place], text: `${who.name}, ${who.addr.join(", ")}, is registered under number ${extract.number}${extract.activity ? `, for ${extract.activity}` : ""}. Directors: ${who.contact}.`,
      table: { cols: [["Registered name", "l"], ["Number", "l"], ["Status", "l"]], rows: [[who.name, extract.number, "Active"]] } });
    await p.locator("input[type=file]").first().setInputFiles(await k.pdf(`extract-${who.name.split(" ")[0]}.pdf`, spec)); await p.waitForTimeout(1500);
    await p.fill("#e-number", extract.number);
    if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", extract.issuer);
    if (await p.locator("#e-validUntil").count()) await p.fill("#e-validUntil", day(330));
    await p.getByRole("button", { name: /^Sign and add$/ }).click(); await p.waitForTimeout(400);
    await signHere(p, PW);
    const viaLink = p.link; p.link = undefined;
    const has = await until(p, (st) => st.papers.some((x) => x.type === "EXTRACT" && st.docs[x.doc]?.file));
    ok(has.papers.some((x) => x.type === "EXTRACT" && has.docs[x.doc]?.file), `${who.name} uploads its registry extract from its own workspace, signed`);
    p.link = viaLink;
    return p;
  }

  /** the signing step: a member signs in again at Keycloak; someone on a link types their name */
  async function sign(p, typed) {
    const sd = p.getByLabel("Review and sign");
    await sd.getByText(/^(Sign in again|Your full name)$/).first().waitFor({ timeout: 10000 });
    await signHere(p, (await sd.locator("#sign-name").count()) ? typed : PW);
  }

  /** once a document is in, the row that asked for it stops asking */
  async function gone(p, row, before, ms = 15000) {
    const end = Date.now() + ms;
    while (Date.now() < end) { if ((await row.count()) < before) return true; await p.waitForTimeout(500); }
    return false;
  }

  /** a document on a request link: choose it, attach the printed PDF, state what it says, sign and send */
  async function onLink(p, token, name, pdf, fill, signer) {
    await go(p, `/request/?t=${token}`);
    const row = p.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Upload|Send a correction|Fix)$/ });
    if (!(await row.count())) return ok(false, `the link has no ${name.toLowerCase()} to send: ${await seen(p)}`);
    await row.first().click(); await p.waitForTimeout(500);
    await p.locator("input[type=file]").first().setInputFiles(pdf); await p.waitForTimeout(1500);
    await fill(p);
    const b = p.getByRole("button", { name: /Sign and (send into the file|add)/ });
    if (await b.isDisabled()) return ok(false, `${name}: can't be signed: ${(await p.locator("[role=dialog]").innerText()).split("\n").slice(-5).join(" / ")}`);
    const before = await row.count();
    await b.click(); await p.waitForTimeout(400);
    await sign(p, signer);
    return ok(await gone(p, row, before), `${name} sent from the link, signed${(await row.count()) >= before ? `: the link still asks for it: ${await seen(p)}` : ""}`);
  }

  /** a document the party owes, from the file in its own workspace */
  async function onFile(p, base, id, name, pdf, fill, label) {
    await go(p, `${base}?id=${id}#documents`);
    const row = p.locator("li").filter({ hasText: name }).getByRole("button", { name: /^(Submit|Send a correction|Upload)$/ });
    if (!(await row.count())) return ok(false, `${name}: no way to submit it on ${id} (${base}): ${(await p.locator("main li").allInnerTexts()).map((x) => x.split("\n")[0]).slice(0, 30).join(" / ")}`);
    await row.first().click(); await p.waitForTimeout(500);
    await p.locator("input[type=file]").first().setInputFiles(pdf); await p.waitForTimeout(1500);
    await fill(p);
    const b = p.getByRole("button", { name: /Sign and (send into the file|add)/ });
    if (await b.isDisabled()) return ok(false, `${name}: can't be signed: ${(await p.locator("[role=dialog]").innerText()).split("\n").slice(-5).join(" / ")}`);
    const before = await row.count();
    await b.click(); await p.waitForTimeout(400);
    await signHere(p, PW);
    return ok(await gone(p, row, before), `${label ?? "it"} submits the ${name.toLowerCase()}, signed${(await row.count()) >= before ? `: the file still asks for it: ${await seen(p)}` : ""}`);
  }

  /** a certificate's fields: number, issuer, validity, date */
  const certFields = (number, issuer, valid, date) => async (p) => {
    await p.fill("#e-number", number);
    for (const [id, v] of [["#e-issuingBody", issuer], ["#e-validUntil", valid], ["#e-date", date]]) if (v && await p.locator(id).count()) await p.fill(id, v);
  };

  /** an invoice's fields, line by line */
  const invoiceFields = (f, number, date, currency) => async (p) => {
    await p.fill("#e-number", number); await p.fill("#e-date", date);
    if (currency && (await p.locator("#e-currency").count())) await p.locator("#e-currency").selectOption(currency);
    if (await p.locator("#e-incoterm").count()) { const [rule, ...at] = f.incoterm.split(" "); await p.selectOption("#e-incoterm-rule", rule); await p.fill("#e-incoterm", at.join(" ")); }
    for (let i = 0; i < f.lines.length; i++) {
      if (i > 0 && !(await p.locator(`#l${i}-desc`).count())) await p.getByRole("button", { name: /Add a line/ }).click();
      const l = f.lines[i];
      await p.fill(`#l${i}-desc`, l.desc); await p.fill(`#l${i}-hs`, l.hs); await p.fill(`#l${i}-qty`, String(l.qty)); await p.fill(`#l${i}-unitPrice`, String(l.price));
      if (l.unit && (await p.locator(`#l${i}-unit`).count())) await p.fill(`#l${i}-unit`, l.unit);
      if (l.model && (await p.locator(`#l${i}-model`).count())) await p.fill(`#l${i}-model`, l.model);
      if (await p.locator(`#l${i}-origin`).count()) await p.locator(`#l${i}-origin`).selectOption(l.origin).catch(() => {});
    }
  };
  const packingFields = (f, number, date) => async (p) => {
    await p.fill("#e-number", number); await p.fill("#e-date", date);
    for (let i = 0; i < f.lines.length; i++) {
      const l = f.lines[i];
      if (!(await p.locator(`#l${i}-packages`).count())) continue;
      await p.fill(`#l${i}-packages`, String(l.packages)); await p.fill(`#l${i}-netKg`, String(l.net)); await p.fill(`#l${i}-grossKg`, String(l.gross));
      for (const [id, v] of [[`#l${i}-batch`, l.batch], [`#l${i}-produced`, l.produced], [`#l${i}-expires`, l.expires]]) if (v && await p.locator(id).count()) await p.fill(id, v);
    }
  };

  /** the importer's side releases every document it has to its broker and the parties named, signed (ADR 0014) */
  async function release(p, id, parties = []) {
    await go(p, `/trade/shipment/?id=${id}#documents`);
    const open = p.getByRole("button", { name: /^Update parties$/ }).first();
    if (!(await open.count())) return ok(false, `release on ${id}: no way to update the parties`);
    await open.click(); await p.waitForTimeout(500);
    const dlg = p.getByRole("dialog");
    for (const box of await dlg.locator("section").first().locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check();
    const to = dlg.locator("section").nth(1);
    for (const name of parties) {
      const box = to.getByRole("checkbox", { name });
      if (!(await box.count())) { ok(false, `release on ${id}: ${name} isn't a party to tag (${(await to.innerText()).split("\n").join(" / ")})`); continue; }
      if (!(await box.first().isChecked())) await box.first().check();
    }
    const next = dlg.getByRole("button", { name: /^Review and sign$/ });
    if (await next.isDisabled()) { await dlg.getByRole("button", { name: /^Cancel$/ }).click(); return true; }
    await next.click(); await p.waitForTimeout(400);
    await signHere(p, PW, /Sign and release/);
    return true;
  }

  /** the clerk prepares the declaration, the licensed broker approves it (signed), files it, records the result */
  async function declare(clerk, brk, id, { temp, duty, final }) {
    await go(clerk, `/broker/declaration/?id=${id}`);
    const prep = clerk.getByRole("button", { name: /Prepare the declaration/ });
    if (await prep.count()) { await prep.click(); await clerk.waitForTimeout(1500); }
    await go(clerk, `/broker/declaration/?id=${id}`, 1500);
    ok(/Only a licensed broker can approve it/.test(await main(clerk)), `${id}: the clerk prepares the declaration; only a licensed broker can approve it`);
    await shot(clerk, `${id}-declaration-prepared`);
    await go(brk, `/broker/declaration/?id=${id}`);
    await brk.getByRole("button", { name: /Approve and sign/ }).click();
    await signHere(brk, PW, /Approve declaration/);
    await until(brk, (st) => fileOf(st, id)?.declaration.state === "approved");
    // the filing package to attach in MicroClear: Sila's own PDF of the file, kept for its check report, verifiable
    await go(brk, `/broker/package/?id=${id}`, 1500);
    const [dl] = await Promise.all([brk.waitForEvent("download", { timeout: 60000 }).catch(() => null), brk.getByRole("button", { name: /Save as PDF/ }).click()]);
    const pkg = dl ? require("fs").readFileSync(await dl.path()) : Buffer.alloc(0);
    const seenPkg = await (await brk.request.get(`${B}/api/verify?q=${require("crypto").createHash("sha256").update(pkg).digest("hex")}`)).json().catch(() => ({}));
    ok(pkg.subarray(0, 5).toString() === "%PDF-" && seenPkg.by === "package", `${id}: the broker saves the filing package, Sila's PDF of the file, verifiable by its fingerprint (${seenPkg.package?.report}, ${seenPkg.package?.pages} pages)`);
    await go(brk, `/broker/declaration/?id=${id}`, 1500);
    const est = (await main(brk)).match(/Sila's estimate: (KWD.[\d,]+\.\d{3})/)?.[1];
    await brk.fill("#d-temp", temp); await brk.fill("#d-duty", String(duty));
    await brk.getByRole("button", { name: "Record the declaration" }).click(); await brk.waitForTimeout(1500);
    const filed = await until(brk, (st) => fileOf(st, id)?.declaration.state === "filed");
    ok(fileOf(filed, id)?.declaration.tempNo === temp, `${id}: approved, signed, and filed in MicroClear (${temp}; Sila's estimate ${est}, MicroClear's duty KWD ${duty})`);
    await shot(brk, `${id}-declaration-filed`);
    return { est, final };
  }
  async function result(brk, id, final) {
    await go(brk, `/broker/declaration/?id=${id}`, 1500);
    await brk.fill("#d-final", final);
    await brk.getByRole("button", { name: "Record the result" }).click(); await brk.waitForTimeout(1500);
    const st = await until(brk, (s) => fileOf(s, id)?.declaration.state === "audited");
    return ok(fileOf(st, id)?.declaration.state === "audited", `${id}: MicroClear's result recorded (${final})`);
  }
  async function releaseGoods(brk, id) {
    let btn;
    for (let i = 0; i < 3; i++) {
      await go(brk, `/broker/declaration/?id=${id}`, 800);
      btn = brk.getByRole("button", { name: "Record the release" });
      if (await btn.waitFor({ timeout: 10000 }).then(() => btn.isEnabled(), () => false)) break;
      await brk.waitForTimeout(2000);
    }
    if (!(await btn.isEnabled())) return ok(false, `${id}: the broker can't record the release: ${(await main(brk)).split("\n").slice(-14).join(" / ")}`);
    await btn.click(); await brk.waitForTimeout(1500);
    const st = await until(brk, (s) => fileOf(s, id)?.declaration.state === "released");
    return ok(fileOf(st, id)?.declaration.state === "released", `${id}: customs releases the goods (recorded from MicroClear)`);
  }
  /** a step on the file page by its button, clicked once it shows (the page fills in a moment after it loads) */
  async function press(p, url, name, wait = 10000) {
    await go(p, url);
    const b = p.getByRole("button", { name });
    await b.first().waitFor({ timeout: wait }).catch(() => {});
    if (!(await b.count())) return false;
    await b.first().click(); await p.waitForTimeout(1200);
    return true;
  }
  /** a message on the file, from its messages tab */
  async function message(p, url, text, to) {
    await go(p, url);
    // the conversation with that party, in the shipment's folder: each is private to the two sides
    if (to) { const who = p.locator("main [role=tab]").filter({ hasText: to }).first(); if (await who.count()) { await who.click(); await p.waitForTimeout(600); } else ok(false, `no conversation with ${to} at ${url}`); }
    const box = p.locator("main textarea").first();
    if (!(await box.count())) return ok(false, `no message box at ${url}: ${await seen(p)}`);
    await box.fill(text);
    await p.getByRole("button", { name: /^Send$/ }).first().click(); await p.waitForTimeout(1200);
    return true;
  }

  return { fileOf, item, openFile, claim, sign, onLink, onFile, certFields, invoiceFields, packingFields, release, declare, result, releaseGoods, press, message, state };
}

module.exports = { flows };
