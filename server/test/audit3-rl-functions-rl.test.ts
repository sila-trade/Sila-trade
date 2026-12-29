import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { briefOf } from "@core/brief";
import { briefPage } from "@core/brief-page";
import { exportCard } from "@core/customs-card";
import { endingOf } from "@core/ending";
import { resetEnv, setEnv } from "@core/env";
import { lineReference } from "@core/kb";
import { INSTRUMENT } from "@core/law";
import { LIBRARY } from "@core/library";
import { lineCard } from "@core/library-page";
import { lookupPage } from "@core/lookup";
import { agencySees, customsSees } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { wcoDataset } from "@core/wco";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Audit 3, RL: the functions of docs/audit/3/functions-91.csv whose agent is RL (FUN-016: no suite ran them as their
// party), each run here as the party that uses it, on the demo's state in memory, with the party next to it refused
// where the act is one party's. Every test passes on the audited commit: they belong in the core lane (server/test/),
// each beside the file named in its describe.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const P = (org: string, person: string) => ({ org, person });
const imp = P("gulf", "p-fatima"), seller = P("ningbo", "p-chen"), broker = P("mirqab", "p-khalid");
const officer = P("kgac", "p-enezi"), headShuwaikh = P("kgac", "p-fahad"), headShuaiba = P("kgac", "p-shuaiba");
const pafnInspector = P("pafn", "p-ahmad"), pai = P("pai", "p-sara");
const code = (fn: () => unknown) => { try { fn(); return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

describe("F1-IMP-017 the importer gives its customs code (settings; account-rules.test.ts)", () => {
  it("the importer's own person sets it; a broker or customs can't, and nobody sets another company's", () => {
    expect(code(() => COMMANDS.setCustomsCode(st, imp, "4410287"))).toBe("ok");
    // (a verified company's code waits on Sila's reviewer: audit KON-01)
    expect(st.verifications.find((x) => x.org === "gulf" && x.state === "pending_review")?.pending?.find((c) => c.key === "customsCode")?.now).toBe("4410287");
    expect(code(() => COMMANDS.setCustomsCode(st, broker, "4410288"))).toBe("not_yours");
    expect(code(() => COMMANDS.setCustomsCode(st, officer, "4410288"))).toBe("not_yours");
    // (a supplier abroad has no code at Kuwait customs to give, and never sets the importer's: FD-118)
    expect(code(() => COMMANDS.setCustomsCode(st, seller, "4410289"))).toBe("not_yours");
    expect(st.verifications.find((x) => x.org === "gulf" && x.state === "pending_review")?.pending?.find((c) => c.key === "customsCode")?.now).toBe("4410287");
  });
});

describe("F1-BRK-012 the broker confirms the HS codes against the tariff (journeys.test.ts)", () => {
  it("the file's broker confirms them; the importer is refused", () => {
    const s = file("SF-26-0412");
    delete (s as { codes?: unknown }).codes;
    expect(code(() => COMMANDS.confirmCodes(st, imp, s.id))).toBe("not_the_broker");
    expect(code(() => COMMANDS.confirmCodes(st, broker, s.id))).toBe("ok");
    expect(file(s.id).codes?.by).toBe("p-khalid");
  });
});

describe("F1-BRK-016 / F1-WEB-007 the declaration's data on the WCO Data Model (wco-data.test.ts)", () => {
  it("the broker's filed file gives a dataset with its declaration, its parties and an item per line", () => {
    const s = file("SF-26-0377");
    const v = viewFor(st, "mirqab");
    const d = wcoDataset(v, v.shipments.find((x) => x.id === s.id)!) as unknown as Record<string, unknown>;
    const text = JSON.stringify(d);
    expect(text).toContain(s.id);
    expect(text).toContain(s.lines[0].hs.slice(0, 6));
  });
});

describe("F1-BRK-023 after the filing: the broker and customs record what the customs system shows (after-filing.test.ts)", () => {
  it("with what follows the filing on, the broker records the examination, an officer the release; the importer is refused", () => {
    setEnv({ afterFiling: true });
    const s = file("SF-26-0377");
    expect(code(() => COMMANDS.recordAfterFiling(st, imp, s.id, "examination", { result: "matches" }))).toBe("not_yours");
    expect(code(() => COMMANDS.recordAfterFiling(st, broker, s.id, "examination", { result: "matches" }))).toBe("ok");
    expect(file(s.id).declaration.examination?.result).toBe("matches");
    expect(code(() => COMMANDS.recordAfterFiling(st, officer, s.id, "release", { ref: "REL-26-0001" }))).toBe("ok");
    expect(file(s.id).declaration.release?.ref).toBe("REL-26-0001");
  });
});

describe("F1-BRK-026 the broker tracks a body's step after the filing, with its reference (ending.test.ts)", () => {
  it("the importer or the broker records a step the file shows; the supplier is refused", () => {
    setEnv({ afterFiling: true });
    const s = file("SF-26-0377");
    const step = endingOf(st, s).find((x) => x.state !== "done" && !x.says && x.id !== "delivered" && x.id !== "free" && code(() => COMMANDS.recordStep(structuredClone(st), broker, s.id, x.id, { ref: "REF-1" })) === "ok");
    expect(step, "a step the broker can record on a filed file").toBeDefined();
    expect(code(() => COMMANDS.recordStep(st, seller, s.id, step!.id, { ref: "REF-1" }))).toBe("not_yours");
    expect(code(() => COMMANDS.recordStep(st, broker, s.id, step!.id, { ref: "REF-1" }))).toBe("ok");
    expect(file(s.id).after?.[step!.id]?.ref).toBe("REF-1");
  });
});

describe("F1-CUS-006 customs looks a shipment up by each of its numbers (lookup-refs.test.ts)", () => {
  it("by the bill, the container, the invoice and the declaration's number, on the files sent to customs", () => {
    const s = file("SF-26-0377");
    const visible = st.shipments.filter((x) => customsSees(st, officer, x));
    expect(visible.map((x) => x.id)).toContain(s.id);
    for (const q of [s.refs.bl, s.refs.container?.split(",")[0], s.refs.invoice, s.declaration.tempNo].filter(Boolean) as string[])
      expect(lookupPage(st, visible, q, false)?.data.files, q).toContain(s.id);
    // (a file customs isn't sent: the importer's SF-26-0409 is not shared)
    const hidden = file("SF-26-0409");
    expect(customsSees(st, officer, hidden)).toBe(false);
    expect(lookupPage(st, visible, hidden.refs.invoice ?? hidden.id, false)?.data.files ?? []).not.toContain(hidden.id);
  });
});

describe("F1-CUS-011 / F1-CUS-009 the post's notice period, and tomorrow's arrivals by e-mail (reach.test.ts)", () => {
  it("the head of Shuwaikh sets its notice; an officer and another post's head are refused; the post's open files keep to it", () => {
    expect(code(() => COMMANDS.setPostConfig(st, officer, "shuwaikh", { notice: 5 }))).toBe("not_head");
    expect(code(() => COMMANDS.setPostConfig(st, headShuaiba, "shuwaikh", { notice: 5 }))).toBe("not_head");
    expect(code(() => COMMANDS.setPostConfig(st, headShuwaikh, "shuwaikh", { notice: 5 }))).toBe("ok");
    expect(st.posts.shuwaikh.notice).toBe(5);
    expect(file("SF-26-0412").postNotice).toBe(5);
  });
  it("an officer who turns the arrivals on gets the post's files arriving within its notice in the day's e-mail", () => {
    COMMANDS.setPostConfig(st, headShuwaikh, "shuwaikh", { notice: 10 });
    COMMANDS.setDigest(st, officer, true, "arrivals");
    expect(st.people["p-enezi"].digest).toBe(true);
    const before = st.mails.length;
    COMMANDS.sendDigests(st, officer);
    const mine = st.mails.slice(0, st.mails.length - before).filter((m) => m.person === "p-enezi");
    expect(mine.length).toBe(1);
    expect(JSON.stringify(mine[0].lines)).toMatch(/Shuwaikh/);
  });
});

describe("F1-CUS-010 / F1-CUS-021 the monthly integrity brief and the post's numbers (brief.test.ts)", () => {
  it("the head of a post reads its figures over the files sent to it, and Sila keeps the month's brief", () => {
    const files = st.shipments.filter((s) => s.post === "shuwaikh" && customsSees(st, headShuwaikh, s));
    expect(files.length).toBeGreaterThan(0);
    const now = Date.parse(AT), page = briefPage(st, files, now);
    expect(page.data.g.files).toBe(files.length);
    expect(page.data.g.caught).toBe(Object.values(page.data.g.problems).reduce((a, n) => a + n, 0));
    const id = COMMANDS.recordBrief(st, null, "shuwaikh", "2026-09", briefOf(st, files, now), { sha256: "a".repeat(64), size: 1000, pages: 2 });
    expect(typeof id).toBe("string");
    expect(JSON.stringify(st)).toContain(id);
  });
});

describe("F1-CUS-012 every view of the pack logged, never shown to the trader (audit 228 KGV-01)", () => {
  it("an officer's opening is logged on the file, and no party's view of it but customs' carries the log", () => {
    const s = file("SF-26-0377");
    const n = s.customs.views.length;
    expect(code(() => COMMANDS.viewPack(st, officer, s.id))).toBe("ok");
    expect(file(s.id).customs.views.length).toBe(n + 1);
    expect(file(s.id).customs.views.at(-1)?.by).toBe("p-enezi");
    // (every party but customs and Sila's operators: the log isn't in its view of the file)
    const seen = Object.values(st.orgs).filter((o) => o.kind !== "customs" && o.kind !== "operator" && o.kind !== "agency")
      .filter((o) => (viewFor(st, o.id).shipments.find((x) => x.id === s.id)?.customs.views.length ?? 0) > 0).map((o) => o.id);
    expect(seen).toEqual([]);
    // (the file the importer didn't send can't be opened by customs)
    expect(code(() => COMMANDS.viewPack(st, officer, "SF-26-0409"))).toBe("not_sent");
  });
});

describe("F1-CUS-018 the release stays customs': Sila records it with its reference (release.test.ts)", () => {
  it("the importer records customs' release of filed, arrived goods with the reference; the supplier is refused", () => {
    const s = file("SF-26-0377");
    expect(code(() => COMMANDS.recordRelease(st, seller, s.id, { ref: "REL-77" }))).not.toBe("ok");
    expect(code(() => COMMANDS.recordRelease(st, imp, s.id, { ref: "REL-77" }))).toBe("ok");
    expect(file(s.id).declaration.release).toMatchObject({ ref: "REL-77", by: "p-fatima", org: "gulf" });
  });
});

describe("F1-CUS-019 customs compares the invoice with the export declaration (export-decl.test.ts)", () => {
  it("SF-26-0416's export declaration states a higher unit price than the invoice: the card says it differs, line by line", () => {
    const c = exportCard(viewFor(st, "kgac"), file("SF-26-0416"), "customs");
    expect(c.data.gaps).toBeTruthy();
    expect(c.badge?.words.en).toBe("Differs from the invoice");
    expect(c.lines.some((l) => l.under)).toBe(true);
  });
});

describe("F1-CUS-022 customs sees the law and the rules behind each requirement (law-corpus.test.ts)", () => {
  it("a food line's card lists its requirements, each with a citation to an instrument Sila registers", () => {
    const r = lineReference("100630000000", "2026-10-01")!;
    expect(r).toBeDefined();
    const card = lineCard(r);
    const reqs = JSON.stringify(card).match(/"cite":\[[^\]]*\]/g) ?? [];
    expect(reqs.length).toBeGreaterThan(0);
    const laws = [...JSON.stringify(card).matchAll(/"law":"([^"]+)"/g)].map((m) => m[1]);
    expect(laws.length).toBeGreaterThan(0);
    expect(laws.filter((l) => !INSTRUMENT[l])).toEqual([]);
    expect(card.released.value.en).toMatch(/Food|PAFN/);
  });
});

describe("F1-BRK-027 the document library: every type, what it is, who issues it (library.test.ts)", () => {
  it("every document type in the library says, in both languages, its name and what it is", () => {
    expect(LIBRARY.length).toBeGreaterThan(30);
    const bad = LIBRARY.filter((e) => !e.name.en || !e.name.ar || !e.desc.en || !e.desc.ar).map((e) => e.type);
    expect(bad).toEqual([]);
    expect(new Set(LIBRARY.map((e) => e.type)).size).toBe(LIBRARY.length);
  });
  it("the file's broker adds a document of a library type to its file; a broker not on the file can't", () => {
    const s = file("SF-26-0412"), n = s.docs.length;
    expect(code(() => COMMANDS.addDocument(st, P("bahar", "p-ali"), s.id, "OTHER", { name: "note.pdf", size: 1000 }, { number: "NOTE-1" } as never))).not.toBe("ok");
    expect(code(() => COMMANDS.addDocument(st, broker, s.id, "OTHER", { name: "note.pdf", size: 1000 }, { number: "NOTE-1" } as never))).toBe("ok");
    expect(file(s.id).docs.length).toBe(n + 1);
  });
});

describe("F1-AGY-001 to 007, 010 and AUT-003 an agency's desk as the agency (agency-desks.test.ts)", () => {
  beforeEach(() => { setEnv({ agencyDesks: { pafn: "act", pai: "preview" } }); });
  const F = "SF-26-0389";
  it("AGY-001: PAFN opens a file its goods are for, logged; PAI, whose goods they aren't, is refused", () => {
    const n = file(F).agencies?.pafn?.views.length ?? 0;
    expect(code(() => COMMANDS.viewAgencyFile(st, pafnInspector, F))).toBe("ok");
    expect(file(F).agencies!.pafn.views.length).toBe(n + 1);
    expect(code(() => COMMANDS.viewAgencyFile(st, pai, F))).toBe("not_visible");
  });
  it("AGY-002: PAFN marks the documents checked and plans the inspection with its day and place; customs can't", () => {
    expect(code(() => COMMANDS.markAgencyChecked(st, officer, F))).not.toBe("ok");
    expect(code(() => COMMANDS.markAgencyChecked(st, pafnInspector, F))).toBe("ok");
    expect(file(F).agencies!.pafn.checked?.by).toBe("p-ahmad");
    expect(code(() => COMMANDS.planAgency(st, pafnInspector, F, "sample", { on: "2026-10-03T09:00:00.000Z", place: { en: "Nuwaiseeb yard", ar: "ساحة النويصيب" } }))).toBe("ok");
    expect(file(F).agencies!.pafn.plan?.path).toBe("sample");
    expect(file(F).agencies!.pafn.booked?.place.en).toBe("Nuwaiseeb yard");
  });
  it("AGY-003 and 004: PAFN records a sample, its results and the outcome with its reference", async () => {
    const { deskWork } = await import("@core/conformity");
    COMMANDS.planAgency(st, pafnInspector, F, "sample", { on: "2026-10-01T09:00:00.000Z", place: { en: "Nuwaiseeb yard", ar: "ساحة النويصيب" } });
    expect(code(() => COMMANDS.recordSample(st, pafnInspector, F, { line: 0, batch: "B-1", qty: "3 x 1 kg", seal: "S-1", drawnBy: "p-ahmad", on: AT, lab: "PAFN laboratory" }))).toBe("ok");
    const w = deskWork(st, file(F), st.orgs.pafn);
    expect(code(() => COMMANDS.recordResults(st, pafnInspector, F, 1, "LAB-1", AT, w.samples[0].tests.map((t) => ({ test: t.test.en, pass: true }))))).toBe("ok");
    expect(file(F).agencies!.pafn.results?.length).toBeGreaterThan(0);
    expect(code(() => COMMANDS.recordOutcome(st, pafnInspector, F, "released", "PAFN-REL-1"))).toBe("ok");
    expect(file(F).agencies!.pafn.outcome).toMatchObject({ kind: "released", ref: "PAFN-REL-1" });
  });
  it("AGY-006: PAFN asks the importer a question and a document; the desk in preview (PAI) may not", () => {
    const q = file(F).customs.questions.length;
    expect(code(() => COMMANDS.askQuestion(st, pafnInspector, F, { en: "Which cold store?", ar: "أي مخزن مبرد؟" }))).toBe("ok");
    expect(file(F).customs.questions.length).toBe(q + 1);
    expect(file(F).customs.questions.at(-1)?.org).toBe("pafn");
    expect(code(() => COMMANDS.askDocuments(st, pafnInspector, F, [{ type: "HEALTH", text: { en: "The stamp is unreadable", ar: "الختم غير مقروء" } }]))).toBe("ok");
    expect(code(() => COMMANDS.askQuestion(st, pai, "SF-26-0416", { en: "Which lot?", ar: "أي دفعة؟" }))).toBe("view_only");
  });
  it("AGY-010: the agency looks a number up among the files sent to it", () => {
    const s = file(F), visible = st.shipments.filter((x) => agencySees(st, pafnInspector, x));
    expect(visible.map((x) => x.id)).toContain(F);
    expect(lookupPage(st, visible, s.refs.invoice ?? s.id, true)?.data.files).toContain(F);
    expect(lookupPage(st, visible, "SF-26-0353", true)?.data.files ?? []).not.toContain("SF-26-0353");
  });
  it("AUT-003: goods corrected to ones no longer PAFN's: the file leaves PAFN's desk", () => {
    expect(agencySees(st, pafnInspector, file(F))).toBe(true);
    const told = st.notices.filter((n) => n.org === "pafn").length;
    const r = code(() => COMMANDS.correctDetails(st, P("dhow", "p-saud"), F, { codes: file(F).lines.map(() => "940542000000") }));
    expect(r).toBe("ok");
    expect(agencySees(st, pafnInspector, file(F))).toBe(false);
    // (told once)
    expect(st.notices.filter((n) => n.org === "pafn").length).toBe(told + 1);
  });
});
