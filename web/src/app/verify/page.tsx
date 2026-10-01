"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Fingerprint, Lock, Stamp } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Dots, Icon3D } from "@/components/ui";
import { VerifyBox } from "./verify-box";

// Public verification service: no sign-in, outside the workspace shell.
export default function Verify() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-ice" />}>
      <Inner />
    </Suspense>
  );
}

function Inner() {
  const { lang, t } = useT();
  const sp = useSearchParams();
  const q = sp.get("q") ?? sp.get("fp") ?? "";
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);

  const steps = [
    { icon: Fingerprint, t: tx("Fingerprint", "البصمة"), d: tx("A SHA-256 fingerprint is computed in your browser. The file itself is never uploaded.", "تُحسب بصمة SHA-256 داخل متصفحك. لا يُرفع الملف نفسه أبداً.") },
    { icon: Lock, t: tx("Sila record", "سجل صلة"), d: tx("The fingerprint or number is matched against the documents submitted into Sila.", "تُطابق البصمة أو الرقم مع المستندات المقدّمة في صلة.") },
    { icon: Stamp, t: tx("Result", "النتيجة"), d: tx("Who submitted it, who signed it, when, whether the company is verified, and whether a newer version exists.", "من قدّمه ومن وقّعه ومتى، وهل الشركة موثّقة، وهل توجد نسخة أحدث.") },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-ice text-fg">
      <header className="relative z-10 px-4 pt-5 sm:px-10 sm:pt-7">
        <div className="flex items-center gap-5">
          <Link href="/login/" aria-label="Sila"><Logo lang={lang} size="sm" /></Link>
          <span className="hidden h-px flex-1 bg-navy-800/15 md:block" />
          <span className="eyebrow hidden text-navy-800/60 md:block">{tx("Sila / public verification service", "صلة / خدمة التحقق العامة")}</span>
          <Dots className="hidden text-navy-800/50 lg:inline-flex" active={2} />
          <div className="ms-auto flex items-center gap-1 md:ms-0">
            <LangToggle className="rounded-xl text-muted hover:bg-white/60" />
            <Link href="/login/" className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-white/60 hover:text-fg">
              {t("signIn")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-16 pt-10 sm:px-10 sm:pt-14">
        <div className="rise grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <div className="eyebrow flex items-center gap-3 text-faint">
              <span>{tx("No sign-in required", "لا يتطلب تسجيل الدخول")}</span>
              <span className="h-px w-16 bg-line-strong" />
            </div>
            <h1 className="display mt-5 text-[40px] uppercase text-navy-800 sm:text-[54px]">
              {lang === "ar" ? <>التحقق من <em>مستند</em></> : <>Verify a <em>document</em></>}
            </h1>
            <p className="mt-4 text-[14px] leading-relaxed text-muted">
              {tx(
                "Enter a document number or its SHA-256 fingerprint, or drop the file, to confirm that it is registered on Sila, who issued it and that it has not been changed since.",
                "أدخل رقم المستند أو بصمته SHA-256، أو أسقط الملف، للتأكد من أنه مسجّل على صلة، ومن أصدره، وأنه لم يتغير منذ تسجيله.",
              )}
            </p>
          </div>
          <Icon3D name="verify" className="hidden size-40 lg:block" />
        </div>

        <div className="mt-10"><VerifyBox initial={q} /></div>

        <section className="mt-14">
          <div className="mb-5 flex items-center gap-4 text-faint">
            <span className="eyebrow">{tx("How verification works", "كيف يعمل التحقق")}</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={i} className="rounded-2xl border border-line bg-white/55 p-5 backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="display ltr text-[22px] italic text-sea-500">({String(i + 1).padStart(2, "0")})</span>
                  <s.icon className="size-4 text-faint" />
                </div>
                <div className="mt-3 text-[14px] font-semibold">{s.t}</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[11.5px] text-faint">
          <span>{t("prototype")}</span>
          <span className="ltr font-mono tracking-wider">29.3759° N · 47.9774° E</span>
        </div>
      </div>
    </main>
  );
}
