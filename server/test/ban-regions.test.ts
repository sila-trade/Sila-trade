import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import { measureText } from "@core/agency";
import { signalsOf } from "@core/signals";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A ban as Kuwait's decisions write it (the audit's EAA-01 and EAA-02): the authority whose decision it is (MOCI's
// administrative decision on PAFN's letter, PAAF's on live animals), the regions of a country it covers, the goods it
// leaves out (heat-treated) and the conditions goods can meet. A ban on a whole country with nothing the goods can meet
// holds the file; one that turns on where or how the goods were produced, which the file doesn't say, is a condition the
// body that applies it decides on the certificate.

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const open = (codes: string[], country: string) => COMMANDS.createShipment(st, importer, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes }) as string;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const check = (id: string, key: string) => runChecks(st, file(id)).find((x) => x.key === key);
const poultry = { product: { en: "Poultry meat, its products and table eggs", ar: "لحوم الدواجن ومنتجاتها وبيض المائدة" }, hazard: { en: "highly pathogenic avian influenza", ar: "إنفلونزا الطيور شديدة الضراوة" } };
const heatTreated = { en: "products heat-treated enough to kill the virus", ar: "المنتجات المعالجة حرارياً بما يكفي للقضاء على الفيروس" };

describe("a ban with its issuer, regions, exception and conditions", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  it("MOCI's Decision 138 on Portugal: raw poultry is held; prepared poultry, which the heat-treated exception can cover, is a condition", () => {
    const raw = open(["020714000015"], "PT"), prepared = open(["160232100000"], "PT"), elsewhere = open(["020714000015"], "ES");
    COMMANDS.publishBan(st, reviewer, { body: "pafn", issuer: "moci", instrument: "Administrative Decision", ref: "138/2026", issued: "2026-02-12T09:00:00+03:00", ...poultry,
      hs: ["0207", "1602", "040721"], countries: ["PT"], except: heatTreated, exceptOn: ["1602"] });
    const m = st.measures!.find((x) => x.hs === "1602")!;
    expect(m).toMatchObject({ org: "pafn", issuer: "moci", instrument: "Administrative Decision", exceptOn: ["1602"], except: heatTreated });
    // the exception is only kept on the codes it can cover
    expect(st.measures!.find((x) => x.hs === "0207")!.exceptOn).toBeUndefined();
    // raw meat: the ban holds the file, said as MOCI's
    const held = check(raw, "measures")!;
    expect(held).toMatchObject({ state: "fail", ban: true });
    expect(held.detail.en).toContain("MOCI 138/2026");
    expect(held.detail.en).toContain("except products heat-treated");
    expect(check(raw, "conditions")).toBeUndefined();
    // prepared poultry: no ban on the file, a condition the certificate settles
    expect(check(prepared, "measures")).toBeUndefined();
    const cond = check(prepared, "conditions")!;
    expect(cond.state).toBe("warn");
    expect(cond.detail.en).toContain("MOCI 138/2026");
    expect(cond.detail.en).toContain("only where the certificate that comes with them shows they are excepted");
    expect(cond.detail.ar).toContain("باستثناء المنتجات المعالجة حرارياً");
    // Spain: nothing
    expect(check(elsewhere, "measures")).toBeUndefined();
    expect(check(elsewhere, "conditions")).toBeUndefined();
    // customs' signal: high on the held file, medium on the conditional one
    expect(signalsOf(st, file(raw)).find((x) => x.key.startsWith("measure-"))!.level).toBe("high");
    expect(signalsOf(st, file(prepared)).find((x) => x.key.startsWith("measure-"))).toMatchObject({ level: "medium" });
    // the history and the importer's notice name the issuer
    expect(file(raw).events.some((e) => e.action.en.startsWith("MOCI 138/2026"))).toBe(true);
    expect(st.notices.some((n) => n.org === "gulf" && n.title.en.includes("MOCI circular 138/2026"))).toBe(true);
  });

  it("MOCI's Decision 143 on US counties: a file of US poultry shows the counties as a condition, never a ban on every US file", () => {
    const meat = open(["020714000015"], "US"), prepared = open(["160232100000"], "US");
    COMMANDS.publishBan(st, reviewer, { body: "pafn", issuer: "moci", ref: "143/2026", issued: "2026-02-12T09:00:00+03:00", ...poultry, hs: ["0207", "1602"], countries: ["US"],
      regions: [{ en: "Kandiyohi County, Minnesota", ar: "مقاطعة كانديوهي، مينيسوتا" }, { en: "Weld County, Colorado", ar: "مقاطعة ويلد، كولورادو" }], except: heatTreated, exceptOn: ["1602"] });
    const ms = st.measures!.filter((x) => x.ref === "143/2026");
    expect(ms.length).toBe(2);
    expect(ms.every((x) => x.regions?.length === 2)).toBe(true);
    for (const id of [meat, prepared]) {
      expect(check(id, "measures")).toBeUndefined();
      const c = check(id, "conditions")!;
      expect(c.state).toBe("warn");
      expect(c.detail.en).toContain("from Kandiyohi County, Minnesota and Weld County, Colorado in the United States");
      expect(c.detail.en).toContain("shows where in the United States they were produced");
      expect(c.detail.ar).toContain("مقاطعة كانديوهي، مينيسوتا");
    }
    expect(measureText(st, ms[0]).en).toContain("Kandiyohi County, Minnesota and Weld County, Colorado in the United States");
    // and lifted by MOCI's own decision, as it was recorded
    COMMANDS.liftBan(st, reviewer, { body: "pafn", lifts: ["143/2026"], ref: "201/2026", issued: "2026-06-01T09:00:00+03:00" });
    expect(check(meat, "conditions")).toBeUndefined();
  });

  it("a condition the goods can meet is shown in the decision's words, not as a ban", () => {
    const id = open(["020714000015"], "FR");
    COMMANDS.publishBan(st, reviewer, { body: "pafn", ref: "PAFN-12/2026", issued: AT, ...poultry, hs: ["0207"], countries: ["FR"],
      conditions: { en: "Each consignment comes with a certificate that its farm of origin is free of the disease", ar: "ترافق كل شحنة شهادة بخلو مزرعة المنشأ من المرض" } });
    expect(check(id, "measures")).toBeUndefined();
    expect(check(id, "conditions")!.detail.en).toContain("Each consignment comes with a certificate that its farm of origin is free of the disease.");
  });

  it("PAAF's ban on live sheep, applied at the border by customs: it holds a file of sheep from there, said as PAAF's", () => {
    const sheep = open(["010410100001"], "RO");
    COMMANDS.publishBan(st, reviewer, { body: "kgac", issuer: "paaf", ref: "PAAF 77/2026", issued: AT, product: { en: "Live sheep and goats", ar: "الأغنام والماعز الحية" },
      hazard: { en: "sheep and goat pox", ar: "جدري الأغنام والماعز" }, hs: ["010410", "010420"], countries: ["RO"] });
    const c = check(sheep, "measures")!;
    expect(c).toMatchObject({ state: "fail", ban: true });
    expect(c.detail.en).toMatch(/^PAAF PAAF 77\/2026: imports of live sheep and goats from Romania are suspended/);
  });

  it("refuses an issuer Sila doesn't know, regions of more than one country, and an exception on codes the decision doesn't ban", () => {
    const base = { body: "pafn", ref: "1/2026", issued: AT, ...poultry, hs: ["0207"], countries: ["US"] };
    expect(() => COMMANDS.publishBan(st, reviewer, { ...base, issuer: "nobody" })).toThrow(/no_issuer|authority/);
    expect(() => COMMANDS.publishBan(st, reviewer, { ...base, countries: ["US", "CA"], regions: [{ en: "Weld County", ar: "ويلد" }] })).toThrow(/regions_one_country|one country/);
    expect(() => COMMANDS.publishBan(st, reviewer, { ...base, except: heatTreated, exceptOn: ["1602"] })).toThrow(/except_not_covered|exception/);
    expect(() => COMMANDS.publishBan(st, reviewer, { ...base, exceptOn: ["020714"] })).toThrow(/except_not_covered|exception/);
    for (const issuer of ["moci", "paaf", "pafn", "kgac"]) expect(() => COMMANDS.publishBan(st, reviewer, { ...base, ref: `${issuer}/2026`, issuer })).not.toThrow();
  });
});
