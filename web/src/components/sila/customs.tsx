"use client";
import { atCustoms } from "@/lib/sila/policy";
import { govName } from "@/lib/sila/law";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, CircleAlert, CircleCheck, CircleDashed, CircleX, FileSearch, FileText, Scale, ShieldAlert, ShieldCheck } from "lucide-react";
import { fmtDate, fmtNum } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import { docOf, exportGaps, isDeclared, land, landIn, originClaim, progress, shippedInvoice, statesOrigin } from "@/lib/sila/engine";
import { deciders, decisionOf, forAgency, outcomeName, pathName, regimeOf } from "@/lib/sila/agency";
import { type Bi, lowerFirst } from "@/lib/i18n";
import type { Me } from "@/lib/sila/me";
import { askDocuments, askQuestion } from "@/lib/sila/store";
import { attentionOf, signalsOf, valueReview, type ValueFinding } from "@/lib/sila/signals";
import type { Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, Flag, More } from "../ui";
import { AnswerBy, byOf, OrgLine, rel, useNow, useTx } from "./bits";
import { TariffNote } from "./tariff-codes";
import { DocInline } from "./doc-inline";
import { isOpenForCustoms, sharedAt } from "@/lib/sila/brief";
import { dotted } from "@/lib/sila/tariff";
import { ownDuty, sheetDuty } from "@/lib/sila/filing";
import { Cites } from "./law";
import { customsValue } from "@/lib/sila/value";
import { ValueAndDuty } from "./goods";
import { HOME } from "@/lib/sila/home";
import { LIVE } from "@/lib/mode";
import { postCounts, wantPosts } from "@/lib/live/state";

/** Every customs post: every officer sees the files sent to any of them. */
export const ALL_POSTS = Object.keys(POSTS);
/**
 * The posts an officer answers for: their own post, or every post for the pre-arrival desk (no post). Where their desk
 * opens, what they are told of, and, for a head, the post's brief and settings.
 */
export const ownPosts = (me: Me) => (me.person.post ? [me.person.post] : ALL_POSTS);
/** The first post an officer answers for (the head's post for the monthly brief). */
export const postOf = (me: Me) => ownPosts(me)[0];

export { sharedAt };

const LOCATION = "sila:customs-location";
/**
 * The location an officer's desk shows: "all", or one post. It opens on their own post (every post for the pre-arrival
 * desk), and remembers the last one picked on this device.
 */
export function useLocation(me: Me | null | undefined): [string, (post: string) => void] {
  const home = me?.person.post ?? "all";
  const [picked, setPicked] = useState<string | null>(() => {
    try { const v = typeof window === "undefined" ? null : window.localStorage.getItem(LOCATION); return v && (v === "all" || POSTS[v]) ? v : null; } catch { return null; }
  });
  const set = (post: string) => { setPicked(post); try { window.localStorage.setItem(LOCATION, post); } catch { /* the choice lasts for this visit */ } };
  // live, the files of the posts shown are read (the server reads the officer's own post's, unless asked for more)
  const shown = picked ?? home, ready = !!me;
  useEffect(() => { if (LIVE && ready) void wantPosts(shown).catch(() => {}); }, [shown, ready]);
  return [shown, set];
}

/**
 * Where the officer is looking: every post, or one, with how many open files each has (customs' count unless given;
 * live, the server's, which reads the files of the posts shown only: state.ts, wantPosts).
 */
export function LocationPicker({ st, value, onChange, count }: { st: State; value: string; onChange: (post: string) => void; count?: (posts: string[]) => number }) {
  const { L } = useT();
  const tx = useTx();
  const server = LIVE ? postCounts() : undefined;
  const n = server ? (posts: string[]) => posts.reduce((k, p) => k + (server[p] ?? 0), 0) : count ?? ((posts: string[]) => sharedAt(st, posts).filter(isOpenForCustoms).length);
  return (
    <label className="flex items-center gap-2 text-[12.5px] text-muted">
      <span className="shrink-0">{tx("Location", "الموقع")}</span>
      <select aria-label={tx("Location", "الموقع")} value={value} onChange={(e) => onChange(e.target.value)} className={cx(field, "w-auto min-w-0 py-2 text-fg")}>
        <option value="all">{tx("All posts", "كل المراكز")} ({n(ALL_POSTS)})</option>
        {ALL_POSTS.map((p) => <option key={p} value={p}>{L(POSTS[p].name)} ({n([p])})</option>)}
      </select>
    </label>
  );
}

