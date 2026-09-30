"use client";
import Link from "next/link";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { VerifyBox } from "./verify-box";

export default function Verify() {
  const { lang } = useT();
  return (
    <main className="min-h-screen bg-canvas">
      <header className="flex items-center justify-between border-b border-line bg-white px-5 py-4 sm:px-10">
        <Link href="/login/"><Logo lang={lang} /></Link>
        <LangToggle className="text-muted" />
      </header>
      <div className="mx-auto max-w-2xl px-5 py-12">
        <h1 className="text-2xl font-semibold tracking-tight">{lang === "ar" ? "التحقق من مستند" : "Verify a document"}</h1>
        <p className="mt-2 text-sm text-muted">{lang === "ar" ? "ارفع ملفاً أو أدخل رقمه المرجعي لمعرفة ما إذا كان مسجلاً على المنصة وحالته الحالية. لا يُرسل محتوى الملف — تُحسب بصمته على جهازك فقط." : "Upload a file or enter its reference to check whether it is registered on the platform and what its current status is. The file never leaves your device — only its fingerprint is compared."}</p>
        <VerifyBox />
      </div>
    </main>
  );
}
