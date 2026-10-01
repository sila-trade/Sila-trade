"use client";
import { cx, PageHeader, Stat } from "@/components/ui";
import Link from "next/link";
import { MODE_ICON, Progress, rel, useNow, useTx } from "@/components/sila/bits";
import { brokerFiles, nextStep } from "@/components/sila/broker";
import { Owed } from "@/components/sila/owed";
import { STAGE, STAGES } from "@/lib/sila/catalog";
import { DAY, isOpen, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

const TONE = { neutral: "text-muted", warn: "text-warn", bad: "text-bad", ok: "text-ok", mark: "text-mark" } as const;

/** The broker's desk: every client file by stage, each with the next step. Files complete themselves; nobody chases. */
export default function Desk() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const files = brokerFiles(st, me.org.id).sort((a, b) => a.eta.localeCompare(b.eta));
  const by = (k: (typeof STAGES)[number]) => files.filter((s) => stage(s) === k);
  const owes = files.some((s) => s.checklist.some((i) => i.owner === me.org.id && isOpen(i)));
  const declaredWeek = files.filter((s) => s.declaration.filedAt && now - new Date(s.declaration.filedAt).getTime() < 7 * DAY).length;
  const clients = new Set(files.map((s) => s.importer)).size;
  return (
    <>
      <PageHeader eyebrow={`${L(me.org.short)} · ${tx("Licence", "رخصة")} ${me.org.ids.brokerLicence ?? ""}`} title={lang === "ar" ? <>ملفات <em>العملاء</em></> : <>Client <em>files</em></>}
        sub={tx(`${files.length} files for ${clients} clients. Documents arrive into each file through Sila and are checked on arrival; you step in when a file is ready, or when something needs fixing.`, `${files.length} ملفات لـ ${clients} عملاء. تصل المستندات إلى كل ملف عبر صلة وتُفحص فور وصولها؛ تتدخل عندما يجهز الملف أو يحتاج شيء إلى تصحيح.`)} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Ready to declare", "جاهز للبيان")} value={by("ready").length} hint={tx("every document in and checked", "كل المستندات مقدّمة ومتحقق منها")} tone="ok" icon="filings" />
        <Stat label={tx("Problems to fix", "مشكلات للتصحيح")} value={by("problems").length} hint={tx("sent back to whoever owes them", "أُعيدت لمن يلتزم بها")} tone={by("problems").length ? "bad" : "ok"} icon="verify" />
        <Stat label={tx("Collecting", "جمع المستندات")} value={by("collecting").length} hint={tx(`${files.reduce((n, s) => n + s.checklist.filter(isOpen).length, 0)} documents outstanding`, `${files.reduce((n, s) => n + s.checklist.filter(isOpen).length, 0)} مستندات منتظرة`)} icon="queue" />
        <Stat label={tx("Declared this week", "مقدّمة هذا الأسبوع")} value={declaredWeek} hint={tx(`${by("released").length} released`, `${by("released").length} مُفرج عنها`)} icon="sent" />
      </div>
      {owes && <div className="mt-6"><Owed me={me} limit={4} /></div>}
      <div className="mt-6 grid gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {STAGES.map((k) => {
          const col = by(k);
          return (
            <section key={k} className="min-w-0">
              <div className="mb-3 flex items-center gap-2 px-1">
                <span className={cx("size-2 rounded-full", { collecting: "bg-info", problems: "bg-bad", ready: "bg-ok", declared: "bg-mark", released: "bg-faint" }[k])} />
                <h2 className="eyebrow text-navy-800">{L(STAGE[k].label)}</h2>
                <span className="ms-auto rounded-full bg-surface-2 px-2 text-[11px] tabular-nums text-muted">{col.length}</span>
              </div>
              <div className="space-y-3">
                {col.map((s) => {
                  const n = nextStep(s, st, me.org.id);
                  const Icon = MODE_ICON[s.mode];
                  return (
                    <Link key={s.id} href={`/broker/file/?id=${s.id}`} className="glass block min-w-0 rounded-2xl p-3.5 shadow-[0_12px_40px_-28px_rgb(6_18_42/0.35)] transition hover:border-line-strong hover:bg-white/80">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-faint"><span className="ltr font-mono">{s.id}</span><span className="inline-flex items-center gap-1"><Icon className="size-3.5" />{rel(s.eta, lang)}</span></div>
                      <div className="mt-1 text-[13px] font-semibold leading-snug text-fg">{L(s.goods)}</div>
                      <div className="mt-0.5 truncate text-[12px] text-muted">{L(st.orgs[s.importer].short)}</div>
                      <Progress s={s} className="mt-2.5" />
                      <div className={cx("mt-2 border-t border-line pt-2 text-[12px] font-medium leading-snug", TONE[n.tone])}>{L(n.text)}</div>
                    </Link>
                  );
                })}
                {col.length === 0 && <div className="rounded-2xl border border-dashed border-line-strong px-4 py-6 text-center text-[12px] text-faint">{tx("None", "لا شيء")}</div>}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