export { isOpenForCustoms };

/**
 * Each agency whose release the goods need, in a few words for a list: "PAFN: not planned yet", "PAFN: samples for the
 * lab", "PAI: released". Customs' release follows theirs.
 */
export function agencyNotes(st: State, s: Shipment): Bi[] {
  const bodies = deciders(st, s);
  return Object.values(st.orgs).filter((o) => o.kind === "agency" && !o.removed && forAgency(st, s, o)).map((o) => {
    const side = s.agencies?.[o.id];
    // its decision as the file holds it: from its desk, or as the broker or the importer recorded it from its notice
    const body = bodies.find((d) => d.org?.id === o.id), dec = body ? decisionOf(st, s, body) : undefined;
    // an agency without paths of its own to plan checks the documents and decides in its system
    const what = dec ? outcomeName(o, dec.kind) : side?.plan ? pathName(o, side.plan.path)
      : Object.keys(regimeOf(o)?.paths ?? {}).length ? { en: "not planned yet", ar: "لم يُخطط بعد" }
      : side?.checked ? { en: "documents checked", ar: "دقّقت المستندات" } : { en: "documents not checked yet", ar: "لم تُدقّق المستندات بعد" };
    const first = (x: string) => x.split(/[;:]/)[0];
    const name = govName(o);
    return { en: `${name.en}: ${lowerFirst(first(what.en))}`, ar: `${name.ar}: ${first(what.ar)}` };
  });
}

/**
 * A shared file as a row, compact for long lists: what it is and when it lands; who sends it to whom and where; its
 * flag, and a tick once a colleague reviewed it; then the agencies' state, the documents still to come and whether it's
 * declared.
 */
