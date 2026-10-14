"use client";
import Link from "next/link";
import { useState } from "react";
import { FileStack, Landmark, PackageCheck, Send } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { actName, DISPOSAL, examineBy, nextActs, presentBy } from "@/lib/sila/bank";
import { DOC } from "@/lib/sila/catalog";
import { docOf, orderBill } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { canActOnSet, canAnswerAmendment, canAnswerWaiver, canDeclineCredit, canPresentSet, canReleaseGoods, eblActive } from "@/lib/sila/policy";
import { answerAmendment, answerWaiver, declineCredit, presentBankSet, recordBankAct, releaseGoods } from "@/lib/sila/store";
import type { BankActKind, BankSet, Disposal, Shipment } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label, Modal } from "../ui";
import { useTx } from "./bits";
import { arDocs, owns } from "@/lib/i18n";

const signer = (me: Me) => ({ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed });

/** Where a presented set stands, in one line: the bank, and its latest act with its reference. */
export function setStanding(me: Me, s: Shipment, set: BankSet, lang: "en" | "ar") {
  const L = (x: { en: string; ar: string }) => x[lang];
  if (!set.to) return "";
  if (set.replacedBy) return lang === "en" ? `Replaced by ${set.replacedBy}` : `حلّت محلها ${set.replacedBy}`;
  const bank = L(me.st.orgs[set.to]?.short ?? { en: "", ar: "" });
  const last = set.acts?.[set.acts.length - 1];
  if (!last) return set.to === me.org.id ? (lang === "en" ? `Presented to you ${fmtDate(set.presentedAt, "en")}` : `قُدّمت إليكم ${fmtDate(set.presentedAt, "ar")}`)
    : lang === "en" ? `Presented to ${bank} ${fmtDate(set.presentedAt, "en")}` : `قُدّمت إلى ${bank} ${fmtDate(set.presentedAt, "ar")}`;
  return `${bank}: ${L(actName(s, last.kind))} · ${last.ref}`;
}

/**
 * A set's way through the banks, for everyone who sees it: presented to the buyer's bank (through the seller's own),
 * then each act that bank recorded with its reference. The seller presents it from here; the bank records its acts.
 */
