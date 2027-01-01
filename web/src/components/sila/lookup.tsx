"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, Search, ShieldCheck } from "lucide-react";
import { useT } from "../i18n-provider";
import { useSay } from "./bits";
import { DocModal } from "./paper";
import { OlderFiles } from "./table";
import { btn, Card, CardHeader, cx, PageHeader, tap, Btn } from "../ui";
import { useMe } from "@/lib/sila/me";
import { LIVE } from "@/lib/mode";
import { lookUp } from "@/lib/live/state";
import type { Expected, NoAccess, Shipment, State } from "@/lib/sila/types";
import { fmtDate } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import { lookupPage } from "@/lib/sila/lookup";
import { countOf } from "@/lib/sila/msg";
import { CUSTOMS_DESK_UI, LOOKUP_UI } from "@/lib/sila/customs-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * One search box for every identifier customs already uses: a file's references and its documents' numbers. Customs and
 * the agencies each look up the files they can see: `files`, shown with `Row`.
 */
export function Lookup({ files: visible, Row, examples }: { files: Shipment[]; Row: (p: { s: Shipment; st: State }) => React.ReactNode; examples: string[] }) {
  const sp = useSearchParams();
  const me = useMe();
  const { L } = useT();
  const say = useSay();
  const [q, setQ] = useState(sp.get("q") ?? "");
  // an agency's desk looks up the files sent to it, customs' the files sent to customs
  const agency = me?.ws === "agency";
  // (the number looked up, once Sila answered: live, nothing is said of it before, and a failure says the look-up didn't
  // run, never that no file carries the number; audit CR3-004)
  const [ran, setRan] = useState(LIVE ? "" : sp.get("q") ?? "");
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<string | null>(null);
  // live, the desk holds its posts' files: the server finds the number at any post, and those files are asked for
  const [busy, setBusy] = useState(false);
  const run = (x: string) => {
    if (!LIVE) { setRan(x); return; }
    setBusy(true); setFailed(false);
    void lookUp(x).then(() => setRan(x), () => { setRan(""); setFailed(true); }).finally(() => setBusy(false));
  };
  const first = sp.get("q") ?? "";
  useEffect(() => { if (LIVE && first) void lookUp(first).then(() => setRan(first), () => setFailed(true)); }, [first]);
  if (!me) return null;
  const st = me.st;
  // the file's own references, and the numbers of its documents this desk sees (a road note, a certificate): the page
  // as its model has it (lookup.ts lookupPage)
  const page = lookupPage(st, visible, ran, agency);
  const files = (page?.data.files ?? []).map((id) => visible.find((s) => s.id === id)!);
  return (
    <>
      <PageHeader title={say(LOOKUP_UI.lookUpAndVerify)}
        sub={say(LOOKUP_UI.declarationBLAwbRoad)} />

      <Card className="mb-6 p-5">
        <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input maxLength={TEXT_MAX.search} value={q} onChange={(e) => setQ(e.target.value)} aria-label={say(LOOKUP_UI.numberToLookUp)} className="w-full rounded-xl border border-line bg-surface-solid/80 py-3 pe-3 ps-10 text-[14px] outline-none placeholder:text-faint focus:border-sea-400 max-sm:text-[16px]"
              placeholder={say(LOOKUP_UI.eGTd260884731)} />
          </div>
          <Btn wait={needOf([[!q.trim(), LOOKUP_UI.numberToLookUp]])} ask busy={busy} className={btn.primary}><Search className="size-4" />{say(LOOKUP_UI.lookUp)}</Btn>
        </form>
        {!LIVE && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
            <span>{say(LOOKUP_UI.try)}:</span>
            {examples.map((x) => <button key={x} onClick={() => { setQ(x); setRan(x); }} className={cx(tap, "ltr font-mono text-[12px] text-accent-text hover:underline")}>{x}</button>)}
          </div>
        )}
      </Card>

      {failed && <p role="alert" className="mb-6 text-[13px] text-bad">{say(LOOKUP_UI.notRun)}</p>}
      {page && (
        <div className="space-y-6">
          {(files.length > 0 || !page.data.withdrawn.length) && <Card>
            <CardHeader title={say(page.title)} />
            {files.length ? <div className="divide-y divide-line">{files.map((s) => <Row key={s.id} s={s} st={st} />)}</div> : <div className="space-y-1 px-5 py-4"><p className="text-[12.5px] text-muted">{say(page.none)}</p><OlderFiles /></div>}
          </Card>}
          {page.data.withdrawn.length > 0 && <WithdrawnCard ids={page.data.withdrawn} />}
          {page.docs.length > 0 && (
            <Card>
              <CardHeader title={say(LOOKUP_UI.registeredDocuments)} />
              <ul className="divide-y divide-line">
                {page.docs.map((r) => { const d = st.docs[r.data.doc]; return (
                  <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                    {r.verified ? <ShieldCheck className="size-4 shrink-0 text-ok" /> : <FileText className="size-4 shrink-0 text-faint" />}
                    <span className="min-w-0 flex-1 text-[13px]"><span className="font-medium">{L(r.name)}</span> · <span className="ltr font-mono text-[12px]">{d.number}</span>{r.issued && <> · {L(r.issued)}</>}{r.added && <span className="block text-[12px] text-muted">{L(r.added)}</span>}</span>
                    {r.data.open
                      ? <button onClick={() => setView(d.id)} className={cx(btn.ghost, "px-2.5 py-1.5")}>{say(UI.view)}</button>
                      : <span className="text-[12px] text-faint">{say(r.closed)}</span>}
                  </li>
                ); })}
              </ul>
            </Card>
          )}
        </div>
      )}
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
    </>
  );
}

