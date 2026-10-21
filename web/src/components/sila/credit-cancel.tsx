"use client";
import { useState } from "react";
import { creditOf } from "@/lib/sila/bank";
import type { Me } from "@/lib/sila/me";
import { canAnswerCreditCancel, canRecordCreditCancel, canSendCreditCancel } from "@/lib/sila/policy";
import { answerCreditCancel, recordCreditCancel, sendCreditCancel } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { fmtDate } from "@/lib/format";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, Card, cx, field, label } from "../ui";
import { useTx } from "./bits";

const signer = (me: Me) => ({ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed });

/**
 * The credit's cancellation on the pages of the credit's bank and its beneficiary (UCP 600 Art. 10(a)): the bank sends
 * it to the beneficiary under its reference, the beneficiary agrees or keeps the credit, and the bank records the
 * outcome under its reference. Each act is signed, as the bank's and the beneficiary's other acts on the credit are.
 */
export function CreditCancel({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [ref, setRef] = useState("");
  const [why, setWhy] = useState("");
  const [act, setAct] = useState<null | { kind: "send" } | { kind: "answer"; accept: boolean } | { kind: "record"; cancelled: boolean }>(null);
  const st = me.st, cc = s.creditCancel, k = creditOf(st, s);
  if (!cc || cc.outcome || !k) return null;
  const send = canSendCreditCancel(st, s, me.actor), answer = canAnswerCreditCancel(st, s, me.actor);
  const cancel = canRecordCreditCancel(st, s, me.actor, true), stand = canRecordCreditCancel(st, s, me.actor, false);
  if (!send && !answer && !cancel && !stand) return null;
  const name = (id?: string) => L(st.orgs[id ?? ""]?.short ?? { en: "", ar: "" });
  const bank = name(st.docs[k.doc]?.submittedBy), buyer = name(s.importer), seller = name(s.exporter);
  const reason = L(cc.reason).replace(/[.\s]+$/, "");
  const until = k.expiry ? tx(` on ${fmtDate(k.expiry, "en")}`, ` في ${fmtDate(k.expiry, "ar")}`) : "";
  return (
    <Card id="credit-cancel" className="mt-6 border-sea-300 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`Cancellation of letter of credit ${k.ref}`, `إلغاء الاعتماد ${k.ref}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx(`${buyer} asked on ${fmtDate(cc.at, "en")}: "${reason}."`, `طلبت ${buyer} في ${fmtDate(cc.at, "ar")}: «${reason}».`)}
        {cc.sent && ` ${tx(`${bank} sent it to ${seller} on ${fmtDate(cc.sent.at, "en")}${cc.sent.ref ? ` (${cc.sent.ref})` : ""}.`, `أرسله ${bank} إلى ${seller} في ${fmtDate(cc.sent.at, "ar")}${cc.sent.ref ? ` (${cc.sent.ref})` : ""}.`)}`}
        {cc.answer && ` ${cc.answer.accept ? tx(`${seller} agreed on ${fmtDate(cc.answer.at, "en")}.`, `وافقت ${seller} في ${fmtDate(cc.answer.at, "ar")}.`)
          : tx(`${seller} keeps the credit${cc.answer.why ? `: "${L(cc.answer.why).replace(/[.\s]+$/, "")}"` : ""}.`, `تبقي ${seller} الاعتماد${cc.answer.why ? `: «${L(cc.answer.why).replace(/[.\s]+$/, "")}»` : ""}.`)}`}</p>
      {answer && <p className="mt-2 text-[13px]">{tx(`Agreed, the credit ends and nothing more is presented under it. Kept, it stands until it expires${until}, and you may still ship and present under it.`, `إن وافقتم ينتهي الاعتماد ولا يُقدَّم بموجبه شيء بعد ذلك، وإن أبقيتموه يبقى قائماً حتى انتهاء صلاحيته${until} ويجوز لكم الشحن والتقديم بموجبه.`)}</p>}
      {(send || cancel || stand) && <div className="mt-3 max-w-xs"><label className={label} htmlFor="cc-ref">{tx("Your reference (optional)", "مرجعكم (اختياري)")}</label><input id="cc-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={80} className={cx(field, "ltr")} /></div>}
      {answer && <div className="mt-3 max-w-lg"><label className={label} htmlFor="cc-why">{tx("If you keep it, why (optional)", "إن أبقيتموه، السبب (اختياري)")}</label><textarea id="cc-why" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={1000} className={field} /></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {send && <button onClick={() => setAct({ kind: "send" })} className={btn.primary}>{tx("Send the cancellation", "أرسلوا الإلغاء")}</button>}
        {answer && <>
          <button onClick={() => setAct({ kind: "answer", accept: true })} className={btn.primary}>{tx("Agree to cancel", "وافقوا على الإلغاء")}</button>
          <button onClick={() => setAct({ kind: "answer", accept: false })} className={btn.secondary}>{tx("Keep the credit", "أبقوا الاعتماد")}</button>
        </>}
        {/* the outcome it has from the beneficiary, here or through its bank: what the beneficiary said here leads */}
        {cancel && <button onClick={() => setAct({ kind: "record", cancelled: true })} className={cc.answer?.accept ? btn.primary : btn.secondary}>{tx("Record it cancelled", "سجّلوه ملغى")}</button>}
        {stand && <button onClick={() => setAct({ kind: "record", cancelled: false })} className={cc.answer?.accept === false ? btn.primary : btn.secondary}>{tx("Record it standing", "سجّلوه قائماً")}</button>}
      </div>
      <SignDrawer open={!!act} onClose={() => setAct(null)} tone="company" signer={signer(me)}
        act={{ name: act?.kind === "send" ? "sendCreditCancel" : act?.kind === "answer" ? "answerCreditCancel" : "recordCreditCancel", subject: s.id }}
        title={act?.kind === "send" ? tx(`Send the cancellation of ${k.ref}`, `إرسال إلغاء ${k.ref}`)
          : act?.kind === "answer" ? (act.accept ? tx(`Agree to cancel ${k.ref}`, `الموافقة على إلغاء ${k.ref}`) : tx(`Keep ${k.ref}`, `إبقاء ${k.ref}`))
          : act?.kind === "record" && act.cancelled ? tx(`Record ${k.ref} cancelled`, `تسجيل إلغاء ${k.ref}`) : tx(`Record ${k.ref} standing`, `تسجيل ${k.ref} قائماً`)}
        fields={[
          { label: tx("Letter of credit", "الاعتماد المستندي"), value: k.ref, mono: true },
          ...(act?.kind !== "answer" && ref.trim() ? [{ label: tx("Your reference", "مرجعكم"), value: ref.trim(), mono: true }] : []),
          ...(act?.kind === "answer" && !act.accept && why.trim() ? [{ label: tx("Why", "السبب"), value: why.trim() }] : []),
        ]}
        confirmLabel={tx("Sign and send", "وقّع وأرسل")}
        onSigned={() => {
          if (act?.kind === "send") sendCreditCancel(me.actor, s.id, ref.trim());
          else if (act?.kind === "answer") answerCreditCancel(me.actor, s.id, act.accept, act.accept ? "" : why.trim());
          else if (act?.kind === "record") recordCreditCancel(me.actor, s.id, act.cancelled, ref.trim());
          setAct(null);
        }} />
    </Card>
  );
}