export function PackRow({ s, st, ranked }: { s: Shipment; st: State; ranked?: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const sig = signalsOf(st, s, now);
  const level = attentionOf(sig);
  const reviewer = s.customs.reviewed ? st.people[s.customs.reviewed.by] : undefined;
  const { done, total } = progress(s);
  const fixing = s.checklist.filter((i) => i.state === "needs_correction").length;
  const exp = st.orgs[s.exporter], imp = st.orgs[s.importer];
  const notes = [
    ...agencyNotes(st, s).map((x) => L(x)),
    // where the documents stand: what is in has passed Sila's checks, or how many are back with their senders
    fixing ? tx(`${done} of ${total} documents checked · ${fixing} being corrected`, `${done} من ${total} مستندات مفحوصة · ${fixing} قيد التصحيح`)
      : done < total ? tx(`${done} of ${total} documents in and checked`, `${done} من ${total} مستندات مقدّمة ومفحوصة`) : "",
    isDeclared(s) ? (s.declaration.tempNo ? tx(`Filed in the customs system · ${s.declaration.tempNo}`, `قُدّم في النظام الجمركي · ${s.declaration.tempNo}`) : tx("Declaration approved", "البيان معتمد")) : "",
  ].filter(Boolean);
  return (
    <Link href={`/customs/pack/?id=${s.id}`} className="block px-5 py-3 hover:bg-surface-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="flex min-w-0 items-baseline gap-2"><span className="ltr shrink-0 font-mono text-[12px] text-faint">{s.id}</span><span className="truncate text-[13.5px] font-semibold">{L(s.goods)}</span></span>
        <span className="shrink-0 text-[12.5px] font-medium">{s.eta ? fmtDate(s.eta, lang) : <span className="font-normal text-muted">{tx("Arrival not known", "الوصول غير معروف")}</span>}</span>
      </div>
      <div className="mt-0.5 flex items-baseline justify-between gap-3 text-[12px] text-muted">
        <span className="min-w-0 truncate"><Flag cc={exp?.country ?? s.origin.country} /> {L(exp?.short ?? { en: "", ar: "" })} → {L(imp?.short ?? { en: "", ar: "" })} · {L(POSTS[s.post].name)}</span>
        {s.eta && <span className="shrink-0">{rel(s.eta, lang, now)}</span>}
      </div>
      <div className="mt-1.5 flex min-w-0 items-center gap-2 text-[12px]">
        {/* under its level's heading the row doesn't say the level again */}
        {!ranked && <Badge tone={level === "high" ? "bad" : level === "medium" ? "warn" : level === "low" ? "neutral" : "ok"}>{level === "high" ? tx("Look closely", "يستحق التدقيق") : level === "medium" ? tx("Worth a check", "يستحق المراجعة") : level === "low" ? tx("Minor signals", "مؤشرات طفيفة") : tx("No signals", "لا مؤشرات")}{sig.length > 1 ? ` · ${sig.length}` : ""}</Badge>}
        {/* reviewed by a colleague: a tick, who and when, so nobody reviews it twice */}
        {s.customs.reviewed && <><Badge tone="ok"><Check className="size-3.5" />{tx("Reviewed", "رُوجع")}</Badge>
          <span className="shrink-0 text-faint">{reviewer ? `${L(reviewer.name)} · ` : ""}{rel(s.customs.reviewed.at, lang, now)}</span></>}
        {sig[0] && <span className="min-w-0 truncate text-muted">{L(sig[0].text)}{sig[0].stake && !/at stake/.test(sig[0].text.en) ? tx(` · about ${HOME.currency.code} ${fmtNum(Math.round(sig[0].stake), lang)} at stake`, ` · نحو ${fmtNum(Math.round(sig[0].stake), lang)} ${HOME.currency.ar} معرّضة للخطر`) : ""}</span>}
      </div>
      {notes.length > 0 && <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] text-muted">
        {notes.map((n) => <span key={n}>{n}</span>)}
      </div>}
    </Link>
  );
}

const FOUND_ICON = { ok: CircleCheck, warn: CircleAlert, bad: CircleX, none: CircleDashed } as const;
const FOUND_TONE = { ok: "text-ok", warn: "text-warn", bad: "text-bad", none: "text-faint" } as const;

/** One comparison and what it found, with what it was compared with. */
function Found({ name, f }: { name: string; f: ValueFinding }) {
  const { L } = useT();
  const Icon = FOUND_ICON[f.state];
  return (
    <li className="flex items-start gap-2">
      <Icon className={cx("mt-0.5 size-3.5 shrink-0", FOUND_TONE[f.state])} />
      <span className="min-w-0"><span className="text-fg">{name}</span><span className={cx("block", f.state === "bad" ? "text-bad" : f.state === "warn" ? "text-warn" : "text-muted")}>{L(f.text)}</span></span>
    </li>
  );
}

/**
 * The value, as customs weighs it before arrival (07 §8.2): the customs value and the duty on the documents' figures,
 * then what Sila compared it with, line by line, and what each comparison found (or why there was nothing to compare
 * with); then the officer's own comparison with the value declared in MicroClear. Nothing is decided in Sila.
 */
