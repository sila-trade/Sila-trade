"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Anchor, ArrowRight, BriefcaseBusiness, Building2, Container, Factory, Landmark, LogOut, type LucideIcon, ShieldCheck } from "lucide-react";
import { chooseWorkspace, HOME, logout, useSession } from "@/lib/auth";
import type { Bi } from "@/lib/i18n";
import type { Ws } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { btn, cx } from "@/components/ui";

const b = (en: string, ar: string): Bi => ({ en, ar });

type Option = { ws: Ws; org?: string; title: Bi; who: Bi; desc: Bi; icon: LucideIcon };

/** Every party to a shipment, each signed in as one company working on the same files. */
const GROUPS: { title: Bi; options: Option[] }[] = [
  { title: b("On the shipment", "أطراف الشحنة"), options: [
    { ws: "trade", org: "gulf", icon: Building2, title: b("Importer", "المستورد"), who: b("Gulf Horizon Trading", "الأفق الخليجي"),
      desc: b("Open a shipment, get the supplier's documents, approve the duty payment.", "افتح شحنة، واستلم مستندات المورد، واعتمد دفع الرسوم.") },
    { ws: "trade", org: "ningbo", icon: Factory, title: b("Supplier", "المورد"), who: b("Ningbo Everbright Lighting", "نينغبو إيفربرايت"),
      desc: b("Send the documents each shipment needs, or make the invoice and packing list in Sila.", "أرسل المستندات التي تحتاجها كل شحنة، أو أنشئ الفاتورة وقائمة التعبئة في صلة.") },
    { ws: "trade", org: "wafra", icon: Container, title: b("Forwarder", "وكيل الشحن"), who: b("Al-Wafra Logistics", "الوفرة للشحن"),
      desc: b("Issue the house bill or air waybill with the sailing or flight details.", "أصدر البوليصة الفرعية مع بيانات الرحلة.") },
    { ws: "trade", org: "gma", icon: Anchor, title: b("Shipping agent", "الوكيل الملاحي"), who: b("Gulf Maritime Agencies", "الخليج للوكالات البحرية"),
      desc: b("See what's arriving at your port and issue delivery orders into the file.", "تابع ما يصل إلى مينائك وأصدر أذونات التسليم في الملف.") },
  ] },
  { title: b("Clearance and oversight", "التخليص والرقابة"), options: [
    { ws: "broker", icon: BriefcaseBusiness, title: b("Customs broker", "المخلّص الجمركي"), who: b("Al-Mirqab Customs Brokerage", "المرقاب للتخليص الجمركي"),
      desc: b("Client files that fill themselves, and a declaration sheet ready for the customs system.", "ملفات عملاء تكتمل تلقائياً وورقة بيان جاهزة للنظام الجمركي.") },
    { ws: "customs", icon: Landmark, title: b("Kuwait Customs", "الجمارك الكويتية"), who: b("Shuwaikh Port customs", "جمارك ميناء الشويخ"),
      desc: b("Shared files before the goods arrive. The decision stays in MicroClear.", "الملفات المشاركة قبل وصول البضاعة، والقرار يبقى في مايكروكلير.") },
    { ws: "admin", icon: ShieldCheck, title: b("Sila operations", "عمليات صلة"), who: b("Sila", "صلة"),
      desc: b("Company verification, document rules and support.", "توثيق الشركات وقواعد المستندات والدعم.") },
  ] },
];

export default function Workspaces() {
  const s = useSession();
  const { L, lang } = useT();
  const router = useRouter();
  useEffect(() => {
    if (s === null) router.replace("/login/");
  }, [s, router]);

  if (!s) return <main className="min-h-screen bg-ice" />;

  const open = (o: Option) => {
    chooseWorkspace(o.ws, o.org);
    router.push(HOME[o.ws]);
  };

  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <div className="ms-auto flex items-center gap-1">
            <span className="hidden text-[13px] text-muted sm:inline">{lang === "ar" ? "مسجّل باسم" : "Signed in as"} <span className="ltr font-mono text-fg">{s.user}</span></span>
            <LangToggle className="rounded-lg text-muted hover:bg-surface-2" />
            <button onClick={() => { logout(); router.replace("/login/"); }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{lang === "ar" ? "تسجيل الخروج" : "Sign out"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-[24px] text-fg sm:text-[28px]">{lang === "ar" ? "اختر مساحة العمل" : "Choose a workspace"}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {lang === "ar" ? "يعمل كل أطراف الشحنة على الملف نفسه في صلة، كلٌّ من جهته. افتح أياً منها لتتابع الشحنة من المورد إلى الجمارك." : "Every party to a shipment works on the same file in Sila, each from its own side. Open any of them to follow a shipment from the supplier to customs."}
          </p>
        </div>

        {GROUPS.map((g) => (
          <section key={g.title.en} className="mt-8">
            <h2 className="text-[15px] font-semibold text-fg">{L(g.title)}</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {g.options.map((o) => (
                <div key={o.title.en} className={cx("glass flex min-w-0 flex-col rounded-xl p-5 shadow-[0_1px_2px_rgb(6_18_42/0.05)]", s.ws === o.ws && (!o.org || s.org === o.org) && "border-sea-300")}>
                  <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-sea-600"><o.icon className="size-5" strokeWidth={1.75} /></span>
                  <h3 className="mt-4 text-[16px] font-semibold">{L(o.title)}</h3>
                  <p className="text-[12.5px] text-muted">{L(o.who)}</p>
                  <p className="mb-5 mt-2 text-[13px] leading-relaxed text-muted">{L(o.desc)}</p>
                  <button onClick={() => open(o)} className={cx(btn.secondary, "mt-auto w-full justify-between")}>
                    {lang === "ar" ? "فتح" : "Open"}<ArrowRight className="size-4 text-faint rtl:-scale-x-100" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
