"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRightLeft, FileSignature, PackageCheck, PencilRuler, Printer } from "lucide-react";
import { EBLS, COMPANIES, type Ebl } from "@/lib/mock";
import { EBL_STATE } from "@/lib/labels";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, btn, cx } from "@/components/ui";
import { SignDrawer } from "@/components/sign-drawer";

type Act = "transfer" | "endorse" | "surrender" | "amend" | "paper";

export function EblDetail({ bl }: { bl: string }) {
  const { t, L, lang } = useT();
  const [ebl, setEbl] = useState<Ebl | undefined>(EBLS.find((e) => e.blNo === bl));
  const [act, setAct] = useState<Act | null>(null);
  const [target, setTarget] = useState("bank");
  if (!ebl) return <p className="text-sm text-muted">Not found.</p>;

  const mine = ebl.holder === "me" && ebl.state === "ISSUED";
  const steps: { key: string; en: string; ar: string; done: boolean }[] = [
    { key: "i", en: "Issued by carrier", ar: "إصدار من الناقل", done: true },
    { key: "t", en: "Transferred / endorsed", ar: "نقل / تظهير", done: true },
    { key: "s", en: "Surrender requested", ar: "طلب التسليم", done: ebl.state !== "ISSUED" },
    { key: "d", en: "Delivered", ar: "تم الإفراج", done: ebl.state === "SURRENDER_FOR_DELIVERY_ACCEPTED" },
  ];

  const ACTS: Record<Act, { en: string; ar: string; icon: typeof ArrowRightLeft }> = {
    transfer: { en: "Transfer possession", ar: "نقل الحيازة", icon: ArrowRightLeft },
    endorse: { en: "Endorse to order of…", ar: "تظهير لأمر…", icon: FileSignature },
    surrender: { en: "Surrender for delivery", ar: "تسليم للإفراج عن البضاعة", icon: PackageCheck },
    amend: { en: "Request amendment", ar: "طلب تعديل", icon: PencilRuler },
    paper: { en: "Switch to paper", ar: "التحويل إلى ورقي", icon: Printer },
  };

  const onSigned = () => {
    if (!act) return;
    if (act === "surrender") setEbl({ ...ebl, state: "SURRENDER_FOR_DELIVERY_REQUESTED", holder: ebl.carrier });
    else if (act === "transfer" || act === "endorse") setEbl({ ...ebl, holder: target, consignee: act === "endorse" ? { en: `To order of ${COMPANIES[target].name.en}`, ar: `لأمر ${COMPANIES[target].name.ar}` } : ebl.consignee });
    else if (act === "amend") setEbl({ ...ebl, state: "AMENDMENT_REQUESTED" });
    else setEbl({ ...ebl, state: "SWITCHED_TO_PAPER" });
  };

  const facts = [
    [t("shipper"), L(COMPANIES[ebl.shipper].name)],
    [t("consignee"), L(ebl.consignee)],
    [t("carrier"), L(COMPANIES[ebl.carrier].name)],
    [t("vessel"), ebl.vessel],
    [t("route"), `${L(ebl.pol)} ${lang === "ar" ? "←" : "→"} ${L(ebl.pod)}`],
    [lang === "ar" ? "البضاعة" : "Goods", L(ebl.goods)],
    [lang === "ar" ? "نوع التظهير" : "Endorsement", ebl.endorsement === "TO_ORDER" ? (lang === "ar" ? "لأمر (قابلة للتداول)" : "To order (negotiable)") : ebl.endorsement === "STRAIGHT" ? (lang === "ar" ? "باسم محدد" : "Straight") : (lang === "ar" ? "لحاملها" : "Bearer")],
    [lang === "ar" ? "تاريخ الإصدار" : "Issued", fmtDate(ebl.issued, lang)],
  ];

  return (
    <>
      <Link href="/company/ebl" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4 rtl:rotate-180" />{t("navEbl")}</Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs text-muted">{lang === "ar" ? "بوليصة شحن إلكترونية · DCSA 3.0" : "Electronic bill of lading · DCSA 3.0"}</div>
          <h1 className="ltr mt-1 text-start font-mono text-2xl font-semibold">{ebl.blNo}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Badge tone={EBL_STATE[ebl.state].tone}>{L(EBL_STATE[ebl.state].label)}</Badge>
            <span className="text-muted">{t("holder")}: <b className="font-medium text-ink">{ebl.holder === "me" ? (lang === "ar" ? "أنتم" : "You") : L(COMPANIES[ebl.holder].name)}</b></span>
          </div>
        </div>
        <button className={btn.secondary}><Printer className="size-4" />{t("download")}</button>
      </div>

      <Card className="mb-6 p-5">
        <ol className="grid gap-4 sm:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.key} className="flex items-center gap-3">
              <span className={cx("grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold", s.done ? "bg-violet-600 text-white" : "bg-canvas text-muted ring-1 ring-line")}>{i + 1}</span>
              <span className={cx("text-sm", s.done ? "font-medium" : "text-muted")}>{s[lang]}</span>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title={lang === "ar" ? "بيانات البوليصة" : "Bill of lading details"} />
          <dl className="grid gap-x-6 sm:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k} className="border-b border-line px-5 py-3">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="mt-0.5 text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <CardHeader title={t("actions")} sub={mine ? (lang === "ar" ? "أنتم الحائز الحالي، يمكنكم تنفيذ الإجراءات التالية." : "You are the current holder and can take these actions.") : (lang === "ar" ? "لا يمكن تنفيذ إجراءات: البوليصة ليست في حيازتكم." : "No actions available: you do not hold this eBL.")} />
          <div className="grid gap-2 p-5">
            {(Object.keys(ACTS) as Act[]).map((k) => {
              const A = ACTS[k];
              return (
                <button key={k} disabled={!mine} onClick={() => setAct(k)} className={cx(btn.secondary, "justify-start")}>
                  <A.icon className="size-4 text-violet-600" />{A[lang]}
                </button>
              );
            })}
          </div>
          {mine && (act === "transfer" || act === "endorse" || act === null) && (
            <div className="border-t border-line px-5 py-4">
              <label className="mb-1.5 block text-xs font-medium text-muted">{lang === "ar" ? "المستلم عند النقل أو التظهير" : "Recipient for transfer / endorsement"}</label>
              <select value={target} onChange={(e) => setTarget(e.target.value)} className="block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm">
                {["bank", "wafra", "jebel"].map((c) => <option key={c} value={c}>{L(COMPANIES[c].name)}</option>)}
              </select>
            </div>
          )}
        </Card>
      </div>

      <SignDrawer
        open={act !== null}
        onClose={() => setAct(null)}
        onSigned={onSigned}
        title={act ? ACTS[act][lang] : ""}
        fields={[
          { label: lang === "ar" ? "البوليصة" : "eBL", value: ebl.blNo, mono: true },
          { label: lang === "ar" ? "الإجراء" : "Action", value: act ? ACTS[act][lang] : "" },
          ...(act === "transfer" || act === "endorse" ? [{ label: t("to"), value: L(COMPANIES[target].name) }] : []),
          ...(act === "surrender" ? [{ label: t("to"), value: L(COMPANIES[ebl.carrier].name) }] : []),
          { label: lang === "ar" ? "الإصدار الحالي" : "Current version", value: "v3 · sha256 7d2e90…c11b4a", mono: true },
        ]}
      />
    </>
  );
}
