"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Empty } from "../ui";
import { useTx } from "./bits";
import { TitlePass } from "./title-pass";
import { SurrenderAnswer } from "./surrender";
import { fmtDate } from "@/lib/format";
import { type Bi, lowerFirst } from "@/lib/i18n";
import { bankSetHref } from "./bank-set";
import { setStanding } from "./bank-acts";
import { isOpen } from "@/lib/sila/engine";
import { canAnswerCollection } from "@/lib/sila/policy";
import { bankOpen, creditOf, examineBy, nextActs, titleNextNow } from "@/lib/sila/bank";
import { docsOn } from "@/lib/sila/view";
import type { Me } from "@/lib/sila/me";
import type { Doc, Shipment } from "@/lib/sila/types";
import { HOME } from "@/lib/sila/home";
import { eblReady } from "@/lib/sila/kyb";
import { certsToBank } from "@/lib/sila/originals";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** What a bank is on a file: by how the goods are paid for and to whom they are consigned. */
function bankRole(s: Shipment, org: string): Bi | undefined {
  if (s.bankHold?.bank === org) return b("The goods are consigned to you", "البضاعة مرسلة إليكم");
  if (s.sellerBank === org) return s.payment === "lc" ? b("Nominated bank", "البنك المسمّى") : b("Remitting bank", "البنك المرسِل");
  if (s.bank === org) return s.payment === "lc" ? b("Issuing bank", "البنك المُصدِر") : s.payment === "cad" ? b("Collecting bank", "البنك المحصِّل") : b("Buyer's bank", "بنك المشتري");
  return undefined;
}

/** For a bank, on each file it is named on: the credit's terms, and the document sets presented to it or through it. */
function BankFacts({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const org = me.org.id;
  const k = creditOf(me.st, s);
  const sets = (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === org || x.via === org) && !x.replacedBy);
  if (!k && !sets.length) return null;
  const amount = (n: number) => n.toLocaleString(HOME.locale[lang as "en" | "ar"], { maximumFractionDigits: 2, numberingSystem: "latn" } as Intl.NumberFormatOptions);
  return (
    <div className="mt-1 space-y-0.5 text-[12px] text-muted">
      {k && <div>{tx("Credit", "الاعتماد")} <span className="ltr font-mono">{k.ref}</span>{k.amount !== undefined ? ` · ${k.currency} ${amount(k.amount)}` : ""}{k.expiry ? tx(` · expires ${fmtDate(k.expiry, "en")}`, ` · ينتهي ${fmtDate(k.expiry, "ar")}`) : ""}</div>}
      {sets.map((x) => (
        <div key={x.id}>{x.to === org ? tx("Presented to you", "مقدّمة إليكم") : tx("Presented through you", "مقدّمة عبركم")}: <Link href={bankSetHref(me, s, x.id)} className="ltr font-mono font-medium text-accent-text">{x.id}</Link>{x.acts?.length ? ` · ${setStanding(me, s, x, lang)}` : ""}</div>
      ))}
      {s.bankHold?.bank === org && s.bankHold.released && <div>{tx(`Goods released to ${L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" })}${s.bankHold.released.ref ? ` · ${s.bankHold.released.ref}` : ""}`, `أُفرج عن البضاعة إلى ${L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" })}${s.bankHold.released.ref ? ` · ${s.bankHold.released.ref}` : ""}`)}</div>}
    </div>
  );
}

/** Whose file it is for the bank: the importer, for its own bank; the seller, for the bank it presents through. */
const clientOf = (s: Shipment, org: string) => (s.sellerBank === org && s.bank !== org && s.bankHold?.bank !== org ? s.exporter : s.importer);

/**
 * A bank's desk: its files under each client (the importer for its own bank, the seller for the bank it presents
 * through), the clients with something to do first, each file with what is its to do now (a collection to take on, the
 * credit to issue, documents presented to it), the credit's terms, what was presented and its own decisions. Each opens
 * in its space on the file.
 */
