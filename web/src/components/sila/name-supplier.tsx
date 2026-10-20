"use client";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { OrgLine, useTx } from "./bits";
import { btn, cx, field, label, Modal } from "../ui";
import { countriesBy, COUNTRY } from "@/lib/sila/catalog";
import { HOME } from "@/lib/sila/home";
import type { Me } from "@/lib/sila/me";
import { nameSupplier } from "@/lib/sila/store";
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
  const usual = new Set(st.shipments.filter((x) => x.importer === me.org.id && x.exporter).map((x) => x.exporter));
  const known = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter" && !o.removed && usual.has(o.id));
  const [pick, setPick] = useState(known[0]?.id ?? "__new");
  const [n, setN] = useState({ name: "", email: "", country: "" });
  const ok = pick !== "__new" || (!!n.name.trim() && isEmail(n.email) && !!n.country);
  const go = () => { nameSupplier(me.actor, s.id, pick === "__new" ? { name: n.name.trim(), email: n.email.trim(), country: n.country } : pick); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={tx("Name your supplier", "سمِّ مورّدك")}
      footer={<><button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={go} className={btn.primary}>{tx("Name it and send the request", "سمِّه وأرسل الطلب")}</button></>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{tx("The company selling you the goods. It gets one request for exactly the documents this shipment needs.", "الشركة التي تبيعك البضاعة. يصلها طلب واحد بالمستندات التي تحتاجها هذه الشحنة بالضبط.")}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {known.map((o) => (
            <button key={o.id} onClick={() => setPick(o.id)} className={choice(pick === o.id)}>
              <OrgLine org={o} className="font-medium text-fg" />
              <span className="mt-0.5 block text-[12px] text-muted">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}{o.member ? "" : tx(" · not on Sila yet", " · غير مسجّل في صلة بعد")}</span>
            </button>
          ))}
          <button onClick={() => setPick("__new")} className={choice(pick === "__new")}>
            <span className="font-medium text-fg">{tx("A new supplier", "مورد جديد")}</span>
            <span className="mt-0.5 block text-[12px] text-muted">{s.billKind === "ebl" ? tx("They get a secure link and register on Sila from it to take part in the electronic bill of lading", "يصلهم رابط آمن ويسجّلون منه في صلة للمشاركة في سند الشحن الإلكتروني") : tx("They get a secure link; no account needed", "يصلهم رابط آمن دون حاجة إلى حساب")}</span>
          </button>
        </div>
        {pick === "__new" && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className={label} htmlFor="ns-name">{tx("Supplier's company name", "اسم شركة المورد")}</label><input id="ns-name" autoComplete="off" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} className={field} /></div>
            <div><label className={label} htmlFor="ns-email">{tx("Their e-mail", "بريدهم")}</label><input id="ns-email" type="email" autoComplete="off" value={n.email} onChange={(e) => setN({ ...n, email: e.target.value })} className={cx(field, "ltr")} placeholder="export@supplier.com" /></div>
            <div><label className={label} htmlFor="ns-country">{tx("Country", "الدولة")}</label><select id="ns-country" value={n.country} onChange={(e) => setN({ ...n, country: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختر")}</option>{countriesBy(L, [HOME.country]).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
          </div>
        )}
      </div>
    </Modal>
  );
}
