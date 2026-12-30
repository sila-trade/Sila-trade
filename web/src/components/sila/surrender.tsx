"use client";
import { useState } from "react";
import { tidy } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, field, label, Btn, Modal } from "../ui";
import type { Me } from "@/lib/sila/me";
import { surrenderAnswerWords, surrenderTitle } from "@/lib/sila/acts-words";
import { surrenderee } from "@/lib/sila/parties";
import { canAnswerSurrender, canRecordSurrenderAccepted, holdsEbl } from "@/lib/sila/policy";
import { AGENT, answerSurrender, eblToPaper, recordSurrenderAccepted, surrenderEbl } from "@/lib/sila/store";
import { PAPER_UI } from "@/lib/sila/doc-ui";
import { LIVE } from "@/lib/mode";
import type { Doc, Shipment } from "@/lib/sila/types";
import { SURRENDER_UI } from "@/lib/sila/bill-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { useSay } from "@/components/sila/bits";
import { eblOf, surrenderAsk } from "@/lib/sila/bills";
import { TEXT_MAX } from "@/lib/sila/types";

/** Surrendering an eBL for delivery: the holder's request, signed, which the agent at the port (or the line) answers. */
export function SurrenderSign({ s, me, doc, onClose, paper }: { s: Shipment; me: Me; doc: string | null; onClose: () => void; paper?: boolean }) {
  const say = useSay();
  const { L } = useT();
  const d = doc ? me.st.docs[doc] : undefined;
  const name = (org?: string) => L(me.st.orgs[org ?? ""]?.name ?? { en: "", ar: "" });
  const e = eblOf(d), to = e ? (!s.agent && !LIVE ? AGENT : surrenderee(me.st, s, e)) : undefined;
  return (
    // (opened for the eBL's holder only: the one the surrender is for, policy.ts holdsEbl; surrendered to the carrier
    // itself, it is named once, as the carrier, and to its agent at arrival, the agent beside it)
    // (or, asked by the lead, paper originals in its place: the act the eBL's own view offers too, paper.tsx EblTitle;
    // run C25, the seller's lead named it and its page had no control for it)
    <SignDrawer open={!!e && !!d && holdsEbl(d, me.actor)} onClose={onClose} tone="company" act={{ name: paper ? "eblToPaper" : "surrenderEbl", args: [s.id, d?.id ?? ""] }}
      title={paper ? say(PAPER_UI.askForPaperOriginalsInstead) : L(surrenderTitle(d))}
      fields={[{ label: say(SURRENDER_UI.ebl), value: d?.number ?? "", mono: true }, { label: say(SURRENDER_UI.carrier), value: name(e?.carrier) }, ...(!paper && to !== e?.carrier ? [{ label: say(SURRENDER_UI.surrenderTo), value: name(to) }] : [])]}
      confirmLabel={paper ? say(PAPER_UI.askForPaperOriginals) : say(SURRENDER_UI.surrenderForDelivery)}
      onSigned={async (a) => { if (d && !(await (paper ? eblToPaper : surrenderEbl)(me.actor, ...a))) return; onClose(); }} />
  );
}

/**
 * What the eBL's holder asked of this agent or line, answered: a surrender for delivery accepted (the delivery order
 * follows) or refused, paper originals issued in its place or refused. The decision is its own; a refusal says why.
 */
