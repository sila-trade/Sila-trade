// The reader, live (research/21): a stand-in model answers like Anthropic's Messages API. A supplier states a packing
// list from its file; Sila reads the file in the background and measures the reading against what was signed; Sila's
// admin sees the type clear the bar and turns it onto forms; the next supplier presses Autofill, the form fills with
// the uncertain field marked, and the supplier confirms and signs. Needs the app server with READER_PROVIDER=claude,
// ANTHROPIC_BASE_URL=http://127.0.0.1:8098, READER_MIN=1 and READER_BAR=0.9.
// BASE=http://localhost:8080 node tests/e2e-live/reader.cjs
const fs = require("fs"); const path = require("path"); const http = require("http"); const { chromium } = require("playwright");
// signing in and signing are Keycloak's pages (docs/adr/0015)
const kc = require("./lib.cjs");
const B = process.env.BASE || "http://localhost:8080", PW = "sila-dev-password-2026", OUT = path.resolve(__dirname, "out");
const PORT = Number(process.env.MODEL_PORT || 8098);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const out = []; const ok = (c, m) => { out.push((c ? "PASS " : "FAIL ") + m); if (process.env.TRACE) console.error(out[out.length - 1]); }; const errs = [];
  const reset = await fetch(`${B}/api/test/reset`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenario: "demo", password: PW }) });
  ok(reset.ok, "the server is back to the demo scenario");

  // ---- the stand-in model: it answers with the reading the test set for the next file, as a filled record_fields tool
  let next = null; const asked = [];
  const model = http.createServer((req, res) => {
    let body = ""; req.on("data", (c) => (body += c)); req.on("end", () => {
      const b = JSON.parse(body); asked.push(b);
      const v = (value, confidence = 0.98) => ({ value, confidence, page: 1 });
      const r = next ?? {};
      const field = (x) => (Array.isArray(x) ? v(x[0], x[1]) : v(x));
      const input = { ...Object.fromEntries(Object.entries(r).filter(([k]) => k !== "lines").map(([k, x]) => [k, field(x)])), lines: (r.lines ?? []).map((l) => Object.fromEntries(Object.entries(l).map(([k, x]) => [k, field(x)]))) };
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ model: "claude-stand-in", content: [{ type: "tool_use", id: "t", name: b.tool_choice.name, input }], usage: { input_tokens: 1000, output_tokens: 200 } }));
    });
  });
  await new Promise((r) => model.listen(PORT, "127.0.0.1", r));

  const browser = await chromium.launch();
  const page = async () => { const c = await browser.newContext({ viewport: { width: 1360, height: 900 } }); const p = await c.newPage(); p.on("pageerror", (e) => errs.push(e.message)); await c.addInitScript(() => localStorage.setItem("lang", "en")); return p; };
  const signHere = kc.signHere;
  const PDF = (tag) => Buffer.from(`%PDF-1.7\n% ${tag}\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n`);
  /** open the packing list's upload on a supplier's link and choose the file */
  // (a supplier with its account on Sila works there: its link signs it in and opens the file in the account)
  const uploadPl = async (p, token, file, email) => {
    p.link = token; await p.goto(`${B}/request/?t=${token}`); await p.waitForTimeout(1800);
    const signIn = p.getByRole("link", { name: "Sign in" });
    if (email && /works in its Sila account/.test(await p.locator("main").innerText()) && await signIn.count()) {
      await signIn.first().click(); await kc.keycloak(p, email, PW); p.inAccount = true;
      await p.waitForURL(/\/trade\/shipment\//, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1800);
    }
    await p.locator("li").filter({ hasText: "Packing list" }).getByRole("button", { name: /^(Upload|Send a correction)$/ }).first().click(); await p.waitForTimeout(500);
    await p.locator("input[type=file]").first().setInputFiles(file);
    await p.locator("#e-number").waitFor({ timeout: 30000 });
  };

  // ---- Ningbo states its packing list; the reader is measured in the background (nothing shows on the form)
  const nb = await page();
  fs.writeFileSync(path.join(OUT, "pl-nb.pdf"), PDF("packing list NB"));
  await uploadPl(nb, "t-0412", path.join(OUT, "pl-nb.pdf"), "chen.wei@everbright-light.cn");
  ok(await nb.locator("#e-number").inputValue() === "", "nothing is filled until the sender asks");
  await nb.getByRole("button", { name: "Autofill from the document" }).click();
  await nb.getByText("Sila doesn't read this kind of document. Type its details.").waitFor({ timeout: 15000 });
  ok(await nb.locator("#e-number").inputValue() === "", "a type still being measured: Autofill fills nothing and the sender types the fields");
  await nb.fill("#e-number", "NB-PL-0091"); await nb.fill("#e-date", "2026-10-01");
  const lines = await nb.locator("[id^=l][id$=-desc]").count();
  // a line in the file's goods carries the file's code from the tariff, as the document prints it; it isn't asked again
  const fileLines = (await (await nb.request.get(`${B}/api/state`)).json()).state.shipments.find((x) => x.id === "SF-26-0412")?.lines ?? [];
  const typed = [];
  for (let i = 0; i < lines; i++) {
    await nb.fill(`#l${i}-desc`, "LED panel lights 600x600 mm, 40 W"); const askCode = (await nb.locator(`#l${i}-hs`).count()) > 0; if (askCode) await nb.fill(`#l${i}-hs`, "940542000000");
    await nb.fill(`#l${i}-packages`, String(40 + i)); await nb.fill(`#l${i}-netKg`, String(900 + i)); await nb.fill(`#l${i}-grossKg`, String(1000 + i));
    typed.push({ desc: await nb.locator(`#l${i}-desc`).inputValue(), hs: askCode ? await nb.locator(`#l${i}-hs`).inputValue() : fileLines[i]?.hs, packages: 40 + i, netKg: 900 + i, grossKg: 1000 + i });
  }
  // what the model will read from this file once it's signed: what the sender typed
  const sum = (k) => typed.reduce((n, l) => n + l[k], 0);
  next = { number: "NB-PL-0091", date: "2026-10-01", packages: sum("packages"), netKg: sum("netKg"), grossKg: sum("grossKg"), lines: typed };
  await nb.getByRole("button", { name: /Sign and send into the file/ }).click(); await nb.waitForTimeout(400);
  await signHere(nb, nb.inAccount ? PW : "Chen Wei", /Sign and send/);

  // ---- Sila's admin sees the type measured and cleared, and turns it onto forms
  const adm = await page();
  await kc.signIn(adm, "mariam@sila.kw", PW, /\/admin\/$/);
  let stats; const end = Date.now() + 30000;
  while (Date.now() < end) { stats = await (await adm.request.get(`${B}/api/reader/stats`)).json(); if (stats.types?.some((t) => t.type === "PL" && t.documents >= 1)) break; await adm.waitForTimeout(800); }
  const pl = stats.types.find((t) => t.type === "PL");
  ok(asked.length === 1 && asked[0].messages[0].content[0].type === "document" && pl?.documents === 1 && pl.agreed === pl.total && pl.cleared, `the file was read once and measured: ${pl?.agreed}/${pl?.total} fields as the sender signed them`);
  await adm.goto(`${B}/admin/reviews/`); await adm.waitForTimeout(1200);
  const row = adm.locator("li").filter({ hasText: "Packing list" });
  ok(/1 documents/.test(await row.innerText()) && /100%/.test(await row.innerText()), "Admin › Reading documents shows the type's measure");
  await row.getByRole("button", { name: "Read onto forms" }).click(); await adm.waitForTimeout(800);
  ok(/On senders' forms/.test(await row.innerText()), "Sila turns it onto senders' forms");
  await adm.screenshot({ path: `${OUT}/reader-1-admin.png`, fullPage: true });

  // ---- Izmir presses Autofill: the form fills, the uncertain field is marked; it confirms, corrects and signs
  const iz = await page();
  fs.writeFileSync(path.join(OUT, "pl-iz.pdf"), PDF("packing list IZ"));
  next = { number: "IZ-PL-0042", date: "2026-10-02", lines: [{ desc: "Refrigerators, double door, 450L", hs: "841821000000", packages: [64, 0.55], netKg: 3100, grossKg: 3400 }] };
  await uploadPl(iz, "izm-7f3k2", path.join(OUT, "pl-iz.pdf"), "export@izmirsteel.com.tr");
  ok(await iz.locator("#e-number").inputValue() === "", "the form waits for the sender to ask");
  await iz.getByRole("button", { name: "Autofill from the document" }).click();
  await iz.getByText(/^Sila filled \d+ fields from the document/).waitFor({ timeout: 15000 });
  ok(await iz.locator("#e-number").inputValue() === "IZ-PL-0042" && await iz.locator("#l0-grossKg").inputValue() === "3400", "Autofill fills the form with what Sila read");
  ok(/1 is marked where Sila isn't sure/.test(await iz.locator("[role=dialog]").innerText()) && await iz.getByText("Read with low confidence: check it against the document.").count() === 1, "the field read with low confidence is marked to check");
  await iz.screenshot({ path: `${OUT}/reader-2-prefilled.png`, fullPage: true });
  await iz.fill("#l0-packages", "66");
  for (let i = 1; i < await iz.locator("[id^=l][id$=-desc]").count(); i++) await iz.getByRole("button", { name: `Remove line ${i + 1}` }).click().catch(() => {});
  await iz.getByRole("button", { name: /Sign and send into the file/ }).click(); await iz.waitForTimeout(400);
  await signHere(iz, iz.inAccount ? PW : "Selin Kaya", /Sign and send/);
  const st = await (async () => { const e2 = Date.now() + 15000; let s; while (Date.now() < e2) { s = (await (await iz.request.get(`${B}/api/state`, { headers: { "x-sila-link": "izm-7f3k2" } })).json()).state; if (Object.values(s.docs).some((d) => d.number === "IZ-PL-0042")) return s; await iz.waitForTimeout(400); } return s; })();
  const doc = Object.values(st.docs).find((d) => d.number === "IZ-PL-0042");
  ok(doc?.lines?.[0]?.packages === 66, `what was signed is what the sender confirmed, not what was read (${doc?.lines?.[0]?.packages} packages)`);

  ok(errs.length === 0, `no page errors ${errs.slice(0, 3).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close(); model.close();
})().catch((e) => { console.log("ERROR " + e.message); process.exit(1); });
