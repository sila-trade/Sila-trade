// The two notices the owner asked for (24 December; audit R3-1-012 and R3-V-002): the agent at arrival hears on the
// day the goods arrive that its delivery order is due, and a forwarder taken off a file hears that it went to another.
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const personOf = (org: string) => Object.values(st.people).find((p) => p.org === org)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

describe("a forwarder taken off a file is told", () => {
  it("the importer names another forwarder: the one it replaced hears it, the file named", () => {
    const s = st.shipments.find((x) => !x.cancelled && !!x.forwarder && !!st.orgs[x.forwarder]?.member && x.declaration.state === "not_ready")!;
    expect(s).toBeTruthy();
    const was = s.forwarder!;
    // (a second forwarder on Sila: the seed has one)
    const other = { ...st.orgs[was], id: "fwd-second", name: { en: "Second Forwarding Co.", ar: "شركة الشحن الثانية" }, short: { en: "Second Forwarding", ar: "الشحن الثانية" } };
    st.orgs[other.id] = other;
    const before = st.notices.filter((n) => n.org === was).length;
    COMMANDS.correctDetails(st, { org: s.importer, person: personOf(s.importer).id }, s.id, { forwarder: other.id });
    const told = st.notices.filter((n) => n.org === was).slice(0, st.notices.filter((n) => n.org === was).length - before);
    expect(told.map((n) => n.title.en).join(" | ")).toMatch(new RegExp(`gave the shipment to another forwarder.*${s.id}`));
  });
});

describe("the agent at arrival is told on the day the goods arrive", () => {
  it("its daily e-mail says the goods arrive today and the delivery order is due", () => {
    const s = st.shipments.find((x) => !x.cancelled && !!x.agent && x.agent !== x.importer && !!st.orgs[x.agent]?.member && Object.values(st.people).some((p) => p.org === x.agent)
      && x.checklist.some((i) => i.type === "DO"))!;
    expect(s).toBeTruthy();
    s.eta = "2026-10-01T06:00:00.000Z";
    COMMANDS.sendDigests(st, { org: "sila", person: "p-mariam" });
    const mail = st.mails.filter((m) => JSON.stringify(m).includes("Arriving today, the delivery order due") && JSON.stringify(m).includes(s.id));
    expect(mail.length).toBeGreaterThan(0);
  });
});