export function SetAtBank({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L, lang } = useT();
  const tx = useTx();
  const st = me.st;
  const present = canPresentSet(st, s, me.actor, set);
  // with an eBL on the file, the documents are released by endorsing it to the importer: never recorded apart
  const viaEbl = eblActive(st, s);
  const acts = canActOnSet(st, me.actor, set) ? nextActs(s, set, st.bankSets).filter((k) => k !== "released" || !viaEbl) : [];
  const toEndorse = viaEbl && canActOnSet(st, me.actor, set) && nextActs(s, set, st.bankSets).includes("released");
  if (!set.to && !present && !(set.org === me.org.id && me.org.id === s.exporter)) return null;
  const bank = s.bank ? L(st.orgs[s.bank]?.short ?? { en: "", ar: "" }) : "";
  return (
    <Card className="mb-6 print:hidden">
      <CardHeader title={tx("At the bank", "لدى البنك")}
        sub={set.to ? undefined : s.bank ? tx(`Present it to ${bank}, ${owns(L(st.orgs[s.importer]?.short ?? { en: "", ar: "" }))} bank for this ${s.payment === "lc" ? "credit" : "collection"}.`, `قدّمها إلى ${bank}، بنك ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} لهذا ${s.payment === "lc" ? "الاعتماد" : "التحصيل"}.`)
          : tx(`${L(st.orgs[s.importer]?.short ?? { en: "The buyer", ar: "المشتري" })} hasn't named its bank yet. You present the set once it has.`, `لم يسمِّ ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "المشتري" })} بنكه بعد، وتقدّم المجموعة بعد أن يسمّيه.`)}
        action={present ? <PresentButton s={s} me={me} set={set} /> : undefined} />
      {set.to && (
        <ol className="divide-y divide-line">
          <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
            <Send className="mt-0.5 size-4 shrink-0 text-faint" />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{tx(`Presented to ${L(st.orgs[set.to]?.short ?? { en: "", ar: "" })}`, `قُدّمت إلى ${L(st.orgs[set.to]?.short ?? { en: "", ar: "" })}`)}</div>
              <div className="text-[12.5px] text-muted">{L(st.orgs[set.org]?.short ?? { en: "", ar: "" })}{set.through ? tx(`, through ${set.through}`, `، عبر ${set.through}`) : ""} · {fmtDate(set.presentedAt, lang, true)}</div>
            </div>
          </li>
          {(set.acts ?? []).map((x, i) => (
            <li key={i} className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 font-medium">{L(actName(s, x.kind))}
                  {x.kind === "discrepant" && <Badge tone="bad">{tx("Refused", "مرفوض")}</Badge>}
                  {(x.kind === "released" || x.kind === "accepted") && <Badge tone="ok">{tx("Released", "أُفرج عنها")}</Badge>}
                </div>
                <div className="text-[12.5px] text-muted"><span className="ltr font-mono">{x.ref}</span> · {L(st.orgs[set.to!]?.short ?? { en: "", ar: "" })} · {fmtDate(x.at, lang, true)}</div>
                {x.note && <p className="mt-1 text-[12.5px] text-fg">{x.note}</p>}
                {x.docs?.length ? <p className="mt-1 text-[12.5px] text-muted">{tx("Returned for correction", "أُعيدت للتصحيح")}: {x.docs.map((d) => L(DOC[st.docs[d]?.type ?? "OTHER"]?.name ?? { en: d, ar: d })).join(tx(", ", "، "))}</p> : null}
              </div>
            </li>
          ))}
          {set.waiver && (
            <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <Landmark className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1">
                <div className="font-medium">{set.waiver.waive ? tx(`${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} waives the discrepancies`, `تتنازل ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} عن أوجه عدم المطابقة`) : tx(`${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} doesn't waive the discrepancies`, `لا تتنازل ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} عن أوجه عدم المطابقة`)}</div>
                <div className="text-[12.5px] text-muted">{L(st.people[set.waiver.by]?.name ?? { en: "", ar: "" })} · {fmtDate(set.waiver.at, lang, true)}</div>
              </div>
            </li>
          )}
          {set.replacedBy && (
            <li className="flex items-start gap-3 px-5 py-3 text-[13px]">
              <FileStack className="mt-0.5 size-4 shrink-0 text-faint" />
              <div className="min-w-0 flex-1 text-muted">{tx(`Replaced by ${set.replacedBy}, presented in its place`, `حلّت محلها ${set.replacedBy}، المقدّمة بدلاً منها`)}</div>
            </li>
          )}
        </ol>
      )}
      {acts.length > 0 && <RecordAct s={s} me={me} set={set} acts={acts} />}
      {canAnswerWaiver(st, s, me.actor, set) && <WaiverAnswer s={s} me={me} set={set} />}
      {toEndorse && <p className="border-t border-line px-5 py-3.5 text-[13px] text-muted">{tx(`Endorsing the eBL to ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} releases these documents and the goods, under your reference.`, `تظهير البوليصة الإلكترونية إلى ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} يُفرج عن هذه المستندات والبضاعة، بمرجعكم.`)}</p>}
    </Card>
  );
}

