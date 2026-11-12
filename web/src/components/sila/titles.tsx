"use client";
import { isBill } from "@/lib/sila/catalog";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Empty } from "../ui";
import { BlockHeader } from "./page-block";
import type { PageBlock } from "@/lib/sila/page";
import { bankRoleWords } from "@/lib/sila/desk-page";
import { useNow, useSay, useTx } from "./bits";
import { eblWhereWords, toIssueWords } from "@/lib/sila/ebl-words";
import { bankFileLine } from "@/lib/sila/bank-words";
import { deskStep } from "@/lib/sila/desk-card";
import { fileHref } from "@/lib/sila/actions";
import { TitlePass } from "./title-pass";
import { SurrenderAnswer } from "./surrender";
import { fmtDate } from "@/lib/format";
import { bankSetHref } from "./bank-set";
import { setStandingWords } from "@/lib/sila/bank-words";
import { isOpen } from "@/lib/sila/engine";
import { creditOf, titleNextNow } from "@/lib/sila/bank";
import { docsOn } from "@/lib/sila/view";
import type { Me } from "@/lib/sila/me";
import type { Doc, Shipment } from "@/lib/sila/types";
import { HOME } from "@/lib/sila/home";
import { T_TITLES_UI } from "@/lib/sila/trade-ui";


/** For a bank, on each file it is named on: the credit's terms, and the document sets presented to it or through it. */
function BankFacts({ s, me }: { s: Shipment; me: Me }) {
  const { lang } = useT();
  const say = useSay();
  const org = me.org.id;
  const k = creditOf(me.st, s);
  const sets = (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === org || x.via === org) && !x.replacedBy);
  if (!k && !sets.length) return null;
  const line = bankFileLine(me.st, s, org);
  const amount = (n: number) => n.toLocaleString(HOME.locale[lang as "en" | "ar"], { maximumFractionDigits: 2, numberingSystem: "latn" } as Intl.NumberFormatOptions);
  return (
    <div className="mt-1 space-y-0.5 text-[12px] text-muted">
      {k && <div>{say(T_TITLES_UI.credit)} <span className="ltr font-mono">{k.ref}</span>{k.amount !== undefined ? ` · ${k.currency} ${amount(k.amount)}` : ""}{say(line.expires)}</div>}
      {sets.map((x) => (
        <div key={x.id}>{s.payment === "lc" ? (x.to === org ? say(T_TITLES_UI.presentedToYou) : say(T_TITLES_UI.presentedThroughYou)) : x.to === org ? say(T_TITLES_UI.sentToYouForCollection) : say(T_TITLES_UI.sentForCollectionThroughYou)}: <Link href={bankSetHref(me, s, x.id)} className="ltr font-mono font-medium text-accent-text">{x.id}</Link>{x.acts?.length ? ` · ${setStandingWords(me.st, s, x, me.org.id)[lang]}` : ""}</div>
      ))}
      {line.released && <div>{say(line.released)}</div>}
    </div>
  );
}

/**
 * A bank's client on its desk, drawn from the desk's model (desk-page.ts deskPage): the client's files, those with
 * something to do first, each its role, its step when it is the bank's to take, its credit and the sets presented to it
 * or through it. Each opens in its space on the file.
 */
