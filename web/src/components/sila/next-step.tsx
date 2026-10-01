"use client";
import Link from "next/link";
import { ArrowRightLeft, ArrowUpRight, BellRing, CircleCheck, FileUp, Hourglass, MessagesSquare, PenLine, Wrench } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC, POSTS } from "@/lib/sila/catalog";
import { SHEET } from "@/lib/sila/guide";
import { availableFrom, isActionable, isDueSoon, isLater, isOpen, stage } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { surrenderEbl } from "@/lib/sila/store";
import type { Bi } from "@/lib/i18n";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx } from "../ui";
import { rel, useNow, useTx } from "./bits";

type Action =
  | { kind: "submit"; key: string; label: string }
  | { kind: "remind"; owner: string; keys: string[]; label: string }
  | { kind: "message"; org: string; label: string }
  | { kind: "link"; href: string; label: string; external?: boolean }
  | { kind: "sheet"; key: string; label: string }
  | { kind: "surrender"; doc: string; label: string };
export type Plan = { tone: "do" | "wait" | "fix" | "done"; title: string; body: string; primary?: Action; secondary?: Action };

const byDue = (a: ChecklistItem, b: ChecklistItem) => a.dueAt.localeCompare(b.dueAt);

/**
 * What to do now on this file, for the person looking at it: where it stands, the one thing to do (or that there is
 * nothing to do yet), and who acts next. Worked out from the checklist, the dates and the declaration; it changes as
 * soon as anything in the file does.
 */
export function NextStep({ s, me, onSubmit, onRemind, onMessage, onOpen }: {
  s: Shipment; me: Me;
  onSubmit: (key: string) => void; onRemind: (owner: string, keys: string[]) => void; onMessage: (org: string) => void; onOpen?: (key: string) => void;
}) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const plan = planFor(s, me, now, { L, lang, tx });
  const Icon = plan.tone === "do" ? PenLine : plan.tone === "fix" ? Wrench : plan.tone === "done" ? CircleCheck : Hourglass;
  const run = (a: Action) => {
    if (a.kind === "submit") onSubmit(a.key);
    else if (a.kind === "remind") onRemind(a.owner, a.keys);
    else if (a.kind === "message") onMessage(a.org);
    else if (a.kind === "sheet") onOpen?.(a.key);
    else if (a.kind === "surrender") surrenderEbl(me.actor, s.id, a.doc);
  };
  const button = (a: Action, primary: boolean) => {
    const cls = cx(primary ? btn.primary : btn.secondary, "w-full justify-center sm:w-auto");
    const icon = a.kind === "submit" ? <FileUp className="size-4" /> : a.kind === "surrender" ? <ArrowRightLeft className="size-4" /> : a.kind === "remind" ? <BellRing className="size-4" /> : a.kind === "message" ? <MessagesSquare className="size-4" /> : a.kind === "link" && a.external ? <ArrowUpRight className="size-4 rtl:-scale-x-100" /> : null;
    if (a.kind === "link") return a.external
      ? <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className={cls}>{a.label}{icon}</a>
      : <Link key={a.label} href={a.href} className={cls}>{a.label}</Link>;
    return <button key={a.label} onClick={() => run(a)} className={cls}>{icon}{a.label}</button>;
  };
  return (
    <section aria-label={tx("Next step", "الخطوة التالية")}
      className={cx("mb-5 rounded-xl border p-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-3 sm:p-5",
        plan.tone === "do" ? "border-sea-300 bg-white shadow-[0_8px_24px_-18px_rgb(6_18_42/0.35)]" : plan.tone === "fix" ? "border-bad/25 bg-bad-soft/40" : plan.tone === "done" ? "border-ok/25 bg-ok-soft/50" : "border-line bg-surface-solid/70")}>
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:basis-[24rem]">
        <span className={cx("mt-0.5 grid size-9 shrink-0 place-items-center rounded-full",
          plan.tone === "do" ? "bg-sea-600 text-white" : plan.tone === "fix" ? "bg-bad-soft text-bad" : plan.tone === "done" ? "bg-ok-soft text-ok" : "bg-ice-100 text-sea-600")}>
          <Icon className="size-[18px]" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h2 className="text-[15.5px] font-semibold leading-snug text-fg">{plan.title}</h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{plan.body}</p>
        </div>
      </div>
      {(plan.primary || plan.secondary) && (
        <div className="mt-3.5 flex flex-col gap-2 sm:mt-0 sm:ms-auto sm:shrink-0 sm:flex-row">
          {plan.secondary && (plan.secondary.kind !== "sheet" || onOpen) && button(plan.secondary, false)}
          {plan.primary && button(plan.primary, true)}
        </div>
      )}
    </section>
  );
}

