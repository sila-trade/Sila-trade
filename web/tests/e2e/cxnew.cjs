// The customs workspace restructure: overview first, sub-tabs in the address, missing documents in yellow, honest value compare.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out");
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`; const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errs = [];
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  const as = async (ws, org, person, u) => { await p.evaluate(([ws, org, person]) => localStorage.setItem("sila_session", JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 })), [ws, org, person]); await p.goto(B + u, { waitUntil: "networkidle" }); await p.waitForTimeout(700); };
  const sel = async () => (await p.locator("main [role=tab][aria-selected=true]").first().innerText()).split("\n")[0];
  const screens = () => p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  await p.goto(B + "/login/"); await p.evaluate(() => { localStorage.clear(); localStorage.setItem("lang", "en"); });

  // overview: one screen, the three cards, links into each section
  await as("customs", "kgac", "p-fahad", "/customs/");
  const main = await p.locator("main").innerText();
  ok(/Arriving next/.test(main) && /Look at first/.test(main) && /Open questions/.test(main), "overview: arriving next, look at first, open questions");
  ok((await screens()) <= 1.15, `overview fits one screen (${(await screens()).toFixed(2)})`);
  ok(await p.getByRole("link", { name: "Overview" }).first().isVisible() && !(await p.locator("aside").getByRole("link", { name: "Home" }).count()), "the sidebar calls it Overview");
  await p.getByLabel("Look up a number").fill("CL-2026-0871"); await p.keyboard.press("Enter"); await p.waitForURL(/lookup/); await p.waitForTimeout(700);
  ok(/q=CL-2026-0871/.test(p.url()) && (await sel()) === "Look up a number" && /match/.test(await p.locator("main").innerText()), "overview look-up opens the results");
  await as("customs", "kgac", "p-fahad", "/customs/");
  await p.getByRole("link", { name: "Scan" }).click(); await p.waitForURL(/lookup/); await p.waitForTimeout(700);
  ok((await sel()) === "Scan a QR" && /#scan/.test(p.url()), "overview Scan opens the scan tab");
  // the desk: a tab per post, one screen each
  await as("customs", "kgac", "p-noura", "/customs/#airport");
  const airportRows = await p.locator("main a[href*='/customs/pack/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href").split("id=")[1]))]);
  ok((await sel()) === "Kuwait International Airport" && airportRows.length > 0 && airportRows.every((id) => id === "SF-26-0398"), `desk: a post's tab opens from the address (${airportRows.join(", ")})`);
  await p.getByRole("tab", { name: /All posts/ }).click(); await p.waitForTimeout(300);
  ok(/#all$/.test(p.url()) && (await screens()) <= 1.2, `desk: all posts on about one screen (${(await screens()).toFixed(2)})`);

  // tabs live in the address: links and reloads open them
  for (const [u, want] of [["/customs/arrivals/#mine", "Assigned to you"], ["/customs/officers/#log", "Access log"], ["/customs/brief/#problems", "Problems and signals"], ["/customs/post/#origin", "Origin"], ["/customs/lookup/?scan=1", "Scan a QR"]]) {
    await as("customs", "kgac", "p-fahad", u);
    ok((await sel()) === want, `${u} opens ${want}`);
  }
  await as("customs", "kgac", "p-fahad", "/customs/arrivals/");
  await p.getByRole("tab", { name: /Reviewed/ }).click(); await p.waitForTimeout(200);
  ok(/#reviewed$/.test(p.url()), "picking a tab writes it to the address");
  await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(700);
  ok((await sel()) === "Reviewed", "a reload keeps the tab");
  ok(await p.getByLabel(/E-mail me this list/).isVisible(), "the shift e-mail option stays on arrivals");
  // questions open where the work is
  await as("customs", "kgac", "p-fahad", "/customs/questions/");
  ok((await sel()) === "Answered", "questions: none waiting, so it opens on the answers");
  await as("customs", "kgac", "p-noura", "/customs/pack/?id=SF-26-0416#questions");
  await p.locator("main textarea").first().fill("Is the conformity certificate applied for?");
  await p.getByRole("button", { name: "Send", exact: true }).last().click(); await p.waitForTimeout(500);
  await as("customs", "kgac", "p-noura", "/customs/questions/");
  ok((await sel()) === "Waiting on a broker" && /Is the conformity certificate applied for/.test(await p.locator("main").innerText()), "a question waiting: it opens on Waiting on a broker");
  await as("customs", "kgac", "p-noura", "/customs/");
  ok(/Is the conformity certificate applied for/.test(await p.locator("main").innerText()), "the overview lists the open question");
  await p.locator("main a[href*='#questions']").first().click(); await p.waitForURL(/pack/); await p.waitForTimeout(800);
  ok((await sel()) === "Questions", "the overview's question opens the file on its Questions tab");
  await as("customs", "kgac", "p-noura", "/customs/arrivals/");
  await p.locator("aside").getByRole("link", { name: "Overview" }).click(); await p.waitForURL(/\/customs\/?(#.*)?$/); await p.waitForTimeout(600);
  ok((await sel()) === "All posts", "back to the overview from the sidebar: All posts");

  // the file: missing documents in yellow, the agent's papers after arrival, the agency's release after the declaration
  await as("customs", "kgac", "p-fahad", "/customs/pack/?id=SF-26-0416#documents");
  const rowOf = (name) => p.locator("main li").filter({ has: p.getByText(name, { exact: true }) }).first();
  const badge = async (name) => { const b = rowOf(name).locator("span.rounded-md").filter({ hasText: /Not in yet|After arrival|After the declaration|To be submitted|Checked|Needs correction|Returned for correction|Overdue/ }).first(); return { text: await b.innerText(), cls: await b.getAttribute("class") }; };
  const kucas = await badge("Certificate of conformity (KUCAS)");
  // PAI gives the certificate on the filed declaration: not missing before it
  ok(kucas.text === "After the declaration" && !/warn/.test(kucas.cls), `KUCAS: ${kucas.text}, grey`);
  const dO = await badge("Delivery order");
  ok(dO.text === "After arrival" && !/warn/.test(dO.cls), "delivery order: After arrival, grey");
  // the agent's arrival notice is the consignee's, not a customs document: customs isn't shown it
  ok(!(await rowOf("Arrival notice").count()), "no arrival notice in customs' documents");
  // the trader still sees its own wording
  await as("trade", "sahara", "p-hamad", "/trade/shipment/?id=SF-26-0416");
  const tradeText = await p.locator("main").innerText();
  ok(!/Not in yet|After arrival\b/.test(tradeText), "the trader's file keeps its own wording");
  // goods: the value comes from the officer, not from MicroClear
  await as("customs", "kgac", "p-fahad", "/customs/pack/?id=SF-26-0416#goods");
  const g = await p.locator("main").innerText();
  ok(/Compare with the declaration in MicroClear/.test(g) && /Enter the customs value from the MicroClear declaration/.test(g) && /Not declared yet/.test(g), "value compare: entered from the MicroClear declaration, not declared yet");
  ok((await p.locator("#declared").getAttribute("placeholder")) === "Declared value" && (await p.locator("#declared").inputValue()) === "", "value box starts empty, no invoice figure in it");
  await p.fill("#declared", "30000"); await p.waitForTimeout(200);
  ok(/below the exporter's invoice\. Possible undervaluation/.test(await p.locator("main").innerText()), "a low declared value shows the undervaluation signal");

  // the checks panel: rule, evidence, status and an action, no explainer paragraphs
  await as("customs", "kgac", "p-fahad", "/customs/pack/?id=SF-26-0416#checks");
  const ck = await p.locator("main").innerText();
  ok(/Invoice CL-2026-0871 is also on file SF-26-0353/.test(ck) && /Rule\s*One invoice per shipment\./.test(ck) && /Status\s*Returned for correction to/.test(ck) && /Ask the broker/.test(ck), "reused invoice: finding, rule, status, Ask the broker");
  ok(!/What Sila compared|Why it matters|What happens next/.test(ck), "no explainer paragraphs under the check");
  await p.getByRole("link", { name: "Ask the broker" }).first().click(); await p.waitForTimeout(500);
  ok((await sel()) === "Questions", "Ask the broker opens the Questions tab");
  // no internal or positioning text anywhere in the customs workspace
  const BANNED = /decision stays|Advisory|Aggregates only|What Sila compared|Why it matters|instead of calling|Sila doesn't read|nobody in between|isn't connected|No phone calls|joining Sila|hash-chained|counts and a link only/i;
  const hits = [];
  for (const [person, u] of [["p-fahad", "/customs/"], ["p-fahad", "/customs/arrivals/"], ["p-fahad", "/customs/lookup/"], ["p-fahad", "/customs/questions/"], ["p-fahad", "/customs/brief/"], ["p-fahad", "/customs/officers/"], ["p-fahad", "/customs/post/"], ["p-fahad", "/customs/pack/?id=SF-26-0416"], ["p-noura", "/customs/pack/?id=SF-26-0389"], ["p-noura", "/customs/"]]) {
    await as("customs", "kgac", person, u);
    const tabs = p.locator("main [role=tablist]").first().locator("[role=tab]"); const n = await tabs.count();
    for (let i = 0; i < Math.max(1, n); i++) {
      if (n) { await tabs.nth(i).click(); await p.waitForTimeout(250); }
      const t = await p.locator("main").innerText(); const m = t.match(BANNED);
      if (m) hits.push(`${u}${n ? "#" + (await tabs.nth(i).innerText()).split("\n")[0] : ""}: "${m[0]}"`);
    }
  }
  ok(!hits.length, `no internal text on any customs page or tab${hits.length ? ": " + hits.join("; ") : ""}`);

  // post settings: one count for the rules that apply here
  await as("customs", "kgac", "p-fahad", "/customs/post/");
  const ps = await p.locator("main").innerText();
  ok(/Rules at this post\s*24/.test(ps) && /: 24 rules\./.test(ps), "post settings: 24 rules apply, 24 signed (the freight invoice under E and F terms; no insurance certificate)");
  console.log(out.join("\n")); console.log("errors:", errs.length ? [...new Set(errs)].join(" | ") : "none");
  await browser.close(); srv.close();
})();
