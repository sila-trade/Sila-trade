"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowRightLeft, ArrowUpRight, BadgeCheck, CheckCircle2, FileSignature, Landmark, Lock, PackageCheck, PencilRuler, PenLine,
  Printer, Ship, ShieldCheck, Wallet, type LucideIcon,
} from "lucide-react";
import { eblAction, useStore, type EblAct, type State } from "@/lib/store";
import { DOC_FACTORY, fakeHash, type Company, type Doc, type Ebl, type EblEvent, type Envelope } from "@/lib/mock";
import { EBL_STATE, ENVELOPE_STATUS, FILING_STATUS, type Tone } from "@/lib/labels";
import { fmtDate, fmtNum, short } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Dots, Empty, Flag, Icon3D, btn, cx, field, label } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import type { DocContext } from "@/components/doc-viewer";
import { SignDrawer } from "@/components/sign-drawer";
import { Timeline, type TimelineItem, type TimelineKind } from "@/components/timeline";

// ------------------------------------------------------------------ shared eBL helpers (company workspace)

const bi = (en: string, ar: string): Bi => ({ en, ar });

/** Units charged by the registry for a transfer or endorsement (mirrors eblAction in the store). */
export const EBL_TRANSFER_UNITS = 15;

export const nameOf = (s: State, id?: string): Bi => (id && s.companies[id]?.name) || { en: id ?? "—", ar: id ?? "—" };

/** "Ningbo, CN" → "Ningbo" (works for the Arabic comma too). */
export const cityOf = (b: Bi, lang: "en" | "ar") => b[lang].split(/[,،]/)[0].trim();

export const ENDORSEMENT: Record<Ebl["endorsement"], { label: Bi; sub: Bi }> = {
  TO_ORDER: { label: bi("To order", "لأمر"), sub: bi("Negotiable — title passes by endorsement", "قابلة للتداول — تنتقل الملكية بالتظهير") },
  STRAIGHT: { label: bi("Straight", "باسم محدد"), sub: bi("Non-negotiable — deliverable to the named consignee only", "غير قابلة للتداول — التسليم للمرسل إليه المسمى فقط") },
  BEARER: { label: bi("Bearer", "لحاملها"), sub: bi("Negotiable — whoever holds it is entitled", "قابلة للتداول — الحق لمن يحوزها") },
};

export const COUNTRY_NAME: Record<string, Bi> = {
  KW: bi("Kuwait", "الكويت"), CN: bi("China", "الصين"), AE: bi("United Arab Emirates", "الإمارات"), IN: bi("India", "الهند"),
  TR: bi("Türkiye", "تركيا"), SA: bi("Saudi Arabia", "السعودية"),
};

/** Envelopes that carried this eBL. */
export function envelopesFor(s: State, blNo: string): Envelope[] {
  return s.envelopes.filter((e) => e.ref?.bl === blNo || e.docs.some((d) => d.code === "EBL" && d.number === blNo));
}
/** The incoming envelope the company still has to accept before it holds the eBL. */
export function pendingEnvelope(s: State, blNo: string) {
  return envelopesFor(s, blNo).find((e) => e.status === "awaiting" && e.to === "me");
}
export function filingFor(s: State, blNo: string) {
  return s.filings.find((f) => (f.importer === "me" || f.exporter === "me") && f.transportRef === blNo);
}
export function involvesMe(b: Ebl) {
  return b.holder === "me" || b.shipper === "me" || b.history.some((h) => h.actor === "me" || h.to === "me");
}

export type EblGroup = "held" | "incoming" | "sent" | "surrendered" | "other";
export function eblGroup(s: State, b: Ebl): EblGroup {
  if (b.state === "SURRENDER_FOR_DELIVERY_REQUESTED" || b.state === "SURRENDER_FOR_DELIVERY_ACCEPTED") return "surrendered";
  if (b.holder === "me") return "held";
  if (pendingEnvelope(s, b.blNo)) return "incoming";
  if (b.history.some((h) => h.actor === "me")) return "sent";
  return "other";
}

/** Where the eBL is in its life: 0 issued · 1 in circulation · 2 surrender requested · 3 accomplished. */
export function eblStage(b: Ebl) {
  if (b.state === "SURRENDER_FOR_DELIVERY_ACCEPTED") return 3;
  if (b.state === "SURRENDER_FOR_DELIVERY_REQUESTED") return 2;
  return b.history.some((h) => /transfer|endors|accepted/i.test(h.action.en)) ? 1 : 0;
}

export function eblContext(s: State, b: Ebl): DocContext {
  const filing = filingFor(s, b.blNo);
  return {
    shipper: nameOf(s, b.shipper), exporter: nameOf(s, b.shipper), consignee: b.consignee, carrier: nameOf(s, b.carrier),
    importer: filing ? nameOf(s, filing.importer) : undefined,
    goods: b.goods, hs: filing?.hs, valueKwd: filing?.valueKwd, weightKg: b.weightKg, packages: b.packages,
    transportRef: b.blNo, from: b.pol, to: b.pod, vessel: b.vessel, containers: b.containers, date: b.issued,
  };
}

function eventKind(h: EblEvent): { kind: TimelineKind; tone?: Tone } {
  const en = h.action.en.toLowerCase();
  if (en.includes("issued")) return { kind: "issue" };
  if (en.includes("surrender accepted") || en.includes("released")) return { kind: "decision", tone: "mark" };
  if (en.includes("surrender")) return { kind: "transfer", tone: "warn" };
  if (en.includes("returned")) return { kind: "response", tone: "bad" };
  if (en.includes("accepted")) return { kind: "claim", tone: "ok" };
  if (en.includes("awaiting") || en.includes("sent in envelope")) return { kind: "submit", tone: "warn" };
  if (en.includes("amendment")) return { kind: "note", tone: "warn" };
  if (en.includes("paper")) return { kind: "note" };
  return { kind: "transfer" };
}

