import { PDFDocument } from "pdf-lib";
import { CHECK_STATE, docNamed } from "@core/catalog";
import { originsNamed } from "@core/engine";
import { modeTerms } from "@core/mode-words";
import { roleOn } from "@core/parties-card";
import { currentDocs } from "@core/view";
import { HOME } from "@core/home";
import type { Shipment, State } from "@core/types";
import { A4, both, day, fontsOf, type Lead, M, MUTED, stamp, two, writer } from "./kit";
import { finish, type Seal } from "./seal";

// A file's record as one PDF, for whoever sees the file, as they see it (the owner, 11 December: "one download of a
// file's full record"): the file, its parties, the documents with their versions and fingerprints, its checks with
// their results, and every step in order. Made when asked, from the viewer's own projection, so it holds nothing the viewer's screen doesn't; the
// documents themselves are each downloaded from the file. In Arabic and English, the reader's language first, and for an
// Arabic reader right to left, its pages numbered in Arabic (audit 228 KUX-11: the importer's and customs' copy).

export async function recordPdf(st: State, s: Shipment, viewer: string, when: Date, seal: Seal | null = null, lead: Lead = "en") {
  const t2 = (b: { en: string; ar: string }) => two(b, lead);
  const w2 = (en: string, ar: string) => both(en, ar, lead);
  const at = (iso: string) => new Date(iso).toLocaleString(HOME.locale[lead], { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: HOME.timeZone });
  const out = await PDFDocument.create({ updateMetadata: false });
  const f = await fontsOf(out);
  const w = writer(out, f, lead);
  const org = (id?: string) => (id && st.orgs[id] ? t2(st.orgs[id].name) : "-");
  const wide = A4.w - 2 * M;

  w.text("Sila", { size: 11, font: f.b, color: MUTED });
  w.text(w2(`File record · ${s.id}`, `سجل الملف · ${s.id}`), { size: 17, font: f.b, gap: 2 });
  w.text(t2(s.goods), { size: 10, color: MUTED, gap: 4 });
  w.rule();
  const facts: [string, string][] = [
    [w2("Importer", "المستورد"), org(s.importer)],
    [w2("Origin", "المنشأ"), t2(originsNamed(s))],
    [w2("Transport", "النقل"), t2(modeTerms(s.mode).name)],
    [w2("Opened", "فُتح"), s.events[0] ? day(s.events[0].at, lead) : "-"],
  ];
  for (const [l, v] of facts) w.row([{ t: l, x: M, w: 160, color: MUTED }, { t: v, x: M + 170, w: wide - 170 }], 9.5);

  w.space(8);
  w.text(w2("Parties", "الأطراف"), { size: 12, font: f.b, gap: 2 });
  const parties = [...new Set([s.importer, s.exporter, ...(s.suppliers ?? []), s.forwarder, s.line, s.agent, s.broker, s.bank])]
    .filter((o): o is string => !!o && !!st.orgs[o]);
  for (const o of parties) {
    const role = roleOn(st, s, o);
    w.row([{ t: role.en ? t2(role) : "-", x: M, w: 160, color: MUTED }, { t: org(o), x: M + 170, w: wide - 170 }], 9);
  }

  w.space(8);
  w.text(w2("Documents", "المستندات"), { size: 12, font: f.b, gap: 2 });
  const docs = currentDocs(st, s).map((id) => st.docs[id]).filter((d) => !!d);
  if (!docs.length) w.text(w2("No documents yet.", "لا مستندات بعد."), { color: MUTED });
  for (const d of docs) {
    w.row([
      { t: `${t2(docNamed(s, d))}\n${d.number || "-"} · v${d.version}`, x: M, w: 200 },
      { t: `${org(d.addedFor ?? d.issuer)}\n${at(d.at)}`, x: M + 210, w: 150, color: MUTED },
      { t: d.file?.sha256 ?? "-", x: M + 370, w: wide - 370, color: MUTED },
    ], 8);
  }

  // the file's checks as its screen shows them to this viewer, each with its result (audit 4 FD-05: the record had none)
  w.space(8);
  w.text(w2("Checks", "الفحوص"), { size: 12, font: f.b, gap: 2 });
  if (!s.checks.length) w.text(w2("No checks yet.", "لا فحوص بعد."), { color: MUTED });
  for (const c of s.checks) w.row([{ t: t2(c.label), x: M, w: wide - 170 }, { t: t2(CHECK_STATE[c.state].label), x: M + wide - 160, w: 160, color: MUTED }], 8.5);

  w.space(8);
  w.text(w2("Every step, in order", "كل خطوة، بالترتيب"), { size: 12, font: f.b, gap: 2 });
  for (const e of s.events) {
    w.row([
      { t: at(e.at), x: M, w: 110, color: MUTED },
      { t: e.withheld ? w2("A step not shown to you", "خطوة لا تظهر لكم") : `${t2(e.action)}\n${t2(e.actor)}`, x: M + 120, w: wide - 120 },
    ], 8);
  }

  w.rule(8);
  w.text(w2(`Made by Sila for ${st.orgs[viewer] ? st.orgs[viewer].name.en : viewer} on ${day(when.toISOString())}, from the file as it is shown to them. Each document's fingerprint (SHA-256) identifies its file.`,
    `أعدّته صلة لـ${st.orgs[viewer] ? st.orgs[viewer].name.ar : viewer} في ${day(when.toISOString(), "ar")}، من الملف كما يظهر لهم. تعرّف بصمة كل مستند (SHA-256) ملفَّه.`), { size: 7.5, color: MUTED });
  const pages = stamp(out, f, s.id, lead);
  out.setTitle(`${s.id} · File record`); out.setAuthor("Sila"); out.setCreator("Sila"); out.setProducer("Sila");
  out.setSubject("File record"); out.setCreationDate(when); out.setModificationDate(when);
  return { bytes: await finish(out, seal, when, "Sila made this record from the file"), pages };
}
