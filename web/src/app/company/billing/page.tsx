"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CreditCard, Download, Loader2, Lock, ShieldCheck } from "lucide-react";
import { buyUnits, useStore } from "@/lib/store";
import { fakeHash } from "@/lib/mock";
import { fmtDate, fmtKwd, fmtNum, short } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Icon3D, Modal, PageHeader, Stat, Td, Th, btn, cx, field, label } from "@/components/ui";
import { PRICE_LIST } from "@/components/company/envelope-detail";

const KWD_PER_UNIT = 0.3;
const PACKS = [
  { units: 250, kwd: 75, save: 0 },
  { units: 500, kwd: 145, save: 3 },
  { units: 1000, kwd: 280, save: 7 },
  { units: 2500, kwd: 675, save: 10 },
];
const BANKS = ["Bank Al-Sharq (demo)", "Gulf Commercial Bank (demo)", "Kuwait Islamic Bank (demo)", "Arabian Gulf Bank (demo)"];

type Phase = "choose" | "knet" | "processing" | "done";

function KnetModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore();
  const { t, lang } = useT();
  const ar = lang === "ar";
  const [phase, setPhase] = useState<Phase>("choose");
  const [pack, setPack] = useState(1);
  const [bank, setBank] = useState(BANKS[0]);
  const [card, setCard] = useState("");
  const [mm, setMm] = useState("");
  const [yy, setYy] = useState("");
  const [pin, setPin] = useState("");
  const [ref, setRef] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const p = PACKS[pack];
  const cardOk = card.replace(/\D/g, "").length >= 16;
  const expOk = /^(0[1-9]|1[0-2])$/.test(mm) && /^\d{2}$/.test(yy);
  const pinOk = /^\d{4}$/.test(pin);

  const reset = () => { setPhase("choose"); setCard(""); setMm(""); setYy(""); setPin(""); setRef(""); };
  const close = () => { if (phase === "processing") return; onClose(); setTimeout(reset, 200); };

  const pay = () => {
    setPhase("processing");
    timer.current = setTimeout(() => {
      buyUnits(p.units);
      setRef(`KNET-${Date.now().toString().slice(-10)}`);
      setPhase("done");
    }, 1800);
  };

  const title = phase === "done" ? (ar ? "تمت عملية الشراء" : "Purchase complete") : phase === "choose" ? (ar ? "شراء وحدات" : "Buy units") : (ar ? "الدفع عبر كي نت" : "Pay with KNET");

  return (
    <Modal open={open} onClose={close} title={title}
      footer={
        phase === "choose" ? (<>
          <button onClick={close} className={btn.ghost}>{t("cancel")}</button>
          <button onClick={() => setPhase("knet")} className={btn.primary}>{ar ? "متابعة إلى كي نت" : "Continue to KNET"} · <span className="ltr">{fmtKwd(p.kwd, lang)}</span></button>
        </>) : phase === "knet" ? (<>
          <button onClick={() => setPhase("choose")} className={btn.ghost}>{t("back")}</button>
          <button onClick={pay} disabled={!cardOk || !expOk || !pinOk} className={btn.primary}><Lock className="size-4" />{ar ? "ادفع" : "Pay"} <span className="ltr">{fmtKwd(p.kwd, lang)}</span></button>
        </>) : phase === "done" ? (
          <button onClick={close} className={btn.primary}>{t("close")}</button>
        ) : undefined
      }>
      {phase === "choose" && (
        <div>
          <p className="text-[13px] text-muted">{ar ? "تُستخدم الوحدات لإرسال المظاريف ونقل البوالص وتقديم البيانات الجمركية. لا تنتهي صلاحيتها." : "Units pay for envelopes, eBL transfers and customs filings. They never expire."}</p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {PACKS.map((x, i) => (
              <label key={x.units} className={cx("relative flex cursor-pointer flex-col rounded-xl border p-4 transition", pack === i ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : "border-line hover:border-line-strong")}>
                <input type="radio" name="pack" checked={pack === i} onChange={() => setPack(i)} className="sr-only" />
                {x.save > 0 && <span className="absolute end-3 top-3"><Badge tone="ok">−{fmtNum(x.save, lang)}%</Badge></span>}
                <span className="display text-[30px] leading-none tabular-nums">{fmtNum(x.units, lang)}</span>
                <span className="mt-1 text-[12px] text-muted">{t("units")}</span>
                <span className="ltr mt-3 text-[14px] font-semibold text-fg">{fmtKwd(x.kwd, lang)}</span>
              </label>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3 text-[12.5px]">
            <span className="text-muted">{ar ? "الرصيد بعد الشراء" : "Balance after purchase"}</span>
            <span className="font-semibold tabular-nums">{fmtNum(s.units + p.units, lang)} {t("units")}</span>
          </div>
        </div>
      )}

      {phase === "knet" && (
        <div>
          <div className="mb-4 flex items-center justify-between rounded-xl border border-line bg-white/60 px-4 py-3">
            <div>
              <div className="eyebrow text-faint">{ar ? "التاجر" : "Merchant"}</div>
              <div className="text-[13px] font-semibold">{ar ? "شبكة صلة التجارية (تاجر تجريبي)" : "Sila Trade Network (test merchant)"}</div>
            </div>
            <div className="text-end">
              <div className="eyebrow text-faint">{ar ? "المبلغ" : "Amount"}</div>
              <div className="ltr text-[15px] font-semibold">{fmtKwd(p.kwd, lang)}</div>
            </div>
          </div>
          <div className="grid gap-4">
            <div>
              <label htmlFor="k-bank" className={label}>{ar ? "اختر البنك" : "Select your bank"}</label>
              <select id="k-bank" value={bank} onChange={(e) => setBank(e.target.value)} className={field}>{BANKS.map((b) => <option key={b}>{b}</option>)}</select>
            </div>
            <div>
              <label htmlFor="k-card" className={label}>{ar ? "رقم البطاقة" : "Card number"}</label>
              <input id="k-card" inputMode="numeric" autoComplete="off" value={card} maxLength={19}
                onChange={(e) => setCard(e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "))}
                className={cx(field, "ltr font-mono tracking-wider")} placeholder="0000 0000 0000 0000" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label htmlFor="k-mm" className={label}>{ar ? "الشهر" : "Month"}</label><input id="k-mm" inputMode="numeric" value={mm} maxLength={2} onChange={(e) => setMm(e.target.value.replace(/\D/g, ""))} className={cx(field, "ltr font-mono")} placeholder="MM" /></div>
              <div><label htmlFor="k-yy" className={label}>{ar ? "السنة" : "Year"}</label><input id="k-yy" inputMode="numeric" value={yy} maxLength={2} onChange={(e) => setYy(e.target.value.replace(/\D/g, ""))} className={cx(field, "ltr font-mono")} placeholder="YY" /></div>
              <div><label htmlFor="k-pin" className={label}>PIN</label><input id="k-pin" type="password" inputMode="numeric" value={pin} maxLength={4} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} className={cx(field, "ltr font-mono")} placeholder="••••" /></div>
            </div>
            <p className="flex items-center gap-1.5 text-[11.5px] text-faint"><ShieldCheck className="size-3.5" />{ar ? "بيئة تجريبية — لا يتم خصم أي مبلغ. أي رقم من 16 خانة يعمل." : "Sandbox — nothing is charged. Any 16-digit number works."}</p>
          </div>
        </div>
      )}

      {phase === "processing" && (
        <div className="py-10 text-center">
          <Loader2 className="mx-auto size-8 animate-spin text-sea-500" />
          <div className="mt-4 text-[14px] font-semibold">{ar ? "جارٍ التواصل مع كي نت…" : "Contacting KNET…"}</div>
          <p className="mt-1 text-[12.5px] text-muted">{ar ? "لا تغلق هذه النافذة." : "Please keep this window open."}</p>
        </div>
      )}

      {phase === "done" && (
        <div className="py-2 text-center">
          <CheckCircle2 className="mx-auto size-11 text-ok" />
          <div className="mt-3 text-[16px] font-semibold">{ar ? `أضيفت ${fmtNum(p.units, lang)} وحدة إلى رصيدكم` : `${fmtNum(p.units, lang)} units added to your balance`}</div>
          <dl className="mx-auto mt-5 max-w-sm divide-y divide-line rounded-xl border border-line text-start text-[12.5px]">
            {[
              [ar ? "المرجع" : "Reference", <span key="r" className="ltr font-mono">{ref}</span>],
              [ar ? "المبلغ" : "Amount", <span key="a" className="ltr">{fmtKwd(p.kwd, lang)}</span>],
              [ar ? "البنك" : "Bank", bank],
              [ar ? "البطاقة" : "Card", <span key="c" className="ltr font-mono">•••• {card.replace(/\D/g, "").slice(-4)}</span>],
              [ar ? "الرصيد الجديد" : "New balance", <span key="b" className="font-semibold tabular-nums">{fmtNum(s.units, lang)} {t("units")}</span>],
            ].map(([k, v], i) => (
              <div key={i} className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
        </div>
      )}
    </Modal>
  );
}

export default function Billing() {
  const s = useStore();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const [open, setOpen] = useState(false);
  const [now] = useState(() => Date.now());

  const since = now - 30 * 864e5;
  const recent = s.unitLog.filter((u) => new Date(u.at).getTime() >= since);
  const spent = recent.filter((u) => u.amount < 0).reduce((n, u) => n - u.amount, 0);
  const bought = recent.filter((u) => u.amount > 0).reduce((n, u) => n + u.amount, 0);

  // running balance after each movement (log is newest first)
  const rows = s.unitLog.map((u, i) => ({ ...u, after: s.units - s.unitLog.slice(0, i).reduce((n, x) => n + x.amount, 0) }));

  const exportCsv = () => {
    const lines = [["date", "description", "units", "balance_after"], ...rows.map((r) => [r.at, r.text.en, String(r.amount), String(r.after)])];
    const csv = lines.map((l) => l.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `sila-units-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <>
      <PageHeader
        eyebrow={ar ? "المؤسسة / الفوترة" : "Organisation / billing"}
        icon="billing"
        title={ar ? <>الوحدات <em>والفوترة</em></> : <>Units <em>&amp; billing</em></>}
        sub={ar ? "رصيد مسبق الدفع بالوحدات. كل خصم مرتبط بإجراء موقّع في سجل الأدلة." : "A prepaid balance in units. Every charge is tied to a signed action in the evidence ledger."}
        actions={<button onClick={() => setOpen(true)} className={btn.primary}><CreditCard className="size-4" />{ar ? "شراء وحدات عبر كي نت" : "Buy units with KNET"}</button>}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Stat icon="billing" label={ar ? "الرصيد المتاح" : "Available balance"} value={fmtNum(s.units, lang)} tone={s.units < 100 ? "bad" : "ok"} hint={<span className="ltr">≈ {fmtKwd(s.units * KWD_PER_UNIT, lang)}</span>} />
        <Stat label={ar ? "المستخدم (30 يوماً)" : "Spent (30 days)"} value={fmtNum(spent, lang)} hint={`${fmtNum(recent.filter((u) => u.amount < 0).length, lang)} ${ar ? "عمليات" : "charges"}`} />
        <Stat label={ar ? "المشتريات (30 يوماً)" : "Purchased (30 days)"} value={fmtNum(bought, lang)} tone="info" hint={ar ? "عبر كي نت" : "via KNET"} />
        <Stat label={ar ? "الخطة" : "Plan"} value={ar ? "قياسية" : "Standard"} hint={ar ? `${fmtNum(4, lang)} مستخدمين · بدون رسوم شهرية` : "4 seats · no monthly fee"} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader eyebrow={t("evidence")} title={ar ? "سجل الوحدات" : "Units ledger"} sub={ar ? "الأحدث أولاً، مع الرصيد بعد كل حركة." : "Newest first, with the balance after each movement."}
            action={<button onClick={exportCsv} className={btn.ghost}><Download className="size-4" />CSV</button>} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="border-b border-line"><tr>
                <Th className="ps-5">{t("date")}</Th><Th>{ar ? "الوصف" : "Description"}</Th><Th className="text-end">{t("units")}</Th><Th className="pe-5 text-end">{ar ? "الرصيد" : "Balance"}</Th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((r, i) => (
                  <tr key={i}>
                    <Td className="ps-5 whitespace-nowrap text-muted">{fmtDate(r.at, lang, true)}</Td>
                    <Td>
                      <div className="font-medium text-fg">{L(r.text)}</div>
                      <div className="ltr text-[11px] text-faint">{short(fakeHash(r.at + r.text.en))}</div>
                    </Td>
                    <Td className={cx("text-end font-semibold tabular-nums", r.amount > 0 ? "text-ok" : "text-fg")}><span className="ltr">{r.amount > 0 ? `+${fmtNum(r.amount, lang)}` : fmtNum(r.amount, lang)}</span></Td>
                    <Td className="pe-5 text-end tabular-nums text-muted">{fmtNum(r.after, lang)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader eyebrow={ar ? "الأسعار" : "Pricing"} title={ar ? "قائمة الأسعار" : "Price list"} sub={ar ? "وحدة واحدة = 0.300 د.ك" : "1 unit = KWD 0.300"} />
            <ul className="divide-y divide-line">
              {PRICE_LIST.map((p) => (
                <li key={p.key} className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-fg">{L(p.label)}</div>
                    <div className="mt-0.5 text-[12px] leading-snug text-muted">{L(p.sub)}</div>
                    {p.codes.length > 0 && <div className="mt-1.5 flex flex-wrap gap-1">{p.codes.map((c) => <span key={c} className="ltr rounded-md bg-surface-2 px-1.5 py-px font-mono text-[10.5px] font-semibold text-muted">{c}</span>)}</div>}
                  </div>
                  <div className="shrink-0 text-end">
                    <div className="display text-[24px] leading-none tabular-nums">{fmtNum(p.units, lang)}</div>
                    <div className="mt-1 text-[11px] text-faint">{t("units")}</div>
                  </div>
                </li>
              ))}
              <li className="flex items-start justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0"><div className="text-[13px] font-medium text-fg">{ar ? "الاستلام والقبول والتحقق" : "Receiving, accepting and verifying"}</div><div className="mt-0.5 text-[12px] text-muted">{ar ? "مجاني دائماً" : "Always free"}</div></div>
                <div className="display shrink-0 text-[24px] leading-none">0</div>
              </li>
            </ul>
          </Card>
          <Card className="p-5">
            <div className="flex items-start gap-4">
              <Icon3D name="billing" className="size-14 shrink-0" />
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold">{ar ? "الدفع عبر كي نت" : "Pay with KNET"}</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{ar ? "عبر مزود دفع مرخّص في الكويت. تصدر فاتورة إلكترونية لكل عملية شراء." : "Through a licensed Kuwaiti payment provider. An e-invoice is issued for every purchase."}</p>
                <button onClick={() => setOpen(true)} className={cx(btn.secondary, "mt-3")}>{ar ? "شراء وحدات" : "Buy units"}</button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <KnetModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