export function EblSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="h-4 w-28 rounded bg-surface-2" />
      <div className="h-10 w-2/3 rounded-xl bg-surface-2" />
      <div className="h-24 rounded-2xl bg-surface-2" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="h-96 rounded-2xl bg-surface-2" />
        <div className="h-96 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ pieces

function Cell({ n, title, className, children }: { n: string; title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cx("min-w-0 bg-white/75 px-4 py-3.5", className)}>
      <div className="flex items-center gap-2 text-faint">
        <span className="ltr font-mono text-[10px] tabular-nums">({n})</span>
        <span className="eyebrow">{title}</span>
      </div>
      <div className="mt-2 min-w-0 text-[13.5px] leading-snug text-fg">{children}</div>
    </div>
  );
}

function Party({ c, me }: { c?: Company; me?: boolean }) {
  const { L, lang } = useT();
  if (!c) return <span className="text-faint">—</span>;
  return (
    <span className="flex items-start gap-2">
      <Flag cc={c.country} />
      <span className="min-w-0">
        <span className="block font-semibold">{L(c.name)}{me && <span className="ms-1.5 text-[11px] font-medium text-accent-text">({lang === "ar" ? "أنتم" : "you"})</span>}</span>
        <span className="block text-[12px] text-muted">{L(c.kind)} · {L(COUNTRY_NAME[c.country] ?? bi(c.country, c.country))}</span>
      </span>
    </span>
  );
}

