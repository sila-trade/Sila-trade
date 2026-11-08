"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight, Circle, CircleCheck, CircleDot } from "lucide-react";
import { fmtDate } from "@/lib/format";
import {     creditPending } from "@/lib/sila/bank";
import { clock } from "@/lib/sila/env";
import { askedAgain, hasAgent } from "@/lib/sila/catalog";
import {   docOf, isDeclared,  isOpen } from "@/lib/sila/engine";
import { sheetDuty } from "@/lib/sila/filing";
import { canAmend, canAskAnotherBank, canRecordDutyExempt, canRecordGuarantee, canRecordIndustry, canReturnGuarantee, industryLines } from "@/lib/sila/policy";
import type { Me } from "@/lib/sila/me";
import { stepDetail, stepsOf, stepTitle, UNNAMED_AGENT, type Step } from "@/lib/sila/process";
import { bankSetHref, planFor } from "@/lib/sila/plan";
import type { Shipment } from "@/lib/sila/types";
import { guaranteeLine } from "@/lib/sila/bills";
import { usersOf } from "@/lib/sila/view";
import { useT } from "../i18n-provider";
import { Card, CardHeader, cx } from "../ui";
import { ItemBadge, notYet, useNow, useSay, useTx } from "./bits";
import { NameAgent } from "./checklist";
import { AnotherBank, RecordGuarantee, ReturnGuarantee } from "./bank-space";
import { RecordIndustry } from "./industry";
import { anotherBankWords } from "@/lib/sila/bank-words";
import { arrivedWords, brokerWaitsWords, dutyExemptWords, guideItemLine, industryCoverWords, paymentStepWords, stepDocsWords } from "@/lib/sila/guide-words";

/**
 * The import, step by step, for this file: what has happened, what is happening now and what comes next, who does
 * each part and when. Each document opens its sheet, so the process explains itself as you go.
 */
