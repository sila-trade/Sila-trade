import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { filingPackageWords } from "@core/broker-words";
import { checklistRowWords } from "@core/checklist-words";
import { entryMissing, entryProblem, voyagePlaces } from "@core/entry-rules";
import { dutyCard } from "@core/goods-card";
import { goodsWaitingWords } from "@core/goods-words";
import { resetEnv, setEnv } from "@core/env";
import { declineAskedWords, declinedWords, emailCorrectedWords, handOverAskWords, leftWords } from "@core/link-words";
import { reasonNow } from "@core/engine";
import { askedBriefWords, askedLine } from "@core/requests-words";
import { declarationCard } from "@core/declaration-card";
import { linesFor } from "@core/parties";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { Line, Org, State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Fixes from the by-hand runs of 5 November whose rule is in the core, each held here (docs/build/RUN-PLAN.md, D206,
// D207, D217, D232 to D236): what a party that declined reads, who another company sends documents for, what a weight
// certificate asks, the lines a supplier may name, a colleague who left, and a brokerage with nobody licensed.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const b = (en: string) => ({ en, ar: en });
const words = { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en };
const open = (more: Record<string, unknown> = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", ...more }) as string;
  const s = file(id);
  if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s.awaitingBroker), id);
  COMMANDS.appointBroker(st, imp, file(id).broker!, true, id);
  return id;
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("what a forwarder, line or agent reads once it declined (D206, D233, D234)", () => {
  it("the forwarder: it declined the booking, and the importer names another", () => {
    const id = open({ incoterm: "FOB Ningbo", forwarder: "wafra", codes: ["100630000000"] });
    const w = declinedWords(st, file(id), "forwarder");
    expect(w.title.en).toBe("You declined the booking");
    expect(w.sub.en).toMatch(new RegExp(`names another forwarder\\. Nothing more is needed from you on ${id}\\.$`));
    // the words its page shows once it declines are the same
    expect(declineAskedWords(st, file(id), "wafra")?.done).toEqual(w);
  });
  it("the line: it declined the file's bill by its name, and the supplier names the line that carries the goods", () => {
    const id = open();
    COMMANDS.askLine(st, supplier, id, "pearl");
    const w = declinedWords(st, file(id), "line");
    expect(w.title.en).toBe("You declined the sea waybill");
    expect(w.sub.en).toMatch(/^Ningbo.* has your reason and names the line that carries the goods\./);
  });
  it("the agent: it declined the delivery order, and the importer asks the agent that acts for the carrier", () => {
    const id = open();
    const w = declinedWords(st, file(id), "agent");
    expect(w.title.en).toBe("You declined the delivery order");
    expect(w.sub.en).toMatch(/^Gulf.* has your reason and asks the agent that acts for the carrier\./);
  });
});

describe("who sends another company's documents (D207)", () => {
  it("the supplier is asked about its forwarder; a forwarder or carrier about its agent", () => {
    const id = open({ incoterm: "FOB Ningbo", forwarder: "wafra", codes: ["100630000000"] });
    expect(handOverAskWords(file(id), "ningbo").en).toMatch(/such as your forwarder\?$/);
    expect(handOverAskWords(file(id), "wafra").en).toMatch(/such as your agent\?$/);
    expect(handOverAskWords({ ...file(id), suppliers: ["riyadh"] }, "riyadh").en, "a further supplier too (D250)").toMatch(/such as your forwarder\?$/);
  });
});

describe("a weight certificate weighs goods in bulk (D217)", () => {
  const line = (l: Partial<Line>) => ({ desc: b("Portland cement in bulk"), hs: "", qty: 0, unit: "t", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin: "OM", ...l }) as Line;
  const linesMissing = (type: "WEIGHT" | "PL", l: Partial<Line>) => entryMissing(type, { number: "W-1", lines: [line(l)] }).filter((k) => k.startsWith("lines.0."));
  it("asks each line's weight, net or gross, and no packages", () => {
    expect(linesMissing("WEIGHT", { netKg: 5_000_000 })).toEqual([]);
    expect(linesMissing("WEIGHT", { grossKg: 5_010_000 })).toEqual([]);
    expect(linesMissing("WEIGHT", {})).toEqual(["lines.0.netKg"]);
    expect(entryProblem("WEIGHT", { number: "W-1", lines: [line({ netKg: 5_000_000 })] }, (en) => en) ?? "").not.toMatch(/packages/);
  });
  it("a packing list still asks each line's packages and gross weight", () => {
    expect(linesMissing("PL", { netKg: 900 })).toEqual(expect.arrayContaining(["lines.0.packages", "lines.0.grossKg"]));
  });
});

describe("the lines a supplier may name for its transport document (D232)", () => {
  it("carriers abroad that carry the file's way; a line named for one mode is offered on that mode only", () => {
    const org = (id: string, extra: Partial<Org>) => ({ ...Object.values(st.orgs).find((o) => o.kind === "carrier")!, id, name: b(id), short: b(id), ...extra }) as Org;
    st.orgs["sea-only"] = org("sea-only", { country: "DE", modes: ["sea"] });
    st.orgs["any-mode"] = org("any-mode", { country: "DE", modes: undefined });
    st.orgs["at-home"] = org("at-home", { country: "KW", modes: undefined });
    const air = linesFor(st, { mode: "air" }).map((o) => o.id), sea = linesFor(st, { mode: "sea" }).map((o) => o.id);
    expect(air).not.toContain("sea-only");
    expect(sea).toContain("sea-only");
    expect(air).toContain("any-mode");
    expect([...air, ...sea]).not.toContain("at-home");
  });
});

describe("a colleague who left (D235)", () => {
  it("what was written stays, and one writes to someone else at the company", () => {
    expect(leftWords(b("Ali Al-Enezi"), b("Doha Port Clearance")).note.en)
      .toBe("Ali Al-Enezi no longer works at Doha Port Clearance. What you wrote to each other stays here; to write, choose someone at Doha Port Clearance above.");
  });
});

describe("a brokerage with nobody licensed (D236)", () => {
  // SF-26-0398: the declaration drafted, for the broker to approve (its documents as the seed fabricates them, all checked)
  beforeEach(() => { resetEnv(); setEnv({ sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });
  const plan = () => {
    const v = viewFor(st, "mirqab"), s = v.shipments.find((x) => x.id === "SF-26-0398")!;
    const p = Object.values(v.people).find((x) => x.org === "mirqab" && !x.left)!;
    const me = { ws: "broker", org: v.orgs.mirqab, person: p, actor: { org: "mirqab", person: p.id }, admin: true, licensed: false, st: v } as unknown as Parameters<typeof planFor>[1];
    return planFor(s, me, Date.parse(AT), words as never);
  };
  it("the step is to record a licence, not to send the declaration to a licensed broker", () => {
    for (const p of Object.values(st.people)) if (p.org === "mirqab") { delete p.licence; delete p.checking; }
    expect(plan().title).toBe("Record a broker licence on your team");
    expect(plan().primary).toMatchObject({ kind: "link", href: "/broker/team/" });
  });
  it("so too on a file ready to prepare, before the declaration is drafted (the case R18 found)", () => {
    for (const p of Object.values(st.people)) if (p.org === "mirqab") { delete p.licence; delete p.checking; }
    const s = st.shipments.find((x) => x.id === "SF-26-0398")!;
    s.declaration = { ...s.declaration, state: "not_ready" };
    expect(plan().title).toBe("Record a broker licence on your team");
  });
  it("one recorded and with Sila to check: waiting for that check", () => {
    const people = Object.values(st.people).filter((p) => p.org === "mirqab");
    for (const p of people) { delete p.licence; delete p.checking; }
    people[0].licence = "CB-2026-000001"; people[0].checking = AT;
    expect(plan().title).toMatch(/^Waiting for Sila to check .* broker licence$/);
  });
});

describe("a finished file's documents and goods (D201 to D203)", () => {
  // the seed's SF-26-0377 (Gulf Horizon, its declaration approved) and SF-26-0412 (open, its supplier's invoice to come)
  beforeEach(() => { resetEnv(); setEnv({ sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });
  const gulf = () => actor("gulf");
  it("a declared file's documents say nothing of being sent on; a live file's still do (D201)", () => {
    const done = file("SF-26-0377"), live = file("SF-26-0412");
    expect(done.checklist.filter((i) => i.doc).map((i) => checklistRowWords(st, done, i, gulf()).seenBy)).toEqual(done.checklist.filter((i) => i.doc).map(() => undefined));
    expect(live.checklist.filter((i) => i.doc && i.state !== "to_submit").some((i) => !!checklistRowWords(st, live, i, gulf()).seenBy)).toBe(true);
  });
  it("once the declaration is approved, nothing is left to confirm of the codes (D202)", () => {
    const done = file("SF-26-0377");
    delete done.codes;
    expect(dutyCard(st, done, "gulf", "trade").codes).toBeUndefined();
    expect(dutyCard(st, done, "mirqab", "broker").codes).toBeUndefined();
    done.declaration.state = "draft";
    expect(dutyCard(st, done, "gulf", "trade").codes).toEqual({ byBroker: true });
  });
  it("the invoice's due day is said only once the dates set it (D203)", () => {
    setEnv({ fabricate: false });
    const id = open();
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    delete inv.dueAt;
    expect(goodsWaitingWords(st, file(id)).sub.en).not.toMatch(/due/);
    expect(goodsWaitingWords(st, file(id)).sub.ar).not.toMatch(/الموعد|يُستحق|موعد/);
    inv.dueAt = "2026-10-20T09:00:00.000Z";
    expect(goodsWaitingWords(st, file(id)).sub.en).toMatch(/, due 20 Oct 2026\.$/);
  });
});

describe("a list of owed documents with one customs asked for (D256, R19 on Test)", () => {
  it("brackets the asker, never running it into the next document", () => {
    const id = open();
    // the supplier's order accepted and its proforma in: its shipping documents are asked, none sent yet
    const pi = file(id).checklist.find((i) => i.type === "PROFORMA");
    if (pi && !pi.doc) COMMANDS.submitDocument(st, supplier, id, pi.key, { name: "pi.pdf", size: 1000, sha256: "c".repeat(64) }, "link", undefined, { number: "PI-1", currency: "USD", total: 100 });
    // its invoice in and sent to customs, as R19's were: the file reaches the post
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    COMMANDS.submitDocument(st, supplier, id, inv.key, { name: "inv.pdf", size: 1000, sha256: "d".repeat(64) }, "link", undefined,
      { number: "INV-1", currency: "USD", total: 100, incoterm: "CIF Shuwaikh", marks: "GULF / KUWAIT", lines: [{ desc: b("LED lamps"), hs: "940542000000", qty: 10, unit: "pcs", unitPrice: 10, value: 100, netKg: 5, grossKg: 6, packages: 1, origin: "CN" }] });
    COMMANDS.releaseDocuments(st, imp, id, ["kgac", "mirqab"], file(id).checklist.filter((i) => i.doc).map((i) => i.doc!));
    COMMANDS.askQuestion(st, actor("kgac"), id, { en: "The export declaration", ar: "بيان التصدير" }, "EXPORTDECL");
    const asked = file(id).checklist.find((i) => i.type === "EXPORTDECL" && !!i.question)!;
    if (asked.owner !== "ningbo") COMMANDS.passOn(st, imp, id, [asked.key]);
    const body = (lang: "en" | "ar") => {
      const v = viewFor(st, "gulf"), s = v.shipments.find((x) => x.id === id)!;
      const me = { ws: "trade", org: v.orgs.gulf, person: v.people["p-fatima"], actor: imp, admin: true, licensed: false, st: v } as unknown as Parameters<typeof planFor>[1];
      return planFor(s, me, Date.parse(AT), (lang === "en" ? words : { L: (x: { ar: string }) => x.ar, lang: "ar", tx: (_e: string, a: string) => a }) as never).body ?? "";
    };
    const en = body("en");
    expect(en).toMatch(/export declaration \(asked by [^)]+\)/);
    expect(en).not.toMatch(/asked by [^.()]* and /);
    expect(body("ar")).toMatch(/بيان التصدير \(بطلب من [^)]+\)/);
    // the supplier sends it: the importer's step is to send it to customs, which answers the request (D258), not a
    // question to answer in words
    COMMANDS.submitDocument(st, supplier, id, asked.key, { name: "ed.pdf", size: 1000, sha256: "e".repeat(64) }, "link", undefined, { number: "ED-1", date: AT });
    const step = () => {
      const v = viewFor(st, "gulf"), s = v.shipments.find((x) => x.id === id)!;
      const me = { ws: "trade", org: v.orgs.gulf, person: v.people["p-fatima"], actor: imp, admin: true, licensed: false, st: v } as unknown as Parameters<typeof planFor>[1];
      return planFor(s, me, Date.parse(AT), words as never);
    };
    expect(step().title).not.toMatch(/asks a question/);
    expect(step().primary?.kind).toBe("send");
    expect(step().title).toMatch(/export declaration/i);
    // sent, it answers customs' request
    COMMANDS.releaseDocuments(st, imp, id, ["kgac"], [file(id).checklist.find((i) => i.key === asked.key)!.doc!]);
    expect(file(id).customs.questions.find((q) => q.id === asked.question)!.state).not.toBe("open");
  });

  it("the filing package of one signed document says it in the singular (R20 on Test, the broker's sheet)", () => {
    const s = st.shipments[0];
    expect(filingPackageWords(s, { attached: 1, passed: 1, toNote: 0 }).sub.en).toBe("One PDF to attach in the customs system: the check report, the values and the signed document.");
    expect(filingPackageWords(s, { attached: 3, passed: 3, toNote: 0 }).sub.en).toBe("One PDF to attach in the customs system: the check report, the values and the 3 signed documents.");
    expect(filingPackageWords(s, { attached: 1, passed: 1, toNote: 0 }).sub.ar).toBe("ملف PDF واحد يُرفق في النظام الجمركي: تقرير الفحص والقيم والمستند الموقّع.");
    expect(filingPackageWords(s, { attached: 3, passed: 3, toNote: 0 }).sub.ar).toBe("ملف PDF واحد يُرفق في النظام الجمركي: تقرير الفحص والقيم والمستندات الموقّعة (3).");
  });

  it("the history of a file sent to customs before arrival says it goes starting with the supplier's invoice, not as if it were in (R20 on Test)", () => {
    const id = open();
    const ev = file(id).events.find((e) => /^To customs before arrival/.test(e.action.en))!;
    expect(ev.action.en).toBe("To customs before arrival (Shuwaikh Port), starting with the supplier's invoice");
  });

  it("a new version of a document the broker and customs had: the importer reads that they have the earlier version, which this replaces (R21 on Test, D269)", () => {
    const id = open();
    const pi = file(id).checklist.find((i) => i.type === "PROFORMA");
    if (pi && !pi.doc) COMMANDS.submitDocument(st, supplier, id, pi.key, { name: "pi.pdf", size: 1000, sha256: "c".repeat(64) }, "link", undefined, { number: "PI-1", currency: "USD", total: 100 });
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    const lines = [{ desc: b("LED lamps"), hs: "940542000000", qty: 10, unit: "pcs", unitPrice: 10, value: 100, netKg: 5, grossKg: 6, packages: 1, origin: "CN" }];
    COMMANDS.submitDocument(st, supplier, id, inv.key, { name: "inv.pdf", size: 1000, sha256: "d".repeat(64) }, "link", undefined, { number: "INV-1", currency: "USD", total: 100, incoterm: "CIF Shuwaikh", marks: "GULF / KUWAIT", lines });
    COMMANDS.releaseDocuments(st, imp, id, ["kgac", "mirqab"], file(id).checklist.filter((i) => i.doc).map((i) => i.doc!));
    COMMANDS.submitDocument(st, supplier, id, inv.key, { name: "inv2.pdf", size: 1000, sha256: "f".repeat(64) }, "link", undefined, { number: "INV-1", currency: "USD", total: 100, incoterm: "CIF Shuwaikh", marks: "GULF / KUWAIT / 2", lines });
    const v = viewFor(st, "gulf"), s = v.shipments.find((x) => x.id === id)!;
    const me = { ws: "trade", org: v.orgs.gulf, person: v.people["p-fatima"], actor: imp, admin: true, licensed: false, st: v } as unknown as Parameters<typeof planFor>[1];
    const step = planFor(s, me, Date.parse(AT), words as never);
    expect(step.primary?.kind).toBe("send");
    expect(step.body).toMatch(/ha(ve|s) the earlier version, which this replaces\./);
    expect(step.body).not.toMatch(/needs? it for this shipment/);
  });

  it("a corrected document sent again of the sender's own accord: the old reason it was returned for no longer shows (R21 on Test, D268)", () => {
    const why = { en: "The commercial invoice states 4,860 kg and the CMR states 4,980 kg.", ar: "x" };
    expect(reasonNow({ key: "k", type: "CMR", state: "needs_correction", reason: why } as never)).toEqual(why);
    expect(reasonNow({ key: "k", type: "CMR", state: "checked", reason: why } as never)).toBeUndefined();
    expect(reasonNow({ key: "k", type: "EXPORTDECL", state: "to_submit", addedBy: "customs", reason: why } as never)).toEqual(why);
  });
});

describe("the voyage an insurance certificate covers, matched to Sila's places as Autofill reads it (W3)", () => {
  // (on Test, SF-26-01160: the certificate read "Shenzhen (Yantian), China (CNYTN)" to "Shuwaikh Port, Kuwait (KWSWK)",
  // but only a transport document's places were matched, and its signature waited on both picked from the list by hand)
  const sea = { origin: { country: "CN" }, mode: "sea" } as never, air = { origin: { country: "CN", from: "HK" }, mode: "air" } as never;
  it("an insurance certificate or policy has its voyage matched, as a transport document has its places", () => {
    for (const t of ["INSCERT", "INSPOL", "SWB", "BL"] as const) expect(voyagePlaces(t, sea), t).toEqual({ from: "CN", air: false });
    // (by air, its places are airports, and where the goods leave from is the file's own)
    expect(voyagePlaces("INSCERT", air)).toEqual({ from: "HK", air: true });
    expect(voyagePlaces("AWB", air)?.air).toBe(true);
  });
  it("a document that names no voyage is left as read", () => {
    for (const t of ["INV", "PL", "COO", "SETTLE"] as const) expect(voyagePlaces(t, sea), t).toBeUndefined();
    expect(voyagePlaces("INSCERT", undefined)).toBeUndefined();
  });
});

describe("a shipment asked of a broker after it sailed or arrived (W4)", () => {
  // the request read "arrives 7 Nov 2026" on the day the goods arrived, where the file's header said "Arrived"
  const x = { id: "SF-1", importer: "gulf", exporter: "ningbo", goods: b("Tiles"), mode: "sea" as const, post: "shuwaikh", etd: "2026-09-20T00:00:00.000Z", eta: "2026-10-01T00:00:00.000Z" };
  it("reads the arrival as done from its day, in both languages", () => {
    expect(askedLine(st, x, true).en).toContain("arrived 1 Oct 2026");
    expect(askedLine(st, x, true).ar).toContain("وصلت");
    expect(askedBriefWords(st, x).dates.en).toBe("Left 20 Sept 2026 · arrived 1 Oct 2026");
  });
  it("and as to come before it", () => {
    const later = { ...x, etd: "2026-10-05T00:00:00.000Z", eta: "2026-10-20T00:00:00.000Z" };
    expect(askedLine(st, later, true).en).toContain("arrives 20 Oct 2026");
    expect(askedBriefWords(st, later).dates.en).toBe("Leaves 5 Oct 2026 · arrives 20 Oct 2026");
  });
});

describe("a check the broker's sheet notes says what it found (W4)", () => {
  // the sheet listed "Transport references are well formed" with a warning mark and nothing else: the name of the check
  // read as passed, and what it found (a container's check digit) was nowhere on the sheet
  it("carries the finding under the check's name", () => {
    const id = open();
    const s = file(id);
    s.checks = [...s.checks.filter((c) => c.key !== "references"), { key: "references", state: "warn", label: b("Transport references are well formed"),
      detail: b("Container ASLU2611612 on the bill of lading: its check digit should be 4"), docs: [] }];
    const n = declarationCard(st, s, actor(s.broker!)).notes.find((x) => x.key === "references");
    expect(n?.found.en).toBe("Container ASLU2611612 on the bill of lading: its check digit should be 4");
    expect(declarationCard(st, s, actor(s.broker!)).notes.every((x) => x.state !== "pass")).toBe(true);
  });
});

describe("an option card says whether it is the one chosen (W4)", () => {
  // the wizard's and the forms' option cards were buttons styled as picked, with nothing to tell a screen reader which
  it("every button styled as a choice carries aria-pressed", () => {
    const dir = path.resolve(import.meta.dirname, "../../web/src/components/sila");
    const bare = fs.readdirSync(dir).filter((f) => f.endsWith(".tsx")).flatMap((f) => {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      return [...src.matchAll(/<button\b(?:[^<]|=>)*?className=\{choice\(/g)].filter((m) => !m[0].includes("aria-pressed")).map((m) => `${f}:${src.slice(0, m.index).split("\n").length}`);
    });
    expect(bare).toEqual([]);
  });
});

describe("a supplier's e-mail corrected while its order waits (W5)", () => {
  // the order went again to the new address by itself, yet the card offered "Send the request again", which would have
  // asked a supplier that hadn't accepted the order yet for its proforma
  it("says the order went again, and offers nothing more to send", () => {
    const id = open({ exporter: "ningbo", payment: "open" });
    const s = file(id);
    expect(emailCorrectedWords(s, s.exporter!)?.en).toBe("The order went to the new address.");
    expect(emailCorrectedWords(s, "someone-else")).toBeUndefined();
  });
});

describe("the same invoice sent twice (W5)", () => {
  // the supplier sent its corrected invoice a second time, the very file with the same details: Sila took it as a third
  // version and told everyone of it
  it("refuses the very version already in, and takes a corrected file or corrected details", () => {
    const id = open();
    const pi = file(id).checklist.find((i) => i.type === "PROFORMA");
    if (pi && !pi.doc) COMMANDS.submitDocument(st, supplier, id, pi.key, { name: "pi.pdf", size: 1000, sha256: "c".repeat(64) }, "link", undefined, { number: "PI-1", currency: "USD", total: 100 });
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    const said = (total: number) => ({ number: "INV-1", currency: "USD", total, incoterm: "CIF Shuwaikh", marks: "GULF / KUWAIT", date: AT,
      lines: [{ desc: b("LED lamps"), hs: "940542000000", qty: 10, unit: "pcs", unitPrice: total / 10, value: total, netKg: 5, grossKg: 6, packages: 1, origin: "CN" }] });
    const send = (sha: string, total: number) => COMMANDS.submitDocument(st, supplier, id, inv.key, { name: "inv.pdf", size: 1000, sha256: sha.repeat(64) }, "link", undefined, said(total) as never);
    send("d", 100);
    const first = file(id).checklist.find((i) => i.key === inv.key)!.doc!;
    expect(() => send("d", 100)).toThrow(/the version already in/);
    expect(file(id).checklist.find((i) => i.key === inv.key)!.doc).toBe(first);
    // the same file with its details corrected, and a corrected file, are new versions
    send("d", 120);
    send("f", 120);
    expect(st.docs[file(id).checklist.find((i) => i.key === inv.key)!.doc!].version).toBe(3);
  });
});
