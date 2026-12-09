import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Re-check of SEC-A015 (the release run's ZAP scan can now fail it) and SEC-A026 (an SBOM kept with each run), both
// fixed in bba083d4. Belongs in: a core test of the CI's own scripts (server/test/ci-gates.test.ts, new).

const root = path.resolve(import.meta.dirname, "../../../..");
const ci = fs.readFileSync(path.join(root, ".github/workflows/ci.yml"), "utf8");
const gate = (report: object, accepted = "") => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zap-"));
  fs.writeFileSync(path.join(dir, "r.json"), JSON.stringify(report));
  fs.writeFileSync(path.join(dir, "a.txt"), accepted);
  try { execFileSync("python3", [path.join(root, ".github/zap-gate.py"), path.join(dir, "r.json"), path.join(dir, "a.txt")], { stdio: "pipe" }); return 0; }
  catch (e) { return (e as { status: number }).status; }
};
const alert = (riskcode: string, pluginid: string) => ({ riskcode, pluginid, riskdesc: `r${riskcode}`, name: `a${pluginid}` });

describe("SEC-A015 the ZAP gate", () => {
  it("fails on a high-risk alert nobody accepted, and passes once it is accepted with why or when only medium ones show", () => {
    expect(gate({ site: [{ alerts: [alert("3", "40012"), alert("1", "10020")] }] })).toBe(1);
    expect(gate({ site: [{ alerts: [alert("3", "40012")] }] }, "40012 reflected only in a test page\n")).toBe(0);
    expect(gate({ site: [{ alerts: [alert("2", "10038")] }] })).toBe(0);
  });
  it("runs in the release run after the scan, and the scan's own failure cannot pass it (no report: the gate fails)", () => {
    expect(ci).toMatch(/zap-baseline\.py[^\n]*\|\| true\n\s*python3 \.github\/zap-gate\.py zap\/zap-baseline\.json/);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zap-"));
    let status = 0;
    try { execFileSync("python3", [path.join(root, ".github/zap-gate.py"), path.join(dir, "missing.json"), path.join(root, ".github/zap-accepted.txt")], { stdio: "pipe" }); }
    catch (e) { status = (e as { status: number }).status; }
    expect(status).not.toBe(0);
  });
});

describe("SEC-A026 a software bill of materials", () => {
  it("is made for the server and the site, CycloneDX, kept with the run", () => {
    expect(ci).toMatch(/npm sbom --sbom-format cyclonedx --omit dev > sbom-server\.json/);
    expect(ci).toMatch(/npm sbom --sbom-format cyclonedx --omit dev > sbom-web\.json/);
    expect(ci).toMatch(/name: sbom-server\n\s*path: server\/sbom-server\.json/);
    expect(ci).toMatch(/name: sbom-web\n\s*path: web\/sbom-web\.json/);
  });
});
