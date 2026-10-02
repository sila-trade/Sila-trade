"use client";
import { RotateCcw } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { StageBadge, useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, Flag, PageHeader, useConfirm } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/sila/me";
import { resetDemo, restoreFile } from "@/lib/sila/store";

/** Starting files again: every file at once, or one file, back to where it began. Only Sila's operators can. */
export default function Reset() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [confirming, ask] = useConfirm();
  if (!me) return null;
  const st = me.st;
  // files opened since the start have no starting point to go back to
  const files = st.shipments.filter((s) => s.createdAt <= st.seededAt).sort((a, b) => a.id.localeCompare(b.id));
  const again = { title: tx("Start this file again?", "البدء بهذا الملف من جديد؟"), body: tx("The file, its documents, requests, messages and history go back to where they started.", "يعود الملف ومستنداته وطلباته ورسائله وسجله إلى حيث بدأت."), confirm: tx("Start again", "ابدأ من جديد"), danger: true };
  return (
    <>
      {confirming}
      <PageHeader title={tx("Start over", "البدء من جديد")} sub={tx("Puts files back to where they started.", "يعيد الملفات إلى حيث بدأت.")} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader title={tx("One file", "ملف واحد")} count={files.length} />
          <ul className="divide-y divide-line">
            {files.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                <span className="min-w-0 flex-1 basis-56">
                  <span className="flex items-center gap-2"><span className="ltr font-mono text-[12px] text-faint">{s.id}</span><span className="truncate text-[13.5px] font-medium">{L(s.goods)}</span></span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted"><Flag cc={st.orgs[s.importer]?.country ?? "KW"} />{L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} · {tx("arrives", "الوصول")} {fmtDate(s.eta, lang)}</span>
                </span>
                <StageBadge s={s} />
                <button onClick={() => ask({ ...again, run: () => restoreFile(s.id) })} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}><RotateCcw className="size-3.5" />{tx("Start again", "ابدأ من جديد")}</button>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="self-start">
          <CardHeader title={tx("Every file", "كل الملفات")} />
          <div className="space-y-3 px-5 py-4">
            <p className="text-[13px] text-muted">{tx("Every file, document, request, message and notice goes back to its starting point, and files opened since are removed.", "تعود كل الملفات والمستندات والطلبات والرسائل والإشعارات إلى نقطة البداية، وتُحذف الملفات المفتوحة بعدها.")}</p>
            <button onClick={() => ask({ title: tx("Start every file again?", "البدء بكل الملفات من جديد؟"), body: tx("This affects everyone using Sila.", "يشمل ذلك كل من يستخدم صلة."), confirm: tx("Start over", "ابدأ من جديد"), danger: true, run: resetDemo })} className={btn.danger}>
              <RotateCcw className="size-4" />{tx("Start every file again", "ابدأ كل الملفات من جديد")}
            </button>
          </div>
        </Card>
      </div>
    </>
  );
}
