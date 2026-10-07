// The home page and sign-in with every <video> refused, as iOS Low Power Mode refuses them: the film still moves, as an
// animated image, with the same mechanics (a second of film before the site slides up over it). And a video that is
// only slow to load stays the video: it isn't taken for refused.
const http = require("http"), fs = require("fs"), path = require("path"); const { chromium } = require("playwright");
const ROOT = process.env.ROOT || path.resolve(__dirname, "../../out"), OUT = "film";
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".json": "application/json" };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f) && fs.existsSync(f + ".html")) f += ".html";
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(0);
(async () => {
  const base = `http://localhost:${srv.address().port}`;
  const browser = await chromium.launch();
  let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
  for (const [name, vp] of [["phone", { width: 390, height: 760 }], ["desk", { width: 1280, height: 800 }]]) {
    for (const route of ["/", "/login/"]) {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: name === "phone", hasTouch: name === "phone" });
      await ctx.addInitScript(() => {
        HTMLMediaElement.prototype.play = function () { return Promise.reject(new DOMException("refused", "NotAllowedError")); };
        // when the image film shows and when the site starts to slide, from the page's start
        window.__film = {};
        document.addEventListener("load", (e) => { if (e.target.tagName === "IMG" && e.target.src.endsWith(".webp") && !window.__film.img) window.__film.img = performance.now(); }, true);
        addEventListener("scroll", () => { if (!window.__film.slide && scrollY > 0) window.__film.slide = performance.now(); }, { passive: true });
      });
      const p = await ctx.newPage();
      const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
      await p.goto(base + route, { waitUntil: "domcontentloaded" });
      const img = p.locator(`img[src="/media/reel/sea-${name}.webp"]`);
      await img.waitFor({ state: "attached", timeout: 6000 }).catch(() => {});
      const n = await img.count();
      ok(n === 1, `${name} ${route}: the film as an animated image once the video is refused`);
      if (n) {
        await p.waitForFunction(() => [...document.images].some((i) => i.src.endsWith(".webp") && i.complete && i.naturalWidth > 0), null, { timeout: 8000 }).catch(() => {});
        const loaded = await img.evaluate((i) => i.complete && i.naturalWidth > 0);
        ok(loaded, `${name} ${route}: it loaded`);
        ok(await p.locator("video.film-video").count() === 0 || route === "/login/", `${name} ${route}: the refused video is gone`);
      }
      if (route === "/login/" && n) {
        // nothing covers it on sign-in: two moments a second apart differ
        const box = await img.boundingBox();
        const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(box.width, vp.width), height: Math.min(box.height, vp.height) };
        const a = await p.screenshot({ clip }); await p.waitForTimeout(1200); const b = await p.screenshot({ clip });
        ok(!a.equals(b), `${name} ${route}: it moves`);
        fs.writeFileSync(path.join(OUT, `${name}-login-a.png`), a); fs.writeFileSync(path.join(OUT, `${name}-login-b.png`), b);
      }
      if (route === "/") { await p.screenshot({ path: path.join(OUT, `${name}-home-1s.png`) }); await p.waitForTimeout(3000); await p.screenshot({ path: path.join(OUT, `${name}-home-4s.png`) });
        ok(await p.evaluate(() => scrollY > 100), `${name} /: the site still slides up over the film`);
        // as with the video: a second of the film before the slide, unless the 1.8 s ceiling comes first
        const t = await p.evaluate(() => window.__film);
        ok(!!t.img && !!t.slide && t.slide >= Math.min(t.img + 900, 1700), `${name} /: a second of the image film before the slide (image ${Math.round(t.img)} ms, slide ${Math.round(t.slide)} ms)`);
        ok(await p.evaluate(() => getComputedStyle([...document.images].find((i) => i.src.endsWith(".webp"))).visibility === "hidden"), `${name} /: covered, the image film stops`);
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
        ok(await p.evaluate(() => getComputedStyle([...document.images].find((i) => i.src.endsWith(".webp"))).visibility !== "hidden"), `${name} /: uncovered, it plays again`); }
      ok(!errs.length, `${name} ${route}: no errors ${errs.slice(0, 2).join(" | ")}`);
      await ctx.close();
    }
  }
  // a video that is slow to arrive is waited for, not swapped for the image
  for (const [name, vp] of [["phone", { width: 390, height: 760 }], ["desk", { width: 1280, height: 800 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: name === "phone", hasTouch: name === "phone" });
    const p = await ctx.newPage();
    await p.route("**/*.mp4", async (r) => { await new Promise((ok) => setTimeout(ok, 4500)); await r.continue().catch(() => {}); });
    await p.goto(base + "/login/", { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(3800);
    ok(await p.locator('img[src$=".webp"]').count() === 0 && await p.locator("video.film-video").count() === 1, `${name} slow video: still the video after 3.8 s, no image`);
    await p.waitForFunction(() => { const v = document.querySelector("video.film-video"); return v && v.currentTime > 0.2; }, null, { timeout: 15000 }).catch(() => {});
    ok(await p.evaluate(() => (document.querySelector("video.film-video")?.currentTime ?? 0) > 0.2), `${name} slow video: it plays once it arrives`);
    await ctx.close();
  }
  await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
