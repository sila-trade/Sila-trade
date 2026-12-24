// Properties 16 and 18, audit round 3, agent 6: three acts of a company's life taken at every step of the generated
// walks (the walker's states kept in memory, as walks-lifecycle.test.ts does; nothing is written):
// - C-07 (invariants.md I16-13): the importer renews its import licence. A file not yet declared reads the renewed
//   paper; a declared one keeps the licence it was declared under (its declaration was approved, and filed in
//   MicroClear, with that number: what the file records of the declaration doesn't change after the fact; GCC Common
//   Customs Law Art. 127, the documents of the customs operation kept as they are);
// - I16-14: a colleague leaves (removed by an admin, or closing their own account) while their company has a step open:
//   the step stays the company's to take, by another of its people;
// - I16-11: the importer deletes the file. Only a file nobody else has touched goes (policy.ts:725, the owner, 1
//   November): never one that reached customs or an agency, or into which another company sent a document.
// R3_PART picks the walks (default the picked ones); R3_EVERY the steps (default every 3rd and the last).
import fs from "node:fs";
import path from "node:path";
import { afterEach, expect } from "vitest";
import { COMMANDS } from "@core/actions";
import { setEnv } from "@core/env";
import { Refused } from "@core/refuse";
import { isAdmin, isLicensed, permsOf } from "@core/roles";
import { isDeclared } from "@core/engine";
import { onImporterSide } from "@core/policy";
import { actsNow } from "@core/workflow/acts";
import { wcoDataset } from "@core/wco";
import { filingDocs } from "@core/filing";
import { planFor, type Plan } from "@core/plan";
import { viewFor } from "@core/view";
import type { State } from "@core/types";
import type { Entered } from "@core/actions";

const DIR = path.join(import.meta.dirname, ".r3-6-steps-in-memory");
process.env.JOURNEY_STATES = DIR;
const kept: { step: string; json: string }[] = [];
const realWrite = fs.writeFileSync, realMkdir = fs.mkdirSync;
(fs as { writeFileSync: unknown }).writeFileSync = (p: unknown, data: unknown, ...rest: unknown[]) => {
  if (typeof p === "string" && p.startsWith(DIR)) { kept.push({ step: path.basename(p, ".json"), json: String(data) }); return; }
  return (realWrite as (...a: unknown[]) => void)(p, data, ...rest);
};
(fs as { mkdirSync: unknown }).mkdirSync = (p: unknown, ...rest: unknown[]) => (typeof p === "string" && p.startsWith(DIR) ? undefined : (realMkdir as (...a: unknown[]) => unknown)(p, ...rest));
(globalThis as { journeys?: string }).journeys = process.env.R3_PART ?? "picked";
await import("../journeys.test");

const EVERY = Number(process.env.R3_EVERY ?? 3);
const ONLY = (process.env.R3_ONLY ?? "renew,leave,delete").split(",");
type Saved = { where: string; now: number; id: string; st: State };
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
const RENEWED = "IL-2027-RENEWED";

function planAt(st: State, id: string, org: string, at: number): Plan | undefined {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id), o = v.orgs[org];
  if (!s || !o) return undefined;
  const team = Object.values(v.people).filter((x) => x.org === org);
  const p = team.find((x) => !x.left && isLicensed(x)) ?? team.find((x) => !x.left);
  if (!p) return undefined;
  const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: isLicensed(p), st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, at, words as never);
}
const tryRefused = (f: () => unknown) => { try { f(); return null; } catch (e) { if (e instanceof Refused) return e.code; throw e; } };

