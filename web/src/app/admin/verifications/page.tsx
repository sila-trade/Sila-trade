"use client";
import { useState } from "react";
import { COMPANIES, VERIFICATION_REQUESTS } from "@/lib/mock";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Flag, PageHeader, Td, Th, btn } from "@/components/ui";

export default function Verifications() {
  const { t, L, lang } = useT();
  const [done, setDone] = useState<Record<string, "ok" | "no">>({});
  return (
    <>
      <PageHeader title={t("navVerifications")} sub={lang === "ar" ? "مراجعات تتطلب موظفاً: فشل المطابقة الآلية، طلبات تعديل البيانات، وإعادة التحقق السنوية." : "Reviews that need a person: failed automatic registry matches, change requests and yearly re-verification."} />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead className="border-b border-line bg-canvas/60"><tr><Th>{lang === "ar" ? "الشركة" : "Company"}</Th><Th>{lang === "ar" ? "السبب" : "Reason"}</Th><Th>{t("date")}</Th><Th>{t("actions")}</Th></tr></thead>
          <tbody className="divide-y divide-line">
            {VERIFICATION_REQUESTS.map((v) => {
              const c = COMPANIES[v.company];
              return (
                <tr key={v.company}>
                  <Td><span className="inline-flex items-center gap-1.5 font-medium"><Flag cc={c.country} />{L(c.name)}</span></Td>
                  <Td className="text-muted">{L(v.checks)}</Td>
                  <Td className="text-muted">{fmtDate(v.submitted, lang, true)}</Td>
                  <Td>
                    {done[v.company] ? (
                      <Badge tone={done[v.company] === "ok" ? "green" : "red"}>{done[v.company] === "ok" ? (lang === "ar" ? "تمت الموافقة" : "Approved") : (lang === "ar" ? "مرفوض" : "Rejected")}</Badge>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={() => setDone({ ...done, [v.company]: "ok" })} className={btn.secondary}>{t("accept")}</button>
                        <button onClick={() => setDone({ ...done, [v.company]: "no" })} className={btn.danger}>{t("reject")}</button>
                      </div>
                    )}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}
