"use client";
import type { Bi } from "@/lib/i18n";
import { refusalWords } from "@/lib/sila/live-ui";
import { useEffect, useState } from "react";
import { ScanText } from "lucide-react";
import { api } from "@/lib/live/api";
import { Badge, btn, Card, CardHeader, Empty, PageHeader } from "@/components/ui";
import { useSay } from "@/components/sila/bits";
import { DOC } from "@/lib/sila/catalog";
import { useT } from "@/components/i18n-provider";
import { readAgreedWords, readSliceWords, readSlippedWords } from "@/lib/sila/admin-words";
import { AD_REVIEWS_UI } from "@/lib/sila/admin-ui";

/**
 * How Sila's reading performs, per document type. What Sila isn't sure it read is left empty on the sender's form for
 * them to fill from the document (the owner, 8 December); nobody at Sila changes what a document says.
 */
export default function Reviews() {
  return <Performance />;
}

type SliceStats = { language: string | null; method: string | null; documents: number; agreed: number; total: number; slipped: number; rate: number | null };
type TypeStats = { type: keyof typeof DOC; mode: "shadow" | "prefill"; documents: number; agreed: number; total: number; slipped?: number; rate: number | null; cleared: boolean; slices?: SliceStats[] };
type Stats = { on: boolean; reader: string | null; bar: number; min: number; types: TypeStats[] };

/**
 * The live product: how the reader performs per document type, measured on every document a sender states from an
 * uploaded file. Autofill reads every type onto senders' forms from the first document; the sender checks each field.
 */
function Performance() {
  const { L } = useT();
  const say = useSay();
  const [st, setSt] = useState<Stats | null>(null);
  const [problem, setProblem] = useState<Bi | null>(null);
  useEffect(() => { api<Stats>("GET", "/api/reader/stats").then(setSt).catch((e: unknown) => setProblem(refusalWords(e))); }, []);
  const set = (type: string, mode: "shadow" | "prefill") => api<Stats>("POST", "/api/reader/mode", { type, mode }).then(setSt).catch((e: unknown) => setProblem(refusalWords(e)));
  const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;
  return (
    <>
      <PageHeader title={say(AD_REVIEWS_UI.autofill)} sub={st?.on ? say(AD_REVIEWS_UI.silaReadsEachUploadedDocument) : undefined} />
      {problem && <p role="alert" className="mb-3 text-[12.5px] text-bad">{say(problem)}</p>}
      <Card>
        <CardHeader title={say(AD_REVIEWS_UI.byDocumentType)} count={st?.types.length} />
        {!st ? null : !st.on ? <Empty icon="queue" title={say(AD_REVIEWS_UI.noReaderIsOnSenders)} />
          : !st.types.length ? <Empty icon="queue" title={say(AD_REVIEWS_UI.noDocumentsMeasuredYet)} /> : (
          <ul className="divide-y divide-line">
            {st.types.map((t) => (
              <li key={t.type} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                <ScanText className="size-5 shrink-0 text-sea-500" strokeWidth={1.5} />
                <div className="min-w-0 flex-1 basis-56">
                  <div className="text-[13.5px] font-semibold">{L(DOC[t.type]?.name ?? { en: t.type, ar: t.type })}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{say(readAgreedWords(t.documents, t.agreed, t.total))}</div>
                  {!!t.slipped && <div className="mt-0.5 text-[12px] text-muted">{say(readSlippedWords(t.slipped))}</div>}
                  {/* by language and by method, where the type was read more than one way (audit 228 KRD-16) */}
                  {(t.slices?.length ?? 0) > 1 && t.slices!.map((x) => <div key={`${x.language}:${x.method}`} className="mt-0.5 text-[12px] text-muted">{say(readSliceWords(x))}{x.rate !== null && <span className="ltr ms-1 tabular-nums">{pct(x.rate)}</span>}</div>)}
                </div>
                {t.rate !== null && <span className="ltr text-[13px] font-semibold tabular-nums">{pct(t.rate)}</span>}
                {t.mode === "prefill" ? <Badge tone="ok">{say(AD_REVIEWS_UI.fillsForms)}</Badge> : null}
                {t.mode === "prefill"
                  ? <button onClick={() => void set(t.type, "shadow")} className={btn.ghost} title={say(AD_REVIEWS_UI.silaKeepsReadingThisType)}>{say(AD_REVIEWS_UI.stopFillingForms)}</button>
                  : <button onClick={() => void set(t.type, "prefill")} className={btn.secondary}>{say(AD_REVIEWS_UI.fillSendersForms)}</button>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

