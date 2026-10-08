"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRightLeft, ArrowUpRight, BellRing, Check, CircleAlert, CircleCheck, FileUp, Hourglass, MessagesSquare, PenLine, Wrench } from "lucide-react";
import { fmtDate, fmtFils } from "@/lib/format";
import { DOC, POSTS, readField } from "@/lib/sila/catalog";
import { sheetFor } from "@/lib/sila/guide";
import { containerList, fromFiling, gateOf, hasArrived, heldByBank, isActionable, isDueSoon, isLater, isOpen, justAsked, orderWaits, remindedToday as askedToday, stage, waitsFor } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { agencyOf, isApproval } from "@/lib/sila/process";
import { reachable } from "./messages";
import { byLink, type PortStep, recordPort, releaseDocuments, resolveReview, setDistribution } from "@/lib/sila/store";
import { agencyBlockers, flags, portBlockers, refusals } from "@/lib/sila/procedure";
import { GoAhead } from "./go-ahead";
import { SurrenderSign } from "./surrender";
import { partyLabel, ReleaseModal } from "./release";
import { autoRoute, CUSTOMS, hadEarlier, needsDoc, releasePlan, usersOf } from "@/lib/sila/view";
import { isLicensed, teamOf } from "@/lib/sila/roles";
import { canMakeBankSet, canNameBank, canSetDistribution, canShare, releaseTargets } from "@/lib/sila/policy";
import { actName, bankSetDocs, creditOf, notIn } from "@/lib/sila/bank";
import { bankSetHref } from "./bank-set";
import { NameBank } from "./bank-space";
import { type Bi, lowerFirst, owns, tidy, arDocs, arDocsOf } from "@/lib/i18n";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, Switch } from "../ui";
import { rel, submitOpen, submitWhy, useNow, useTx } from "./bits";
import { TermHelp } from "./explain";
import type { Term } from "@/lib/sila/terms";

type Action =
  | { kind: "submit"; key: string; label: string }
  | { kind: "remind"; owner: string; keys: string[]; label: string }
  | { kind: "message"; org: string; label: string }
  | { kind: "link"; href: string; label: string; external?: boolean }
  | { kind: "sheet"; key: string; label: string }
  | { kind: "surrender"; doc: string; label: string }
  | { kind: "port"; step: PortStep; label: string }
  /** choose the documents to send, and see who gets each */
  | { kind: "release"; label: string }
  /** send what is waiting, each document to the parties that use it */
  | { kind: "send"; label: string }
  | { kind: "confirm"; review: string; label: string }
  | { kind: "broker"; label: string }
  | { kind: "bank"; label: string }

/**
 * `help`: a term the step turns on, explained on demand beside its title. `auto`: the importer's choice, under the step,
 * to send the file's documents on automatically, with whom they would go to.
 */
export type Plan = { tone: "do" | "wait" | "fix" | "done"; title: string; body: string; primary?: Action; secondary?: Action; help?: Term; auto?: true };

// the earliest deadline first; one not known yet (its dates aren't) last
const byDue = (a: ChecklistItem, b: ChecklistItem) => (a.dueAt ?? "~").localeCompare(b.dueAt ?? "~");

/**
 * What to do now on this file, for the person looking at it: where it stands, the one thing to do (or that there is
 * nothing to do yet), and who acts next. Worked out from the checklist, the dates and the declaration; it changes as
 * soon as anything in the file does.
 */
export function NextStep({ s, me, onSubmit, onRemind, onMessage, onOpen, onBroker }: {
  s: Shipment; me: Me;
  onSubmit: (key: string) => void; onRemind: (owner: string, keys: string[]) => void; onMessage: (org: string) => void; onOpen?: (key: string) => void;
  /** a file with no broker yet: choose one (an appointed broker, one on Sila to appoint, or one to invite) */
  onBroker?: () => void;
}) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const raw = planFor(s, me, now, { L, lang, tx });
  // a step at the port is offered unless the procedure refuses it (procedure.ts); past what is still open, it asks first
  const portOpen = (a: Action) => (a.kind === "port" ? portBlockers(me.st, s, me.actor, a.step) : []);
  const allowed = (a?: Action) => (a && !refusals(portOpen(a)).length ? a : undefined);
  const plan = { ...raw, primary: allowed(raw.primary), secondary: allowed(raw.secondary) };
  // surrendering title is signed, as everywhere else
  const [surrender, setSurrender] = useState<string | null>(null);
  const [releasing, setReleasing] = useState(false);
  const [naming, setNaming] = useState(false);
  const supplier = me.st.orgs[s.exporter];
  const unverified = supplier?.kyb?.refused && me.org.id !== s.exporter ? supplier : undefined;
  const Icon = plan.tone === "do" ? PenLine : plan.tone === "fix" ? Wrench : plan.tone === "done" ? CircleCheck : Hourglass;
  const run = (a: Action) => {
    if (a.kind === "submit") onSubmit(a.key);
    else if (a.kind === "remind") onRemind(a.owner, a.keys);
    else if (a.kind === "message") onMessage(a.org);
    else if (a.kind === "sheet") onOpen?.(a.key);
    else if (a.kind === "surrender") setSurrender(a.doc);
    else if (a.kind === "port") recordPort(me.actor, s.id, a.step);
    else if (a.kind === "release") setReleasing(true);
    else if (a.kind === "send") sendWaiting(me, s);
    else if (a.kind === "confirm") resolveReview(me.actor, a.review);
    else if (a.kind === "broker") onBroker?.();
    else if (a.kind === "bank") setNaming(true);
  };
  const button = (a: Action, primary: boolean) => {
    const cls = cx(primary ? btn.primary : btn.secondary, "w-full justify-center sm:w-auto");
    const icon = a.kind === "submit" ? <FileUp className="size-4" /> : a.kind === "surrender" ? <ArrowRightLeft className="size-4" /> : a.kind === "port" || a.kind === "confirm" ? <Check className="size-4" /> : a.kind === "remind" ? <BellRing className="size-4" /> : a.kind === "message" ? <MessagesSquare className="size-4" /> : a.kind === "link" && a.external ? <ArrowUpRight className="size-4 rtl:-scale-x-100" /> : null;
    // a tab of this file (#customs, #documents) is a plain anchor: the router's link changes the address without the
    // hashchange the file's tabs follow
    if (a.kind === "link") return a.external
      ? <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className={cls}>{a.label}{icon}</a>
      : a.href.startsWith("#") ? <a key={a.label} href={a.href} className={cls}>{a.label}</a>
      : <Link key={a.label} href={a.href} className={cls}>{a.label}</Link>;
    if (a.kind === "port" && flags(portOpen(a)).length) return <GoAhead key={a.label} open={flags(portOpen(a))} anyway={tx("Mark it anyway", "سجّله على أي حال")} onGo={() => run(a)} className={cls}>{icon}{a.label}</GoAhead>;
    return <button key={a.label} onClick={() => run(a)} className={cls}>{icon}{a.label}</button>;
  };
  return (
    <section aria-label={tx("Next step", "الخطوة التالية")}
      className={cx("mb-5 rounded-xl border p-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-3 sm:p-5",
        plan.tone === "do" ? "border-sea-300 bg-white shadow-[0_8px_24px_-18px_rgb(6_18_42/0.35)]" : plan.tone === "fix" ? "border-bad/25 bg-bad-soft/40" : plan.tone === "done" ? "border-ok/25 bg-ok-soft/50" : "border-line bg-surface-solid/70")}>
      {/* the supplier Sila couldn't verify: before anything else on its buyer's and broker's files */}
      {unverified && (
        <p role="note" className="mb-3 flex items-start gap-2 rounded-lg bg-bad-soft px-3 py-2 text-[13px] text-bad sm:mb-0 sm:basis-full">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span>{tx(`Sila couldn't verify ${L(unverified.short)}, the supplier: ${unverified.kyb!.refused!.reasons.map((r) => r.en).join("; ")}. It has been asked to correct it.`,
            `تعذّر على صلة توثيق ${L(unverified.short)}، المورد: ${unverified.kyb!.refused!.reasons.map((r) => r.ar).join("؛ ")}. طُلب منه تصحيح ذلك.`)}</span>
        </p>
      )}
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:basis-[24rem]">
        <span className={cx("mt-0.5 grid size-9 shrink-0 place-items-center rounded-full",
          plan.tone === "do" ? "bg-sea-600 text-white" : plan.tone === "fix" ? "bg-bad-soft text-bad" : plan.tone === "done" ? "bg-ok-soft text-ok" : "bg-ice-100 text-sea-600")}>
          <Icon className="size-[18px]" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h2 className="text-[15.5px] font-semibold leading-snug text-fg">{plan.title}{plan.help && <TermHelp term={plan.help} className="ms-1" />}</h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{tidy(plan.body)}</p>
          {plan.auto && canSetDistribution(me.st, me.actor, s) && <AutoSend s={s} me={me} />}
        </div>
      </div>
      {(plan.primary || plan.secondary) && (
        <div className="mt-3.5 flex flex-col gap-2 sm:mt-0 sm:ms-auto sm:shrink-0 sm:flex-row">
          {plan.secondary && (plan.secondary.kind !== "sheet" || onOpen) && button(plan.secondary, false)}
          {plan.primary && button(plan.primary, true)}
        </div>
      )}
      <SurrenderSign s={s} me={me} doc={surrender} onClose={() => setSurrender(null)} />
      <ReleaseModal s={s} me={me} open={releasing} onClose={() => setReleasing(false)} />
      <NameBank s={s} me={me} open={naming} onClose={() => setNaming(false)} />
    </section>
  );
}

export type Words = { L: (b: Bi) => string; lang: "en" | "ar"; tx: (en: string, ar: string) => string };

