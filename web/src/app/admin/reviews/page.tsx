"use client";
import { useState } from "react";
import { Eye, ScanText } from "lucide-react";
import { Badge, btn, Card, CardHeader, cx, Empty, PageHeader } from "@/components/ui";
import { OrgLine, rel, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { DOC, readField } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

/**
 * Fields Sila read with low confidence, for Sila to see how its reading performs. The company that uploaded each
 * document confirms or corrects the field in its own file; nobody at Sila changes what a document says.
 */
export default function Reviews() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  if (!me) return null;
  const st = me.st;
  const open = st.reviews.filter((r) => r.state === "open");
  const done = st.reviews.filter((r) => r.state !== "open");
  return (
    <>
      <PageHeader title={tx("Uncertain reads", "قراءات غير مؤكدة")} />
      <Card>
        <CardHeader title={tx("Waiting for the sender to confirm", "بانتظار تأكيد المرسل")} count={open.length} />
        {open.length === 0 ? <Empty icon="queue" title={tx("Nothing waiting", "لا شيء بالانتظار")} /> : (
          <ul className="divide-y divide-line">
            {open.map((r) => {
              const d = st.docs[r.doc];
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <ScanText className="size-5 shrink-0 text-sea-500" strokeWidth={1.5} />
                  <div className="min-w-0 flex-1 basis-64">
                    <div className="text-[13.5px] font-semibold">{L(DOC[d.type].name)} · {L(readField(r.field))}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted"><OrgLine org={st.orgs[d.submittedBy]} /> · <span className="ltr font-mono text-[12px]">{r.shipment}</span> · {rel(r.at, lang)}</div>
                  </div>
                  <span className="ltr font-mono text-[12.5px]">{r.read}</span>
                  <Badge tone={r.confidence < 65 ? "bad" : "warn"}>{r.confidence}% {tx("sure", "ثقة")}</Badge>
                  <button onClick={() => setView(r.doc)} aria-label={tx("View the document", "اعرض المستند")} title={tx("View the document", "اعرض المستند")} className={cx(btn.ghost, "px-2.5 py-1.5")}><Eye className="size-4" /></button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {done.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={tx("Confirmed by the sender", "أكّدها المرسل")} count={done.length} />
          <ul className="divide-y divide-line text-[12.5px]">
            {done.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-2.5">
                <span>{L(DOC[st.docs[r.doc].type].short)} · {L(readField(r.field))} · <span className="ltr font-mono">{r.value}</span>{r.state === "corrected" && <span className="text-muted"> ({tx("read as", "قُرئ")} <span className="ltr font-mono">{r.read}</span>)</span>}</span>
                <span className="flex items-center gap-2"><OrgLine org={st.orgs[st.docs[r.doc].submittedBy]} className="text-muted" /><Badge tone={r.state === "corrected" ? "warn" : "ok"}>{r.state === "corrected" ? tx("Corrected", "صُحّح") : tx("Confirmed", "أُكّد")}</Badge></span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
    </>
  );
}
