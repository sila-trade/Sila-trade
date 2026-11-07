"use client";
import type { Entered } from "../sila/actions";
import type { DocType, Line } from "../sila/types";
import { COUNTRY, POSTS } from "../sila/catalog";
import { CARRIER_PORTS, loadPlaces } from "../sila/places";
import { api } from "./api";

// What Sila's reader read from an uploaded file, for the sender's form (server: reader/reader.ts). Only a type Sila
// reads onto the form gets values; every other type the sender types, and the reader is measured in the background.
// Either way the sender confirms every field before signing.

export type ReadForForm = { mode: "off" | "shadow" | "prefill"; entered?: Entered & { consigneeName?: string; producerName?: string }; doubt?: string[]; unreadable?: boolean;
  /** the document's own title, where Sila read one (server reader/rules.ts titleOf) */
  title?: DocType };

export const readForForm = (sha256: string, type: DocType) =>
  // (a request that failed is a file Sila couldn't read just now, never "Sila doesn't read this kind of document")
  api<ReadForForm>("POST", "/api/reader/read", { sha256, type }).catch((): ReadForForm => ({ mode: "prefill", unreadable: true }));

/**
 * The form's starting point with what the reader read laid over it: the reader's value wherever it read one, its goods
 * lines in place of the file's, and the consignee and producer it named matched to a party on the file by name (or marked
 * to check).
 */
export function withReading(start: Entered, r: ReadForForm, parties: { id: string; name: string }[], shipper?: string): { entered: Entered; doubt: string[] } | null {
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
    // (a bill "to the order of" a bank names that bank)
    const n = name.toLowerCase().replace(/^\s*to (the )?order of\s+/, "").replace(/[^a-z0-9]+/g, " ").trim();
    return parties.find((p) => { const m = p.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); return m && n && (m === n || n.includes(m) || m.includes(n)); });
  };
  // "to order" (or to the shipper's order) is a bill to the shipper's own order, endorsed on
  if (consigneeName && shipper && /^to (the )?order( of (the )?shipper)?[.\s]*$/i.test(consigneeName.trim())) entered.consignee = shipper;
  else if (consigneeName) {
    // (a name that is no company on the file is someone else's, as printed: for the sender to confirm)
    const hit = party(consigneeName);
    entered.consignee = hit?.id ?? "";
    if (!hit) doubt.push("consignee");
  }
  // a certificate of origin's producer: a company on the file it names (the supplier, when it made the goods)
  if (producerName) {
    const hit = party(producerName);
    if (hit) entered.producer = hit.id;
    // a producer that isn't a party on the file: its name as the certificate prints it, for the sender to confirm
    else { entered.producerName = producerName; doubt.push("producerName"); }
  }
  return { entered, doubt };
}

const norm = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// the words that name one Kuwait post apart from the others
const GENERIC = new Set(["port", "border", "kuwait", "international", "the"]);

/**
 * A transport document's places as Sila's lists hold them. The loading place by the UN/LOCODE the document prints, else
 * by the town its address names, exactly ("Riyadh, Saudi Arabia (SARUH)", "Second Industrial City, Riyadh": Riyadh,
 * SARUH; a warehouse's street address stays on the document, the code is the town's). The place of discharge or delivery as the Kuwait post it names ("Nuwaiseeb
 * border, Kuwait"). A place it can't tell stays as read, for the sender to pick.
 */
export async function withPlaces(e: Entered, country: string, air = false): Promise<Entered> {
  const out = { ...e };
  if (out.pol?.trim() && !out.polCode && country) {
    const codes = [...out.pol.toUpperCase().matchAll(/\b([A-Z]{2}) ?([A-Z2-9]{3})\b/g)].map((m) => `${m[1]}${m[2]}`).filter((c) => !!COUNTRY[c.slice(0, 2)]);
    // a printed code names its own country, wherever the file thought the goods leave from ("Mundra, India (INMUN)"
    // shipped by a Saudi seller); a code a carrier prints for a port is that port, off an air waybill (places.ts)
    let hit: { name: string; code: string } | undefined;
    for (const c of codes) {
      hit = !air && CARRIER_PORTS[c] ? { name: CARRIER_PORTS[c], code: c } : (await loadPlaces(c.slice(0, 2))).find((p) => p.code === c);
      if (hit) break;
    }
    // else the town, wherever the address names it ("Second Industrial City, Riyadh"): the first part that is one place
    if (!hit) {
      const list = await loadPlaces(country);
      hit = out.pol.split(/[,()]/).map(norm).filter(Boolean).map((t) => list.filter((p) => norm(p.name) === t || p.aliases?.some((a) => norm(a) === t)))
        .find((named) => named.length === 1)?.[0];
    }
    if (hit) { out.pol = hit.name; out.polCode = hit.code; }
  }
  if (out.pod?.trim() && !out.podCode) {
    const said = norm(out.pod), words = new Set(said.split(" "));
    // by its name, or by its code as a waybill prints the airport ("KUWAIT (KWI)") or a bill its UN/LOCODE ("KWSWK")
    const k = Object.keys(POSTS).find((x) => said.includes(norm(POSTS[x].name.en)) || said.includes(norm(POSTS[x].name.ar)))
      ?? Object.keys(POSTS).find((x) => !!POSTS[x].locode && (words.has(POSTS[x].locode!.toLowerCase()) || words.has(POSTS[x].locode!.slice(2).toLowerCase())))
      ?? Object.keys(POSTS).find((x) => norm(POSTS[x].name.en).split(" ").some((w) => !GENERIC.has(w) && words.has(w)));
    if (k) { out.pod = POSTS[k].name.en; out.podCode = POSTS[k].locode; }
  }
  return out;
}
