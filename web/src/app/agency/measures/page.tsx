"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Plus } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { MeasureRow } from "@/components/sila/agency";
import { useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, Empty, field, label, Modal, PageHeader } from "@/components/ui";
import { agencyFiles, measuresFor } from "@/lib/sila/agency";
import { countriesBy } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { codeName, loadTariff, subscribeTariff, tariffVersion } from "@/lib/sila/tariff";
import { addMeasure, liftMeasure } from "@/lib/sila/store";
import { arFiles } from "@/lib/i18n";
import { HOME } from "@/lib/sila/home";

/**
 * The agency's precautionary measures (PAFN Resolution 6/2023 Art. 57–58), put in place in its own system and kept
 * here so every file they cover shows them, to the agency's inspectors, the importer and the broker, before arrival.
 */
export default function Measures() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ product: "", hs: "", country: "", action: "test" as "test" | "ban", hazard: "", ref: "" });
  useEffect(() => { void loadTariff().catch(() => {}); }, []);
  useSyncExternalStore(subscribeTariff, tariffVersion, () => 0);
  const named = codeName(f.hs.trim());
  if (!me) return null;
  const all = (me.st.measures ?? []).filter((m) => m.org === me.org.id);
  const active = all.filter((m) => !m.lifted).sort((a, b) => b.since.localeCompare(a.since));
  const lifted = all.filter((m) => m.lifted);
  const files = agencyFiles(me.st, me.org);
  const covered = (id: string) => files.filter((s) => measuresFor(me.st, s, me.org.id).some((m) => m.id === id));
  const hs = f.hs.replace(/\D/g, "");
  const ready = !!f.product.trim() && (hs.length === 4 || hs.length === 6) && named !== null && !!f.hazard.trim() && !!f.ref.trim();
  const save = () => {
    addMeasure(me.actor, { ref: f.ref, hs, product: { en: f.product.trim(), ar: f.product.trim() }, country: f.country || undefined, action: f.action, hazard: { en: f.hazard.trim(), ar: f.hazard.trim() } });
    setAdding(false); setF({ product: "", hs: "", country: "", action: "test", hazard: "", ref: "" });
  };
  return (
    <>
      <PageHeader title={tx("Precautionary measures", "الإجراءات الاحترازية")} actions={<button onClick={() => setAdding(true)} className={btn.primary}><Plus className="size-4" />{tx("Add a measure", "أضيفوا إجراءً")}</button>} />
      <Card>
        <CardHeader title={tx("In force", "سارية")} count={active.length} />
        {active.length ? (
          <ul className="divide-y divide-line">
            {active.map((m) => {
              const on = covered(m.id);
              return <MeasureRow key={m.id} m={m} st={me.st} action={<span className="flex shrink-0 flex-col items-end gap-1.5"><span className="text-[12px] text-muted">{tx(`${on.length} file${on.length === 1 ? "" : "s"}`, `${arFiles(on.length)}`)}</span><button onClick={() => liftMeasure(me.actor, m.id)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px]")}>{tx("Lift", "رفع")}</button></span>} />;
            })}
          </ul>
        ) : <Empty icon="verify" title={tx("No measures in force", "لا إجراءات سارية")} />}
      </Card>
      {lifted.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={tx("Lifted", "مرفوعة")} count={lifted.length} />
          <ul className="divide-y divide-line">{lifted.map((m) => <MeasureRow key={m.id} m={m} st={me.st} />)}</ul>
        </Card>
      )}
      <Modal open={adding} onClose={() => setAdding(false)} title={tx("Add a measure", "أضيفوا إجراءً")}
        footer={<><button onClick={() => setAdding(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!ready} onClick={save} className={btn.primary}>{tx("Add the measure", "أضيفوا الإجراء")}</button></>}>
        <div className="space-y-3 text-[12.5px]">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
            <div><label htmlFor="m-product" className={label}>{tx("Product", "المنتج")}</label><input id="m-product" value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} className={field} placeholder={tx("e.g. Dried chillies and peppers", "مثال: الفلفل الحار والفلفل المجففان")} /></div>
            <div><label htmlFor="m-hs" className={label}>{tx("HS code (4 or 6 digits)", "الرمز (4 أو 6 أرقام)")}</label><input id="m-hs" value={f.hs} onChange={(e) => setF({ ...f, hs: e.target.value })} inputMode="numeric" className={cx(field, "ltr")} /></div>
          </div>
          {/* what the code is in Kuwait's tariff, so the measure covers what the agency means */}
          {/^\d{4}(\d{2})?$/.test(f.hs.trim()) && (named ? <p className="text-muted">{tx(`In Kuwait's tariff: ${named.en}`, `في التعرفة الكويتية: ${named.ar || named.en}`)}</p>
            : named === null ? <p role="alert" className="text-bad">{tx("No line of Kuwait's tariff falls under that code.", "لا يندرج تحت هذا الرمز أي بند في التعرفة الكويتية.")}</p> : null)}
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="m-country" className={label}>{tx("From", "من")}</label>
              <select id="m-country" value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} className={field}>
                <option value="">{tx("Any country", "أي بلد")}</option>
                {countriesBy(L, [HOME.country]).map(([cc, n]) => <option key={cc} value={cc}>{L(n)}</option>)}
              </select></div>
            <div><label htmlFor="m-ref" className={label}>{tx("Your reference", "مرجعكم")}</label><input id="m-ref" value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} className={cx(field, "ltr")} /></div>
          </div>
          <fieldset className="space-y-1.5">
            <legend className={label}>{tx("Measure", "الإجراء")}</legend>
            {(["test", "ban"] as const).map((a) => (
              <label key={a} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2", f.action === a ? "border-sea-400 bg-accent-soft" : "border-line")}>
                <input type="radio" name="m-action" checked={f.action === a} onChange={() => setF({ ...f, action: a })} className="size-4" />
                <span className="text-[13px]">{a === "test" ? tx("Sample every consignment", "سحب عينات من كل شحنة") : tx("Suspend imports", "إيقاف الاستيراد")}</span>
              </label>
            ))}
          </fieldset>
          <div><label htmlFor="m-hazard" className={label}>{tx("Hazard", "الخطر")}</label><input id="m-hazard" value={f.hazard} onChange={(e) => setF({ ...f, hazard: e.target.value })} className={field} placeholder={tx("e.g. aflatoxins", "مثال: الأفلاتوكسينات")} /></div>
        </div>
      </Modal>
    </>
  );
}
