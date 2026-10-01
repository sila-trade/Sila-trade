"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FilePlus2, Plane, Ship, Truck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, field, label, PageHeader } from "@/components/ui";
import { COUNTRY, DOC, GOODS, GOODS_ORDER, MILESTONE, MILESTONES, POSTS, goodsFor } from "@/lib/sila/catalog";
import { addDays, buildChecklist } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { createShipment, inviteOrg } from "@/lib/sila/store";
import type { Goods, Line, Mode, Shipment } from "@/lib/sila/types";

const MODES: { k: Mode; icon: typeof Ship }[] = [{ k: "sea", icon: Ship }, { k: "air", icon: Plane }, { k: "land", icon: Truck }];

/** Open a shipment: a short form; the checklist assembles itself from Kuwait's rules as you fill it in. */
export default function NewShipment() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({
    exporter: "ningbo", newName: "", newEmail: "", newCountry: "CN", goods: "", hs: "", category: "general" as Goods, auto: true,
    mode: "sea" as Mode, post: "shuwaikh", place: "", etd: addDays(new Date().toISOString(), 5).slice(0, 10), eta: addDays(new Date().toISOString(), 24).slice(0, 10),
    incoterm: "CFR", currency: "USD", invoice: "", transport: "", value: "", packages: "", kg: "", broker: "", forwarder: "", share: true,
  });
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));

  const st = me?.st;
  const exporters = st ? Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter") : [];
  const forwarders = st ? Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "forwarder") : [];
  const brokers = st && me ? st.mandates.filter((m) => m.importer === me.org.id && m.state === "active") : [];
  const broker = f.broker || brokers[0]?.broker || "";
  const mandate = brokers.find((m) => m.broker === broker);
  const hsList = f.hs.split(/[\s,;]+/).map((x) => x.replace(/\D/g, "")).filter(Boolean);
  const category: Goods = f.auto ? goodsFor(hsList) : f.category;
  const country = f.exporter === "__new" ? f.newCountry : st?.orgs[f.exporter]?.country ?? "CN";
  const posts = Object.entries(POSTS).filter(([, p]) => p.mode === f.mode);
  const post = POSTS[f.post]?.mode === f.mode ? f.post : posts[0][0];

  const draft: Shipment | null = !me ? null : {
      id: "draft", goods: { en: f.goods, ar: f.goods }, category, mode: f.mode, origin: { country, place: { en: f.place, ar: f.place } }, post,
      etd: new Date(f.etd).toISOString(), eta: new Date(f.eta).toISOString(), importer: me.org.id, exporter: f.exporter, forwarder: f.forwarder || undefined, broker: broker || undefined,
      currency: f.currency, incoterm: f.incoterm, lines: [], refs: { invoice: f.invoice }, checklist: [], docs: [], checks: [], declaration: { state: "not_ready" },
      customs: { shared: false, questions: [], notes: [], views: [] }, events: [], createdAt: "", createdBy: me.org.id,
    };

  if (!me || !st || !draft) return null;
  if (me.org.profile !== "importer") return <Card className="p-8 text-center text-muted">{tx("Shipments are opened by the Kuwaiti importer.", "يفتح المستورد الكويتي الشحنات.")}</Card>;
  const checklist = buildChecklist(draft, st.rules);
  const fromPapers = checklist.filter((i) => st.papers.some((p) => p.org === me.org.id && p.type === i.type) || (i.type === "MANDATE" && mandate)).length;
  const ok = f.goods.trim() && hsList.length && f.invoice.trim() && (f.exporter !== "__new" || (f.newName.trim() && f.newEmail.includes("@")));

  const submit = () => {
    const exporter = f.exporter === "__new" ? inviteOrg(me.actor, f.newName.trim(), f.newCountry, f.newEmail.trim()) : f.exporter;
    const value = Number(f.value) || 25000, packages = Number(f.packages) || 100, kg = Number(f.kg) || 5000;
    const n = hsList.length;
    const lines: Line[] = hsList.map((hs, i) => {
      const share = (x: number) => (i === n - 1 ? x - Math.round(x / n) * (n - 1) : Math.round(x / n));
      const qty = share(packages) * 10, v = share(value);
      return { desc: { en: `${f.goods}${n > 1 ? ` (${i + 1})` : ""}`, ar: `${f.goods}${n > 1 ? ` (${i + 1})` : ""}` }, hs: hs.padEnd(12, "0").slice(0, 12), qty, unit: "pcs", unitPrice: Math.round((v / qty) * 100) / 100, value: Math.round((v / qty) * 100) / 100 * qty, netKg: Math.round(share(kg) * 0.93), grossKg: share(kg), packages: share(packages), origin: country };
    });
    const id = createShipment(me.actor, {
      goods: { en: f.goods.trim(), ar: f.goods.trim() }, category, mode: f.mode, country, place: { en: f.place || (COUNTRY[country]?.en ?? country), ar: f.place || (COUNTRY[country]?.ar ?? country) }, post,
      etd: new Date(f.etd).toISOString(), eta: new Date(f.eta).toISOString(), exporter, forwarder: f.forwarder || undefined, broker: broker || undefined,
      currency: f.currency, incoterm: `${f.incoterm} ${L(POSTS[post].name).split(" ")[0]}`, invoice: f.invoice.trim(), lines, share: f.share && !!mandate?.shareWithCustoms, transportRef: f.transport.trim() || undefined,
    });
    router.push(`/trade/shipment/?id=${id}`);
  };

  return (
    <>
      <PageHeader title={tx("New shipment", "شحنة جديدة")}
        sub={tx("Tell Sila what's coming. The checklist builds itself from Kuwait's document rules, and your company papers fill in automatically.", "أخبر صلة بما سيصل. تُبنى القائمة من قواعد المستندات الكويتية وتُملأ أوراق شركتك تلقائياً.")} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 text-[15px] font-semibold">{tx("Supplier", "المورد")}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={label}>{tx("Exporter", "المصدّر")}</label>
                <select value={f.exporter} onChange={(e) => set({ exporter: e.target.value })} className={field}>
                  {exporters.map((o) => <option key={o.id} value={o.id}>{L(o.short)} · {L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}{o.member ? "" : tx(" (not on Sila yet)", " (غير مسجل بعد)")}</option>)}
                  <option value="__new">{tx("+ Invite a new supplier by e-mail", "+ دعوة مورد جديد بالبريد")}</option>
                </select>
              </div>
              {f.exporter === "__new" && <>
                <div><label className={label}>{tx("Company name", "اسم الشركة")}</label><input value={f.newName} onChange={(e) => set({ newName: e.target.value })} className={field} /></div>
                <div><label className={label}>{tx("Contact e-mail", "بريد التواصل")}</label><input value={f.newEmail} onChange={(e) => set({ newEmail: e.target.value })} className={field} placeholder="export@supplier.com" /></div>
                <div><label className={label}>{tx("Country", "الدولة")}</label>
                  <select value={f.newCountry} onChange={(e) => set({ newCountry: e.target.value })} className={field}>{Object.entries(COUNTRY).filter(([k]) => k !== "KW").map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                <p className="self-end text-[12px] text-muted">{tx("They get a secure link to submit inside Sila, then a pre-filled sign-up.", "يحصلون على رابط آمن للتقديم داخل صلة ثم تسجيل مُعبأ مسبقاً.")}</p>
              </>}
              <div><label className={label}>{tx("Forwarder (optional)", "وكيل الشحن (اختياري)")}</label>
                <select value={f.forwarder} onChange={(e) => set({ forwarder: e.target.value })} className={field}><option value="">{tx("None", "لا يوجد")}</option>{forwarders.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}</select></div>
              <div><label className={label}>{tx("Origin (port, airport or city)", "المنشأ (ميناء أو مطار أو مدينة)")}</label><input value={f.place} onChange={(e) => set({ place: e.target.value })} className={field} placeholder={tx("e.g. Ningbo-Zhoushan", "مثال: نينغبو")} /></div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-[15px] font-semibold">{tx("Goods", "البضائع")}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className={label}>{tx("Description", "الوصف")}</label><input value={f.goods} onChange={(e) => set({ goods: e.target.value })} className={field} placeholder={tx("e.g. LED lamps and fittings", "مثال: مصابيح LED وتركيبات")} /></div>
              <div><label className={label}>{tx("HS codes (12-digit GCC tariff)", "رموز النظام المنسق (12 رقماً)")}</label><input value={f.hs} onChange={(e) => set({ hs: e.target.value })} className={cx(field, "ltr font-mono")} placeholder="940542100000, 853952000000" /></div>
              <div><label className={label}>{tx("Goods type", "نوع البضاعة")}</label>
                <select value={f.auto ? "__auto" : f.category} onChange={(e) => e.target.value === "__auto" ? set({ auto: true }) : set({ auto: false, category: e.target.value as Goods })} className={field}>
                  <option value="__auto">{tx("From the HS codes", "من رموز النظام المنسق")}: {L(GOODS[goodsFor(hsList)].name)}</option>
                  {GOODS_ORDER.map((g) => <option key={g} value={g}>{L(GOODS[g].name)}</option>)}
                </select></div>
              <div><label className={label}>{tx("Approx. value", "القيمة التقريبية")}</label><div className="flex gap-2"><select value={f.currency} onChange={(e) => set({ currency: e.target.value })} className={cx(field, "w-24")}>{["USD", "EUR", "KWD", "SAR", "AED", "INR", "CNY"].map((c) => <option key={c}>{c}</option>)}</select><input value={f.value} onChange={(e) => set({ value: e.target.value })} inputMode="numeric" className={field} placeholder="48 000" /></div></div>
              <div className="grid grid-cols-2 gap-2"><div><label className={label}>{tx("Packages", "الطرود")}</label><input value={f.packages} onChange={(e) => set({ packages: e.target.value })} inputMode="numeric" className={field} /></div><div><label className={label}>{tx("Gross kg", "الوزن القائم")}</label><input value={f.kg} onChange={(e) => set({ kg: e.target.value })} inputMode="numeric" className={field} /></div></div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-[15px] font-semibold">{tx("Transport", "النقل")}</h2>
            <div className="mb-4 flex flex-wrap gap-2">
              {MODES.map(({ k, icon: Icon }) => (
                <button key={k} onClick={() => set({ mode: k })} className={cx("inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[13px] font-medium transition", f.mode === k ? "border-sea-400 bg-white text-navy-800 shadow-[0_8px_24px_-16px_rgb(43_92_158/0.6)]" : "border-line bg-surface-solid/50 text-muted hover:border-line-strong")}>
                  <Icon className="size-4" />{k === "sea" ? tx("Sea", "بحري") : k === "air" ? tx("Air", "جوي") : tx("Land (truck)", "بري (شاحنة)")}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label className={label}>{tx("Arrival post", "منفذ الوصول")}</label><select value={post} onChange={(e) => set({ post: e.target.value })} className={field}>{posts.map(([k, p]) => <option key={k} value={k}>{L(p.name)}{p.pilot ? tx(" · pre-arrival lane", " · مسار ما قبل الوصول") : ""}</option>)}</select></div>
              <div><label className={label}>{tx("Incoterm", "شرط التسليم")}</label><select value={f.incoterm} onChange={(e) => set({ incoterm: e.target.value })} className={field}>{["EXW", "FCA", "FOB", "CFR", "CIF", "CPT", "DAP"].map((c) => <option key={c}>{c}</option>)}</select></div>
              <div><label className={label}>{tx("Ships (ETD)", "الشحن (المغادرة)")}</label><input type="date" min={today} value={f.etd} onChange={(e) => set({ etd: e.target.value })} className={field} /></div>
              <div><label className={label}>{tx("Arrives (ETA)", "الوصول")}</label><input type="date" min={f.etd} value={f.eta} onChange={(e) => set({ eta: e.target.value })} className={field} /></div>
              <div><label className={label}>{tx("Invoice number", "رقم الفاتورة")}</label><input value={f.invoice} onChange={(e) => set({ invoice: e.target.value })} className={cx(field, "ltr font-mono")} placeholder="NEL-INV-2610-121" /></div>
              <div><label className={label}>{f.mode === "sea" ? tx("B/L number (if known)", "رقم البوليصة (إن وُجد)") : f.mode === "air" ? tx("Air waybill (if known)", "البوليصة الجوية (إن وُجدت)") : tx("Road note (if known)", "مستند النقل البري (إن وُجد)")}</label><input value={f.transport} onChange={(e) => set({ transport: e.target.value })} className={cx(field, "ltr font-mono")} /></div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-[15px] font-semibold">{tx("Broker and customs", "المخلّص والجمارك")}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label className={label}>{tx("Customs broker", "المخلّص الجمركي")}</label>
                <select value={broker} onChange={(e) => set({ broker: e.target.value })} className={field}>{brokers.map((m) => <option key={m.broker} value={m.broker}>{L(st.orgs[m.broker].short)}</option>)}{brokers.length === 0 && <option value="">{tx("Appoint a broker in Partners first", "فوّض مخلّصاً من الشركاء أولاً")}</option>}</select></div>
              <label className="flex cursor-pointer items-start gap-3 self-end rounded-xl border border-line bg-surface-solid/50 p-3.5 text-[12.5px] leading-relaxed">
                <input type="checkbox" checked={f.share && !!mandate?.shareWithCustoms} disabled={!mandate?.shareWithCustoms} onChange={(e) => set({ share: e.target.checked })} className="mt-0.5 size-4 accent-[#0e2a4f]" />
                <span>{tx("Share with Kuwait Customs before arrival", "مشاركة مع الجمارك قبل الوصول")}{POSTS[post].pilot && <span className="block text-ok">{tx("Pre-arrival lane: officers can review the file before arrival", "مسار ما قبل الوصول: يمكن لموظفي الجمارك مراجعة الملف قبل الوصول")}</span>}{!mandate?.shareWithCustoms && <span className="block text-faint">{tx("Turn on sharing in the broker appointment", "فعّل المشاركة في تفويض المخلّص")}</span>}</span>
              </label>
            </div>
          </Card>
        </div>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader title={tx("Checklist preview", "معاينة القائمة")} count={checklist.length} sub={tx(`${fromPapers} fill themselves from your company papers and broker appointment`, `${fromPapers} تُملأ من أوراق شركتك وتفويض المخلّص`)} />
            {MILESTONES.map((m) => {
              const items = checklist.filter((i) => i.due === m);
              if (!items.length) return null;
              return (
                <div key={m}>
                  <div className="border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{L(MILESTONE[m].label)}</div>
                  <ul className="divide-y divide-line">
                    {items.map((i) => (
                      <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12.5px]">
                        <span className="min-w-0"><span className="block truncate font-medium">{L(DOC[i.type].name)}</span><span className="block truncate text-[12px] text-muted">{i.owner === me.org.id ? tx("You", "أنت") : <OrgLine org={st.orgs[i.owner]} />}</span></span>
                        <span className={cx("max-w-[45%] shrink-0 truncate text-end text-[12px]", i.layer === "goods" ? "text-sea-600" : "text-faint")}>{i.layer === "goods" ? tx(`for ${L(GOODS[category].name).toLowerCase()}`, `لـ${L(GOODS[category].name)}`) : ""}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            <div className="border-t border-line p-5">
              <button disabled={!ok} onClick={submit} className={cx(btn.primary, "w-full py-2.5")}><FilePlus2 className="size-4" />{tx("Open the file and request documents", "افتح الملف واطلب المستندات")}</button>
              {!ok && <p className="mt-2 text-center text-[12px] text-faint">{tx("Needs a description, HS codes and the invoice number", "يلزم الوصف ورموز النظام المنسق ورقم الفاتورة")}</p>}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
