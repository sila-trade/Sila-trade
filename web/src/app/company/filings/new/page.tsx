"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Check, CircleAlert, FileCheck2, Info, KeyRound, Pencil, Plus, RefreshCw, Ship, Wallet, X,
} from "lucide-react";
import { submitFiling, useStore, type State } from "@/lib/store";
import { DOC_FACTORY, type Doc, type Ebl, type Filing } from "@/lib/mock";
import { MODE, RISK } from "@/lib/labels";
import { fmtDate, fmtKwd, fmtNum } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Dots, Flag, PageHeader, btn, cx, field, label } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import type { DocContext } from "@/components/doc-viewer";
import { SignDrawer } from "@/components/sign-drawer";
import { HS_HINT, MODE_ICON, PORTS, nameOf, type Mode } from "@/components/company/filing-detail";
import { involvesMe } from "@/components/company/ebl-detail";

// Units charged per pre-clearance filing (mirrors submitFiling in the store).
const FILING_UNITS = 10;
const NOT_EXPORTERS = new Set(["me", "mirqab", "asl", "bank", "wafra"]);
const HS_RE = /^\d{4}\.\d{2}$/;

type Draft = { mode: Mode; port: number; eta: string; transportRef: string; exporter: string; goods: string; hs: string[]; value: string; weight: string; packages: string };
type StepKey = "shipment" | "parties" | "goods" | "docs" | "review";

const bi = (en: string, ar: string): Bi => ({ en, ar });
const STEPS: { key: StepKey; label: Bi; sub: Bi }[] = [
  { key: "shipment", label: bi("Shipment", "الشحنة"), sub: bi("Mode, port, arrival", "الوسيلة والمنفذ والوصول") },
  { key: "parties", label: bi("Parties", "الأطراف"), sub: bi("Exporter and broker", "المصدّر والمخلّص") },
  { key: "goods", label: bi("Goods", "البضاعة"), sub: bi("Tariff, value, weight", "التعرفة والقيمة والوزن") },
  { key: "docs", label: bi("Documents", "المستندات"), sub: bi("The sealed pack", "الحزمة المختومة") },
  { key: "review", label: bi("Review", "المراجعة"), sub: bi("Sign and submit", "التوقيع والتقديم") },
];

const num = (v: string) => Number(v.replace(/[,\s]/g, ""));
const today = () => new Date().toISOString().slice(0, 10);
const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const portIndex = (mode: Mode, en: string) => Math.max(0, PORTS[mode].findIndex((p) => p.name.en.split(" ")[0] === en.split(/[ ,]/)[0]));

const REF: Record<Mode, { label: Bi; ph: string; hint: Bi; ok: (v: string) => boolean }> = {
  sea: { label: bi("Bill of lading number", "رقم بوليصة الشحن"), ph: "ASLU-NGB-2609-4471", hint: bi("Carrier prefix and number, as on the B/L", "بادئة الناقل والرقم كما في البوليصة"), ok: (v) => /^[A-Z]{4}[A-Z0-9-]{4,}$/i.test(v.replace(/\s/g, "")) },
  air: { label: bi("Air waybill number", "رقم بوليصة الشحن الجوي"), ph: "176-44820913", hint: bi("3-digit airline prefix and 8-digit serial", "بادئة الناقل (3 أرقام) ورقم تسلسلي (8 أرقام)"), ok: (v) => /^(AWB\s*)?\d{3}-?\d{8}$/i.test(v.trim()) },
  land: { label: bi("CMR consignment note number", "رقم إرسالية النقل البري CMR"), ph: "SA-2609-7781", hint: bi("As printed on the road consignment note", "كما هو مطبوع على إرسالية النقل"), ok: (v) => /^[A-Z0-9][A-Z0-9 -]{5,}$/i.test(v.trim()) },
};

function fromFiling(f: Filing, lang: "en" | "ar"): Draft {
  return {
    mode: f.mode, port: portIndex(f.mode, f.port.en), eta: f.eta >= today() ? f.eta : inDays(7), transportRef: f.transportRef, exporter: f.exporter,
    goods: f.goods[lang], hs: [...f.hs], value: String(f.valueKwd), weight: String(f.weightKg.invoice), packages: String(f.packages.invoice),
  };
}
function fromEbl(b: Ebl, lang: "en" | "ar"): Draft {
  return {
    mode: "sea", port: portIndex("sea", b.pod.en), eta: inDays(7), transportRef: b.blNo, exporter: b.shipper === "me" ? "" : b.shipper,
    goods: b.goods[lang], hs: [], value: "", weight: String(b.weightKg), packages: String(b.packages),
  };
}
const blank = (): Draft => ({ mode: "sea", port: 0, eta: inDays(7), transportRef: "", exporter: "", goods: "", hs: [], value: "", weight: "", packages: "" });

