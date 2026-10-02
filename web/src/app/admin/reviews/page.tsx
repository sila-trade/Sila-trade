"use client";
import { useState } from "react";
import { Check, Eye, ScanText } from "lucide-react";
import { Badge, btn, Card, CardHeader, cx, Empty, field, PageHeader } from "@/components/ui";
import { OrgLine, rel, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { DOC } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { resolveReview } from "@/lib/sila/store";
import { useT } from "@/components/i18n-provider";

/** The review queue: readings Sila isn't sure about, checked by a person before anyone sees a result. */
/** The field Sila wasn't sure of, in the reviewer's language. */
const FIELDS: Record<string, { en: string; ar: string }> = { "country of origin": { en: "country of origin", ar: "بلد المنشأ" }, "legalisation stamp": { en: "legalisation stamp", ar: "ختم التصديق" } };

export default function Reviews() {
  const me = useMe();
  const { L, lang } = useT();
  const fieldName = (f: string) => L(FIELDS[f] ?? { en: f, ar: f });
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const [edit, setEdit] = useState<Record<string, string>>({});
  if (!me) return null;
  const st = me.st;
  const open = st.reviews.filter((r) => r.state === "open");
  const done = st.reviews.filter((r) => r.state !== "open");
  return (
    <>
      <PageHeader title={tx("Review queue", "قائمة المراجعة")}
        sub={tx("When Sila is not sure how it read a document, a person checks it, in Arabic and English, usually within 15 minutes. The sender sees \"being read\" until then.", "عندما لا تتأكد صلة من قراءة مستند يراجعه شخص بالعربية والإنجليزية، عادة خلال 15 دقيقة. يرى المرسل \"قيد القراءة\" حتى ذلك الحين.")} />
      <Card>
        <CardHeader title={tx("To check", "للمراجعة")} count={open.length} sub={tx("Cleared within 15 minutes in working hours.", "تُراجع خلال 15 دقيقة في ساعات العمل.")} />
        {open.length === 0 ? <Empty icon="queue" title={tx("Queue is clear", "القائمة فارغة")} /> : (
          <ul className="divide-y divide-line">
            {open.map((r) => {
              const d = st.docs[r.doc];
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <ScanText className="size-5 shrink-0 text-sea-500" strokeWidth={1.5} />
                  <div className="min-w-0 flex-1 basis-64">
                    <div className="text-[13.5px] font-semibold">{L(DOC[d.type].name)} · {fieldName(r.field)}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted"><OrgLine org={st.orgs[d.submittedBy]} /> · <span className="ltr font-mono text-[11.5px]">{r.shipment}</span> · {rel(r.at, lang)}</div>
                  </div>
                  <Badge tone={r.confidence < 65 ? "bad" : "warn"}>{r.confidence}% {tx("sure", "ثقة")}</Badge>
                  <input value={edit[r.id] ?? r.read} onChange={(e) => setEdit({ ...edit, [r.id]: e.target.value })} className={cx(field, "ltr w-64 py-2 font-mono text-[12.5px]")} />
                  <button onClick={() => setView(r.doc)} className={cx(btn.ghost, "px-2.5 py-1.5")}><Eye className="size-4" /></button>
                  <button onClick={() => resolveReview(me.actor, r.id, edit[r.id] ?? r.read)} className={cx(btn.primary, "px-3 py-1.5")}><Check className="size-4" />{(edit[r.id] ?? r.read) !== r.read ? tx("Correct", "تصحيح") : tx("Confirm", "تأكيد")}</button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {done.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={tx("Cleared", "تمت المراجعة")} count={done.length} />
          <ul className="divide-y divide-line text-[12.5px]">
            {done.map((r) => <li key={r.id} className="flex justify-between gap-3 px-5 py-2.5"><span>{L(DOC[st.docs[r.doc].type].short)} · {fieldName(r.field)} · <span className="ltr font-mono">{r.value}</span></span><Badge tone={r.state === "corrected" ? "info" : "ok"}>{r.state === "corrected" ? tx("Corrected", "صُحّح") : tx("Confirmed", "أُكّد")}</Badge></li>)}
          </ul>
        </Card>
      )}
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
    </>
  );
}
