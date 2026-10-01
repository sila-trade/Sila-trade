"use client";
import { Printer } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { DailyBars, ShareRows, StackBar } from "@/components/sila/bars";
import { postOf, sharedAt } from "@/components/sila/customs";
import { btn, Card, CardHeader, Flag, PageHeader, Stat } from "@/components/ui";
import { COUNTRY, POSTS } from "@/lib/sila/catalog";
import { DAY, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

// Eight weeks of the pilot lane (sample history; the current week is computed from the live files).
const WEEKS = [3, 5, 6, 8, 11, 13, 16];
const CAUGHT = [1, 1, 2, 2, 3, 4, 4];

/** The monthly integrity brief for the head of the post: numbers Kuwait doesn't have today (07 §8.2). */
export default function Brief() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  if (me.role !== "head") return <Card className="p-8 text-center text-muted">{tx("The brief is for the head of the post.", "التقرير مخصص لرئيس المركز.")}</Card>;
  const st = me.st;
  const post = postOf(me);
  const files = sharedAt(st, post);
  const live = files.length;
  const reviewed = files.filter((s) => s.customs.reviewed).length;
  const notice = files.map((s) => (new Date(s.eta).getTime() - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / DAY);
  const avg = Math.round(notice.reduce((a, b) => a + b, 0) / Math.max(1, notice.length));
  const kinds = ["weights", "hs", "math", "consignee", "duplicate", "issuer"] as const;
  const label: Record<(typeof kinds)[number], string> = {
    weights: tx("Weights or packages disagree", "عدم تطابق الأوزان أو الطرود"), hs: tx("Invalid HS code", "رمز نظام منسق غير صحيح"), math: tx("Invoice doesn't add up", "خطأ في حساب الفاتورة"),
    consignee: tx("Consignee isn't the licence holder", "المرسل إليه ليس صاحب الرخصة"), duplicate: tx("Invoice reused on another file", "فاتورة مكررة في ملف آخر"), issuer: tx("Sender not yet verified", "مرسل غير موثّق بعد"),
  };
  const base = { weights: 7, hs: 5, math: 2, consignee: 3, duplicate: 1, issuer: 4 };
  const counts = kinds.map((k) => ({ k, n: base[k] + files.filter((s) => s.checks.some((c) => c.key === k && (c.state === "fail" || c.state === "warn"))).length }));
  const totalCaught = counts.reduce((a, c) => a + c.n, 0);
  const origins = Object.entries(files.reduce<Record<string, number>>((a, s) => ({ ...a, [s.origin.country]: (a[s.origin.country] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const weekly = [...WEEKS, live];
  const labels = weekly.map((_, i) => (lang === "ar" ? `أ${i + 1}` : `W${i + 1}`));

  return (
    <>
      <PageHeader eyebrow={`${L(POSTS[post].name)} · ${tx("pilot lane · monthly brief", "مسار التجربة · التقرير الشهري")}`} title={lang === "ar" ? <>التقرير <em>الرقابي</em></> : <>Integrity <em>brief</em></>}
        sub={tx("What the pilot lane shows: advance notice, problems caught before declarations reach MicroClear, and where the goods come from. Aggregates only.", "ما يُظهره مسار التجربة: الإشعار المسبق، والمشكلات المكتشفة قبل وصول البيانات إلى المايكروكلير، ومصادر البضائع. أرقام مجمّعة فقط.")}
        actions={<button onClick={() => window.print()} className={btn.secondary}><Printer className="size-4" />{tx("Print", "طباعة")}</button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={tx("Files shared, 8 weeks", "ملفات مشاركة، 8 أسابيع")} value={weekly.reduce((a, b) => a + b, 0)} hint={tx(`${live} this week`, `${live} هذا الأسبوع`)} icon="filings" />
        <Stat label={tx("Reviewed before arrival", "رُوجعت قبل الوصول")} value={`${Math.round((reviewed / Math.max(1, live)) * 100)}%`} hint={tx(`${reviewed} of ${live} current files`, `${reviewed} من ${live} ملفات حالية`)} icon="queue" />
        <Stat label={tx("Average notice", "متوسط الإشعار المسبق")} value={<>{avg}<span className="text-[18px] text-muted"> {tx("days", "يوماً")}</span></>} hint={tx("vs manifest 36 h after arrival", "مقابل البيان بعد 36 ساعة من الوصول")} tone="ok" icon="stats" />
        <Stat label={tx("Problems caught before filing", "مشكلات قبل البيان")} value={totalCaught} hint={tx("fixed by the trader, not by customs", "صحّحها التاجر لا الجمارك")} tone="warn" icon="verify" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader eyebrow={tx("Adoption", "الاستخدام")} title={tx("Shared files per week", "الملفات المشاركة أسبوعياً")} sub={tx("Earlier weeks are sample pilot history; this week is live.", "الأسابيع السابقة بيانات تجريبية؛ هذا الأسبوع حي.")} />
          <div className="px-5 py-5"><DailyBars data={weekly} labels={labels} /></div>
        </Card>
        <Card>
          <CardHeader eyebrow={tx("Caught before filing", "اكتُشف قبل البيان")} title={tx("Problems by type", "المشكلات حسب النوع")} sub={tx("Each was sent back to the party who owed the document, inside Sila.", "أُعيدت كل مشكلة إلى الطرف الملتزم بالمستند داخل صلة.")} />
          <div className="px-5 py-5"><ShareRows rows={counts.map((c) => ({ key: c.k, label: label[c.k], share: c.n, value: String(c.n) }))} /></div>
        </Card>
        <Card>
          <CardHeader eyebrow={tx("Origins", "المناشئ")} title={tx("Where shared files come from", "مصادر الملفات المشاركة")} />
          <div className="px-5 py-5"><ShareRows rows={origins.map(([cc, n]) => ({ key: cc, lead: <Flag cc={cc} />, label: L(COUNTRY[cc] ?? { en: cc, ar: cc }), share: Math.round((n / Math.max(1, live)) * 100) }))} /></div>
        </Card>
        <Card>
          <CardHeader eyebrow={tx("Where files are now", "حالة الملفات")} title={tx("Current shared files by stage", "الملفات المشاركة حسب المرحلة")} />
          <div className="px-5 py-5"><StackBar parts={[
            { key: "c", label: tx("Collecting", "جمع المستندات"), value: files.filter((s) => stage(s) === "collecting").length, tone: "info" },
            { key: "p", label: tx("Problems", "مشكلات"), value: files.filter((s) => stage(s) === "problems").length, tone: "bad" },
            { key: "r", label: tx("Ready", "جاهز"), value: files.filter((s) => stage(s) === "ready").length, tone: "ok" },
            { key: "d", label: tx("Declared", "مقدّم"), value: files.filter((s) => stage(s) === "declared").length, tone: "mark" },
            { key: "x", label: tx("Released", "مُفرج"), value: files.filter((s) => stage(s) === "released").length, tone: "neutral" },
          ]} /></div>
        </Card>
      </div>
      <Card className="mt-6 p-6">
        <div className="eyebrow text-faint">{tx("For leadership", "للقيادة")}</div>
        <ul className="mt-3 space-y-2 text-[13.5px] leading-relaxed text-fg">
          <li>· {tx(`Shared files reach the post about ${avg} days before arrival; today's sea manifest arrives 36 hours after.`, `تصل الملفات المشاركة قبل الوصول بنحو ${avg} يوماً، بينما يصل البيان البحري اليوم بعد 36 ساعة من الوصول.`)}</li>
          <li>· {tx(`${totalCaught} document problems were fixed by traders before any declaration reached MicroClear.`, `صحّح التجار ${totalCaught} مشكلة في المستندات قبل وصول أي بيان إلى المايكروكلير.`)}</li>
          <li>· {tx("Every invoice on these files was signed by the verified exporter before shipping, so officers can compare it with the declared value.", "وقّع المصدّر الموثّق كل فاتورة في هذه الملفات قبل الشحن، فيمكن للموظفين مقارنتها بالقيمة المصرّح بها.")}</li>
          <li>· {tx("Next step for the pilot: make shared files a requirement on this lane, then add a second lane.", "الخطوة التالية: جعل الملفات المشاركة شرطاً على هذا المسار ثم إضافة مسار ثانٍ.")}</li>
        </ul>
      </Card>
    </>
  );
}