export function Guide({ s, me, onOpen }: { s: Shipment; me: Me; onOpen: (key: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const now = useNow();
  // the broker's appointment is between the importer and its broker; the payment, the sale's parties' and their banks'
  const sale = me.org.id === s.importer || me.org.id === s.exporter || me.org.kind === "bank" || me.org.kind === "operator";
  const sets = me.st.bankSets ?? [];
  const steps = stepsOf(s, now, !creditPending(me.st, s), sets, me.st.docs)
    .filter((x) => (x.key !== "papers" || me.org.id === s.importer || me.org.id === s.broker || me.org.kind === "operator") && (x.key !== "payment" || sale));
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [returning, setReturning] = useState(false);
  const [guaranteeing, setGuaranteeing] = useState(false);
  const [asking, setAsking] = useState(false);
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
  // where the original bills of lading are while the goods are in: one answer for every screen (bills.ts)
  const originalsWhere = () => say(arrivedWords(me.st, s, me.org.id));
  const status = (st: Step): React.ReactNode => {
    if (st.key === "payment") return paying(st);
    // the credit asked of a bank and not issued yet: the importer may ask another instead, from the step itself
    if (st.key === "credit") return canAskAnotherBank(me.st, s, me.actor) ? <button onClick={() => setAsking(true)} className="font-medium text-sea-700 underline-offset-2 hover:underline">{say(anotherBankWords(me.st, s).title)}</button> : null;
    if (st.key === "arrival" && s.guarantee) return guaranteed();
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
    if (st.state === "now" && isBroker && held.length) return say(brokerWaitsWords(me.st, s));
    return null;
  };
  // a plant's inputs under PAI's industrial exemption: the importer records the shipment's exemption once PAI has sent
  // it to the customs system, and the broker claims it on the declaration
  function industryNote(): React.ReactNode {
    const ex = s.dutyExempt;
    if (ex && (me.org.id === s.importer || isBroker)) return say(dutyExemptWords(s));
    if (canRecordIndustry(me.st, s, me.actor)) {
      const n = s.lines.filter((l) => industryLines(me.st, s).includes(l.hs)).length;
      return <>{say(industryCoverWords(n))} <button onClick={() => setExempting("industry")} className="font-medium text-sea-700 underline-offset-2 hover:underline">{tx("Record PAI's exemption", "سجّلوا إعفاء الهيئة")}</button></>;
    }
    // another body's exemption (KDIPA, the military, a mission, a charity) or goods returned: the importer records it
    if (!canRecordDutyExempt(me.st, s, me.actor)) return null;
    // (goods with no duty to pay, a GCC origin's say, have nothing to exempt)
    const est = docOf(me.st, s, "INV")?.lines?.length ? sheetDuty(me.st, s) : undefined;
    if (est?.rated && est.kwd === 0) return null;
    return <button onClick={() => setExempting("any")} className="font-medium text-sea-700 underline-offset-2 hover:underline">{tx("Exempt from duty? Record the exemption", "معفاة من الرسوم؟ سجّلوا الإعفاء")}</button>;
  }

  // the goods in before the original bills: the bank's shipping guarantee where it stands, as this party reads it
  // (bills.ts: one answer for every screen; the broker's view doesn't carry the bank)
  function guaranteed(): React.ReactNode {
    const said = L(guaranteeLine(me.st, s, me.org.id) ?? { en: "", ar: "" });
    // (the agent records the original it took here; the importer's next step leads it there)
    return me.org.id === s.agent && canReturnGuarantee(me.st, s, me.actor)
      ? <>{said} <button onClick={() => setReturning(true)} className="font-medium text-sea-700 underline-offset-2 hover:underline">{tx("Record the original taken", "سجّلوا تسلّم الأصل")}</button></>
      : said;
  }
  // where the money stands: the supplier's to present, the bank's to decide, or what the bank decided
  function paying(st: Step): React.ReactNode {
    if (st.state === "upcoming") return null;
    // what it says, from the rules core (guide-words.ts); the documents to open where the bank asks the importer, once:
    // here unless the step at the top of the file links to them
    const w = paymentStepWords(me.st, s, me.org.id, new Date(clock()).toISOString());
    if (!w) return null;
    if (w.open) return <Link href={bankSetHref(me, s, w.open)} className="text-accent-text hover:underline">{tx("Open the documents", "افتحوا المستندات")}</Link>;
    if (w.ask) {
      const href = bankSetHref(me, s, w.ask), lead = planFor(s, me, now, { L, lang, tx });
      if ([lead.primary, lead.secondary].some((x) => x?.kind === "link" && x.href === href)) return <Link href={href} className="text-accent-text hover:underline">{tx("Open the documents", "افتحوا المستندات")}</Link>;
      return <>{say(w.text)}{" "}<Link href={href} className="whitespace-nowrap text-accent-text hover:underline">{tx("Open", "افتحوا")}</Link></>;
    }
    return say(w.text);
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
                        {say(stepDocsWords(st.items.length).allIn)}<ChevronDown className={cx("size-4 transition", !folded && "rotate-180")} />
                      </button>
                    )}
                    {st.state !== "done" && (
                      <button onClick={toggle} aria-expanded={explained} className="inline-flex items-center gap-1 font-medium text-accent-text">
                        {say(stepDocsWords(st.state === "upcoming" ? st.items.length : 0).whatHappens)}<ChevronDown className={cx("size-4 transition", explained && "rotate-180")} />
                      </button>
                    )}
                  </div>
                  {line && <p className="mt-1.5 text-[13px] font-medium text-fg">{line}</p>}
                  {explained && <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{L(stepDetail(s, st.key))}</p>}
                  {st.items.length > 0 && !folded && (
                    <ul className="mt-2.5 overflow-hidden rounded-xl border border-line bg-white">
                      {st.items.map((it) => {
                        const wait = notYet(me.st, s, it, now), line = guideItemLine(me.st, s, it, me.org.id, st, now);
                        const correcting = !it.question && !isOpen(it) && s.checklist.some((x) => x.question && x.type === it.type && isOpen(x));
                        return (
                          <li key={it.key} className="border-b border-line last:border-b-0">
                            <button onClick={() => onOpen(it.key)} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-start hover:bg-surface-2">
                              <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-medium leading-snug text-fg">{L(it.label)}</span>
                                {line && <span className="block text-[12px] text-muted">{say(line)}</span>}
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
      {asking && <AnotherBank s={s} me={me} onClose={() => setAsking(false)} />}
      {canRecordGuarantee(me.st, s, me.actor) && <RecordGuarantee s={s} me={me} open={guaranteeing} onClose={() => setGuaranteeing(false)} />}
      {canRecordDutyExempt(me.st, s, me.actor) && exempting && <RecordIndustry s={s} me={me} open onClose={() => setExempting(null)} basis={exempting === "industry" ? "industry" : undefined} />}
    </Card>
  );
}
