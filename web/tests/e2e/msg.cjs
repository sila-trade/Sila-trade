// Messages: inbox, thread, file tab, client profile, unread counts across workspaces, phone and desktop, en and ar.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = process.env.ROOT || require("path").resolve(__dirname, "../../out"), OUT = "msg";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".mp4": "video/mp4" };
const srv = http.createServer((req, res) => { let f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) f = path.join(ROOT, "404.html"); res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const out = []; const ok = (c, m) => out.push((c ? "PASS " : "FAIL ") + m); const errors = [];
  const sess = (ws, org, person) => JSON.stringify({ user: "demo", ws, org, person, exp: Date.now() + 36e5 });
  const start = async (vp, lang, keep) => {
    const ctx = await browser.newContext(vp.width < 500 ? { viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: vp }); const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "/login/", { waitUntil: "networkidle" }); await p.evaluate(([l, s, keep]) => { if (!keep) localStorage.removeItem("sila_state"); else localStorage.setItem("sila_state", keep); if (l) localStorage.setItem("lang", l); localStorage.setItem("sila_session", s); }, [lang, sess("broker", "mirqab", "p-khalid"), keep]);
    return { ctx, p };
  };
  const state = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("sila_state")));
  const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);

  let ctx, p;
  try {
  // phone, broker: the list, then a conversation
  ({ ctx, p } = await start({ width: 390, height: 844 }));
  await p.goto(base + "/broker/messages/"); await p.waitForTimeout(900);
  const rows = await p.locator('a[href*="/broker/messages/?with="]').count();
  ok(rows >= 8, `broker inbox lists ${rows} conversations`);
  ok(!(await overflow(p)), "phone inbox: no sideways scroll");
  await p.screenshot({ path: `${OUT}/m1-inbox-phone.png`, fullPage: true });
  let st = await state(p);
  const unreadBefore = st.messages.filter((m) => m.to === "mirqab" && !m.read).length;
  await p.locator('a[href*="/broker/messages/?with=dhow"]').click(); await p.waitForURL(/with=dhow/); await p.waitForTimeout(900);
  st = await state(p);
  ok(st.messages.filter((m) => m.to === "mirqab" && m.from === "dhow" && !m.read).length === 0, "opening the conversation marks it read");
  await p.locator("textarea").fill("Thanks Saud. Once the corrected note is in I will prepare the declaration.");
  await p.getByRole("button", { name: "Link a file" }).click(); await p.waitForTimeout(200);
  await p.screenshot({ path: `${OUT}/m2b-link-phone.png` });
  await p.getByRole("button", { name: /SF-26-0389/ }).click(); await p.waitForTimeout(200);
  await p.getByRole("button", { name: /Road consignment note/ }).click(); await p.waitForTimeout(200);
  await p.getByRole("button", { name: "Send" }).click(); await p.waitForTimeout(400);
  st = await state(p);
  const sent = st.messages[st.messages.length - 1];
  ok(sent.from === "mirqab" && sent.to === "dhow" && sent.shipment === "SF-26-0389" && sent.type === "CMR" && sent.by === "p-khalid" && !sent.read, "send: from the brokerage, to the client, about the file and the document");
  ok(await p.getByText("Thanks Saud. Once").last().isVisible(), "the message shows in the thread");
  ok(!(await overflow(p)), "phone thread: no sideways scroll");
  await p.screenshot({ path: `${OUT}/m2-thread-phone.png` });
  ok(unreadBefore === 2, `two unread for the brokerage at the start (${unreadBefore})`);
  const keep = await p.evaluate(() => localStorage.getItem("sila_state"));
  await ctx.close();

  // desktop, broker: two panes; the file tab; the client profile
  ({ ctx, p } = await start({ width: 1440, height: 900 }, "", keep));
  await p.goto(base + "/broker/messages/?with=gulf"); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/m3-inbox-desk.png` });
  await p.goto(base + "/broker/file/?id=SF-26-0412#messages"); await p.waitForTimeout(900);
  ok(await p.getByRole("tab", { name: /Messages/ }).getAttribute("aria-selected") === "true", "file opens on the Messages tab from #messages");
  await p.locator("textarea").fill("Ningbo's invoice is in. The HS code for the panels needs to be the 12-digit tariff code.");
  await p.getByRole("button", { name: "Link a document" }).click(); await p.waitForTimeout(200);
  await p.getByRole("button", { name: /^Commercial invoice$/ }).click(); await p.waitForTimeout(200);
  await p.locator("textarea").focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  st = await state(p);
  const fm = st.messages[st.messages.length - 1];
  ok(fm.shipment === "SF-26-0412" && fm.type === "INV" && fm.to === "gulf", "Enter sends from the file, about the invoice, to the importer");
  await p.screenshot({ path: `${OUT}/m4-file-desk.png` });
  await p.locator('[role=tabpanel] button', { hasText: 'Ningbo' }).click(); await p.waitForTimeout(300);
  ok(await p.getByText("Start a conversation with Ningbo").isVisible(), "switching party shows that party's conversation");
  await p.goto(base + "/broker/clients/?id=gulf"); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/m5-profile-desk.png`, fullPage: true });
  ok(await p.getByText("invoice is in").last().isVisible(), "the profile shows the conversation across files");
  await p.goto(base + "/broker/"); await p.waitForTimeout(700);
  const keep2 = await p.evaluate(() => localStorage.getItem("sila_state"));
  await ctx.close();

  // the client sees it: trade workspace, unread count and the conversation
  ({ ctx, p } = await start({ width: 1440, height: 900 }, "", keep2));
  await p.evaluate((s) => localStorage.setItem("sila_session", s), sess("trade", "gulf", "p-fatima"));
  await p.goto(base + "/trade/"); await p.waitForTimeout(900);
  const nav = await p.locator('a[href="/trade/messages"], a[href="/trade/messages/"]').first().innerText();
  ok(/Messages\s*2/.test(nav.replace(/\n/g, " ")), `trade nav shows 2 unread (${nav.replace(/\n/g, " ")})`);
  await p.goto(base + "/trade/messages/?with=mirqab"); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/m6-trade-desk.png` });
  st = await state(p);
  ok(st.messages.filter((m) => m.to === "gulf" && !m.read).length === 0, "the client reading clears the count");
  await ctx.close();

  // Arabic, phone: inbox and the file tab
  ({ ctx, p } = await start({ width: 390, height: 844 }, "ar"));
  await p.goto(base + "/broker/messages/?with=gulf"); await p.waitForTimeout(900);
  ok(!(await overflow(p)), "Arabic phone thread: no sideways scroll");
  await p.screenshot({ path: `${OUT}/m7-thread-phone-ar.png` });
  await p.goto(base + "/broker/file/?id=SF-26-0389#messages"); await p.waitForTimeout(900);
  ok(!(await overflow(p)), "Arabic phone file tab: no sideways scroll");
  await p.screenshot({ path: `${OUT}/m8-file-phone-ar.png` });
  await ctx.close();
  } catch (e) {
    const where = p ? `${p.url()}: ${(await p.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 300)}` : "no page";
    out.push(`ERROR ${e.message.split("\n")[0]} (at ${where})`);
  }

  ok(errors.length === 0, `no page errors ${errors.slice(0, 3).join(" | ")}`);
  console.log(out.join("\n"));
  await browser.close(); srv.close();
})();