function errorsFor(step: StepKey, d: Draft, s: State, tx: (en: string, ar: string) => string): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === "shipment") {
    if (!d.eta) e.eta = tx("Enter the expected arrival date.", "أدخلوا موعد الوصول المتوقع.");
    else if (d.eta < today()) e.eta = tx("The arrival date cannot be in the past.", "لا يمكن أن يكون موعد الوصول في الماضي.");
    if (!d.transportRef.trim()) e.ref = tx("Enter the transport document number.", "أدخلوا رقم مستند النقل.");
    else if (!REF[d.mode].ok(d.transportRef)) e.ref = tx(`Check the format, e.g. ${REF[d.mode].ph}`, `تحققوا من الصيغة، مثال: ${REF[d.mode].ph}`);
  }
  if (step === "parties" && !s.companies[d.exporter]) e.exporter = tx("Choose the exporter.", "اختاروا المصدّر.");
  if (step === "goods") {
    if (d.goods.trim().length < 3) e.goods = tx("Describe the goods as on the invoice.", "صفوا البضاعة كما في الفاتورة.");
    if (!d.hs.length) e.hs = tx("Add at least one HS code.", "أضيفوا رمزاً واحداً على الأقل.");
    if (!(num(d.value) > 0)) e.value = tx("Enter the declared value in KWD.", "أدخلوا القيمة المصرح بها بالدينار.");
    if (!(num(d.weight) > 0)) e.weight = tx("Enter the gross weight in kg.", "أدخلوا الوزن الإجمالي بالكيلوغرام.");
    if (!(Number.isInteger(num(d.packages)) && num(d.packages) > 0)) e.packages = tx("Enter a whole number of packages.", "أدخلوا عدداً صحيحاً من الطرود.");
  }
  if (step === "review" && s.units < FILING_UNITS) e.units = tx("Insufficient balance.", "الرصيد غير كافٍ.");
  return e;
}

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-bad"><CircleAlert className="size-3.5 shrink-0" />{msg}</p> : null;
}

// ------------------------------------------------------------------ wizard

