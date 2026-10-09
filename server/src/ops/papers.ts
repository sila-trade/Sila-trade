import { createHash } from "node:crypto";
import type { Pool } from "pg";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { DOC, papersFor } from "@core/catalog";
import type { DocType, Org, Person } from "@core/types";
import { storeBlob } from "../core/blobs";
import { execute, type Caller } from "../core/execute";
import { DECLARED } from "../core/rows";
import { REAL_ORG } from "../core/world";
import { COMPANIES } from "./simulation-companies";

// A company's papers are its account's: an importer and a brokerage give them when they register, and a shipment
// never carries them (catalog: papersFor). Two things follow on start:
//  - files opened while the papers were a shipment's documents lose them, while they are still being prepared;
//  - in a sandbox, the workflow simulation's companies carry their papers from the start, made up for the simulation
//    and stamped as such, as a company registering would have given them.

const SYSTEM: Caller = { kind: "system", actor: { org: "sila", person: "" } };

/** Files still being prepared that list company papers as shipment documents: they come off (papersToAccounts). */
export async function movePapersToAccounts(pool: Pool): Promise<number> {
  const waiting = await pool.query(`select 1 from shipments where decl_state not in ${DECLARED} and not cancelled and data->'checklist' @> '[{"fromPapers": true}]' limit 1`);
  if (!waiting.rowCount) return 0;
  const out = await execute(pool, SYSTEM, "papersToAccounts", [], `papers-to-accounts:${new Date().toISOString()}`);
  return Number(out.result ?? 0);
}

const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(d);
const plus = (days: number) => new Date(Date.now() + days * 864e5);
/** a number of the paper's own form, the same for the same company every time */
const serial = (org: string, type: string, len = 5) => String(parseInt(createHash("sha256").update(`${org}:${type}`).digest("hex").slice(0, 8), 16) % 10 ** len).padStart(len, "0");

type Made = { number: string; issuer: string; issued: Date; validUntil?: Date; title: string; lines: [string, string][] };

/** What each paper of a simulated company states: its number, issuer and dates, as Kuwait issues it. */
function made(type: DocType, o: Org, signatory: string): Made {
  const year = new Date().getUTCFullYear();
  const issued = plus(-30);
  const name = o.name.en;
  switch (type) {
    case "CR": return { number: o.ids.cr || `CR ${serial(o.id, type, 6)}`, issuer: "Ministry of Commerce and Industry", issued: plus(-400), title: "Commercial registration",
      lines: [["Trade name", name], ["Activity", o.kind === "broker" ? "Customs clearance" : "General trading, import and export"], ["Area", o.city.en]] };
    case "IL": return { number: o.ids.importLicence || `IL-${year}-${serial(o.id, type, 6)}`, issuer: "Ministry of Commerce and Industry", issued, validUntil: plus(335), title: "General import licence",
      lines: [["Licence holder", name], ["Commercial registration", o.ids.cr ?? ""], ["Scope", "Goods within the licensed commercial activities"]] };
    case "SIG": return { number: `KCCI-SA-${year}-${serial(o.id, type)}`, issuer: "Kuwait Chamber of Commerce and Industry", issued, validUntil: plus(335), title: "Signature authentication",
      lines: [["Company", name], ["Authorised signatory", signatory], ["Powers", "Signs for the company before the authorities"]] };
    case "KCCI": return { number: `KCCI-M-${serial(o.id, type, 6)}`, issuer: "Kuwait Chamber of Commerce and Industry", issued, validUntil: new Date(Date.UTC(year, 11, 31)), title: "Chamber membership certificate",
      lines: [["Member", name], ["Membership", `Paid for ${year}`]] };
    case "CBL": return { number: o.ids.brokerLicence || `CB-${year}-${serial(o.id, type, 4)}`, issuer: "General Administration of Customs", issued, validUntil: plus(335), title: "Customs broker licence",
      lines: [["Licensed office", name], ["Licensed broker", signatory], ["Posts", "All of Kuwait's customs posts"]] };
    default: return { number: `${type}-${serial(o.id, type)}`, issuer: "", issued, title: DOC[type].name.en, lines: [["Company", name]] };
  }
}