/** The applicant's signed answer to its bank's refusal: it waives the discrepancies, or not (the bank then decides). */
function WaiverAnswer({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [waive, setWaive] = useState<boolean | null>(null);
  const bank = L(me.st.orgs[set.to ?? ""]?.short ?? { en: "", ar: "" });
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{tx(`Answer ${owns(bank)} refusal`, `أجب على رفض ${bank}`)}</h3>
      <p className="mt-1 text-[12.5px] text-muted">{set.waiver ? tx(`You answered on ${fmtDate(set.waiver.at, "en")}; you may change your answer until ${bank} decides.`, `أجبت في ${fmtDate(set.waiver.at, "ar")}، ويمكنك تغيير إجابتك حتى يقرّر ${bank}.`)
        : tx(`Tell ${bank} whether you waive the discrepancies. Whether it then takes up the documents is its decision.`, `أبلغ ${bank} إن كنت تتنازل عن أوجه عدم المطابقة. وقبوله المستندات بعد ذلك قراره.`)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => setWaive(true)} className={btn.primary}>{tx("Waive the discrepancies", "تنازل عن أوجه عدم المطابقة")}</button>
        <button onClick={() => setWaive(false)} className={btn.secondary}>{tx("Don't waive", "لا تتنازل")}</button>
      </div>
      <SignDrawer open={waive !== null} onClose={() => setWaive(null)} tone="company" signer={signer(me)} act={{ name: "answerWaiver", subject: s.id }}
        title={waive ? tx(`Waive the discrepancies on set ${set.id}`, `التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`) : tx(`Don't waive the discrepancies on set ${set.id}`, `عدم التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Bank", "البنك"), value: bank },
          { label: tx("Refusal", "الرفض"), value: set.acts?.[set.acts.length - 1]?.ref ?? "", mono: true },
          { label: tx("Your answer", "إجابتك"), value: waive ? tx("Waive the discrepancies", "التنازل عن أوجه عدم المطابقة") : tx("Don't waive", "عدم التنازل") },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { answerWaiver(me.actor, s.id, set.id, !!waive); setWaive(null); }} />
    </div>
  );
}

/** The seller presents its set to the buyer's bank: through which bank of its own, then its signature. */
function PresentButton({ s, me, set }: { s: Shipment; me: Me; set: BankSet }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [signing, setSigning] = useState(false);
  const [through, setThrough] = useState(set.bank ?? "");
  const bank = L(me.st.orgs[s.bank ?? ""]?.short ?? { en: "", ar: "" });
  // the last day to present under the credit: 21 days after shipment, or its own period, and never after it expires
  const last = s.payment === "lc" ? presentBy(me.st, s) : undefined;
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.primary, "shrink-0 px-3 py-1.5 text-[12.5px]")}><Send className="size-4" />{tx(`Present to ${bank}`, `قدّمها إلى ${bank}`)}</button>
      <Modal open={open && !signing} onClose={() => setOpen(false)} title={tx(`Present ${set.id} to ${bank}`, `قدّم ${set.id} إلى ${bank}`)}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
        </>}>
        <div className="space-y-3 text-[13px]">
          <p className="text-muted">{s.payment === "lc" ? tx(`${bank} examines the documents against the credit and records its decision here, with its reference.`, `يفحص ${bank} المستندات مقابل الاعتماد ويسجّل قراره هنا بمرجعه.`) : s.collection === "da" ? tx(`${bank} presents the documents to the buyer and releases them against its acceptance of the bill of exchange, recording each step here with its reference.`, `يقدّم ${bank} المستندات إلى المشتري ويفرج عنها مقابل قبوله الكمبيالة، ويسجّل كل خطوة هنا بمرجعها.`) : tx(`${bank} presents the documents to the buyer and releases them against payment, recording each step here with its reference.`, `يقدّم ${bank} المستندات إلى المشتري ويفرج عنها مقابل السداد، ويسجّل كل خطوة هنا بمرجعها.`)}</p>
          {last && <p className="font-medium">{tx(`Present by ${fmtDate(last, "en")}.`, `قدّموها حتى ${fmtDate(last, "ar")}.`)}</p>}
          {/* the bank it gave when it made the set isn't asked again */}
          {s.sellerBank ? <p>{tx(`Through ${L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" })}.`, `عبر ${L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" })}.`)}</p>
            : set.bank ? <p>{tx(`Through ${set.bank}.`, `عبر ${set.bank}.`)}</p>
            : <div><label className={label} htmlFor="ps-through">{tx("Through your bank (optional)", "عبر بنكك (اختياري)")}</label><input id="ps-through" value={through} onChange={(e) => setThrough(e.target.value)} className={field} /></div>}
        </div>
      </Modal>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "presentBankSet", subject: s.id }}
        title={tx(`Present document set ${set.id} to ${bank}`, `تقديم مجموعة المستندات ${set.id} إلى ${bank}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Documents", "المستندات"), value: tx(`${set.docs.length} documents`, `${arDocs(set.docs.length)}`) },
          { label: tx("Presented to", "يُقدَّم إلى"), value: bank },
          ...(s.sellerBank ? [{ label: tx("Through", "عبر"), value: L(me.st.orgs[s.sellerBank]?.name ?? { en: "", ar: "" }) }] : through.trim() ? [{ label: tx("Through", "عبر"), value: through.trim() }] : []),
          { label: tx("Under", "بموجب"), value: s.payment === "lc" ? tx("Letter of credit", "اعتماد مستندي") : tx("Documentary collection", "تحصيل مستندي") },
        ]}
        confirmLabel={tx("Sign and present", "وقّع وقدّم")}
        onSigned={() => { presentBankSet(me.actor, s.id, set.id, through); setSigning(false); setOpen(false); }} />
    </>
  );
}

