import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A client a broker recorded off Sila (from the authorization it signed outside Sila) that later registers itself by the
// same commercial registration takes up that record: one company a registration, its broker's appointment and files
// with it (the owner's decision 7; the simulation, SIM-S1-008, SIM-S3-011: it became a second company). Its files open
// to it once Sila verifies it (the server's projection: recorded-client-files.test).

const AT = "2026-10-01T09:00:00.000Z";
const broker = { org: "mirqab", person: "p-mona" };
const FILE = { mode: "sea" as const, country: "CN", post: "shuwaikh", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], payment: "open" as const, billKind: "swb" as const, share: false };
const auth = { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } };
const reg = (cr: string) => ({ kind: "trading" as const, name: "Al-Rayyan General Trading Co.", cr, city: "Kuwait", email: "info@alrayyan.example", licence: "IL-2026-561207", customsCode: "118734",
  person: { name: "Faisal Al-Rayyan", role: "Director", email: "faisal@alrayyan.example" } });
let st: State;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("a recorded client registering itself", () => {
  it("takes up its broker's record by its commercial registration, with the appointment and the files; the reviewer is told", () => {
    const client = COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading Co.", cr: "CR 561207", licence: "IL-2026-561207", address: "Block 2, Street 21, Shuwaikh", customsCode: "118734", authorization: auth },
      { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }) as string;
    const id = COMMANDS.createShipment(st, broker, { ...FILE, exporter: "ningbo", importer: client }) as string;
    const before = Object.keys(st.orgs).length;
    const { org } = COMMANDS.registerCompany(st, null, reg("561 207")) as { org: string };
    expect(org).toBe(client);
    expect(Object.keys(st.orgs)).toHaveLength(before);
    expect(st.orgs[org]).toMatchObject({ member: true, verified: "pending", fromRecord: expect.any(String) });
    expect(st.shipments.find((s) => s.id === id)!.importer).toBe(org);
    expect(st.mandates.some((m) => m.importer === org && m.broker === "mirqab" && m.state === "active")).toBe(true);
    const v = st.verifications.find((x) => x.org === org && x.state === "pending_review")!;
    expect(v.evidence.find((e) => e.label.en === "Recorded by its broker")?.note.en).toMatch(/^Takes up the record Al-Mirqab.* made of it as a client, with its 1 file: they open to it once you verify it$/);
  });

  it("its import licence given again by the company itself is its own, signed by it: no longer the broker's copy (the simulation, SIM-S3-204)", () => {
    COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading Co.", cr: "561207", licence: "IL-2026-561207", address: "Block 2, Street 21, Shuwaikh", customsCode: "118734", authorization: auth },
      { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" });
    const { org } = COMMANDS.registerCompany(st, null, reg("561207")) as { org: string };
    const me = { org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id };
    const was = st.docs[st.papers.find((p) => p.org === org && p.type === "IL")!.doc];
    expect(was).toMatchObject({ submittedBy: "mirqab", addedFor: org });
    COMMANDS.addPaper(st, me, "IL", { name: "IL-own.pdf", size: 1000, sha256: "c".repeat(64) }, { number: "IL-2026-561207", validUntil: "2027-12-31" });
    const now = st.docs[st.papers.find((p) => p.org === org && p.type === "IL")!.doc];
    expect(now).toMatchObject({ version: 2, supersedes: was.id, submittedBy: org, person: me.person });
    expect(now.addedFor).toBeUndefined();
  });

  it("a registration under another commercial registration is a company of its own", () => {
    const client = COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading Co.", cr: "561207", licence: "IL-2026-561207", address: "Block 2, Street 21, Shuwaikh", customsCode: "118734", authorization: auth },
      { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }) as string;
    const { org } = COMMANDS.registerCompany(st, null, reg("561208")) as { org: string };
    expect(org).not.toBe(client);
    expect(st.orgs[org].fromRecord).toBeUndefined();
    expect(st.orgs[client].member).toBe(false);
  });
});
