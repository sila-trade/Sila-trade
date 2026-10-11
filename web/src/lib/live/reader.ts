"use client";
import type { Entered } from "../sila/actions";
import type { DocType, Line } from "../sila/types";
import { api } from "./api";

// What Sila's reader read from an uploaded file, for the sender's form (server: reader/reader.ts). Only a type Sila
// reads onto the form gets values; every other type the sender types, and the reader is measured in the background.
// Either way the sender confirms every field before signing.

export type ReadForForm = { mode: "off" | "shadow" | "prefill"; entered?: Entered & { consigneeName?: string; producerName?: string }; doubt?: string[]; unreadable?: boolean };

export const readForForm = (sha256: string, type: DocType) =>
  api<ReadForForm>("POST", "/api/reader/read", { sha256, type }).catch((): ReadForForm => ({ mode: "off" }));

/**
 * The form's starting point with what the reader read laid over it: the reader's value wherever it read one, its goods
 * lines in place of the file's, and the consignee and producer it named matched to a party on the file by name (or marked
 * to check).
 */
export function withReading(start: Entered, r: ReadForForm, parties: { id: string; name: string }[]): { entered: Entered; doubt: string[] } | null {
  if (r.mode !== "prefill" || !r.entered) return null;
  const { consigneeName, producerName, lines, ...read } = r.entered;
  const doubt = [...(r.doubt ?? [])];
  const entered: Entered = { ...start, ...Object.fromEntries(Object.entries(read).filter(([, v]) => v !== undefined && v !== "")) };
  // what the document doesn't state (a packing list's HS codes, say) stays as the file holds it for that line
  const stated = (l: Line) => Object.fromEntries(Object.entries(l).filter(([, v]) => v !== undefined && v !== "" && v !== 0)) as Partial<Line>;
  // a line the file doesn't have yet (the document lists more goods) starts empty, as a line the sender adds does
  const blank = { hs: "", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin: "" };
  if (lines?.length) entered.lines = lines.map((l: Line, i) => ({ ...blank, ...(start.lines?.[i] ?? {}), ...stated(l), desc: { en: l.desc.en, ar: l.desc.ar || l.desc.en }, origin: l.origin || start.lines?.[i]?.origin || "" }) as Line);
  const party = (name: string) => {
    const n = name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    return parties.find((p) => { const m = p.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); return m && n && (m === n || n.includes(m) || m.includes(n)); });
  };
  if (consigneeName) {
    const hit = party(consigneeName);
    entered.consignee = hit?.id;
    if (!hit) doubt.push("consignee");
  }
  // a certificate of origin's producer: a company on the file it names (the supplier, when it made the goods)
  if (producerName) {
    const hit = party(producerName);
    if (hit) entered.producer = hit.id;
    else doubt.push("producer");
  }
  return { entered, doubt };
}
