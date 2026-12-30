// The Arabic pages of the public site (out/ar/, src/lib/site-pages.ts; audit 228 KBS-11) say their language and direction
// in the page as built, for a reader or a search engine that runs no script: the build writes one <html> for every page
// (app/layout.tsx), English, and the page's script sets the rest before the first paint.
// node scripts/lang-pages.mjs [out dir]   (run by `npm run build`)
import fs from "node:fs";
import path from "node:path";

const AR = path.join(path.resolve(process.argv[2] ?? "out"), "ar");
const HTML = '<html lang="en" dir="ltr"';

function* pages(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* pages(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

let n = 0;
for (const file of fs.existsSync(AR) ? pages(AR) : []) {
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes(HTML)) throw new Error(`${file}: no ${HTML}> to put the language in`);
  fs.writeFileSync(file, html.replace(HTML, '<html lang="ar" dir="rtl"'));
  n++;
}
console.log(`lang: ${n} Arabic pages`);
