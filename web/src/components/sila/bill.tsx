"use client";
import { Minus, Plus } from "lucide-react";
import { EBL_RULEBOOK_VERSION } from "@/lib/sila/parties";
import { fmtDate, fmtNum, kwDay } from "@/lib/format";
import { billHint, COUNTRY, POSTS, sellerCarries } from "@/lib/sila/catalog";
import { blDraft, creditBank, originalsHow } from "@/lib/sila/engine";
import type { BlForm, BlKind, Shipment, State } from "@/lib/sila/types";
import type { Bi } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { btn, cx, field, label } from "../ui";
import { useTx } from "./bits";
import { PortPicker } from "./place-picker";
import { onDay } from "./sailing";

/** What each way of issuing means, in a line. */
export function useKinds(pay?: Shipment["payment"], collection?: Shipment["collection"]) {
  const tx = useTx();
  const { L } = useT();
  return {
    ebl: { name: tx("eBL to order", "سند شحن إلكتروني لأمر"), hint: pay === "lc"
      ? tx("Title passes by endorsement in Sila: the shipper to its bank with the credit's documents, between the banks, then the buyer's bank to the buyer.", "تنتقل الملكية بالتظهير في صلة: من الشاحن إلى بنكه مع مستندات الاعتماد، ثم بين البنكين، ثم من بنك المشتري إلى المشتري.")
      : pay === "cad"
        ? collection === "da"
          ? tx("Title passes by endorsement in Sila: the shipper to its bank for collection, then to the collecting bank, which endorses it to the buyer on acceptance of the draft.", "تنتقل الملكية بالتظهير في صلة: من الشاحن إلى بنكه للتحصيل، ثم إلى البنك المحصِّل الذي يظهّرها إلى المشتري عند قبول الكمبيالة.")
          : tx("Title passes by endorsement in Sila: the shipper to its bank for collection, then to the collecting bank, which endorses it to the buyer on payment.", "تنتقل الملكية بالتظهير في صلة: من الشاحن إلى بنكه للتحصيل، ثم إلى البنك المحصِّل الذي يظهّرها إلى المشتري عند الدفع.")
        : tx("Title passes by endorsement in Sila: the shipper holds it until paid, then endorses it to the buyer.", "تنتقل الملكية بالتظهير في صلة: يحتفظ بها الشاحن حتى الدفع ثم يظهّرها إلى المشتري.") },
    swb: { name: tx("Sea waybill", "مستند الشحن البحري غير القابل للتداول"), hint: pay === "lc" || pay === "cad" ? L(billHint("swb", pay)) : tx("No title and no originals: the agent releases to the named consignee. For goods already paid for.", "لا ملكية ولا أصول: يسلّم الوكيل البضاعة إلى المرسل إليه المسمّى. للبضاعة المدفوعة مسبقاً.") },
    paper: { name: tx("Paper bill of lading", "سند شحن ورقي"), hint: tx("Printed for you to sign. The originals travel by courier or through the banks, or are surrendered at origin, tracked in the file.", "تُطبع لتوقّعها، وتنتقل الأصول بالبريد السريع أو عبر البنوك أو تُسلَّم في بلد الشحن، ويتابعها الملف.") },
  } satisfies Record<BlKind, { name: string; hint: string }>;
}

