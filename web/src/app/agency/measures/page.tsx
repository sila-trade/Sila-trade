"use client";
import { ExternalLink } from "lucide-react";
import { MeasureRow } from "@/components/sila/agency";
import { useSay, useTx } from "@/components/sila/bits";
import { Card, CardHeader, Empty, PageHeader } from "@/components/ui";
import { agencyFiles, measuresFor } from "@/lib/sila/agency";
import { useMe } from "@/lib/sila/me";
import { filesWords } from "@/lib/sila/count-words";

/**
 * The measures of the agency's own circulars (a ban on goods from an origin, or every consignment sampled: PAFN
 * Resolution 6/2023 Art. 57–58), as Sila's reviewer recorded them with each circular's number: every file they cover
 * shows them, to the agency, the importer and the broker, before the goods ship. A measure comes onto Sila only from
 * the agency's published circular, and goes when a circular lifts it.
 */
export default function Measures() {
  const me = useMe();
  const tx = useTx(), say = useSay();
  if (!me) return null;
  const all = (me.st.measures ?? []).filter((m) => m.org === me.org.id);
  const active = all.filter((m) => !m.lifted).sort((a, b) => b.since.localeCompare(a.since));
  const lifted = all.filter((m) => m.lifted);
  const files = agencyFiles(me.st, me.org);
  const covered = (id: string) => files.filter((s) => measuresFor(me.st, s, me.org.id).some((m) => m.id === id)).length;
  const source = (url?: string) => url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-accent-text hover:underline">{tx("Circular", "التعميم")}<ExternalLink className="size-3" /></a> : null;
  return (
    <>
      <PageHeader title={tx("Precautionary measures", "الإجراءات الاحترازية")}
        sub={tx("From your circulars: Sila records each with its number, and lifts it when a circular does.", "من تعاميمكم: تسجّل صلة كل إجراء برقم تعميمه، وترفعه حين يرفعه تعميم.")} />
      <Card>
        <CardHeader title={tx("In force", "سارية")} count={active.length} />
        {active.length ? (
          <ul className="divide-y divide-line">
            {active.map((m) => { const n = covered(m.id); return <MeasureRow key={m.id} m={m} st={me.st} action={<span className="flex shrink-0 flex-col items-end gap-1.5"><span className="text-[12px] text-muted">{say(filesWords(n))}</span>{source(m.circular?.url)}</span>} />; })}
          </ul>
        ) : <Empty icon="verify" title={tx("No measures in force", "لا إجراءات سارية")} sub={tx("A measure you publish in a circular is recorded here, with the circular's number.", "يُسجَّل هنا كل إجراء تنشرونه في تعميم، برقم التعميم.")} />}
      </Card>
      {lifted.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={tx("Lifted", "مرفوعة")} count={lifted.length} />
          <ul className="divide-y divide-line">{lifted.map((m) => <MeasureRow key={m.id} m={m} st={me.st} action={source(m.lifted?.circular?.url ?? m.circular?.url)} />)}</ul>
        </Card>
      )}
    </>
  );
}