export function BankDesk({ me }: { me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st, org = me.org.id;
  const nm = (id: string) => L(st.orgs[id]?.short ?? { en: "", ar: "" });
  const todo = (s: Shipment): string | undefined => {
    if (canAnswerCollection(st, s, me.actor)) return tx("Handle the collection, or decline it", "اقبلوا التحصيل أو اعتذروا عنه");
    const owed = s.checklist.find((i) => i.owner === org && isOpen(i));
    if (owed) return tx(`Send the ${lowerFirst(owed.label.en)}`, `أرسلوا ${owed.label.ar}`);
    const set = (st.bankSets ?? []).find((x) => x.shipment === s.id && x.to === org && !x.replacedBy && bankOpen(s, x, st.bankSets));
    // a credit's documents are examined, within five banking days; a collection's are only presented to the importer (URC 522)
    const by = set && examineBy(set);
    if (set) return nextActs(s, set, st.bankSets).includes("remitted") ? tx(`Remit the proceeds to ${nm(s.exporter)}`, `حوّلوا الحصيلة إلى ${nm(s.exporter)}`)
      : set.acts?.length ? tx(`Record your next step on the documents presented ${fmtDate(set.presentedAt ?? set.at, "en")}`, `سجّلوا خطوتكم التالية على المستندات المقدّمة ${fmtDate(set.presentedAt ?? set.at, "ar")}`)
      // (with an eBL and no certificate on paper, the set is in hand once the eBL reaches the bank: only between verified companies)
      : !set.received && s.docs.some((id) => !!st.docs[id]?.ebl) && !certsToBank(st, s, set.docs).length ? (eblReady(st, org) ? undefined : tx("Add your company's papers: the eBL reaches you once Sila has verified you", "أضيفوا أوراق شركتكم: يصلكم سند الشحن الإلكتروني بعد أن توثّقكم صلة"))
      : !set.received ? tx(`Record the originals presented ${fmtDate(set.presentedAt ?? set.at, "en")} when they reach you`, `سجّلوا استلام أصول المستندات المقدّمة ${fmtDate(set.presentedAt ?? set.at, "ar")} عند وصولها`)
      : s.payment === "cad" ? tx(`Present the documents to ${nm(s.importer)}`, `قدّموا المستندات إلى ${nm(s.importer)}`)
      : tx(`Examine the documents presented ${fmtDate(set.presentedAt ?? set.at, "en")}${by ? `, by ${fmtDate(by, "en")}` : ""}`, `افحصوا المستندات المقدّمة ${fmtDate(set.presentedAt ?? set.at, "ar")}${by ? `، بحلول ${fmtDate(by, "ar")}` : ""}`);
    // goods consigned to this bank, not released yet: its release, or the eBL endorsed on, is what the importer waits for
    if (s.bankHold?.bank === org && !s.bankHold.released) return tx(`Give your release of the goods to ${nm(s.importer)}`, `أعطوا إفراجكم عن البضاعة إلى ${nm(s.importer)}`);
  };
  const files = st.shipments.filter((s) => !s.cancelled && !!bankRole(s, org))
    .map((s) => ({ s, now: todo(s) }))
    .sort((a, b) => Number(!!b.now) - Number(!!a.now));
  const clients = [...new Set(files.map((f) => clientOf(f.s, org)))]
    .map((c) => ({ c, files: files.filter((f) => clientOf(f.s, org) === c) }))
    .sort((a, b) => b.files.filter((f) => f.now).length - a.files.filter((f) => f.now).length || nm(a.c).localeCompare(nm(b.c)));
  if (!files.length) return <Card><CardHeader title={tx("Your files", "ملفاتكم")} /><Empty icon="archive" title={tx("No file names you yet", "لم يُسمّكم أي ملف بعد")} /></Card>;
  return (
    <div className="space-y-6">
      {clients.map(({ c, files }) => {
        const n = files.filter((f) => f.now).length;
        return (
          <Card key={c}>
            <CardHeader title={nm(c)} count={files.length} sub={n ? tx(`${n} to act on`, `${n} بانتظار إجرائكم`) : undefined} />
            <ul className="divide-y divide-line">
              {files.map(({ s, now }) => (
                <li key={s.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-3.5">
                  <div className="min-w-0 flex-1 basis-60">
                    <div className="text-[14px] font-semibold">{s.id} · {L(s.goods)}</div>
                    <div className="mt-0.5 text-[12.5px] text-muted">{L(bankRole(s, org)!)}</div>
                    {now && <div className="mt-0.5 text-[12.5px] font-medium text-fg">{now}</div>}
                    <BankFacts s={s} me={me} />
                  </div>
                  <Link href={`/trade/shipment/?id=${encodeURIComponent(s.id)}`} className={cx(now ? btn.primary : btn.secondary, "px-3 py-1.5")}>{tx("Open", "افتحوا")}</Link>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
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
  // surrendered to it for delivery, or paper originals asked of it: its answer
  const asked = rows.filter(({ d }) => d.ebl!.state === "surrendering" && d.ebl!.ask?.to === org);
  const rest = rows.filter((r) => !held.includes(r) && !asked.includes(r));
  // a carrier asked for a file's bill of lading, from its link to the file: an eBL it issues in Sila (drafted there,
  // checked by the shipper), a paper bill or a sea waybill it uploads as it issued it
  const toIssue = me.org.kind === "carrier"
    ? st.shipments.filter((s) => !s.cancelled && s.checklist.some((i) => (i.type === "BL" || i.type === "EBL") && i.owner === org && isOpen(i)))
      .map((s) => ({ s, token: st.requests.find((r) => r.shipment === s.id && r.to === org && r.state === "open")?.token }))
    : [];
  return (
    <div className="space-y-6">
      {toIssue.length > 0 && (
        <Card>
          <CardHeader title={tx("Bills of lading", "سندات الشحن")} count={toIssue.length} />
          <ul className="divide-y divide-line">
            {toIssue.map(({ s, token }) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <div className="min-w-0 flex-1 basis-60">
                  <div className="text-[14px] font-semibold">{s.id} · {L(s.goods)}</div>
                  <div className="mt-0.5 text-[12.5px] text-muted">{tx(`Shipper ${name(s.bl?.shipper ?? s.exporter)}`, `الشاحن ${name(s.bl?.shipper ?? s.exporter)}`)}{s.billKind === "ebl" ? tx(" · eBL", " · سند شحن إلكتروني") : ""}{s.bl?.state && !s.bl.doc ? ` · ${s.bl.state === "approved" ? tx("draft approved", "المسودة معتمدة") : s.bl.state === "checking" ? tx("draft with the shipper", "المسودة لدى الشاحن") : s.bl.state === "changes" ? tx("changes asked by the shipper", "طلب الشاحن تعديلات") : tx("draft", "مسودة")}` : ""}</div>
                </div>
                {token && (s.billKind === "ebl"
                  ? <Link href={`/trade/bl/?id=${encodeURIComponent(s.id)}`} className={cx(btn.primary, "px-3 py-1.5")}>{s.bl ? tx("Open the eBL", "افتحوا سند الشحن") : tx("Issue the eBL", "أصدروا سند الشحن")}</Link>
                  : <Link href={`/trade/shipment/?id=${encodeURIComponent(s.id)}`} className={cx(btn.primary, "px-3 py-1.5")}>{tx("Upload it", "ارفعوها")}</Link>)}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {asked.length > 0 && (
        <Card id="asked">
          <CardHeader title={tx("Asked of you", "المطلوب منكم")} count={asked.length} />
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
        <CardHeader title={tx("eBLs you hold", "سندات الشحن الإلكترونية لديكم")} count={held.length} />
        {!held.length ? <Empty icon="archive" title={tx("No eBL with you now", "لا سند شحن إلكتروني لديكم الآن")} /> : (
          <ul className="divide-y divide-line">
            {held.map(({ s, d }) => {
              const e = d.ebl!, last = e.steps.at(-1), next = titleNextNow(st, s, e, d.consignee), key = d.id;
              return (
                <li key={key} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="min-w-0 flex-1 basis-60">
                      <div className="text-[14px] font-semibold"><span className="ltr">{d.number}</span> · {s.id}</div>
                      <div className="mt-0.5 text-[12.5px] text-muted">{L(s.goods)} · {tx("issued by", "صادرة عن")} {name(e.carrier)}{last && last.by !== org ? (last.kind === "issued" ? <>, {fmtDate(last.at, lang)}</> : <> · {last.kind === "returned" ? tx("returned by", "أعادها") : tx("from", "من")} {name(last.by)}, {fmtDate(last.at, lang)}</>) : null}</div>
                      {me.org.kind === "bank" && bankRole(s, org) && <div className="mt-0.5 text-[12px] text-muted">{L(bankRole(s, org)!)}</div>}
                      {me.org.kind === "bank" && <BankFacts s={s} me={me} />}
                    </div>
                    {next.length > 0 && <button onClick={() => setOpen(open === key ? null : key)} className={cx(open === key ? btn.ghost : btn.primary, "px-3 py-1.5")}>{open === key ? tx("Close", "إغلاق") : tx("Pass on", "انقلوها")}</button>}
                    {!next.length && <span className="text-[12.5px] text-muted">{e.form === "straight" ? tx("A straight bill: its consignee surrenders it", "سند شحن اسمي: يسلّمه المرسل إليه") : tx("Surrender it to the carrier's agent for delivery", "سلّموها لوكيل الناقل لاستلام البضاعة")}</span>}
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
            <span className="text-[15px] font-semibold">{me.org.kind === "carrier" ? tx("Issued and passed on", "الصادرة والمنقولة") : tx("Passed on", "المنقولة")} <span className="text-muted">{rest.length}</span></span>
            {past ? <ChevronUp className="size-4 text-muted" /> : <ChevronDown className="size-4 text-muted" />}
          </button>
          {past && (
            <ul className="divide-y divide-line border-t border-line">
              {rest.map(({ s, d }) => {
                const e = d.ebl!;
                const where = e.state === "active" ? tx(`with ${name(e.holder)}`, `لدى ${name(e.holder)}`)
                  : e.state === "surrendering" ? tx(`with ${name(e.holder)}, ${e.ask?.why === "paper" ? "paper originals" : "surrender"} asked of ${name(e.ask?.to ?? e.carrier)}`, `لدى ${name(e.holder)}، ${e.ask?.why === "paper" ? "طُلبت أصول ورقية" : "طُلب التسليم"} من ${name(e.ask?.to ?? e.carrier)}`)
                  : e.state === "surrendered" ? tx(`surrendered to ${name(e.holder)}`, `سُلّمت إلى ${name(e.holder)}`) : e.state === "paper" ? tx("switched to paper", "حُوّلت إلى ورقية") : tx("on another platform", "على منصة أخرى");
                return <li key={d.id} className="px-5 py-3 text-[13px]"><span className="ltr font-medium">{d.number}</span> · {s.id} · <span className="text-muted">{where}</span></li>;
              })}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
