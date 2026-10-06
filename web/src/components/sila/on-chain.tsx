"use client";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useT } from "../i18n-provider";
import { Card, CardHeader, More } from "../ui";
import { useTx } from "./bits";
import { TermHelp } from "./explain";
import { fmtDate, short } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { api } from "@/lib/live/api";
import type { ChainRecord, ChainRecords } from "@/lib/ledger/records";
import { DOC } from "@/lib/sila/catalog";
import { LIVE } from "@/lib/mode";
import type { DocType, Shipment, State } from "@/lib/sila/types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** An eBL's title move on chain, in DCSA's terms as the file names them. */
const ACTION: Record<string, Bi> = {
  ISSUE: b("Issued", "أُصدرت"),
  ARRIVE: b("Came from another platform", "وصلت من منصة أخرى"),
  TRANSFER_POSSESSION: b("Title transferred", "نُقلت الملكية"),
  REQUEST_SURRENDER_FOR_DELIVERY: b("Surrendered for delivery", "سُلّمت لاستلام البضاعة"),
  ACCEPT_SURRENDER_FOR_DELIVERY: b("Surrender accepted", "قُبل التسليم"),
  REQUEST_SURRENDER_FOR_AMENDMENT: b("Surrendered for amendment", "سُلّمت للتعديل"),
  AMEND: b("Amended", "عُدّلت"),
  REJECT_SURRENDER: b("Surrender refused", "رُفض التسليم"),
  SWITCH_TO_PAPER: b("Switched to paper", "حُوّلت إلى ورقية"),
  LEAVE_TO_PLATFORM: b("Moved to another platform", "انتقلت إلى منصة أخرى"),
};

/**
 * The file's records on the public chain, in the live product: each delivery the viewer sent or received and each
 * move of the file's eBLs, one line each (what, to whom, when, the transaction), the newest first. Only once the chain
 * holds something for this viewer.
 */
export function OnChain({ s, st }: { s: Shipment; st: State }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [r, setR] = useState<ChainRecords | null>(null);
  const steps = s.events.length;
  useEffect(() => {
    if (!LIVE) return;
    let live = true;
    api<ChainRecords>("GET", `/api/chain/file/${encodeURIComponent(s.id)}`).then((x) => live && setR(x)).catch(() => {});
    return () => { live = false; };
  }, [s.id, steps]);
  if (!r?.on || !r.acts.length) return null;
  const name = (org: string | null) => (org ? L(st.orgs[org]?.short ?? r.names[org] ?? b(org, org)) : "");
  const docName = (type: string) => L(DOC[type as DocType]?.short ?? DOC[type as DocType]?.name ?? b(type, type));
  const ebl = (doc: string) => st.docs[doc]?.number;
  const acts = [...r.acts].reverse();
  const waiting = acts.filter((a) => a.state === "waiting").length;
  const link = (h: string) => (r.explorer ? `${r.explorer.replace(/\/$/, "")}/tx/${h}` : null);
  const row = (a: ChainRecord, i: number) => {
    const title = a.kind === "delivery"
      ? tx(`${a.docs.map((d) => docName(d.type)).join(", ")} to ${a.to.map(name).join(", ")}`, `${a.docs.map((d) => docName(d.type)).join("، ")} إلى ${a.to.map(name).join("، ")}`)
      : `${tx("eBL", "البوليصة الإلكترونية")}${ebl(a.doc) ? ` ${ebl(a.doc)}` : ""}: ${L(ACTION[a.action] ?? b(a.action, a.action))}${a.to && a.action === "TRANSFER_POSSESSION" ? tx(` to ${name(a.to)}`, ` إلى ${name(a.to)}`) : ""}`;
    const by = a.kind === "delivery" ? name(a.from) : name(a.by);
    const href = a.tx ? link(a.tx) : null;
    return (
      <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-5 py-2.5 text-[12.5px]">
        <span className="min-w-0 flex-1 basis-64"><span className="text-fg">{title}</span><span className="text-muted"> · {by} · {fmtDate(a.at, lang)}</span></span>
        {a.state === "done" && a.tx
          ? href ? <a href={href} target="_blank" rel="noreferrer noopener" className="ltr inline-flex shrink-0 items-center gap-1 font-mono text-[11.5px] text-accent-text hover:underline">{short(a.tx)}<ExternalLink className="size-3" /></a>
            : <span className="ltr shrink-0 font-mono text-[11.5px] text-muted">{short(a.tx)}</span>
          : <span className="shrink-0 text-muted">{tx("Waiting", "بالانتظار")}</span>}
      </li>
    );
  };
  return (
    <Card className="min-w-0 max-w-4xl">
      <CardHeader title={<span className="inline-flex items-center gap-1">{tx("On the public chain", "على السلسلة العامة")}<TermHelp term="onChain" /></span>} count={acts.length}
        sub={waiting ? tx(`${waiting} waiting for the next round, within minutes`, `${waiting} بانتظار الجولة التالية، خلال دقائق`) : undefined} />
      <ul className="divide-y divide-line">{acts.slice(0, 6).map(row)}</ul>
      {acts.length > 6 && (
        <div className="border-t border-line px-5 py-2.5">
          <More show={tx(`Show all ${acts.length}`, `اعرض الكل (${acts.length})`)} hide={tx("Show fewer", "اعرض أقل")}>
            <ul className="-mx-5 mb-2 divide-y divide-line">{acts.slice(6).map((a, i) => row(a, i + 6))}</ul>
          </More>
        </div>
      )}
    </Card>
  );
}
