import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TERMS } from "../../web/src/lib/legal";
import { INSTRUMENT } from "@core/law";

// Kuwait has no general data protection law: the terms name the one that binds any company processing personal data held
// electronically, the Electronic Transactions Law's Art. 32, never "the data protection law that applies"; CITRA's two
// data decisions are recorded for the providers and cloud users they bind (round 2 FA-111).
describe("the terms name the law Sila processes personal data under (FA-111)", () => {
  it("Law 20/2014, Art. 32, as the corpus holds it", () => {
    const sec = TERMS.sections.find((s) => s.title.en === "Personal data protection")!;
    const p = sec.blocks.map((b) => ("p" in b ? b.p.en : "")).join(" ");
    expect(p).toMatch(/Electronic Transactions Law \(Law 20\/2014\).+\(Art\. 32\)/);
    expect(p).not.toMatch(/the data protection law that applies/);
    const held = JSON.parse(fs.readFileSync(path.join(__dirname, "../../web/public/law/kw-law-20-2014.json"), "utf8")) as { provisions: { id: string; text: { ar: string } }[] };
    expect(held.provisions.find((x) => x.id === "32")!.text.ar).toContain("إفشاء أو نشر أية بيانات أو معلومات شخصية");
  });
  it("CITRA's data privacy regulation and cloud framework are recorded", () => {
    for (const id of ["citra-26-2024", "citra-112-2021"]) expect(INSTRUMENT[id]?.body, id).toBe("citra");
  });
});
