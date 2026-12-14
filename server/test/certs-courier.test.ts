import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { canReceiveBills } from "@core/policy";
import { approveBlockers } from "@core/procedure";
import { seed } from "@core/seed";
import { overviewWords } from "@core/file-words";
import { originalsOwed } from "@core/originals";
import { leadWords } from "@core/workflow/act-words";
import { renderBi } from "@core/msg";

// An original health certificate sent to the importer by courier, outside the banks (run 29): the broker reads where it
// is as it signs, with the courier and tracking number, and the importer records it received (OD-83).

describe("original certificates by courier (OD-83)", () => {
  it("the broker reads the courier and tracking as it signs, until they are recorded received", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0398")!;
    const who = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
    COMMANDS.sendOriginals(st, who(s.exporter), s.id, "DHL", "1234567890");
    const coming = () => approveBlockers(st, s, who(s.broker!)).find((b) => b.code === "originals_coming");
    expect(coming()?.reason.en).toMatch(/^The original health certificate is on its way to .* by DHL, tracking number 1234567890, not recorded arrived yet$/);
    // the importer records them received, as it would the bills; the agent has no bill to issue its order against
    expect(canReceiveBills(st, s, who(s.importer))).toBe(true);
    const seen = new Set(st.notices);
    COMMANDS.receiveBills(st, who(s.importer), s.id);
    expect(s.originals?.receivedAt).toBeTruthy();
    expect(coming()).toBeUndefined();
    if (s.agent) expect(st.notices.some((n) => !seen.has(n) && n.org === s.agent)).toBe(false);
  });
  it("by road, sent with the truck: the truck named, never a courier's tracking number (run C6, 14 December)", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0398")!;
    s.mode = "land";
    const who = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
    COMMANDS.sendOriginals(st, who(s.exporter), s.id, "", "RYD 4471 KSA");
    const coming = approveBlockers(st, s, who(s.broker!)).find((b) => b.code === "originals_coming");
    expect(coming?.reason.en).toMatch(/, with the truck RYD 4471 KSA, not recorded arrived yet$/);
    expect(coming?.reason.ar).toContain("مع الشاحنة RYD 4471 KSA");
    // (the file's key facts say how they travel the same way: with the truck, never by courier)
    COMMANDS.receiveBills(st, who(s.importer), s.id);
    const fact = overviewWords(st, s, s.importer).originals;
    expect(fact?.en).toMatch(/^With the truck/);
    expect(fact?.ar).toMatch(/^مع الشاحنة/);
  });
  it("an original certificate sent with the bills: the delivery order is issued against one of the bills, never 'one of them' (run C7)", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0415")!;
    s.payment = "open";
    s.checklist.push({ ...st.shipments.find((x) => x.id === "SF-26-0398")!.checklist.find((i) => i.type === "HEALTH")!, owner: s.exporter });
    expect(originalsOwed(st, s)).toMatchObject({ bills: true, certs: ["HEALTH"], how: "courier" });
    const body = renderBi(leadWords(st, s, Date.parse("2026-10-20T09:00:00Z"), s.exporter).body!);
    expect(body.en).toContain("issues the delivery order against one of the bills.");
    expect(body.ar).toContain("مقابل أحد السندات");
    // (and once sent, the importer recording them reads the same)
    COMMANDS.sendOriginals(st, { org: s.exporter, person: Object.values(st.people).find((p) => p.org === s.exporter && !p.left)!.id }, s.id, "DHL", "1234567890");
    const rec = renderBi(leadWords(st, s, Date.parse("2026-10-20T09:00:00Z"), s.importer).body!);
    expect(rec.en).toMatch(/against one of the bills, /);
    expect(rec.ar).toContain("مقابل أحد السندات");
  });
});
