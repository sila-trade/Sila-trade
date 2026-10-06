import { createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { Ws } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { projection } from "../src/core/projection";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { setRealSince } from "../src/core/world";
import { freshDb } from "./db";
import { dbState } from "./state";

// A company not on Sila yet, added with the wrong e-mail, in the workflow simulation: whoever added it corrects the
// address, the links that went to the old one stop working, and what it was sent goes again to the new one. Nobody
// else may redirect it. A real company's address is its own to give: a company on Sila sets its own contact e-mail.

let pool: Pool, close: () => Promise<void>;
const seat = (ws: Ws, org: string, person: string): Caller =>
  ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws, actor: { org, person } });
let k = 0;
const run = (c: Caller, name: string, args: unknown[]) => execute(pool, c, name as never, args, `ce${k++}`);
const made = async (c: Caller, name: string, args: unknown[]) => (await run(c, name, args)).result as string;
const gulf = seat("trade", "gulf", "p-fatima"), kap = seat("trade", "kap", "p-kap");
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  // the scenario is the workflow simulation's (docs/adr/0017): everything there was made before the real world began
  setRealSince(new Date(Date.now() + 365 * 864e5));
});
afterAll(async () => { setRealSince(null); await close(); });

describe("correcting the e-mail of a company not on Sila yet", () => {
  let supplier = "", file = "", first = "";
  it("the importer adds a supplier with the wrong address and opens a file: the request goes there", async () => {
    supplier = await made(gulf, "inviteOrg", ["Tianjin Lamps Co.", "CN", "sales@tianjin-lamp.example", "exporter"]);
    file = await made(gulf, "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: supplier, currency: "USD", incoterm: "FOB Tianjin", codes: ["940330100000"], share: false, payment: "open" }]);
    const st = await dbState(pool);
    const req = st.requests.find((r) => r.shipment === file && r.to === supplier)!;
    first = req.token;
    expect(st.mails.some((m) => m.to === supplier && m.email === "sales@tianjin-lamp.example" && m.token === first)).toBe(true);
  });

  it("another importer can't redirect it", async () => {
    await expect(run(kap, "changeEmail", [supplier, "someone@else.example"])).rejects.toMatchObject({ refused: "not_yours" });
  });

  it("the importer corrects it: the contact takes the address and the old link stops; nothing goes out until asked, then on that shipment alone", async () => {
    const other = await made(gulf, "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: supplier, currency: "USD", incoterm: "FOB Tianjin", codes: ["940330100000"], share: false, payment: "open" }]);
    const mailsBefore = (await dbState(pool)).mails.filter((m) => m.to === supplier).length;
    await run(gulf, "changeEmail", [supplier, "sales@tianjin-lamps.example"]);
    let st = await dbState(pool);
    expect(st.orgs[supplier].email).toBe("sales@tianjin-lamps.example");
    expect(Object.values(st.people).filter((p) => p.org === supplier).every((p) => p.email === "sales@tianjin-lamps.example")).toBe(true);
    expect(st.mails.filter((m) => m.to === supplier).length).toBe(mailsBefore);
    // asked again on one shipment: that shipment's request goes to the new address, the other's doesn't
    const owed = st.shipments.find((s) => s.id === file)!.checklist.filter((i) => i.owner === supplier && !i.doc).map((i) => i.key);
    await run(gulf, "requestItems", [file, supplier, owed]);
    st = await dbState(pool);
    const req = st.requests.find((r) => r.shipment === file && r.to === supplier)!;
    expect(req.token).not.toBe(first);
    expect(st.mails.filter((m) => m.to === supplier).length).toBe(mailsBefore + 1);
    const sent = st.mails.filter((m) => m.to === supplier && m.email === "sales@tianjin-lamps.example");
    expect(sent.map((m) => [m.shipment, m.token])).toEqual([[file, req.token]]);
    expect(sent.some((m) => m.shipment === other)).toBe(false);
    expect((await pool.query("select 1 from requests where token_hash = $1", [sha(first)])).rowCount).toBe(0);
    expect((await pool.query("select 1 from requests where token_hash = $1", [sha(req.token)])).rowCount).toBe(1);
    // nothing still waiting leaves for the old address
    const waiting = await pool.query<{ email: string }>("select m.data->>'email' as email from outbox o join mails m on m.id = o.ref where o.status = 'pending' and m.to_org = $1", [supplier]);
    expect(waiting.rows.every((r) => r.email === "sales@tianjin-lamps.example")).toBe(true);
    expect(st.shipments.find((s) => s.id === file)!.events.some((e) => /e-mail corrected/.test(e.action.en))).toBe(true);
  });

  it("a supplier registered on Sila keeps its own address", async () => {
    const st = await dbState(pool);
    const member = st.shipments.filter((s) => s.importer === "gulf").map((s) => st.orgs[s.exporter]).find((o) => o?.member)!;
    await expect(run(gulf, "changeEmail", [member.id, "x@y.example"])).rejects.toMatchObject({ refused: "not_yours" });
  });

  it("a broker invited at the wrong address: the old invitation stops working, and the invitation goes again when asked", async () => {
    const broker = await made(gulf, "inviteBroker", ["Vasi Customs Brokerage", "vasi@wrong.example"]);
    const before = await pool.query("select id from auth_tokens where purpose = 'client-invite' and data->>'org' = $1 and used_at is null", [broker]);
    expect(before.rowCount).toBe(1);
    await run(gulf, "changeEmail", [broker, "vasi@brokerage.example"]);
    expect((await pool.query("select id from auth_tokens where purpose = 'client-invite' and data->>'org' = $1 and used_at is null", [broker])).rowCount).toBe(0);
    await run(gulf, "inviteBroker", ["Vasi Customs Brokerage", "vasi@brokerage.example"]);
    const after = await pool.query<{ id: string; email: string }>("select id, email from auth_tokens where purpose = 'client-invite' and data->>'org' = $1 and used_at is null", [broker]);
    expect(after.rows.map((r) => r.email)).toEqual(["vasi@brokerage.example"]);
    expect(after.rows[0].id).not.toBe(before.rows[0].id);
    const mails = (await dbState(pool)).mails.filter((m) => m.to === broker && m.kind === "invite_broker");
    expect(mails.some((m) => m.email === "vasi@brokerage.example" && /^\/register\/\?invite=/.test(m.href ?? "") && !m.href!.endsWith(broker))).toBe(true);
  });

  it("a brokerage one importer invited is that importer's contact: other companies don't see it", async () => {
    const broker = await made(gulf, "inviteBroker", ["Private Clearing Co.", "ops@private-clearing.example"]);
    expect((await projection(pool, { kind: "seat", ws: "trade", org: "gulf", person: "p-fatima" })).orgs[broker]).toBeDefined();
    expect((await projection(pool, { kind: "seat", ws: "trade", org: "kap", person: "p-kap" })).orgs[broker]).toBeUndefined();
    expect((await projection(pool, { kind: "seat", ws: "broker", org: "mirqab", person: "p-khalid" })).orgs[broker]).toBeUndefined();
  });

  it("in the real world, a company's address is its own: the importer that added it can't redirect it", async () => {
    setRealSince(new Date(0));
    try {
      const real = await made(gulf, "inviteOrg", ["Real Lamps Co.", "CN", "sales@real-lamps.example", "exporter"]);
      expect((await dbState(pool)).orgs[real].sim).toBeUndefined();
      await made(gulf, "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: real, currency: "USD", incoterm: "FOB Tianjin", codes: ["940330100000"], share: false, payment: "open" }]);
      await expect(run(gulf, "changeEmail", [real, "other@real-lamps.example"])).rejects.toMatchObject({ refused: "not_yours" });
    } finally { setRealSince(new Date(Date.now() + 365 * 864e5)); }
  });

  it("a company on Sila sets its own contact e-mail: any of its people, nobody else", async () => {
    await run(gulf, "setContact", ["trade@gulfhorizon.example"]);
    expect((await dbState(pool)).orgs.gulf.email).toBe("trade@gulfhorizon.example");
    await expect(run(gulf, "setContact", ["not-an-address"])).rejects.toMatchObject({ refused: "bad_email" });
    const st = await dbState(pool);
    const colleague = Object.values(st.people).find((p) => p.org === "gulf" && !p.admin && !p.left);
    if (colleague) {
      await run(seat("trade", "gulf", colleague.id), "setContact", ["desk@gulfhorizon.example"]);
      expect((await dbState(pool)).orgs.gulf.email).toBe("desk@gulfhorizon.example");
    }
    // someone of another company has no seat at this one to set it from
    const outsider = Object.values(st.people).find((p) => p.org !== "gulf" && !p.left);
    if (outsider) await expect(run(seat("trade", "gulf", outsider.id), "setContact", ["x@gulf.example"])).rejects.toThrow();
  });
});
