"use client";
import { useState } from "react";
import { ArrowRightLeft, Undo2 } from "lucide-react";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, field, label } from "../ui";
import { useTx } from "./bits";
import { Cites } from "./law";
import { SellerBankLine } from "./bank-space";
import { RulebookNote, useRulebookField } from "./rulebook";
import { canPresentNow, eblReady } from "@/lib/sila/policy";
import { byHand, rulebookAccepted, type TitleStep } from "@/lib/sila/parties";
import { eblWithPresentation, presentationDue, titleNextNow } from "@/lib/sila/bank";
import { clock } from "@/lib/sila/env";
import { transferEbl } from "@/lib/sila/store";
import type { Me } from "@/lib/sila/me";
import type { Doc, Shipment } from "@/lib/sila/types";
import { fmtDate } from "@/lib/format";

/**
 * The holder of an active eBL passes title on: to the party the bill's form and the payment name next (or a later one,
 * the holder's own choice), or, a bank that refuses the documents, back to whoever presented them. A bank gives its own
 * reference: honouring, releasing or refusing is its decision, in its own system. Signed, like every act on title.
 */
export function TitlePass({ s, doc, me }: { s: Shipment; doc: Doc; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const e = doc.ebl!;
  // a straight eBL names its consignee and isn't to order: it passes unendorsed, transferred
  const straight = e.form === "straight";
  // a bill to the order of a named party goes to that party by hand; from there on it is endorsed (parties.ts byHand)
  const hand = byHand(e, doc.consignee);
  // the seller's documents not yet presented to the bank that is the eBL's next holder: the eBL goes with them, in the
  // one signed presentation (bank-present.tsx), not by a step of its own
  const withDocs = eblWithPresentation(me.st, s, me.org.id);
  const goesWithDocs = !!withDocs && canPresentNow(me.st, s, me.actor) && !!presentationDue(me.st, s, new Date(clock()).toISOString());
  const next = titleNextNow(me.st, s, e, doc.consignee).filter((x) => !(goesWithDocs && x.to === withDocs!.to));
  const [pick, setPick] = useState<TitleStep | null>(null);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  // the act's signature accepts Sila's eBL Rulebook for the company, once a version (eBL Rulebook, 2.2)
  const needsRulebook = !rulebookAccepted(me.org);
  const rulebookField = useRulebookField(me.org);
  const [sign, setSign] = useState(false);
  const [maturity, setMaturity] = useState("");
  if (e.state !== "active" || e.holder !== me.org.id) return null;
  // asked to be amended, it stays with its holder until its issuer answers (transferEbl refuses meanwhile)
  if (next.length && s.bl?.amend && s.bl.doc === doc.id) return <p className="text-[12.5px] text-muted">{tx(`An amendment is asked of ${L(me.st.orgs[s.bl.issuer]?.short ?? { en: "", ar: "" })}: pass it on once it answers.`, `طُلب تعديله من ${L(me.st.orgs[s.bl.issuer]?.short ?? { en: "", ar: "" })}: انقلوه بعد أن يردّ.`)}</p>;
  if (!next.length) return goesWithDocs ? <p className="text-[12.5px] text-muted">{tx(`It goes to ${L(me.st.orgs[withDocs!.to]?.short ?? { en: "", ar: "" })} with your documents, in one signed presentation: present them below.`, `ينتقل إلى ${L(me.st.orgs[withDocs!.to]?.short ?? { en: "", ar: "" })} مع مستنداتكم في تقديم واحد موقّع: قدّموها أدناه.`)}</p> : null;
  const name = (id: string) => L(me.st.orgs[id]?.short ?? { en: id, ar: id });
  const ready = (id: string) => eblReady(me.st, id);
  // against acceptance, endorsing the eBL to the buyer records its acceptance of the draft, with the day it falls due
  const accepting = !!pick && pick.kind !== "return" && pick.to === s.importer && me.org.kind === "bank" && s.payment === "cad" && s.collection === "da";
  const ok = !!pick && ready(me.org.id) && ready(pick.to) && (pick.kind !== "return" || !!note.trim()) && (!accepting || !!maturity);
  const close = () => { setPick(null); setRef(""); setNote(""); };
  // a bank the documents were presented to records its step first. Under a credit it decides on them (UCP 600,
  // Art. 14–16): honoured, it passes the bill on; refused, it returns it. Under a collection it presents them to the
  // buyer (URC 522, Art. 5): paid, it endorses the bill to the buyer; unpaid, it returns it (Art. 26). Until it has
  // recorded that, no step is put forward.
  const coll = s.payment === "cad";
  const set = me.org.kind === "bank" ? (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === me.org.id && !x.replacedBy)
    .sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0] : undefined;
  const decided = set?.acts?.filter((x) => (coll ? x.kind === "presented" || x.kind === "unpaid" : x.kind === "complying" || x.kind === "discrepant")).at(-1)?.kind;
  const against = decided === "discrepant" || decided === "unpaid";
  const lead = (x: TitleStep) => (set && !decided ? false : against ? x.kind === "return" : decided ? x.kind !== "return" && x.expected : x.expected || x.kind === "return");
  // a step that asks nothing more (no reference, no reasons, no maturity) goes straight to the signature
  const plain = (x: TitleStep) => !x.ref && x.kind !== "return" && !(x.to === s.importer && me.org.kind === "bank" && s.payment === "cad" && s.collection === "da");
  const choose = (x: TitleStep) => { setPick(x); if (plain(x)) setSign(true); };
  return (
    <div className="space-y-2">
      {goesWithDocs && !pick && <p className="text-[12.5px] text-muted">{tx(`It goes to ${name(withDocs!.to)} with your documents, in one signed presentation: present them below.`, `ينتقل إلى ${name(withDocs!.to)} مع مستنداتكم في تقديم واحد موقّع: قدّموها أدناه.`)}</p>}
      {set && !decided && !pick && <p className="text-[12.5px] text-muted">{coll
        ? s.collection === "da"
          ? tx(`Present the documents (${set.id}) to the buyer first and record it: accepted, you endorse the eBL to the buyer. Not accepted, you return it.`, `قدّموا المستندات (${set.id}) إلى المشتري أولاً وسجّلوا ذلك: إن قبل الكمبيالة ظهّرتم سند الشحن إليه، وإن لم يقبلها أعدتموه.`)
          : tx(`Present the documents (${set.id}) to the buyer first and record it: paid, you endorse the eBL to the buyer. Unpaid, you return it.`, `قدّموا المستندات (${set.id}) إلى المشتري أولاً وسجّلوا ذلك: إن دفع ظهّرتم سند الشحن إليه، وإن لم يدفع أعدتموه.`)
        : tx(`Record your decision on the documents presented (${set.id}) first: honoured, you endorse the eBL on. Refused, you return it.`, `سجّلوا قراركم على المستندات المقدّمة (${set.id}) أولاً: إن قبلتموها ظهّرتم سند الشحن، وإن رفضتموها أعدتموها.`)}</p>}
      {coll && decided === "presented" && !pick && <p className="text-[12.5px] text-muted">{s.collection === "da"
        ? tx("Once the buyer accepts the draft, endorse the eBL to it with the draft's maturity: that releases the documents and the goods, under your reference.", "عند قبول المشتري الكمبيالة ظهّروا سند الشحن إليه مع تاريخ استحقاقها: بذلك تُفرج المستندات والبضاعة، بمرجعكم.")
        : tx("Once the buyer pays, endorse the eBL to it: that releases the documents and the goods, under your reference.", "عند سداد المشتري ظهّروا سند الشحن إليه: بذلك تُفرج المستندات والبضاعة، بمرجعكم.")}</p>}
      {!pick && <RulebookNote org={me.org} />}
      {!pick || plain(pick) ? next.map((x) => (
        <div key={`${x.kind}-${x.to}`}>
          <button disabled={plain(x) && (!ready(me.org.id) || !ready(x.to))} onClick={() => choose(x)} className={cx(lead(x) ? btn.primary : btn.secondary, "w-full", x.kind === "return" && "bg-surface-solid text-bad")}>
            {x.kind === "return" ? <Undo2 className="size-4" /> : <ArrowRightLeft className="size-4" />}
            {x.kind === "return" ? tx(`Return to ${name(x.to)}`, `إعادة إلى ${name(x.to)}`) : straight ? tx(`Transfer to ${name(x.to)}`, `نقل إلى ${name(x.to)}`) : hand ? tx(`Hand over to ${name(x.to)}`, `تسليم إلى ${name(x.to)}`) : tx(`Endorse to ${name(x.to)}`, `تظهير إلى ${name(x.to)}`)}
          </button>
          <p className="mt-1 text-[12px] text-muted">{L(x.why)} <Cites cs={x.cite} /></p>
          {!ready(x.to) && <p className="text-[12px] text-warn">{tx(`${name(x.to)} isn't verified on Sila yet: an eBL passes only between verified companies.`, `${name(x.to)} غير موثّق في صلة بعد: لا ينتقل سند الشحن إلا بين شركات موثّقة.`)}</p>}
        </div>
      )) : (
        <div className="space-y-2 rounded-xl border border-line px-3 py-3">
          <div className="text-[13px] font-medium">{pick.kind === "return" ? tx(`Return the eBL to ${name(pick.to)}`, `إعادة سند الشحن إلى ${name(pick.to)}`) : straight ? tx(`Transfer the eBL to ${name(pick.to)}`, `نقل سند الشحن إلى ${name(pick.to)}`) : hand ? tx(`Hand over the eBL to ${name(pick.to)}`, `تسليم سند الشحن إلى ${name(pick.to)}`) : tx(`Endorse the eBL to ${name(pick.to)}`, `تظهير سند الشحن إلى ${name(pick.to)}`)}</div>
          {pick.ref && <div><label htmlFor="tp-ref" className={label}>{tx("Your reference for it (optional)", "مرجعكم لها (اختياري)")}</label><input id="tp-ref" value={ref} onChange={(x) => setRef(x.target.value)} className={cx(field, "ltr")} /></div>}
          {pick.kind === "return" && <div><label htmlFor="tp-note" className={label}>{tx("The discrepancies", "أوجه عدم المطابقة")}</label><textarea id="tp-note" rows={2} value={note} onChange={(x) => setNote(x.target.value)} className={field} /></div>}
          {accepting && <div><label htmlFor="tp-mat" className={label}>{tx("Maturity date of the draft the buyer accepted", "تاريخ استحقاق الكمبيالة التي قبلها المشتري")}</label><input id="tp-mat" type="date" value={maturity} onChange={(x) => setMaturity(x.target.value)} className={cx(field, "ltr")} /></div>}
          <RulebookNote org={me.org} />
          {!ready(me.org.id) && <p className="text-[12px] text-warn">{tx("Your company isn't verified on Sila yet.", "شركتكم غير موثّقة في صلة بعد.")}</p>}
          <div className="flex flex-wrap gap-2">
            <button disabled={!ok} onClick={() => setSign(true)} className={btn.primary}>{tx("Sign", "وقّعوا")}</button>
            <button onClick={close} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
      {/* the seller may present through its own bank instead: named here, it is the next one the eBL goes to */}
      {!pick && !s.sellerBank && <SellerBankLine s={s} me={me} />}
      {pick && (
        <SignDrawer open={sign} onClose={() => { setSign(false); if (plain(pick)) close(); }} tone="company" act={{ name: "transferEbl", subject: s.id }}
          signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }}
          title={pick.kind === "return" ? tx(`Return eBL ${doc.number} to ${name(pick.to)}`, `إعادة سند الشحن ${doc.number} إلى ${name(pick.to)}`) : straight ? tx(`Transfer eBL ${doc.number} to ${name(pick.to)}`, `نقل سند الشحن ${doc.number} إلى ${name(pick.to)}`) : hand ? tx(`Hand over eBL ${doc.number} to ${name(pick.to)}`, `تسليم سند الشحن ${doc.number} إلى ${name(pick.to)}`) : tx(`Endorse eBL ${doc.number} to ${name(pick.to)}`, `تظهير سند الشحن ${doc.number} إلى ${name(pick.to)}`)}
          fields={[{ label: tx("eBL", "سند الشحن"), value: doc.number, mono: true }, { label: tx("Issued by", "صادرة عن"), value: name(e.carrier) },
            { label: pick.kind === "return" ? tx("Return to", "الإعادة إلى") : straight ? tx("Transfer to", "النقل إلى") : hand ? tx("Hand over to", "التسليم إلى") : tx("Endorse to", "التظهير إلى"), value: L(me.st.orgs[pick.to]?.name ?? { en: pick.to, ar: pick.to }) },
            ...(ref.trim() ? [{ label: tx("Reference", "المرجع"), value: ref.trim(), mono: true }] : []), ...(accepting && maturity ? [{ label: tx("Draft accepted, maturing", "الكمبيالة مقبولة وتستحق في"), value: fmtDate(maturity, lang) }] : []), { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, ...rulebookField]}
          confirmLabel={pick.kind === "return" ? tx("Return", "أعيدوا") : straight ? tx("Transfer", "انقلوا") : hand ? tx("Hand over", "سلّموا") : tx("Endorse", "ظهّروا")}
          onSigned={() => { transferEbl(me.actor, s.id, doc.id, pick.to, ref.trim(), note.trim(), needsRulebook, accepting && maturity ? new Date(`${maturity}T12:00:00Z`).toISOString() : undefined); close(); setMaturity(""); }} />
      )}
    </div>
  );
}
