"use client";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { btn, cx, field } from "../ui";
import { useSay, useTx } from "./bits";
import { handable, isOpen } from "@/lib/sila/engine";
import { handTargets, takesBack } from "@/lib/sila/policy";
import { handOverCard } from "@/lib/sila/file-page";
import type { PageBlock } from "@/lib/sila/page";
import { handOver, takeBack } from "@/lib/sila/store";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";

/**
 * A party hands its documents on this file to another company, which sends them for it: one on the file, or a forwarder
 * or agent by its company and e-mail (it gets its own link). All of them, those asked later too, or the ones chosen.
 * Once handed: who sends them, and taking them back (`back`: the supplier's screen has it in its next step instead).
 */
export function HandOver({ s, me, back, className, block }: { s: Shipment; me: Me; back?: boolean; className?: string; block?: PageBlock }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [f, setF] = useState({ name: "", email: "" });
  const [only, setOnly] = useState<string[] | null>(null);
  // (the card as the page model has it: file-page.ts handOverCard)
  const card = handOverCard(me.st, s, me.org.id, me.actor, back);
  // (its line as its page's model has it, said once: page.ts onePage)
  const line = block ? block.line : card?.line;
  if (card?.handed) return (
    <div id="hand-over" className={cx("rounded-lg bg-ice-50 px-4 py-3 text-[12.5px]", className)}>
      {line && <span className="text-muted">{say(line)}</span>}{" "}
      {takesBack(me.st, s, me.actor) && <button onClick={() => takeBack(me.actor, s.id)} className="font-medium text-accent-text">{tx("Take them back", "استعيدوها")}</button>}
    </div>
  );
  if (s.handedTo?.some((h) => h.from === me.org.id)) return null;
  if (!card) return null;
  const targets = handTargets(me.st, s, me.actor).filter((o) => !!me.st.orgs[o]);
  const own = s.checklist.filter((i) => i.owner === me.org.id && handable(s, i) && isOpen(i) && !i.doc);
  const pick = to || (targets.length ? "" : "__new");
  const ok = (pick === "__new" ? !!f.name.trim() && /\S+@\S+\.\S+/.test(f.email) : !!pick) && (only === null || only.length > 0);
  const send = () => {
    handOver(me.actor, s.id, pick === "__new" ? { name: f.name.trim(), email: f.email.trim(), country: me.org.country } : pick, only ?? undefined);
    setOpen(false);
  };
  return (
    <div id="hand-over" className={cx("rounded-lg bg-ice-50 px-4 py-3 text-[12.5px]", className)}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {line && <span className="text-muted">{say(line)}</span>}
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="font-medium text-accent-text">{tx("Let it send them", "دعوها ترسلها")}</button>
      </div>
      {open && (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {targets.length > 0 && (
            <select id="hand-to" aria-label={tx("To", "إلى")} value={pick} onChange={(e) => setTo(e.target.value)} className={cx(field, "sm:col-span-2")}>
              <option value="" disabled>{tx("To which company", "إلى أي شركة")}</option>
              {targets.map((o) => <option key={o} value={o}>{L(me.st.orgs[o].short)}</option>)}
              <option value="__new">{tx("Another forwarder or agent", "وكيل شحن أو وكيل آخر")}</option>
            </select>
          )}
          {pick === "__new" && <>
            <input id="hand-name" aria-label={tx("Company name", "اسم الشركة")} placeholder={tx("Company name", "اسم الشركة")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} />
            <input id="hand-email" aria-label={tx("Its e-mail", "بريدها الإلكتروني")} placeholder={tx("Its e-mail", "بريدها الإلكتروني")} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} />
          </>}
          <fieldset className="space-y-1 sm:col-span-2">
            <label className="flex items-center gap-2"><input type="radio" name="hand-which" checked={only === null} onChange={() => setOnly(null)} />{tx("All of them, and any asked of you later", "كلها، وما يُطلب منكم لاحقاً")}</label>
            <label className="flex items-center gap-2"><input type="radio" name="hand-which" checked={only !== null} onChange={() => setOnly([])} />{tx("Only some", "بعضها فقط")}</label>
            {only !== null && <ul className="ms-6 space-y-1">
              {own.map((i) => (
                <li key={i.key}><label className="flex items-center gap-2">
                  <input type="checkbox" checked={only.includes(i.key)} onChange={(e) => setOnly(e.target.checked ? [...only, i.key] : only.filter((k) => k !== i.key))} />{L(i.label)}
                </label></li>
              ))}
            </ul>}
          </fieldset>
          <button disabled={!ok} onClick={send} className={cx(btn.primary, "sm:col-span-2")}>{tx("Hand them over", "سلّموها")}</button>
          <p className="text-muted sm:col-span-2">{tx("It sends them for you, as you give them to it. They stay your documents. You can take them back.", "ترسلها عنكم كما تسلّمونها إليها، وتبقى مستنداتكم. ويمكنكم استعادتها.")}</p>
        </div>
      )}
    </div>
  );
}