export type Words = { L: (b: Bi) => string; lang: "en" | "ar"; tx: (en: string, ar: string) => string };

/** The plan for one file, for one person: worked out from the file alone, so lists can show it for every file. */
export function planFor(s: Shipment, me: Me, now: number, { L, lang, tx }: Words): Plan {
  const st = me.st, d = s.declaration, k = stage(s);
  const name = (id?: string) => (id ? L(st.orgs[id]?.short ?? { en: id, ar: id }) : "");
  /** a document name inside a sentence: "the certificate of origin" */
  const doc = (i: ChecklistItem) => { const n = L(DOC[i.type].name); return lang === "en" ? `the ${n.charAt(0).toLowerCase()}${n.slice(1)}` : n; };
  const list = (items: ChecklistItem[]) => {
    const names = items.map((i, n) => { const x = L(DOC[i.type].name); return lang === "en" && n > 0 ? `${x.charAt(0).toLowerCase()}${x.slice(1)}` : x; });
    if (lang === "ar") return names.join("، ");
    return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  };
  const due = (iso: string, start = false) => new Date(iso).getTime() < now
    ? tx(`${start ? "Overdue" : "overdue"} since ${fmtDate(iso, "en")}`, `متأخر منذ ${fmtDate(iso, "ar")}`)
    : tx(`${start ? "Due" : "due"} ${fmtDate(iso, "en")} (${rel(iso, "en")})`, `الموعد ${fmtDate(iso, "ar")} (${rel(iso, "ar")})`);
  /** a reason or note as the start of a sentence, with exactly one full stop */
  const sentence = (x: string) => (x ? `${x.replace(/[.。\s]+$/, "")}. ` : "");
  const note = (i: ChecklistItem) => { const r = st.rules.find((x) => x.id === i.rule); return r ? sentence(L(r.note)) : ""; };
  const broker = s.broker ? name(s.broker) : tx("your broker", "مخلّصك");
  // a reminder: any request after the first one sent when the file opened
  const remindedToday = (org: string) => st.requests.some((r) => r.shipment === s.id && r.to === org && now - new Date(r.at).getTime() < 864e5 && new Date(r.at).getTime() - new Date(s.createdAt).getTime() > 60_000);
  const isBroker = me.ws === "broker";
  const isImporter = me.org.id === s.importer;
  const message = (org?: string): Action | undefined => (org && st.orgs[org]?.member && org !== me.org.id ? { kind: "message", org, label: tx(`Message ${name(org)}`, `راسل ${name(org)}`) } : undefined);

  const open = s.checklist.filter(isOpen);
  const fix = open.find((i) => i.state === "needs_correction");
  const mineNow = open.filter((i) => i.owner === me.org.id && isActionable(i, s, now)).sort(byDue);
  const othersNow = open.filter((i) => i.owner !== me.org.id && isActionable(i, s, now)).sort(byDue);
  const later = open.filter((i) => isLater(i, s, now)).sort(byDue);

  // ---- after the documents: the declaration and release
  if (d.state === "released") return { tone: "done", title: tx(`Released on ${fmtDate(d.releasedAt!, "en")}`, `أُفرج عنها في ${fmtDate(d.releasedAt!, "ar")}`), body: tx(`The goods can be collected at ${L(POSTS[s.post].name)}. Everything about this shipment stays in this file.`, `يمكن استلام البضاعة من ${L(POSTS[s.post].name)}، ويبقى كل ما يخص الشحنة في هذا الملف.`) };
  // ---- the shipping agent: the delivery order
  const dlv = s.checklist.find((i) => i.type === "DO");
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  const bl = blItem?.doc ? st.docs[blItem.doc] : undefined;
  if (me.org.id === s.agent && dlv) {
    if (!isOpen(dlv)) return { tone: "done", title: tx("Delivery order issued", "صدر إذن التسليم"), body: tx(`${s.refs.do ?? ""} is in the file. ${broker} clears the goods against it.`, `${s.refs.do ?? ""} في الملف، ويخلّص ${broker} البضاعة بموجبه.`), primary: message(s.broker) };
    if (isLater(dlv, s, now)) return {
      tone: "wait", title: tx(`Arriving ${fmtDate(s.eta, "en")}`, `تصل ${fmtDate(s.eta, "ar")}`),
      body: `${bl ? (bl.ebl ? tx(`The eBL is in the file, held by ${name(bl.ebl.holder)}. `, `البوليصة الإلكترونية في الملف وتحملها ${name(bl.ebl.holder)}. `) : tx("The bill of lading is in the file. ", "بوليصة الشحن في الملف. ")) : tx("The bill of lading comes into the file when the goods are loaded. ", "تصل البوليصة إلى الملف عند تحميل البضاعة. ")}${tx(`You can issue the delivery order from ${fmtDate(availableFrom(dlv, s)!, "en")}.`, `يمكنك إصدار إذن التسليم من ${fmtDate(availableFrom(dlv, s)!, "ar")}.`)}`,
      primary: message(s.broker),
    };
    if (bl?.ebl?.state === "active") return { tone: "wait", title: tx(`Waiting for ${name(bl.ebl.holder)} to surrender the eBL`, `بانتظار تسليم ${name(bl.ebl.holder)} للبوليصة الإلكترونية`), body: tx("They hold title. Once they surrender it to you, issue the delivery order here.", "الملكية لديهم، وبعد تسليمها لك أصدر إذن التسليم هنا."), primary: message(bl.ebl.holder) };
    return {
      tone: "do", title: tx("Issue the delivery order", "أصدر إذن التسليم"),
      body: bl?.ebl?.state === "surrendered"
        ? tx(`The eBL was surrendered to you. Issue it once your charges are paid; ${broker} declares against it.`, `سُلّمت لك البوليصة الإلكترونية. أصدره بعد دفع رسومك، ويقدّم ${broker} البيان بموجبه.`)
        : tx(`Issue it when ${name(s.broker ?? s.importer)} hands in an original bill of lading and your charges are paid. The goods arrive ${fmtDate(s.eta, "en")}.`, `أصدره حين تسلّمك ${name(s.broker ?? s.importer)} أصل بوليصة الشحن وتُدفع رسومك. تصل البضاعة ${fmtDate(s.eta, "ar")}.`),
      primary: { kind: "submit", key: dlv.key, label: tx("Issue the delivery order", "أصدر إذن التسليم") }, secondary: message(s.broker),
    };
  }
  // ---- the importer or broker, when the delivery order is the shipping agent's
  // (after anything that is the viewer's own to send or fix)
  const agentDo = !!dlv && isOpen(dlv) && dlv.owner === s.agent && !!st.orgs[s.agent ?? ""]?.member && isActionable(dlv, s, now) && (isBroker || isImporter) && d.state === "not_ready";
  if (agentDo && !fix && !mineNow.length) {
    if (bl?.ebl?.state === "active" && bl.ebl.holder === me.org.id) return {
      tone: "do", title: tx("Surrender the eBL for the delivery order", "سلّم البوليصة الإلكترونية لإذن التسليم"),
      body: tx(`You hold title. Surrender it to ${name(s.agent)}; they issue the delivery order into this file once their charges are paid. The goods arrive ${fmtDate(s.eta, "en")}.`, `الملكية لديك. سلّمها إلى ${name(s.agent)}، ويصدرون إذن التسليم في هذا الملف بعد دفع رسومهم. تصل البضاعة ${fmtDate(s.eta, "ar")}.`),
      primary: { kind: "surrender", doc: bl.id, label: tx(`Surrender to ${name(s.agent)}`, `سلّمها إلى ${name(s.agent)}`) }, secondary: message(s.agent),
    };
    if (bl?.ebl?.state === "surrendered") return { tone: "wait", title: tx(`Waiting on ${name(s.agent)} for the delivery order`, `بانتظار ${name(s.agent)} لإذن التسليم`), body: tx("The eBL is surrendered. They issue the delivery order into this file once their charges are paid.", "سُلّمت البوليصة الإلكترونية، ويصدرون إذن التسليم في هذا الملف بعد دفع رسومهم."), primary: message(s.agent) };
    if (isBroker && bl) return { tone: "do", title: tx(`Get the delivery order from ${name(s.agent)}`, `استلم إذن التسليم من ${name(s.agent)}`), body: tx(`Hand in an original bill of lading and pay their charges; they issue the delivery order into this file. The goods arrive ${fmtDate(s.eta, "en")}.`, `سلّمهم أصل بوليصة الشحن وادفع رسومهم، فيصدرون إذن التسليم في هذا الملف. تصل البضاعة ${fmtDate(s.eta, "ar")}.`), primary: message(s.agent) };
    if (bl) return { tone: "wait", title: tx(`Waiting on ${name(s.agent)} for the delivery order`, `بانتظار ${name(s.agent)} لإذن التسليم`), body: tx(`${broker} hands in an original bill of lading and pays their charges; they issue the delivery order into this file. Make sure ${broker} has an original.`, `يسلّمهم ${broker} أصل البوليصة ويدفع رسومهم، فيصدرون إذن التسليم في هذا الملف. تأكد أن لدى ${broker} نسخة أصلية.`), primary: message(s.broker) };
  }
  if (isBroker) {
    const sheet = `/broker/declaration/?id=${s.id}`;
    if (d.state === "audited") return { tone: "do", title: tx("Record the release", "سجّل الإفراج"), body: tx(`Audited as ${d.finalNo}. When customs releases the goods, record it so everyone on the file sees it.`, `دُقّق برقم ${d.finalNo}. وعند إفراج الجمارك عن البضاعة سجّله ليراه كل أطراف الملف.`), primary: { kind: "link", href: sheet, label: tx("Record the release", "سجّل الإفراج") } };
    if (d.state === "filed") return { tone: "wait", title: tx("Waiting for the customs audit", "بانتظار تدقيق الجمارك"), body: tx(`Declared as ${d.tempNo}. ${name(s.importer)} approves the duty payment on KGAC eServices; record the audit result when MicroClear shows it.`, `قُدّم برقم ${d.tempNo}. تعتمد ${name(s.importer)} دفع الرسوم في الخدمات الإلكترونية، وسجّل نتيجة التدقيق حين تظهر في مايكروكلير.`), primary: { kind: "link", href: sheet, label: tx("Record the result", "سجّل النتيجة") } };
    if (d.state === "approved") return { tone: "do", title: tx("Declare it in MicroClear", "قدّم البيان في مايكروكلير"), body: tx("Key the values from the declaration sheet, attach the filing package, then record the temporary number here.", "أدخل القيم من ورقة البيان وأرفق ملف التقديم، ثم سجّل الرقم المؤقت هنا."), primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتح ورقة البيان") } };
    if (d.state === "draft") {
      const licensed = Object.values(st.people).find((p) => p.org === me.org.id && p.roleKey === "licensed");
      return me.role === "licensed"
        ? { tone: "do", title: tx("Approve the declaration", "اعتمد البيان"), body: tx(`Prepared by ${L(st.people[d.preparedBy!]?.name ?? { en: "", ar: "" })}. Check the values against the documents and sign.`, `أعدّه ${L(st.people[d.preparedBy!]?.name ?? { en: "", ar: "" })}. راجع القيم مقابل المستندات ثم وقّع.`), primary: { kind: "link", href: sheet, label: tx("Review and approve", "راجع واعتمد") } }
        : { tone: "wait", title: tx(`Waiting for ${L(licensed?.name ?? { en: "the licensed broker", ar: "المخلّص المرخّص" })} to approve`, `بانتظار اعتماد ${L(licensed?.name ?? { en: "the licensed broker", ar: "المخلّص المرخّص" })}`), body: tx("The declaration is prepared. Only the licensed broker can approve it.", "البيان مُعدّ، ولا يعتمده إلا المخلّص المرخّص."), primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتح ورقة البيان") } };
    }
    if (k === "ready") return { tone: "do", title: tx("Prepare the declaration", "أعدّ البيان"), body: tx("Every document is in and checked. Each value comes from a checked document, so there is nothing to retype.", "كل المستندات مقدّمة ومفحوصة، وكل قيمة تأتي من مستند مفحوص فلا حاجة لإعادة الكتابة."), primary: { kind: "link", href: sheet, label: tx("Prepare the declaration", "أعدّ البيان") }, secondary: message(s.importer) };
  } else {
    if (d.state === "audited") return { tone: "wait", title: tx("Audited by customs", "دقّقته الجمارك"), body: tx(`${d.outcome ? `${L(d.outcome)}. ` : ""}${broker} records the release next.`, `${d.outcome ? `${L(d.outcome)}. ` : ""}يسجّل ${broker} الإفراج بعد ذلك.`), secondary: message(s.broker) };
    if (d.state === "filed") return isImporter
      ? { tone: "do", title: tx("Approve the duty payment", "اعتمد دفع الرسوم"), body: tx(`${broker} declared it as ${d.tempNo}. Approve their payment request on Kuwait Customs eServices and pay by KNET; customs audits the declaration next.`, `قدّم ${broker} البيان برقم ${d.tempNo}. اعتمد طلب الدفع في الخدمات الإلكترونية للجمارك وادفع عبر كي نت، ثم تدقّق الجمارك البيان.`), primary: { kind: "link", href: "https://eservices.kgac.gov.kw", external: true, label: tx("Open KGAC eServices", "افتح الخدمات الإلكترونية") }, secondary: message(s.broker) }
      : { tone: "wait", title: tx("Declared", "قُدّم البيان"), body: tx(`${broker} declared it as ${d.tempNo}. Nothing is needed from you.`, `قدّم ${broker} البيان برقم ${d.tempNo}، ولا شيء مطلوب منك.`) };
  }

  // ---- the documents
  if (fix) {
    const theirs = fix.owner !== me.org.id;
    if (!theirs) return { tone: "fix", title: tx(`Fix ${doc(fix)}`, `صحّح ${doc(fix)}`), body: `${fix.reason ? sentence(L(fix.reason)) : ""}${tx("Send a corrected version; the first one stays on the record.", "أرسل نسخة مصححة، وتبقى الأولى في السجل.")}`, primary: { kind: "submit", key: fix.key, label: tx("Send a correction", "أرسل التصحيح") } };
    return { tone: "fix", title: tx(`${name(fix.owner)} is correcting ${doc(fix)}`, `${name(fix.owner)} تصحّح ${doc(fix)}`), body: `${fix.reason ? sentence(L(fix.reason)) : ""}${tx("They were told inside Sila. Nothing for you to do unless they need help.", "أُبلغوا داخل صلة، ولا شيء عليك ما لم يحتاجوا إلى مساعدة.")}`, primary: message(fix.owner) };
  }
  if (mineNow.length) {
    const i = mineNow[0], more = mineNow.length - 1;
    // the delivery order is held up by the eBL this viewer holds: that is theirs to do next, not the agent's
    const holding = bl?.ebl?.state === "active" && bl.ebl.holder === me.org.id && !!dlv && isOpen(dlv) && dlv.owner === s.agent && isActionable(dlv, s, now);
    const waiting = [...new Set(othersNow.filter((x) => !(holding && x === dlv)).map((x) => x.owner))];
    const names = (ids: string[]) => (lang === "ar" ? ids.map(name).join(" و") : ids.length < 2 ? ids.map(name).join("") : `${ids.slice(0, -1).map(name).join(", ")} and ${name(ids[ids.length - 1])}`);
    const how = SHEET[i.type]?.who;
    return { tone: "do", title: tx(`Your turn: ${doc(i)}`, `دورك: ${doc(i)}`), secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") }, body: `${how ? sentence(L(how)) : note(i)}${due(i.dueAt, true)}.${more ? tx(` Then ${more} more.`, ` ثم ${more} غيره.`) : ""}${holding ? tx(` Then surrender the eBL to ${name(s.agent)} for the delivery order.`, ` ثم سلّم البوليصة الإلكترونية إلى ${name(s.agent)} لإذن التسليم.`) : ""}${waiting.length ? tx(` Meanwhile ${names(waiting)} ${waiting.length > 1 ? "are" : "is"} sending theirs.`, ` وفي الأثناء ترسل ${names(waiting)} مستنداتها.`) : ""}`, primary: { kind: "submit", key: i.key, label: tx("Submit", "قدّم") } };
  }
  // a supplier or forwarder with nothing left to send
  if (!isBroker && !isImporter) return {
    tone: "done", title: tx("Nothing needed from you right now", "لا شيء مطلوب منك الآن"),
    body: later.some((i) => i.owner === me.org.id)
      ? tx(`Your next document is ${doc(later.find((i) => i.owner === me.org.id)!)}, once the goods are loaded around ${fmtDate(s.etd, "en")}.`, `مستندك التالي ${doc(later.find((i) => i.owner === me.org.id)!)}، بعد تحميل البضاعة نحو ${fmtDate(s.etd, "ar")}.`)
      : tx(`Your documents are in. ${name(s.importer)} and ${broker} take it from here.`, `مستنداتك مقدّمة، وتتابع ${name(s.importer)} و${broker} من هنا.`),
    primary: message(s.importer),
  };
  if (othersNow.length) {
    const owner = othersNow[0].owner;
    const theirs = othersNow.filter((i) => i.owner === owner);
    const rest = [...new Set(othersNow.filter((i) => i.owner !== owner).map((i) => i.owner))];
    const soon = theirs.some((i) => isDueSoon(i, now));
    const reminded = remindedToday(owner);
    // the request went out when the file opened: too soon to chase it
    const justAsked = now - new Date(s.createdAt).getTime() < 12 * 3_600_000;
    const viaLink = !st.orgs[owner]?.member;
    const canRemind = (isBroker || isImporter) && soon && !reminded && !justAsked;
    return {
      tone: "wait",
      title: tx(`Waiting on ${name(owner)}`, `بانتظار ${name(owner)}`),
      body: `${list(theirs)}, ${due(theirs[0].dueAt)}. ${justAsked ? (viaLink ? tx("The request went to them today as a secure link. ", "أُرسل إليهم الطلب اليوم برابط آمن. ") : tx("The request went to them today. ", "أُرسل إليهم الطلب اليوم. ")) : viaLink ? tx("They have a secure link to the request. ", "لديهم رابط آمن للطلب. ") : ""}${reminded ? tx("Reminded today. ", "ذُكّروا اليوم. ") : ""}${rest.length ? tx(`Also waiting on ${rest.map(name).join(", ")}. `, `وبانتظار ${rest.map(name).join("، ")} أيضاً. `) : ""}${theirs.some((i) => new Date(i.dueAt).getTime() < now) && canRemind ? tx("It's overdue: a reminder may help.", "متأخر، وقد يفيد التذكير.") : tx("Nothing for you to do yet.", "لا شيء عليك الآن.")}`,
      primary: canRemind ? { kind: "remind", owner, keys: theirs.map((i) => i.key), label: tx(`Remind ${name(owner)}`, `ذكّر ${name(owner)}`) } : message(owner),
    };
  }
  if (later.length) {
    const i = later[0];
    const transport = i.type === "BL" || i.type === "AWB" || i.type === "CMR" || i.type === "EBL";
    return {
      tone: "wait",
      title: tx(`Next: ${doc(i)}`, `التالي: ${doc(i)}`),
      body: transport
        ? tx(`Issued when the goods are loaded, around ${fmtDate(s.etd, "en")}. ${name(i.owner)} adds it to the file. Nothing for you to do yet.`, `يصدر عند تحميل البضاعة، نحو ${fmtDate(s.etd, "ar")}، وتضيفه ${name(i.owner)} إلى الملف. لا شيء عليك الآن.`)
        : i.type === "DO" && i.owner === s.agent
          ? tx(`${name(s.agent)} issues it into this file when the goods arrive, around ${fmtDate(s.eta, "en")}, against an original bill of lading and their charges.`, `تصدره ${name(s.agent)} في هذا الملف عند وصول البضاعة نحو ${fmtDate(s.eta, "ar")}، مقابل أصل البوليصة ورسومها.`)
        : i.type === "DO"
          ? tx(`The shipping agent issues it when the goods arrive, around ${fmtDate(s.eta, "en")}. ${isBroker ? "Collect it then and add it here." : `${broker} collects it.`}`, `يصدره الوكيل الملاحي عند وصول البضاعة نحو ${fmtDate(s.eta, "ar")}. ${isBroker ? "استلمه حينها وأضفه هنا." : `يستلمه ${broker}.`}`)
          : `${note(i)}${due(i.dueAt, true)}.`,
      primary: isBroker ? message(s.importer) : message(s.broker),
    };
  }
  // every document in, not yet declared
  return isBroker
    ? { tone: "do", title: tx("Prepare the declaration", "أعدّ البيان"), body: tx("Every document is in and checked.", "كل المستندات مقدّمة ومفحوصة."), primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: tx("Prepare the declaration", "أعدّ البيان") } }
    : { tone: "done", title: tx("Every document is in", "كل المستندات مقدّمة"), body: d.state === "approved" ? tx(`${broker} has approved the declaration and is filing it in the customs system.`, `اعتمد ${broker} البيان ويقدّمه في النظام الجمركي.`) : tx(`${broker} declares it in the customs system${new Date(s.eta).getTime() > now ? ` when the goods arrive on ${fmtDate(s.eta, "en")}` : ""}.`, `يقدّم ${broker} البيان في النظام الجمركي${new Date(s.eta).getTime() > now ? ` عند وصول البضاعة في ${fmtDate(s.eta, "ar")}` : ""}.`), primary: message(s.broker) };
}
