"use client";
import { BANK_DOCS, docsWithBank, heldBack, heldForCredit, heldForProforma } from "@/lib/sila/bank";
import { spellOut } from "@/lib/sila/spell";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CircleAlert, FileText, Plane, Ship, Truck, type LucideIcon } from "lucide-react";
import { type Bi, type Lang, owns, tidy, lowerFirst } from "@/lib/i18n";
import { COUNTRY, ITEM_STATE, OVERDUE, POSTS, STAGE, agentRole, stageName } from "@/lib/sila/catalog";
import { gateOf, hasArrived, isDeclared, isLater, isOpen, isOverdue, isReleased, kybNeed, leavesFrom, progress, stage, waitsFor } from "@/lib/sila/engine";
import type { ChecklistItem, Doc, Mode, Org, Shipment, State } from "@/lib/sila/types";
import { KYB_STATUS, kybStatus } from "@/lib/sila/kyb";
import { awaitsVerification, partDone, papersWhy } from "@/lib/sila/policy";
import { useSila } from "@/lib/sila/store";
import { useMe } from "@/lib/sila/me";
import { dateFormat, fmtDate, homeAt, kwDay, relDays } from "@/lib/format";
import { useT } from "../i18n-provider";
import { Badge, cx, Flag } from "../ui";
import { HOME } from "@/lib/sila/home";

// A clock that ticks once a minute, so renders stay pure (React compiler) and "overdue" stays current.
const minute = () => Math.floor(Date.now() / 60_000) * 60_000;
let nowCache = minute();
function subscribeNow(cb: () => void) {
  const t = setInterval(() => { nowCache = minute(); cb(); }, 30_000);
  return () => clearInterval(t);
}
/**
 * A sentence with references in it ("CL-2026-0871", "EUR", an e-mail address): in Arabic each reference keeps its own left-to-right order
 * and stays on one line. Plain numbers ("60,480", "27%") read left to right already and are left alone.
 */
export function WithRefs({ text, numbered }: { text: string; numbered?: boolean }) {
  const { lang } = useT();
  if (lang !== "ar") return <>{text}</>;
  const parts = text.split(/([A-Za-z0-9][A-Za-z0-9\-/.@_+]*[A-Za-z0-9]|[A-Za-z])/g);
  // `numbered`: a sentence that names companies too keeps only references with a number in them whole ("TD-26-0417");
  // a name of several words is left to the reading order around it, which keeps its words in order
  const ref = (x: string) => /[A-Za-z]/.test(x) && (!numbered || /\d/.test(x));
  return <>{parts.map((x, i) => (i % 2 && ref(x) ? <bdi key={i} dir="ltr" className="whitespace-nowrap">{x}</bdi> : x))}</>;
}

export function useNow() {
  return useSyncExternalStore(subscribeNow, () => nowCache, () => nowCache);
}
/** The same minute clock, read once: for counts worked out outside a component (menu badges). */
export const nowMinute = () => nowCache;

/**
 * When a document that can't be sent yet can be: after the report it is made from, when the goods arrive, or once they
 * are loaded. `short` for a line in a list ("once the goods are loaded"), otherwise a sentence start with the date.
 */
