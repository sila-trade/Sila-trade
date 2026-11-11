// Every defect the runs find names what now catches its class, so a fix is never the instance alone (the owner, 11
// November: "how are you gonna eradicate recurring bugs"). From D425 on, each defect row in docs/build/RUN-PLAN.md says
// "Caught by:" and the test file, walk check or guard that fails on the class wherever it occurs, or "No rule can:"
// and why (a sentence that reads badly breaks no fixed rule: a person reading it is the check). A named test file must
// exist.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const plan = fs.readFileSync(path.join(root, "docs/build/RUN-PLAN.md"), "utf8");
const FROM = 425;
const bad = [];
for (const line of plan.split("\n")) {
  const m = /^\| D(\d+)[a-z]? \|/.exec(line);
  if (!m || Number(m[1]) < FROM) continue;
  const caught = /Caught by: ([^|]+)/.exec(line), none = /No rule can: [^|]{10,}/.test(line);
  if (!caught && !none) { bad.push(`D${m[1]}: says neither "Caught by:" nor "No rule can:"`); continue; }
  for (const f of caught ? caught[1].match(/[\w./-]+\.test\.ts/g) ?? [] : []) {
    const at = [path.join(root, "server/test", path.basename(f)), path.join(root, f)];
    if (!at.some((p) => fs.existsSync(p))) bad.push(`D${m[1]}: names ${f}, which doesn't exist`);
  }
}
if (bad.length) { console.log(`run plan: ${bad.length} defect row(s) without what catches their class\n${bad.map((x) => `  ${x}`).join("\n")}`); process.exit(1); }
console.log("run plan ok: every defect from D425 names what catches its class");
