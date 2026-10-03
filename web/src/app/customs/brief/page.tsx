"use client";
import { kybStatus } from "@/lib/sila/kyb";
import { Printer } from "lucide-react";
import { useNow, useTx } from "@/components/sila/bits";
import { DailyBars, ShareRows, StackBar } from "@/components/sila/bars";
import { postOf, sharedAt } from "@/components/sila/customs";
import { btn, Card, CardHeader, cx, Flag, PageHeader, Stat, TabBar, useHashTab } from "@/components/ui";
import { COUNTRY, POSTS } from "@/lib/sila/catalog";
import { DAY, docOf, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { dutyAtStake, signalsOf } from "@/lib/sila/signals";
import { useT } from "@/components/i18n-provider";

/**
 * The monthly integrity brief for the head of the post: numbers Kuwait doesn't have today (07 §8.2). Every figure is
 * counted from the files actually shared with the post; nothing is sample history (research/10 §7).
 */
export default function Brief() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const { tab, go, bar } = useHashTab(["overview", "files", "problems"] as const);
  if (!me) return null;
  if (!me.admin) return <Card className="p-8 text-center text-muted">{tx("The brief is for the head of the post.", "التقرير مخصص لرئيس المركز.")}</Card>;
  const st = me.st;
  const post = postOf(me);
  const files = sharedAt(st, post);
  const live = files.length;
  const reviewed = files.filter((s) => s.customs.reviewed).length;
  const notice = files.map((s) => (new Date(s.eta).getTime() - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / DAY);
  const avg = Math.round(notice.reduce((a, b) => a + b, 0) / Math.max(1, notice.length));
  const kinds = ["weights", "hs", "math", "consignee", "duplicate", "declared", "origin", "export", "issuer"] as const;
  const label: Record<(typeof kinds)[number], string> = {
    weights: tx("Weights or packages disagree", "عدم تطابق الأوزان أو الطرود"), hs: tx("HS code not in Kuwait's tariff, or goods prohibited", "رمز غير موجود في التعرفة الكويتية أو بضاعة ممنوعة"), math: tx("Invoice doesn't add up", "خطأ في حساب الفاتورة"),
    consignee: tx("Consignee isn't the licence holder", "المرسل إليه ليس صاحب الرخصة"), duplicate: tx("Invoice reused on another file", "فاتورة مكررة في ملف آخر"),
    declared: tx("Documents differ from what the file declares", "مستندات تخالف ما يصرّح به الملف"), origin: tx("Origin disagrees, or a duty-free origin isn't backed", "منشأ غير متطابق أو منشأ معفى غير مُثبت"),
    export: tx("Invoice under the export declaration", "فاتورة دون بيان التصدير"), issuer: tx("Sender not yet verified", "مرسل غير موثّق بعد"),
  };
  const counts = kinds.map((k) => ({ k, n: files.filter((s) => s.checks.some((c) => c.key === k && (c.state === "fail" || c.state === "warn"))).length }));
  const totalCaught = counts.reduce((a, c) => a + c.n, 0);
  const origins = Object.entries(files.reduce<Record<string, number>>((a, s) => ({ ...a, [s.origin.country]: (a[s.origin.country] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  // files shared with the post in each of the last eight weeks, oldest first, this week last
  const weekly = Array.from({ length: 8 }, (_, i) => files.filter((s) => {
    const ago = Math.floor((now - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / (7 * DAY));
    return ago === 7 - i;
  }).length);
  const labels = weekly.map((_, i) => (i === 7 ? tx("This week", "هذا الأسبوع") : lang === "ar" ? `قبل ${7 - i}` : `−${7 - i}w`));
  const invoices = files.map((s) => docOf(st, s, "INV")).filter((d) => !!d);
  const all = files.map((s) => signalsOf(st, s, now));
  const sigs = all.map((x) => x.map((y) => y.key.replace(/-.*/, "")));
  const stake = all.reduce((a, x) => a + dutyAtStake(x), 0), staked = all.filter((x) => dutyAtStake(x) > 0).length;
  const SIG: [string, string][] = [["valuation", tx("Value well under Kuwait's imports of the same goods", "قيمة دون واردات الكويت من السلع نفسها")], ["value", tx("Value per kilo far below other shipments", "قيمة الكيلو أقل بكثير من شحنات أخرى")], ["unverified", tx("Sender not verified", "مرسل غير موثّق")], ["approval", tx("Approval missing near arrival", "موافقة ناقصة قرب الوصول")], ["notice", tx("Shared later than the post asks", "شورك متأخراً عمّا يطلبه المركز")], ["check", tx("A check failed", "فشل تحقق")]];
  const sigKinds = SIG.map(([key, label]) => ({ key, label, n: sigs.filter((x) => x.includes(key)).length }));
  // verified now: every check made and nothing found since (an exporter on hold doesn't count)
  const signedByVerified = invoices.filter((d) => kybStatus(st.orgs[d.issuer]) === "verified").length;
  const onHold = [...new Set(invoices.map((d) => d.issuer))].filter((id) => kybStatus(st.orgs[id]) === "hold").map((id) => st.orgs[id]);

  return (
    <>
      <PageHeader title={tx("Integrity brief", "التقرير الرقابي")}
        sub={tx(`${L(POSTS[post].name)} · the last 8 weeks`, `${L(POSTS[post].name)} · آخر 8 أسابيع`)}
        actions={<button onClick={() => window.print()} className={btn.secondary}><Printer className="size-4" />{tx("Print", "طباعة")}</button>} />
      <TabBar barRef={bar} label={tx("Integrity brief", "التقرير الرقابي")} value={tab} onChange={go} items={[
        { value: "overview", label: tx("Overview", "نظرة عامة") },
        { value: "files", label: tx("Shared files", "الملفات المشاركة"), count: live },
        { value: "problems", label: tx("Problems and signals", "المشكلات والمؤشرات"), count: totalCaught, tone: totalCaught ? "warn" : undefined },
      ]} />
      {/* one tab on screen; the whole brief on paper */}
      <section className={cx("space-y-6", tab !== "overview" && "hidden print:block")}>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Stat label={tx("Files shared, 8 weeks", "ملفات مشاركة، 8 أسابيع")} value={weekly.reduce((a, b) => a + b, 0)} hint={tx(`${weekly[7]} this week`, `${weekly[7]} هذا الأسبوع`)} />
          <Stat label={tx("Reviewed before arrival", "رُوجعت قبل الوصول")} value={`${Math.round((reviewed / Math.max(1, live)) * 100)}%`} hint={tx(`${reviewed} of ${live} current files`, `${reviewed} من ${live} ملفات حالية`)} />
          <Stat label={tx("Duty at stake", "الرسوم المعرّضة للخطر")} value={<><span className="text-[18px] text-muted">{tx("KWD", "د.ك")} </span>{stake.toLocaleString("en-GB")}</>} hint={tx(`on ${staked} file${staked === 1 ? "" : "s"}, from low values and unbacked duty-free origins`, `في ${staked} ملف، من قيم منخفضة ومنشأ معفى غير مُثبت`)} tone={stake ? "warn" : "ok"} />
          <Stat label={tx("Problems caught before filing", "مشكلات قبل البيان")} value={totalCaught} hint={tx("returned for correction", "أُعيدت للتصحيح")} tone="warn" />
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader title={tx("Summary", "الخلاصة")} />
            <ul className="space-y-2 px-5 py-4 text-[13.5px] leading-relaxed text-fg">
              <li>· {tx(`Files were shared ${avg} days before arrival on average.`, `شوركت الملفات قبل الوصول بـ${avg} يوماً في المتوسط.`)}</li>
              <li>· {tx(`${totalCaught} document problem${totalCaught === 1 ? " was" : "s were"} returned for correction before declaration.`, `أُعيدت ${totalCaught} مشكلة في المستندات للتصحيح قبل البيان.`)}</li>
              {stake > 0 && <li>· {tx(`About KWD ${stake.toLocaleString("en-GB")} of duty rests on ${staked} file${staked === 1 ? "" : "s"}: invoice values well under Kuwait's imports of the same goods (UN Comtrade) or under the export declaration, and duty-free origins the certificate doesn't back.`, `نحو ${stake.toLocaleString("en-GB")} د.ك من الرسوم تتعلق بـ${staked} ملف: قيم فواتير دون واردات الكويت من السلع نفسها بكثير (UN Comtrade) أو دون بيان التصدير، ومنشأ معفى لا تُثبته الشهادة.`)}</li>}
              {invoices.length > 0 && <li>· {tx(`${signedByVerified} of ${invoices.length} invoices were signed by a verified exporter.`, `${signedByVerified} من ${invoices.length} فواتير وقّعها مصدّر موثّق.`)}</li>}
              {onHold.length > 0 && <li>· {tx(`Verification on hold: ${onHold.map((o) => o.short.en).join(", ")}, after a change Sila is checking again.`, `التوثيق معلّق: ${onHold.map((o) => o.short.ar).join("، ")}، بعد تغيير تعيد صلة التحقق منه.`)}</li>}
            </ul>
          </Card>
          <Card>
            <CardHeader title={tx("Current shared files by stage", "الملفات المشاركة حسب المرحلة")} />
            <div className="px-5 py-5"><StackBar parts={[
              { key: "c", label: tx("Collecting", "جمع المستندات"), value: files.filter((s) => stage(s) === "collecting").length, tone: "info" },
              { key: "p", label: tx("Problems", "مشكلات"), value: files.filter((s) => stage(s) === "problems").length, tone: "bad" },
              { key: "r", label: tx("Ready", "جاهز"), value: files.filter((s) => stage(s) === "ready").length, tone: "ok" },
              { key: "d", label: tx("Declared", "مقدّم"), value: files.filter((s) => stage(s) === "declared").length, tone: "mark" },
              { key: "x", label: tx("Released", "مُفرج"), value: files.filter((s) => stage(s) === "released").length, tone: "neutral" },
            ]} /></div>
          </Card>
        </div>
      </section>
      <section className={cx("grid gap-6 xl:grid-cols-2", tab !== "files" && "hidden print:mt-6 print:grid")}>
        <Card>
          <CardHeader title={tx("Shared files per week", "الملفات المشاركة أسبوعياً")} sub={tx("By the week shared", "حسب أسبوع المشاركة")} />
          <div className="px-5 py-5"><DailyBars data={weekly} labels={labels} /></div>
        </Card>
        <Card>
          <CardHeader title={tx("Where shared files come from", "مصادر الملفات المشاركة")} />
          <div className="px-5 py-5"><ShareRows rows={origins.map(([cc, n]) => ({ key: cc, lead: <Flag cc={cc} />, label: L(COUNTRY[cc] ?? { en: cc, ar: cc }), share: Math.round((n / Math.max(1, live)) * 100) }))} /></div>
        </Card>
      </section>
      <section className={cx("grid gap-6 xl:grid-cols-2", tab !== "problems" && "hidden print:mt-6 print:grid")}>
        <Card>
          <CardHeader title={tx("Problems by type", "المشكلات حسب النوع")} />
          <div className="px-5 py-5"><ShareRows rows={counts.map((c) => ({ key: c.k, label: label[c.k], share: c.n, value: String(c.n) }))} /></div>
        </Card>
        <Card>
          <CardHeader title={tx("Signals on shared files", "المؤشرات على الملفات المشاركة")} sub={tx("Files carrying each signal", "الملفات التي تحمل كل مؤشر")} />
          <div className="px-5 py-5"><ShareRows rows={sigKinds.map((k) => ({ key: k.key, label: k.label, share: k.n, value: String(k.n) }))} /></div>
        </Card>
      </section>
    </>
  );
}