export function BankClient({ me, block }: { me: Me; block: PageBlock }) {
  const say = useSay();
  // (a set's number in a line opens the set: its page, from the bank's desk)
  const linked = (s: string, line: string) => {
    const ids = (me.st.bankSets ?? []).filter((x) => x.shipment === s).map((x) => x.id).filter((id) => line.includes(id));
    if (!ids.length) return line;
    const parts = line.split(new RegExp(`(${ids.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`));
    return parts.map((p, i) => { const set = me.st.bankSets?.find((x) => x.id === p); const file = set && me.st.shipments.find((x) => x.id === set.shipment);
      return set && file ? <Link key={i} href={bankSetHref(me, file, set.id)} className="ltr font-mono font-medium text-accent-text">{p}</Link> : <span key={i}>{p}</span>; });
  };
  return (
    <Card>
      <BlockHeader title={block.title} count={block.rows?.length} sub={block.line} />
      <ul className="divide-y divide-line">
        {(block.rows ?? []).map((r) => (
          <li key={r.key} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-3.5">
            <div className="min-w-0 flex-1 basis-60">
              <div className="text-[14px] font-semibold">{r.meta?.ref} · {say(r.heading)}</div>
              {r.line && <div className="mt-0.5 text-[12.5px] text-muted">{say(r.line)}</div>}
              {r.more?.map((x, i) => <div key={i} className={i === 0 && r.kind === "to act on" ? "mt-0.5 text-[12.5px] font-medium text-fg" : "mt-0.5 text-[12px] text-muted"}>{linked(r.key ?? "", say(x))}</div>)}
            </div>
            <Link href={`/trade/shipment/?id=${encodeURIComponent(r.key ?? "")}`} className={cx(r.kind === "to act on" ? btn.primary : btn.secondary, "px-3 py-1.5")}>{say(T_TITLES_UI.open)}</Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/**
 * A carrier's or a bank's desk: the eBLs it holds now, each passed on from here (TitlePass); the files it is named on
 * whose eBL hasn't reached it yet; and, one line each, the bills it issued or passed on, with who holds them now.
 */
export function TitlesDesk({ me }: { me: Me }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay(), now = useNow();
  const [open, setOpen] = useState<string | null>(null);
  const [past, setPast] = useState(false);
  const st = me.st, org = me.org.id;
  const name = (id: string) => L(st.orgs[id]?.short ?? { en: id, ar: id });
  const rows = st.shipments.flatMap((s) => docsOn(s).map((id) => st.docs[id]).filter((d): d is Doc => !!d?.ebl).map((d) => ({ s, d })))
    .filter(({ d }) => { const e = d.ebl!; return e.holder === org || e.carrier === org || e.steps.some((x) => x.by === org || x.to === org); });
  const held = rows.filter(({ d }) => d.ebl!.state === "active" && d.ebl!.holder === org);
  // surrendered to it for delivery, or paper originals asked of it: its answer
  const asked = rows.filter(({ d }) => d.ebl!.state === "surrendering" && d.ebl!.ask?.to === org);
  const rest = rows.filter((r) => !held.includes(r) && !asked.includes(r));
  // a carrier asked for a file's bill of lading, from its link to the file: an eBL it issues in Sila (drafted there,
  // checked by the shipper), a paper bill or a sea waybill it uploads as it issued it
  const toIssue = me.org.kind === "carrier"
    ? st.shipments.filter((s) => !s.cancelled && s.checklist.some((i) => isBill(i.type) && i.owner === org && isOpen(i)))
      .map((s) => ({ s, token: st.requests.find((r) => r.shipment === s.id && r.to === org && r.state === "open")?.token }))
    : [];
  return (
    <div className="space-y-6">
      {toIssue.length > 0 && (
        <Card>
          <CardHeader title={say(T_TITLES_UI.billsOfLading)} count={toIssue.length} />
          <ul className="divide-y divide-line">
            {toIssue.map(({ s, token }) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <div className="min-w-0 flex-1 basis-60">
                  <div className="text-[14px] font-semibold">{s.id} · {L(s.goods)}</div>
                  <div className="mt-0.5 text-[12.5px] text-muted">{say(toIssueWords(st, s))}</div>
                </div>
                {/* (its act as the line's step on the file has it: a draft to make, or nothing while the shipper's
                    verification is awaited; the card said "Issue the eBL" under "Nothing needs you", run L10, D461) */}
                {/* (the step opens the file, which leads with it and its own button; else the eBL drafted or issued, or
                    the file: "Open the file" opened the bill's page) */}
                {token && (() => { const step = deskStep(s, me, now, { L, lang, tx });
                  const bl = !step && s.billKind === "ebl" && !!s.bl;
                  const href = bl ? `/trade/bl/?id=${encodeURIComponent(s.id)}` : fileHref(me.ws, s.id);
                  return <Link href={href} className={cx(step ? btn.primary : btn.secondary, "px-3 py-1.5")}>{step ?? (bl ? say(T_TITLES_UI.openTheEbl) : say(T_TITLES_UI.openTheFile))}</Link>; })()}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {asked.length > 0 && (
        <Card id="asked">
          <CardHeader title={say(T_TITLES_UI.askedOfYou)} count={asked.length} />
          <ul className="divide-y divide-line">
            {asked.map(({ s, d }) => (
              <li key={d.id} className="px-5 py-4">
                <div className="text-[14px] font-semibold"><span className="ltr">{d.number}</span> · {s.id}</div>
                <div className="mt-2"><SurrenderAnswer s={s} me={me} doc={d} /></div>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {/* the eBLs with this company now; an empty card only when the desk has nothing else to show */}
      {(held.length > 0 || (!toIssue.length && !rest.length && !asked.length)) && <Card id="titles">
        <CardHeader title={say(T_TITLES_UI.eblsYouHold)} count={held.length} />
        {!held.length ? <Empty icon="archive" title={say(T_TITLES_UI.noEblWithYouNow)} /> : (
          <ul className="divide-y divide-line">
            {held.map(({ s, d }) => {
              const e = d.ebl!, last = e.steps.at(-1), next = titleNextNow(st, s, e, d.consignee), key = d.id;
              return (
                <li key={key} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="min-w-0 flex-1 basis-60">
                      <div className="text-[14px] font-semibold"><span className="ltr">{d.number}</span> · {s.id}</div>
                      <div className="mt-0.5 text-[12.5px] text-muted">{L(s.goods)} · {say(T_TITLES_UI.issuedBy)} {name(e.carrier)}{last && last.by !== org ? (last.kind === "issued" ? <>, {fmtDate(last.at, lang)}</> : <> · {last.kind === "returned" ? say(T_TITLES_UI.returnedBy) : say(T_TITLES_UI.from)} {name(last.by)}, {fmtDate(last.at, lang)}</>) : null}</div>
                      {me.org.kind === "bank" && bankRoleWords(s, org) && <div className="mt-0.5 text-[12px] text-muted">{L(bankRoleWords(s, org)!)}</div>}
                      {me.org.kind === "bank" && <BankFacts s={s} me={me} />}
                    </div>
                    {next.length > 0 && <button onClick={() => setOpen(open === key ? null : key)} className={cx(open === key ? btn.ghost : btn.primary, "px-3 py-1.5")}>{open === key ? say(T_TITLES_UI.close) : say(T_TITLES_UI.passOn)}</button>}
                    {!next.length && <span className="text-[12.5px] text-muted">{e.form === "straight" ? say(T_TITLES_UI.aStraightBillItsConsignee) : say(T_TITLES_UI.surrenderItToTheCarrier)}</span>}
                  </div>
                  {open === key && <div className="mt-3"><TitlePass s={s} doc={d} me={me} /></div>}
                </li>
              );
            })}
          </ul>
        )}
      </Card>}
      {rest.length > 0 && (
        <Card>
          <button onClick={() => setPast(!past)} className="flex w-full items-center justify-between px-5 py-4 text-start">
            <span className="text-[15px] font-semibold">{me.org.kind === "carrier" ? say(T_TITLES_UI.issuedAndPassedOn) : say(T_TITLES_UI.passedOn)} <span className="text-muted">{rest.length}</span></span>
            {past ? <ChevronUp className="size-4 text-muted" /> : <ChevronDown className="size-4 text-muted" />}
          </button>
          {past && (
            <ul className="divide-y divide-line border-t border-line">
              {rest.map(({ s, d }) => {
                const e = d.ebl!;
                const where = say(eblWhereWords(st, e));
                return <li key={d.id} className="px-5 py-3 text-[13px]"><span className="ltr font-medium">{d.number}</span> · {s.id} · <span className="text-muted">{where}</span></li>;
              })}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
