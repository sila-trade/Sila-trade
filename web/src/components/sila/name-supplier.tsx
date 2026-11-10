"use client";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { OrgLine, useSay, useTx } from "./bits";
import { btn, cx, field, label, Modal } from "../ui";
import { countriesBy, COUNTRY } from "@/lib/sila/catalog";
import { supplierChoices } from "@/lib/sila/engine";
import { supplierPickWords, SUPPLIERS_SHOWN } from "@/lib/sila/goods-words";
import { HOME } from "@/lib/sila/home";
import type { Me } from "@/lib/sila/me";
import { nameSupplier } from "@/lib/sila/store";
import { actsAsImporter } from "@/lib/sila/policy";
import type { Shipment } from "@/lib/sila/types";

const isEmail = (x: string) => /^\S+@\S+\.\S+$/.test(x.trim());
// as the new-shipment steps show a choice
const choice = (on: boolean) => cx("rounded-xl border px-4 py-3 text-start text-[13.5px] transition", on ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(6_18_42/0.35)] ring-2 ring-sea-400/20" : "border-line bg-surface-solid/60 hover:border-line-strong");

/**
 * The importer names its supplier on a file its broker opened: one it has shipped with, or a new one by its e-mail.
 * The supplier gets its request from the importer, as on a file the importer opens itself.
 */
export function NameSupplier({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st;
  // only the suppliers this company has shipped with: there is no public directory, anyone new is named by its e-mail
  // (the most recent first; a search once there are more than a handful: engine.ts supplierChoices)
  const [q, setQ] = useState("");
  const all = supplierChoices(st, me.org.id);
  const [pick, setPick] = useState(all[0]?.id ?? "__new");
  const found = supplierChoices(st, me.org.id, q, pick !== "__new" ? pick : undefined);
  const known = q.trim() ? found : [...found.slice(0, SUPPLIERS_SHOWN), ...found.slice(SUPPLIERS_SHOWN).filter((o) => o.id === pick)];
  const pw = supplierPickWords(all.length), say = useSay();
  const [n, setN] = useState({ name: "", email: "", country: "" });
  const ok = pick !== "__new" || (!!n.name.trim() && isEmail(n.email) && !!n.country);
  if (!actsAsImporter(me.st, s, me.actor)) return null;
  const go = () => { nameSupplier(me.actor, s.id, pick === "__new" ? { name: n.name.trim(), email: n.email.trim(), country: n.country } : pick); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={tx("Name your supplier", "سمّوا مورّدكم")}
      footer={<><button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={go} className={btn.primary}>{tx("Name it and send the request", "سمّوه وأرسلوا الطلب")}</button></>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{tx("The company selling you the goods. It gets one request for exactly the documents this shipment needs.", "الشركة التي تبيعكم البضاعة. يصلها طلب واحد بالمستندات التي تحتاجها هذه الشحنة بالضبط.")}</p>
        {all.length > SUPPLIERS_SHOWN && <div>
          <label className="sr-only" htmlFor="ns-search">{say(pw.search)}</label>
          <input id="ns-search" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} className={field} placeholder={say(pw.placeholder)} />
          {(q.trim() ? (found.length ? undefined : pw.none) : pw.recent) && <p className="mt-1 text-[12px] text-muted">{say((q.trim() ? pw.none : pw.recent)!)}</p>}
        </div>}
        <div className="grid gap-2 sm:grid-cols-2">
          <button onClick={() => setPick("__new")} aria-pressed={pick === "__new"} className={choice(pick === "__new")}>
            <span className="font-medium text-fg">{tx("A new supplier", "مورد جديد")}</span>
            <span className="mt-0.5 block text-[12px] text-muted">{s.billKind === "ebl" ? tx("It gets a secure link and registers on Sila from it to take part in the electronic bill of lading", "يصله رابط آمن ويسجّل منه في صلة للمشاركة في سند الشحن الإلكتروني") : tx("It gets a secure link. No account needed", "يصله رابط آمن دون حاجة إلى حساب")}</span>
          </button>
          {known.map((o) => (
            <button key={o.id} onClick={() => setPick(o.id)} aria-pressed={pick === o.id} className={choice(pick === o.id)}>
              <OrgLine org={o} className="font-medium text-fg" />
              <span className="mt-0.5 block text-[12px] text-muted">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}{o.member ? "" : tx(" · not on Sila yet", " · غير مسجّل في صلة بعد")}</span>
            </button>
          ))}
        </div>
        {pick === "__new" && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className={label} htmlFor="ns-name">{tx("Supplier's company name", "اسم شركة المورد")}</label><input id="ns-name" autoComplete="off" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="ns-email">{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id="ns-email" type="email" autoComplete="off" value={n.email} onChange={(e) => setN({ ...n, email: e.target.value })} className={cx(field, "ltr")} placeholder="export@supplier.com" /></div>
            <div><label className={label} htmlFor="ns-country">{tx("Country", "الدولة")}</label><select id="ns-country" value={n.country} onChange={(e) => setN({ ...n, country: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L, [HOME.country]).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
          </div>
        )}
      </div>
    </Modal>
  );
}