export function ValueCard({ s, st, me }: { s: Shipment; st: State; me?: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [declared, setDeclared] = useState("");
  const [by, setBy] = useState("");
  const inv = docOf(st, s, "INV");
  if (!inv) return (
    <Card>
      <CardHeader title={tx("Value", "القيمة")} sub={tx("Waiting for the exporter's invoice", "بانتظار فاتورة المصدّر")} />
    </Card>
  );
  const v = customsValue(st, s);
  const review = valueReview(st, s);
  // (of an invoice shipped in parts, the part this file carries is what is declared)
  const total = (shippedInvoice(st, s) ?? inv).total ?? 0;
  const d = Number(declared.replace(/[^\d.]/g, ""));
  const gap = d && total ? Math.round(((total - d) / total) * 1000) / 10 : null;
  const many = (review?.lines.length ?? 0) > 1;
  return (
    <Card>
      <CardHeader title={tx("Value", "القيمة")}
        action={review?.stake ? <span className="text-[12.5px] font-medium text-warn">{tx(`Duty at stake: about ${HOME.currency.code} ${fmtNum(Math.round(review.stake), lang)}`, `الرسوم المعرّضة للخطر: نحو ${fmtNum(Math.round(review.stake), lang)} ${HOME.currency.ar}`)}</span> : undefined} />
      {/* duty at stake on the price: customs asks for proof of the price paid (the remittance), which the importer sends */}
      {!!review?.stake && me?.ws === "customs" && (() => {
        // customs' own request, as its questions hold it (the item it opens is the importer's, on a list customs doesn't get)
        const asked = s.customs.questions.filter((q) => q.type === "REMIT" && !q.org).pop();
        return <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 py-3 text-[12.5px]">{asked ? <span className="text-muted">{asked.state === "answered" ? tx(`Proof of the price paid is in, ${fmtDate(asked.answer?.at ?? asked.at, "en")}.`, `وصل إثبات الثمن المدفوع، ${fmtDate(asked.answer?.at ?? asked.at, "ar")}.`) : tx(`Proof of the price paid asked for on ${fmtDate(asked.at, "en")}.`, `طُلب إثبات الثمن المدفوع في ${fmtDate(asked.at, "ar")}.`)}</span>
          : <><button onClick={() => askDocuments(me.actor, s.id, [{ type: "REMIT", text: { en: "Proof of the price paid for this invoice: the remittance or the bank's payment advice", ar: "إثبات الثمن المدفوع عن هذه الفاتورة: الحوالة أو إشعار الدفع من البنك" } }], byOf(by))} className="font-medium text-accent-text hover:underline">{tx("Ask for proof of the price paid", "اطلبوا إثبات الثمن المدفوع")}</button>
            <AnswerBy id="remit-by" value={by} onChange={setBy} /></>}</div>;
      })()}
      {/* what the duty comes to on the documents' figures, for the officer to set against the declaration */}
      <div className="border-t border-line px-5 py-3.5 text-[12.5px]"><ValueAndDuty v={v} est={sheetDuty(st, s)} said={ownDuty(st, s, { L, tx, lang })} /></div>
      {review && (
        <div className="border-t border-line px-5 py-3.5 text-[12.5px]">
          <h3 className="font-medium text-fg">{tx("What Sila compared it with", "ما قارنته صلة به")}</h3>
          {review.lines.map((x, i) => (
            <div key={i} className="mt-2.5">
              {many && <div className="mb-1 truncate font-medium text-fg">{L(x.line.desc)} <span className="ltr font-mono text-[12px] font-normal text-faint">{x.line.hs}</span></div>}
              <ul className="space-y-1.5">
                <Found name={tx("Kuwait's import prices for the product", "أسعار واردات الكويت من المنتج")} f={x.bench} />
              </ul>
            </div>
          ))}
          <ul className="mt-2.5"><Found name={tx("The export declaration", "بيان التصدير")} f={review.export} /></ul>
        </div>
      )}
      <div className="border-t border-line bg-surface-2/50 px-5 py-4">
        <label htmlFor="declared" className="flex items-center gap-1.5 text-[12.5px] font-medium text-fg"><Scale className="size-3.5 text-muted" />{tx("Compare with the declaration in the customs system", "قارن بالبيان في النظام الجمركي")}</label>
        {/* Sila isn't connected to MicroClear: the officer reads the declared value there and enters it here to compare */}
        <p className="mb-2.5 mt-1 text-[12px] text-muted">
          {tx("Enter the invoice value declared in the customs system.", "أدخلوا قيمة الفاتورة المصرّح بها في النظام الجمركي.")}
          {!(s.declaration.tempNo || s.declaration.finalNo) && <span className="text-faint"> {tx("Not declared yet.", "لم يُقدَّم البيان بعد.")}</span>}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[12.5px] text-muted">{inv.currency}</span>
          <input id="declared" value={declared} onChange={(e) => setDeclared(e.target.value)} inputMode="decimal" className={cx(field, "py-2")} placeholder={tx("Declared value", "القيمة المصرّح بها")} />
        </div>
        {gap !== null && (
          <div className={cx("mt-2.5 flex items-start gap-2 rounded-xl px-3 py-2 text-[12.5px]", gap > 5 ? "bg-bad-soft text-bad" : gap < -5 ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok")}>
            {gap > 5 ? <ShieldAlert className="mt-0.5 size-4 shrink-0" /> : <ShieldCheck className="mt-0.5 size-4 shrink-0" />}
            <span>{gap > 5 ? tx(`Declared ${gap}% below the exporter's invoice. Possible undervaluation.`, `مصرّح به أقل بنسبة ${gap}% من فاتورة المصدّر. احتمال تخفيض القيمة.`)
              : gap < -5 ? tx(`Declared ${-gap}% above the invoice. Freight or insurance may be included.`, `مصرّح به أعلى بنسبة ${-gap}% من الفاتورة. قد يشمل الشحن أو التأمين.`)
                : tx("Matches the exporter's invoice.", "يطابق فاتورة المصدّر.")}</span>
          </div>
        )}
      </div>
    </Card>
  );
}

/** The exporter's own signed invoice: its lines, each with its code and duty, and the invoice as signed. */
export function InvoiceCompare({ s, st }: { s: Shipment; st: State }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [showInv, setShowInv] = useState(false);
  const inv = docOf(st, s, "INV");
  const exp = st.orgs[s.exporter];
  if (!inv) return null;
  const total = inv.total ?? 0;
  return (
    <Card>
      <CardHeader title={<>{tx("Exporter's invoice", "فاتورة المصدّر")} · <span className="ltr tabular-nums">{`${inv.currency} ${fmtNum(total, lang)}`}</span></>} sub={<span className="inline-flex flex-wrap items-center gap-1.5">{tx("Signed by", "وقّعها")} {L(st.people[inv.person]?.name ?? { en: "", ar: "" })} · <OrgLine org={exp} /> · {fmtDate(inv.at, lang)}</span>} />
      <div className="divide-y divide-line">
        {(inv.lines ?? []).map((l, i) => (
          <div key={i} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12.5px]">
            <span className="min-w-0"><span className="block truncate">{L(l.desc)}</span><span className="ltr block text-start font-mono text-[12px] text-faint">{l.hs} · {fmtNum(l.qty, lang)} {l.unit}</span><TariffNote hs={l.hs} /></span>
            <span className="shrink-0 tabular-nums">{fmtNum(l.value, lang)}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-line px-5 py-3">
        <button onClick={() => setShowInv(!showInv)} aria-expanded={showInv} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
          <FileText className="size-3.5" />{showInv ? tx("Hide the invoice", "إخفاء الفاتورة") : tx("Open the invoice as signed", "افتحوا الفاتورة كما وُقّعت")}
        </button>
        {showInv && <DocInline id={inv.id} st={st} onClose={() => setShowInv(false)} />}
      </div>
    </Card>
  );
}

/** A key and its value, in a card's list of facts. */
function Fact({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="flex justify-between gap-4 px-5 py-2.5"><dt className="shrink-0 text-muted">{k}</dt><dd className="min-w-0 text-end">{children}</dd></div>;
}

/**
 * Where the goods are from: each line's origin on the file, the invoice and, where the file has one, the certificate of
 * origin; an invoice that doesn't certify it; the certificate; the route; and, for a duty-free origin (GCC or Arab), whether the certificate backs it and the duty it waives.
 */
export function OriginCard({ s, st }: { s: Shipment; st: State }) {
  const { L, lang } = useT();
  const tx = useTx();
  // (a certificate only a credit called for comes to customs beyond its checklist: the latest sent counts all the same)
  const inv = docOf(st, s, "INV"), coo = docOf(st, s, "COO") ?? s.docs.map((id) => st.docs[id]).filter((d) => d?.type === "COO").sort((a, b) => b.at.localeCompare(a.at))[0];
  const check = s.checks.find((c) => c.key === "origin");
  const claim = originClaim(st, s);
  // the duty a claim saves, when the invoice's currency has a rate to work it out with
  const known = !!claim && Number.isFinite(claim.stake);
  const file = s.lines.length ? s.lines : inv?.lines ?? [];
  const name = (cc?: string) => (cc ? L(land(cc)) : tx("not yet", "لم تصل بعد"));
  const mismatch = file.some((l, i) => [inv?.lines?.[i]?.origin, coo?.lines?.[i]?.origin].some((x) => x && x !== l.origin));
  // the certificate's column only where the file has one or asks it: under Customs Instruction 43/2024 most don't
  const certified = !!coo || s.checklist.some((i) => i.type === "COO" && !i.question);
  const producer = coo?.producer ? st.orgs[coo.producer] : undefined;
  const form = coo?.form === "gcc" ? tx("GCC certificate of origin", "شهادة منشأ خليجية") : coo?.form === "arab" ? tx("Arab certificate of origin", "شهادة منشأ عربية") : tx("Certificate of origin", "شهادة منشأ");
  return (
    <Card>
      <CardHeader title={tx("Origin", "المنشأ")}
        action={check && check.state !== "pending" ? <Badge tone={check.state === "pass" ? "ok" : check.state === "warn" ? "warn" : "bad"}>{check.state === "pass" ? tx("Agrees", "متطابق") : claim?.state === "fail" && !mismatch ? tx("Not backed", "غير مُثبت") : check.state === "warn" ? tx("Worth a check", "يستحق المراجعة") : tx("Doesn't agree", "غير متطابق")}</Badge> : undefined} />
      {/* a duty-free claim the file doesn't back says so below, proof by proof */}
      {!(claim && (claim.state === "fail" || claim.state === "warn") && !mismatch) && <p className={cx("border-t border-line px-5 py-3 text-[12.5px]", check?.state === "fail" ? "text-bad" : check?.state === "warn" ? "text-warn" : "text-muted")}>{check && check.state !== "pending" ? L(check.detail) : certified ? tx("Waiting for the invoice and the certificate of origin", "بانتظار الفاتورة وشهادة المنشأ") : tx("Waiting for the invoice", "بانتظار الفاتورة")}</p>}
      <ul className="divide-y divide-line border-t border-line text-[12.5px]">
        {file.map((l, i) => {
          const said = [l.origin, inv?.lines?.[i]?.origin, coo?.lines?.[i]?.origin];
          return (
            <li key={i} className="px-5 py-2.5">
              <span className="block truncate">{L(l.desc)}</span>
              <span className="mt-0.5 flex flex-wrap gap-x-3 text-[12px] text-muted">
                {[tx("File", "الملف"), tx("Invoice", "الفاتورة"), tx("Certificate", "الشهادة")].slice(0, certified ? 3 : 2).map((k, j) => (
                  <span key={k} className={cx(said[j] && said[j] !== l.origin && "font-medium text-bad")}>{k}: {name(said[j])}</span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
      <dl className="divide-y divide-line border-t border-line text-[12.5px]">
        {/* (an invoice that doesn't give each line's origin is why a certificate is asked) */}
        {inv && !statesOrigin(inv) && <Fact k={tx("Invoice", "الفاتورة")}>{tx("Doesn't give each line's origin", "لا تذكر منشأ كل بند")}</Fact>}
        {coo && <Fact k={tx("Certificate", "الشهادة")}>{form} · <span className="ltr whitespace-nowrap">{coo.number}</span><span className="block text-[12px] text-faint">{L(coo.issuingBody ?? { en: "", ar: "" })}</span></Fact>}
        {producer && !claim && <Fact k={tx("Producer named", "المنتِج المذكور")}>{L(producer.short)}<span className="block text-[12px] text-faint">{producer.activity === "maker" ? tx("Registered to make goods", "مسجّلة للتصنيع") : producer.activity === "trader" ? tx("Registered to trade goods", "مسجّلة للتجارة") : tx("Activity not stated", "النشاط غير مذكور")}{producer.freeZone ? tx(` in the ${producer.freeZone.en}`, ` في ${producer.freeZone.ar}`) : ""}{producer.kyb?.checks.registry.ref ? <> · <span className="ltr whitespace-nowrap">{producer.kyb.checks.registry.ref}</span></> : ""}</span></Fact>}
        {s.origin.from && s.origin.from !== s.origin.country && <Fact k={tx("Shipped from", "شُحنت من")}>{name(s.origin.from)}{s.origin.place && <> · {L(s.origin.place)}</>}</Fact>}
      </dl>
      {/* the duty-free claim as its rule reads: each proof it needs, where the file stands on it, the duty it waives */}
      {claim && claim.state !== "pending" && (
        <div className="border-t border-line px-5 py-3.5 text-[12.5px]">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-semibold">{claim.group === "gcc" ? tx("Duty-free: GCC national products", "إعفاء: منتجات وطنية خليجية") : tx("Duty-free: Arab goods under GAFTA", "إعفاء: سلع عربية ضمن منطقة التجارة الحرة")}</span>
            {known && <span className={cx("font-medium", claim.state === "pass" ? "text-muted" : claim.state === "fail" ? "text-bad" : "text-warn")}>{claim.state === "pass" ? tx(`${HOME.currency.code} ${fmtNum(claim.stake, lang)} waived`, `${fmtNum(claim.stake, lang)} ${HOME.currency.ar} معفاة`) : tx(`${HOME.currency.code} ${fmtNum(claim.stake, lang)} at stake`, `${fmtNum(claim.stake, lang)} ${HOME.currency.ar} معرّضة للخطر`)}</span>}
          </div>
          <Cites cs={claim.rule} />
          <ul className="mt-2 space-y-1.5">
            {claim.proofs.map((p) => (
              <li key={p.key} className="flex items-start gap-2">
                {p.state === "ok" ? <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-ok" /> : p.state === "fails" ? <CircleX className="mt-0.5 size-3.5 shrink-0 text-bad" /> : <CircleDashed className="mt-0.5 size-3.5 shrink-0 text-warn" />}
                <span className="min-w-0"><span className="text-fg">{L(p.need)}</span>{p.detail && <span className={cx("block", p.state === "fails" ? "text-bad" : p.state === "ok" ? "text-muted" : "text-warn")}>{L(p.detail)}</span>}<Cites cs={p.cite} className="block" /></span>
              </li>
            ))}
          </ul>
          {known && claim.state !== "pass" && (
            <More show={tx("The duty if the claim fails", "الرسوم إن لم يثبت الإعفاء")} hide={tx("Hide", "إخفاء")} className="mt-2">
              <ul className="mt-1 space-y-0.5 text-muted">{claim.goods.map((g, i) => <li key={i} className="flex justify-between gap-3"><span className="min-w-0 truncate">{L(g.l.desc)} <span className="ltr font-mono text-[12px]">{dotted(g.l.hs)}</span></span><span className="ltr shrink-0 tabular-nums">{fmtNum(Math.round(g.value), lang)} × {g.rate}% = {fmtNum(Math.round(g.kwd), lang)}</span></li>)}</ul>
            </More>
          )}
          <p className="mt-2 text-[12px] text-faint">{tx("Customs decides the claim on the declaration, in the customs system.", "تقرر الجمارك في الإعفاء على البيان الجمركي، في النظام الجمركي.")}</p>
        </div>
      )}
    </Card>
  );
}

/**
 * The exporting country's export declaration against the invoice, product by product. Customs can ask the exporter
 * for it; the question lands on the exporter's checklist.
 */
export function ExportCard({ s, st, me }: { s: Shipment; st: State; me?: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const g = exportGaps(st, s);
  const check = s.checks.find((c) => c.key === "export");
  const asked = s.customs.questions.find((q) => q.type === "EXPORTDECL" && q.state === "open");
  const exp = st.orgs[s.exporter];
  // customs asks the importer's side, which passes the request to the supplier who filed it (passOn)
  const imp = st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" };
  const passed = !!asked && s.checklist.some((i) => i.question === asked.id && i.owner === s.exporter);
  const from = L(land(s.origin.from ?? s.origin.country));
  const ask = () => me && askQuestion(me.actor, s.id, {
    en: `Please send the export declaration filed in ${land(s.origin.from ?? s.origin.country).en} for these goods, with its reference.`,
    ar: `يرجى إرسال بيان التصدير المقدّم في ${land(s.origin.from ?? s.origin.country).ar} لهذه البضاعة، مع مرجعه.`,
  }, "EXPORTDECL");
  if (!g) return (
    <Card>
      <CardHeader title={tx("Export declaration", "بيان التصدير")} sub={asked ? tx(`Asked of ${L(imp)} on ${fmtDate(asked.at, lang)}${passed ? `, passed to ${L(exp?.short ?? { en: "", ar: "" })}` : ""}`, `طُلب من ${L(imp)} في ${fmtDate(asked.at, lang)}${passed ? `، وأحالته إلى ${L(exp?.short ?? { en: "", ar: "" })}` : ""}`) : tx(`Not on the file. The export declaration filed in ${landIn(s.origin.from ?? s.origin.country).en} states the goods and their value on leaving.`, `ليس في الملف. يذكر بيان التصدير المقدّم في ${from} البضاعة وقيمتها عند المغادرة.`)}
        action={me?.ws === "customs" && !asked && atCustoms(s) ? <button onClick={ask} className={cx(btn.secondary, "shrink-0 whitespace-nowrap")}><FileSearch className="size-4" />{tx("Ask the importer for it", "اطلبوه من المستورد")}</button> : undefined} />
    </Card>
  );
  const money = (v: number, cur?: string) => `${cur ?? s.currency} ${fmtNum(Math.round(v), lang)}`;
  return (
    <Card>
      <CardHeader title={<>{tx("Export declaration", "بيان التصدير")} · <span className="ltr whitespace-nowrap">{g.doc.number}</span></>} sub={<>{L(g.doc.issuingBody ?? { en: "", ar: "" })} · {fmtDate(g.doc.date, lang)}</>}
        action={check ? <Badge tone={check.state === "pass" ? "ok" : "bad"}>{check.state === "pass" ? tx("Matches the invoice", "يطابق الفاتورة") : tx("Differs from the invoice", "يختلف عن الفاتورة")}</Badge> : undefined} />
      <ul className="divide-y divide-line border-t border-line text-[12.5px]">
        {g.groups.map((x) => {
          const under = g.values.includes(x) || g.qty.includes(x);
          return (
            <li key={x.hs} className="px-5 py-2.5">
              <span className="block truncate">{L(x.desc)} <span className="ltr font-mono text-[12px] text-faint">{x.hs}</span></span>
              <span className="mt-0.5 flex flex-wrap gap-x-3 text-[12px] text-muted">
                <span>{tx("Export", "التصدير")}: {fmtNum(x.exportQty, lang)} {x.unit} · <span className="ltr">{money(x.exportValue, g.doc.currency)}</span></span>
                <span className={cx(under && "font-medium text-bad")}>{tx("Invoice", "الفاتورة")}: {fmtNum(x.invoiceQty, lang)} {x.unit} · <span className="ltr">{money(x.invoiceValue, g.inv.currency)}</span></span>
                {under && x.stake > 0 && <span className="font-medium text-warn">{tx(`about ${HOME.currency.code} ${fmtNum(Math.round(x.stake), lang)} of duty at stake`, `نحو ${fmtNum(Math.round(x.stake), lang)} ${HOME.currency.ar} من الرسوم معرّضة للخطر`)}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