function Wizard({ initial, source }: { initial: Draft; source?: { kind: "refile" | "bl"; ref: string } }) {
  const s = useStore();
  const router = useRouter();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const tx = (en: string, a: string) => (ar ? a : en);
  const [d, setD] = useState<Draft>(initial);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [tried, setTried] = useState<Record<string, boolean>>({});
  const [hsInput, setHsInput] = useState("");
  const [hsErr, setHsErr] = useState("");
  const [signing, setSigning] = useState(false);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const key = STEPS[step].key;
  const errs = errorsFor(key, d, s, tx);
  const shown = tried[key] ? errs : {};
  const allValid = (["shipment", "parties", "goods"] as StepKey[]).every((k) => !Object.keys(errorsFor(k, d, s, tx)).length);

  const exporter = s.companies[d.exporter];
  const port = PORTS[d.mode][d.port] ?? PORTS[d.mode][0];
  const ebl = d.mode === "sea" ? s.ebls.find((b) => b.blNo.toUpperCase() === d.transportRef.trim().toUpperCase()) : undefined;
  const value = num(d.value), weight = num(d.weight), packages = num(d.packages);
  const risk: Filing["risk"] = !exporter ? "low" : !exporter.verified ? "high" : value > 50000 ? "medium" : "low";
  const exporters = Object.values(s.companies).filter((c) => !NOT_EXPORTERS.has(c.id));
  const picks = d.mode === "sea" ? s.ebls.filter((b) => involvesMe(b) && /KW/.test(b.pod.en) && !b.state.startsWith("SURRENDER")) : [];
  const ModeIcon = MODE_ICON[d.mode];

  const go = (i: number) => { setStep(i); setReached((r) => Math.max(r, i)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const next = () => {
    setTried((x) => ({ ...x, [key]: true }));
    if (Object.keys(errs).length) return;
    if (step < STEPS.length - 1) go(step + 1);
  };

  const addHs = () => {
    const parts = hsInput.split(/[,;\s]+/).map((p) => p.trim()).filter(Boolean).map((p) => (/^\d{6}$/.test(p) ? `${p.slice(0, 4)}.${p.slice(4)}` : p));
    if (!parts.length) return;
    const bad = parts.find((p) => !HS_RE.test(p));
    if (bad) { setHsErr(tx(`“${bad}” is not a valid HS code. Use ####.## (e.g. 5208.52).`, `«${bad}» ليس رمزاً صحيحاً. استخدموا الصيغة ####.## (مثال 5208.52).`)); return; }
    setD((x) => ({ ...x, hs: Array.from(new Set([...x.hs, ...parts])) }));
    setHsInput("");
    setHsErr("");
  };

  const pickEbl = (b: Ebl) => setD((x) => ({
    ...x, transportRef: b.blNo, port: portIndex("sea", b.pod.en),
    exporter: x.exporter || (b.shipper === "me" ? "" : b.shipper),
    goods: x.goods || b.goods[lang], weight: x.weight || String(b.weightKg), packages: x.packages || String(b.packages),
  }));

  const ref = d.transportRef.trim();
  const transportDoc: Doc = d.mode === "air" ? DOC_FACTORY.awb(ref || "—") : d.mode === "land" ? DOC_FACTORY.cmr(ref || "—") : DOC_FACTORY.blc(ref || "—");
  const pack: Doc[] = [DOC_FACTORY.inv("KW-PAF-DRAFT-INV"), DOC_FACTORY.pl("KW-PAF-DRAFT-PL"), DOC_FACTORY.coo("KW-PAF-DRAFT-COO"), transportDoc];
  const ctx: DocContext = {
    exporter: exporter?.name, importer: s.companies.me.name, goods: d.goods ? { en: d.goods, ar: d.goods } : undefined, hs: d.hs,
    valueKwd: value || undefined, weightKg: weight || undefined, packages: packages || undefined, transportRef: ref || undefined, to: port.name,
    from: ebl?.pol, vessel: ebl?.vessel, containers: ebl?.containers, carrier: ebl ? nameOf(s, ebl.carrier) : undefined, consignee: ebl?.consignee,
  };

  const submit = () => {
    const id = submitFiling({
      exporter: d.exporter, mode: d.mode, port: port.name, eta: d.eta, transportRef: ref, hs: d.hs,
      valueKwd: value, weightKg: weight, packages, goods: d.goods.trim(),
    });
    router.push(`/company/filing/?id=${encodeURIComponent(id)}&new=1`);
  };

  const summary: [string, React.ReactNode][] = [
    [tx("Mode", "الوسيلة"), <span key="m" className="inline-flex items-center gap-1.5"><ModeIcon className="size-3.5 text-faint rtl:-scale-x-100" />{L(MODE[d.mode])}</span>],
    [t("port"), L(port.name)],
    [t("eta"), d.eta ? fmtDate(d.eta, lang) : "—"],
    [tx("Transport ref.", "مرجع النقل"), ref ? <span key="r" className="ltr font-mono text-[12px]">{ref}</span> : "—"],
    [t("exporter"), exporter ? L(exporter.name) : "—"],
    [t("hs"), d.hs.length ? <span key="h" className="ltr font-mono text-[12px]">{d.hs.join(", ")}</span> : "—"],
    [t("value"), value > 0 ? <span key="v" className="ltr tabular-nums">{fmtKwd(value, lang)}</span> : "—"],
    [tx("Gross weight", "الوزن الإجمالي"), weight > 0 ? <span key="w" className="ltr tabular-nums">{fmtNum(weight, lang)} kg</span> : "—"],
    [tx("Packages", "الطرود"), packages > 0 ? <span key="p" className="ltr tabular-nums">{fmtNum(packages, lang)}</span> : "—"],
  ];

  return (
    <>
      <Link href="/company/filings" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Customs pre-clearance", "التخليص المسبق")}</Link>
      <PageHeader icon="filings" eyebrow={tx("Kuwait Customs · pre-arrival declaration", "الجمارك · بيان قبل الوصول")}
        title={ar ? <>بيان <em>تخليص مسبق</em></> : <>New <em>pre-clearance</em> filing</>}
        sub={tx("File before the cargo arrives so Kuwait Customs can review it in advance. Your broker, Al-Mirqab, lodges it on your behalf.", "قدّموا البيان قبل وصول البضاعة لتراجعه الجمارك مسبقاً. يقدّمه مخلّصكم المرقاب نيابة عنكم.")} />

      {source && (
        <Card className="mb-6 overflow-hidden border-info/25">
          <div className="flex flex-wrap items-center gap-3 bg-info-soft/60 px-5 py-3.5 text-[13px]">
            {source.kind === "refile" ? <RefreshCw className="size-4 text-info" /> : <Ship className="size-4 text-info rtl:-scale-x-100" />}
            <span className="min-w-0 flex-1 text-fg">
              {source.kind === "refile"
                ? <>{tx("Refiling from", "إعادة تقديم من")} <span className="ltr font-mono font-semibold">{source.ref}</span>. {tx("Your previous data is filled in — correct what customs flagged, then sign.", "تمت تعبئة بياناتكم السابقة — صححوا ما أشارت إليه الجمارك ثم وقّعوا.")}</>
                : <>{tx("Prefilled from eBL", "معبأ من البوليصة")} <span className="ltr font-mono font-semibold">{source.ref}</span>. {tx("Add the HS codes and declared value.", "أضيفوا رموز النظام المنسق والقيمة المصرح بها.")}</>}
            </span>
          </div>
        </Card>
      )}

      {/* step rail */}
      <nav aria-label={tx("Steps", "الخطوات")} className="mb-6">
        <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {STEPS.map((x, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            const can = i <= reached && i !== step;
            return (
              <li key={x.key} className="min-w-0">
                <button type="button" disabled={!can} onClick={() => go(i)}
                  className={cx("group w-full min-w-0 text-start", can ? "cursor-pointer" : "cursor-default")}>
                  <span className={cx("block h-[3px] rounded-full transition", state === "todo" ? "bg-line" : state === "current" ? "bg-sea-500" : "bg-accent")} />
                  <span className="mt-2.5 flex items-baseline gap-2">
                    <span className={cx("display text-[18px] italic", state === "todo" ? "text-faint" : "text-navy-800")}>({String(i + 1).padStart(2, "0")})</span>
                    <span className={cx("hidden truncate text-[13px] font-semibold sm:inline", state === "todo" ? "text-muted" : "text-fg", can && "group-hover:text-accent-text")}>{L(x.label)}</span>
                    {state === "done" && <Check className="hidden size-3.5 shrink-0 text-ok sm:inline" />}
                  </span>
                  <span className="hidden truncate text-[11.5px] text-faint md:block">{L(x.sub)}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-2 text-[13px] font-semibold text-fg sm:hidden">{L(STEPS[step].label)} <span className="font-normal text-faint">· {L(STEPS[step].sub)}</span></div>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader eyebrow={`${tx("Step", "الخطوة")} ${fmtNum(step + 1, lang)} / ${fmtNum(STEPS.length, lang)}`} title={L(STEPS[step].label)} sub={L(STEPS[step].sub)}
            action={<Dots n={STEPS.length} active={step} className="text-faint" />} />

          <div className="space-y-6 px-5 py-6">
            {key === "shipment" && (
              <>
                <fieldset>
                  <legend className={label}>{tx("Mode of transport", "وسيلة النقل")}</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {(["sea", "air", "land"] as Mode[]).map((m) => {
                      const Icon = MODE_ICON[m];
                      const sel = d.mode === m;
                      return (
                        <label key={m} className={cx("flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition", sel ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : "border-line bg-white/50 hover:border-line-strong")}>
                          <input type="radio" name="mode" className="sr-only" checked={sel} onChange={() => setD((x) => ({ ...x, mode: m, port: 0, transportRef: x.mode === m ? x.transportRef : "" }))} />
                          <span className={cx("grid size-9 shrink-0 place-items-center rounded-xl", sel ? "bg-accent text-white" : "bg-surface-2 text-muted")}><Icon className="size-[18px] rtl:-scale-x-100" /></span>
                          <span className="min-w-0">
                            <span className="block text-[13.5px] font-semibold">{L(MODE[m])}</span>
                            <span className="block text-[11.5px] text-muted">{m === "sea" ? tx("Bill of lading", "بوليصة شحن") : m === "air" ? tx("Air waybill", "بوليصة جوية") : tx("CMR road note", "إرسالية برية")}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className={label}>{t("port")}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {PORTS[d.mode].map((p, i) => {
                      const sel = d.port === i;
                      return (
                        <label key={p.name.en} className={cx("flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition", sel ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : "border-line bg-white/50 hover:border-line-strong")}>
                          <input type="radio" name="port" className="mt-1 accent-[#0e2a4f]" checked={sel} onChange={() => set("port", i)} />
                          <span className="min-w-0">
                            <span className="block text-[13.5px] font-semibold">{L(p.name)}</span>
                            <span className="ltr block text-start font-mono text-[11px] text-faint">{p.code ? `${p.code} · ` : ""}{p.geo}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                  <div>
                    <label className={label} htmlFor="eta">{tx("Expected arrival (ETA)", "موعد الوصول المتوقع")}</label>
                    <input id="eta" type="date" min={today()} value={d.eta} onChange={(e) => set("eta", e.target.value)} className={cx(field, "ltr", shown.eta && "border-bad/60")} />
                    <Err msg={shown.eta} />
                  </div>
                  <div>
                    <label className={label} htmlFor="ref">{L(REF[d.mode].label)}</label>
                    <input id="ref" value={d.transportRef} onChange={(e) => set("transportRef", e.target.value.toUpperCase())} placeholder={REF[d.mode].ph}
                      className={cx(field, "ltr font-mono", shown.ref && "border-bad/60")} autoComplete="off" spellCheck={false} />
                    {shown.ref ? <Err msg={shown.ref} /> : <p className="mt-1.5 text-[11.5px] text-faint">{L(REF[d.mode].hint)}</p>}
                  </div>
                </div>

                {picks.length > 0 && (
                  <div>
                    <div className="eyebrow mb-2 text-faint">{tx("Your eBLs bound for Kuwait", "بوالصكم المتجهة إلى الكويت")}</div>
                    <div className="flex flex-wrap gap-2">
                      {picks.map((b) => {
                        const filed = s.filings.find((f) => f.transportRef === b.blNo && f.status !== "rejected");
                        const sel = ref.toUpperCase() === b.blNo;
                        return (
                          <button key={b.blNo} type="button" disabled={!!filed} onClick={() => pickEbl(b)}
                            className={cx("inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition",
                              sel ? "border-sea-400 bg-accent-soft text-fg" : "border-line bg-white/60 text-muted hover:border-line-strong hover:text-fg", filed && "cursor-not-allowed opacity-50")}>
                            <Ship className="size-3.5 rtl:-scale-x-100" /><span className="ltr font-mono font-semibold">{b.blNo}</span>
                            <span className="text-faint">{filed ? tx("already filed", "مقدَّم مسبقاً") : L(b.goods)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {ebl && (
                  <div className="flex items-start gap-3 rounded-xl border border-line bg-white/60 px-4 py-3 text-[12.5px]">
                    <BadgeCheck className="mt-0.5 size-4 shrink-0 text-mark" />
                    <span className="min-w-0 text-muted">
                      {tx("Linked to eBL", "مرتبط بالبوليصة")} <Link href={`/company/bl/?no=${ebl.blNo}`} className="ltr font-mono font-semibold text-accent-text hover:underline">{ebl.blNo}</Link> · {ebl.vessel} · {L(ebl.pol)} → {L(ebl.pod)}.{" "}
                      {ebl.holder === "me" ? tx("You hold the title document.", "مستند الملكية بحيازتكم.") : tx(`Currently held by ${L(nameOf(s, ebl.holder))}.`, `بحيازة ${L(nameOf(s, ebl.holder))} حالياً.`)}
                    </span>
                  </div>
                )}
              </>
            )}

            {key === "parties" && (
              <>
                <div>
                  <div className={label}>{t("importer")}</div>
                  <div className="flex items-start gap-3 rounded-xl border border-sea-300 bg-accent-soft px-4 py-3">
                    <Flag cc={s.companies.me.country} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold">{L(s.companies.me.name)} <span className="text-[11px] font-medium text-accent-text">({tx("you", "أنتم")})</span></span>
                      <span className="ltr block text-start font-mono text-[11px] text-faint">{s.companies.me.cr}</span>
                    </span>
                    <Badge tone="ok">{tx("Verified", "موثّقة")}</Badge>
                  </div>
                </div>

                <fieldset>
                  <legend className={label}>{t("exporter")}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {exporters.map((c) => {
                      const sel = d.exporter === c.id;
                      return (
                        <label key={c.id} className={cx("flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition", sel ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : "border-line bg-white/50 hover:border-line-strong")}>
                          <input type="radio" name="exporter" className="mt-1 accent-[#0e2a4f]" checked={sel} onChange={() => set("exporter", c.id)} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2"><Flag cc={c.country} /><span className="truncate text-[13px] font-semibold">{L(c.name)}</span></span>
                            <span className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
                              {L(c.kind)}
                              {c.verified ? <Badge tone="ok">{tx("Verified", "موثّق")}</Badge> : <Badge tone="warn">{tx("Unverified", "غير موثّق")}</Badge>}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <Err msg={shown.exporter} />
                  {exporter && !exporter.verified && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl border border-warn/30 bg-warn-soft px-3.5 py-2.5 text-[12.5px] text-warn">
                      <CircleAlert className="mt-0.5 size-4 shrink-0" />
                      {tx("This exporter has not completed verification. The KYB check will be flagged and the filing scored high risk, which usually means a longer review.", "لم يكمل هذا المصدّر التحقق. سيُميَّز فحص التحقق ويُصنَّف البيان مرتفع المخاطر، ما يعني غالباً مراجعة أطول.")}
                    </p>
                  )}
                </fieldset>

                <div>
                  <div className={label}>{tx("Customs broker", "المخلّص الجمركي")}</div>
                  <div className="flex items-start gap-3 rounded-xl border border-line bg-white/60 px-4 py-3">
                    <Flag cc={s.companies.mirqab.country} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold">{L(s.companies.mirqab.name)}</span>
                      <span className="block text-[12px] text-muted">{tx("Lodges the declaration on your behalf under your standing authorisation.", "يقدّم البيان نيابة عنكم بموجب التفويض الدائم.")}</span>
                      <span className="ltr block text-start font-mono text-[11px] text-faint">{s.companies.mirqab.cr}</span>
                    </span>
                    <Badge tone="info">{tx("Authorised", "مفوّض")}</Badge>
                  </div>
                </div>
              </>
            )}

            {key === "goods" && (
              <>
                <div>
                  <label className={label} htmlFor="goods">{tx("Description of goods", "وصف البضاعة")}</label>
                  <input id="goods" value={d.goods} onChange={(e) => set("goods", e.target.value)} className={cx(field, shown.goods && "border-bad/60")}
                    placeholder={tx("e.g. Cotton woven fabrics, printed", "مثال: أقمشة قطنية منسوجة مطبوعة")} />
                  <Err msg={shown.goods} />
                </div>

                <div>
                  <label className={label} htmlFor="hs">{t("hs")}</label>
                  <div className="flex flex-wrap gap-2">
                    <input id="hs" value={hsInput} onChange={(e) => { setHsInput(e.target.value); setHsErr(""); }}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addHs(); } }}
                      placeholder="5208.52" inputMode="decimal" autoComplete="off"
                      className={cx(field, "ltr w-auto min-w-0 flex-1 font-mono", (hsErr || shown.hs) && "border-bad/60")} />
                    <button type="button" onClick={addHs} className={btn.secondary}><Plus className="size-4" />{tx("Add", "إضافة")}</button>
                  </div>
                  {hsErr ? <Err msg={hsErr} /> : shown.hs ? <Err msg={shown.hs} /> : <p className="mt-1.5 text-[11.5px] text-faint">{tx("Six digits as ####.## — press Enter to add. Several can be pasted, separated by commas.", "ستة أرقام بالصيغة ####.## — اضغطوا Enter للإضافة. يمكن لصق عدة رموز مفصولة بفواصل.")}</p>}
                  {d.hs.length > 0 && (
                    <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-white/50">
                      {d.hs.map((h) => (
                        <li key={h} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                          <span className="ltr rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[12px] font-semibold">{h}</span>
                          <span className="min-w-0 flex-1 truncate text-muted">{HS_HINT[h] ? L(HS_HINT[h]) : tx("Validated against the GCC tariff on submission", "يُتحقق منه مقابل التعرفة الخليجية عند التقديم")}</span>
                          <button type="button" onClick={() => set("hs", d.hs.filter((x) => x !== h))} className="rounded-lg p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("Remove", "إزالة")}><X className="size-3.5" /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className={label} htmlFor="value">{t("value")} (KWD)</label>
                    <input id="value" value={d.value} onChange={(e) => set("value", e.target.value)} inputMode="decimal" placeholder="18,420" className={cx(field, "ltr tabular-nums", shown.value && "border-bad/60")} />
                    <Err msg={shown.value} />
                  </div>
                  <div>
                    <label className={label} htmlFor="weight">{tx("Gross weight (kg)", "الوزن الإجمالي (كغ)")}</label>
                    <input id="weight" value={d.weight} onChange={(e) => set("weight", e.target.value)} inputMode="decimal" placeholder="38,420" className={cx(field, "ltr tabular-nums", shown.weight && "border-bad/60")} />
                    <Err msg={shown.weight} />
                  </div>
                  <div>
                    <label className={label} htmlFor="packages">{tx("Packages", "عدد الطرود")}</label>
                    <input id="packages" value={d.packages} onChange={(e) => set("packages", e.target.value)} inputMode="numeric" placeholder="612" className={cx(field, "ltr tabular-nums", shown.packages && "border-bad/60")} />
                    <Err msg={shown.packages} />
                  </div>
                </div>

                {exporter && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white/60 px-4 py-3 text-[12.5px]">
                    <span className="text-muted">{tx("Estimated risk on submission", "المخاطر المتوقعة عند التقديم")}</span>
                    <Badge tone={RISK[risk].tone}>{L(RISK[risk].label)}</Badge>
                    <span className="text-faint">
                      {!exporter.verified ? tx("unverified exporter", "مصدّر غير موثّق") : value > 50000 ? tx("value above KWD 50,000", "قيمة تتجاوز 50,000 د.ك") : tx("verified exporter, standard value", "مصدّر موثّق وقيمة اعتيادية")}
                    </span>
                  </div>
                )}
              </>
            )}

            {key === "docs" && (
              <>
                <p className="text-[13px] leading-relaxed text-muted">
                  {tx("Sila builds the structured pack from what you entered and seals each document with a sha256 fingerprint. The exporter's originals are matched against it when they arrive. Select a document to preview it.", "تبني صلة الحزمة المنظمة من بياناتكم وتختم كل مستند ببصمة sha256، وتُطابق أصول المصدّر معها عند وصولها. اختاروا مستنداً لعرضه.")}
                </p>
                <div className="overflow-hidden rounded-xl border border-line bg-white/40">
                  <DocList docs={pack} context={ctx} />
                </div>
                <ul className="grid gap-2 text-[12.5px] sm:grid-cols-3">
                  {[
                    [tx("Weights agree", "الأوزان متطابقة"), `${fmtNum(weight || 0, lang)} kg`],
                    [tx("Packages agree", "الطرود متطابقة"), fmtNum(packages || 0, lang)],
                    [tx("HS lines", "بنود التعرفة"), fmtNum(d.hs.length, lang)],
                  ].map(([k, v]) => (
                    <li key={k} className="flex items-center gap-2 rounded-xl border border-line bg-white/50 px-3.5 py-2.5">
                      <FileCheck2 className="size-4 shrink-0 text-ok" />
                      <span className="min-w-0 flex-1 text-muted">{k}</span>
                      <span className="ltr font-semibold tabular-nums text-fg">{v}</span>
                    </li>
                  ))}
                </ul>
                <p className="flex items-start gap-2 text-[12px] text-faint">
                  <Info className="mt-0.5 size-3.5 shrink-0" />
                  {tx("Customs may request corrected or additional documents during review; you will answer from the filing page.", "قد تطلب الجمارك مستندات مصححة أو إضافية أثناء المراجعة؛ وتردون عليها من صفحة البيان.")}
                </p>
              </>
            )}

            {key === "review" && (
              <>
                {([
                  { k: 0, title: tx("Shipment", "الشحنة"), rows: summary.slice(0, 4) },
                  { k: 1, title: tx("Parties", "الأطراف"), rows: [[t("importer"), L(s.companies.me.name)], [t("exporter"), exporter ? L(exporter.name) : "—"], [tx("Customs broker", "المخلّص الجمركي"), L(s.companies.mirqab.name)]] as [string, React.ReactNode][] },
                  { k: 2, title: tx("Goods", "البضاعة"), rows: [[tx("Description", "الوصف"), d.goods || "—"] as [string, React.ReactNode], ...summary.slice(5)] },
                  { k: 3, title: t("documents"), rows: pack.map((p) => [L(p.name), <span key={p.code} className="ltr font-mono text-[11.5px]">{p.code}</span>]) as [string, React.ReactNode][] },
                ]).map((sec) => (
                  <section key={sec.k} className="overflow-hidden rounded-xl border border-line bg-white/50">
                    <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
                      <span className="eyebrow text-faint">{sec.title}</span>
                      <button type="button" onClick={() => go(sec.k)} className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent-text hover:text-navy-800"><Pencil className="size-3" />{tx("Edit", "تعديل")}</button>
                    </div>
                    <dl className="divide-y divide-line text-[13px]">
                      {sec.rows.map(([k, v], i) => (
                        <div key={i} className="flex items-start justify-between gap-4 px-4 py-2.5">
                          <dt className="shrink-0 text-muted">{k}</dt>
                          <dd className="min-w-0 text-end font-medium text-fg">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white/60 px-4 py-3 text-[12.5px]">
                  <span className="inline-flex items-center gap-1.5 text-muted"><Wallet className="size-4 text-faint" />{tx("Filing fee", "رسوم البيان")} <b className="ltr font-semibold tabular-nums text-fg">{fmtNum(FILING_UNITS, lang)}</b> {t("units")}</span>
                  {s.units < FILING_UNITS
                    ? <Link href="/company/billing" className="font-semibold text-bad hover:underline">{tx("Insufficient balance — buy units", "الرصيد غير كافٍ — شراء وحدات")}</Link>
                    : <span className="text-muted">{tx("Balance after", "الرصيد بعد")} <span className="ltr tabular-nums">{fmtNum(s.units - FILING_UNITS, lang)}</span></span>}
                </div>
                <p className="text-[12px] leading-relaxed text-faint">
                  {tx("By signing you declare that the particulars are true and complete, and authorise Al-Mirqab Customs Brokerage to lodge this declaration with Kuwait Customs.", "بالتوقيع تقرّون بأن البيانات صحيحة وكاملة، وتفوّضون المرقاب للتخليص الجمركي بتقديم هذا البيان للجمارك.")}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-4">
            <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{t("back")}</button>
            {key === "review" ? (
              <button type="button" onClick={() => { setTried((x) => ({ ...x, review: true })); if (allValid && s.units >= FILING_UNITS) setSigning(true); }}
                disabled={!allValid || s.units < FILING_UNITS} className={btn.primary}>
                <KeyRound className="size-4" />{tx("Sign & submit to customs", "توقيع وتقديم للجمارك")}
              </button>
            ) : (
              <button type="button" onClick={next} className={btn.primary}>{t("next")}<ArrowRight className="size-4 rtl:-scale-x-100" /></button>
            )}
          </div>
        </Card>

        {/* live summary */}
        <aside className="hidden min-w-0 lg:block">
          <Card className="sticky top-6">
            <CardHeader eyebrow={tx("Draft", "مسودة")} title={tx("Filing summary", "ملخص البيان")} />
            <dl className="divide-y divide-line text-[13px]">
              {summary.map(([k, v], i) => (
                <div key={i} className="flex items-start justify-between gap-4 px-5 py-2.5">
                  <dt className="shrink-0 text-muted">{k}</dt>
                  <dd className="min-w-0 break-words text-end font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="space-y-2 border-t border-line px-5 py-4 text-[12.5px]">
              <div className="flex items-center justify-between gap-3"><span className="text-muted">{tx("Estimated risk", "المخاطر المتوقعة")}</span>{exporter ? <Badge tone={RISK[risk].tone}>{L(RISK[risk].label)}</Badge> : <span className="text-faint">—</span>}</div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted">{tx("Fee", "الرسوم")}</span><span className="ltr tabular-nums">{fmtNum(FILING_UNITS, lang)} {t("units")}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted">{tx("Balance", "الرصيد")}</span><span className="ltr tabular-nums">{fmtNum(s.units, lang)} {t("units")}</span></div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[11px] text-faint">
              <span>{L(port.name)}</span>
              <span className="ltr font-mono">{port.geo}</span>
            </div>
          </Card>
        </aside>
      </div>

      <SignDrawer open={signing} onClose={() => setSigning(false)} onSigned={submit}
        title={tx("Submit pre-arrival filing to Kuwait Customs", "تقديم بيان قبل الوصول للجمارك")}
        confirmLabel={tx("Sign & submit", "توقيع وتقديم")}
        fields={[
          { label: tx("Authority", "الجهة"), value: tx("Kuwait Customs · General Administration", "الإدارة العامة للجمارك") },
          { label: t("importer"), value: L(s.companies.me.name) },
          { label: t("exporter"), value: exporter ? L(exporter.name) : "—" },
          { label: tx("Broker", "المخلّص"), value: L(s.companies.mirqab.name) },
          { label: t("port"), value: `${L(port.name)} · ${L(MODE[d.mode])}` },
          { label: t("eta"), value: d.eta ? fmtDate(d.eta, lang) : "—" },
          { label: tx("Transport ref.", "مرجع النقل"), value: ref, mono: true },
          { label: t("hs"), value: d.hs.join(", "), mono: true },
          { label: t("value"), value: fmtKwd(value || 0, lang) },
          { label: tx("Weight / packages", "الوزن / الطرود"), value: `${fmtNum(weight || 0, lang)} kg · ${fmtNum(packages || 0, lang)}` },
          { label: tx("Fee", "الرسوم"), value: `${fmtNum(FILING_UNITS, lang)} ${t("units")}` },
        ]} />
    </>
  );
}

// ------------------------------------------------------------------ page

function Inner() {
  const q = useSearchParams();
  const s = useStore();
  const { lang } = useT();
  const from = q.get("from");
  const bl = q.get("bl");
  const src = from ? s.filings.find((f) => f.id === from && f.importer === "me") : undefined;
  const ebl = !src && bl ? s.ebls.find((b) => b.blNo === bl) : undefined;
  // Keyed on the source so the wizard re-initialises once the persisted store (with runtime filings) loads.
  const k = src ? `f:${src.id}` : ebl ? `b:${ebl.blNo}` : "blank";
  const initial = src ? fromFiling(src, lang) : ebl ? fromEbl(ebl, lang) : blank();
  const source = src ? { kind: "refile" as const, ref: src.id } : ebl ? { kind: "bl" as const, ref: ebl.blNo } : undefined;
  return <Wizard key={k} initial={initial} source={source} />;
}

export default function NewFiling() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface-2" aria-hidden />}>
      <Inner />
    </Suspense>
  );
}
