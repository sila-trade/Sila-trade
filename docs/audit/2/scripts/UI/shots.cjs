// Plain screenshots of chosen screens (no ring) for review: node shots.cjs email lang phone url name
const { open, go, ring, close } = require("./ui.cjs");
(async () => {
  const [email, lang, phone, ...rest] = process.argv.slice(2);
  const p = await open({ email: email === "-" ? null : email, lang, phone: phone === "1" });
  for (let i = 0; i < rest.length; i += 2) { await go(p, rest[i]); await p.waitForTimeout(800); console.log(await ring(p, [], `review-${rest[i + 1]}`, { full: true })); }
  await close();
})();
