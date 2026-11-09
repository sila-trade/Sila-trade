"use client";
import { RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/i18n-provider";
import { PartiesLine, StageBadge, useSay, useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, PageHeader, useConfirm } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { LIVE } from "@/lib/mode";
import { useMe } from "@/lib/sila/me";
import { clearFiles, resetDemo, restoreFile } from "@/lib/sila/store";
import { clearAllFilesWords } from "@/lib/sila/admin-words";

/** Starting files again: every file at once, or one file, back to where it began. Only Sila's operators can; on the
 * live platform, only in a sandbox, by clearing every file (Clear). */
export default function Reset() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [confirming, ask] = useConfirm();
  if (!me) return null;
  if (LIVE) return <Clear />;
  const st = me.st;
  // files opened since the start have no starting point to go back to
  const files = st.shipments.filter((s) => s.createdAt <= st.seededAt).sort((a, b) => a.id.localeCompare(b.id));
  const again = { title: tx("Start this file again?", "البدء بهذا الملف من جديد؟"), body: tx("The file, its documents, requests, messages and history go back to where they started.", "يعود الملف ومستنداته وطلباته ورسائله وسجله إلى حيث بدأت."), confirm: tx("Start again", "ابدأوا من جديد"), danger: true };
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
                  <PartiesLine s={s} st={st} className="mt-0.5 text-[12px]" />
                  <span className="block text-[12px] text-faint">{tx("Arrives", "الوصول")} {fmtDate(s.eta, lang)}</span>
                </span>
                <StageBadge s={s} />
                <button onClick={() => ask({ ...again, run: () => restoreFile(s.id) })} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}><RotateCcw className="size-3.5" />{tx("Start again", "ابدأوا من جديد")}</button>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="self-start">
          <CardHeader title={tx("Every file", "كل الملفات")} />
          <div className="space-y-3 px-5 py-4">
            <p className="text-[13px] text-muted">{tx("Every file, document, request, message and notice goes back to its starting point, and files opened since are removed.", "تعود كل الملفات والمستندات والطلبات والرسائل والإشعارات إلى نقطة البداية، وتُحذف الملفات المفتوحة بعدها.")}</p>
            <button onClick={() => ask({ title: tx("Start every file again?", "البدء بكل الملفات من جديد؟"), body: tx("This affects everyone using Sila.", "يشمل ذلك كل من يستخدم صلة."), confirm: tx("Start over", "ابدأوا من جديد"), danger: true, run: resetDemo })} className={btn.danger}>
              <RotateCcw className="size-4" />{tx("Start every file again", "ابدأوا كل الملفات من جديد")}
            </button>
          </div>
        </Card>
      </div>
    </>
  );
}

/** A live sandbox starts over by clearing every shipment file: the companies, their people and papers stay. */
function Clear() {
  const me = useMe();
  const tx = useTx(), say = useSay();
  const [confirming, ask] = useConfirm();
  const [why, setWhy] = useState("");
  const [done, setDone] = useState(false);
  if (!me) return null;
  const n = me.st.shipments.length;
  return (
    <>
      {confirming}
      <PageHeader title={tx("Start over", "البدء من جديد")} sub={tx("Clears every shipment file in this sandbox.", "يمسح كل ملفات الشحنات في بيئة التجربة هذه.")} />
      <Card className="max-w-xl">
        <CardHeader title={tx("Every file", "كل الملفات")} count={n} />
        <div className="space-y-3 px-5 py-4">
          <p className="text-[13px] text-muted">{tx("Every shipment file goes, with its documents, requests, messages and notices. Companies, their people and their papers stay. The ledger keeps each file's history.", "تُحذف كل ملفات الشحنات مع مستنداتها وطلباتها ورسائلها وإشعاراتها. وتبقى الشركات وموظفوها وأوراقها، ويحتفظ السجل بتاريخ كل ملف.")}</p>
          <label className="block text-[13px] font-medium">{tx("Reason", "السبب")}
            <input value={why} onChange={(e) => setWhy(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-surface px-3 py-2 text-[13.5px]" />
          </label>
          {done && <p className="text-[13px] text-muted">{tx("Every file was cleared.", "مُسحت كل الملفات.")}</p>}
          <button disabled={!why.trim() || !n} onClick={() => ask({ title: say(clearAllFilesWords(n)), body: tx("This affects everyone using this sandbox and can't be undone.", "يشمل ذلك كل من يستخدم بيئة التجربة هذه، ولا يمكن التراجع عنه."), confirm: tx("Clear every file", "امسحوا كل الملفات"), danger: true,
            run: async () => { if (await clearFiles(me.actor, why)) { setWhy(""); setDone(true); } } })} className={btn.danger}>
            <Trash2 className="size-4" />{tx("Clear every file", "امسحوا كل الملفات")}
          </button>
        </div>
      </Card>
    </>
  );
}
