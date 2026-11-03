"use client";
import { useState } from "react";
import { tidy } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, field } from "../ui";
import type { Me } from "@/lib/sila/me";
import { surrenderee, partAr } from "@/lib/sila/parties";
import { canAnswerSurrender } from "@/lib/sila/policy";
import { AGENT, answerSurrender, surrenderEbl } from "@/lib/sila/store";
import { LIVE } from "@/lib/mode";
import type { Doc, Shipment } from "@/lib/sila/types";

/** Surrendering an eBL for delivery: the holder's request, signed, which the agent at the port (or the line) answers. */
export function SurrenderSign({ s, me, doc, onClose }: { s: Shipment; me: Me; doc: string | null; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  const d = doc ? me.st.docs[doc] : undefined;
  const name = (org?: string) => L(me.st.orgs[org ?? ""]?.name ?? { en: "", ar: "" });
  const to = d?.ebl ? (!s.agent && !LIVE ? AGENT : surrenderee(me.st, s, d.ebl)) : undefined;
  return (
    <SignDrawer open={!!d?.ebl} onClose={onClose} tone="company" act={{ name: "surrenderEbl", subject: s.id }}
      title={tx(`Surrender the eBL for ${s.id} for delivery`, `تسليم سند الشحن الإلكتروني للملف ${s.id} لاستلام البضاعة`)}
      fields={[{ label: tx("eBL", "سند الشحن"), value: d?.number ?? "", mono: true }, { label: tx("Carrier", "الناقل"), value: name(d?.ebl?.carrier) }, { label: tx("Surrender to", "التسليم إلى"), value: name(to) }]}
      confirmLabel={tx("Surrender for delivery", "تسليم لاستلام البضاعة")}
      onSigned={() => { if (d) surrenderEbl(me.actor, s.id, d.id); onClose(); }} />
  );
}

/**
 * What the eBL's holder asked of this agent or line, answered: a surrender for delivery accepted (the delivery order
 * follows) or refused, paper originals issued in its place or refused. The decision is its own; a refusal says why.
 */
export function SurrenderAnswer({ s, me, doc, bare }: { s: Shipment; me: Me; doc: Doc; bare?: boolean }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  const [answer, setAnswer] = useState<"accept" | "refuse" | null>(null);
  const [refusing, setRefusing] = useState(false);
  const [why, setWhy] = useState("");
  const ask = doc.ebl?.ask;
  if (!ask || !canAnswerSurrender(me.st, me.actor, doc)) return null;
  const name = (org: string) => L(me.st.orgs[org]?.short ?? { en: "", ar: "" });
  const paper = ask.why === "paper";
  return (
    <div className="space-y-2">
      {/* (bare: on the page whose lead step already says it, the card keeps its title and its buttons) */}
      {!bare && <p className="text-[12.5px] text-muted">{paper
        ? tx(`${name(ask.by)} asks for paper originals in place of the eBL. Issue the paper bill to them and the eBL ends; or keep it electronic, saying why.`, `يطلب ${partAr(s, ask.by, me.st.orgs[ask.by]?.kind)} ${name(ask.by)} أصولاً ورقية بدلاً من سند الشحن الإلكتروني. أصدروا سند الشحن الورقي إليها فينتهي السند الإلكتروني، أو أبقوه إلكترونياً مع ذكر السبب.`)
        : tx(`${name(ask.by)} surrendered the eBL to you for delivery. Accept it once your charges are settled and issue the delivery order; or refuse it, saying why.`, `سلّم ${partAr(s, ask.by, me.st.orgs[ask.by]?.kind)} ${name(ask.by)} سند الشحن الإلكتروني إليكم لاستلام البضاعة. اقبلوه بعد تسوية رسومكم وأصدروا إذن التسليم، أو ارفضوه مع ذكر السبب.`)}</p>}
      {refusing ? (
        <div className="space-y-2">
          <textarea aria-label={tx("Why", "السبب")} rows={2} value={why} onChange={(x) => setWhy(x.target.value)} className={field}
            placeholder={paper ? tx("e.g. The bill is under a letter of credit that calls for an eBL", "مثال: سند الشحن بموجب اعتماد يشترط سند شحن إلكتروني") : tx("e.g. Freight and port charges unpaid", "مثال: أجرة الشحن ورسوم الميناء غير مدفوعة")} />
          <div className="flex flex-wrap gap-2">
            <button disabled={!why.trim()} onClick={() => setAnswer("refuse")} className={btn.primary}>{paper ? tx("Keep it electronic", "أبقوه إلكترونياً") : tx("Refuse the surrender", "رفض التسليم")}</button>
            <button onClick={() => { setRefusing(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setAnswer("accept")} className={btn.primary}>{paper ? tx("Issue paper originals", "إصدار أصول ورقية") : tx("Accept the surrender", "قبول التسليم")}</button>
          <button onClick={() => setRefusing(true)} className={btn.secondary}>{paper ? tx("Keep it electronic", "أبقوه إلكترونياً") : tx("Refuse", "رفض")}</button>
        </div>
      )}
      <SignDrawer open={!!answer} onClose={() => setAnswer(null)} tone="company" act={{ name: "answerSurrender", subject: s.id }}
        signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }}
        title={paper ? (answer === "accept" ? tx(`Issue paper originals for eBL ${doc.number}`, `إصدار أصول ورقية بدلاً من سند الشحن ${doc.number}`) : tx(`Keep eBL ${doc.number} electronic`, `إبقاء سند الشحن ${doc.number} إلكترونياً`))
          : answer === "accept" ? tx(`Accept the surrender of eBL ${doc.number}`, `قبول تسليم سند الشحن ${doc.number}`) : tx(`Refuse the surrender of eBL ${doc.number}`, `رفض تسليم سند الشحن ${doc.number}`)}
        fields={[{ label: tx("eBL", "سند الشحن"), value: doc.number, mono: true }, { label: tx("Holder", "الحامل"), value: name(ask.by) },
          ...(answer === "refuse" ? [{ label: tx("Why", "السبب"), value: why.trim() }] : [])]}
        confirmLabel={tx("Sign and send", "وقّعوا وأرسلوا")}
        onSigned={() => { answerSurrender(me.actor, s.id, doc.id, answer === "accept", why); setAnswer(null); setRefusing(false); setWhy(""); }} />
    </div>
  );
}
