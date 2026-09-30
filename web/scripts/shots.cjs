// Screenshots of the static export for design review, on a laptop and a phone.
// Usage (after `npx next build`): NODE_PATH=$(npm root -g) node scripts/shots.cjs <outdir> <ws>:<route> [<ws>:<route> …]
//   ws = company | broker | customs | admin | none   (signs the demo session into that workspace first)
//   optional env: LANG=ar (Arabic, right-to-left), ROLE=<customs role>, SIZES=desk,phone
// Serves ./out on a local port, so no dev server is needed.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..", "out");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg",
  ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain", ".json": "application/json" };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split("?")[0]);
      let f = path.join(ROOT, p);
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      if (!fs.existsSync(f)) f = path.join(ROOT, "404.html");
      res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, () => resolve(srv));
  });
}

(async () => {
  const [outdir, ...targets] = process.argv.slice(2);
  fs.mkdirSync(outdir, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const sizes = (process.env.SIZES || "desk,phone").split(",");
  const VIEW = { desk: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
  for (const t of targets) {
    const [ws, route] = t.includes(":") ? t.split(/:(.*)/s) : ["none", t];
    for (const size of sizes) {
      const ctx = await browser.newContext({ viewport: VIEW[size], deviceScaleFactor: size === "phone" ? 2 : 1 });
      await ctx.addInitScript(([ws, lang, role]) => {
        try {
          if (ws !== "none") localStorage.setItem("sanad_session", JSON.stringify({ user: "demo", ws, role: role || undefined, exp: Date.now() + 36e5 }));
          if (lang) localStorage.setItem("lang", lang);
        } catch {}
      }, [ws, process.env.LANG === "ar" ? "ar" : "", process.env.ROLE || ""]);
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.goto(base + route, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
      const name = `${ws}${route.replace(/[/?=&]+/g, "_")}-${size}${process.env.LANG === "ar" ? "-ar" : ""}.png`.replace(/_+-/, "-");
      await page.screenshot({ path: path.join(outdir, name), fullPage: true });
      console.log(name, errors.length ? `ERRORS: ${errors.slice(0, 3).join(" | ")}` : "ok");
      await ctx.close();
    }
  }
  await browser.close();
  srv.close();
})();