export function laterText(it: ChecklistItem, s: Shipment, st: Pick<State, "orgs" | "docs">, lang: Lang, short = false) {
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  // not asked yet: under a credit, once it is in; paid in advance, once the seller has the money; by collection or on
  // open account, once the deal is (the proforma)
  if (isOpen(it) && heldBack(st, s, it)) return heldForCredit(st, s, it)
    ? tx(`${short ? "once" : "Once"} the letter of credit is in`, "بعد ورود الاعتماد المستندي")
    : heldForProforma(s, it) ? tx(`${short ? "once" : "Once"} the proforma invoice is in`, "بعد ورود الفاتورة المبدئية")
    : tx(`${short ? "once" : "Once"} the payment is confirmed`, "بعد تأكيد وصول الدفعة");
  const pre = waitsFor(it, s);
  if (pre) {
    // (from the supplier, when the file doesn't name it yet)
    const who = st.orgs[pre.owner]?.short ?? { en: "the supplier", ar: "المورد" };
    const n = pre.label[lang];
    return tx(`${short ? "after" : "After"} ${owns(who.en)} ${lowerFirst(n)}`, `بعد ${n} من ${who.ar}`);
  }
  // an agency's release: given on the declaration, in the agency's own system
  if (gateOf(it) === "release") return short ? tx("after the declaration", "بعد البيان الجمركي") : tx("After the declaration, in the agency's own system", "بعد البيان الجمركي، في نظام الجهة");
  if (it.type === "DO") return short || !s.eta ? tx(short ? "when the goods arrive" : "When the goods arrive", "عند وصول البضاعة") : tx(`When the goods arrive, around ${fmtDate(s.eta, "en")}`, `عند وصول البضاعة، نحو ${fmtDate(s.eta, "ar")}`);
  // the transport document: once the goods are loaded
  return short || !s.etd ? tx(short ? "once the goods are loaded" : "Once the goods are loaded", "بعد تحميل البضاعة") : tx(`Once the goods are loaded, around ${fmtDate(s.etd, "en")}`, `بعد تحميل البضاعة، نحو ${fmtDate(s.etd, "ar")}`);
}

/**
 * Not for now: it can't be sent yet (isLater), or it isn't asked yet, held until the credit is in or the seller confirms
 * the payment reached it. Either way it is neither due nor reminded.
 */
export const notYet = (st: Pick<State, "orgs" | "docs">, s: Shipment, it: ChecklistItem, now: number) => isLater(it, s, now) || (isOpen(it) && heldBack(st, s, it));

export { correctable, submitOpen, submitWhy } from "@/lib/sila/plan";

export const MODE_ICON: Record<Mode, LucideIcon> = { sea: Ship, air: Plane, land: Truck };

/** "in 3 days", "2 days ago", "today" */
export const rel = (iso: string | undefined, lang: Lang, now = nowCache) => relDays(iso, lang, now);

/**
 * What a company accepts in registering or opening its account, and where its people's data is said to go, before any
 * of it is collected (Data Privacy Protection Regulation No. 26 of 2024). `act`: the button's own verb.
 */
export function TermsLine({ act, className }: { act: "register" | "account"; className?: string }) {
  const tx = useTx();
  return (
    <p className={cx("text-[12.5px] text-muted", className)}>
      {act === "register" ? tx("By registering, your company accepts Sila's ", "بالتسجيل تقبل شركتكم ") : tx("By creating the account, your company accepts Sila's ", "بإنشاء الحساب تقبل شركتكم ")}
      <Link href="/terms/" target="_blank" className="font-medium text-accent-text">{tx("general terms and conditions", "الشروط والأحكام العامة")}</Link>
      {tx(", and you confirm you have read its ", " لصلة، وتؤكدون اطلاعكم على ")}
      <Link href="/privacy/" target="_blank" className="font-medium text-accent-text">{tx("privacy policy", "سياسة الخصوصية")}</Link>.
    </p>
  );
}

export function useTx() {
  const { lang } = useT();
  // a name that ends in a full stop ("Pvt. Ltd.") at the end of a sentence doesn't get a second one; a body's
  // initials are spelled out the first time a text uses them (spell.ts)
  return (en: string, ar: string) => tidy(lang === "ar" ? ar : spellOut(en));
}
/** A sentence the rules core says about a file (its words functions), laid out as useTx lays out its own. */
export function useSay() {
  const tx = useTx();
  return (w: Bi | undefined) => (w ? tx(w.en, w.ar) : "");
}

/**
 * The day an officer gives for an answer, with what it asks for: the asker's to set (no rule sets one for it), so it is
 * optional, and without one the request has no due date. `value` is a day (YYYY-MM-DD); `byOf` turns it into the time.
 */
