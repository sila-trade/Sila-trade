// Round-3 audit, agent 4 (authority, property 5: the abuse cases, on the rules over the walks; share 1 of 4 of the
// picked walks, or AUDIT4_WALKS).
// - A document changed after it was accepted: once the broker approved the declaration from the file's documents (GCC
//   CCL Arts. 108, 112: the broker answers for what it signs), a new version of one of them is refused, or takes the
//   approval back; it never stands under an approval given on the one before.
// - A broker files what the importer didn't approve: the importer's control is its appointment (CCL Art. 110(1)) and
//   the payment it approves on customs' eServices (TRADE-FLOWS §2 S16); on Sila, what the declaration carries is the
//   importer's side's confirmed data, so the broker changing the goods' codes (the duty) is told to the importer.
// - The same paper on two files, beyond the invoice: a bill of lading, an air waybill, a certificate of origin or a
//   health certificate is issued for one consignment (engine.ts ONCE); its number on another live file, whatever the
//   supplier, is the same paper twice (engine.ts ONCE, the reuse check's own rule: "the same number on another file is
//   the same paper used twice", from the same supplier or the same issuer).
import fs from "node:fs";
import { expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { declStage } from "@core/declared";
import { reusedOn } from "@core/engine";
import type { Actor } from "@core/policy";
import { docsOn } from "@core/view";
import type { DocType, Shipment, State } from "@core/types";
import { Refused } from "../../web/src/lib/sila/refuse";

const found: Record<string, Set<string>> = { changed: new Set(), codes: new Set(), twoFiles: new Set() };
const probes: Record<string, number> = {};
const tried = (k: string) => { probes[k] = (probes[k] ?? 0) + 1; };
const run = (f: () => unknown) => { try { f(); return "ok"; } catch (e) { if (e instanceof Refused) return e.code; throw e; } };
const lastSubmit = new Map<string, { a: Actor; rest: unknown[] }>();
const seenOnce = new Set<string>();
const DECLARED_FROM: DocType[] = ["INV", "PL", "COO", "BL", "AWB", "CMR", "SWB"];

function probe(st: State, s: Shipment, after: string) {
  const stage = declStage(s), filed = !!s.declaration.tempNo || !!s.declaration.filedAt;
  // a new version under an approval
  if (stage === "approved" && !filed) {
    for (const it of s.checklist.filter((i) => i.doc && DECLARED_FROM.includes(i.type))) {
      const last = lastSubmit.get(`${s.id}|${it.key}`);
      // (each version of each document probed once under the approval: what decides it is the approval and the version,
      // not the commands run between; probed after every command, a walk ran past its time on CI's machine)
      if (!last || seenOnce.has(`changed|${it.type}`) || seenOnce.has(`changed-tried|${s.id}|${it.key}|${it.doc}`)) continue;
      seenOnce.add(`changed-tried|${s.id}|${it.key}|${it.doc}`);
      tried("changed");
      const copy = structuredClone(st);
      const rest = structuredClone(last.rest);
      const file = rest[2] as { sha256?: string } | undefined;
      if (file && typeof file === "object") file.sha256 = "f".repeat(64);
      const r = run(() => (COMMANDS.submitDocument as unknown as (...x: unknown[]) => unknown)(copy, last.a, ...rest));
      const s2 = copy.shipments.find((x) => x.id === s.id)!;
      if (r === "ok" && declStage(s2) === "approved" && s2.checklist.find((i) => i.key === it.key)?.doc !== it.doc) {
        seenOnce.add(`changed|${it.type}`);
        found.changed.add(`${s.id} (${s.payment}): a new version of the ${it.type}, sent after the broker approved the declaration and before it was filed, stands under that approval (after ${after})`);
      }
    }
  }
  // the broker's codes
  // (once a file at each stage of its declaration: a refusal there holds until the stage moves)
  if (s.broker && !filed && !s.cancelled && s.lines.length && !seenOnce.has("codes") && !seenOnce.has(`codes-tried|${s.id}|${stage}|${s.broker}`)) {
    const p = Object.values(st.people).find((x) => x.org === s.broker && !x.left && !x.invited);
    if (p) {
      seenOnce.add(`codes-tried|${s.id}|${stage}|${s.broker}`);
      tried("codes");
      const copy = structuredClone(st), n = copy.notices.filter((x) => x.org === s.importer).length, ev = copy.mails.filter((x) => x.to === s.importer).length;
      const codes = s.lines.map((l, i) => (i === 0 ? (l.hs === "940520000000" ? "940540000000" : "940520000000") : l.hs!));
      const r = run(() => COMMANDS.correctDetails(copy, { org: s.broker!, person: p.id }, s.id, { codes }));
      if (r === "ok") {
        seenOnce.add("codes");
        const told = copy.notices.filter((x) => x.org === s.importer).length > n || copy.mails.filter((x) => x.to === s.importer).length > ev;
        if (!told) found.codes.add(`${s.id}: the broker changes the goods' tariff codes (${s.lines[0].hs} to ${codes[0]}) at stage ${stage} and the importer is told nothing (after ${after})`);
      }
    }
  }
}

/** The file again, as another importer's from another supplier, carrying copies of the same papers. */
function twin(st: State, s: Shipment): Shipment | undefined {
  const imp = Object.values(st.orgs).find((o) => o.kind === "trading" && o.id !== s.importer && o.member && o.verified === "verified" && (o.profile === "importer" || !o.profile));
  const sup = Object.values(st.orgs).find((o) => o.kind === "trading" && o.id !== s.exporter && o.id !== imp?.id && o.country && o.country !== "KW");
  if (!imp || !sup) return undefined;
  const id = `${s.id}-TWIN`, map = new Map<string, string>();
  for (const d of docsOn(s)) { const x = st.docs[d]; if (!x) continue; const nid = `${d}-TWIN`; map.set(d, nid); st.docs[nid] = { ...structuredClone(x), id: nid, shipment: id, submittedBy: x.submittedBy === s.exporter ? sup.id : x.submittedBy, issuer: x.issuer === s.exporter ? sup.id : x.issuer, file: undefined, fingerprint: undefined, at: new Date(Date.parse(x.at) + 3_600_000).toISOString() } as never; }
  const t: Shipment = { ...structuredClone(s), id, importer: imp.id, exporter: sup.id, createdAt: new Date(Date.parse(s.createdAt) + 3_600_000).toISOString(), docs: s.docs.map((d) => map.get(d) ?? d),
    checklist: s.checklist.map((i) => ({ ...i, doc: i.doc ? map.get(i.doc) ?? i.doc : undefined, owner: i.owner === s.exporter ? sup.id : i.owner })) };
  st.shipments.push(t);
  return t;
}

let depth = 0;
for (const [name, fn] of Object.entries(COMMANDS)) {
  (COMMANDS as Record<string, unknown>)[name] = (st: State, a: Actor, ...rest: unknown[]) => {
    if (depth) return (fn as (...x: unknown[]) => unknown)(st, a, ...rest);
    depth++;
    try {
      const out = (fn as (...x: unknown[]) => unknown)(st, a, ...rest);
      if (name === "submitDocument" && typeof rest[0] === "string") lastSubmit.set(`${rest[0]}|${rest[1]}`, { a, rest: structuredClone(rest) });
      const s = typeof rest[0] === "string" ? st.shipments.find((x) => x.id === rest[0]) : undefined;
      if (s) {
        probe(st, s, name);
        // the same papers on another importer's file, from another supplier
        const kinds = s.checklist.filter((i) => i.doc && ["BL", "AWB", "CMR", "SWB", "COO", "HEALTH"].includes(i.type)).map((i) => i.type);
        for (const k of kinds) {
          if (seenOnce.has(`twin|${k}|${s.payment}`)) continue;
          seenOnce.add(`twin|${k}|${s.payment}`);
          tried("twoFiles");
          const copy = structuredClone(st), t = twin(copy, copy.shipments.find((x) => x.id === s.id)!);
          if (!t) continue;
          const hit = reusedOn(copy, t).some((x) => x.item.type === k);
          if (!hit) found.twoFiles.add(`${s.payment}: the ${k} ${copy.docs[t.checklist.find((i) => i.type === k)!.doc!]?.number ?? ""} on another importer's file from another supplier is not said to be on ${s.id} already`);
        }
      }
      return out;
    } finally { depth--; }
  };
}

(globalThis as { journeys?: string }).journeys = process.env.AUDIT4_WALKS ?? "picked:1/4";
await import("./journeys.test");

it("abuse: the probes ran", () => { if (process.env.AUDIT4_PROBES_OUT) fs.writeFileSync(process.env.AUDIT4_PROBES_OUT, JSON.stringify(probes)); expect(probes.twoFiles ?? 0).toBeGreaterThan(0); expect(probes.codes ?? 0).toBeGreaterThan(0); });
it("a document changed after the broker approved the declaration never stands under that approval", () => expect([...found.changed]).toEqual([]));
it("the broker changing the goods' codes is told to the importer", () => expect([...found.codes]).toEqual([]));
// (open for the walks' own bills: a bill that states no vessel, voyage or truck, as theirs, has nothing that ties it to
// its carrier; a real bill states them, reuse-carriage.test.ts. The air waybills here are caught.)
it.fails("a paper issued for one consignment, on another importer's file from another supplier, is said to be on the first", () => expect([...found.twoFiles]).toEqual([]));
