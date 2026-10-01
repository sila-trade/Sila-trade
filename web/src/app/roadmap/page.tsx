"use client";
import { Check } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { CtaBand, More, PageHero, Related, Section, SitePage, useTx } from "@/components/site/shell";
import { Badge, cx } from "@/components/ui";
import { ROADMAP } from "@/lib/site";

/** Company: the roadmap. Shipment documents, pre-arrival information, release and finance, one front door. */
export default function Roadmap() {
  const { L } = useT();
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("From shipment documents to one front door", "من مستندات الشحنات إلى باب واحد للتجارة")}
        sub={tx("Sila starts with the documents that pass between companies, which no system holds today. Each later stage builds on the verified records the one before leaves behind, and each is useful on its own.", "تبدأ صلة بالمستندات التي تنتقل بين الشركات، وهي مستندات لا يحفظها أي نظام اليوم. وتُبنى كل مرحلة لاحقة على السجلات الموثّقة التي تتركها المرحلة السابقة، وكل مرحلة مفيدة بذاتها.")} />

      <Section tone="white">
        <ol className="space-y-4">
          {ROADMAP.map((s) => (
            <li key={s.key} className={cx("rounded-2xl border bg-white p-5 shadow-card sm:p-8", s.live ? "border-sea-300 shadow-raised" : "border-line")}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="hx-3 text-fg">{L(s.name)}</h2>
                {s.live ? <Badge tone="ok">{tx("Live", "يعمل الآن")}</Badge> : <span className="text-small font-medium text-faint">{L(s.when)}</span>}
              </div>
              <p className="mt-3 max-w-3xl text-body text-muted">{L(s.promise)}</p>
              <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
                <ul className="space-y-2.5">
                  {s.items.map((x) => (
                    <li key={x.en} className="flex gap-2.5 text-small">
                      {s.live ? <Check className="mt-0.5 size-4 shrink-0 text-ok" strokeWidth={2} /> : <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-line-strong" />}
                      <span className={s.live ? "text-fg" : "text-muted"}>{L(x)}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line pt-4 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
                  <div className="text-caption font-semibold text-faint">{tx("Who it serves", "المستفيدون")}</div>
                  <p className="mt-1 text-small text-fg">{L(s.who)}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8"><More href="/about/">{tx("The principles behind every stage", "المبادئ وراء كل مرحلة")}</More></div>
      </Section>

      <Related />
      <CtaBand title={tx("Shape the next stage with us", "شاركنا في تشكيل المرحلة التالية")} sub={tx("Tell us what your post, agency, carrier or bank needs from the next stage.", "أخبرنا بما يحتاجه منفذك الجمركي أو جهتك أو شركة النقل أو البنك من المرحلة التالية.")} />
    </SitePage>
  );
}