/** Files whose importer withdrew customs' access after they reached it: their numbers alone (audit PRC-02, the owner,
 * 5 December: "Access withdrawn" and nothing more). */
export function WithdrawnCard({ ids }: { ids: string[] }) {
  const say = useSay();
  return (
    <Card>
      <CardHeader title={say(CUSTOMS_DESK_UI.accessWithdrawn)} count={ids.length} />
      <ul className="divide-y divide-line">{ids.map((id) => <li key={id} className="ltr px-5 py-2.5 text-start font-mono text-[12.5px]">{id}</li>)}</ul>
    </Card>
  );
}

/** A file customs had whose importer withdrew its access (State.noAccess): its number, the post, the day it arrives and
 * that access was withdrawn. It doesn't open. */
export function NoAccessRow({ w, status }: { w: NoAccess; status: boolean }) {
  const { L, lang } = useT();
  const say = useSay();
  return (
    <div className="px-5 py-3" data-row>
      <div className="flex items-baseline justify-between gap-3">
        <span className="ltr min-w-0 truncate font-mono text-[12.5px]">{w.id}</span>
        <span className="shrink-0 text-[12.5px] font-medium">{w.eta ? fmtDate(w.eta, lang) : ""}</span>
      </div>
      <div className="mt-0.5 flex items-baseline justify-between gap-3 text-[12px] text-muted">
        <span className="min-w-0 truncate">{L(POSTS[w.post]?.name ?? { en: w.post, ar: w.post })}</span>
        {status && <span className="shrink-0">{say(CUSTOMS_DESK_UI.accessWithdrawn)}</span>}
      </div>
    </div>
  );
}

/** How many files never sent to customs are expected at a post on a day (State.expected): the count alone, no company,
 * goods or number (audit 228 KGV-03). */
export function ExpectedRow({ x, status }: { x: Expected; status: boolean }) {
  const { L, lang } = useT();
  const say = useSay();
  return (
    <div className="px-5 py-3" data-row>
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-[13.5px] font-semibold">{say(countOf("file", x.n))}</span>
        <span className="shrink-0 text-[12.5px] font-medium">{fmtDate(`${x.day}T12:00:00Z`, lang)}</span>
      </div>
      <div className="mt-0.5 flex items-baseline justify-between gap-3 text-[12px] text-muted">
        <span className="min-w-0 truncate">{L(POSTS[x.post]?.name ?? { en: x.post, ar: x.post })}</span>
        {status && <span className="shrink-0">{say(CUSTOMS_DESK_UI.notGranted)}</span>}
      </div>
    </div>
  );
}
