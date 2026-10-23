"use client";
import Link from "next/link";
import { ArrowRight, CircleHelp, FileStack, ScanSearch } from "lucide-react";
import { Card, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { btnLg } from "@/components/ui";

/** The 404 page: the site's own frame, with the way back and the three pages people most often look for. */
export default function NotFound() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero crumb={tx("Page not found", "الصفحة غير موجودة")}
        title={tx("This page doesn't exist", "هذه الصفحة غير موجودة")}
        sub={tx("The link may be mistyped or out of date. Start from the home page, or go straight to one of these.", "ربما كُتب الرابط خطأً أو لم يعد صالحاً. ابدأوا من الصفحة الرئيسية، أو انتقلوا مباشرة إلى إحدى هذه الصفحات.")}
        actions={<>
          <Link href="/" className={btnLg.primary}>{tx("Go to the home page", "انتقل إلى الصفحة الرئيسية")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/contact/" className={btnLg.secondary}>{tx("Talk to us", "تواصلوا معنا")}</Link>
        </>} />
      <Section tone="white">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card icon={ScanSearch} href="/verify/" title={tx("Verify a document", "التحقق من مستند")}>{tx("Anyone can verify a Sila document", "يمكن لأي شخص التحقق من مستند صلة")}</Card>
          <Card icon={FileStack} href="/platform/shipment-files/" title={tx("Shipment files", "ملفات الشحنات")}>{tx("Every document a shipment needs, in one file", "كل مستند تحتاجه الشحنة، في ملف واحد")}</Card>
          <Card icon={CircleHelp} href="/faq/" title={tx("Questions and answers", "أسئلة وأجوبة")}>{tx("Answers for every party on a shipment", "أجوبة لكل أطراف الشحنة")}</Card>
        </div>
      </Section>
    </SitePage>
  );
}