/** The plan for one file, for one person: worked out from the file alone, so lists can show it for every file. */
export function planFor(s: Shipment, me: Me, now: number, { L, lang, tx }: Words): Plan {
  const st = me.st, d = s.declaration, k = stage(s);
  const name = (id?: string) => (id ? L(st.orgs[id]?.short ?? { en: id, ar: id }) : "");
  /** a document name inside a sentence: "the certificate of origin" */
  const doc = (i: ChecklistItem) => { const n = L(i.label); return lang === "en" ? `the ${lowerFirst(n)}` : n; };
  /** documents in a sentence; three or more by their short names, so the sentence stays readable */
  const list = (items: ChecklistItem[]) => {
    const names = items.map((i, n) => { const x = L(items.length > 2 && !i.question ? DOC[i.type].short : i.label); return lang === "en" && n > 0 ? lowerFirst(x) : x; });
    if (lang === "ar") return names.join("، ");
    return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  };
  const due = (iso: string | undefined, start = false) => !iso
    ? tx(`${start ? "Due" : "due"} once the dates are known`, "يُحدَّد الموعد بعد معرفة التواريخ")
    : new Date(iso).getTime() < now
    ? tx(`${start ? "Overdue" : "overdue"} since ${fmtDate(iso, "en")}`, `متأخر منذ ${fmtDate(iso, "ar")}`)
    : tx(`${start ? "Due" : "due"} ${fmtDate(iso, "en")} (${rel(iso, "en")})`, `الموعد ${fmtDate(iso, "ar")} (${rel(iso, "ar")})`);
  /** a reason or note as the start of a sentence, with exactly one full stop */
  const sentence = (x: string) => (x ? `${x.replace(/[.。\s]+$/, "")}. ` : "");
  // a question from customs or an agency, quoted: the answer is what it asks for
  const asked = (i: ChecklistItem) => {
    const q = s.customs.questions?.find((x) => x.id === i.question);
    if (!q || !i.reason) return "";
    const by = q.org ? L(st.orgs[q.org]?.short ?? { en: "", ar: "" }) : L(partyLabel(st, s, CUSTOMS));
    return tx(`${by} asks: "${L(i.reason)}" `, `${by} تسأل: «${L(i.reason)}» `);
  };
  const note = (i: ChecklistItem) => { const r = st.rules.find((x) => x.id === i.rule); return r ? sentence(L(r.note)) : ""; };
  const broker = s.broker ? name(s.broker) : tx("your broker", "مخلّصك");
  // a reminder: any request after the first one sent when the file opened
  const remindedToday = (org: string) => askedToday(st.requests, s, org, now);
  const isBroker = me.ws === "broker";
  const isImporter = me.org.id === s.importer;
  const message = (org?: string): Action | undefined => (org && st.orgs[org] && reachable(st, st.orgs[org], s) && org !== me.org.id ? { kind: "message", org, label: tx(`Message ${name(org)}`, `راسل ${name(org)}`) } : undefined);

  const open = s.checklist.filter(isOpen);
  // a correction of this viewer's own comes before the ones others are making
  const fix = open.find((i) => i.state === "needs_correction" && i.owner === me.org.id) ?? open.find((i) => i.state === "needs_correction");
  // an approval already applied for waits on its agency, not on this viewer
  // (an agency's release is applied for before the declaration, with what it is made from, and given after it)
  // a broker invited for this file is chosen: nothing of the importer's until they register (then their appointment, below)
  // what can be sent now comes first; a release applied for early (given after the declaration) after it
  const early = (i: ChecklistItem) => !isActionable(i, s, now);
  const mineNow = open.filter((i) => i.owner === me.org.id && (isActionable(i, s, now) || (isApproval(i.type) && gateOf(i) === "release" && !waitsFor(i, s))) && !i.progress
    && !(i.type === "MANDATE" && s.awaitingBroker && !s.broker)).sort((a, b) => Number(early(a)) - Number(early(b)) || byDue(a, b));
  const othersNow = open.filter((i) => i.owner !== me.org.id && isActionable(i, s, now)).sort(byDue);
  const later = open.filter((i) => isLater(i, s, now)).sort(byDue);

  const port = s.port ?? {};
  // not shared with customs yet, by someone who may share it, while there is still time to review it before arrival
  const shareNow = !s.customs.shared && !s.cancelled && d.state === "not_ready" && !hasArrived(s, now) && canShare(st, me.actor, s);
  const day = (iso: string | undefined, l: "en" | "ar") => fmtDate(iso, l);
  if (s.cancelled) return { tone: "done", title: tx(`Cancelled on ${day(s.cancelled.at, "en")}`, `أُلغي في ${day(s.cancelled.at, "ar")}`), body: `${sentence(L(s.cancelled.reason))}${tx("The links stopped working and everyone on the file was told. The file stays in the records.", "توقفت الروابط وأُبلغ كل أطراف الملف، ويبقى الملف في السجلات.")}` };
  const agentName = s.agent ? name(s.agent) : tx("the shipping agent", "الوكيل الملاحي");

  // ---- a field Sila read with low confidence on a document this company uploaded: it confirms what its document says
  const read = st.reviews.find((r) => r.shipment === s.id && r.state === "open" && st.docs[r.doc]?.submittedBy === me.org.id);
  if (read) {
    const f = L(readField(read.field)), on = L(DOC[st.docs[read.doc].type].name);
    return { tone: "do", title: tx(`Confirm the ${f} on your ${lowerFirst(on)}`, `أكّد ${f} في ${on}`),
      body: tx(`Sila read it as "${read.read}" (${read.confidence}% sure). If your document says something else, correct it in Documents.`, `قرأته صلة على أنه «${read.read}» (بثقة ${read.confidence}%). إن كان مستندك يقول غير ذلك فصحّحه في المستندات.`),
      primary: { kind: "confirm", review: read.id, label: tx(`It says ${read.read}`, `نعم، ${read.read}`) }, secondary: { kind: "link", href: "#documents", label: tx("Correct it", "صحّحه") } };
  }

  // ---- documents that came in: with the importer until it releases them to the parties (docs/adr/0014); one waiting
  // for a correction waits for it
  if (isImporter) {
    // everything waiting, in one act: each document to the parties that use it
    const group = releasePlan(st, s);
    if (group) {
      const docs = group.docs.map((id) => st.docs[id]);
      const same = group.plan.every((x) => x.to.length === group.to.length);
      // who sent them, unless some are the importer's own (an appointment, a permit): then the list alone
      const from = docs.some((x) => x.submittedBy === me.org.id) ? [] : [...new Set(docs.map((x) => x.submittedBy))];
      const to = group.to;
      const names = (xs: string[]) => (lang === "ar" ? xs.join(" و") : xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
      const what = names(docs.map((x, n) => { const v = L(docs.length > 2 ? DOC[x.type].short : DOC[x.type].name); return lang === "en" && n > 0 ? lowerFirst(v) : v; }));
      const them = docs.length > 1 ? "them" : "it";
      // who gets them: the parties that use them, and those that had an earlier version (a new version replaces theirs)
      const sendTo = (to: string[], them: string) => {
        const had = to.filter((o) => group.docs.every((id) => hadEarlier(st, s, id).includes(o) && !usersOf(st, s, st.docs[id].type, id).includes(o)));
        const use = to.filter((o) => !had.includes(o));
        const label = (xs: string[]) => names(xs.map((o) => L(partyLabel(st, s, o))));
        return [use.length ? tx(`${label(use)} ${use.length > 1 ? "use" : "uses"} ${them}.`, `يستخدمها ${label(use)}.`) : "",
          had.length ? tx(`${label(had)} ${had.length > 1 ? "have" : "has"} the earlier version, which this replaces.`, `لدى ${label(had)} النسخة السابقة، وهذه تحل محلها.`) : ""].filter(Boolean).join(" ");
      };
      return {
        tone: "do", title: docs.length === 1 ? tx(`Send the ${lowerFirst(L(DOC[docs[0].type].name))} on`, `أرسل ${L(DOC[docs[0].type].name)}`) : tx(`Send ${docs.length} documents on`, `أرسل ${arDocsOf(docs.length, true)}`),
        body: `${from.length ? tx(`${what} from ${names(from.map(name))}. `, `${what} من ${names(from.map(name))}. `) : `${what}. `}${same
          ? sendTo(to, them)
          : tx(`Each goes to the parties that use it: ${names(to.map((o) => L(partyLabel(st, s, o))))}.`, `يذهب كلٌّ منها إلى الأطراف التي تستخدمه: ${names(to.map((o) => L(partyLabel(st, s, o))))}.`)}`,
        primary: { kind: "send", label: tx("Send", "أرسل") }, secondary: { kind: "release", label: tx("Choose documents", "اختر المستندات") }, help: "release", auto: true,
      };
    }
  }

  // ---- after release: collecting the goods, and returning the empty container
  if (d.state === "released") {
    const released = tx(`Released on ${day(d.releasedAt!, "en")}.`, `أُفرج عنها في ${day(d.releasedAt!, "ar")}.`);
    if (!port.collectedAt && heldByBank(s)) {
      const bank = name(s.bankHold!.bank);
      return { tone: "wait", title: tx(`Waiting for ${bank} to release the goods`, `بانتظار إفراج ${bank} عن البضاعة`), body: tx(`${released} The goods are consigned to ${bank}: they are collected once it releases them to ${isImporter ? "you" : name(s.importer)}.`, `${released} البضاعة مرسلة إلى ${bank}، وتُستلم بعد إفراجه عنها ${isImporter ? "إليك" : `إلى ${name(s.importer)}`}.`), primary: message(isImporter ? s.bankHold!.bank : s.importer) };
    }
    if (!port.collectedAt) {
      const by = port.freeUntil;
      return isBroker
        ? { tone: "do", title: by ? tx(`Collect the goods by ${day(by, "en")}`, `استلم البضاعة قبل ${day(by, "ar")}`) : tx("Collect the goods", "استلم البضاعة"), body: `${released} ${by ? tx(`Storage charges start after ${day(by, "en")}. `, `تبدأ رسوم التخزين بعد ${day(by, "ar")}. `) : ""}${tx(`The truck presents the delivery order and the release at the ${L(POSTS[s.post].name)} gate.`, `تقدّم الشاحنة إذن التسليم والإفراج عند بوابة ${L(POSTS[s.post].name)}.`)}`, primary: { kind: "port", step: "collected", label: tx("Mark collected", "سجّل الاستلام") }, secondary: message(s.importer) }
        : { tone: "wait", title: by ? tx(`${broker} collects the goods by ${day(by, "en")}`, `يستلم ${broker} البضاعة قبل ${day(by, "ar")}`) : tx(`${broker} collects the goods`, `يستلم ${broker} البضاعة`), body: `${released}${by ? tx(` Storage charges start after ${day(by, "en")}.`, ` تبدأ رسوم التخزين بعد ${day(by, "ar")}.`) : ""}`, primary: message(s.broker) };
    }
    // one container or several, as the bill of lading lists them
    const many = containerList(s.refs.container).length > 1;
    const boxes = many ? { en: "the empty containers", went: "The empty containers went back", ar: "الحاويات فارغة" } : { en: "the empty container", went: "The empty container went back", ar: "الحاوية فارغة" };
    if (s.mode === "sea" && s.refs.container && !port.returnedAt) {
      const by = port.returnBy;
      return isImporter
        ? { tone: "do", title: by ? tx(`Return ${boxes.en} by ${day(by, "en")}`, `أعد ${boxes.ar} قبل ${day(by, "ar")}`) : tx(`Return ${boxes.en}`, `أعد ${boxes.ar}`), body: `${tx(`Collected on ${day(port.collectedAt, "en")}.`, `استُلمت في ${day(port.collectedAt, "ar")}.`)} ${by ? tx(`${owns(agentName)} container charges start after ${day(by, "en")}. `, `تبدأ رسوم الحاوية لدى ${agentName} بعد ${day(by, "ar")}. `) : ""}${tx(`Mark it here once your transporter has returned ${many ? "them" : "it"}.`, "سجّل ذلك هنا بعد أن يعيدها الناقل.")}`, primary: { kind: "port", step: "returned", label: tx("Mark returned", "سجّل الإعادة") } }
        : { tone: "wait", title: tx(`${name(s.importer)} returns ${boxes.en}`, `تعيد ${name(s.importer)} ${boxes.ar}`), body: `${tx(`Collected on ${day(port.collectedAt, "en")}.`, `استُلمت في ${day(port.collectedAt, "ar")}.`)}${by ? tx(` Due back by ${day(by, "en")}.`, ` موعد إعادتها ${day(by, "ar")}.`) : ""}`, primary: message(s.importer) };
    }
    // finished: the file closes and goes to the archive, kept as it is
    const closed = port.returnedAt ?? port.collectedAt;
    return { tone: "done", title: tx(`Closed on ${day(closed, "en")}`, `أُغلق في ${day(closed, "ar")}`),
      body: `${released} ${tx(`Collected on ${day(port.collectedAt, "en")}.`, `استُلمت في ${day(port.collectedAt, "ar")}.`)}${port.returnedAt ? tx(` ${boxes.went} on ${day(port.returnedAt, "en")}.`, ` وأُعيدت ${boxes.ar} في ${day(port.returnedAt, "ar")}.`) : ""} ${tx("The file is archived as it is: nothing more is added to it.", "الملف مؤرشف كما هو: لا يُضاف إليه شيء بعد الآن.")}` };
  }
  // ---- the delivery order, when the shipping agent issues it into the file
  const dlv = s.checklist.find((i) => i.type === "DO");
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  const bl = blItem?.doc ? st.docs[blItem.doc] : undefined;
  // ---- the importer or broker, when the delivery order is the shipping agent's
  // (after anything that is the viewer's own to send or fix)
  // the importer: the original bills of lading, wherever they travel, before the ship arrives
  // ---- paid through the banks: the documents presented to the importer's bank, and what the bank recorded
  const atBank = s.bank ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0] : undefined;
  const bankName = s.bank ? name(s.bank) : "";
  const lastAct = atBank?.acts?.[atBank.acts.length - 1];
  const bankPlan = (): Plan | undefined => {
    if (!isImporter || !atBank || lastAct?.kind === "released") return undefined;
    const ref = lastAct ? ` (${lastAct.ref})` : "";
    if (!lastAct) return s.payment === "lc"
      ? { tone: "wait", title: tx(`${bankName} is examining the documents`, `يفحص ${bankName} المستندات`), body: tx(`${name(s.exporter)} presented them on ${day(atBank.presentedAt, "en")} under the credit. The bank records its decision here.`, `قدّمتها ${name(s.exporter)} في ${day(atBank.presentedAt, "ar")} بموجب الاعتماد، ويسجّل البنك قراره هنا.`), primary: message(s.bank) }
      : { tone: "wait", title: tx(`${bankName} has the documents for collection`, `المستندات لدى ${bankName} للتحصيل`), body: tx(`${name(s.exporter)} sent them on ${day(atBank.presentedAt, "en")}. The bank presents them to you for payment, and records it here.`, `أرسلتها ${name(s.exporter)} في ${day(atBank.presentedAt, "ar")}. يقدّمها البنك إليك للسداد ويسجّل ذلك هنا.`), primary: message(s.bank) };
    if (lastAct.kind === "discrepant") {
      const back = (lastAct.docs ?? []).map((id) => L(DOC[st.docs[id]?.type ?? "OTHER"]?.name ?? { en: "", ar: "" })).filter(Boolean);
      return { tone: "fix", title: tx(`${bankName} found discrepancies`, `وجد ${bankName} أوجه عدم مطابقة`),
        body: `${sentence(lastAct.note ?? "")}${back.length ? tx(`It returned the ${back.map(lowerFirst).join(", ")} to ${name(s.exporter)} for correction. `, `وأعاد ${back.join("، ")} إلى ${name(s.exporter)} للتصحيح. `) : ""}${tx(`Tell your bank whether you accept the documents as they are, or wait for ${name(s.exporter)} to present corrected ones; the bank records what it decides here${ref}.`, `أبلغ بنكك إن كنت تقبل المستندات كما هي، أو انتظر أن تقدّم ${name(s.exporter)} مستندات مصحّحة، ويسجّل البنك قراره هنا${ref}.`)}`, primary: message(s.bank) };
    }
    if (lastAct.kind === "complying") return { tone: "do", title: tx(`Settle with ${bankName}`, `سدّد لـ${bankName}`), body: tx(`The documents comply${ref}. Pay or accept as your credit says; the bank then releases them${s.bankHold ? " and the goods consigned to it" : ""} to you and records it here.`, `المستندات مطابقة${ref}. سدّد أو اقبل كما ينص اعتمادك، فيفرج البنك عنها${s.bankHold ? " وعن البضاعة المرسلة إليه" : ""} إليك ويسجّل ذلك هنا.`), primary: message(s.bank) };
    return { tone: "do", title: tx(`Pay ${bankName} against the documents`, `ادفع لـ${bankName} مقابل المستندات`), body: tx(`${lastAct.kind === "unpaid" ? "Recorded unpaid" : "Presented to you for payment"}${ref}. The bank hands you the documents once you pay, and records it here.`, `${lastAct.kind === "unpaid" ? "سُجّلت غير مسددة" : "قُدّمت إليك للسداد"}${ref}. يسلّمك البنك المستندات عند السداد ويسجّل ذلك هنا.`), primary: message(s.bank) };
  };
  const originalsPlan = (): Plan | undefined => {
  { const p = bankPlan(); if (p) return p; }
  const orig = s.originals;
  if (isImporter && orig && orig.how !== "telex" && !orig.receivedAt && bl && !bl.ebl && d.state === "not_ready") {
    const received: Action = { kind: "port", step: "received", label: tx("Mark received", "سجّل الاستلام") };
    return orig.how === "bank"
      ? { tone: "do", title: tx("Collect the originals from your bank", "استلم الأصول من بنكك"), body: lastAct?.kind === "released"
        ? tx(`${bankName} released them on ${day(lastAct.at, "en")} (${lastAct.ref}). ${broker} needs one original for the delivery order before the ship arrives on ${day(s.eta, "en")}.`, `أفرج عنها ${bankName} في ${day(lastAct.at, "ar")} (${lastAct.ref}). يحتاج ${broker} أصلاً واحداً لإذن التسليم قبل وصول السفينة في ${day(s.eta, "ar")}.`)
        : tx(`${s.payment === "lc" ? "Under the letter of credit, settle" : "Pay"} your bank against the documents to release them. ${broker} needs one original for the delivery order before the ship arrives on ${day(s.eta, "en")}.`, `${s.payment === "lc" ? "بموجب الاعتماد المستندي، سدّد" : "ادفع"} لبنكك مقابل المستندات ليفرج عنها. يحتاج ${broker} أصلاً واحداً لإذن التسليم قبل وصول السفينة في ${day(s.eta, "ar")}.`), primary: received, secondary: message(s.broker) }
      : { tone: "wait", title: tx("The originals are on their way", "الأصول في الطريق"), body: tx(`${name(s.exporter)} sent them by courier${orig.ref ? ` (${orig.ref})` : ""}. Mark them received when they arrive, and give one to ${broker} for the delivery order. Next time, ask for an electronic bill of lading${s.payment === "advance" ? " or a telex release" : ""}: nothing to wait for.`, `أرسلتها ${name(s.exporter)} بالبريد السريع${orig.ref ? ` (${orig.ref})` : ""}. سجّل استلامها عند وصولها وسلّم أصلاً إلى ${broker} لإذن التسليم. في المرة القادمة اطلب بوليصة إلكترونية${s.payment === "advance" ? " أو إفراجاً برقياً" : ""}: لا شيء لانتظاره.`), primary: received, secondary: message(s.exporter) };
  }
  return undefined;
  };
  // once the agent's arrival notice is in: pay its charges, hand in the bill of lading, then it issues the delivery order
  const notice = s.checklist.find((i) => i.type === "ARRIVAL");
  // the agent issues the delivery order in Sila: as a member, or from its request link
  const agentDo = !!dlv && isOpen(dlv) && dlv.owner === s.agent && (!!st.orgs[s.agent ?? ""]?.member || byLink(st, s.agent ?? "")) && (isBroker || isImporter) && d.state === "not_ready" && (!notice || !isOpen(notice)) && (!!notice || isActionable(dlv, s, now));
  if (agentDo && !fix && !mineNow.length) {
    const charges = port.charges ? fmtFils(port.charges, lang) : "";
    const free = port.freeUntil ? tx(` The goods are free at the port until ${day(port.freeUntil, "en")}.`, ` البضاعة مجانية في الميناء حتى ${day(port.freeUntil, "ar")}.`) : "";
    const holder = bl?.ebl?.state === "active" ? bl.ebl.holder : undefined;
    if (holder === me.org.id) return {
      tone: "do", title: tx("Surrender the eBL for the delivery order", "سلّم البوليصة الإلكترونية لإذن التسليم"),
      body: tx(`You hold title. Surrender it to ${agentName}; they issue the delivery order into this file once their charges${charges ? ` (${charges})` : ""} are paid.${free}`, `الملكية لديك. سلّمها إلى ${agentName}، وتصدر إذن التسليم في هذا الملف بعد دفع رسومها${charges ? ` (${charges})` : ""}.${free}`),
      primary: { kind: "surrender", doc: bl!.id, label: tx(`Surrender to ${agentName}`, `سلّمها إلى ${agentName}`) }, secondary: message(s.agent),
    };
    // the importer's originals come first: the broker can't hand one in until they're in
    { const o = originalsPlan(); if (o) return o; }
    if (notice && !port.paidAt) return isBroker
      ? { tone: "do", title: tx(`Pay ${owns(agentName)} charges${charges ? `: ${charges}` : ""}`, `ادفع رسوم ${agentName}${charges ? `: ${charges}` : ""}`), body: tx(`From their arrival notice. Pay them as you usually do, then mark it here.${free}`, `من إشعار الوصول. ادفعها كالمعتاد ثم سجّل ذلك هنا.${free}`), primary: { kind: "port", step: "paid", label: tx("Mark as paid", "سجّل الدفع") }, secondary: { kind: "sheet", key: notice.key, label: tx("The arrival notice", "إشعار الوصول") } }
      : { tone: "wait", title: tx(`${broker} pays ${owns(agentName)} charges`, `يدفع ${broker} رسوم ${agentName}`), body: tx(`${charges ? `${charges}, from` : "From"} the arrival notice.${free}`, `${charges ? `${charges}، من` : "من"} إشعار الوصول.${free}`), primary: message(s.broker) };
    // goods consigned to the bank: the agent gives them to the importer only on the bank's release
    if (heldByBank(s)) {
      const bank = name(s.bankHold!.bank), tr = L(DOC[bl?.type ?? (s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL")]?.short ?? { en: "", ar: "" });
      return { tone: "wait", title: tx(`Waiting for ${bank} to release the goods`, `بانتظار إفراج ${bank} عن البضاعة`),
        body: tx(`The ${lowerFirst(tr)} names ${bank} as consignee. ${agentName} issues the delivery order once the bank releases the goods to ${isImporter ? "you" : name(s.importer)}${isImporter ? `, after you ${s.payment === "lc" ? "settle under the credit" : "pay against the documents"}` : ""}.`, `يذكر ${tr} ${bank} مرسلاً إليه. تصدر ${agentName} إذن التسليم بعد إفراج البنك عن البضاعة ${isImporter ? "إليك" : `إلى ${name(s.importer)}`}${isImporter ? (s.payment === "lc" ? "، بعد السداد بموجب الاعتماد" : "، بعد السداد مقابل المستندات") : ""}.`),
        primary: message(isImporter ? s.bankHold!.bank : s.importer) };
    }
    if (holder === s.exporter) return { tone: "wait", title: tx(`Waiting for ${name(holder)} to transfer the eBL`, `بانتظار نقل ${name(holder)} للبوليصة الإلكترونية`), body: tx(`They hold title until paid, then transfer it ${isImporter ? "to you" : `to ${name(s.importer)}`}; it is then surrendered to ${agentName} for the delivery order.`, `يحتفظون بالملكية حتى الدفع ثم ينقلونها ${isImporter ? "إليك" : `إلى ${name(s.importer)}`}، وتُسلَّم بعدها إلى ${agentName} لإذن التسليم.`), primary: message(holder) };
    if (holder) return { tone: "wait", title: tx(`Waiting for ${name(holder)} to surrender the eBL`, `بانتظار تسليم ${name(holder)} للبوليصة الإلكترونية`), body: tx(`${agentName} issues the delivery order once it is surrendered.`, `تصدر ${agentName} إذن التسليم بعد تسليمها.`), primary: message(holder) };
    // a sea waybill, like a telex release, needs no original
    const telex = s.originals?.how === "telex" || bl?.type === "SWB";
    // the importer may not have released the bill itself to its broker yet (docs/adr/0014): the file's originals still
    // say a paper one has to be handed in
    const paper = (!!blItem?.doc || !!blItem?.held) && !telex && (bl ? !bl.ebl : !!s.originals);
    if (paper && s.originals && !s.originals.receivedAt && !port.originalAt) return isBroker
      ? { tone: "wait", title: tx(`Waiting for ${name(s.importer)} to get the originals`, `بانتظار استلام ${name(s.importer)} للأصول`), body: s.originals.how === "bank" ? tx("They are at the importer's bank. You need one to hand in for the delivery order.", "الأصول لدى بنك المستورد، وتحتاج أصلاً لتسليمه مقابل إذن التسليم.") : tx(`On their way by courier${s.originals.ref ? ` (${s.originals.ref})` : ""}. You need one to hand in for the delivery order.`, `في الطريق بالبريد السريع${s.originals.ref ? ` (${s.originals.ref})` : ""}، وتحتاج أصلاً لتسليمه مقابل إذن التسليم.`), primary: message(s.importer) }
      : { tone: "do", title: s.originals.how === "bank" ? tx("Collect the originals from your bank", "استلم الأصول من بنكك") : tx("The originals are on their way", "الأصول في الطريق"), body: tx(`${broker} needs one to hand in to ${agentName} for the delivery order.`, `يحتاج ${broker} أصلاً لتسليمه إلى ${agentName} مقابل إذن التسليم.`), primary: { kind: "port", step: "received", label: tx("Mark received", "سجّل الاستلام") } };
    if (paper && !port.originalAt) return isBroker
      ? { tone: "do", title: tx(`Hand in an original bill of lading to ${agentName}`, `سلّم أصل بوليصة الشحن إلى ${agentName}`), body: tx("Endorsed, with a copy of the Civil ID of whoever collects. Mark it here when it's done; they then issue the delivery order into this file.", "مظهّراً، مع صورة البطاقة المدنية لمن يستلم. سجّل ذلك هنا عند الانتهاء، فتصدر إذن التسليم في هذا الملف."), primary: { kind: "port", step: "original", label: tx("Mark handed in", "سجّل التسليم") }, secondary: message(s.importer) }
      : { tone: "wait", title: tx(`${broker} hands in the bill of lading`, `يسلّم ${broker} بوليصة الشحن`), body: tx(`${agentName} needs an endorsed original before it issues the delivery order. Make sure ${broker} has one.`, `تحتاج ${agentName} أصلاً مظهّراً قبل إصدار إذن التسليم. تأكد أن لدى ${broker} أصلاً.`), primary: message(s.broker) };
    if (bl) return { tone: "wait", title: tx(`Waiting on ${agentName} for the delivery order`, `بانتظار ${agentName} لإذن التسليم`), body: tx(`Charges paid${bl.ebl ? " and the eBL surrendered" : bl.type === "SWB" ? "; a sea waybill needs no original" : telex ? " and the bill of lading released by telex" : " and the bill of lading handed in"}. They issue the delivery order into this file.`, `دُفعت الرسوم${bl.ebl ? " وسُلّمت البوليصة الإلكترونية" : bl.type === "SWB" ? "، ولا تحتاج البوليصة البحرية غير القابلة للتداول إلى أصل" : telex ? " وأُفرج عن البوليصة برقياً (تلكس)" : " وسُلّم أصل البوليصة"}، وتصدر إذن التسليم في هذا الملف.`), primary: message(s.agent) };
  }
  if (isBroker) {
    const sheet = `/broker/declaration/?id=${s.id}`;
    if (d.state === "audited" && !hasArrived(s, now)) return { tone: "wait", title: tx(`The goods arrive on ${day(s.eta, "en")}`, `تصل البضاعة في ${day(s.eta, "ar")}`), body: tx(`Customs checked declaration ${d.finalNo}. It releases the goods once they are here; record the release then.`, `فحصت الجمارك البيان ${d.finalNo}، وتفرج عن البضاعة بعد وصولها، فسجّل الإفراج حينها.`), primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتح ورقة البيان") } };
    // customs releases the goods only after each agency has (procedure.ts): until then the broker waits for it
    const agency = d.state === "audited" ? agencyBlockers(st, s)[0] : undefined;
    if (agency) return { tone: agency.code === "agency_refused" ? "fix" : "wait", title: L(agency.reason),
      body: agency.code === "agency_refused"
        ? tx(`Customs checked declaration ${d.finalNo}, but doesn't release goods an agency refused. Agree the next step with ${name(s.importer)}.`, `فحصت الجمارك البيان ${d.finalNo}، لكنها لا تفرج عن بضاعة رفضتها جهة. اتفق مع ${name(s.importer)} على الخطوة التالية.`)
        : tx(`Customs checked declaration ${d.finalNo}${d.inspection ? ` (inspection on ${day(d.inspection, "en")})` : ""} and releases the goods once the agency has. The agency records its decision here, with its reference.`, `فحصت الجمارك البيان ${d.finalNo}${d.inspection ? ` (المعاينة في ${day(d.inspection, "ar")})` : ""}، وتفرج عن البضاعة بعد إفراج الجهة. تسجّل الجهة قرارها هنا بمرجعه.`),
      primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتح ورقة البيان") }, secondary: message(s.importer) };
    if (d.state === "audited") return { tone: "do", title: tx("Record the release", "سجّل الإفراج"), body: tx(`Customs checked declaration ${d.finalNo}.${d.inspection ? ` Inspection on ${day(d.inspection, "en")}.` : ""} When customs releases the goods, record it so everyone on the file sees it.`, `فحصت الجمارك البيان ${d.finalNo}.${d.inspection ? ` المعاينة في ${day(d.inspection, "ar")}.` : ""} وعند إفراج الجمارك عن البضاعة سجّله ليراه كل أطراف الملف.`), primary: { kind: "link", href: sheet, label: tx("Record the release", "سجّل الإفراج") } };
    if (d.state === "filed") return d.duty && !d.duty.paidAt
      ? { tone: "wait", title: tx(`Waiting for ${name(s.importer)} to pay the duty`, `بانتظار دفع ${name(s.importer)} للرسوم`), body: tx(`${fmtFils(d.duty.amount, "en")} on declaration ${d.tempNo}. Record the customs check when MicroClear shows it.`, `${fmtFils(d.duty.amount, "ar")} على البيان ${d.tempNo}. سجّل نتيجة الفحص الجمركي حين تظهر في مايكروكلير.`), primary: { kind: "link", href: sheet, label: tx("Record the customs check", "سجّل الفحص الجمركي") }, secondary: message(s.importer) }
      : { tone: "do", title: tx("Record the customs check", "سجّل الفحص الجمركي"), body: tx(`${d.duty ? (d.duty.amount ? "Duty paid. " : "No duty to pay. ") : ""}When MicroClear shows the result (papers only, or an inspection), record it with the declaration number.`, `${d.duty ? (d.duty.amount ? "دُفعت الرسوم. " : "لا رسوم مستحقة. ") : ""}حين تظهر النتيجة في مايكروكلير (فحص المستندات فقط أو المعاينة)، سجّلها مع رقم البيان.`), primary: { kind: "link", href: sheet, label: tx("Record the customs check", "سجّل الفحص الجمركي") } };
    if (d.state === "approved") return { tone: "do", title: tx("File it in MicroClear", "قدّمه في مايكروكلير"), body: tx("Approved. Key the values from the declaration sheet into MicroClear, attach the filing package, then record the number and the duty MicroClear gives.", "معتمد. أدخل القيم من ورقة البيان في مايكروكلير وأرفق ملف التقديم، ثم سجّل الرقم والرسوم التي يعطيها مايكروكلير."), primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتح ورقة البيان") } };
    if (d.state === "draft") {
      const licensed = teamOf(st, me.person).find(isLicensed);
      return me.licensed
        ? { tone: "do", title: tx("Approve the declaration", "اعتمد البيان"), body: tx(`Prepared by ${L(st.people[d.preparedBy!]?.name ?? { en: "", ar: "" })}. Check the values against the documents and sign.`, `أعدّه ${L(st.people[d.preparedBy!]?.name ?? { en: "", ar: "" })}. راجع القيم مقابل المستندات ثم وقّع.`), primary: { kind: "link", href: sheet, label: tx("Review and approve", "راجع واعتمد") } }
        : { tone: "wait", title: tx(`Waiting for ${L(licensed?.name ?? { en: "the licensed broker", ar: "المخلّص المرخّص" })} to approve`, `بانتظار اعتماد ${L(licensed?.name ?? { en: "the licensed broker", ar: "المخلّص المرخّص" })}`), body: tx("The declaration is prepared. Only the licensed broker can approve it.", "البيان مُعدّ، ولا يعتمده إلا المخلّص المرخّص."), primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتح ورقة البيان") } };
    }
    if (k === "ready") return { tone: "do", title: tx("Prepare the declaration", "أعدّ البيان"), body: tx("Every document is in and checked. Each value comes from a checked document, so there is nothing to retype.", "كل المستندات مقدّمة ومفحوصة، وكل قيمة تأتي من مستند مفحوص فلا حاجة لإعادة الكتابة."), primary: { kind: "link", href: sheet, label: tx("Prepare the declaration", "أعدّ البيان") }, secondary: message(s.importer) };
  } else if (!((d.state === "filed" || d.state === "audited") && (!d.duty || !!d.duty.paidAt) && mineNow.some((i) => gateOf(i) === "release" && isApproval(i.type)))) {
    // (an approval the importer applies for on the filed declaration, KUCAS' certificate of conformity say, is its turn
    // before waiting on customs: the documents below show it)
    // customs checked it but releases only once the duty is paid: the importer pays first
    if (d.state === "audited" && isImporter && d.duty && d.duty.amount > 0 && !d.duty.paidAt) return { tone: "do", title: tx(`Pay the duty: ${fmtFils(d.duty.amount, "en")}`, `ادفع الرسوم: ${fmtFils(d.duty.amount, "ar")}`), body: tx(`Customs checked declaration ${d.finalNo} and releases the goods once the duty is paid. Pay it on the customs eServices by KNET, then mark it paid here.`, `فحصت الجمارك البيان ${d.finalNo}، وتفرج عن البضاعة بعد دفع الرسوم. ادفعها في الخدمات الإلكترونية للجمارك عبر كي نت، ثم سجّل الدفع هنا.`), primary: { kind: "link", href: "https://eservices.kgac.gov.kw", external: true, label: tx("Open the customs eServices", "افتح الخدمات الإلكترونية للجمارك") }, secondary: { kind: "port", step: "duty", label: tx("Mark as paid", "سجّل الدفع") } };
    if (d.state === "audited") {
      // the agencies release first, then customs (procedure.ts)
      const agency = agencyBlockers(st, s)[0];
      if (agency?.code === "agency_refused") return { tone: "fix", title: L(agency.reason), body: tx(`Customs doesn't release goods an agency refused. Agree the next step with ${broker}.`, `لا تفرج الجمارك عن بضاعة رفضتها جهة. اتفق مع ${broker} على الخطوة التالية.`), primary: message(s.broker) };
      const inspect = d.inspection ? tx(`Customs inspects the goods on ${day(d.inspection, "en")}`, `تعاين الجمارك البضاعة في ${day(d.inspection, "ar")}`) : undefined;
      const waits = agency ? `${L(agency.reason)}. ${tx("Customs releases the goods once it has; ", "وتفرج الجمارك عن البضاعة بعد إفراج الجهة، ")}` : "";
      return { tone: "wait", title: inspect ?? (agency ? L(agency.reason) : tx("Checked by customs", "فحصته الجمارك")),
        body: `${d.outcome ? `${L(d.outcome)}. ` : ""}${inspect ? waits : agency ? tx("Customs releases the goods once it has; ", "وتفرج الجمارك عن البضاعة بعد إفراج الجهة، ") : ""}${tx(`${broker} records the release ${agency ? "then" : "next"}.`, `ثم يسجّل ${broker} الإفراج.`)}`, primary: message(s.broker) };
    }
    const eservices: Action = { kind: "link", href: "https://eservices.kgac.gov.kw", external: true, label: tx("Open the customs eServices", "افتح الخدمات الإلكترونية للجمارك") };
    if (d.state === "filed") return !isImporter
      ? { tone: "wait", title: tx("Declared", "قُدّم البيان"), body: tx(`${broker} declared it as ${d.tempNo}. Nothing is needed from you.`, `قدّم ${broker} البيان برقم ${d.tempNo}، ولا شيء مطلوب منك.`) }
      : d.duty && !d.duty.paidAt
        ? { tone: "do", title: tx(`Pay the duty: ${fmtFils(d.duty.amount, "en")}`, `ادفع الرسوم: ${fmtFils(d.duty.amount, "ar")}`), body: tx(`${broker} declared it as ${d.tempNo} and raised the payment request. Approve it on the customs eServices and pay by KNET, then mark it paid here.`, `قدّم ${broker} البيان برقم ${d.tempNo} وأصدر طلب الدفع. اعتمده في الخدمات الإلكترونية للجمارك وادفع عبر كي نت، ثم سجّل الدفع هنا.`), primary: eservices, secondary: { kind: "port", step: "duty", label: tx("Mark as paid", "سجّل الدفع") } }
        : d.duty
          ? { tone: "wait", title: tx("Waiting for the customs check", "بانتظار الفحص الجمركي"), body: tx(`${d.duty.amount ? "Duty paid" : "No duty to pay"}. Customs checks the papers or inspects the goods; ${broker} records the result here.`, `${d.duty.amount ? "دُفعت الرسوم" : "لا رسوم مستحقة"}. تفحص الجمارك المستندات أو تعاين البضاعة، ويسجّل ${broker} النتيجة هنا.`), primary: message(s.broker) }
          : { tone: "do", title: tx("Approve the duty payment", "اعتمد دفع الرسوم"), body: tx(`${broker} declared it as ${d.tempNo}. Approve their payment request on the customs eServices and pay by KNET.`, `قدّم ${broker} البيان برقم ${d.tempNo}. اعتمد طلب الدفع في الخدمات الإلكترونية للجمارك وادفع عبر كي نت.`), primary: eservices, secondary: message(s.broker) };
  }

  // ---- a question in words from customs or an agency: answered in the file's conversation with the officer
  const asking0 = isImporter || (isBroker && s.broker === me.org.id) ? s.customs.questions.find((q) => q.state === "open" && !q.type) : undefined;
  if (asking0) {
    const by = asking0.org ? name(asking0.org) : L(partyLabel(st, s, CUSTOMS)), last = asking0.thread?.[asking0.thread.length - 1];
    return { tone: "do", title: tx(`${by} asks a question`, `${by} تسأل`), body: tx(`"${L(last?.text ?? asking0.text)}" Answer it here; the officer sees your answer in the file.`, `«${L(last?.text ?? asking0.text)}» أجب هنا، ويرى الموظف إجابتك في الملف.`),
      primary: { kind: "link", href: "#questions", label: tx("Answer", "أجب") } };
  }
  // ---- the documents
  if (fix) {
    const theirs = fix.owner !== me.org.id;
    // the bank refused them: the importer decides with its bank whether to take the documents as they are or wait
    if (lastAct?.kind === "discrepant") { const p = bankPlan(); if (p) return p; }
    if (!theirs) return { tone: "fix", title: tx(`Fix ${doc(fix)}`, `صحّح ${doc(fix)}`), body: `${fix.reason ? sentence(L(fix.reason)) : ""}${tx("Send a corrected version; the first one stays on the record.", "أرسل نسخة مصححة، وتبقى الأولى في السجل.")}`, primary: { kind: "submit", key: fix.key, label: tx("Send a correction", "أرسل التصحيح") } };
    // several out for correction: who corrects what, in one card
    const fixing = open.filter((i) => i.state === "needs_correction" && i.owner !== me.org.id);
    if (fixing.length > 1) {
      const owners = [...new Set(fixing.map((i) => i.owner))];
      const join = (xs: string[]) => (lang === "ar" ? xs.join(" و") : xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
      const parts = owners.map((o) => { const its = fixing.filter((i) => i.owner === o); return tx(`${join(its.map((i, n) => { const x = L(its.length > 2 ? DOC[i.type].short : i.label); return n > 0 ? lowerFirst(x) : x; }))} from ${name(o)}`, `${join(its.map((i) => L(its.length > 2 ? DOC[i.type].short : i.label)))} من ${name(o)}`); });
      const links = owners.every((o) => byLink(st, o));
      return { tone: "fix", title: tx(`${fixing.length} documents are being corrected`, `${arDocs(fixing.length)} قيد التصحيح`),
        body: `${tx(`${parts.join("; ")}.`, `${parts.join("؛ ")}.`)} ${links ? tx("Sila e-mailed each their link. Nothing for you to do unless they need help.", "أرسلت صلة إلى كلٍّ رابطه بالبريد، ولا شيء عليك ما لم يحتاجوا إلى مساعدة.") : tx("Each sees it in Sila. Nothing for you to do unless they need help.", "يراها كلٌّ في صلة، ولا شيء عليك ما لم يحتاجوا إلى مساعدة.")}`,
        primary: message(owners[0]) };
    }
    return { tone: "fix", title: tx(`${name(fix.owner)} is correcting ${doc(fix)}`, `${name(fix.owner)} تصحّح ${doc(fix)}`), body: `${fix.reason ? sentence(L(fix.reason)) : ""}${byLink(st, fix.owner) ? tx("Sila e-mailed them their link. Nothing for you to do unless they need help.", "أرسلت صلة إليهم رابطهم بالبريد، ولا شيء عليك ما لم يحتاجوا إلى مساعدة.") : tx("They see it in Sila. Nothing for you to do unless they need help.", "يرونه في صلة، ولا شيء عليك ما لم يحتاجوا إلى مساعدة.")}`, primary: message(fix.owner) };
  }
  // the broker this file waits for has registered: their appointment is the importer's to sign, and the file goes to them
  const awaited = !s.broker && s.awaitingBroker && s.importer === me.org.id && st.orgs[s.awaitingBroker]?.member
    && st.mandates.some((m) => m.importer === me.org.id && m.broker === s.awaitingBroker && m.state === "pending") ? s.awaitingBroker : "";
  // the title names the shipment, as it shows apart from the file too (Needs you); the choice is made on the shipment
  if (awaited) return { tone: "do", title: tx(`Your turn: confirm the broker for shipment ${s.id}`, `دورك: أكّد المخلّص للشحنة ${s.id}`),
    body: tx(`${name(awaited)} registered on Sila. Sign their appointment; the shipment goes to them once they accept.`, `سجّل ${name(awaited)} في صلة. وقّع تفويضه، وتُسلَّم إليه الشحنة عند قبوله.`),
    primary: { kind: "broker", label: tx("Confirm the broker", "أكّد المخلّص") } };
  // the appointment is signed and the broker hasn't answered: the shipment goes to them once they accept
  const asking = !s.broker && s.awaitingBroker && s.importer === me.org.id
    && st.mandates.some((m) => m.importer === me.org.id && m.broker === s.awaitingBroker && m.state === "requested") ? s.awaitingBroker : "";
  // by land the declaration is the pre-clearance, filed before the truck reaches the border: once what it is made from
  // is in, it comes before an agency's release applied for early (which is given on the declaration)
  const preclear = isBroker && s.broker === me.org.id && s.mode === "land" && s.declaration.state === "not_ready" && s.checklist.some(fromFiling)
    && !s.checklist.some((i) => isOpen(i) && gateOf(i) === "declaration" && !fromFiling(i));
  if (preclear) return { tone: "do", title: tx("Your turn: the declaration, before the truck reaches the border", "دورك: البيان قبل وصول الشاحنة إلى الحدود"),
    body: s.eta ? tx(`Every document it is made from is in. File it in MicroClear before ${fmtDate(s.eta, "en")}: its number is the pre-clearance reference, so the truck isn't held at the border.`, `كل المستندات التي يُعدّ منها مقدّمة. قدّمه في مايكروكلير قبل ${fmtDate(s.eta, "ar")}: رقمه هو رقم التخليص المسبق، فلا تُحتجز الشاحنة في المنفذ.`)
      : tx("Every document it is made from is in. File it in MicroClear before the truck reaches the border: its number is the pre-clearance reference.", "كل المستندات التي يُعدّ منها مقدّمة. قدّمه في مايكروكلير قبل وصول الشاحنة إلى الحدود: رقمه هو رقم التخليص المسبق."),
    primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: tx("Prepare the declaration", "أعدّ البيان") } };
  // paid through the banks with no bank named yet: naming it comes first (under a credit, the bank uploads the credit)
  const bankToName = isImporter && !s.bank && canNameBank(st, s, me.actor);
  const nameBankPlan = (): Plan => {
    const what = s.payment === "lc" ? tx("letter of credit", "الاعتماد المستندي") : tx("collection", "التحصيل المستندي");
    return { tone: "do", title: tx(`Name your bank for the ${what}`, `سمِّ بنكك لـ${what}`),
      body: s.payment === "lc" ? tx(`It uploads the credit through its own link. ${name(s.exporter)} then presents the documents under it, and the bank records its decision here with its reference.`, `يرفع البنك الاعتماد عبر رابطه الخاص، ثم تقدّم ${name(s.exporter)} المستندات بموجبه، ويسجّل البنك قراره هنا بمرجعه.`)
        : tx(`${name(s.exporter)} sends the documents to it for collection; it hands them to you when you pay, and records each step here with its reference.`, `ترسل ${name(s.exporter)} المستندات إليه للتحصيل، ويسلّمها إليك عند السداد ويسجّل كل خطوة هنا بمرجعها.`),
      primary: { kind: "bank", label: tx("Name your bank", "سمِّ بنكك") }, help: s.payment === "lc" ? "lc" : "collection" };
  };
  if (mineNow.length) {
    if (bankToName && mineNow[0].type === "LC") return nameBankPlan();
    // only an early application left: the originals, which the delivery order needs, come before it
    if (early(mineNow[0])) { const o = originalsPlan(); if (o) return o; }
    const i = mineNow[0], more = mineNow.length - 1;
    // the delivery order is held up by the eBL this viewer holds: that is theirs to do next, not the agent's
    const arrivalIn = !s.checklist.some((x) => x.type === "ARRIVAL" && isOpen(x));
    const holding = bl?.ebl?.state === "active" && bl.ebl.holder === me.org.id && !!dlv && isOpen(dlv) && dlv.owner === s.agent && isActionable(dlv, s, now) && arrivalIn;
    const waiting = [...new Set(othersNow.filter((x) => !(holding && x === dlv)).map((x) => x.owner))];
    const names = (ids: string[]) => (lang === "ar" ? ids.map(name).join(" و") : ids.length < 2 ? ids.map(name).join("") : `${ids.slice(0, -1).map(name).join(", ")} and ${name(ids[ids.length - 1])}`);
    const how = sheetFor(i.type, s.mode)?.who;
    // an approval: apply to the agency and note it, or submit the certificate if it's already granted
    const approval = isApproval(i.type);
    const meanwhile = waiting.length ? tx(` Meanwhile ${names(waiting)} ${waiting.length > 1 ? "are" : "is"} sending theirs.`, ` وفي الأثناء ترسل ${names(waiting)} مستنداتها.`) : "";
    // no broker on the file yet: the appointment comes with choosing one
    if (i.type === "MANDATE" && !s.broker && s.importer === me.org.id) return { tone: "do", title: tx(`Your turn: choose the broker for shipment ${s.id}`, `دورك: اختر المخلّص للشحنة ${s.id}`),
      body: `${tx("Your broker prepares the declaration from this file. Give it to a broker you appointed, appoint a brokerage on Sila, or invite yours.", "يُعدّ مخلّصك البيان من هذا الملف. سلّمه لمخلّص فوّضته، أو فوّض مكتب تخليص في صلة، أو ادعُ مخلّصك.")}${more ? tx(` Then ${more} more.`, ` ثم ${more} أخرى.`) : ""}${meanwhile}`,
      primary: { kind: "broker", label: tx("Choose the broker", "اختر المخلّص") } };
    return { tone: "do", title: approval ? tx(`Your turn: apply for ${doc(i)}`, `دورك: قدّم طلب ${doc(i)}`) : i.question ? tx(`Your turn: answer on ${doc(i)}`, `دورك: أجب بشأن ${doc(i)}`) : tx(`Your turn: submit ${doc(i)}`, `دورك: قدّم ${doc(i)}`), secondary: approval ? (submitWhy(st, s, me.actor, i) || submitOpen(st, s, me.actor, i).length ? undefined : { kind: "submit", key: i.key, label: tx("Submit the certificate", "قدّم الشهادة") }) : { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") }, body: `${i.question ? asked(i) : how ? sentence(L(how)) : note(i)}${due(i.dueAt, true)}.${more ? tx(` Then ${more} more.`, ` ثم ${more} أخرى.`) : ""}${holding ? tx(` Then surrender the eBL to ${name(s.agent)} for the delivery order.`, ` ثم سلّم البوليصة الإلكترونية إلى ${name(s.agent)} لإذن التسليم.`) : ""}${waiting.length ? tx(` Meanwhile ${names(waiting)} ${waiting.length > 1 ? "are" : "is"} sending theirs.`, ` وفي الأثناء ترسل ${names(waiting)} مستنداتها.`) : ""}`, primary: approval ? { kind: "sheet", key: i.key, label: tx("Apply and track it", "قدّم وتابع") } : { kind: "submit", key: i.key, label: i.question ? tx("Answer", "أجب") : tx("Submit", "قدّم") } };
  }
  { const p = bankPlan(); if (p) return p; }
  if (bankToName) return nameBankPlan();
  if (asking) return { tone: "wait", title: tx(`Waiting for ${name(asking)} to accept shipment ${s.id}`, `بانتظار قبول ${name(asking)} للشحنة ${s.id}`),
    body: tx("Your appointment is in their requests. You're told when they answer.", "تفويضك في طلباتهم، ويصلك ردّهم حين يجيبون."), primary: message(asking) };
  // an approval this viewer applied for: waiting on the agency, then the certificate
  // (an agency's release that follows the declaration doesn't hold the declaration up: it waits further on)
  const applied = open.filter((i) => i.owner === me.org.id && i.progress && gateOf(i) === "declaration").sort(byDue)[0];
  if (applied && d.state === "not_ready") {
    const p = applied.progress!;
    const agency = agencyOf(applied) ? L(agencyOf(applied)!) : tx("the agency", "الجهة");
    return { tone: "wait", title: tx(`Waiting for ${agency}`, `بانتظار ${agency}`), body: tx(`You applied for ${doc(applied)} on ${day(p.appliedAt, "en")}${p.ref ? ` (${p.ref})` : ""}.${p.inspectionOn ? ` Inspection or sample on ${day(p.inspectionOn, "en")}.` : ""} When it's approved, submit the certificate. ${due(applied.dueAt, true)}.`, `قدّمت طلب ${doc(applied)} في ${day(p.appliedAt, "ar")}${p.ref ? ` (${p.ref})` : ""}.${p.inspectionOn ? ` المعاينة أو العينة في ${day(p.inspectionOn, "ar")}.` : ""} عند الموافقة قدّم الشهادة. ${due(applied.dueAt, true)}.`), primary: { kind: "submit", key: applied.key, label: tx("Submit the certificate", "قدّم الشهادة") }, secondary: { kind: "sheet", key: applied.key, label: tx("Details", "التفاصيل") } };
  }
  // the importer: the original bills of lading, wherever they travel, before the ship arrives
  { const o = originalsPlan(); if (o) return o; }
  // the seller's set: presented to the buyer's bank once it is named, then the bank's acts on it
  const mySet = me.org.id === s.exporter ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.org === me.org.id).sort((a, b) => b.at.localeCompare(a.at))[0] : undefined;
  if (mySet && !mySet.to && s.bank && (s.payment === "lc" || s.payment === "cad")) return {
    tone: "do", title: tx(`Present the documents to ${bankName}`, `قدّم المستندات إلى ${bankName}`),
    body: tx(`Set ${mySet.id} is made. ${bankName} is ${owns(name(s.importer))} bank for this ${s.payment === "lc" ? "credit" : "collection"}: present it there, through your own bank.`, `أُعدّت المجموعة ${mySet.id}. ${bankName} بنك ${name(s.importer)} لهذا ${s.payment === "lc" ? "الاعتماد" : "التحصيل"}: قدّمها إليه عبر بنكك.`),
    primary: { kind: "link", href: bankSetHref(me, s, mySet.id), label: tx("Present the set", "قدّم المجموعة") }, secondary: message(s.importer),
  };
  if (mySet?.to) {
    const at = name(mySet.to), last = mySet.acts?.[mySet.acts.length - 1], ref = last ? ` (${last.ref})` : "";
    const open = { kind: "link" as const, href: bankSetHref(me, s, mySet.id), label: tx("Open the set", "افتح المجموعة") };
    if (!last) return s.payment === "lc"
      ? { tone: "wait", title: tx(`Waiting for ${owns(at)} decision`, `بانتظار قرار ${at}`), body: tx(`Presented on ${day(mySet.presentedAt, "en")}. The bank examines the documents against the credit and records its decision here.`, `قُدّمت في ${day(mySet.presentedAt, "ar")}. يفحص البنك المستندات مقابل الاعتماد ويسجّل قراره هنا.`), primary: open }
      : { tone: "wait", title: tx(`${at} presents the documents to ${name(s.importer)}`, `يقدّم ${at} المستندات إلى ${name(s.importer)}`), body: tx(`Sent for collection on ${day(mySet.presentedAt, "en")}. The bank releases them against payment and records it here.`, `أُرسلت للتحصيل في ${day(mySet.presentedAt, "ar")}. يفرج عنها البنك مقابل السداد ويسجّل ذلك هنا.`), primary: open };
    if (last.kind === "discrepant") return { tone: "fix", title: tx(`${at} refused the documents`, `رفض ${at} المستندات`), body: `${sentence(last.note ?? "")}${tx(`Reference ${last.ref}. Agree the next step with ${name(s.importer)}.`, `المرجع ${last.ref}. اتفق مع ${name(s.importer)} على الخطوة التالية.`)}`, primary: message(s.importer), secondary: open };
    if (last.kind !== "released" && last.kind !== "complying") return { tone: "wait", title: L(actName(s, last.kind)), body: tx(`${at}${ref}. The bank releases the documents to ${name(s.importer)} once paid, and records it here.`, `${at}${ref}. يفرج البنك عن المستندات إلى ${name(s.importer)} عند السداد ويسجّل ذلك هنا.`), primary: open };
    return { tone: "done", title: L(actName(s, last.kind)), body: tx(`${at}${ref}, ${day(last.at, "en")}. Payment comes to you through your bank.`, `${at}${ref}، ${day(last.at, "ar")}. يصلك السداد عبر بنكك.`), primary: open };
  }
  // the seller paid through the banks: once every document the credit or the collection calls for is in, it presents
  // them to its own bank (once; the set stays on the file's documents)
  const bk = creditOf(st, s);
  if (me.org.id === s.exporter && canMakeBankSet(st, s, me.actor) && !notIn(st, s, bankSetDocs(st, s).map((x) => x.id)).length && !(st.bankSets ?? []).some((x) => x.shipment === s.id && x.org === me.org.id)) return {
    tone: "do", title: s.bank ? tx(`Present the documents to ${bankName}`, `قدّم المستندات إلى ${bankName}`) : tx("Present the documents to your bank", "قدّم المستندات إلى بنكك"),
    body: s.payment === "lc"
      ? tx(`Every document ${bk?.ref ?? "the credit"} calls for is in. Make the document set and present it to your bank${bk?.expiry ? ` before the credit expires on ${day(bk.expiry, "en")}` : ""}.`, `اكتملت كل المستندات التي يطلبها ${bk?.ref ?? "الاعتماد"}. أعدّ مجموعة المستندات وقدّمها إلى بنكك${bk?.expiry ? ` قبل انتهاء الاعتماد في ${day(bk.expiry, "ar")}` : ""}.`)
      : tx(`Every document ${bk?.ref ?? "the collection"} lists is in. Make the document set and send it to your bank for collection.`, `اكتملت كل المستندات التي يذكرها ${bk?.ref ?? "التحصيل"}. أعدّ مجموعة المستندات وأرسلها إلى بنكك للتحصيل.`),
    primary: { kind: "link", href: bankSetHref(me, s), label: tx("Make the document set", "أعدّ مجموعة المستندات") }, secondary: message(s.importer),
  };
  // a supplier or forwarder with nothing left to send
  if (!isBroker && !isImporter) return {
    tone: "done", title: tx("Nothing needed from you right now", "لا شيء مطلوب منك الآن"),
    body: later.some((i) => i.owner === me.org.id)
      ? tx(`Your next document is ${doc(later.find((i) => i.owner === me.org.id)!)}, once the goods are loaded around ${fmtDate(s.etd, "en")}.`, `مستندك التالي ${doc(later.find((i) => i.owner === me.org.id)!)}، بعد تحميل البضاعة نحو ${fmtDate(s.etd, "ar")}.`)
      : tx(`Your documents are in. ${name(s.importer)} and ${broker} take it from here.`, `مستنداتك مقدّمة، وتتابع ${name(s.importer)} و${broker} من هنا.`),
    primary: message(s.importer),
  };
  // the bill of lading being prepared in Sila: where it stands, while it's the only thing outstanding from others
  const blf = s.bl;
  if ((isImporter || isBroker) && blf && blf.state !== "issued" && othersNow.every((i) => i.type === "BL" || i.type === "EBL")) {
    const issuer = name(blf.issuer), shipper = name(blf.shipper);
    const amending = !!blf.doc;
    return {
      tone: "wait",
      title: amending ? tx(`${issuer} is amending the bill of lading`, `يعدّل ${issuer} بوليصة الشحن`)
        : blf.state === "checking" ? tx(`${shipper} is checking the draft bill of lading`, `يراجع ${shipper} مسودة بوليصة الشحن`)
        : blf.state === "approved" ? tx(`${issuer} issues the bill of lading next`, `يصدر ${issuer} بوليصة الشحن تالياً`)
        : tx(`${issuer} is preparing the bill of lading in Sila`, `يُعدّ ${issuer} بوليصة الشحن في صلة`),
      body: amending ? tx(`Asked: ${blf.amend?.text ?? ""}. The amended bill replaces the old one as a new version.`, `المطلوب: ${blf.amend?.text ?? ""}. تحلّ البوليصة المعدّلة محل القديمة بإصدار جديد.`)
        : blf.state === "changes" ? tx(`${shipper} asked for a change; ${issuer} is making it.`, `طلب ${shipper} تعديلاً ويجريه ${issuer}.`)
        : tx(`Issued in Sila when the goods are loaded, around ${fmtDate(s.etd, "en")}: ${{ ebl: "an eBL the supplier transfers to the buyer once paid", swb: "a sea waybill, so no originals", paper: "on paper, the originals following" }[blf.kind ?? "ebl"]}.`, `تصدر في صلة عند تحميل البضاعة نحو ${fmtDate(s.etd, "ar")}: ${{ ebl: "بوليصة إلكترونية ينقلها المورد إلى المشتري بعد الدفع", swb: "بوليصة بحرية غير قابلة للتداول، فلا أصول", paper: "ورقية تتبعها الأصول" }[blf.kind ?? "ebl"]}.`),
      primary: message(blf.issuer),
    };
  }
  if (othersNow.length) {
    const owner = othersNow[0].owner;
    const all = othersNow.filter((i) => i.owner === owner);
    // the delivery order only once it can be issued (charges paid, bill handed in)
    const theirs = all.filter((i) => !(i.type === "DO" && orderWaits(s, st))).length ? all.filter((i) => !(i.type === "DO" && orderWaits(s, st))) : all;
    const rest = [...new Set(othersNow.filter((i) => i.owner !== owner).map((i) => i.owner))];
    const soon = theirs.some((i) => isDueSoon(i, now));
    const reminded = remindedToday(owner);
    const asked = justAsked(s, now);
    const viaLink = byLink(st, owner);
    const req = st.requests.filter((r) => r.shipment === s.id && r.to === owner).pop();
    const canRemind = (isBroker || isImporter) && soon && !reminded && !asked;
    // a document of the viewer's made from one of theirs: say what comes next, so the wait has a reason
    const madeFrom = later.find((i) => i.owner === me.org.id && theirs.includes(waitsFor(i, s)!));
    const pre = madeFrom ? waitsFor(madeFrom, s)! : undefined;
    const thenYou = madeFrom && pre ? tx(`Then you apply for ${doc(madeFrom)} with their ${lowerFirst(L(DOC[pre.type].short))}. `, `ثم تتقدّم بطلب ${doc(madeFrom)} بموجب ${L(DOC[pre.type].short)}. `) : "";
    return {
      tone: "wait",
      title: tx(`Waiting on ${name(owner)}`, `بانتظار ${name(owner)}`),
      body: `${list(theirs)}, ${due(theirs[0].dueAt)}. ${viaLink ? (req?.sent ? tx(`Request e-mailed ${day(req.sent, "en")}`, `أُرسل الطلب بالبريد في ${day(req.sent, "ar")}`) : tx("They have a link to the request", "لديهم رابط للطلب")) + (req?.opened ? tx(", opened. ", "، وقد فُتح. ") : tx(", not opened yet. ", "، ولم يُفتح بعد. ")) : asked ? tx("The request went to them today. ", "أُرسل إليهم الطلب اليوم. ") : ""}${reminded ? tx("Reminded today. ", "ذُكّروا اليوم. ") : ""}${thenYou}${rest.length ? tx(`Also waiting on ${rest.map(name).join(", ")}. `, `وبانتظار ${rest.map(name).join("، ")} أيضاً. `) : ""}${theirs.some((i) => !!i.dueAt && new Date(i.dueAt).getTime() < now) && canRemind ? tx("It's overdue: a reminder may help.", "متأخر، وقد يفيد التذكير.") : tx("Nothing for you to do yet.", "لا شيء عليك الآن.")}`,
      primary: canRemind ? { kind: "remind", owner, keys: theirs.map((i) => i.key), label: tx(`Remind ${name(owner)}`, `ذكّر ${name(owner)}`) } : message(owner),
      // while waiting, the one thing worth doing: let customs review the file before the goods arrive
      secondary: shareNow ? { kind: "link", href: "#customs", label: tx("Send to customs", "أرسل إلى الجمارك") } : undefined,
      // and whether what comes in goes on by itself, and to whom
      ...(isImporter ? { auto: true as const } : {}),
    };
  }
  // the broker: documents in, which the importer hasn't sent on to it yet (one sent back for correction is with its sender)
  const held = s.checklist.filter((i) => i.held && i.state !== "needs_correction");
  if (isBroker && held.length && d.state === "not_ready") return {
    tone: "wait", title: tx(`Waiting for ${name(s.importer)} to send ${held.length === 1 ? doc(held[0]) : `${held.length} documents`} on`, `بانتظار أن يرسل ${name(s.importer)} ${held.length === 1 ? doc(held[0]) : arDocsOf(held.length, true)}`),
    body: tx(`${list(held)} ${held.length > 1 ? "are" : "is"} in, with ${name(s.importer)}. You see ${held.length > 1 ? "them" : "it"} once they send ${held.length > 1 ? "them" : "it"} to you.`, `${list(held)} مقدّمة ولدى ${name(s.importer)}، وتطّلع عليها بعد أن يرسلها إليك.`),
    primary: message(s.importer),
  };
  if (later.length) {
    const i = later[0];
    const pre = waitsFor(i, s);
    if (pre) return {
      tone: "wait",
      title: tx(`Next: ${doc(i)}`, `التالي: ${doc(i)}`),
      body: tx(`${i.owner === me.org.id ? "You apply" : `${name(i.owner)} applies`} for it with ${owns(name(pre.owner))} ${lowerFirst(L(pre.label))}, once it's in. ${due(i.dueAt, true)}.`, `${i.owner === me.org.id ? "تتقدّم" : `يتقدّم ${name(i.owner)}`} بطلبها بموجب ${L(pre.label)} من ${name(pre.owner)} بعد وصوله. ${due(i.dueAt, true)}.`),
      primary: message(pre.owner),
    };
    const transport = i.type === "BL" || i.type === "AWB" || i.type === "CMR" || i.type === "EBL";
    return {
      tone: "wait",
      title: tx(`Next: ${doc(i)}`, `التالي: ${doc(i)}`),
      body: transport
        ? (st.orgs[i.owner]?.kind === "carrier" || st.orgs[i.owner]?.profile === "forwarder"
          ? tx(`Issued when the goods are loaded, around ${fmtDate(s.etd, "en")}. ${name(i.owner)} issues it in Sila. Nothing for you to do yet.`, `يصدر عند تحميل البضاعة نحو ${fmtDate(s.etd, "ar")}، ويصدره ${name(i.owner)} في صلة. لا شيء عليك الآن.`)
          : i.type === "AWB"
            ? tx(`Issued by the airline when the goods are booked on a flight, around ${fmtDate(s.etd, "en")}. ${name(i.owner)} adds it here. Nothing for you to do yet.`, `تصدرها شركة الطيران عند حجز البضاعة على رحلة نحو ${fmtDate(s.etd, "ar")}، ويضيفها ${name(i.owner)} هنا. لا شيء عليك الآن.`)
          : i.type === "CMR"
            ? tx(`Made out when the truck is loaded, around ${fmtDate(s.etd, "en")}. ${name(i.owner)} adds it here. Nothing for you to do yet.`, `يُحرَّر عند تحميل الشاحنة نحو ${fmtDate(s.etd, "ar")}، ويضيفه ${name(i.owner)} هنا. لا شيء عليك الآن.`)
          : tx(`Issued when the goods are loaded, around ${fmtDate(s.etd, "en")}. ${name(i.owner)} names the shipping line, which issues it in Sila, or adds the paper bill. Nothing for you to do yet.`, `يصدر عند تحميل البضاعة نحو ${fmtDate(s.etd, "ar")}. يسمّي ${name(i.owner)} الخط الملاحي ليصدره في صلة، أو يضيف البوليصة الورقية. لا شيء عليك الآن.`))
        : i.type === "DO" && i.owner === s.agent
          ? tx(`${name(s.agent)} issues it into this file when the goods arrive, around ${fmtDate(s.eta, "en")}, against an original bill of lading and their charges.`, `تصدره ${name(s.agent)} في هذا الملف عند وصول البضاعة نحو ${fmtDate(s.eta, "ar")}، مقابل أصل البوليصة ورسومها.`)
        : i.type === "DO"
          ? tx(`${s.mode === "air" ? "The airline's cargo agent" : "The shipping agent"} issues it when the goods arrive, around ${fmtDate(s.eta, "en")}. ${isBroker ? "Collect it then and add it here." : `${broker} collects it.`}`, `يصدره ${s.mode === "air" ? "وكيل الشحن الجوي لشركة الطيران" : "الوكيل الملاحي"} عند وصول البضاعة نحو ${fmtDate(s.eta, "ar")}. ${isBroker ? "استلمه حينها وأضفه هنا." : `يستلمه ${broker}.`}`)
          : `${note(i)}${due(i.dueAt, true)}.`,
      primary: isBroker ? message(s.importer) : message(s.broker),
    };
  }
  // every document in, not yet declared
  return isBroker
    ? { tone: "do", title: tx("Prepare the declaration", "أعدّ البيان"), body: tx("Every document is in and checked.", "كل المستندات مقدّمة ومفحوصة."), primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: tx("Prepare the declaration", "أعدّ البيان") } }
    : { tone: "done", title: tx("Every document is in", "كل المستندات مقدّمة"), body: d.state === "approved" ? tx(`${broker} has approved the declaration and is filing it in the customs system.`, `اعتمد ${broker} البيان ويقدّمه في النظام الجمركي.`) : tx(`${broker} declares it in the customs system${s.eta && new Date(s.eta).getTime() > now ? ` when the goods arrive on ${fmtDate(s.eta, "en")}` : ""}.`, `يقدّم ${broker} البيان في النظام الجمركي${s.eta && new Date(s.eta).getTime() > now ? ` عند وصول البضاعة في ${fmtDate(s.eta, "ar")}` : ""}.`), primary: message(s.broker) };
}

/** Send what is waiting on the file, each document to the parties that use it (and nobody else). */
function sendWaiting(me: Me, s: Shipment) {
  const targets = releaseTargets(me.st, me.actor, s);
  const plan = (releasePlan(me.st, s)?.plan ?? []).map((x) => ({ doc: x.doc, to: x.to.filter((o) => targets.includes(o) && needsDoc(me.st, s, o, x.doc)) })).filter((x) => x.to.length);
  if (plan.length) releaseDocuments(me.actor, s.id, [...new Set(plan.flatMap((x) => x.to))], plan.map((x) => x.doc), plan);
}

/**
 * The importer's choice, under the step: documents go on by hand, or automatically as they come in. Who they go to,
 * party by party, and what each gets.
 */
function AutoSend({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const on = !!s.autoRelease;
  const route = autoRoute(me.st, s, releaseTargets(me.st, me.actor, s));
  const who = route.map((x) => L(partyLabel(me.st, s, x.org)));
  const label = on ? tx("Sent on automatically as they come in", "تُرسل تلقائياً عند وصولها") : tx("Send them on automatically as they come in", "أرسلها تلقائياً عند وصولها");
  return (
    <div className="mt-3 rounded-lg border border-line bg-surface-2/60 px-3 py-2.5 text-[12.5px]">
      <div className="flex items-start gap-3">
        <Switch checked={on} onChange={(v) => setDistribution(me.actor, s.id, v)} label={label} />
        <div className="min-w-0">
          <div className="font-medium text-fg">{label}</div>
          {who.length > 0 && <div className="text-muted">{tx(`To ${who.join(", ")}`, `إلى ${who.join("، ")}`)}{!s.customs.shared && tx(". Customs and the agencies once you share the file", ". والجمارك والجهات بعد مشاركة الملف")}</div>}
          {route.length > 0 && (
            <details className="mt-1">
              <summary className="cursor-pointer text-accent-text">{tx("What each gets", "ما يصل إلى كل طرف")}</summary>
              <ul className="mt-1 space-y-0.5 text-muted">
                {route.map((x) => <li key={x.org}><span className="text-fg">{L(partyLabel(me.st, s, x.org))}</span>: {x.types.map((t) => L(DOC[t].name)).join(tx(", ", "، "))}</li>)}
              </ul>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
