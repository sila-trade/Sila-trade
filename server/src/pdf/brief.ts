import { PDFDocument } from "pdf-lib";
import { type BriefFigures, monthName, PROBLEMS, type Problem, SIGNALS, type SignalKind } from "@core/brief";
import { COUNTRY, POSTS } from "@core/catalog";
import { stage } from "@core/engine";
import type { Shipment, State } from "@core/types";
import { A4, day, fontsOf, M, MUTED, stamp, writer } from "./kit";
import { finish, type Seal } from "./seal";

// A post's integrity brief for a month as one PDF, made by Sila on the server at the start of the next month and kept
// with its fingerprint (`recordBrief`): the month's figures for the head of the post, then the files they count, so
// each figure can be traced to a file.

const STAGE: Record<string, string> = { collecting: "Collecting", problems: "Problems", ready: "Ready", declared: "Declared", released: "Released", cancelled: "Cancelled" };

export async function briefPdf(st: State, o: { id: string; post: string; month: string; figures: BriefFigures; files: Shipment[]; at: Date }, publicUrl: string, seal: Seal | null = null) {
  const { id, post, month, figures: g, files, at } = o;
  const out = await PDFDocument.create({ updateMetadata: false });
  const f = await fontsOf(out);
  const w = writer(out, f);
  const where = POSTS[post]?.name.en ?? post;
  const pct = (n: number, of: number) => (of ? ` (${Math.round((n / of) * 100)}%)` : "");
  const table = (rows: [string, string][]) => { for (const [l, v] of rows) w.row([{ t: l, x: M, w: 300 }, { t: v, x: M + 310, w: A4.w - 2 * M - 310 }], 9); };

  w.text("Sila", { size: 11, font: f.b, color: MUTED });
  w.text(`Integrity brief · ${monthName(month)}`, { size: 17, font: f.b, gap: 2 });
  w.text(`${where} · ${id}`, { size: 10, color: MUTED, gap: 4 });
  w.rule();
  const facts: [string, string][] = [
    ["Files shared during the month", String(g.files)],
    ["Reviewed by customs before arrival", `${g.reviewed}${pct(g.reviewed, g.files)}`],
    ["Shared before arrival, on average", `${g.noticeDays} day${g.noticeDays === 1 ? "" : "s"}`],
    ["Problems caught before filing", String(g.caught)],
    ["Duty at stake", g.stake ? `KWD ${g.stake.toLocaleString("en-GB")} on ${g.staked} file${g.staked === 1 ? "" : "s"}` : "None found"],
    ["Invoices signed by a verified exporter", g.invoices ? `${g.signedByVerified} of ${g.invoices}` : "No invoices"],
    ...(g.onHold.length ? [["Exporters whose verification is on hold", g.onHold.map((x) => st.orgs[x]?.short.en ?? x).join(", ")]] as [string, string][] : []),
  ];
  for (const [l, v] of facts) w.row([{ t: l, x: M, w: 200, color: MUTED }, { t: v, x: M + 210, w: A4.w - 2 * M - 210 }], 9.5);

  const counted = <K extends string>(names: Record<K, { en: string }>, n: Record<K, number>) =>
    (Object.keys(names) as K[]).filter((k) => (n[k] ?? 0) > 0).sort((a, c) => n[c] - n[a]).map((k) => [names[k].en, `${n[k]} file${n[k] === 1 ? "" : "s"}`] as [string, string]);
  w.space(8);
  w.text("Problems by type", { size: 12, font: f.b, gap: 2 });
  const problems = counted<Problem>(PROBLEMS, g.problems as Record<Problem, number>);
  if (problems.length) table(problems); else w.text("No problems on these files.", { color: MUTED });
  w.space(8);
  w.text("Signals", { size: 12, font: f.b, gap: 2 });
  const signals = counted<SignalKind>(SIGNALS, g.signals as Record<SignalKind, number>);
  if (signals.length) table(signals); else w.text("No signals on these files.", { color: MUTED });
  if (g.origins.length) {
    w.space(8);
    w.text("Where the goods come from", { size: 12, font: f.b, gap: 2 });
    table(g.origins.map(([cc, n]) => [(COUNTRY[cc] ?? { en: cc }).en, `${n} file${n === 1 ? "" : "s"}${pct(n, g.files)}`]));
  }
  w.space(8);
  w.text("Where the files stand now", { size: 12, font: f.b, gap: 2 });
  table(Object.entries(g.stages).filter(([, n]) => n > 0).map(([k, n]) => [STAGE[k] ?? k, `${n} file${n === 1 ? "" : "s"}`]));

  if (files.length) {
    w.space(8);
    w.text("The files", { size: 12, font: f.b, gap: 2 });
    const widths = [66, 108, 80, 58, 58, 52], heads = ["File", "Importer", "From", "Shared", "Arrival", "Stage", "Problems"];
    const cols = heads.map((h, i) => { const x = M + widths.slice(0, i).reduce((a, n) => a + n + 4, 0); return { h, x, w: widths[i] ?? A4.w - M - x }; });
    w.row(cols.map((c) => ({ t: c.h, x: c.x, w: c.w, color: MUTED })), 8);
    const keys = new Set(Object.keys(PROBLEMS));
    for (const s of [...files].sort((a, c) => (a.customs.sharedAt ?? a.createdAt).localeCompare(c.customs.sharedAt ?? c.createdAt))) {
      const n = s.checks.filter((c) => keys.has(c.key) && (c.state === "fail" || c.state === "warn")).length;
      w.row([
        { t: s.id, x: cols[0].x, w: cols[0].w, font: f.m },
        { t: st.orgs[s.importer]?.short.en ?? "-", x: cols[1].x, w: cols[1].w },
        { t: (COUNTRY[s.origin.country] ?? { en: s.origin.country }).en, x: cols[2].x, w: cols[2].w },
        { t: day(s.customs.sharedAt ?? s.createdAt), x: cols[3].x, w: cols[3].w },
        { t: day(s.eta), x: cols[4].x, w: cols[4].w },
        { t: STAGE[stage(s)] ?? stage(s), x: cols[5].x, w: cols[5].w },
        { t: n ? String(n) : "-", x: cols[6].x, w: cols[6].w },
      ], 8);
    }
  }

  w.rule(8);
  w.text(`Counted from the files shared with ${where} during ${monthName(month)}, as they stood on ${day(at.toISOString())}. Check this PDF at ${publicUrl}/verify/ by its SHA-256.`, { size: 7.5, color: MUTED });
  const pages = stamp(out, f, id);
  out.setTitle(`${id} · Integrity brief, ${where}, ${monthName(month)}`); out.setAuthor("Sila"); out.setCreator("Sila"); out.setProducer("Sila");
  out.setSubject("Integrity brief"); out.setCreationDate(at); out.setModificationDate(at);
  return { bytes: await finish(out, seal, at, "Sila made this brief from the files shared with the post"), pages };
}
