"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Empty } from "../ui";
import { useTx } from "./bits";
import { TitlePass } from "./title-pass";
import { fmtDate } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { titleNext } from "@/lib/sila/parties";
import { eblReady } from "@/lib/sila/policy";
import { creditOf } from "@/lib/sila/bank";
import { bankSetHref } from "./bank-set";
import { docsOn } from "@/lib/sila/view";
import type { Me } from "@/lib/sila/me";
import type { Doc, Shipment } from "@/lib/sila/types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** What a bank is on a file: by how the goods are paid for and to whom they are consigned. */
function bankRole(s: Shipment, org: string): Bi | undefined {
  if (s.bankHold?.bank === org) return b("The goods are consigned to you", "البضاعة مرسلة إليكم");
  if (s.sellerBank === org) return s.payment === "lc" ? b("Nominated bank", "البنك المسمّى") : b("Remitting bank", "البنك المحوِّل");
  if (s.bank === org) return s.payment === "lc" ? b("Issuing bank", "البنك المُصدِر") : s.payment === "cad" ? b("Collecting bank", "البنك المحصِّل") : b("Buyer's bank", "بنك المشتري");
  return undefined;
}

/** For a bank, on each file it is named on: the credit's terms, and the document sets presented to it or through it. */
function BankFacts({ s, me }: { s: Shipment; me: Me }) {
  const { lang } = useT();
  const tx = useTx();
  const org = me.org.id;
  const k = creditOf(me.st, s);
  const sets = (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === org || x.via === org) && !x.replacedBy);
  if (!k && !sets.length) return null;
  const amount = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW" : "en-GB", { maximumFractionDigits: 2, numberingSystem: "latn" } as Intl.NumberFormatOptions);
  return (
    <div className="mt-1 space-y-0.5 text-[12px] text-muted">
      {k && <div>{tx("Credit", "الاعتماد")} <span className="ltr font-mono">{k.ref}</span>{k.amount !== undefined ? ` · ${k.currency} ${amount(k.amount)}` : ""}{k.expiry ? tx(` · expires ${fmtDate(k.expiry, "en")}`, ` · ينتهي ${fmtDate(k.expiry, "ar")}`) : ""}</div>}
      {sets.map((x) => (
        <div key={x.id}>{x.to === org ? tx("Presented to you", "مقدّمة إليكم") : tx("Presented through you", "مقدّمة عبركم")}: <Link href={bankSetHref(me, s, x.id)} className="ltr font-mono font-medium text-accent-text">{x.id}</Link></div>
      ))}
    </div>
  );
}

/**
 * A carrier's or a bank's desk: the eBLs it holds now, each passed on from here (TitlePass); the files it is named on
 * whose eBL hasn't reached it yet; and, one line each, the bills it issued or passed on, with who holds them now.
 */