export function RouteLine({ b, compact }: { b: Ebl; compact?: boolean }) {
  const { L } = useT();
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0">
        <div className={cx("font-semibold text-fg", compact ? "text-[13px]" : "text-[14px]")}>{L(b.pol)}</div>
      </div>
      <div className="relative flex min-w-8 flex-1 items-center">
        <span className="size-1.5 shrink-0 rounded-full bg-sea-400" />
        <span className="h-px flex-1 border-t border-dashed border-sea-300" />
        <Ship className="mx-1 size-3.5 shrink-0 text-sea-500 rtl:-scale-x-100" strokeWidth={1.8} />
        <span className="h-px flex-1 border-t border-dashed border-sea-300" />
        <span className="size-1.5 shrink-0 rounded-full bg-navy-700" />
      </div>
      <div className="min-w-0 text-end">
        <div className={cx("font-semibold text-fg", compact ? "text-[13px]" : "text-[14px]")}>{L(b.pod)}</div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ detail

type Done = { act: EblAct; target?: string };

const ACTS: { key: EblAct; icon: LucideIcon; label: Bi; sub: Bi; fee?: boolean }[] = [
  { key: "transfer", icon: ArrowRightLeft, fee: true, label: bi("Transfer possession", "نقل الحيازة"),
    sub: bi("Hand the eBL to a bank, forwarder or buyer. The consignee line stays as it is.", "تسليم البوليصة إلى بنك أو وكيل شحن أو مشترٍ مع بقاء المرسل إليه كما هو.") },
  { key: "endorse", icon: FileSignature, fee: true, label: bi("Endorse to order", "تظهير لأمر"),
    sub: bi("Name a new endorsee. Title and possession pass to them together.", "تسمية مظهَّر إليه جديد تنتقل إليه الملكية والحيازة معاً.") },
  { key: "surrender", icon: PackageCheck, label: bi("Surrender for delivery", "تسليم للإفراج"),
    sub: bi("Return the eBL to the carrier at destination so the cargo is released to you.", "إعادة البوليصة إلى الناقل في ميناء الوصول للإفراج عن البضاعة لكم.") },
  { key: "amend", icon: PencilRuler, label: bi("Request amendment", "طلب تعديل"),
    sub: bi("Ask the carrier to correct particulars. Transfers lock until it is reissued.", "طلب تصحيح البيانات من الناقل. يُقفل النقل حتى إعادة الإصدار.") },
  { key: "paper", icon: Printer, label: bi("Switch to paper", "التحويل إلى ورقي"),
    sub: bi("Leave the electronic registry; the carrier prints one paper original. Irreversible.", "الخروج من السجل الإلكتروني وطباعة أصل ورقي واحد من الناقل. لا يمكن التراجع.") },
];

const AMEND_FIELDS: Bi[] = [
  bi("Consignee", "المرسل إليه"), bi("Notify party", "طرف الإخطار"), bi("Description of goods", "وصف البضاعة"),
  bi("Weights and packages", "الأوزان والطرود"), bi("Vessel / voyage", "السفينة / الرحلة"), bi("Other particulars", "بيانات أخرى"),
];
const PAPER_REASONS: Bi[] = [
  bi("Counterparty is not on an eBL platform", "الطرف الآخر غير مشترك في منصة بوالص إلكترونية"),
  bi("Bank requires paper under the letter of credit", "البنك يشترط أصلاً ورقياً بموجب الاعتماد"),
  bi("Destination authority requires a paper original", "جهة الوصول تشترط أصلاً ورقياً"),
];

export function EblDetail({ no }: { no: string }) {
  const s = useStore();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const tx = (en: string, a: string) => (ar ? a : en);
  const b = s.ebls.find((x) => x.blNo === no);

  const [act, setAct] = useState<EblAct | null>(null);
  const [target, setTarget] = useState<string>("");
  const [amendField, setAmendField] = useState(0);
  const [amendText, setAmendText] = useState("");
  const [paperReason, setPaperReason] = useState(0);
  const [signing, setSigning] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  if (!b) {
    return (
      <>
        <Link href="/company/ebl" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{t("navEbl")}</Link>
        <Card>
          <Empty icon="ebl" title={tx("Bill of lading not found", "لم يتم العثور على البوليصة")}
            sub={<>{tx("No eBL", "لا توجد بوليصة بالرقم")} <span className="ltr font-mono">{no || "—"}</span> {tx("is registered to your workspace.", "مسجلة في مساحة عملك.")}</>} />
        </Card>
      </>
    );
  }

  const holder = s.companies[b.holder];
  const carrier = s.companies[b.carrier];
  const shipper = s.companies[b.shipper];
  const unlocked = b.holder === "me" && b.state === "ISSUED";
  const pending = pendingEnvelope(s, b.blNo);
  const envs = envelopesFor(s, b.blNo);
  const filing = filingFor(s, b.blNo);
  const stage = eblStage(b);
  const st = EBL_STATE[b.state];
  const ctx = eblContext(s, b);
  const canEndorse = b.endorsement === "TO_ORDER";
  const fee = act === "transfer" || act === "endorse" ? EBL_TRANSFER_UNITS : 0;
  const lowBalance = fee > 0 && s.units < fee;
  const fp = fakeHash(`${b.blNo}|${b.history.length}|${b.holder}|${b.state}`);
  const toKuwait = /KW/.test(b.pod.en);
  const transfers = b.history.filter((h) => /transfer|endors|^accepted/i.test(h.action.en)).length;
  const since = [...b.history].reverse().find((h) => h.to === b.holder || (b.holder === "me" && h.actor === "me" && /accepted/i.test(h.action.en)))?.at ?? b.issued;
  const myLast = [...b.history].reverse().find((h) => h.actor === "me");

  // documents: the eBL itself plus the supporting papers that travelled with it
  const docs: Doc[] = [DOC_FACTORY.ebl(b.blNo)];
  for (const e of envs) for (const d of e.docs) if (!docs.some((x) => x.number === d.number)) docs.push(d);

  const targets = Object.values(s.companies).filter((c) => c.id !== "me" && c.id !== b.carrier);
  const targetCo = target ? s.companies[target] : undefined;

  const valid =
    act === "transfer" ? !!targetCo?.verified && !lowBalance
    : act === "endorse" ? canEndorse && !!targetCo?.verified && !lowBalance
    : act === "amend" ? amendText.trim().length >= 10
    : !!act;

  const cityOrName = (n: string) => n.split(/\s+/)[0];

  // why the controls are locked
  const lock: { tone: Tone; icon: string; title: string; body: React.ReactNode; cta?: React.ReactNode } | null = unlocked ? null
    : pending ? {
      tone: "warn", icon: "inbox",
      title: ar ? `بحيازة ${L(nameOf(s, b.holder))} — اقبلوا المظروف أولاً` : `Held by ${cityOrName(L(nameOf(s, b.holder)))} — accept the envelope first`,
      body: ar
        ? <>أرسل {L(nameOf(s, pending.from))} هذه البوليصة إليكم في المظروف <span className="ltr font-mono">{pending.id}</span>. لا تنتقل الحيازة إليكم إلا بعد القبول والتوقيع، وعندها تُفتح هذه الإجراءات.</>
        : <>{L(nameOf(s, pending.from))} sent this eBL to you in envelope <span className="ltr font-mono">{pending.id}</span>. Possession passes to you only when you accept and sign it — then these actions unlock.</>,
      cta: <Link href={`/company/envelope/?id=${pending.id}`} className={btn.primary}>{tx("Review envelope", "مراجعة المظروف")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>,
    }
    : b.state === "SURRENDER_FOR_DELIVERY_REQUESTED" ? {
      tone: "warn", icon: "queue",
      title: tx(`Surrendered to ${L(carrier?.name ?? bi(b.carrier, b.carrier))} — awaiting release`, `سُلّمت إلى ${L(nameOf(s, b.carrier))} — بانتظار الإفراج`),
      body: tx(`The carrier is verifying the surrender. Once accepted, the cargo is released at ${L(b.pod)} and the eBL is accomplished. No further transfers are possible.`,
        `يتحقق الناقل من التسليم. بعد القبول يُفرج عن البضاعة في ${L(b.pod)} وتُستنفد البوليصة. لا يمكن نقلها بعد ذلك.`),
    }
    : b.state === "SURRENDER_FOR_DELIVERY_ACCEPTED" ? {
      tone: "mark", icon: "archive",
      title: tx("Accomplished — cargo released", "مستنفدة — تم الإفراج عن البضاعة"),
      body: tx("The carrier accepted the surrender and released the cargo. This eBL is spent and kept on the registry as evidence.", "قبل الناقل التسليم وأفرج عن البضاعة. البوليصة مستنفدة وتبقى في السجل كدليل."),
    }
    : b.state === "AMENDMENT_REQUESTED" ? {
      tone: "warn", icon: "drafts",
      title: tx(`Amendment pending with ${L(nameOf(s, b.carrier))}`, `طلب التعديل لدى ${L(nameOf(s, b.carrier))}`),
      body: tx("Transfers are locked while the carrier prepares the amended eBL. You will be notified when it is reissued to you.", "النقل مقفل بينما يُعد الناقل البوليصة المعدلة. سيصلكم إشعار عند إعادة إصدارها."),
    }
    : b.state === "SWITCHED_TO_PAPER" ? {
      tone: "neutral", icon: "document",
      title: tx("Switched to paper", "تم التحويل إلى ورقي"),
      body: tx(`The electronic record is closed. ${L(nameOf(s, b.carrier))} issues one paper original; any further transfer happens on paper.`, `أُغلق السجل الإلكتروني. يصدر ${L(nameOf(s, b.carrier))} أصلاً ورقياً واحداً، وأي نقل لاحق يتم ورقياً.`),
    }
    : {
      tone: "info", icon: "sent",
      title: tx(`Held by ${L(nameOf(s, b.holder))}`, `بحيازة ${L(nameOf(s, b.holder))}`),
      body: <>
        {tx("Only the current holder can transfer, endorse or surrender this eBL.", "الحائز الحالي فقط يمكنه نقل البوليصة أو تظهيرها أو تسليمها.")}
        {myLast && <> {tx("You", "قمتم")} {ar ? "بآخر إجراء" : "last acted on it"} {tx("on", "في")} {fmtDate(myLast.at, lang)}: <i>{L(myLast.action)}</i>.</>}
      </>,
    };

  const signTitle = act ? L(ACTS.find((a) => a.key === act)!.label) + " · " + b.blNo : "";
  const fields = (): { label: string; value: string; mono?: boolean }[] => {
    if (!act) return [];
    const base = [
      { label: tx("Action", "الإجراء"), value: L(ACTS.find((a) => a.key === act)!.label) },
      { label: tx("B/L number", "رقم البوليصة"), value: b.blNo, mono: true },
      { label: tx("Current holder", "الحائز الحالي"), value: `${L(s.companies.me.name)} (${tx("you", "أنتم")})` },
    ];
    const money = [
      { label: tx("Registry fee", "رسوم السجل"), value: `${fmtNum(fee, lang)} ${t("units")}` },
      { label: tx("Balance after", "الرصيد بعد"), value: `${fmtNum(s.units - fee, lang)} ${t("units")}` },
    ];
    const tail = [{ label: tx("eBL fingerprint", "بصمة البوليصة"), value: `sha256 ${short(fp)}`, mono: true }];
    if (act === "transfer") return [...base, { label: tx("Transfer to", "النقل إلى"), value: targetCo ? L(targetCo.name) : "—" }, { label: tx("Consignee (unchanged)", "المرسل إليه (دون تغيير)"), value: L(b.consignee) }, ...money, ...tail];
    if (act === "endorse") return [...base, { label: tx("Endorsee", "المظهَّر إليه"), value: targetCo ? L(targetCo.name) : "—" }, { label: tx("Consignee after", "المرسل إليه بعد"), value: targetCo ? (ar ? `لأمر ${targetCo.name.ar}` : `To order of ${targetCo.name.en}`) : "—" }, ...money, ...tail];
    if (act === "surrender") return [...base, { label: tx("Surrender to", "التسليم إلى"), value: L(nameOf(s, b.carrier)) }, { label: tx("Place of delivery", "مكان التسليم"), value: L(b.pod) }, { label: tx("Containers", "الحاويات"), value: b.containers.join(", "), mono: true }, ...tail];
    if (act === "amend") return [...base, { label: tx("Addressed to", "موجّه إلى"), value: L(nameOf(s, b.carrier)) }, { label: tx("Field", "الحقل"), value: L(AMEND_FIELDS[amendField]) }, { label: tx("Requested change", "التعديل المطلوب"), value: amendText.trim() }, ...tail];
    return [...base, { label: tx("Paper original by", "الأصل الورقي من"), value: L(nameOf(s, b.carrier)) }, { label: tx("Reason", "السبب"), value: L(PAPER_REASONS[paperReason]) }, ...tail];
  };
  const confirm = act === "transfer" ? tx("Sign transfer", "توقيع النقل") : act === "endorse" ? tx("Sign endorsement", "توقيع التظهير") : act === "surrender" ? tx("Sign surrender", "توقيع التسليم") : act === "amend" ? tx("Sign request", "توقيع الطلب") : tx("Sign switch to paper", "توقيع التحويل");

  const onSigned = () => {
    if (!act) return;
    eblAction(b.blNo, act, act === "transfer" || act === "endorse" ? target : undefined);
    setDone({ act, target: act === "transfer" || act === "endorse" ? target : undefined });
    setAct(null);
    setTarget("");
    setAmendText("");
  };

  const doneMsg = done && (() => {
    const tn = done.target ? L(nameOf(s, done.target)) : "";
    switch (done.act) {
      case "transfer": return { title: tx("Possession transferred", "تم نقل الحيازة"), body: tx(`${tn} now holds ${b.blNo}. ${EBL_TRANSFER_UNITS} units were charged.`, `أصبحت ${b.blNo} بحيازة ${tn}. تم خصم ${EBL_TRANSFER_UNITS} وحدة.`) };
      case "endorse": return { title: tx(`Endorsed to order of ${tn}`, `تم التظهير لأمر ${tn}`), body: tx(`Title and possession passed to ${tn}. ${EBL_TRANSFER_UNITS} units were charged.`, `انتقلت الملكية والحيازة إلى ${tn}. تم خصم ${EBL_TRANSFER_UNITS} وحدة.`) };
      case "surrender": return { title: tx("Surrender for delivery requested", "تم طلب التسليم للإفراج"), body: tx(`Sent to ${L(nameOf(s, b.carrier))}. You will be notified when the cargo is released at ${L(b.pod)}.`, `أُرسلت إلى ${L(nameOf(s, b.carrier))}. سيصلكم إشعار عند الإفراج عن البضاعة في ${L(b.pod)}.`) };
      case "amend": return { title: tx("Amendment requested", "تم طلب التعديل"), body: tx("The carrier has your request. Transfers stay locked until the amended eBL is reissued.", "تسلّم الناقل طلبكم. يبقى النقل مقفلاً حتى إعادة إصدار البوليصة المعدلة.") };
      default: return { title: tx("Switched to paper", "تم التحويل إلى ورقي"), body: tx("The electronic record is closed; the carrier will issue the paper original.", "أُغلق السجل الإلكتروني؛ سيصدر الناقل الأصل الورقي.") };
    }
  })();

  const LIFE: { label: Bi; sub: string; state: "done" | "current" | "todo" | "warn" }[] = [
    { label: bi("Issued by carrier", "إصدار من الناقل"), sub: fmtDate(b.issued, lang), state: "done" },
    { label: bi("In circulation", "قيد التداول"), sub: transfers ? `${fmtNum(transfers, lang)} ${tx(transfers === 1 ? "transfer" : "transfers", "عمليات نقل")}` : pending ? tx("Awaiting your acceptance", "بانتظار قبولكم") : "—", state: stage >= 1 ? "done" : "current" },
    b.state === "AMENDMENT_REQUESTED"
      ? { label: bi("Amendment requested", "طلب تعديل"), sub: tx("With the carrier", "لدى الناقل"), state: "warn" }
      : b.state === "SWITCHED_TO_PAPER"
        ? { label: bi("Switched to paper", "تحويل إلى ورقي"), sub: tx("Electronic record closed", "أُغلق السجل"), state: "done" }
        : { label: bi("Surrender for delivery", "التسليم للإفراج"), sub: stage >= 2 ? tx("Requested", "مطلوب") : tx("At destination", "في ميناء الوصول"), state: stage >= 3 ? "done" : stage === 2 ? "current" : "todo" },
    { label: bi("Cargo released", "الإفراج عن البضاعة"), sub: stage >= 3 ? tx("Accomplished", "مستنفدة") : L(b.pod), state: stage >= 3 ? "done" : "todo" },
  ];

  const timeline: TimelineItem[] = b.history.map((h) => {
    const k = eventKind(h);
    return { at: h.at, title: h.action, actor: h.actor === "me" ? bi(`${s.companies.me.name.en} (you)`, `${s.companies.me.name.ar} (أنتم)`) : nameOf(s, h.actor), note: h.to ? `${tx("To", "إلى")}: ${L(nameOf(s, h.to))}` : undefined, kind: k.kind, tone: k.tone };
  });

  const TONE_BG: Record<Tone, string> = { ok: "bg-ok-soft/60", warn: "bg-warn-soft/60", bad: "bg-bad-soft/60", info: "bg-info-soft/60", mark: "bg-mark-soft/60", neutral: "bg-surface-2" };
  const TONE_TX: Record<Tone, string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", info: "text-info", mark: "text-mark", neutral: "text-muted" };

  return (
    <>
      <Link href="/company/ebl" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{t("navEbl")}</Link>

      {/* header */}
      <div className="rise mb-8">
        <div className="mb-5 flex items-center gap-4 text-faint">
          <span className="eyebrow">{tx("Electronic bill of lading", "بوليصة شحن إلكترونية")}</span>
          <span className="ltr hidden font-mono text-[11px] tracking-wider sm:inline">DCSA 3.0</span>
          <span className="h-px flex-1 bg-line" />
          <Dots n={4} active={stage} />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex min-w-0 items-start gap-4">
            <Icon3D name="ebl" className="hidden size-16 shrink-0 sm:block" />
            <div className="min-w-0">
              <div className="ltr text-start font-mono text-[13px] font-semibold tracking-wide text-accent-text">{b.blNo}</div>
              <h1 className="display mt-1.5 text-[30px] uppercase text-fg sm:text-[38px]">
                {cityOf(b.pol, lang)} <em>{tx("to", "إلى")} {cityOf(b.pod, lang)}</em>
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-muted">
                <Badge tone={st.tone}>{L(st.label)}</Badge>
                <span>{L(b.goods)}</span>
                <span className="text-faint">·</span>
                <span>{t("holder")}: <b className="font-medium text-fg">{b.holder === "me" ? tx("You", "أنتم") : L(nameOf(s, b.holder))}</b></span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {unlocked && toKuwait && !filing && (
              <Link href={`/company/filings/new/?bl=${encodeURIComponent(b.blNo)}`} className={btn.secondary}><Landmark className="size-4" />{tx("File pre-clearance", "تقديم بيان مسبق")}</Link>
            )}
            <Link href="/verify/" className={btn.secondary}><ShieldCheck className="size-4" />{tx("Verify", "التحقق")}</Link>
            <button onClick={() => window.print()} className={btn.ghost}><Printer className="size-4" />{tx("Print", "طباعة")}</button>
          </div>
        </div>
      </div>

      {doneMsg && (
        <Card className="rise mb-6 overflow-hidden border-ok/25">
          <div className="flex flex-wrap items-center gap-4 bg-ok-soft/60 px-5 py-4">
            <Icon3D name="verify" className="size-12 shrink-0" />
            <div className="min-w-0 flex-[1_1_16rem]">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-ok"><CheckCircle2 className="size-4" />{doneMsg.title}</div>
              <p className="mt-0.5 text-[13px] text-muted">{doneMsg.body}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <span>{tx("Resulting state", "الحالة الناتجة")}:</span>
                <Badge tone={st.tone}>{L(st.label)}</Badge>
                <span className="text-faint">·</span>
                <span>{t("holder")}: <b className="font-medium text-fg">{b.holder === "me" ? tx("You", "أنتم") : L(nameOf(s, b.holder))}</b></span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/company/ebl" className={btn.secondary}>{t("navEbl")}</Link>
              <button onClick={() => setDone(null)} className={btn.ghost}>{t("close")}</button>
            </div>
          </div>
        </Card>
      )}

      {/* lifecycle */}
      <Card className="mb-6 px-5 py-5">
        <ol className="grid gap-5 sm:grid-cols-4 sm:gap-3">
          {LIFE.map((x, i) => (
            <li key={i} className="relative flex items-start gap-3 sm:flex-col sm:gap-3">
              {i < LIFE.length - 1 && <span aria-hidden className={cx("absolute hidden h-px sm:block sm:start-10 sm:end-2 sm:top-4", x.state === "done" ? "bg-sea-400" : "bg-line")} />}
              <span className={cx("relative z-[1] grid size-8 shrink-0 place-items-center rounded-full border text-[11px] font-semibold",
                x.state === "done" ? "border-accent bg-accent text-white"
                : x.state === "current" ? "border-sea-400 bg-white text-accent-text ring-4 ring-sea-400/15"
                : x.state === "warn" ? "border-warn/40 bg-warn-soft text-warn"
                : "border-line-strong bg-white/60 text-faint")}>
                {x.state === "done" ? <BadgeCheck className="size-4" /> : <span className="ltr font-mono">{String(i + 1).padStart(2, "0")}</span>}
              </span>
              <span className="min-w-0">
                <span className={cx("block text-[13px] font-semibold", x.state === "todo" ? "text-muted" : "text-fg")}>{L(x.label)}</span>
                <span className="mt-0.5 block text-[12px] text-muted">{x.sub}</span>
              </span>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          {/* title control */}
          <Card className="overflow-hidden">
            <CardHeader eyebrow={tx("Title control", "التحكم بالملكية")}
              title={unlocked ? tx("You hold this eBL — choose an action", "البوليصة بحيازتكم — اختر إجراءً") : tx("Actions are locked", "الإجراءات مقفلة")}
              sub={unlocked ? tx("Each action is signed and written to the registry. An eBL has exactly one holder at a time.", "كل إجراء موقّع ومسجّل في السجل. للبوليصة حائز واحد فقط في كل مرة.") : undefined}
              action={unlocked ? <span className="inline-flex items-center gap-1.5 text-[12px] text-muted"><Wallet className="size-3.5 text-faint" /><span className="ltr tabular-nums">{fmtNum(s.units, lang)}</span> {t("units")}</span> : <Lock className="size-4 text-faint" />} />

            {lock && (
              <div className={cx("flex flex-wrap items-start gap-4 border-b border-line px-5 py-4", TONE_BG[lock.tone])}>
                <Icon3D name={lock.icon} className="size-12 shrink-0" />
                <div className="min-w-0 flex-[1_1_16rem]">
                  <div className={cx("text-[14px] font-semibold", TONE_TX[lock.tone])}>{lock.title}</div>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">{lock.body}</p>
                </div>
                {lock.cta && <div className="shrink-0">{lock.cta}</div>}
              </div>
            )}

            <div className="grid gap-2.5 p-5 sm:grid-cols-2">
              {ACTS.map((a, i) => {
                const endorseBlocked = a.key === "endorse" && !canEndorse;
                const dis = !unlocked || endorseBlocked;
                const Icon = a.icon;
                const sel = act === a.key;
                return (
                  <button key={a.key} type="button" disabled={dis} onClick={() => { setAct(sel ? null : a.key); setTarget(""); }}
                    aria-pressed={sel}
                    className={cx("flex items-start gap-3 rounded-xl border p-4 text-start transition",
                      i === ACTS.length - 1 && "sm:col-span-2",
                      sel ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : "border-line bg-white/50 hover:border-line-strong",
                      dis && "cursor-not-allowed opacity-55 hover:border-line")}>
                    <span className={cx("grid size-9 shrink-0 place-items-center rounded-xl", sel ? "bg-accent text-white" : "bg-surface-2 text-muted")}>
                      {dis ? <Lock className="size-4" /> : <Icon className="size-[18px]" />}
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-fg">
                        {L(a.label)}
                        {a.fee && <span className="ltr rounded-full bg-surface-2 px-2 py-px text-[10.5px] font-medium text-muted">{EBL_TRANSFER_UNITS} {t("units")}</span>}
                      </span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">{L(a.sub)}</span>
                      {endorseBlocked && unlocked && (
                        <span className="mt-1.5 block text-[11.5px] font-medium text-warn">
                          {b.endorsement === "STRAIGHT" ? tx("Straight bills are non-negotiable and cannot be endorsed.", "البوالص باسم محدد غير قابلة للتداول ولا يمكن تظهيرها.") : tx("Bearer bills pass by transfer of possession — no endorsement needed.", "البوالص لحاملها تنتقل بنقل الحيازة دون تظهير.")}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {unlocked && act && (
              <div className="rise border-t border-line px-5 py-5">
                {(act === "transfer" || act === "endorse") && (
                  <fieldset>
                    <legend className={label}>{act === "transfer" ? tx("Transfer possession to", "نقل الحيازة إلى") : tx("Endorse to the order of", "التظهير لأمر")}</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {targets.map((c) => {
                        const sel = target === c.id;
                        return (
                          <label key={c.id} className={cx("flex items-start gap-3 rounded-xl border px-3.5 py-3 transition",
                            !c.verified ? "cursor-not-allowed border-line bg-surface-2/60 opacity-60" : "cursor-pointer",
                            sel ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : c.verified && "border-line bg-white/50 hover:border-line-strong")}>
                            <input type="radio" name="ebl-target" className="mt-1 accent-[#0e2a4f]" disabled={!c.verified} checked={sel} onChange={() => setTarget(c.id)} />
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2"><Flag cc={c.country} /><span className="truncate text-[13px] font-semibold text-fg">{L(c.name)}</span></span>
                              <span className="mt-0.5 block text-[11.5px] text-muted">{L(c.kind)}</span>
                              {!c.verified && <span className="mt-1 block text-[11px] font-medium text-warn">{tx("Not verified — cannot receive title documents", "غير موثّقة — لا يمكنها استلام مستندات الملكية")}</span>}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {targetCo && (
                      <p className="mt-3 rounded-xl border border-line bg-white/50 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted">
                        {act === "transfer"
                          ? tx(`${L(targetCo.name)} becomes the holder. The consignee stays “${L(b.consignee)}”, so title remains with you.`, `تصبح ${L(targetCo.name)} الحائز. يبقى المرسل إليه «${L(b.consignee)}» فتبقى الملكية لكم.`)
                          : tx(`The consignee will read “To order of ${targetCo.name.en}” and ${L(targetCo.name)} becomes the holder.`, `سيصبح المرسل إليه «لأمر ${targetCo.name.ar}» وتصبح ${L(targetCo.name)} الحائز.`)}
                      </p>
                    )}
                  </fieldset>
                )}

                {act === "surrender" && (
                  <div className="space-y-3">
                    <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
                      <Cell n="A" title={tx("Surrender to", "التسليم إلى")}><Party c={carrier} /></Cell>
                      <Cell n="B" title={tx("Place of delivery", "مكان التسليم")}>{L(b.pod)}</Cell>
                      <Cell n="C" title={tx("Containers", "الحاويات")}><span className="ltr block font-mono text-[12px]">{b.containers.join(" · ")}</span></Cell>
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-muted">
                      {tx("Possession moves to the carrier, which releases the cargo to you as the entitled party. After acceptance the eBL is accomplished and cannot be transferred again.", "تنتقل الحيازة إلى الناقل الذي يفرج عن البضاعة لكم بصفتكم صاحب الحق. بعد القبول تُستنفد البوليصة ولا يمكن نقلها مجدداً.")}
                    </p>
                  </div>
                )}

                {act === "amend" && (
                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                    <div>
                      <label className={label} htmlFor="amend-field">{tx("Field to amend", "الحقل المطلوب تعديله")}</label>
                      <select id="amend-field" className={field} value={amendField} onChange={(e) => setAmendField(Number(e.target.value))}>
                        {AMEND_FIELDS.map((f, i) => <option key={i} value={i}>{L(f)}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={label} htmlFor="amend-text">{tx("Requested change", "التعديل المطلوب")}</label>
                      <textarea id="amend-text" rows={3} className={field} value={amendText} onChange={(e) => setAmendText(e.target.value)}
                        placeholder={tx("e.g. Notify party should read Al-Wafra Logistics, Shuwaikh", "مثال: يجب أن يكون طرف الإخطار الوفرة للخدمات اللوجستية، الشويخ")} />
                      {amendText.trim().length > 0 && amendText.trim().length < 10 && <p className="mt-1.5 text-[12px] text-bad">{tx("Describe the change in at least 10 characters.", "صف التعديل في 10 أحرف على الأقل.")}</p>}
                    </div>
                  </div>
                )}

                {act === "paper" && (
                  <div className="space-y-3">
                    <fieldset className="space-y-2">
                      <legend className={label}>{tx("Reason", "السبب")}</legend>
                      {PAPER_REASONS.map((r, i) => (
                        <label key={i} className={cx("flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] transition", paperReason === i ? "border-sea-400 bg-accent-soft" : "border-line hover:border-line-strong")}>
                          <input type="radio" name="paper-reason" checked={paperReason === i} onChange={() => setPaperReason(i)} className="accent-[#0e2a4f]" />{L(r)}
                        </label>
                      ))}
                    </fieldset>
                    <p className="rounded-xl border border-warn/30 bg-warn-soft px-3.5 py-2.5 text-[12.5px] text-warn">
                      {tx("This closes the electronic record permanently. The eBL cannot return to the registry.", "يُغلق هذا السجل الإلكتروني نهائياً ولا يمكن إعادة البوليصة إلى السجل.")}
                    </p>
                  </div>
                )}
              </div>
            )}

            {unlocked && act && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
                <span className="text-[12.5px] text-muted">
                  {fee > 0
                    ? lowBalance
                      ? <Link href="/company/billing" className="font-semibold text-bad hover:underline">{tx("Insufficient balance — buy units", "الرصيد غير كافٍ — شراء وحدات")}</Link>
                      : <>{tx("Fee", "الرسوم")} <b className="ltr font-semibold text-fg tabular-nums">{fmtNum(fee, lang)}</b> {t("units")} · {tx("balance after", "الرصيد بعد")} <span className="ltr tabular-nums">{fmtNum(s.units - fee, lang)}</span></>
                    : tx("No registry fee", "بدون رسوم سجل")}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setAct(null)} className={btn.ghost}>{t("cancel")}</button>
                  <button disabled={!valid} onClick={() => setSigning(true)} className={btn.primary}><PenLine className="size-4" />{tx("Continue to sign", "متابعة للتوقيع")}</button>
                </div>
              </div>
            )}
          </Card>

          {/* title document particulars */}
          <Card className="overflow-hidden">
            <CardHeader eyebrow={tx("Title document", "مستند الملكية")} title={tx("Particulars of the bill of lading", "بيانات بوليصة الشحن")}
              sub={tx("As issued by the carrier and held on the Sila registry.", "كما أصدرها الناقل وهي محفوظة في سجل صلة.")}
              action={<span className="ltr whitespace-nowrap font-mono text-[11px] text-faint">1/1 {tx("original", "أصل")}</span>} />
            <div className="p-5">
              <div className="mb-5 rounded-xl border border-line bg-white/50 px-4 py-4"><RouteLine b={b} /></div>
              <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-6">
                <Cell n="01" title={t("shipper")} className="sm:col-span-3"><Party c={shipper} me={b.shipper === "me"} /></Cell>
                <Cell n="02" title={tx("B/L number", "رقم البوليصة")} className="sm:col-span-3">
                  <span className="ltr block text-start font-mono text-[13px] font-semibold">{b.blNo}</span>
                  <span className="mt-1 block text-[12px] text-muted">{tx("Electronic original · DCSA 3.0", "أصل إلكتروني · DCSA 3.0")}</span>
                </Cell>
                <Cell n="03" title={t("consignee")} className="sm:col-span-3">
                  <span className="block font-semibold">{L(b.consignee)}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2">
                    <Badge tone={b.endorsement === "STRAIGHT" ? "neutral" : "mark"}>{L(ENDORSEMENT[b.endorsement].label)}</Badge>
                    <span className="text-[11.5px] text-muted">{L(ENDORSEMENT[b.endorsement].sub)}</span>
                  </span>
                </Cell>
                <Cell n="04" title={t("carrier")} className="sm:col-span-3"><Party c={carrier} /></Cell>
                <Cell n="05" title={t("vessel")} className="sm:col-span-2"><span className="ltr block text-start font-mono text-[12.5px]">{b.vessel}</span></Cell>
                <Cell n="06" title={tx("Port of loading", "ميناء الشحن")} className="sm:col-span-2">{L(b.pol)}</Cell>
                <Cell n="07" title={tx("Port of discharge", "ميناء التفريغ")} className="sm:col-span-2">{L(b.pod)}</Cell>
                <Cell n="08" title={tx("Containers", "الحاويات")} className="sm:col-span-6">
                  <span className="flex flex-wrap gap-1.5">
                    {b.containers.map((c) => <span key={c} className="ltr rounded-md border border-line bg-white px-2 py-0.5 font-mono text-[11.5px] text-fg">{c}</span>)}
                  </span>
                </Cell>
                <Cell n="09" title={tx("Description of goods", "وصف البضاعة")} className="sm:col-span-2">{L(b.goods)}</Cell>
                <Cell n="10" title={tx("Packages", "الطرود")} className="sm:col-span-2"><span className="ltr tabular-nums">{fmtNum(b.packages, lang)}</span></Cell>
                <Cell n="11" title={tx("Gross weight", "الوزن الإجمالي")} className="sm:col-span-2"><span className="ltr tabular-nums">{fmtNum(b.weightKg, lang)} kg</span></Cell>
                <Cell n="12" title={tx("Place and date of issue", "مكان وتاريخ الإصدار")} className="sm:col-span-3">{cityOf(b.pol, lang)} · {fmtDate(b.issued, lang)}</Cell>
                <Cell n="13" title={tx("Registry fingerprint", "بصمة السجل")} className="sm:col-span-3"><span className="ltr block text-start font-mono text-[11.5px] text-muted">sha256 {short(fakeHash(b.blNo))}</span></Cell>
              </div>
            </div>
          </Card>

          {/* documents */}
          <Card>
            <CardHeader eyebrow={t("documents")} title={tx("The eBL and its supporting documents", "البوليصة ومستنداتها الداعمة")}
              sub={tx("Select a document to preview the registered rendition.", "اختر مستنداً لعرض النسخة المسجلة.")} />
            <DocList docs={docs} context={ctx} />
          </Card>
        </div>

        <aside className="min-w-0 space-y-6">
          {/* holder */}
          <Card>
            <CardHeader eyebrow={tx("Possession", "الحيازة")} title={tx("Current holder", "الحائز الحالي")} />
            <div className="p-5">
              <div className={cx("rounded-xl border p-4", b.holder === "me" ? "border-sea-300 bg-accent-soft" : "border-line bg-white/50")}>
                <Party c={holder} me={b.holder === "me"} />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {holder?.verified ? <Badge tone="ok">{tx("Verified", "موثّقة")}</Badge> : <Badge tone="warn">{tx("Verification pending", "قيد التحقق")}</Badge>}
                  <span className="text-[11.5px] text-muted">{tx("since", "منذ")} {fmtDate(since, lang, true)}</span>
                </div>
              </div>
              <dl className="mt-4 divide-y divide-line text-[13px]">
                {[
                  [tx("Title (consignee)", "الملكية (المرسل إليه)"), L(b.consignee)],
                  [tx("Endorsement", "التظهير"), L(ENDORSEMENT[b.endorsement].label)],
                  [t("shipper"), L(nameOf(s, b.shipper))],
                  [t("carrier"), L(nameOf(s, b.carrier))],
                  [tx("Transfers", "عمليات النقل"), <span key="n" className="ltr tabular-nums">{fmtNum(transfers, lang)}</span>],
                ].map(([k, v], i) => (
                  <div key={i} className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-muted">{k}</dt>
                    <dd className="min-w-0 text-end font-medium text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[12px] leading-relaxed text-faint">
                {tx("Possession and title are tracked separately: the holder controls the eBL, the consignee line says who may take delivery.", "تُتتبع الحيازة والملكية بشكل منفصل: الحائز يتحكم بالبوليصة، والمرسل إليه يحدد من يحق له الاستلام.")}
              </p>
            </div>
          </Card>

          {/* linked */}
          {(envs.length > 0 || filing) && (
            <Card>
              <CardHeader eyebrow={tx("Linked", "مرتبط")} title={tx("Linked records", "السجلات المرتبطة")} />
              <div className="space-y-2.5 p-5">
                {envs.map((e) => (
                  <Link key={e.id} href={`/company/envelope/?id=${e.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-white/50 p-3 transition hover:border-sea-400">
                    <Icon3D name={e.folder === "inbox" ? "inbox" : e.folder === "archive" ? "archive" : e.folder === "drafts" ? "drafts" : "sent"} className="size-10 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="eyebrow block text-faint">{tx("Envelope", "مظروف")}</span>
                      <span className="ltr mt-0.5 block truncate text-start font-mono text-[12.5px] font-semibold text-fg">{e.id}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
                        <Badge tone={ENVELOPE_STATUS[e.status].tone}>{L(ENVELOPE_STATUS[e.status].label)}</Badge>
                        {fmtDate(e.date, lang)}
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-faint transition group-hover:text-fg rtl:-scale-x-100" />
                  </Link>
                ))}
                {filing && (
                  <Link href={`/company/filing/?id=${filing.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-white/50 p-3 transition hover:border-sea-400">
                    <Icon3D name="filings" className="size-10 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="eyebrow block text-faint">{tx("Pre-clearance filing", "بيان تخليص مسبق")}</span>
                      <span className="ltr mt-0.5 block truncate text-start font-mono text-[12.5px] font-semibold text-fg">{filing.id}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
                        <Badge tone={FILING_STATUS[filing.status].tone}>{L(FILING_STATUS[filing.status].label)}</Badge>
                        {L(filing.port)}
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-faint transition group-hover:text-fg rtl:-scale-x-100" />
                  </Link>
                )}
              </div>
            </Card>
          )}

          {/* history */}
          <Card>
            <CardHeader eyebrow={t("chainOfCustody")} title={tx("Possession and endorsement history", "سجل الحيازة والتظهير")}
              action={<span className="ltr text-[11px] tabular-nums text-faint">{fmtNum(b.history.length, lang)}</span>} />
            <Timeline items={timeline} />
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[11px] text-faint">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-3.5" />{tx("Registry head", "رأس السجل")}</span>
              <span className="ltr font-mono">{short(fp)}</span>
            </div>
          </Card>
        </aside>
      </div>

      <SignDrawer open={signing && !!act} onClose={() => setSigning(false)} onSigned={onSigned} title={signTitle} fields={fields()} confirmLabel={confirm} />
    </>
  );
}
