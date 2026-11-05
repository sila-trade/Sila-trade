"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight, Circle, CircleCheck, CircleDot } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { actName, actTo, refIn, collectionDue, creditPending, examineBy, presentationDue, presentBy, adviceTotal, requestName } from "@/lib/sila/bank";
import { clock } from "@/lib/sila/env";
import { askedAgain, hasAgent } from "@/lib/sila/catalog";
import { availableFrom, collectingOf, docOf, isDeclared, isLater, isOpen } from "@/lib/sila/engine";
import { sheetDuty } from "@/lib/sila/filing";
import { govName } from "@/lib/sila/law";
import { canAmend, canRecordDutyExempt, canRecordGuarantee, canRecordIndustry, canReturnGuarantee, industryLines } from "@/lib/sila/policy";
import { DUTY_BASIS, inSentence } from "@/lib/sila/exemptions";
import { CUSTOMS } from "@/lib/sila/gov";
import type { Me } from "@/lib/sila/me";
import { stepDetail, stepsOf, stepTitle, UNNAMED_AGENT, type Step } from "@/lib/sila/process";
import { bankSetHref, planFor } from "@/lib/sila/plan";
import type { Shipment } from "@/lib/sila/types";
import { usersOf } from "@/lib/sila/view";
import { arDocs, owns, upperFirst } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { Card, CardHeader, cx } from "../ui";
import { ItemBadge, laterText, notYet, useNow, useTx } from "./bits";
import { NameAgent } from "./checklist";
import { RecordGuarantee, ReturnGuarantee } from "./bank-space";
import { RecordIndustry } from "./industry";
import { partAr } from "@/lib/sila/parties";

/**
 * The import, step by step, for this file: what has happened, what is happening now and what comes next, who does
 * each part and when. Each document opens its sheet, so the process explains itself as you go.
 */