export function TitlesDesk({ me }: { me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [open, setOpen] = useState<string | null>(null);
  const [past, setPast] = useState(false);
  const st = me.st, org = me.org.id;
  const name = (id: string) => L(st.orgs[id]?.short ?? { en: id, ar: id });
  const rows = st.shipments.flatMap((s) => docsOn(s).map((id) => st.docs[id]).filter((d): d is Doc => !!d?.ebl).map((d) => ({ s, d })))
    .filter(({ d }) => { const e = d.ebl!; return e.holder === org || e.carrier === org || e.steps.some((x) => x.by === org || x.to === org); });
  const held = rows.filter(({ d }) => d.ebl!.state === "active" && d.ebl!.holder === org);
  const rest = rows.filter((r) => !held.includes(r));
  // a bank named on a file whose eBL hasn't come to it
  const expected = me.org.kind === "bank"
    ? st.shipments.filter((s) => !s.cancelled && !!bankRole(s, org) && !rows.some((r) => r.s.id === s.id && r.d.ebl!.steps.some((x) => x.to === org)))
    : [];
  // a carrier asked to issue a file's bill of lading: from its own link to the file, where the bill is drafted
  const toIssue = me.org.kind === "carrier"
    ? st.shipments.filter((s) => !s.cancelled && (s.line === org || s.bl?.issuer === org) && !(s.bl?.state === "issued" && s.bl.doc))
      .map((s) => ({ s, token: st.requests.find((r) => r.shipment === s.id && r.to === org && r.state === "open")?.token }))
    : [];
  const ready = eblReady(st, org);
  return (
    <div className="space-y-6">
      {!ready && (
        <Card>
          <div className="flex flex-wrap items-center gap-3 px-5 py-4">
            <p className="min-w-0 flex-1 basis-60 text-[13px]">{tx("Sila verifies your company before an eBL can pass to or from you.", "توثّق صلة شركتكم قبل أن تنتقل إليكم أو منكم أي بوليصة إلكترونية.")}</p>
            <Link href="/trade/papers/" className={cx(btn.primary, "px-3 py-1.5")}>{tx("Company papers", "أوراق الشركة")}</Link>
          </div>
        </Card>
      )}
      {toIssue.length > 0 && (
        <Card>
          <CardHeader title={tx("Bills to issue", "بوالص للإصدار")} count={toIssue.length} />
          <ul className="divide-y divide-line">
            {toIssue.map(({ s, token }) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <div className="min-w-0 flex-1 basis-60">
                  <div className="text-[14px] font-semibold">{s.id} · {L(s.goods)}</div>
                  <div className="mt-0.5 text-[12.5px] text-muted">{tx(`Shipper ${name(s.bl?.shipper ?? s.exporter)}`, `الشاحن ${name(s.bl?.shipper ?? s.exporter)}`)}{s.bl?.state ? ` · ${s.bl.state === "approved" ? tx("draft approved", "المسودة معتمدة") : s.bl.state === "checking" ? tx("draft with the shipper", "المسودة لدى الشاحن") : s.bl.state === "changes" ? tx("changes asked by the shipper", "طلب الشاحن تعديلات") : tx("draft", "مسودة")}` : ""}</div>
                </div>
                {token && <Link href={`/request/bl/?t=${token}`} className={cx(btn.primary, "px-3 py-1.5")}>{tx("Open the bill", "افتح البوليصة")}</Link>}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Card>
        <CardHeader title={tx("eBLs you hold", "البوالص الإلكترونية لديكم")} count={held.length} />
        {!held.length ? <Empty icon="archive" title={tx("No eBL with you now", "لا بوليصة إلكترونية لديكم الآن")} /> : (
          <ul className="divide-y divide-line">
            {held.map(({ s, d }) => {
              const e = d.ebl!, last = e.steps.at(-1), next = titleNext(st, s, e), key = d.id;
              return (
                <li key={key} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="min-w-0 flex-1 basis-60">
                      <div className="text-[14px] font-semibold"><span className="ltr">{d.number}</span> · {s.id}</div>
                      <div className="mt-0.5 text-[12.5px] text-muted">{L(s.goods)} · {tx("issued by", "صادرة عن")} {name(e.carrier)}{last && last.by !== org ? <> · {last.kind === "returned" ? tx("returned by", "أعادها") : tx("from", "من")} {name(last.by)}, {fmtDate(last.at, lang)}</> : null}</div>
                      {me.org.kind === "bank" && bankRole(s, org) && <div className="mt-0.5 text-[12px] text-muted">{L(bankRole(s, org)!)}</div>}
                      {me.org.kind === "bank" && <BankFacts s={s} me={me} />}
                    </div>
                    {next.length > 0 && <button onClick={() => setOpen(open === key ? null : key)} className={cx(open === key ? btn.ghost : btn.primary, "px-3 py-1.5")}>{open === key ? tx("Close", "إغلاق") : tx("Pass on", "انقلها")}</button>}
                    {!next.length && <span className="text-[12.5px] text-muted">{e.form === "straight" ? tx("A straight bill: its consignee surrenders it", "بوليصة اسمية: يسلّمها المرسل إليه") : tx("Surrender it to the carrier's agent for delivery", "سلّمها لوكيل الناقل لاستلام البضاعة")}</span>}
                  </div>
                  {open === key && <div className="mt-3"><TitlePass s={s} doc={d} me={me} /></div>}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {expected.length > 0 && (
        <Card>
          <CardHeader title={tx("Named on these files", "مسمّاة في هذه الملفات")} count={expected.length} />
          <ul className="divide-y divide-line">
            {expected.map((s) => {
              const e = docsOn(s).map((id) => st.docs[id]?.ebl).find((x) => x?.state === "active");
              return (
                <li key={s.id} className="px-5 py-3.5">
                  <div className="text-[14px] font-semibold">{s.id} · {L(s.goods)}</div>
                  <div className="mt-0.5 text-[12.5px] text-muted">{L(bankRole(s, org)!)} · {e ? tx(`eBL with ${name(e.holder)}`, `البوليصة لدى ${name(e.holder)}`) : tx("No eBL issued yet", "لم تصدر بوليصة بعد")}</div>
                  <BankFacts s={s} me={me} />
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      {rest.length > 0 && (
        <Card>
          <button onClick={() => setPast(!past)} className="flex w-full items-center justify-between px-5 py-4 text-start">
            <span className="text-[15px] font-semibold">{me.org.kind === "carrier" ? tx("Issued and passed on", "الصادرة والمنقولة") : tx("Passed on", "المنقولة")} <span className="text-muted">{rest.length}</span></span>
            {past ? <ChevronUp className="size-4 text-muted" /> : <ChevronDown className="size-4 text-muted" />}
          </button>
          {past && (
            <ul className="divide-y divide-line border-t border-line">
              {rest.map(({ s, d }) => {
                const e = d.ebl!;
                const where = e.state === "active" ? tx(`with ${name(e.holder)}`, `لدى ${name(e.holder)}`) : e.state === "surrendered" ? tx(`surrendered to ${name(e.holder)}`, `سُلّمت إلى ${name(e.holder)}`) : e.state === "paper" ? tx("switched to paper", "حُوّلت إلى ورقية") : tx("on another platform", "على منصة أخرى");
                return <li key={d.id} className="px-5 py-3 text-[13px]"><span className="ltr font-medium">{d.number}</span> · {s.id} · <span className="text-muted">{where}</span></li>;
              })}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