export function SurrenderAnswer({ s, me, doc, bare }: { s: Shipment; me: Me; doc: Doc; bare?: boolean }) {
  const say = useSay();
  const { L } = useT();
  const [answer, setAnswer] = useState<"accept" | "refuse" | null>(null);
  const [refusing, setRefusing] = useState(false);
  const [why, setWhy] = useState("");
  const ask = surrenderAsk(doc);
  if (!ask || !canAnswerSurrender(me.st, me.actor, doc)) return null;
  const name = (org: string) => L(me.st.orgs[org]?.short ?? { en: "", ar: "" });
  const paper = ask.why === "paper", sw = surrenderAnswerWords(me.st, s, doc)!;
  return (
    <div className="space-y-2">
      {/* (bare: on the page whose lead step already says it, the card keeps its title and its buttons) */}
      {!bare && <p className="text-[12.5px] text-muted">{tidy(L(sw.asked))}</p>}
      {refusing ? (
        <div className="space-y-2">
          <textarea maxLength={TEXT_MAX.note} aria-label={say(SURRENDER_UI.why)} rows={2} value={why} onChange={(x) => setWhy(x.target.value)} className={field}
            placeholder={paper ? say(SURRENDER_UI.eGTheBillIs) : say(SURRENDER_UI.eGFreightAndPort)} />
          <div className="flex flex-wrap gap-2">
            <Btn wait={needOf([[!why.trim(), SURRENDER_UI.why]])} ask onClick={() => setAnswer("refuse")} className={btn.primary}>{paper ? say(SURRENDER_UI.keepItElectronic) : say(SURRENDER_UI.refuseTheSurrender)}</Btn>
            <button onClick={() => { setRefusing(false); setWhy(""); }} className={btn.ghost}>{say(UI.cancel)}</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setAnswer("accept")} className={btn.primary}>{paper ? say(SURRENDER_UI.issuePaperOriginals) : say(SURRENDER_UI.acceptTheSurrender)}</button>
          <button onClick={() => setRefusing(true)} className={btn.secondary}>{paper ? say(SURRENDER_UI.keepItElectronic) : say(SURRENDER_UI.refuse)}</button>
        </div>
      )}
      <SignDrawer open={!!answer} onClose={() => setAnswer(null)} tone="company" act={{ name: "answerSurrender", args: [s.id, doc.id, answer === "accept", why] }}
        signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }}
        title={tidy(L(sw.title(answer === "accept")))}
        fields={[{ label: say(SURRENDER_UI.ebl), value: doc.number, mono: true }, { label: say(SURRENDER_UI.holder), value: name(ask.by) },
          ...(answer === "refuse" ? [{ label: say(SURRENDER_UI.why), value: why.trim() }] : [])]}
        confirmLabel={say(SURRENDER_UI.signAndSend)}
        onSigned={async (a) => { if (await answerSurrender(me.actor, ...a)) { setAnswer(null); setRefusing(false); setWhy(""); } }} />
    </div>
  );
}

/** The holder records the carrier's acceptance of a surrender it asked in the carrier's own system, under the carrier's
 * reference (actions.ts recordSurrenderAccepted; audit R3-1-019). */
export function RecordSurrenderAccepted({ s, me, doc, onClose }: { s: Shipment; me: Me; doc: string | null; onClose: () => void }) {
  const say = useSay();
  const [ref, setRef] = useState("");
  const d = doc ? me.st.docs[doc] : undefined;
  const open = !!d && canRecordSurrenderAccepted(me.st, me.actor, d);
  const go = async () => { if (doc && await recordSurrenderAccepted(me.actor, s.id, doc, ref.trim())) { setRef(""); onClose(); } };
  return (
    <Modal open={open} onClose={onClose} title={say(SURRENDER_UI.recordTheCarrierSAcceptance)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!ref.trim(), SURRENDER_UI.theCarrierSReference]])} onClick={go} className={btn.primary}>{say(SURRENDER_UI.record)}</Btn>
      </>}>
      <p className="mb-3 text-[13px] leading-relaxed text-muted">{say(SURRENDER_UI.onlyOnceTheCarrierAccepted)}</p>
      <label className={label} htmlFor="surr-ref">{say(SURRENDER_UI.theCarrierSReference)}</label>
      <input id="surr-ref" value={ref} maxLength={TEXT_MAX.ref} onChange={(e) => setRef(e.target.value)} className={field} dir="ltr" autoComplete="off" />
    </Modal>
  );
}