export function AnswerBy({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  const tx = useTx();
  return (
    <label htmlFor={id} className="inline-flex items-center gap-2 text-[12.5px] text-muted">
      {tx("Answer by, if you set a day", "الرد قبل، إن حدّدتم يوماً")}
      <input id={id} type="date" min={kwDay(nowCache)} value={value} onChange={(e) => onChange(e.target.value)} className="ltr rounded-md border border-line-strong bg-surface-solid px-2 py-1 text-[12.5px] text-fg outline-none focus:border-sea-400" />
    </label>
  );
}
export const byOf = (day: string) => (day ? homeAt(day, "09:00") : undefined);

export function StageBadge({ s, className }: { s: Shipment; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const st = useSila();
  const k = stage(s);
  // every document in, but paid through the banks and the importer's bank hasn't released them yet: the declaration
  // waits on that release (docsWithBank), as the step says, so the badge doesn't say it is ready
  if (k === "ready" && (s.declaration.state === "not_ready" || s.declaration.state === "draft") && docsWithBank(st, s))
    return <Badge tone="info" className={className}>{tx("Documents at the bank", "المستندات لدى البنك")}</Badge>;
  return <Badge tone={STAGE[k].tone} className={className}>{L(stageName(s, k))}</Badge>;
}

/**
 * Where a company off the importer's side stands on a file, by its own part (policy.ts partDone), not the importer's
 * stage: its documents to send or to correct, the order to answer, or everything sent (the file stays open until the
 * goods are released, in case more is asked of it).
 */
export function PartBadge({ s, org, className }: { s: Shipment; org: string; className?: string }) {
  const tx = useTx();
  if (s.cancelled) return <Badge tone="neutral" className={className}>{tx("Cancelled", "ملغى")}</Badge>;
  if (isReleased(s)) return <Badge tone="ok" className={className}>{tx("Done", "مُنجز")}</Badge>;
  if (partDone(s, org)) return <Badge tone="ok" className={className}>{tx("Documents sent", "أُرسلت المستندات")}</Badge>;
  if (s.checklist.some((i) => i.owner === org && i.state === "needs_correction")) return <Badge tone="bad" className={className}>{tx("To correct", "للتصحيح")}</Badge>;
  return <Badge tone="warn" className={className}>{s.checklist.some((i) => i.owner === org && isOpen(i)) ? tx("Documents to send", "مستندات للإرسال") : tx("To answer", "للرد")}</Badge>;
}

/**
 * The shipment's journey, the way people think of it: opened, shipped, arrived, declared, released, each with its date.
 * A step is done when the file shows it (the transport document is in, the declaration number is recorded) or, for
 * shipping and arrival, when its date has passed. A date that passed without the step happening shows as late.
 */
export function Journey({ s }: { s: Shipment }) {
  const { lang } = useT();
  const now = useNow();
  const st = useSila();
  const d = s.declaration;
  const day = (iso?: string) => (iso ? dateFormat(HOME.locale[lang], { day: "numeric", month: "short", timeZone: HOME.timeZone }).format(new Date(iso)) : "");
  const past = (iso?: string) => !!iso && new Date(iso).getTime() <= now;
  const transport = s.checklist.find((i) => i.type === "BL" || i.type === "AWB" || i.type === "CMR");
  const declared = isDeclared(s);
  // declared isn't arrived: a declaration can go in before the ship does
  const arrived = hasArrived(s, now);
  // (a file opened once the goods had left, or that has seen them arrive, has them shipped, the bill in or not)
  const shipped = declared || !!s.shippedAtOpening || arrived || (transport ? !!transport.doc || !isOpenItem(transport) : past(s.etd));
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  // here before the arrival date: the day on the delivery order, issued once the goods are in (the day it came into the
  // file when it states none)
  const arrivedOn = arrived && !past(s.eta) ? (() => { const o = st.docs[s.checklist.find((i) => i.type === "DO")?.doc ?? ""]; return o?.date || o?.at || s.eta; })() : s.eta;
  const steps: { label: string; when: string; done: boolean; late?: boolean; at?: string }[] = [
    { label: t("Opened", "فُتح الملف"), when: day(s.createdAt), done: true, at: s.createdAt },
    { label: shipped ? t("Shipped", "شُحنت") : past(s.etd) ? t("Due to ship", "موعد الشحن") : t("Ships", "تُشحن"), when: day(s.etd), done: shipped, late: !shipped && past(s.etd), at: s.etd },
    { label: arrived ? t("Arrived", "وصلت") : t("Arrives", "تصل"), when: day(arrivedOn), done: arrived, at: arrivedOn },
    // (named as a step until it happens, so it never reads as a status the file hasn't reached)
    { label: !declared ? t("Declaration", "البيان الجمركي") : d.state === "approved" ? t("Approved", "اعتُمد") : t("Declared", "قُدّم"), when: declared ? day(d.state === "approved" ? d.approvedAt : d.filedAt ?? d.approvedAt) : "", done: declared },
  ];
  // a file opened once the goods had left, or arrived, has those stages before its opening: in the order they happened
  let k = 1;
  while (k < 3 && steps[k].done && !!steps[k].at && day(steps[k].at) !== day(s.createdAt) && steps[k].at! < s.createdAt) k++;
  if (k > 1) steps.splice(0, k, ...steps.slice(1, k), steps[0]);
  const cur = steps.findIndex((x) => !x.done);
  return (
    <ol className="grid grid-cols-4 gap-1.5 sm:gap-2" aria-label={t("Journey", "مسار الشحنة")}>
      {steps.map((x, i) => (
        <li key={i} className="min-w-0">
          <div className={cx("h-1 rounded-full", x.done ? "bg-sea-500" : i === cur ? (x.late ? "bg-warn" : "bg-sea-300") : "bg-line-strong")} />
          <div className={cx("mt-1.5 truncate text-[12px] leading-tight sm:text-[12.5px]", i === cur ? "font-semibold text-fg" : x.done ? "text-muted" : "text-faint")}>{x.label}</div>
          {x.when && <div className={cx("truncate text-[12px] leading-tight", x.late ? "font-medium text-warn" : "text-faint")}>{x.when}</div>}
        </li>
      ))}
    </ol>
  );
}
const isOpenItem = (it: ChecklistItem) => it.state === "to_submit" || it.state === "needs_correction";

export function Progress({ s, className }: { s: Shipment; className?: string }) {
  const { done, total } = progress(s);
  // as the file's stage counts it: a document with the importer that this party hasn't been sent, or one a bank refused
  // in the seller's presentation, isn't this file's problem here
  const bad = s.checklist.some((i) => i.state === "needs_correction" && !i.held && !i.bankReturn);
  return (
    <div className={cx("flex items-center gap-2.5", className)}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div className={cx("h-full rounded-full", bad ? "bg-bad" : done === total ? "bg-ok" : "bg-sea-500")} style={{ width: `${(done / Math.max(1, total)) * 100}%` }} />
      </div>
      <span className="text-[12px] tabular-nums text-muted">{done}/{total}</span>
    </div>
  );
}

export function RouteLine({ s, compact }: { s: Shipment; compact?: boolean }) {
  const { L, lang } = useT();
  const Icon = MODE_ICON[s.mode];
  return (
    <div className={cx("flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted", compact ? "text-[12.5px]" : "text-[13.5px]")}>
      <Icon className="size-4 shrink-0 text-faint" strokeWidth={1.75} />
      <span className="truncate">{L(leavesFrom(s))}</span>
      <span className="inline-block text-faint rtl:-scale-x-100">→</span>
      {/* the arrival runs on after a comma, so a line that wraps never starts with a separator (the icon says the mode) */}
      <span className="truncate">{L(POSTS[s.post].name)}{!compact && s.eta ? (lang === "ar" ? "،" : ",") : ""}</span>
      {!compact && s.eta && <span className="text-faint">{lang === "ar" ? "الوصول" : hasArrived(s) ? "arrived" : "arrives"} {fmtDate(s.eta, lang)} ({rel(s.eta, lang)})</span>}
    </div>
  );
}

export function ItemBadge({ it, arrives, quiet }: { it: ChecklistItem; arrives?: string; quiet?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  if (isOverdue(it, now) && it.state === "to_submit") return <Badge tone={OVERDUE.tone}>{L(OVERDUE.label)}</Badge>;
  // customs (given the arrival date): a document not in yet is missing, except the delivery order, which the shipping
  // agent only issues once the goods land, and an agency's release, given on the declaration
  if (arrives && it.state === "to_submit") return gateOf(it) === "release"
    ? <Badge tone="neutral">{tx("After the declaration", "بعد البيان")}</Badge>
    : it.type === "DO" && new Date(arrives).getTime() > now
      ? <Badge tone="neutral">{tx("After arrival", "بعد الوصول")}</Badge>
      : <Badge tone="warn">{tx("Not in yet", "لم يصل بعد")}</Badge>;
  // `quiet`: where a heading or the row's own button already says it's still to come, only a real status shows
  if (quiet && it.state === "to_submit") return null;
  // a credit in force with an amendment asked of its bank: it stands as issued until an amendment is accepted
  if (it.amendAsked) return <Badge tone="warn">{tx("Amendment asked", "طُلب تعديل")}</Badge>;
  // sent back by someone (the importer, the broker, the bank) rather than flagged by a check: say so (a credit is
  // amended, never corrected)
  if (it.state === "needs_correction" && it.returnedBy) return it.type === "LC" ? <Badge tone="warn">{tx("Amendment asked", "طُلب تعديل")}</Badge> : <Badge tone="bad">{tx("Returned for correction", "أُعيد للتصحيح")}</Badge>;
  // a bank's own paper (the credit it issued) isn't Sila's to check: it is in, as the bank issued it
  if (it.state === "checked" && BANK_DOCS.includes(it.type)) return <span className="text-[12px] text-muted">{tx("In", "ورد")}</span>;
  // an agency's release applied for: with the agency now, not waiting to be submitted
  return <Badge tone={ITEM_STATE[it.state].tone}>{L(ITEM_STATE[it.state].label)}</Badge>;
}

/** Where a credit's latest amendment stands with the beneficiary (`you`, when it is the one reading): until accepted, the
 * credit stands as it was (UCP 600, Art. 10). */
export function amendmentNote(d: Doc | undefined, you = false): Bi | undefined {
  const am = d?.type === "LC" ? d.amendment : undefined;
  if (!am) return undefined;
  if (am.state === "pending") return you ? { en: `Amendment ${am.no} waits for your answer`, ar: `التعديل ${am.no} بانتظار ردكم` } : { en: `Amendment ${am.no} with the beneficiary to accept or reject`, ar: `التعديل ${am.no} لدى المستفيد ليقبله أو يرفضه` };
  const on = am.at ? { en: ` on ${fmtDate(am.at, "en")}`, ar: ` في ${fmtDate(am.at, "ar")}` } : { en: "", ar: "" };
  if (am.state === "accepted") return you ? { en: `You accepted amendment ${am.no}${on.en}`, ar: `قبلتم التعديل ${am.no}${on.ar}` } : { en: `Amendment ${am.no} accepted by the beneficiary${on.en}`, ar: `قبل المستفيد التعديل ${am.no}${on.ar}` };
  return you ? { en: `You rejected amendment ${am.no}${on.en}; the credit stands as it was`, ar: `رفضتم التعديل ${am.no}${on.ar}، ويبقى الاعتماد كما كان` }
    : { en: `Amendment ${am.no} rejected by the beneficiary${on.en}; the credit stands as it was`, ar: `رفض المستفيد التعديل ${am.no}${on.ar}، ويبقى الاعتماد كما كان` };
}

/** The tag on a document customs or an agency asked for: "Requested by customs", or by the agency ("Requested by PAFN"). */
export function questionTag(s: Shipment, st: State, it: ChecklistItem): Bi {
  const org = s.customs.questions.find((q) => q.id === it.question)?.org;
  const a = org ? st.orgs[org]?.short : undefined;
  return a ? { en: `Requested by ${a.en}`, ar: `بطلب من ${a.ar}` } : { en: "Requested by customs", ar: "بطلب من الجمارك" };
}

/** A mark next to a company that isn't fully verified: amber while checks are still to make, red when on hold or refused. */
export function TrustMark({ org, className }: { org?: Org; className?: string }) {
  const { L } = useT();
  const me = useMe();
  const status = kybStatus(org);
  // how far Sila's own verification of a company has got is for the companies dealing with it, not customs or an agency
  if (!org || status === "verified" || me?.ws === "customs" || me?.ws === "agency") return null;
  // a company no file asks to verify isn't marked for it: only a hold or a refusal shows then
  if (status !== "hold" && status !== "refused" && !(me && (kybNeed(me.st, org.id) || awaitsVerification(me.st, org.id) || papersWhy(me.st, org.id)))) return null;
  return <CircleAlert className={cx("size-3.5 shrink-0", status === "hold" || status === "refused" ? "text-bad" : "text-warn", className)} aria-label={L(KYB_STATUS[status])} role="img" />;
}

/** A party by name, or "You" for the company looking; its verification mark when it isn't verified. */
function partyName(o: Org | undefined, self: string | undefined, L: (b: Bi) => string, lang: Lang) {
  return o && o.id === self ? (lang === "ar" ? "أنتم" : "You") : L(o?.short ?? { en: "—", ar: "—" });
}
/** A party by name that opens its profile (`onParty`), where one is shown. */
function PartyName({ o, self, onParty }: { o?: Org; self?: string; onParty?: (id: string) => void }) {
  const { L, lang } = useT();
  const name = partyName(o, self, L, lang);
  return o && onParty && o.id !== self
    ? <button type="button" onClick={() => onParty(o.id)} className="text-start underline decoration-sea-300 underline-offset-2 hover:text-sea-600">{name}</button>
    : <>{name}</>;
}

/**
 * One side of a shipment: who sends it and from where (with the origin's flag), or who receives it in Kuwait and where
 * it lands (with the transport). `self` is the company looking, shown as "You".
 */
export function ShipSide({ s, st, side, self, extra, onParty }: { s: Shipment; st: Pick<State, "orgs">; side: "from" | "to"; self?: string; extra?: React.ReactNode; onParty?: (id: string) => void }) {
  const { L } = useT();
  const Icon = MODE_ICON[s.mode];
  const o = st.orgs[side === "from" ? s.exporter : s.importer];
  return (
    <div className="min-w-0 text-[12px]">
      <div className="flex min-w-0 items-start gap-1 text-[12.5px] font-medium leading-snug text-fg"><span className="min-w-0 break-words"><PartyName o={o} self={self} onParty={onParty} /></span>{o?.id !== self && <TrustMark org={o} className="mt-0.5" />}</div>
      <div className="mt-0.5 flex min-w-0 items-start gap-1.5 text-muted">
        {side === "from" ? <Flag cc={s.origin.from ?? s.origin.country} /> : <Icon className="size-3.5 shrink-0 text-faint" strokeWidth={1.75} />}
        <span className="min-w-0 break-words">{side === "from" ? L(leavesFrom(s)) : L(POSTS[s.post].name)}</span>
      </div>
      {extra}
    </div>
  );
}

/** The two sides of a shipment side by side, one arrow between. `extra` goes under the receiving side, e.g. the broker. */
export function FromTo({ s, st, self, extra, onParty }: { s: Shipment; st: Pick<State, "orgs">; self?: string; extra?: React.ReactNode; onParty?: (id: string) => void }) {
  return (
    <div className="mt-1.5 grid max-w-[32rem] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-3">
      <ShipSide s={s} st={st} side="from" self={self} onParty={onParty} />
      <span aria-hidden className="inline-block pt-px text-[12px] text-faint rtl:-scale-x-100">→</span>
      <ShipSide s={s} st={st} side="to" self={self} extra={extra} onParty={onParty} />
    </div>
  );
}

/** The two sides in one line, for narrow lists: "Ningbo Everbright Lighting → You". */
export function PartiesLine({ s, st, self, className }: { s: Shipment; st: Pick<State, "orgs">; self?: string; className?: string }) {
  const { L, lang } = useT();
  const exp = st.orgs[s.exporter], imp = st.orgs[s.importer];
  return (
    <span className={cx("flex min-w-0 flex-wrap items-center gap-x-1.5 text-[12.5px] leading-snug text-muted", className)}>
      <span className="inline-flex items-center gap-1">{partyName(exp, self, L, lang)}{exp?.id !== self && <TrustMark org={exp} />}</span>
      {/* the arrow travels with the receiver, so a wrapped line starts "→ …" */}
      <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block text-faint rtl:-scale-x-100">→</span>{partyName(imp, self, L, lang)}</span>
    </span>
  );
}

/** A company by its short name, with its country's flag (unless the line already says where) and its verification mark. */
export function OrgLine({ org, className, flag = true }: { org?: Org; className?: string; flag?: boolean }) {
  const { L } = useT();
  if (!org) return <span className={className}>—</span>;
  return (
    <span className={cx("inline-flex min-w-0 items-center gap-1.5", className)}>
      {flag && <Flag cc={org.country} />}
      {/* (its own direction: an English name cut short loses its end, not its start, on an Arabic page) */}
      <span dir="auto" className="truncate">{L(org.short)}</span>
      <TrustMark org={org} />
    </span>
  );
}

/**
 * Who's on the file: its two sides (the sender and origin, the receiver and port), then the others who work on it,
 * each by role. `self` is the company looking, shown as "You".
 */
export function Parties({ s, st, self, onParty }: { s: Shipment; st: State; self?: string; onParty?: (id: string) => void }) {
  const tx = useTx();
  // a forwarder that also handles the arrival is one row, not two
  const both = !!s.forwarder && s.agent === s.forwarder;
  const others: [string, string | undefined][] = [
    [both ? tx(`Forwarder and ${lowerFirst(agentRole(s.mode).en)}`, `وكيل الشحن و${agentRole(s.mode).ar}`) : tx("Forwarder", "وكيل الشحن"), s.forwarder],
    // the line the supplier named for the bill, where it isn't also the agent at arrival
    [tx("Shipping line", "الخط الملاحي"), s.line !== s.agent ? s.line : undefined],
    [tx(agentRole(s.mode).en, agentRole(s.mode).ar), both ? undefined : s.agent], [tx("Broker", "المخلّص"), s.broker],
    // the importer's bank, under a credit or a collection
    [s.payment === "lc" ? tx("Issuing bank", "البنك المُصدِر") : tx("Collecting bank", "البنك المحصِّل"), s.payment === "lc" || s.payment === "cad" ? s.bank : undefined],
  ];
  const shown = others.filter(([, id]) => id && st.orgs[id]);
  return (
    <div>
      <FromTo s={s} st={st} self={self} onParty={onParty} />
      {shown.length > 0 && (
        <dl className="mt-3.5 space-y-1.5 border-t border-line pt-3 text-[12.5px]">
          {shown.map(([k, id]) => (
            <div key={k} className="flex min-w-0 items-baseline gap-3">
              <dt className="w-28 shrink-0 text-muted">{k}</dt>
              <dd className="flex min-w-0 items-center gap-1 font-medium text-fg"><span className="min-w-0 break-words"><PartyName o={st.orgs[id!]} self={self} onParty={onParty} /></span>{id !== self && <TrustMark org={st.orgs[id!]} />}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function DocIcon({ className }: { className?: string }) {
  return <FileText className={cx("size-4 text-sea-600", className)} strokeWidth={1.6} />;
}

export function countryName(cc: string, L: (b: Bi) => string) {
  return COUNTRY[cc] ? L(COUNTRY[cc]) : cc;
}
