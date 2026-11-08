"use client";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { useTx } from "./bits";
import { btn, cx, field, label, Modal } from "../ui";
import type { Me } from "@/lib/sila/me";
import { nameBroker } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";

const isEmail = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());

/**
 * The party the importer left the customs clearance to names the brokerage that clears the shipment: one on Sila, or
 * another by its e-mail, which Sila invites. The importer then signs its appointment (actions.ts nameBroker).
 */
export function NameBroker({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st;
  const importer = L(st.orgs[s.importer]?.short ?? { en: "", ar: "" });
  const onSila = Object.values(st.orgs).filter((o) => o.kind === "broker" && o.member && !o.removed && !o.suspended)
    .sort((a, b) => Number(b.verified === "verified") - Number(a.verified === "verified") || L(a.name).localeCompare(L(b.name)));
  const [pick, setPick] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const byEmail = pick === "__email";
  const ok = byEmail ? isEmail(email) : !!pick;
  const go = () => { nameBroker(me.actor, s.id, byEmail ? { email: email.trim(), ...(name.trim() ? { name: name.trim() } : {}) } : pick); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={tx(`Name the customs broker for shipment ${s.id}`, `سمّوا المخلّص الجمركي للشحنة ${s.id}`)}
      footer={<><button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={go} className={btn.primary}>{tx("Name the broker", "سمّوا المخلّص")}</button></>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{tx(`A brokerage ${importer} appointed already takes the shipment once it accepts; one new to ${importer} is appointed by it first.`, `يتسلّم الشحنة عند قبوله مكتبُ تخليص فوّضته ${importer} من قبل، ومكتب جديد عليها تفوّضه أولاً.`)}</p>
        <div>
          <label className={label} htmlFor="nb-broker">{tx("Customs brokerage", "مكتب التخليص الجمركي")}</label>
          <select id="nb-broker" value={pick} onChange={(e) => setPick(e.target.value)} className={field}>
            <option value="" disabled>{tx("Choose", "اختاروا")}</option>
            {onSila.map((o) => <option key={o.id} value={o.id}>{L(o.name)}{o.ids.brokerLicence ? ` · ${o.ids.brokerLicence}` : ""}</option>)}
            <option value="__email">{tx("Another brokerage, by its e-mail", "مكتب آخر، ببريده الإلكتروني")}</option>
          </select>
        </div>
        {byEmail && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={label} htmlFor="nb-name">{tx("Brokerage's name", "اسم مكتب التخليص")}</label><input id="nb-name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} className={field} /></div>
            <div><label className={label} htmlFor="nb-email">{tx("Its e-mail", "بريده الإلكتروني")}</label><input id="nb-email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className={cx(field, "ltr")} /></div>
            <p className="text-[12.5px] text-muted sm:col-span-2">{tx("Not on Sila yet: Sila invites it to register, and its appointment waits for it.", "إن لم يكن في صلة بعد، تدعوه صلة إلى التسجيل، وينتظره التفويض.")}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