/** The paper as a one-page PDF, stamped as made up for the workflow simulation. */
async function paperPdf(p: Made, holder: string): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const r = await pdf.embedFont(StandardFonts.Helvetica), b = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.06, 0.09, 0.16), muted = rgb(0.38, 0.42, 0.5);
  let y = 780;
  const text = (t: string, size: number, font = r, color = ink) => { page.drawText(t, { x: 56, y, size, font, color }); y -= size * 1.6; };
  text("State of Kuwait", 11, r, muted);
  text(p.issuer, 13, b);
  y -= 18;
  text(p.title, 22, b);
  y -= 6;
  text(`No. ${p.number}`, 13);
  y -= 14;
  for (const [k, v] of [["Holder", holder], ...p.lines, ["Issued", day(p.issued)], ...(p.validUntil ? [["Valid until", day(p.validUntil)]] : [])] as [string, string][]) {
    page.drawText(k, { x: 56, y, size: 10.5, font: r, color: muted });
    page.drawText(v, { x: 220, y, size: 10.5, font: b, color: ink });
    y -= 22;
  }
  page.drawRectangle({ x: 56, y: 90, width: 483, height: 46, borderColor: rgb(0.75, 0.15, 0.15), borderWidth: 1.5 });
  page.drawText("TEST DOCUMENT - SILA WORKFLOW SIMULATION - NOT ISSUED BY ANY AUTHORITY", { x: 70, y: 108, size: 9.5, font: b, color: rgb(0.75, 0.15, 0.15) });
  return Buffer.from(await pdf.save({ useObjectStreams: false }));
}

/**
 * The workflow simulation's companies that register with their papers, with any paper they don't carry yet: made up,
 * stamped as the simulation's, and added to the company's account as its own people would (addPaper); then verified by
 * Sila's reviewer. Runs where there is a simulation (a sandbox); a real company is never touched. Returns what was done.
 */
export async function furnishSimulation(pool: Pool): Promise<string[]> {
  const orgs = (await pool.query<{ id: string; data: Org }>(
    `select id, data from orgs where kind in ('trading', 'broker') and (data->>'member')::boolean is true and not ${REAL_ORG()}`)).rows.map((r) => r.data);
  const added: string[] = [];
  for (const o of orgs) {
    const needs = papersFor(o.kind, o.country, o.profile);
    if (o.kind === "trading" && (o.profile !== "importer" || o.country !== "KW")) continue;
    const held = new Set((await pool.query<{ type: DocType }>(
      "select p.type from papers p join docs d on d.id = p.data->>'doc' where p.org = $1 and d.data->'file' is not null", [o.id])).rows.map((r) => r.type));
    const missing = needs.filter((t) => !held.has(t));
    if (!missing.length) continue;
    const admin = (await pool.query<{ data: Person }>(
      "select data from people where org = $1 and not \"left\" order by (data->>'admin')::boolean is not true, id limit 1", [o.id])).rows[0]?.data;
    if (!admin) continue;
    const caller: Caller = { kind: "system", actor: { org: o.id, person: admin.id } };
    for (const t of missing) {
      const p = made(t, o, admin.name.en);
      const bytes = await paperPdf(p, o.name.en);
      const sha256 = createHash("sha256").update(bytes).digest("hex");
      await storeBlob(pool, sha256, bytes, "application/pdf", `simulation:${o.id}`);
      const file = { name: `${DOC[t].short.en.replace(/[^A-Za-z0-9]+/g, "-").toLowerCase()}-${p.number.replace(/[^A-Za-z0-9]+/g, "-")}.pdf`, size: bytes.length, sha256, mime: "application/pdf" };
      const entered = { number: p.number, date: p.issued.toISOString(), holder: o.id, issuingBody: p.issuer, ...(p.validUntil ? { validUntil: p.validUntil.toISOString() } : {}) };
      await execute(pool, caller, "addPaper", [t, file, entered], `simulation-paper:${o.id}:${t}:${sha256.slice(0, 12)}`);
      added.push(`${o.short.en}: ${DOC[t].name.en} ${p.number}`);
    }
  }
  // then Sila verifies the simulation's own companies, as its reviewer does a real company: they act on shipments only
  // once verified, and these are made up, so there is nothing more to check. Anyone else who registers waits for review.
  const ours = new Set<string>(COMPANIES.map((c) => c.email));
  const reviewer = (await pool.query<{ id: string }>(
    `select p.id from people p join orgs o on o.id = p.org where o.data->>'kind' = 'operator' and (p.data->>'admin')::boolean is true and not p."left" order by p.id limit 1`)).rows[0];
  for (const o of orgs) {
    if (o.verified === "verified" || !ours.has((o.email ?? "").toLowerCase()) || !reviewer) continue;
    const v = (await pool.query<{ id: string }>("select id from verifications where org = $1 and state = 'pending_review' and data->>'person' is null order by id limit 1", [o.id])).rows[0];
    if (!v) continue;
    await execute(pool, { kind: "system", actor: { org: "sila", person: reviewer.id } }, "decideVerification", [v.id, true, "The workflow simulation's company"], `simulation-verify:${o.id}:${v.id}`);
    added.push(`${o.short.en}: verified`);
  }
  return added;
}
