// Round-3 audit, agent 3: every output at every step of the walks. The walks are journeys.test.ts's own (the picked ones
// unless SILA_R33_WALKS names a share, as journeys-pairs-<k>.test.ts do); every command they send goes through Sila's
// COMMANDS, which this file wraps before loading them, so after each step the outputs that exist at that step are made
// from the state and compared with the file's confirmed state. What breaks is collected by invariant and asserted at
// the end, so each walk runs to its end. The PDFs are made from states kept at their steps (the filing package at the
// approval, each bank set as it is made, the Record and the brief at the walk's last step) and read back.
import { afterAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { sheetDuty, sheetRows } from "@core/filing";
import { customsValue } from "@core/value";
import { wcoDataset } from "@core/wco";
import { docOf, goodsLines, isReleased, shippedInvoice } from "@core/engine";
import { filingDocs, packedLines } from "@core/filing";
import { TRANSPORT_ITEMS } from "@core/catalog";
import { collectionDue } from "@core/bank";
import { replacedIn, currentDocs } from "@core/rows";
import { roundTo } from "../../web/src/lib/format";
import { setRates } from "@core/tariff";
import type { BankSet, Shipment, State } from "@core/types";

const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };
const fils = (x: number) => x.toLocaleString("en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const broken = new Map<string, { n: number; eg: string[] }>();
const fail = (inv: string, eg: string) => { const b = broken.get(inv) ?? { n: 0, eg: [] }; b.n++; if (b.eg.length < 4 && !b.eg.includes(eg)) b.eg.push(eg); broken.set(inv, b); };
let steps = 0, walks = 0, filesChecked = 0;
let lastSt: State | undefined;
const seen = new Map<string, string>();
/** the figures each file's declaration had when approved: (walk, file) to value and duty */
const approved = new Map<string, { kwd: number; duty: number; rates?: string }>();
type Snap = { kind: "filing" | "set" | "record" | "brief"; st: State; id: string; set?: string; walk: number; cmd: string };
const snaps: Snap[] = [];
const snapped = new Set<string>();
const keep = (kind: Snap["kind"], st: State, id: string, cmd: string, set?: string) => {
  const k = `${walks}|${kind}|${id}|${set ?? ""}`;
  if (snapped.has(k) || snaps.filter((x) => x.kind === kind).length >= 40) return;
  snapped.add(k); snaps.push({ kind, st: structuredClone(st), id, set, walk: walks, cmd });
};

function onStep(st: State, cmd: string) {
  if (st !== lastSt) { walks++; lastSt = st; seen.clear(); }
  steps++;
  for (const s of st.shipments) {
    const sig = `${s.events.length}|${s.docs.length}|${s.declaration.state}|${(st.bankSets ?? []).length}|${s.checklist.map((i) => i.state).join("")}`;
    if (seen.get(s.id) === sig) continue;
    seen.set(s.id, sig);
    if (s.cancelled) continue;
    filesChecked++;
    try { checkFile(st, s, cmd); } catch (e) { fail("W0 an output throws", `${cmd} on ${s.id}: ${(e as Error).message.slice(0, 160)}`); }
  }
}

function checkFile(st: State, s: Shipment, cmd: string) {
  const at = `${cmd} on ${s.id} (walk ${walks})`;
  const inv = docOf(st, s, "INV");
  const v = customsValue(st, s);
  const broker = s.broker ? st.orgs[s.broker] : undefined;
  if (inv?.lines?.length && broker) {
    const d = sheetDuty(st, s), rows = sheetRows(st, s, broker, en);
    // W1: box 28 says the customs value
    const r28 = rows.find((r) => r.box?.includes("28" as never));
    if (v.invoice && v.rated && r28 && !r28.v.includes(fils(v.kwd))) fail("W1 box 28 is the customs value", `${at}: "${r28.v}" against ${fils(v.kwd)}`);
    // W2: the items add up to it (goods not repaired abroad)
    const sum = roundTo("KWD", d.each.reduce((a, x) => a + x.cifKwd, 0));
    if (v.invoice && v.rated && s.dutyExempt?.basis !== "repaired" && d.each.length && sum !== v.kwd) fail("W2 items' box 28 add up to the value row", `${at}: ${sum} against ${v.kwd}`);
    // W3: box 31 and 37B on box 28 at their rates
    for (const [i, e] of d.each.entries()) {
      if (!v.rated || e.kwd === 0) continue;
      const d31 = roundTo("KWD", e.cifKwd * e.rate / 100), d37 = e.antiDumping ? roundTo("KWD", e.cifKwd * e.antiDumping.rate / 100) : 0;
      if (s.dutyExempt?.basis !== "repaired" && (e.dutyKwd !== d31 || e.antiDumpingKwd !== d37)) fail("W3 boxes 31 and 37B are box 28 at their rates", `${at} item ${i + 1}: box 28 ${e.cifKwd}, 31 ${e.dutyKwd} (${d31}), 37B ${e.antiDumpingKwd} (${d37})`);
    }
    // W4: box 48 is the items' box 31
    if (v.rated && roundTo("KWD", d.each.reduce((a, x) => a + x.dutyKwd, 0)) !== d.dutyKwd) fail("W4 box 48 is the items' box 31", at);
    // W5: every row's document is the current version, and one the broker sees
    const all = Object.values(st.docs);
    for (const r of rows) if (r.from) {
      if (replacedIn(all, r.from.id)) fail("W5 a sheet row from a replaced version", `${at}: ${r.k} from ${r.from.type} ${r.from.number} v${r.from.version}`);
      // (what the broker can't see never reaches its sheet: the broker's page and its filing package are made from its own
      // projection, server/src/ops/heavy.ts:91, view.ts viewFor; the core is called here on the whole state)
    }
    // W6: the WCO data item by item against the sheet and the goods
    const w = wcoDataset(st, s), items = w.Declaration.GoodsShipment.GovernmentAgencyGoodsItem, lines = goodsLines(st, s);
    if (items.length !== lines.length) fail("W6 WCO items are the goods lines", `${at}: ${items.length} items, ${lines.length} lines`);
    items.forEach((g, i) => {
      const l = lines[i], e = d.each[i];
      if (!l) return;
      if (g.Commodity.Classification[0].ID !== l.hs || g.Origin.CountryCode !== l.origin || g.Commodity.InvoiceLine.ItemChargeAmount.value !== l.value) fail("W6 WCO items are the goods lines", `${at} item ${i + 1}`);
      if (e && g.CustomsValueAmount && g.CustomsValueAmount.value !== e.cifKwd) fail("W6b WCO customs value is box 28", `${at} item ${i + 1}: ${g.CustomsValueAmount.value} against ${e.cifKwd}`);
    });
    const tr = TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find(Boolean);
    const td = w.Declaration.GoodsShipment.Consignment.TransportContractDocument;
    if (tr && td?.ID !== tr.number) fail("W6c WCO transport document is the checked one", `${at}: ${td?.ID} against ${tr.number}`);
    const means = tr?.vessel ?? tr?.flight ?? tr?.plate;
    if (means && w.Declaration.BorderTransportMeans.ID !== means.trim()) fail("W6d WCO means of transport is the transport document's", `${at}: ${w.Declaration.BorderTransportMeans.ID} against ${means} (${tr!.type})`);
    const shipped = shippedInvoice(st, s);
    const amt = w.Declaration.InvoiceAmount;
    if (amt && shipped?.total !== undefined && amt.value !== shipped.total) fail("W6e WCO invoice amount is the invoice's", `${at}: ${amt.value} against ${shipped.total}`);
    const gross = packedLines(st, s, lines).total.grossKg;
    if ((w.Declaration.GoodsShipment.Consignment.GrossMassMeasure.value ?? 0) !== (gross || 0)) fail("W6f WCO gross mass is the sheet's", at);
    // W7: what the licensed broker approved stays, unless the declaration goes back to approval
    const k = `${walks}|${s.id}`, st8 = s.declaration.state;
    if (st8 === "approved" && !approved.has(k) && v.rated) { approved.set(k, { kwd: v.kwd, duty: d.kwd, rates: JSON.stringify(s.declaration.rates?.kwd ?? {}) }); keep("filing", st, s.id, cmd); }
    if (st8 === "not_ready" || st8 === "draft") approved.delete(k);
    const a = approved.get(k);
    if (a && (st8 === "approved" || st8 === "filed") && (a.kwd !== v.kwd || a.duty !== d.kwd)) fail("W7 the approved figures stay until approved again", `${at} (${st8}): value ${a.kwd} to ${v.kwd}, duty ${a.duty} to ${d.kwd}`);
  }
  // W8: the eBL's title by control (MLETR Art. 10, 11): only the holder endorses or transfers it, nothing after its surrender
  for (const id of s.docs) {
    const e = st.docs[id]?.ebl;
    if (!e?.steps.length) continue;
    let holder = e.steps[0].to, ended = false;
    for (const x of e.steps.slice(1) as (typeof e.steps[number] & { code?: string })[]) {
      if (x.kind === "endorsed" || x.kind === "transferred") {
        if (ended) fail("W8 nothing transfers after surrender or paper", `${at}: ${x.kind} after the end`);
        if (x.by !== holder) fail("W8b only the holder transfers", `${at}: ${x.kind} by ${x.by}, holder ${holder}`);
        holder = x.to;
      } else if (x.kind === "returned" || x.kind === "received") holder = x.to;
      // (asked by its holder, SREQ or AREQ; answered by the carrier's side, SURR accepted or SREJ refused; DCSA's codes)
      else if (x.kind === "surrendered" || x.kind === "paper") {
        if ((x.code === "SREQ" || x.code === "AREQ") && x.by !== holder) fail("W8c only the holder asks surrender", `${at}: by ${x.by}, holder ${holder}`);
        if (x.code !== "SREQ" && x.code !== "AREQ" && x.code !== "SREJ") ended = true;
      }
    }
    if (e.state === "active" && e.holder !== holder) fail("W8d the holder is the last endorsee", `${at}: ${e.holder} against ${holder}`);
  }
  // bank sets made at this step: kept for their PDFs
  for (const b of (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to)) keep("set", st, s.id, cmd, b.id);
  if (s.declaration.state === "filed" || isReleased(s)) { keep("record", st, s.id, cmd); keep("brief", st, s.id, cmd); }
}

// wrap every command
for (const [name, fn] of Object.entries(COMMANDS)) {
  if (typeof fn !== "function") continue;
  (COMMANDS as Record<string, unknown>)[name] = (...a: unknown[]) => {
    try { return (fn as (...x: unknown[]) => unknown)(...a); }
    finally { const st = a[0] as State; if (st && Array.isArray(st.shipments)) { try { onStep(st, name); } catch (e) { fail("W0 the check threw", `${name}: ${(e as Error).message}`); } } }
  };
}

// the walks run without a rate table (nothing is converted): the Central Bank's table of one day, so the amounts exist
// to compare (the walks' own checks are theirs; a walk that reads "no exchange rate loaded" is not this file's concern)
setRates({ USD: 0.30695, EUR: 0.33612, SAR: 0.08185, CNY: 0.0425, AED: 0.0836, TRY: 0.0075, INR: 0.0035, GBP: 0.39 }, { date: "2026-12-21", source: "Central Bank of Kuwait" });
if (process.env.SILA_R33_WALKS) (globalThis as { journeys?: string }).journeys = process.env.SILA_R33_WALKS;
// (in CI's release run, every walk with every party's screens checked: SILA_WALKS=full; the quick lane before a commit
// leaves it, as it takes four minutes on the picked walks alone)
const FULL = process.env.SILA_WALKS === "full" || !!process.env.SILA_R33_WALKS;
if (FULL) await import("./journeys.test");

describe.skipIf(!FULL)("audit r3-3: every output at every step of the walks", () => {
  it("the declaration sheet, its duties, the WCO data and the eBL agree with the file at every step", () => {
    console.log(`walks ${walks}, steps ${steps}, file states checked ${filesChecked}, snapshots ${snaps.length}`);
    expect(walks).toBeGreaterThan(0);
    expect(Object.fromEntries(broken)).toEqual({});
  });

  it("the PDFs made at their steps carry the file's figures", async () => {
    const { filingPdf } = await import("../src/pdf/filing");
    const { bankSetPdf } = await import("../src/pdf/bank-set");
    const { recordPdf } = await import("../src/pdf/record");
    const { pdfText } = await import("../src/reader/text");
    const text = async (b: Uint8Array) => ((await pdfText(Buffer.from(b)))?.text ?? "").replace(/\s+/g, " ");
    const bad = new Map<string, string[]>();
    const no = (k: string, eg: string) => { const x = bad.get(k) ?? []; if (x.length < 4) x.push(eg); bad.set(k, x); };
    for (const x of snaps) {
      const s = x.st.shipments.find((f) => f.id === x.id)!;
      const at = `${x.kind} ${x.id} walk ${x.walk} at ${x.cmd}`;
      if (x.kind === "filing" && s.broker) {
        const t = await text((await filingPdf(x.st, s, x.st.orgs[s.broker], async () => null, "https://sila-trading.com")).bytes);
        const d = sheetDuty(x.st, s), v = customsValue(x.st, s);
        for (const e of d.each) if (!t.includes(fils(e.cifKwd)) || !t.includes(fils(e.dutyKwd))) no("P1 the filing package's items are the sheet's", `${at}: ${fils(e.cifKwd)} / ${fils(e.dutyKwd)}`);
        if (v.rated && v.invoice && !t.includes(fils(v.kwd))) no("P1b the filing package states box 28", `${at}: ${fils(v.kwd)}`);
        const carried = filingDocs(x.st, s);
        for (const doc of carried) if (doc.number && !t.includes(doc.number)) no("P1c the filing package lists the documents it carries", `${at}: ${doc.type} ${doc.number}`);
        // every document a value of the sheet comes from is in the package
        for (const r of sheetRows(x.st, s, x.st.orgs[s.broker], en)) // (the company's own papers, its import licence and registration, are on its account with customs, not attached to a
        // declaration: research/22 §3, "no file lists them")
        if (r.from && !["IL", "CR", "CBL"].includes(r.from.type) && !carried.some((dd) => dd.id === r.from!.id) && !carried.some((dd) => dd.type === r.from!.type))
          no("P1d the package carries the documents the sheet's values come from", `${at}: ${r.k} from ${r.from.type} ${r.from.number}`);
      }
      if (x.kind === "set") {
        const set = (x.st.bankSets ?? []).find((b) => b.id === x.set) as BankSet;
        const t = await text((await bankSetPdf(x.st, set, async () => null, "https://sila-trading.com")).bytes);
        for (const id of set.docs) { const dd = x.st.docs[id]; if (dd?.number && !t.includes(dd.number)) no("P2 the bank set lists its documents", `${at}: ${dd.type} ${dd.number}`); }
        if (s.payment === "cad") { const due = collectionDue(x.st, set); if (due && !t.includes(due)) no("P2b a collection's schedule states the amount asked", `${at}: asked ${due}; the schedule "${t.match(/Amount .{0,40}/)?.[0]}"; set ${set.docs.map((id) => `${x.st.docs[id]?.type}:${x.st.docs[id]?.total ?? "-"}`).join(" ")}; invoice on file ${docOf(x.st, s, "INV")?.total ?? "none"}`); }
      }
      if (x.kind === "record") {
        const t = await text((await recordPdf(x.st, s, s.importer, new Date("2026-12-24T00:00:00Z"))).bytes);
        for (const id of currentDocs(x.st, s)) { const dd = x.st.docs[id]; if (dd?.number && !t.includes(dd.number)) no("P3 the Record lists every current document", `${at}: ${dd.type} ${dd.number}`); }
        const steps = (t.match(/\d{1,2} [A-Z][a-z]{2} \d{4}, \d{2}:\d{2}/g) ?? []).length;
        if (steps < s.events.length) no("P3b the Record has every step", `${at}: ${steps} dated rows for ${s.events.length} events`);
      }
    }
    console.log(`PDFs read: ${snaps.length}`);
    expect(Object.fromEntries(bad)).toEqual({});
  }, 600_000);
});
afterAll(() => { if (broken.size) console.log(JSON.stringify(Object.fromEntries(broken), null, 1)); });
