"use client";
import { Compass, Globe2, Handshake, Languages, Puzzle, ShieldCheck, Sprout } from "lucide-react";
import { FlowPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, PageHero, Related, Section, SitePage, useTx } from "@/components/site/shell";

/** Company: about Sila. Why we're building it, and the principles behind every decision. */
export default function About() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("The connection Kuwait's trade has been missing", "الصلة التي كانت تنقص تجارة الكويت")}
        sub={tx("Sila (صلة) means connection. We connect the companies, agents, brokers and agencies around each shipment to one file they can all trust, so goods clear on documents that are genuine, not on values retyped from scans.", "اسمنا من الصلة: نربط الشركات والوكلاء والمخلّصين والجهات حول كل شحنة بملف واحد يثقون به جميعاً، لتُخلَّص البضائع بناءً على مستندات أصلية لا على بيانات أُعيد إدخالها.")} />

      <Section tone="white" title={tx("Why we started", "لماذا بدأنا")}>
        <div className="grid grid-cols-1 gap-6 text-body text-muted lg:grid-cols-2 lg:gap-12">
          <p>{tx("Every shipment into Kuwait passes through many hands before it clears. Its documents travel as e-mail attachments and phone photos, get retyped at every step, and reach customs as scans at the last moment. When something is wrong, it is found at the port.", "تمر كل شحنة إلى الكويت بأيدٍ كثيرة قبل تخليصها. تنتقل مستنداتها مرفقات بريد وصوراً من الهاتف، وتُعاد كتابتها في كل خطوة، وتصل إلى الجمارك صوراً في اللحظة الأخيرة. وحين يكون فيها خطأ يُكتشف في الميناء.")}</p>
          <p>{tx("Kuwait has a customs system, but nothing that holds the documents between companies, checks them and keeps the record. Sila is that layer, built in Kuwait, for every mode and every origin.", "لدى الكويت نظام جمركي، لكن لا شيء يحفظ المستندات بين الشركات ويفحصها ويحتفظ بسجلها. وصلة هي هذه الطبقة، بُنيت في الكويت، لكل وسيلة نقل ولكل منشأ.")}</p>
        </div>
        <div className="mt-12"><FlowPreview /></div>
      </Section>

      <Section title={tx("What we hold ourselves to", "ما نلتزم به")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Sprout} title={tx("Value before asking", "القيمة قبل الطلب")}>{tx("Each part of Sila works for the people using it before it asks anyone to pay or change how they work. Brokers and customs use it free.", "يعمل كل جزء من صلة لمستخدميه قبل أن يطلب من أحد أن يدفع أو يغيّر طريقة عمله. ويستخدمها المخلّصون والجمارك مجاناً.")}</Card>
          <Card icon={Puzzle} title={tx("Alongside existing systems", "إلى جانب الأنظمة القائمة")}>{tx("Sila works with MicroClear and the systems Kuwait already runs, and connects to them rather than replacing them.", "تعمل صلة مع مايكروكلير والأنظمة التي تعمل بها الكويت، وتتصل بها بدلاً من أن تحل محلها.")}</Card>
          <Card icon={Compass} title={tx("Verified data behind every flow", "بيانات موثّقة خلف كل تدفق")}>{tx("Every action leaves signed, fingerprinted records that anyone entitled can check later.", "يترك كل إجراء سجلات موقّعة وذات بصمة رقمية يمكن لكل مخوّل التحقق منها لاحقاً.")}</Card>
          <Card icon={ShieldCheck} title={tx("Security built in from day one", "الأمان مبني من اليوم الأول")}>{tx("Built for Kuwait data residency, with a full audit trail, roles and signatures.", "مبنية لإقامة البيانات في الكويت، مع سجل تدقيق كامل وأدوار وتوقيعات.")}</Card>
          <Card icon={Globe2} title={tx("Every mode, every origin", "كل وسيلة نقل وكل منشأ")}>{tx("Sea, air and land, from anywhere. When routes change, the file doesn't.", "البحر والجو والبر، ومن أي مكان. حين تتغير المسارات لا يتغير الملف.")}</Card>
          <Card icon={Handshake} title={tx("Partners over rivals", "الشراكة لا المنافسة")}>{tx("We would rather connect with carriers, eBL platforms, chambers and software providers than compete with them.", "نفضّل الربط مع الناقلين ومنصات البوالص الإلكترونية والغرف ومزودي البرمجيات على منافستهم.")}</Card>
        </div>
      </Section>

      <Section tone="white">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Callout icon={Languages} title={tx("Arabic first", "العربية أولاً")}>{tx("Every screen, document and notice works in Arabic and English, right to left as naturally as left to right.", "كل شاشة ومستند وإشعار يعمل بالعربية والإنجليزية، ومن اليمين إلى اليسار بالسلاسة نفسها.")}</Callout>
          <Callout icon={ShieldCheck} title={tx("The decision stays with customs", "القرار يبقى للجمارك")}>{tx("Sila prepares, checks and records. Declarations, lanes and release stay with Kuwait Customs, in MicroClear.", "تُعدّ صلة وتفحص وتسجّل، ويبقى البيان والمسارات والإفراج للإدارة العامة للجمارك في مايكروكلير.")}</Callout>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Talk to us about your shipments", "تحدث إلينا عن شحناتك")} sub={tx("Tell us how your shipments move today, and we'll show you where Sila fits.", "أخبرنا كيف تنتقل شحناتك اليوم، ونريك أين تناسبك صلة.")} />
    </SitePage>
  );
}
