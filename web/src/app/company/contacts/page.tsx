"use client";
import { BadgeCheck, UserPlus } from "lucide-react";
import { COMPANIES } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Flag, PageHeader, btn } from "@/components/ui";

export default function Contacts() {
  const { L, lang, t } = useT();
  const list = ["ningbo", "wafra", "asl", "bank", "mumbai", "jebel", "riyadh"];
  return (
    <>
      <PageHeader title={t("navContacts")} sub={lang === "ar" ? "اتصالات خاصة تمت الموافقة عليها من الطرفين. يمكنك الإرسال والاستلام فقط مع جهات الاتصال." : "Private connections accepted by both sides. You can only send to and receive from contacts."}
        actions={<button className={btn.primary}><UserPlus className="size-4" />{lang === "ar" ? "دعوة شركة" : "Invite a company"}</button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((id) => {
          const c = COMPANIES[id];
          return (
            <Card key={id} className="p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-canvas text-base font-semibold text-muted">{L(c.name).slice(0, 1)}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{L(c.name)}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted"><Flag cc={c.country} />{L(c.kind)}</div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                {c.verified ? <Badge tone="green"><BadgeCheck className="size-3" />{lang === "ar" ? "موثّقة" : "Verified"}</Badge> : <Badge tone="amber">{lang === "ar" ? "قيد التحقق" : "Verification pending"}</Badge>}
                <span className="text-xs text-muted">{lang === "ar" ? "متصل" : "Connected"}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