/** The bank records what it did with the set: its decision, its own reference, and (refused) the discrepancies. */
function RecordAct({ s, me, set, acts }: { s: Shipment; me: Me; set: BankSet; acts: BankActKind[] }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [kind, setKind] = useState<BankActKind>(acts[0]);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const [back, setBack] = useState<string[]>([]);
  const [signing, setSigning] = useState(false);
  const [maturity, setMaturity] = useState("");
  const [disposal, setDisposal] = useState<Disposal | null>(null);
  const pick = acts.includes(kind) ? kind : acts[0];
  const ok = !!ref.trim() && (pick !== "discrepant" || (!!note.trim() && !!disposal)) && (pick !== "accepted" || !!maturity);
  const said = note.trim();
  // the last day to examine the presentation (UCP 600 Art. 14 b)
  const by = (pick === "complying" || pick === "discrepant") ? examineBy(set) : undefined;
  // a refusal can send the documents the discrepancies are on back to whoever sent them: those still the file's latest
  const st = me.st;
  const returnable = set.docs.filter((id) => s.checklist.some((i) => i.doc === id));
  const sent = pick === "discrepant" ? back.filter((id) => returnable.includes(id)) : [];
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="text-[13.5px] font-semibold">{tx("Record what you did", "سجّلوا ما قمتم به")}</h3>
      {by && <p className="mt-0.5 text-[12.5px] text-muted">{tx(`Examine by ${fmtDate(by, "en")}, the fifth banking day after the presentation.`, `الفحص حتى ${fmtDate(by, "ar")}، اليوم المصرفي الخامس بعد التقديم.`)}</p>}
      <div className="mt-2 space-y-1.5">
        {acts.map((k) => (
          <label key={k} className="flex cursor-pointer items-center gap-2.5 text-[13px]">
            <input type="radio" name={`act-${set.id}`} checked={pick === k} onChange={() => setKind(k)} className="size-4 accent-sea-500" />{L(actName(s, k))}
          </label>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><label className={label} htmlFor={`ref-${set.id}`}>{tx("Your reference", "مرجعكم")}</label><input id={`ref-${set.id}`} value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
        {pick === "accepted" && <div><label className={label} htmlFor={`mat-${set.id}`}>{tx("Maturity date of the accepted draft", "تاريخ استحقاق الكمبيالة المقبولة")}</label><input id={`mat-${set.id}`} type="date" value={maturity} onChange={(e) => setMaturity(e.target.value)} className={cx(field, "ltr")} /></div>}
        <div className="sm:col-span-2"><label className={label} htmlFor={`note-${set.id}`}>{pick === "discrepant" ? tx("The discrepancies", "أوجه عدم المطابقة") : tx("Note (optional)", "ملاحظة (اختيارية)")}</label>
          <textarea id={`note-${set.id}`} rows={pick === "discrepant" ? 3 : 2} value={note} onChange={(e) => setNote(e.target.value)} className={field} /></div>
      </div>
      {pick === "discrepant" && (
        <fieldset className="mt-3">
          <legend className={label}>{tx("What you do with the documents", "ما تفعلونه بالمستندات")}</legend>
          <div className="space-y-1.5">
            {(Object.keys(DISPOSAL) as Disposal[]).map((k) => (
              <label key={k} className="flex cursor-pointer items-start gap-2.5 text-[13px]">
                <input type="radio" name={`disp-${set.id}`} checked={disposal === k} onChange={() => setDisposal(k)} className="mt-0.5 size-4 accent-sea-500" />{L(DISPOSAL[k])}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {pick === "discrepant" && returnable.length > 0 && (
        <fieldset className="mt-3">
          <legend className={label}>{tx("Return for correction", "أعيدوها للتصحيح")}</legend>
          <div className="space-y-1.5">
            {returnable.map((id) => (
              <label key={id} className="flex cursor-pointer items-center gap-2.5 text-[13px]">
                <input type="checkbox" checked={back.includes(id)} onChange={() => setBack(back.includes(id) ? back.filter((x) => x !== id) : [...back, id])} className="size-4 accent-sea-500" />
                <span>{L(DOC[st.docs[id]?.type ?? "OTHER"]?.name ?? { en: id, ar: id })}</span>
                <span className="text-[12px] text-muted">{L(st.orgs[st.docs[id]?.submittedBy ?? ""]?.short ?? { en: "", ar: "" })}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button disabled={!ok} onClick={() => setSigning(true)} className={cx(btn.primary, "mt-3")}>{tx("Review and sign", "راجع ووقّع")}</button>
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "recordBankAct", subject: s.id }}
        title={tx(`${L(actName(s, pick))}: set ${set.id}`, `${L(actName(s, pick))}: المجموعة ${set.id}`)}
        fields={[
          { label: tx("Set", "المجموعة"), value: set.id, mono: true },
          { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
          { label: tx("Recorded", "المسجّل"), value: L(actName(s, pick)) },
          { label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true },
          ...(said ? [{ label: pick === "discrepant" ? tx("Discrepancies", "أوجه عدم المطابقة") : tx("Note", "ملاحظة"), value: said }] : []),
          ...(pick === "discrepant" && disposal ? [{ label: tx("The documents", "المستندات"), value: L(DISPOSAL[disposal]) }] : []),
          ...(pick === "accepted" && maturity ? [{ label: tx("Matures on", "تستحق في"), value: fmtDate(maturity, lang) }] : []),
          ...(sent.length ? [{ label: tx("Returned for correction", "تُعاد للتصحيح"), value: sent.map((id) => L(DOC[st.docs[id]?.type ?? "OTHER"]?.name ?? { en: id, ar: id })).join(tx(", ", "، ")) }] : []),
        ]}
        confirmLabel={tx("Sign and record", "وقّع وسجّل")}
        onSigned={() => { recordBankAct(me.actor, s.id, set.id, pick, ref, said, sent, { ...(pick === "discrepant" && disposal ? { disposal } : {}), ...(pick === "accepted" && maturity ? { maturity: new Date(`${maturity}T12:00:00Z`).toISOString() } : {}) }); setSigning(false); setRef(""); setNote(""); setBack([]); setMaturity(""); setDisposal(null); }} />
    </div>
  );
}

/** On the bank's link: the sets presented to it, the one thing it does here; or, the seller's bank, those that went through it. */
export function PresentedToYou({ s, me, token }: { s: Shipment; me: Me; token: string }) {
  const { lang } = useT();
  const tx = useTx();
  const sets = (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === me.org.id || x.via === me.org.id)).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""));
  if (!sets.length) return null;
  const through = sets.every((x) => x.via === me.org.id);
  return (
    <Card className="mt-6">
      <CardHeader title={through ? tx("Presented through you", "مقدّمة عبركم") : s.payment === "lc" ? tx("Presented under the credit", "مقدّمة بموجب الاعتماد") : tx("For collection", "للتحصيل")} count={sets.length} />
      <ul className="divide-y divide-line">
        {sets.map((x) => {
          const todo = x.to === me.org.id && nextActs(s, x, me.st.bankSets).length > 0;
          return (
            <li key={x.id}>
              <Link href={`/request/bank-set/?t=${token}&set=${x.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
                <FileStack className="size-4 shrink-0 text-faint" />
                <span className="min-w-0 flex-1">
                  <span className="ltr block truncate text-start font-mono text-[12.5px] font-medium">{x.id}</span>
                  <span className="block truncate text-[12px] text-muted">{tx(`${x.docs.length} documents`, `${arDocs(x.docs.length)}`)} · {setStanding(me, s, x, lang)}</span>
                </span>
                {todo && <span className="shrink-0 text-[12.5px] font-medium text-accent-text">{s.payment === "lc" && examineBy(x) ? tx(`Decide by ${fmtDate(examineBy(x), "en")}`, `قرّروا بحلول ${fmtDate(examineBy(x), "ar")}`) : tx("Record your decision", "سجّلوا قراركم")}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/**
 * On the bank's link, for goods consigned to it: release them to the importer, with the bank's own reference, once
 * the importer has paid or accepted. The carrier's agent issues the delivery order on it.
 */
export function GoodsAtBank({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [ref, setRef] = useState("");
  const [signing, setSigning] = useState(false);
  const hold = s.bankHold;
  // with an eBL, the bank releases the goods by endorsing it to the importer (its own card): nothing to do here till then
  if (!hold || hold.bank !== me.org.id || (!hold.released && eblActive(me.st, s))) return null;
  const imp = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" });
  const can = canReleaseGoods(me.st, s, me.actor);
  // a bill of lading to order is endorsed; a waybill or a road or air consignment note takes the bank's release
  const tr = docOf(me.st, s, s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL");
  const endorse = s.mode === "sea" && (!tr || orderBill(tr, s));
  return (
    <Card className="mt-6">
      <CardHeader title={tx("Goods consigned to you", "بضاعة مرسلة إليكم")}
        sub={hold.released ? undefined : tx("The transport document names you as consignee.", "يذكركم مستند النقل مرسلاً إليه.")}
        action={hold.released ? <Badge tone="ok">{tx("Released", "أُفرج عنها")}</Badge> : undefined} />
      {hold.released ? (
        <p className="flex items-start gap-3 px-5 py-3.5 text-[13px] text-muted"><PackageCheck className="mt-0.5 size-4 shrink-0 text-faint" />{tx(`Released to ${imp}`, `أُفرج عنها إلى ${imp}`)} · <span className="ltr font-mono">{hold.released.ref}</span> · {fmtDate(hold.released.at, lang)}</p>
      ) : can ? (
        <div className="space-y-3 px-5 py-4 text-[13px]">
          <p className="text-muted">{tx(`Once ${imp} has paid or accepted, ${endorse ? "endorse the bill of lading to it" : "give the carrier your release for it"}; ${s.mode === "land" ? "the carrier delivers on it" : "the carrier's agent issues the delivery order on it"}.`, `بعد سداد ${imp} أو قبولها، ${endorse ? "ظهّروا بوليصة الشحن إليها" : "أعطوا الناقل إفراجكم لصالحها"}، ${s.mode === "land" ? "ويسلّم الناقل بناءً عليه" : "ويصدر وكيل الناقل إذن التسليم بناءً عليه"}.`)}</p>
          <div className="max-w-xs"><label className={label} htmlFor="gr-ref">{tx("Your reference", "مرجعكم")}</label><input id="gr-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <button disabled={!ref.trim()} onClick={() => setSigning(true)} className={btn.primary}><PackageCheck className="size-4" />{endorse ? tx(`Endorse the bill to ${imp}`, `ظهّروا البوليصة إلى ${imp}`) : tx(`Give your release for ${imp}`, `أعطوا إفراجكم لصالح ${imp}`)}</button>
          <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "releaseGoods", subject: s.id }}
            title={endorse ? tx(`Endorse the bill of lading on ${s.id} to ${imp}`, `تظهير بوليصة الشحن في ${s.id} إلى ${imp}`) : tx(`Your release on ${s.id} for ${imp}`, `إفراجكم في ${s.id} لصالح ${imp}`)}
            fields={[
              { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
              { label: tx("Released to", "أُفرج عنها إلى"), value: imp },
              { label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true },
            ]}
            confirmLabel={tx("Sign and release", "وقّع وأفرج")}
            onSigned={() => { releaseGoods(me.actor, s.id, ref.trim()); setSigning(false); setRef(""); }} />
        </div>
      ) : null}
    </Card>
  );
}

/**
 * On the seller's link: an amendment to the credit from its bank, to accept or reject, signed. Until it answers, the
 * credit stands as it was (UCP 600, Art. 10).
 */
export function AmendmentAnswer({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [accept, setAccept] = useState<boolean | null>(null);
  const st = me.st;
  const d = s.docs.map((id) => st.docs[id]).find((x) => x?.type === "LC" && x.amendment?.state === "pending" && canAnswerAmendment(st, s, me.actor, x.id));
  if (!d) return null;
  const bank = L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" });
  return (
    <Card className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`Amendment ${d.amendment!.no} to letter of credit ${d.number}`, `التعديل ${d.amendment!.no} على الاعتماد ${d.number}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx(`From ${bank}. Accept it and your documents follow the amended credit; reject it and the credit stands as it was.`, `من ${bank}. إن قبلتموه تتبع مستنداتكم الاعتماد المعدّل، وإن رفضتموه يبقى الاعتماد كما كان.`)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => setAccept(true)} className={btn.primary}>{tx("Accept", "قبول")}</button>
        <button onClick={() => setAccept(false)} className={btn.secondary}>{tx("Reject", "رفض")}</button>
      </div>
      <SignDrawer open={accept !== null} onClose={() => setAccept(null)} tone="company" signer={signer(me)} act={{ name: "answerAmendment", subject: s.id }}
        title={accept ? tx(`Accept amendment ${d.amendment!.no}`, `قبول التعديل ${d.amendment!.no}`) : tx(`Reject amendment ${d.amendment!.no}`, `رفض التعديل ${d.amendment!.no}`)}
        fields={[
          { label: tx("Letter of credit", "الاعتماد المستندي"), value: d.number, mono: true },
          { label: tx("Amendment", "التعديل"), value: d.amendment!.no, mono: true },
          { label: tx("From", "من"), value: bank },
          { label: tx("Your answer", "إجابتكم"), value: accept ? tx("Accept", "قبول") : tx("Reject", "رفض") },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { answerAmendment(me.actor, s.id, d.id, !!accept); setAccept(null); }} />
    </Card>
  );
}

/** On the bank's link: it may decline the request for the credit, with its reference and its reason (the decision is its own). */
export function DeclineCredit({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [why, setWhy] = useState("");
  const [sign, setSign] = useState(false);
  if (!canDeclineCredit(me.st, s, me.actor)) return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Decline", "اعتذار")}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={tx("Decline the letter of credit", "الاعتذار عن الاعتماد المستندي")}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!ref.trim() || !why.trim()} onClick={() => { setOpen(false); setSign(true); }} className={btn.danger}>{tx("Decline", "اعتذار")}</button>
        </>}>
        <div className="space-y-3">
          <div><label className={label} htmlFor="dc-ref">{tx("Your reference", "مرجعكم")}</label><input id="dc-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="dc-why">{tx("Reason", "السبب")}</label><textarea id="dc-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} className={field} /></div>
        </div>
      </Modal>
      {/* the bank's decision on the application, under its own reference: signed like each of its acts */}
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="company" signer={signer(me)} act={{ name: "declineCredit", subject: s.id }}
        title={tx("Decline the letter of credit", "الاعتذار عن الاعتماد المستندي")}
        fields={[
          { label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true },
          { label: tx("Reason", "السبب"), value: why.trim() },
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => { declineCredit(me.actor, s.id, ref, why); setSign(false); }} />
    </>
  );
}
