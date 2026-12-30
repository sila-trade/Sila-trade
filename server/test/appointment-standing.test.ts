import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { APPOINTMENT } from "@core/ui-words";
import { COMMANDS } from "@core/actions";
import { isOpen } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { checklistRowWords } from "@core/checklist-words";
import { docDetailsWords } from "@core/doc-words";
import { currentDocs, inForce, releasePlan, viewFor } from "@core/view";
import { addsFor } from "@core/procedure";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A broker's appointment is the importer's, signed once: the owner's authorisation for the customs procedures of every
// shipment it gives that broker (GCC Common Customs Law Arts. 110–111), until either ends it, with no period of Sila's.
// No appointment per shipment (the owner, 7 November): an importer works with several brokers, each file with whichever
// it chooses, and each file the broker takes holds a copy of the appointment in force.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-mona" };
const sahara = { org: "sahara", person: "p-hamad" };
const FILE = { mode: "sea" as const, country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], payment: "open" as const, billKind: "swb" as const, share: false };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const appointment = (id: string) => file(id).checklist.find((i) => i.type === "MANDATE")!;
const code = (f: () => unknown) => { try { f(); } catch (e) { return (e as { code?: string }).code; } return undefined; };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("a broker's appointment, signed once for every shipment", () => {
  it("runs until ended: no end date, and an old end date ends nothing", () => {
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    expect(m.until).toBeUndefined();
    m.until = "2020-01-01T00:00:00.000Z";
    expect(inForce(st, "gulf", "mirqab")).toBe(true);
    COMMANDS.remindDue(st, { org: "sila", person: "p-mariam" });
    expect(m.state).toBe("active");
  });

  it("a file given to the importer's broker holds its appointment in force once the broker accepts: nothing is signed for the shipment", () => {
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    const a = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    // the broker accepts the shipment first: until then the file is the importer's
    expect(file(a).broker).toBeUndefined();
    expect(file(a)).toMatchObject({ awaitingBroker: "mirqab" });
    COMMANDS.acceptShipment(st, broker, a);
    expect(file(a).broker).toBe("mirqab");
    expect(isOpen(appointment(a))).toBe(false);
    const doc = st.docs[appointment(a).doc!];
    expect(doc).toMatchObject({ type: "MANDATE", shipment: a, holder: "mirqab", issuer: "gulf", number: m.id, date: m.signed!.at });
    // the importer's row reads the appointment's own signature, and nothing is left to sign
    expect(checklistRowWords(st, file(a), appointment(a), imp).status?.en).toMatch(/^Signed /);
    // another shipment: its own copy of the same appointment
    const b = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.acceptShipment(st, broker, b);
    expect(appointment(b).state).toBe("checked");
    expect(appointment(b).doc).not.toBe(appointment(a).doc);
    expect(st.docs[appointment(b).doc!]).toMatchObject({ shipment: b, number: m.id });
    // its signer, on the copy's details
    expect(docDetailsWords(st, doc).signature.en).toBe(`Signed and sent by ${st.people["p-fatima"].name.en}`);
  });

  it("a copy of an appointment signed before Sila recorded its signer names the importer that signed it", () => {
    // (appointments signed before 8 November carry no signer: their copies read "Signed by —")
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    delete m.signed;
    const a = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.acceptShipment(st, broker, a);
    const doc = st.docs[appointment(a).doc!];
    expect(doc).toMatchObject({ type: "MANDATE", person: "", date: m.from });
    expect(docDetailsWords(st, doc).signedFor).toEqual(st.orgs.gulf.name);
    expect(docDetailsWords(st, doc).signedBy).toBeUndefined();
  });

  it("an importer with several brokers gives each file to whichever it chooses, without a signature; one not appointed is appointed first", () => {
    const a = COMMANDS.createShipment(st, sahara, FILE) as string;
    const b = COMMANDS.createShipment(st, sahara, FILE) as string;
    COMMANDS.chooseBroker(st, sahara, a, "mirqab", true);
    COMMANDS.chooseBroker(st, sahara, b, "bahar", false);
    expect(file(a)).toMatchObject({ awaitingBroker: "mirqab" });
    expect(file(b)).toMatchObject({ awaitingBroker: "bahar" });
    expect(file(a).customs.shareOnAccept).toBe(true);
    expect(file(b).customs.declined).toBe(true);
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-mona" }, a);
    COMMANDS.acceptShipment(st, { org: "bahar", person: Object.values(st.people).find((p) => p.org === "bahar")!.id }, b);
    expect(file(a).broker).toBe("mirqab");
    expect(file(b).broker).toBe("bahar");
    expect(st.docs[appointment(a).doc!].holder).toBe("mirqab");
    expect(st.docs[appointment(b).doc!].holder).toBe("bahar");
    // a brokerage the importer hasn't appointed isn't chosen: its appointment is signed first
    const c = COMMANDS.createShipment(st, imp, FILE) as string;
    expect(code(() => COMMANDS.chooseBroker(st, imp, c, "bahar", true))).toBe("not_appointed");
    // and only the importer chooses
    expect(code(() => COMMANDS.chooseBroker(st, broker, c, "mirqab", true))).toBe("importer_chooses");
  });

  it("the file goes to another of its brokers, with that broker's appointment", () => {
    const a = COMMANDS.createShipment(st, sahara, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-mona" }, a);
    COMMANDS.chooseBroker(st, sahara, a, "bahar", false);
    COMMANDS.acceptShipment(st, { org: "bahar", person: Object.values(st.people).find((p) => p.org === "bahar")!.id }, a);
    expect(file(a).broker).toBe("bahar");
    expect(st.docs[appointment(a).doc!]).toMatchObject({ holder: "bahar", number: st.mandates.find((m) => m.importer === "sahara" && m.broker === "bahar")!.id });
  });

  it("a file shared with customs that changes broker sends on the new broker's appointment only, the earlier one replaced", () => {
    // (a broker changed after the first had accepted: both appointments went to customs, 9 November)
    const bahar = { org: "bahar", person: Object.values(st.people).find((p) => p.org === "bahar")!.id };
    const a = COMMANDS.createShipment(st, sahara, { ...FILE, broker: "mirqab", share: true }) as string;
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-mona" }, a);
    // (the file has reached customs: it is sent what it uses as it comes)
    file(a).customs = { ...file(a).customs, shared: true, reachedAt: AT };
    const first = appointment(a).doc!;
    COMMANDS.chooseBroker(st, sahara, a, "bahar", true);
    COMMANDS.acceptShipment(st, bahar, a);
    const second = appointment(a).doc!;
    expect(st.docs[second]).toMatchObject({ holder: "bahar", supersedes: first, version: 2 });
    const sent = (releasePlan(st, file(a))?.docs ?? []).filter((d) => st.docs[d].type === "MANDATE");
    expect(sent).toEqual([second]);
    expect(currentDocs(st, file(a))).not.toContain(first);
    // back to the broker it had before: a new copy of its appointment, the two before it replaced
    COMMANDS.chooseBroker(st, sahara, a, "mirqab", true);
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-mona" }, a);
    const third = appointment(a).doc!;
    expect(third).not.toBe(first);
    expect(st.docs[third]).toMatchObject({ holder: "mirqab", supersedes: second, version: 3 });
    expect(currentDocs(st, file(a)).filter((d) => st.docs[d].type === "MANDATE")).toEqual([third]);
  });

  it("the broker the file was taken from is told in the shipment's own e-mails, sent to its desk, not to a file it no longer opens", () => {
    const bahar = { org: "bahar", person: Object.values(st.people).find((p) => p.org === "bahar")!.id };
    const a = COMMANDS.createShipment(st, sahara, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-mona" }, a);
    COMMANDS.chooseBroker(st, sahara, a, "bahar", false);
    const n = st.mails.length;
    COMMANDS.acceptShipment(st, bahar, a);
    const told = st.mails.slice(0, st.mails.length - n).filter((m) => m.to === "mirqab");
    expect(told.length).toBeGreaterThan(0);
    expect(told.every((m) => m.shipment === a && m.href === "/broker/" && m.kind === "appointment_answered" && /gave the shipment to another broker · /.test(m.subject.en))).toBe(true);
  });

  it("a broker named by the party arranging the clearance that is the importer's broker already is asked at once", () => {
    const id = COMMANDS.createShipment(st, imp, { ...FILE, clearance: { as: "forwarder", org: "wafra" } }) as string;
    COMMANDS.nameBroker(st, { org: "wafra", person: "p-bader" }, id, "mirqab");
    expect(file(id)).toMatchObject({ awaitingBroker: "mirqab" });
    expect(file(id).brokerAskedAt).toBeTruthy();
    COMMANDS.acceptShipment(st, broker, id);
    expect(file(id).broker).toBe("mirqab");
    expect(isOpen(appointment(id))).toBe(false);
  });

  it("an appointment that ends takes the broker off the files, whose copy is no longer theirs", () => {
    const a = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.acceptShipment(st, broker, a);
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    COMMANDS.endMandate(st, imp, m.id);
    expect(file(a).broker).toBeUndefined();
    expect(isOpen(appointment(a))).toBe(true);
  });

  it("a brokerage ends its appointment while a file waits for its answer: the file waits for another, and the importer is told (manual run E2)", () => {
    const a = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    expect(file(a).awaitingBroker).toBe("mirqab");
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    st.mails.length = 0;
    COMMANDS.endMandate(st, broker, m.id);
    expect(file(a).awaitingBroker).toBeUndefined();
    // (the file lost its broker with nothing on it, nor to the importer)
    expect(file(a).events.some((e) => /is no longer asked to clear the file: its appointment ended/.test(e.action.en))).toBe(true);
    const told = st.mails.filter((x) => x.to === "gulf");
    expect(told.some((x) => x.shipment === a && x.subject.en === `Choose a broker for ${a}`)).toBe(true);
    expect(told.some((x) => x.kind === "appointment_answered" && /ended its appointment as your customs broker/.test(x.subject.en))).toBe(true);
  });

  it("a broker opens and runs its client's file, under an appointment in force: names the supplier, sends the client's documents (the owner, 17 December)", () => {
    const { exporter: _e, ...rest } = FILE;
    // with no appointment from the importer, no file
    expect(code(() => COMMANDS.createShipment(st, broker, { ...rest, importer: "kap" }))).toBe("client_opens");
    // a client recorded from its authorization signed outside Sila: in force at once, the client off Sila; one on Sila
    // appoints its broker there
    const client = COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading Co.", nameAr: "شركة الريان للتجارة العامة", cr: "CR 561207", licence: "IL-2026-561207", customsCode: "118734",
      authorization: { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }) as string;
    expect(st.orgs[client]).toMatchObject({ member: false, profile: "importer", ids: { cr: "561207", importLicence: "IL-2026-561207", customsCode: "118734" } });
    expect(inForce(st, client, "mirqab")).toBe(true);
    expect(code(() => COMMANDS.recordClient(st, broker, { name: "Gulf Horizon", cr: "412086", licence: "IL-2026-561207", customsCode: "104582", authorization: { no: "1", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }))).toBe("client_on_sila");
    expect(code(() => COMMANDS.recordClient(st, imp, { name: "X", cr: "455121", licence: "IL-2026-561207", customsCode: "118735", authorization: { no: "1", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }))).toBe("not_broker");
    expect(code(() => COMMANDS.recordClient(st, broker, { name: "X", cr: "455121", licence: "IL-2026-561207", customsCode: "118735", authorization: { no: "1", on: "2099-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }))).toBe("bad_authorization");
    expect(code(() => COMMANDS.recordClient(st, broker, { name: "X", cr: "455121", licence: "", customsCode: "118735", authorization: { no: "1", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }))).toBe("bad_licence");
    // (the copy of its import licence the broker holds, with the day it runs to: the file's checks read it as the client's own)
    expect(code(() => COMMANDS.recordClient(st, broker, { name: "X", cr: "455121", licence: "IL-1", customsCode: "118735", authorization: { no: "1", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }))).toBe("bad_until");
    expect(st.papers.find((p) => p.org === client && p.type === "IL")).toMatchObject({ number: "IL-2026-561207", validUntil: "2027-12-31" });
    // recorded again, the same company by its registration: one client
    expect(COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading", cr: "561207", licence: "IL-2026-561207", customsCode: "118734", authorization: { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" })).toBe(client);
    // the broker opens the file: it is the file's broker, and the file holds the client's authorization as its appointment
    const id = COMMANDS.createShipment(st, broker, { ...rest, importer: client }) as string;
    expect(file(id)).toMatchObject({ importer: client, broker: "mirqab", createdBy: "mirqab" });
    expect(st.docs[appointment(id).doc!]).toMatchObject({ number: "TF-2026/311", date: "2026-09-01", submittedBy: "mirqab", addedFor: client, holder: "mirqab" });
    // it names the supplier, and sends the client's own document as received from it, never its bank's or its signature
    COMMANDS.nameSupplier(st, broker, id, "ningbo");
    expect(file(id).exporter).toBe("ningbo");
    const own = (t: string) => file(id).checklist.find((i) => i.type === t && i.owner === client);
    const its = file(id).checklist.find((i) => i.owner === client && i.type !== "MANDATE" && !["PROFORMA", "BOE", "PN", "LC", "SETTLE", "REMIT", "PAYREQ", "EBL"].includes(i.type));
    expect(its, file(id).checklist.map((i) => `${i.type}:${i.owner}`).join(" ")).toBeDefined();
    expect(addsFor(st, file(id), broker, its!)).toBe(true);
    if (own("LC")) expect(addsFor(st, file(id), broker, own("LC")!)).toBe(false);
    // a client off Sila: its file is paid outside the banks, its bill on paper, and Sila tells it nothing
    expect(code(() => COMMANDS.createShipment(st, broker, { ...rest, importer: client, payment: "lc" }))).toBe("client_off_sila");
    expect(code(() => COMMANDS.createShipment(st, broker, { ...rest, importer: client, billKind: "ebl" }))).toBe("client_off_sila");
    expect(code(() => COMMANDS.correctDetails(st, broker, id, { payment: "cad", collection: "dp" }))).toBe("client_off_sila");
    expect(st.notices.some((n) => n.org === client)).toBe(false);
    expect(st.mails.some((m) => m.to === client)).toBe(false);
    // a file the broker opens for a client on Sila: the client's bank and its credit stay the client's own
    const lc = COMMANDS.createShipment(st, broker, { ...rest, importer: "gulf", payment: "lc" }) as string;
    expect(file(lc)).toMatchObject({ importer: "gulf", broker: "mirqab", createdBy: "mirqab" });
    const row = file(lc).checklist.find((i) => i.type === "LC")!;
    expect(code(() => COMMANDS.shareWithBank(st, broker, lc, "qibla", [], [row.key]))).toBe("not_importer");
    // the client opens its own too, naming the broker it appointed on Sila
    const theirs = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    expect(file(theirs)).toMatchObject({ importer: "gulf", createdBy: "gulf" });
  });
});

// What each party reads of the standing appointment, as the by-hand runs of 8 November read it on Test (findings Y1-a,
// Y1-c, Y1-f, Y3-a, Y3-d, Y3-e, Y4-a, Y4-e): nothing tells an importer to sign for a broker it appointed already, and
// a broker only asked hears of the shipment once, in its conversation.
describe("the words around a standing appointment (the runs of 8 November)", () => {
  const mailsTo = (org: string) => st.mails.filter((m) => m.to === org);
  const planOf = (org: string, person: string, id: string) => {
    const v = viewFor(st, org), p = v.people[person];
    const me = { ws: v.orgs[org].kind === "broker" ? "broker" : "trade", org: v.orgs[org], person: p, actor: { org, person }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
    return planFor(v.shipments.find((s) => s.id === id)!, me, Date.parse(AT), { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en } as never);
  };

  it("a broker only asked is told once, in the ask, which joins its shipment's conversation (Y1-f)", () => {
    const before = mailsTo("mirqab").length;
    const id = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    const sent = mailsTo("mirqab").slice(0, mailsTo("mirqab").length - before);
    expect(sent.length).toBeGreaterThan(0);
    expect(sent.map((m) => m.kind)).not.toContain("new_file");
    expect(sent.every((m) => m.kind === "appointment_asked" && m.shipment === id)).toBe(true);
    expect(st.notices.filter((n) => n.org === "mirqab" && n.href.includes(id) && /^New file from/.test(n.title.en))).toHaveLength(0);
  });

  it("an importer whose own broker is named by the arranger is told so, not asked to sign (Y4-e)", () => {
    const id = COMMANDS.createShipment(st, imp, { ...FILE, clearance: { as: "forwarder", org: "wafra" } }) as string;
    COMMANDS.nameBroker(st, { org: "wafra", person: "p-bader" }, id, "mirqab");
    const told = mailsTo("gulf").filter((m) => m.shipment === id && /named Mirqab|named .*to clear/.test(m.subject.en));
    expect(told.length).toBeGreaterThan(0);
    expect(told.map((m) => m.kind)).not.toContain("broker_named");
  });

  it("the arranger reads that a broker the importer appointed takes the shipment at once, and a reason typed with its stop ends once (Y3-d, Y3-e)", () => {
    const id = COMMANDS.createShipment(st, imp, { ...FILE, clearance: { as: "forwarder", org: "wafra" } }) as string;
    const asked = planOf("wafra", "p-bader", id);
    expect(asked.body).not.toMatch(/signs its appointment/);
    expect(asked.body).toMatch(/appointed already takes the shipment once it accepts/);
    COMMANDS.nameBroker(st, { org: "wafra", person: "p-bader" }, id, "mirqab");
    COMMANDS.declineShipment(st, broker, id, "No capacity that week.");
    const after = planOf("wafra", "p-bader", id);
    expect(after.body).toMatch(/^"No capacity that week\." Name another brokerage\./);
    const notice = st.notices.find((n) => n.org === "gulf" && /declined shipment/.test(n.title.en))!;
    expect(notice.body.en).toMatch(/Its reason: No capacity that week\.$/);
    // the importer, waiting on the arranger: nothing said of signing for a broker it appointed
    expect(planOf("gulf", "p-fatima", id).body).not.toMatch(/you sign its appointment for this shipment/);
  });

  it("a seller left the clearance under DDP hears of it with its order, in one e-mail (Y4-a)", () => {
    const before = mailsTo("ningbo").length;
    const id = COMMANDS.createShipment(st, imp, { ...FILE, incoterm: "DDP Kuwait", clearance: { as: "supplier" } }) as string;
    const sent = mailsTo("ningbo").slice(0, mailsTo("ningbo").length - before).filter((m) => m.shipment === id);
    const people = new Set(sent.map((m) => m.person));
    expect(sent.length).toBe(people.size);
    expect(sent.every((m) => m.kind === "order")).toBe(true);
    // (in its line or its list: the order told from its row says it as the order's own line, as its page does)
    expect(`${sent[0].body?.en ?? ""} ${sent[0].lines?.map((l) => l.en).join(" ") ?? ""}`).toMatch(/You arrange the customs clearance too/);
  });

  it("the screens say what a standing appointment covers, never that it is signed per shipment (Y1-a, Y1-c, Y3-a)", () => {
    const src = (f: string) => fs.readFileSync(path.join(import.meta.dirname, "../../web/src/components/sila", f), "utf8");
    // (the screens' words are in the core's word modules since the owner's plan, step 2: read them all together)
    const lib = path.join(import.meta.dirname, "../../web/src/lib/sila");
    const words = fs.readdirSync(lib).filter((f) => /-ui\.ts$|^ui-words\.ts$/.test(f)).map((f) => fs.readFileSync(path.join(lib, f), "utf8")).join("\n");
    const form = src("new-shipment.tsx");
    expect(words).not.toMatch(/Covered by your appointment of them/);
    expect(words).not.toMatch(/Your broker: you sign (their|its) appointment as you open the file/);
    // (the partners page said it too, until the run of 10 November: D374)
    expect(words).not.toMatch(/appointment for each shipment/);
    expect(APPOINTMENT.coveredNote.en).toMatch(/^Your broker: your appointment covers this shipment, nothing to sign/);
    expect(form).toMatch(/APPOINTMENT\.coveredNote/);
    // (a section's "Nothing more for these goods" only where it lists nothing, not even a document good to add: D383)
    expect(form).toMatch(/sec\.empty && !extras\.length \?/);
    // (one wording for what it covers, on every screen that shows or signs one; a company is "it": D494)
    expect(APPOINTMENT.everyShipment.en).toBe("Every shipment you give it, until either of you ends the appointment");
    // (every appointment signed, from the new-file form, a file or the partners page, is stated by the one statement the
    // server builds: statement.ts appointment; no screen states one of its own: audit 228 KSEC-02)
    expect(fs.readFileSync(path.join(lib, "statement.ts"), "utf8")).toMatch(/line\(APPOINTMENT\.covers, APPOINTMENT\.everyShipment\)/);
    for (const f of ["new-shipment.tsx", "file-view.tsx", "appoint.tsx"]) expect(src(f), f).not.toMatch(/APPOINTMENT\.covers/);
  });
});