function atStep(json: string, step: string): string[] {
  const out: string[] = [];
  const first = JSON.parse(json) as Saved;
  const s0 = first.st.shipments.find((x) => x.id === first.id);
  if (!s0) return out;
  setEnv({ fabricate: false, now: () => first.now });
  const where = `${step} (${first.where})`;
  const imp = s0.importer;

  // C-07: the import licence renewed
  if (ONLY.includes("renew") && first.st.papers.some((p) => p.org === imp && p.type === "IL")) {
    const { st } = JSON.parse(json) as Saved;
    const s = st.shipments.find((x) => x.id === first.id)!;
    const admin = Object.values(st.people).find((p) => p.org === imp && !p.left && isAdmin(p));
    if (admin) {
      const declared = isDeclared(s), was = wcoDataset(st, s).Declaration.Importer?.ImportLicenceID;
      const paperWas = filingDocs(st, s).find((d) => d.type === "IL")?.number;
      const refused = tryRefused(() => COMMANDS.renewPaper(st, { org: imp, person: admin.id }, "IL", { name: "il-2027.pdf", size: 48_000, sha256: "f".repeat(64), mime: "application/pdf" } as never,
        { number: RENEWED, validUntil: new Date(first.now + 700 * 86_400_000).toISOString(), issuingBody: "Ministry of Commerce and Industry" } as unknown as Entered));
      if (!refused) {
        const after = st.shipments.find((x) => x.id === first.id)!, now = wcoDataset(st, after).Declaration.Importer?.ImportLicenceID;
        if (declared && now !== was) out.push(`${where}: renewed after the declaration (${s.declaration.state}), the declared import licence reads ${now}, not ${was}`);
        const paperNow = filingDocs(st, after).find((d) => d.type === "IL")?.number;
        if (declared && paperNow !== paperWas) out.push(`${where}: renewed after the declaration (${s.declaration.state}), the filing package's import licence is ${paperNow}, not ${paperWas}`);
        if (!declared && !s.cancelled && now !== RENEWED) out.push(`${where}: renewed before the declaration, the file still reads ${now}`);
      }
    }
  }

  // I16-14: a colleague leaves while the company has a step open
  if (ONLY.includes("leave") && !s0.cancelled) {
    const open = new Set(actsNow(first.st, s0, first.now).filter((a) => a.state === "open" && a.org).map((a) => a.org!));
    for (const org of open) {
      const o = first.st.orgs[org];
      if (!o?.member || ["customs", "agency", "operator"].includes(o.kind)) continue;
      const team = Object.values(first.st.people).filter((p) => p.org === org && !p.left);
      const before = planAt(first.st, first.id, org, first.now)?.primary?.label;
      if (!before) continue;
      for (const p of team.slice(0, 3)) {
        const { st } = JSON.parse(json) as Saved;
        const other = Object.values(st.people).find((x) => x.org === org && !x.left && x.id !== p.id && isAdmin(x));
        const code = tryRefused(() => (other ? COMMANDS.removeMember(st, { org, person: other.id }, p.id) : COMMANDS.closeAccount(st, { org, person: p.id })));
        if (code) continue;
        const after = planAt(st, first.id, org, first.now)?.primary?.label;
        if (after !== before) out.push(`${where}: ${p.id} leaves ${org}: its step "${before}" becomes ${after ? `"${after}"` : "nothing"}`);
      }
    }
  }

  // I16-11: the importer deletes the file
  if (ONLY.includes("delete")) {
    const { st } = JSON.parse(json) as Saved;
    const s = st.shipments.find((x) => x.id === first.id)!;
    const admin = Object.values(st.people).find((p) => p.org === imp && !p.left && isAdmin(p));
    if (admin && !s.cancelled) {
      const fromOthers = s.docs.map((d) => st.docs[d]).filter((d) => !!d && !!d.submittedBy && !onImporterSide(s, d.submittedBy)).map((d) => `${d!.type} from ${d!.submittedBy}`);
      const reached = !!s.customs?.reachedAt || !!(s.customs?.agencies ?? []).length;
      const code = tryRefused(() => COMMANDS.deleteShipment(st, { org: imp, person: admin.id }, s.id));
      if (!code && (reached || fromOthers.length)) out.push(`${where}: the importer deletes the file${reached ? " after it reached customs" : ""}${fromOthers.length ? ` with ${fromOthers.join(", ")}` : ""}`);
    }
  }
  return out;
}

afterEach(() => {
  const steps = kept.splice(0);
  const picked = steps.filter((_, i) => i % EVERY === EVERY - 1 || i === steps.length - 1);
  const problems = picked.flatMap((x) => atStep(x.json, x.step));
  const seen = new Set<string>(), first = problems.filter((p) => { const k = p.replace(/^[^ ]+ \([^)]*\): /, ""); if (seen.has(k)) return false; seen.add(k); return true; });
  expect(first).toEqual([]);
});
void permsOf;
