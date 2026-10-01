"use client";
import Link from "next/link";
import { ArrowRight, FileStack, ListChecks, ScanSearch } from "lucide-react";
import { Card, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { btnLg } from "@/components/ui";

/** The 404 page: the site's own frame, with the way back and the three pages people most often look for. */
export default function NotFound() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero crumb={tx("Page not found", "الصفحة غير موجودة")}
        title={tx("This page doesn't exist", "هذه الصفحة غير موجودة")}
        sub={tx("The link may be mistyped or out of date. Start from the home page, or go straight to one of these.", "ربما كُتب الرابط خطأً أو لم يعد صالحاً. ابدأ من الصفحة الرئيسية، أو انتقل مباشرة إلى إحدى هذه الصفحات.")}
        actions={<>
          <Link href="/" className={btnLg.primary}>{tx("Go to the home page", "الصفحة الرئيسية")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/contact/" className={btnLg.secondary}>{tx("Talk to us", "تواصل معنا")}</Link>
        </>} />
      <Section tone="white">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card icon={ScanSearch} href="/verify/" title={tx("Verify a document", "التحقق من مستند")}>{tx("Anyone can verify a Sila document, free", "يمكن لأي شخص التحقق من مستند صلة مجاناً")}</Card>
          <Card icon={FileStack} href="/platform/shipment-files/" title={tx("Shipment files", "ملفات الشحنات")}>{tx("One file per import, with the Kuwait import checklist", "ملف لكل شحنة مستوردة مع قائمة المستندات المطلوبة")}</Card>
          <Card icon={ListChecks} href="/resources/kuwait-import-requirements/" title={tx("Kuwait import requirements", "متطلبات الاستيراد إلى الكويت")}>{tx("What Kuwait asks for, by origin, mode and goods", "ما تطلبه الكويت حسب المنشأ ووسيلة النقل والبضاعة")}</Card>
        </div>
      </Section>
    </SitePage>
  );
}