export function Guide({ s, me, onOpen }: { s: Shipment; me: Me; onOpen: (key: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  // the broker's appointment is between the importer and its broker; the payment, the sale's parties' and their banks'
  const sale = me.org.id === s.importer || me.org.id === s.exporter || me.org.kind === "bank" || me.org.kind === "operator";
  const sets = me.st.bankSets ?? [];
  const steps = stepsOf(s, now, !creditPending(me.st, s), sets, me.st.docs)
    .filter((x) => (x.key !== "papers" || me.org.id === s.importer || me.org.id === s.broker || me.org.kind === "operator") && (x.key !== "payment" || sale));
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [returning, setReturning] = useState(false);
  const [guaranteeing, setGuaranteeing] = useState(false);
  // (PAI's, where the importer's certificate covers the goods; any other body's, chosen in it)
  const [exempting, setExempting] = useState<"industry" | "any" | null>(null);
  const d = s.declaration;
  // (by road no agent acts: the carrier brings the truck to the border)
  const unnamed = s.mode === "air" ? tx("the airline's cargo agent", "وكيل الشحن الجوي لشركة الطيران") : s.mode === "land" ? tx("the carrier", "الناقل") : tx("the carrier's shipping agent", "الوكيل الملاحي للناقل");
  // (a party not named yet, the supplier of a file a broker opened, is no one to show)
  // (a list read as one: "Ningbo Brightway and you")
  const who = (st: Step) => {
    const xs = st.who.filter(Boolean).map((o) => (o === me.org.id ? tx("you", "أنتم") : o === UNNAMED_AGENT ? unnamed : L(me.st.orgs[o]?.short ?? { en: o, ar: o })));
    return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(lang === "ar" ? "، " : ", ")}${lang === "ar" ? " و" : " and "}${xs.at(-1)}`;
  };
  const title = (st: Step) => L(stepTitle(s, st.key));
  // documents in that the importer hasn't sent this broker yet: the declaration starts once they come
  const isBroker = me.org.id === s.broker;
  // (only what the broker uses: the letter of credit stays between the importer and the banks)
  const held = s.checklist.filter((i) => i.held && i.state !== "needs_correction" && (!s.broker || usersOf(me.st, s, i.type).includes(s.broker)));
  const importer = L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
  // who asked for a document again: customs or an agency, named in full
  const askerOf = (it: { question?: string }) => { const o = me.st.orgs[s.customs.questions.find((q) => q.id === it.question)?.org ?? CUSTOMS]; return o ? govName(o) : undefined; };
  // where the original bills of lading are while the goods are in: with the importer's bank once it received them, on
  // their way to it once the seller sent them, not sent yet before that; outside the banks, by courier to the importer
  const originalsWhere = () => {
    const sets = (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy && !x.declined);
    if (!s.bank || (s.payment !== "lc" && s.payment !== "cad")) return tx("The goods are in, and the original bills of lading are on their way to you.", "وصلت البضاعة، وأصول سند الشحن في طريقها إليكم.");
    return sets.some((x) => x.received) ? tx("The goods are in, and the original bills of lading are still with your bank.", "وصلت البضاعة، وما زالت أصول سند الشحن لدى بنككم.")
      : sets.some((x) => x.originalsSent) ? tx("The goods are in, and the original bills of lading are on their way to your bank.", "وصلت البضاعة، وأصول سند الشحن في طريقها إلى بنككم.")
      : tx("The goods are in, and the original bills of lading haven't been sent to your bank yet.", "وصلت البضاعة، ولم تُرسل أصول سند الشحن إلى بنككم بعد.");
  };
  const status = (st: Step): React.ReactNode => {
    if (st.key === "payment") return paying(st);
    if (st.key === "arrival" && s.guarantee) return guaranteed(s.guarantee);
    // the goods in, the original bills still with the bank: the importer may take them against its bank's guarantee
    if (st.key === "arrival" && canRecordGuarantee(me.st, s, me.actor)) return <>{originalsWhere()} <button onClick={() => setGuaranteeing(true)} className="font-medium text-sea-700 underline-offset-2 hover:underline">{tx("Record a shipping guarantee", "سجّلوا ضماناً ملاحياً")}</button></>;
    if (st.key !== "declaration") return null;
    const base = declaring(st), ind = industryNote();
    return base && ind ? <>{base} {ind}</> : base ?? ind;
  };
  const declaring = (st: Step): React.ReactNode => {
    // (to the broker its next step says it, and leads to the sheet)
    if (d.state === "draft") return isBroker ? null : tx("Prepared, waiting for the licensed broker's approval.", "مُعدّ، بانتظار اعتماد المخلّص المرخّص.");
    // approved or filed: the next-step card says where it stands, and the step folds to its date
    if (d.state === "approved" || isDeclared(s)) return null;
    if (st.state === "now" && isBroker && held.length) return tx(`Starts once ${importer} sends you the documents.`, `يبدأ بعد أن يرسل إليكم ${importer} المستندات.`);
    return null;
  };
  // a plant's inputs under PAI's industrial exemption: the importer records the shipment's exemption once PAI has sent
  // it to the customs system, and the broker claims it on the declaration
  function industryNote(): React.ReactNode {
    const ex = s.dutyExempt;
    if (ex && (me.org.id === s.importer || isBroker)) { const n = DUTY_BASIS[ex.basis].name; return tx(`Under ${inSentence(n.en)} ${ex.ref}.`, `بموجب ${n.ar} ${ex.ref}.`); }
    if (canRecordIndustry(me.st, s, me.actor)) {
      const n = s.lines.filter((l) => industryLines(me.st, s).includes(l.hs)).length;
      return <>{tx(`Your PAI certificate covers ${n} of the goods lines.`, `تشمل شهادة الإعفاء الصناعي ${n} من بنود البضاعة.`)} <button onClick={() => setExempting("industry")} className="font-medium text-sea-700 underline-offset-2 hover:underline">{tx("Record PAI's exemption", "سجّلوا إعفاء الهيئة")}</button></>;
    }
    // another body's exemption (KDIPA, the military, a mission, a charity) or goods returned: the importer records it
    if (!canRecordDutyExempt(me.st, s, me.actor)) return null;
    // (goods with no duty to pay, a GCC origin's say, have nothing to exempt)
    const est = docOf(me.st, s, "INV")?.lines?.length ? sheetDuty(me.st, s) : undefined;
    if (est?.rated && est.kwd === 0) return null;
    return <button onClick={() => setExempting("any")} className="font-medium text-sea-700 underline-offset-2 hover:underline">{tx("Exempt from duty? Record the exemption", "معفاة من الرسوم؟ سجّلوا الإعفاء")}</button>;
  }

  // the goods in before the original bills: delivered against the bank's shipping guarantee, until an original bill is
  // handed to the agent, which returns it (the broker isn't told the bank)
  function guaranteed(g: NonNullable<Shipment["guarantee"]>): React.ReactNode {
    const bank = g.bank ? L(me.st.orgs[g.bank]?.short ?? { en: "", ar: "" }) : me.org.id === s.importer ? tx("your bank", "بنككم") : tx(`${owns(importer)} bank`, `بنك ${importer}`);
    // (the agent returns the guarantee to the bank outside Sila: the file records the original handed in)
    if (g.back) return tx(`Against ${owns(bank)} shipping guarantee ${g.ref}. An original bill of lading was handed in on ${fmtDate(g.back.at, "en")}, and the guarantee goes back to the bank`, `مقابل الضمان الملاحي ${g.ref} من ${bank}. وسُلّم أصل سند الشحن في ${fmtDate(g.back.at, "ar")}، فيُعاد الضمان إلى البنك`);
    const said = tx(`Against ${owns(bank)} shipping guarantee ${g.ref} of ${fmtDate(g.on, "en")}, until an original bill of lading is handed in`, `مقابل الضمان الملاحي ${g.ref} من ${bank} بتاريخ ${fmtDate(g.on, "ar")}، حتى يُسلَّم أصل سند الشحن`);
    // (the agent records the original it took here; the importer's next step leads it there)
    return me.org.id === s.agent && canReturnGuarantee(me.st, s, me.actor)
      ? <>{said}. <button onClick={() => setReturning(true)} className="font-medium text-sea-700 underline-offset-2 hover:underline">{tx("Record the original taken", "سجّلوا تسلّم الأصل")}</button></>
      : said;
  }
  // where the money stands: the supplier's to present, the bank's to decide, or what the bank decided
  function paying(st: Step): React.ReactNode {
    if (st.state === "upcoming") return null;
    const seller = L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "" }), bank = L(me.st.orgs[s.bank ?? ""]?.short ?? (me.org.id === s.importer ? { en: "your bank", ar: "بنككم" } : { en: "the importer's bank", ar: "بنك المستورد" }));
    // released by a bank not on Sila, in its own system: the bank's act, as the importer recorded it with its reference
    const r = s.bankRelease;
    if (r) {
      const by = L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
      return me.org.id === s.importer
        ? tx(`${bank} released the documents on ${fmtDate(r.on, "en")}${refIn(r.ref)}, as you recorded it`, `أفرج ${bank} عن المستندات في ${fmtDate(r.on, "ar")}${refIn(r.ref)}، كما سجّلتموه`)
        : tx(`${bank} released the documents on ${fmtDate(r.on, "en")}${refIn(r.ref)}, as ${by} recorded it`, `أفرج ${bank} عن المستندات في ${fmtDate(r.on, "ar")}${refIn(r.ref)}، كما سجّله المستورد ${by}`);
    }
    const presented = sets.filter((x) => x.shipment === s.id && !!x.to && !!x.presentedAt && !x.replacedBy).sort((a, c) => a.presentedAt!.localeCompare(c.presentedAt!));
    const last = presented.at(-1);
    if (!last) {
      const by = s.payment === "lc" ? presentBy(me.st, s) : undefined;
      const due = presentationDue(me.st, s, new Date(clock()).toISOString());
      if (due?.held.length) return tx(`All in. Held before ${bank} on Sila's check, for ${seller} to decide`, `اكتملت، وأُوقفت قبل ${bank} على فحص صلة لتقرّر ${seller}`);
      if (due) return tx(`${owns(seller)} documents are ready for ${bank}`, `مستندات ${seller} جاهزة لـ${bank}`);
      // a collection: the bank takes it on first, and the documents go to it with the last of them (URC 522 Art. 1(c))
      if (s.payment === "cad") return collectingOf(s)?.answer === "accepted"
        ? tx(`${owns(seller)} documents go to ${bank} with the last one in. The bank then presents them to ${me.org.id === s.importer ? "you" : L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" })}`, `تُرسل مستندات ${seller} إلى ${bank} مع آخرها، ثم يقدّمها البنك ${me.org.id === s.importer ? "إليكم" : `إلى ${L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "المستورد" })}`}`)
        : tx(`${bank} agrees to handle the collection first. ${upperFirst(owns(seller))} documents then go to it with the last one in`, `يقبل ${bank} التحصيل أولاً، ثم تُرسل إليه مستندات ${seller} مع آخرها`);
      return tx(`The documents go to ${bank} as they come in, and are presented with the last one${by ? ` (last day ${fmtDate(by, "en")})` : ""}`, `تصل المستندات إلى ${bank} عند ورودها، وتُقدَّم مع آخرها${by ? ` (آخر يوم ${fmtDate(by, "ar")})` : ""}`);
    }
    const act = last.acts?.at(-1);
    // a credit's complying documents, or an accepted draft falling due: to the importer, what it pays and where it stands
    if (act && me.org.id === s.importer && ((s.payment === "lc" && act.kind === "complying") || (s.payment === "cad" && s.collection === "da" && act.kind === "accepted"))) {
      const lc = s.payment === "lc", said = lc ? last.drawee : last.atMaturity;
      if (said?.pay) return tx(`You marked it paid. ${upperFirst(bank)} confirms it${lc ? " and releases the documents" : ""}`, `علّمتموه مسدّداً، ويؤكّده ${bank}${lc ? " ويفرج عن المستندات" : ""}`);
      if (!last.advice && lc) return tx(`Waiting for ${owns(bank)} ${requestName(s).en}`, `بانتظار ${requestName(s).ar} من ${bank}`);
      if (said) return tx(`You told ${bank} you won't pay the draft`, `أبلغتم ${bank} أنكم لن تسدّدوا الكمبيالة`);
      // (what it settles or pays, and by when, is its next step's at the top of the file: a status shows once)
      return <Link href={bankSetHref(me, s, last.id)} className="text-accent-text hover:underline">{tx("Open the documents", "افتحوا المستندات")}</Link>;
    }
    // a collection presented to the importer: to it, what it pays and where its answer stands
    if (act && s.payment === "cad" && me.org.id === s.importer && (act.kind === "presented" || act.kind === "unpaid")) {
      const da = s.collection === "da", said = last.drawee;
      if (said?.pay) return da ? tx(`You marked the draft accepted on ${fmtDate(said.on ?? said.at, "en")}. ${upperFirst(bank)} releases the documents`, `علّمتم الكمبيالة مقبولة في ${fmtDate(said.on ?? said.at, "ar")}، ويفرج ${bank} عن المستندات`)
        : tx(`You marked it paid on ${fmtDate(said.on ?? said.at, "en")}. ${upperFirst(bank)} releases the documents once it has the funds`, `علّمتموه مسدّداً في ${fmtDate(said.on ?? said.at, "ar")}، ويفرج ${bank} عن المستندات بعد وصول المبلغ`);
      if (!last.advice && act.kind === "presented") return tx(`Waiting for ${owns(bank)} ${requestName(s).en}`, `بانتظار ${requestName(s).ar} من ${bank}`);
      if (act.kind === "unpaid") return `${bank}: ${L(actTo(actName(s, act.kind), "importer"))}${act.ref ? `${refIn(act.ref)}` : ""}`;
      if (said) return da ? tx(`You refused to accept the draft`, `رفضتم قبول الكمبيالة`) : tx(`You refused the documents`, `رفضتم المستندات`);
      // (what the bank asks, and for how much, once: here unless the step at the top of the file says it)
      const href = bankSetHref(me, s, last.id), lead = planFor(s, me, now, { L, lang, tx });
      if ([lead.primary, lead.secondary].some((x) => x?.kind === "link" && x.href === href)) return <Link href={href} className="text-accent-text hover:underline">{tx("Open the documents", "افتحوا المستندات")}</Link>;
      const due = last.advice ? adviceTotal(last.advice) : collectionDue(me.st, last);
      return <>{da ? tx(`${bank} asks you to accept the draft${due ? ` for ${due}` : ""}`, `يطلب ${bank} قبولكم الكمبيالة${due ? ` بمبلغ ${due}` : ""}`) : tx(`${bank} asks you to pay${due ? ` ${due}` : ""}`, `يطلب ${bank} سداد${due ? ` ${due}` : " المبلغ"}`)}{" "}
        <Link href={href} className="whitespace-nowrap text-accent-text hover:underline">{tx("Open", "افتحوا")}</Link></>;
    }
    // (the bank reading it is "you": its own acts need no name)
    // (and the importer or the seller its act names reads "you")
    const mine = me.org.id === s.bank, reader = me.org.id === s.importer ? "importer" as const : me.org.id === s.exporter ? "seller" as const : undefined;
    if (act) return `${mine ? "" : `${bank}: `}${L(actTo(actName(s, act.kind, last.acts), reader))}${act.ref ? `${refIn(act.ref)}` : ""}`;
    const by = s.payment === "lc" ? examineBy(last) : undefined;
    return mine ? tx(`Presented to you on ${fmtDate(last.presentedAt!, "en")}${by ? `: you examine them by ${fmtDate(by, "en")}` : ""}`, `قُدّمت إليكم في ${fmtDate(last.presentedAt!, "ar")}${by ? `، وتفحصونها بحلول ${fmtDate(by, "ar")}` : ""}`)
      : tx(`Presented to ${bank} on ${fmtDate(last.presentedAt!, "en")}${by ? `: it examines them by ${fmtDate(by, "en")}` : ""}`, `قُدّمت إلى ${bank} في ${fmtDate(last.presentedAt!, "ar")}${by ? `، ويفحصها بحلول ${fmtDate(by, "ar")}` : ""}`);
  }
  return (
    <Card>
      <CardHeader title={tx("How this import goes", "كيف تسير هذه الشحنة")} />
      <ol className="divide-y divide-line">
        {steps.map((st) => {
          const Icon = st.state === "done" ? CircleCheck : st.state === "now" ? CircleDot : Circle;
          const line = status(st);
          // only the steps under way stay open: finished and later ones fold to a line, and open on a tap; what a step is
          // about opens on demand
          const folded = st.state !== "now" && !shown[st.key];
          const explained = st.state !== "done" && !!shown[st.key];
          const toggle = () => setShown({ ...shown, [st.key]: !shown[st.key] });
          // (a finished step dated by when it finished, the rest by when they are due: stepsOf)
          const when = st.when;
          return (
            <li key={st.key} className={cx("px-5 py-3", st.state === "now" && "bg-sea-300/[0.06]")}>
              <div className="flex items-start gap-3">
                <Icon className={cx("mt-0.5 size-5 shrink-0", st.state === "done" ? "text-ok" : st.state === "now" ? "text-sea-600" : "text-faint")} strokeWidth={1.9} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <h3 className={cx("text-[14px] font-semibold", st.state === "upcoming" ? "text-muted" : "text-fg")}>{title(st)}</h3>
                    {when && <span className="text-[12px] text-faint">{fmtDate(when, lang)}</span>}
                  </div>
                  {/* who does it and, for a finished or later step, what's behind it: one line */}
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted">
                    {st.who.some(Boolean) && <span>{tx("By", "المسؤول:")} {who(st)}</span>}
                    {st.who.some(Boolean) && st.items.length + (st.state === "done" ? 0 : 1) > 0 && <span aria-hidden className="text-faint">·</span>}
                    {st.state === "done" && st.items.length > 0 && (
                      <button onClick={toggle} aria-expanded={!folded} className="inline-flex items-center gap-1 font-medium text-accent-text">
                        {tx(`${st.items.length} document${st.items.length === 1 ? "" : "s"}, all in`, `${arDocs(st.items.length)}، ${st.items.length === 1 ? "مقدّم" : "كلها مقدّمة"}`)}<ChevronDown className={cx("size-4 transition", !folded && "rotate-180")} />
                      </button>
                    )}
                    {st.state !== "done" && (
                      <button onClick={toggle} aria-expanded={explained} className="inline-flex items-center gap-1 font-medium text-accent-text">
                        {st.state === "upcoming" && st.items.length ? tx(`What happens, ${st.items.length} document${st.items.length === 1 ? "" : "s"}`, `ما يحدث، ${arDocs(st.items.length)}`) : tx("What happens", "ما يحدث")}<ChevronDown className={cx("size-4 transition", explained && "rotate-180")} />
                      </button>
                    )}
                  </div>
                  {line && <p className="mt-1.5 text-[13px] font-medium text-fg">{line}</p>}
                  {explained && <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{L(stepDetail(s, st.key))}</p>}
                  {st.items.length > 0 && !folded && (
                    <ul className="mt-2.5 overflow-hidden rounded-xl border border-line bg-white">
                      {st.items.map((it) => {
                        const wait = notYet(me.st, s, it, now), from = isLater(it, s, now) ? availableFrom(it, s) : undefined;
                        // the step names who sends: a row says it only when it is someone else; the step's date is the
                        // row's unless it has its own
                        // a request the importer holds names who issues it: the importer decides who sends it
                        const who = it.from && it.owner === me.org.id && me.st.orgs[it.from] ? tx(`Issued by ${me.st.orgs[it.from].short.en}`, `يصدره ${partAr(s, it.from, me.st.orgs[it.from].kind)} ${me.st.orgs[it.from].short.ar}`)
                          : st.who.length === 1 && (st.who[0] === it.owner || st.who[0] === UNNAMED_AGENT) ? "" : it.owner === me.org.id ? tx("From you", "منكم") : L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" });
                        const when = isOpen(it) && (wait || it.dueAt) && !(!wait && it.dueAt === st.when) ? (wait && from ? tx(`from ${fmtDate(from, "en")}`, `من ${fmtDate(from, "ar")}`) : wait ? laterText(it, s, me.st, lang, true) : tx(`due ${fmtDate(it.dueAt, "en")}`, `الموعد ${fmtDate(it.dueAt, "ar")}`)) : "";
                        // asked for by customs or an agency: who asked; the one it replaces waits on it, not checked
                        const asker = it.question && isOpen(it) ? askerOf(it) : undefined;
                        const correcting = !it.question && !isOpen(it) && s.checklist.some((x) => x.question && x.type === it.type && isOpen(x));
                        return (
                          <li key={it.key} className="border-b border-line last:border-b-0">
                            <button onClick={() => onOpen(it.key)} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-start hover:bg-surface-2">
                              <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-medium leading-snug text-fg">{L(it.label)}</span>
                                {(who || when || asker) && <span className="block text-[12px] text-muted">{[asker && tx(`Asked by the ${L(asker)}`, `بطلب من ${L(asker)}`), who, when].filter(Boolean).join(" · ")}</span>}
                              </span>
                              {wait ? <span className="shrink-0 text-[12px] text-faint">{tx("Later", "لاحقاً")}</span> : correcting ? <span className="shrink-0 text-[12px] text-muted">{L(askedAgain(it.type))}</span> : <ItemBadge it={it} quiet />}
                              <ChevronRight className="size-4 shrink-0 text-faint rtl:-scale-x-100" />
                            </button>
                            {/* the delivery order with no agent named yet: who changes the file names the line's agent, sent its own link */}
                            {it.type === "DO" && isOpen(it) && !it.doc && !s.agent && hasAgent(s.mode) && canAmend(me.st, s, me.actor) && <div className="px-3.5 pb-3"><NameAgent s={s} me={me} /></div>}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <ReturnGuarantee s={s} me={me} open={returning} onClose={() => setReturning(false)} />
      {canRecordGuarantee(me.st, s, me.actor) && <RecordGuarantee s={s} me={me} open={guaranteeing} onClose={() => setGuaranteeing(false)} />}
      {canRecordDutyExempt(me.st, s, me.actor) && exempting && <RecordIndustry s={s} me={me} open onClose={() => setExempting(null)} basis={exempting === "industry" ? "industry" : undefined} />}
    </Card>
  );
}
