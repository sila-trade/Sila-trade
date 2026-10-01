"use client";
import { Info } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { RuleRows } from "@/components/site/rules";
import { Callout, CtaBand, PageHero, Panel, Related, Section, SitePage, SiteTabs, useTx } from "@/components/site/shell";
import { GOODS, GOODS_ORDER, MODE, RULES } from "@/lib/sila/catalog";
import type { Mode } from "@/lib/sila/types";

/** Resources: what Kuwait asks for, by origin, mode and goods, rendered from the same rules that build every checklist. */
export default function Requirements() {
  const { L } = useT();
  const tx = useTx();
  const active = RULES.filter((r) => r.active);
  const baseline = active.filter((r) => r.layer === "baseline");
  const origin = (o: "gcc" | "non_gcc") => active.filter((r) => r.layer === "origin" && r.when.origin === o);
  const mode = (m: Mode) => active.filter((r) => r.layer === "mode" && r.when.modes?.includes(m));
  const goods = GOODS_ORDER.filter((g) => g !== "general").map((g) => ({ g, rules: active.filter((r) => r.layer === "goods" && r.when.goods?.includes(g)) })).filter((x) => x.rules.length);
  const authority = tx("Built from published guidance on Kuwait's import requirements. Kuwait Customs' own requirements in MicroClear, and the approving agency for each HS code, remain the authority.", "مبنية من الإرشادات المنشورة حول متطلبات الاستيراد إلى الكويت، وتبقى متطلبات الإدارة العامة للجمارك في مايكروكلير والجهة المعتمدة لكل رمز في النظام المنسق هي المرجع.");

  return (
    <SitePage>
      <PageHero
        title={tx("What Kuwait asks for, by origin, mode and goods", "ما تطلبه الكويت حسب المنشأ ووسيلة النقل والبضاعة")}
        sub={tx("Every import needs a baseline set of documents. The origin, the transport mode and the type of goods add more. These are the same rules Sila uses to build the checklist on every shipment file.", "تحتاج كل شحنة مستوردة إلى مجموعة أساسية من المستندات، ويضيف المنشأ ووسيلة النقل ونوع البضاعة غيرها. وهذه هي القواعد نفسها التي تبني بها صلة القائمة في كل ملف شحنة.")}>
        <p className="mt-6 max-w-2xl text-caption text-faint">{authority}</p>
      </PageHero>

      <Section tone="white">
        <SiteTabs label={tx("Requirements", "المتطلبات")} items={[
          {
            id: "every", label: tx("Every import", "كل شحنة"), count: baseline.length,
            panel: <Panel title={tx("Whatever the goods, origin or mode", "أياً كانت البضاعة أو المنشأ أو وسيلة النقل")}><RuleRows rules={baseline} showSource /></Panel>,
          },
          {
            id: "origin", label: tx("By origin", "حسب المنشأ"), count: origin("gcc").length + origin("non_gcc").length,
            panel: (
              <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                <Panel title={tx("From outside the GCC", "من خارج دول الخليج")} count={origin("non_gcc").length}><RuleRows rules={origin("non_gcc")} showSource /></Panel>
                <Panel title={tx("From a GCC country", "من دولة خليجية")} count={origin("gcc").length}><RuleRows rules={origin("gcc")} showSource /></Panel>
              </div>
            ),
          },
          {
            id: "mode", label: tx("By mode", "حسب وسيلة النقل"), count: (["sea", "air", "land"] as Mode[]).reduce((n, m) => n + mode(m).length, 0),
            panel: (
              <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
                {(["sea", "air", "land"] as Mode[]).map((m) => <Panel key={m} title={L(MODE[m])} count={mode(m).length}><RuleRows rules={mode(m)} /></Panel>)}
              </div>
            ),
          },
          {
            id: "goods", label: tx("By goods", "حسب البضاعة"), count: goods.reduce((n, x) => n + x.rules.length, 0),
            panel: (
              <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                {goods.map(({ g, rules }) => (
                  <Panel key={g} title={L(GOODS[g].name)} count={rules.length} desc={GOODS[g].agency ? L(GOODS[g].agency!) : undefined}><RuleRows rules={rules} /></Panel>
                ))}
              </div>
            ),
          },
        ]} />
        <div className="mt-8">
          <Callout icon={Info} title={tx("How to read this", "كيف تقرأ هذه الصفحة")}>
            {tx("Each document shows who usually provides it and by when: before shipping, before arrival or before the declaration. Goods types follow HS chapters as a guide; the approving agency's list for each HS code decides.", "يُظهر كل مستند من يقدّمه عادةً ومتى: قبل الشحن أو قبل الوصول أو قبل البيان. وتتبع أنواع البضائع فصول النظام المنسق استرشاداً، والقرار لقائمة الجهة المعتمدة لكل رمز في النظام المنسق.")}
          </Callout>
          <p className="mt-6 max-w-2xl text-caption text-faint">{authority}</p>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Have Sila build the checklist for your shipment", "دع صلة تبني قائمة شحنتك")} sub={tx("Open a shipment file and the checklist appears for its origin, mode and goods, with who provides each document.", "افتح ملف شحنة فتظهر القائمة حسب منشئها ووسيلة نقلها وبضاعتها، مع من يقدّم كل مستند.")}
        primary={{ href: "/contact/#importers", label: tx("Talk to us", "تواصل معنا") }} secondary={{ href: "/platform/shipment-files/", label: tx("How shipment files work", "كيف تعمل ملفات الشحنات") }} />
    </SitePage>
  );
}