// the originals issued, in words as a bill states them
const COUNT = { en: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"], ar: ["واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"] };

/** The bill of lading as it will be issued: the paper the issuer, the shipper and later the holder see. */
export function BlPaper({ f, st, kind, className }: { f: BlForm; st: State; kind?: BlKind; className?: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const n = (x: number) => fmtNum(x, lang);
  const org = (id: string) => st.orgs[id];
  const party = (id: string, order = false) => {
    const o = org(id);
    if (!o) return "—";
    const country = COUNTRY[o.country] ? L(COUNTRY[o.country]) : "";
    const city = o.city?.en ? L(o.city) : "";
    return `${order ? tx("To the order of ", "لأمر ") : ""}${L(o.name)}${city ? `, ${city}` : ""}${country && !city.includes(country) ? `, ${country}` : ""}`;
  };
  const k = kind ?? f.kind ?? "ebl";
  const title = k === "swb" ? tx("Sea waybill", "مستند الشحن البحري غير القابل للتداول") : f.house ? tx("House bill of lading", "سند شحن فرعي") : tx("Bill of lading", "سند شحن");
  const box = (head: string, body: React.ReactNode, wide = false) => (
    <div className={cx("border-line-strong px-3 py-2", wide && "col-span-2")}><div className="text-[10.5px] font-medium text-muted">{head}</div><div className="mt-0.5 text-[12px] leading-snug text-fg">{body}</div></div>
  );
  const pkgs = f.goods.reduce((a, g) => a + (Number(g.packages) || 0), 0), gross = f.goods.reduce((a, g) => a + (Number(g.grossKg) || 0), 0);
  return (
    <div className={cx("overflow-hidden rounded-xl border border-line-strong bg-white text-fg shadow-[0_10px_30px_-20px_rgb(6_18_42/0.4)]", className)}>
      <div className="flex items-start justify-between gap-3 border-b border-line-strong px-3 py-3">
        <div>
          <div className="text-[15px] font-semibold">{title}</div>
          {/* the bill names its carrier and is signed as carrier: the line's own, or a forwarder's house bill issued as carrier (UCP 600 Art. 14(l), 20(a)(i)) */}
          <div className="text-[12px] text-muted">{L(org(f.issuer)?.name ?? { en: "", ar: "" })}{tx(", as carrier", "، بصفته الناقل")}</div>
        </div>
        <div className="text-end"><div className="text-[10.5px] text-muted">{tx("Number", "الرقم")}</div><div className="ltr font-mono text-[12.5px] font-semibold">{f.number}</div>{f.version > 1 && <div className="text-[10.5px] text-muted">{tx(`Version ${f.version}`, `الإصدار ${f.version}`)}</div>}</div>
      </div>
      <div className="grid grid-cols-2 divide-x divide-y divide-line-strong border-b border-line-strong rtl:divide-x-reverse [&>*]:border-line-strong">
        {box(tx("Shipper", "الشاحن"), party(f.shipper), true)}
        {box(tx("Consignee", "المرسل إليه"), party(f.consignee, f.toOrder && k !== "swb"), true)}
        {box(tx("Notify party", "جهة الإخطار"), party(f.notify), true)}
        {box(tx("Vessel and voyage", "السفينة والرحلة"), <span className="ltr">{[f.vessel, f.voyage].filter(Boolean).join(" · ") || "—"}</span>)}
        {box(tx("Shipped on board", "شُحنت على متن السفينة"), f.onBoard ? fmtDate(f.onBoard, lang) : "—")}
        {box(tx("Expected arrival", "الوصول المتوقع"), f.eta ? fmtDate(f.eta, lang) : "—")}
        {box(tx("Port of loading", "ميناء الشحن"), f.pol || "—")}
        {box(tx("Port of discharge", "ميناء التفريغ"), POSTS[f.pod] ? `${L(POSTS[f.pod].name)}, ${tx("Kuwait", "الكويت")}` : f.pod)}
      </div>
      <div className="border-b border-line-strong px-3 py-2">
        <div className="text-[10.5px] font-medium text-muted">{tx("Containers and seals", "الحاويات والأختام")}</div>
        <div className="ltr mt-0.5 text-start font-mono text-[12px]">{f.containers.length ? f.containers.map((c) => `${c.no} / ${c.seal}`).join(" · ") : <span className="font-sans text-[12px] text-muted">{f.shared ? tx("Part of a shared container", "ضمن حاوية مشتركة") : tx("Not stated yet", "لم تُذكر بعد")}</span>}</div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-[12px]">
          <thead className="border-b border-line-strong text-[10.5px] text-muted"><tr><th className="px-3 py-1.5 text-start font-medium">{tx("Marks", "العلامات")}</th><th className="px-3 py-1.5 text-start font-medium">{tx("Packages and goods", "الطرود والبضاعة")}</th><th className="px-3 py-1.5 text-end font-medium">{tx("Gross kg", "القائم كغ")}</th><th className="px-3 py-1.5 text-end font-medium">m³</th></tr></thead>
          <tbody className="divide-y divide-line">
            {f.goods.map((g, i) => (
              <tr key={i}>
                <td className="px-3 py-1.5 align-top text-muted">{i === 0 ? f.marks : ""}</td>
                <td className="px-3 py-1.5 align-top">{n(Number(g.packages) || 0)} {g.kind} · {g.desc}{g.hs ? <span className="ltr text-muted"> · HS {g.hs}</span> : null}</td>
                <td className="px-3 py-1.5 text-end align-top tabular-nums">{n(Number(g.grossKg) || 0)}</td>
                {/* (a volume not declared is left blank, as the DCSA record leaves it out: never a measurement of 0) */}
                <td className="px-3 py-1.5 text-end align-top tabular-nums">{Number(g.cbm) > 0 ? n(Number(g.cbm)) : ""}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-line-strong font-semibold"><tr><td className="px-3 py-1.5" /><td className="px-3 py-1.5">{tx(`${n(pkgs)} packages`, `الطرود: ${n(pkgs)}`)}</td><td className="px-3 py-1.5 text-end tabular-nums">{n(gross)}</td><td /></tr></tfoot>
        </table>
      </div>
      <div className="grid grid-cols-2 divide-x divide-line-strong border-t border-line-strong rtl:divide-x-reverse">
        {box(tx("Freight", "أجرة الشحن"), f.freight === "prepaid" ? tx("Prepaid", "مدفوعة مقدماً") : tx("Collect", "تُدفع عند الوصول"))}
        {box(tx("Originals", "الأصول"), k === "ebl" ? tx("One electronic original, held in Sila", "أصل إلكتروني واحد محفوظ في صلة") : k === "swb" ? tx("None: non-negotiable", "لا يوجد: غير قابلة للتداول") : f.originals ? tx(`${COUNT.en[f.originals - 1]} (${f.originals})`, `${COUNT.ar[f.originals - 1]} (${f.originals})`) : "—")}
      </div>
      <div className="border-t border-line-strong px-3 py-2 text-[10.5px] leading-relaxed text-muted">
        {k === "ebl" ? tx(`Issued electronically in Sila under Sila's eBL Rulebook, version ${EBL_RULEBOOK_VERSION}. Not valid on paper unless switched to paper by the carrier.`, `صدر إلكترونياً في صلة وفق قواعد صلة لسند الشحن الإلكتروني، الإصدار ${EBL_RULEBOOK_VERSION}، ولا يصح ورقياً ما لم يحوّله الناقل.`)
          : k === "swb" ? tx("Non-negotiable. Goods are delivered to the named consignee without surrender of an original.", "غير قابلة للتداول، وتُسلَّم البضاعة للمرسل إليه المسمّى دون تسليم أصل.")
          : tx("Shipped on board in apparent good order. One original, duly endorsed, to be surrendered for delivery.", "شُحنت على متن السفينة بحالة ظاهرية سليمة، ويُسلَّم أصل واحد مظهّر لاستلام البضاعة.")}
      </div>
    </div>
  );
}

/** The issuer's form: pre-filled from the file; the issuer adds the vessel, containers and seals and checks the rest. */
export function BlFields({ f, set, s, st, readOnly, titleFixed }: { f: BlForm; set: (p: Partial<BlForm>) => void; s: Shipment; st: State; readOnly?: boolean; titleFixed?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  // the issuer says whether the goods have containers of their own or share one: never assumed from a gap
  const shared = f.shared === true;
  const parties = [s.importer, ...(s.broker ? [s.broker] : [])];
  const sec = (title: string, children: React.ReactNode) => (
    <section className="border-t border-line pt-4 first:border-t-0 first:pt-0"><h3 className="mb-3 text-[14px] font-semibold">{title}</h3>{children}</section>
  );
  const inp = (id: string, lab: string, value: string, on: (v: string) => void, opts: { ltr?: boolean; type?: string; disabled?: boolean } = {}) => (
    <div><label className={label} htmlFor={id}>{lab}</label><input id={id} type={opts.type} disabled={readOnly || opts.disabled} value={value} onChange={(e) => on(e.target.value)} className={cx(field, opts.ltr && "ltr")} /></div>
  );
  const place = { CY: tx("Container yard", "ساحة الحاويات"), CFS: tx("Freight station", "محطة الشحن"), SD: tx("Store door", "باب المستودع") };
  const goods = (i: number, p: Partial<BlForm["goods"][number]>) => set({ goods: f.goods.map((g, j) => (j === i ? { ...g, ...p } : g)) });
  // the bill may be made out to the importer, to the shipper's own order (not a sea waybill), or under a credit or a
  // collection to the order of the bank it goes through, as the parties instructed
  const bank = creditBank(st, s);
  const consignees = [s.importer, ...(s.billKind !== "swb" ? [s.exporter] : []), ...(bank ? [bank] : [])];
  // the shipper's invoice (and its packing list, where the invoice doesn't stand for one) came in after the draft was
  // started: their lines, on request
  const fromDocs = readOnly ? [] : blDraft(st, s, f.issuer).goods.filter((g) => g.packages > 0);
  const listed = s.checklist.some((i) => i.type === "PL" && !!i.doc);
  const blank = f.goods.every((g) => !g.packages && !g.grossKg);
  return (
    <fieldset disabled={readOnly} className="space-y-5">
      {sec(tx("Parties", "الأطراف"), (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><span className={label}>{tx("Shipper", "الشاحن")}</span><div className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-[13.5px]">{L(st.orgs[f.shipper]?.name ?? { en: "", ar: "" })}</div></div>
          <div><label className={label} htmlFor="bl-consignee">{tx("Consignee", "المرسل إليه")}</label>
            {titleFixed
              // (an amendment keeps the consignee as issued: shown fixed, as the shipper is)
              ? <div id="bl-consignee" className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-[13.5px]">{L(st.orgs[f.consignee]?.name ?? { en: "", ar: "" })}</div>
              : <select id="bl-consignee" value={f.consignee} onChange={(e) => set({ consignee: e.target.value, ...(e.target.value === s.exporter ? { toOrder: true } : {}) })} className={field}>{consignees.map((id) => <option key={id} value={id}>{id === s.exporter ? tx(`To the shipper's order (${L(st.orgs[id].short)})`, `لأمر الشاحن (${L(st.orgs[id].short)})`) : L(st.orgs[id].name)}{id === bank ? (s.payment === "lc" ? tx(" (the credit's bank)", " (بنك الاعتماد)") : tx(" (the collecting bank)", " (البنك المحصِّل)")) : ""}</option>)}</select>}
            {f.consignee === s.exporter ? <p className="mt-2 text-[12.5px] text-muted">{tx("Endorsed by the shipper through the banks to the importer.", "يظهّرها الشاحن عبر البنوك إلى المستورد.")}</p>
              : <label className="mt-2 flex items-center gap-2 text-[12.5px] text-muted"><input type="checkbox" disabled={titleFixed} checked={f.toOrder} onChange={(e) => set({ toOrder: e.target.checked })} className="size-4 accent-sea-500" />{tx("To the order of the consignee (transferable)", "لأمر المرسل إليه (قابلة للنقل)")}</label>}
            {/* (an amendment of an issued bill keeps its consignee and form: title passes as issued) */}
            {titleFixed && <p className="mt-1 text-[12px] text-muted">{tx("As issued: an amendment keeps the consignee and whether the bill is to order.", "كما صدر: يبقى المرسل إليه، وكون السند لأمر أو اسمياً، في التعديل.")}</p>}
            {f.consignee === bank && s.payment === "cad" && <p className="mt-1 text-[12px] text-muted">{tx("Consign the goods to the collecting bank only with its agreement.", "لا تُرسل البضاعة إلى البنك المحصِّل إلا بموافقته.")}</p>}
          </div>
          <div><label className={label} htmlFor="bl-notify">{tx("Notify party", "جهة الإخطار")}</label>
            <select id="bl-notify" value={f.notify} onChange={(e) => set({ notify: e.target.value })} className={field}>{parties.map((id) => <option key={id} value={id}>{L(st.orgs[id].name)}</option>)}</select></div>
        </div>
      ))}
      {sec(tx("Booking and terms", "الحجز والشروط"), (
        <div className="grid gap-3 sm:grid-cols-2">
          {inp("bl-booking", tx("Booking reference", "رقم الحجز"), f.booking ?? "", (v) => set({ booking: v.toUpperCase() }), { ltr: true })}
          {/* (a row of their own, so "Container yard" shows whole) */}
          <div className="grid grid-cols-2 gap-3 sm:col-span-2">
            <div><label className={label} htmlFor="bl-receipt">{tx("Taken at", "الاستلام في")}</label>
              <select id="bl-receipt" value={f.receipt ?? "CY"} onChange={(e) => set({ receipt: e.target.value as BlForm["receipt"] })} className={field}>{(["CY", "CFS", "SD"] as const).map((k) => <option key={k} value={k}>{place[k]}</option>)}</select></div>
            <div><label className={label} htmlFor="bl-delivery">{tx("Handed over at", "التسليم في")}</label>
              <select id="bl-delivery" value={f.delivery ?? "CY"} onChange={(e) => set({ delivery: e.target.value as BlForm["delivery"] })} className={field}>{(["CY", "CFS", "SD"] as const).map((k) => <option key={k} value={k}>{place[k]}</option>)}</select></div>
          </div>
          <div className="sm:col-span-2"><label className={label} htmlFor="bl-terms">{tx("Terms and conditions, as printed on the bill", "الشروط والأحكام كما تُطبع على سند الشحن")}</label>
            <textarea id="bl-terms" rows={3} disabled={readOnly} value={f.terms ?? ""} onChange={(e) => set({ terms: e.target.value })} className={field} /></div>
        </div>
      ))}
      {sec(tx("Transport", "النقل"), (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2 sm:max-w-[50%] sm:pe-1.5">{inp("bl-number", (f.kind ?? s.billKind) === "swb" ? tx("Sea waybill number", "رقم مستند الشحن البحري") : tx("Bill of lading number", "رقم سند الشحن"), f.number, (v) => set({ number: v.toUpperCase().replace(/\s+/g, "") }), { ltr: true, disabled: !!f.doc })}</div>
          {inp("bl-vessel", tx("Vessel", "السفينة"), f.vessel, (v) => set({ vessel: v }))}
          {inp("bl-voyage", tx("Voyage", "الرحلة"), f.voyage, (v) => set({ voyage: v.toUpperCase() }), { ltr: true })}
          {readOnly ? inp("bl-pol", tx("Port of loading", "ميناء الشحن"), f.pol, () => {})
            : <PortPicker id="bl-pol" label={tx("Port of loading", "ميناء الشحن")} mode="sea" from={s.origin.from ?? s.origin.country} also={s.origin.country} code={f.polCode} name={f.pol}
              onChange={(p) => set({ pol: p?.name ?? "", polCode: p?.code })} />}
          <div><label className={label} htmlFor="bl-pod">{tx("Port of discharge", "ميناء التفريغ")}</label>
            <select id="bl-pod" value={f.pod} onChange={(e) => set({ pod: e.target.value })} className={field}>{Object.entries(POSTS).filter(([, p]) => p.mode === "sea").map(([k, p]) => <option key={k} value={k}>{L(p.name)}</option>)}</select></div>
          {inp("bl-onboard", tx("Shipped on board", "تاريخ الشحن على متن السفينة"), f.onBoard ? kwDay(f.onBoard) : "", (v) => set({ onBoard: v ? onDay(f.onBoard || s.etd, v) : "" }), { type: "date" })}
          {inp("bl-eta", tx("Expected arrival", "الوصول المتوقع"), f.eta ? kwDay(f.eta) : "", (v) => set({ eta: v ? onDay(f.eta || s.eta, v) : "" }), { type: "date" })}
        </div>
      ))}
      {sec(tx("Containers and seals", "الحاويات والأختام"), (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[12.5px] text-muted"><input type="checkbox" checked={shared} onChange={(e) => set({ shared: e.target.checked, containers: e.target.checked ? [] : [{ no: "", seal: "" }] })} className="size-4 accent-sea-500" />{tx("Part of a shared container (consolidated cargo)", "ضمن حاوية مشتركة (شحنة مجمّعة)")}</label>
          {!shared && f.containers.map((c, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2">
              {inp(`bl-c${i}`, i === 0 ? tx("Container number", "رقم الحاوية") : "", c.no, (v) => set({ containers: f.containers.map((x, j) => (j === i ? { ...x, no: v.toUpperCase() } : x)) }), { ltr: true })}
              {inp(`bl-s${i}`, i === 0 ? tx("Seal", "الختم") : "", c.seal, (v) => set({ containers: f.containers.map((x, j) => (j === i ? { ...x, seal: v.toUpperCase() } : x)) }), { ltr: true })}
              <button type="button" aria-label={tx("Remove the container", "أزيلوا الحاوية")} onClick={() => set({ containers: f.containers.filter((_, j) => j !== i) })} className={cx(btn.ghost, "px-2 py-2")}><Minus className="size-4" /></button>
            </div>
          ))}
          {!shared && <button type="button" onClick={() => set({ containers: [...f.containers, { no: "", seal: "" }] })} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}><Plus className="size-4" />{tx("Add a container", "أضيفوا حاوية")}</button>}
        </div>
      ))}
      {sec(tx("Goods", "البضاعة"), (
        <div className="space-y-3">
          {blank && fromDocs.length > 0 && (
            <button type="button" onClick={() => set({ goods: fromDocs })} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{listed ? tx("Fill from the shipper's invoice and packing list", "املؤوا من فاتورة الشاحن وقائمة التعبئة") : tx("Fill from the shipper's invoice", "املؤوا من فاتورة الشاحن")}</button>
          )}
          {f.goods.map((g, i) => (
            <div key={i} className="grid gap-2 rounded-lg border border-line p-3 sm:grid-cols-6">
              <div className="sm:col-span-6">{inp(`bl-g${i}`, tx("Description", "الوصف"), g.desc, (v) => goods(i, { desc: v }))}</div>
              <div className="sm:col-span-2">{inp(`bl-p${i}`, tx("Packages", "الطرود"), String(g.packages), (v) => goods(i, { packages: Number(v.replace(/\D/g, "")) || 0 }), { ltr: true })}</div>
              <div className="sm:col-span-2">{inp(`bl-k${i}`, tx("Kind", "النوع"), g.kind, (v) => goods(i, { kind: v }))}</div>
              <div className="sm:col-span-2">{inp(`bl-h${i}`, tx("HS code", "الرمز"), g.hs, (v) => goods(i, { hs: v.replace(/\D/g, "").slice(0, 6) }), { ltr: true })}</div>
              <div className="sm:col-span-3">{inp(`bl-w${i}`, tx("Gross weight, kg", "الوزن القائم، كغ"), String(g.grossKg), (v) => goods(i, { grossKg: Number(v.replace(/[^\d.]/g, "")) || 0 }), { ltr: true })}</div>
              <div className="sm:col-span-3">{inp(`bl-m${i}`, tx("Volume, m³", "الحجم، م³"), g.cbm > 0 ? String(g.cbm) : "", (v) => goods(i, { cbm: Number(v.replace(/[^\d.]/g, "")) || 0 }), { ltr: true })}</div>
              {f.containers.length > 1 && <div className="sm:col-span-6"><label className={label} htmlFor={`bl-cn${i}`}>{tx("In container", "في الحاوية")}</label>
                <select id={`bl-cn${i}`} value={g.container ?? ""} onChange={(e) => goods(i, { container: e.target.value || undefined })} className={cx(field, "ltr font-mono")}>
                  <option value="">—</option>{f.containers.filter((c) => c.no.trim()).map((c) => <option key={c.no} value={c.no}>{c.no}</option>)}
                </select></div>}
            </div>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            {inp("bl-marks", tx("Marks and numbers", "العلامات والأرقام"), f.marks, (v) => set({ marks: v }))}
            <div><label className={label} htmlFor="bl-freight">{tx("Freight", "أجرة الشحن")}</label>
              <select id="bl-freight" value={f.freight} onChange={(e) => set({ freight: e.target.value as BlForm["freight"] })} className={field}><option value="prepaid">{tx("Prepaid", "مدفوعة مقدماً")}</option><option value="collect">{tx("Collect", "تُدفع عند الوصول")}</option></select>
              {f.freight === "collect" && sellerCarries(s.incoterm)
                ? <p className="mt-1 text-[12px] text-warn">{tx(`Under ${s.incoterm} the seller pays the carriage: freight prepaid`, `بموجب ${s.incoterm} يدفع البائع أجرة النقل: الأجرة مدفوعة مسبقاً`)}</p>
                : <p className="mt-1 text-[12px] text-faint">{tx(`From the terms: ${s.incoterm}`, `من شرط التسليم: ${s.incoterm}`)}</p>}</div>
            {s.billKind !== "ebl" && s.billKind !== "swb" && <OriginalsCount id="bl-orig" disabled={readOnly} value={f.originals} onChange={(v) => set({ originals: v })} />}
          </div>
        </div>
      ))}
    </fieldset>
  );
}

/** How a paper bill's originals travel, as the file has it (actions.ts originalsHow): through the banks under a credit
 * or a collection, else by courier or, as the importer agreed with the supplier, surrendered at origin. */
export const originalsRoute = (s: Shipment): Bi => ({
  bank: { en: "Sent through the banks, under the file's payment terms", ar: "تُرسل عبر البنوك، وفق شروط الدفع في الملف" },
  courier: { en: "Sent by courier, as agreed on the file", ar: "تُرسل بالبريد السريع، كما اتُّفق في الملف" },
  telex: { en: "Surrendered at origin (telex release), as agreed on the file", ar: "تُسلَّم في بلد الشحن (إفراج برقي)، كما اتُّفق في الملف" },
})[originalsHow(s)];

/** The originals issued on paper: one to nine, the full set. */
export function OriginalsCount({ id, value, onChange, disabled }: { id: string; value?: number; onChange: (v?: number) => void; disabled?: boolean }) {
  const tx = useTx();
  return (
    <div><label className={label} htmlFor={id}>{tx("Originals issued", "الأصول الصادرة")}</label>
      <select id={id} disabled={disabled} value={value ?? ""} onChange={(e) => onChange(Number(e.target.value) || undefined)} className={field}>
        <option value="">—</option>{COUNT.en.map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
      </select></div>
  );
}
