"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Fingerprint, Lock, Stamp } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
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
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1100px] items-center gap-3 px-4 sm:px-8">
          <Link href="/login/" aria-label="Sila"><Logo lang={lang} size="sm" /></Link>
          <div className="ms-auto flex items-center gap-1">
            <LangToggle className="rounded-lg text-muted hover:bg-surface-2" />
            <Link href="/login/" className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
              {t("signIn")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1100px] px-4 pb-16 pt-10 sm:px-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-[24px] text-fg sm:text-[28px]">{tx("Verify a document", "التحقق من مستند")}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {tx(
              "Enter a document number or its SHA-256 fingerprint, or drop the file, to confirm that it is registered on Sila, who issued it and that it has not been changed since. No sign-in needed.",
              "أدخل رقم المستند أو بصمته SHA-256، أو أسقط الملف، للتأكد من أنه مسجّل على صلة، ومن أصدره، وأنه لم يتغير منذ تسجيله. لا يلزم تسجيل الدخول.",
            )}
          </p>
        </div>

        <div className="mt-8"><VerifyBox initial={q} /></div>

        <section className="mt-12">
          <h2 className="text-[15px] font-semibold">{tx("How verification works", "كيف يعمل التحقق")}</h2>
          <ol className="mt-3 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={i} className="glass rounded-xl p-5">
                <s.icon className="size-5 text-sea-600" strokeWidth={1.75} />
                <div className="mt-3 text-[14px] font-semibold">{s.t}</div>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <p className="mt-12 border-t border-line pt-5 text-[12px] text-faint">{t("prototype")}</p>
      </div>
    </main>
  );
}
