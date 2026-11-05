"use client";
import { arFor, lowerFirst, owns, upperFirst } from "@/lib/i18n";
import { ShareLink } from "./share-link";
import { requestChat, requestMessage } from "@/lib/sila/request-message";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Landmark, Plus } from "lucide-react";
import { fmtDate, kwDay } from "@/lib/format";
import { COUNTRY, DOC, docOn } from "@/lib/sila/catalog";
import { BANK_DOCS, creditNames, creditOf, notForBank } from "@/lib/sila/bank";
import { isOpen, partnersOf } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { closeBankSpace, nameBank, nameSellerBank, recordBankRelease, recordGuarantee, returnGuarantee, shareWithBank } from "@/lib/sila/store";
import { banksHere } from "@/lib/sila/banks";
import { bankJoined, canNameBank } from "@/lib/sila/policy";
import type { Shipment } from "@/lib/sila/types";
import { bankAtWork, bankRole, bankSpace, currentDocs, released } from "@/lib/sila/view";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, label, Modal } from "../ui";
import { useTx } from "./bits";
import { clock } from "@/lib/sila/env";
import { SignDrawer } from "../sign-drawer";
import { HOME } from "@/lib/sila/home";
import { PERIODS, periodText } from "@/lib/sila/periods";
import { permitsFirst } from "@/lib/sila/process";

const isEmail = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());

/** The banks this importer has shared a file with: picked again by name, without their e-mail. */
const banksOf = (me: Me) => [...new Set([...me.st.requests.filter((r) => r.from === me.org.id).map((r) => r.to), ...partnersOf(me.st, me.org.id)])].filter((o) => me.st.orgs[o]?.kind === "bank" && !me.st.orgs[o].removed);

/**
 * The importer's exchange space with its bank on this file: what it shared and what it asked for, until the space
 * closes. Shown when the file is paid through the banks, or once a space was opened.
 */
export function BankSpaceCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [sharing, setSharing] = useState<string | null>(null);
  const [naming, setNaming] = useState(false);
  if (me.org.id !== s.importer || s.cancelled) return null;
  const st = me.st;
  // the importer's own banks: the seller's bank has its link from the seller, never the importer's to manage
  const banks = [...new Set(st.requests.filter((r) => r.shipment === s.id && r.from === s.importer && st.orgs[r.to]?.kind === "bank").map((r) => r.to))];
  if (!banks.length && s.payment !== "lc" && s.payment !== "cad") return null;
  // paid through the banks: the bank the credit or the collection goes through, named first
  const unnamed = canNameBank(st, s, me.actor) && !s.bank;
  const what = s.payment === "lc" ? tx("letter of credit", "الاعتماد المستندي") : tx("collection", "التحصيل المستندي");
  // the bank's part on the file done (the documents released under the credit, the collection settled): its space shows
  // as finished, nothing more to send it (the owner, 3 November)
  const done = (bank: string) => bank === s.bank && !!s.bankSettled;
  const allDone = banks.length > 0 && banks.every(done);
  return (
    <Card id="bank">
      <CardHeader title={tx("Your bank", "بنككم")} count={banks.length || undefined}
        sub={s.bank ? tx(`${L(st.orgs[s.bank]?.short ?? { en: "", ar: "" })} is your bank for the ${what}: ${L(st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "المورد" })} presents the documents to it, and it records what it does with them here.`, `${L(st.orgs[s.bank]?.short ?? { en: "", ar: "" })} بنككم ${arFor(what)}: يقدّم المورد ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })} المستندات إليه، ويسجّل هنا ما يقوم به.`)
          : unnamed ? tx(`Name the bank your ${what} goes through. ${L(st.orgs[s.exporter]?.short ?? { en: "The supplier", ar: "المورد" })} presents the documents to it in Sila.`, `سمّوا البنك الذي يمر عبره ${what}، ويقدّم المورد ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })} المستندات إليه في صلة.`)
          : s.payment === "lc" ? tx("Send documents to your bank and ask it for the letter of credit, through a link that stays open while the credit runs.", "أرسلوا المستندات إلى بنككم واطلبوا منه الاعتماد المستندي عبر رابط يبقى مفتوحاً ما دام الاعتماد سارياً.")
          : tx(`Send documents to your bank through a link, open for ${periodText(PERIODS.bankSpaceDays).en} or until you close it.`, `أرسلوا المستندات إلى بنككم عبر رابط مفتوح ${periodText(PERIODS.bankSpaceDays).ar} أو حتى تغلقوه.`)}
        action={unnamed ? <button onClick={() => setNaming(true)} className={cx(btn.primary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Landmark className="size-4" />{tx("Name your bank", "سمّوا بنككم")}</button>
          : allDone ? undefined : <button onClick={() => setSharing("")} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Send", "أرسلوا")}</button>} />
      {banks.length > 0 && (
        <ul className="divide-y divide-line">
          {banks.map((bank) => {
            const space = bankSpace(st, s, bank);
            const last = st.requests.filter((r) => r.shipment === s.id && r.to === bank).sort((a, b) => b.at.localeCompare(a.at))[0];
            const shared = currentDocs(st, s).filter((d) => released(s, bank, d));
            const owed = s.checklist.filter((i) => i.owner === bank && isOpen(i)), finished = done(bank);
            return (
              <li key={bank} className="space-y-1 px-5 py-3 text-[12.5px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 font-medium"><Landmark className="size-4 shrink-0 text-faint" /><span dir="auto" className="truncate">{L(st.orgs[bank]?.short ?? { en: "", ar: "" })}</span></span>
                  <span className="shrink-0 text-muted">{finished ? tx(`Finished ${fmtDate(s.bankSettled, "en")}`, `انتهت ${fmtDate(s.bankSettled, "ar")}`) : !space ? tx("Closed", "مغلقة") : space.until && !bankRole(s, space.to) ? tx(`Open until ${fmtDate(space.until, "en")}`, `مفتوحة حتى ${fmtDate(space.until, "ar")}`) : tx("Open", "مفتوحة")}</span>
                </div>
                <div className="text-muted">
                  {[shared.length ? tx(`${shared.length} sent`, `${shared.length} مرسلة`) : "", owed.length ? tx(`Waiting for ${owed.map((i) => L(DOC[i.type] && i.type !== "OTHER" ? docOn(s, i.type, "short") : i.label)).join(", ")}`, `بانتظار ${owed.map((i) => L(DOC[i.type] && i.type !== "OTHER" ? docOn(s, i.type, "short") : i.label)).join("، ")}`) : ""].filter(Boolean).join(" · ") || tx("Nothing waiting", "لا شيء بالانتظار")}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  {space && !finished && <button onClick={() => setSharing(bank)} className="font-medium text-accent-text">{tx("Send more", "أرسلوا المزيد")}</button>}
                  {last && <Link href={`/request/?t=${last.token}`} className="inline-flex items-center gap-1 font-medium text-accent-text">{tx("See what the bank sees", "اعرضوا ما يراه البنك")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>}
                  {(space || owed.length > 0) && !finished && !bankAtWork(me.st, s, bank) && <button onClick={() => closeBankSpace(me.actor, s.id, bank)} className="font-medium text-muted hover:text-fg">{tx("Close the space", "أغلقوا المساحة")}</button>}
                </div>
                {/* the bank's link, sent however the bank already talks (one that hasn't joined the file hears of it only so) */}
                {space && last && !finished && !bankJoined(st, s, bank) && <div className="text-muted">{tx("It isn't on Sila and Sila doesn't e-mail it, so send it the link below. It works on the file from there.", "غير مسجّل في صلة ولا ترسل إليه صلة بريداً، فأرسلوا إليه الرابط أدناه، ويعمل على الملف منه.")}</div>}
                {space && last && !finished && (() => {
                  const url = `${location.origin}/request/?t=${last.token}`, m = requestMessage(st, s, last, url);
                  return <ShareLink url={url} chat={requestChat(st, s, last, url)} title={m.subject} className="pt-1.5" />;
                })()}
                {!space && last?.until && <div className="text-faint">{tx(`Closed ${fmtDate(last.until, lang)}`, `أُغلقت ${fmtDate(last.until, lang)}`)}</div>}
              </li>
            );
          })}
        </ul>
      )}
      {sharing !== null && <ShareWithBank s={s} me={me} bank={sharing} onClose={() => setSharing(null)} />}
      <NameBank s={s} me={me} open={naming} onClose={() => setNaming(false)} />
    </Card>
  );
}

/** What to share with the bank and what to ask it for, then one act that releases the documents to it. */
function ShareWithBank({ s, me, bank: given, onClose }: { s: Shipment; me: Me; bank: string; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const st = me.st;
  const known = banksOf(me);
  const [bank, setBank] = useState(given || known[0] || "__new");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  // a bank named a moment ago is this screen's own record of it until the server's arrives: then it is the file's bank
  const target = bank !== "__new" && !st.orgs[bank] && given && st.orgs[given] ? given : bank;
  // only what a bank works with: never the broker's appointment or the company's own papers
  const docs = currentDocs(st, s).map((id) => st.docs[id]).filter((d) => d && !notForBank(d) && !(target !== "__new" && released(s, target, d.id))).sort((a, b) => b.at.localeCompare(a.at));
  // only what a bank issues: the credit, a guarantee, its advices
  const askable = s.checklist.filter((i) => i.owner === s.importer && isOpen(i) && BANK_DOCS.includes(i.type));
  const [picked, setPicked] = useState<string[]>([]);
  const [ask, setAsk] = useState<string[]>(() => askable.filter((i) => i.type === "LC").map((i) => i.key));
  const toggle = (xs: string[], set: (v: string[]) => void, x: string) => set(xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
  const bankOk = bank !== "__new" || (!!name.trim() && isEmail(email));
  const send = () => { shareWithBank(me.actor, s.id, target === "__new" ? { name: name.trim(), email: email.trim(), country: HOME.country } : target, picked, ask); onClose(); };
  return (
    <Modal open wide onClose={onClose} title={tx("Send to your bank", "أرسلوا إلى بنككم")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!bankOk || (!picked.length && !ask.length)} onClick={send} className={btn.primary}>{tx("Send", "أرسلوا")}</button>
      </>}>
      <div className="space-y-5">
        <section className="grid gap-3 sm:grid-cols-2">
          {known.length > 0 && !given && (
            <div className="sm:col-span-2"><label className={label} htmlFor="bs-which">{tx("Bank", "البنك")}</label>
              <select id="bs-which" value={bank} onChange={(e) => setBank(e.target.value)} className={field}>
                {known.map((o) => <option key={o} value={o}>{L(st.orgs[o]?.short ?? { en: o, ar: o })}</option>)}
                <option value="__new">{tx("Another bank", "بنك آخر")}</option>
              </select></div>
          )}
          {bank === "__new" && <>
            <div><label className={label} htmlFor="bs-name">{tx("Bank", "البنك")}</label><BankPick id="bs-name" value={name} onChange={setName} /></div>
            <div><label className={label} htmlFor="bs-email">{tx("Your contact's e-mail there", "بريد من تتعاملون معه هناك")}</label><input id="bs-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cx(field, "ltr")} /></div>
          </>}
        </section>
        {askable.length > 0 && (
          <section>
            <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("Ask the bank to upload", "اطلبوا من البنك رفع")}</h3>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {askable.map((i) => (
                <li key={i.key}><label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 hover:bg-surface-2">
                  <input type="checkbox" checked={ask.includes(i.key)} onChange={() => toggle(ask, setAsk, i.key)} className="size-4 shrink-0 accent-sea-500" />
                  <span className="min-w-0 flex-1 text-[13px] font-medium">{L(i.label)}</span>
                </label></li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("From the file", "من الملف")}</h3>
          {docs.length ? (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {docs.map((d) => (
                <li key={d.id}><label className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 hover:bg-surface-2">
                  <input type="checkbox" checked={picked.includes(d.id)} onChange={() => toggle(picked, setPicked, d.id)} className="mt-0.5 size-4 shrink-0 accent-sea-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium">{L(docOn(s, d.type))}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                    <span className="block text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })} · {fmtDate(d.at, lang)}</span>
                  </span>
                </label></li>
              ))}
            </ul>
          ) : <p className="text-[12.5px] text-muted">{tx("No documents in the file yet.", "لا مستندات في الملف بعد.")}</p>}
        </section>
      </div>
    </Modal>
  );
}

/** A bank licensed in Kuwait, picked by name (banks.ts). */
function BankPick({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
      <option value="">{tx("Pick your bank", "اختاروا بنككم")}</option>
      {banksHere().map((x) => <option key={x.id} value={x.name.en}>{L(x.name)}</option>)}
    </select>
  );
}

/**
 * The importer names the bank its credit or its collection goes through: one it has worked with on Sila, or one of
 * the banks licensed in Kuwait with its trade finance contact's e-mail. Nothing is shared with it by naming it.
 */
export function NameBank({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const known = banksOf(me);
  const [bank, setBank] = useState(known[0] ?? "__new");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const ok = bank !== "__new" || (!!name && isEmail(email));
  // under a credit still to come, naming the bank asks it for the credit in the same act, with what the importer applies
  // with: the supplier's proforma invoice (and the contract, when one is on the file); nothing else goes to it
  const credit = s.checklist.find((i) => i.type === "LC" && i.owner === s.importer && isOpen(i));
  const sale = s.checklist.filter((i) => (i.type === "PROFORMA" || i.type === "CONTRACT") && !!i.doc).map((i) => i.doc!);
  // the permits the goods need before they ship go with the request; one not in yet is said here (the bank decides)
  const permits = credit ? permitsFirst(s) : [], permitsIn = permits.filter((i) => !isOpen(i)), permitsOut = permits.filter(isOpen);
  const named = (xs: typeof permits, en: boolean) => xs.map((i) => (en ? `the ${lowerFirst(docOn(s, i.type).en)}` : docOn(s, i.type).ar)).join(en ? ", " : "، ");
  const name_ = () => {
    const target = bank === "__new" ? { name, email: email.trim(), country: HOME.country } : bank;
    nameBank(me.actor, s.id, target);
    if (credit) shareWithBank(me.actor, s.id, target, sale, [credit.key]);
    onClose();
  };
  return (<>
    <Modal open={open} onClose={onClose} title={tx("Name your bank", "سمّوا بنككم")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={name_} className={btn.primary}>{credit ? tx("Name it and ask for the credit", "سمّوه واطلبوا الاعتماد") : tx("Name the bank", "سمّوا البنك")}</button>
      </>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{s.payment === "lc" ? tx(`The bank that issues your letter of credit. Sila sends it ${[...(sale.length ? ["the supplier's proforma invoice"] : []), "your import licence", ...(permitsIn.length ? [named(permitsIn, true)] : [])].join(", ").replace(/, ([^,]*)$/, " and $1")} with your request. It asks you here for anything else it needs.`, `البنك الذي يصدر اعتمادكم المستندي. ترسل صلة إليه ${sale.length ? "فاتورة المورد المبدئية و" : ""}رخصة استيرادكم${permitsIn.length ? ` و${named(permitsIn, false)}` : ""} مع طلبكم، ويطلب منكم هنا أي مستند آخر يحتاجه.`)
          : s.collection === "da" ? tx("The bank that collects for the supplier: it holds the documents and hands them to you when you accept the draft, recording each step here with its reference.", "البنك الذي يحصّل لصالح المورد: يحتفظ بالمستندات ويسلّمها إليكم عند قبولكم الكمبيالة، ويسجّل هنا كل خطوة بمرجعها.")
          : tx("The bank that collects for the supplier: it holds the documents and hands them to you when you pay, recording each step here with its reference.", "البنك الذي يحصّل لصالح المورد: يحتفظ بالمستندات ويسلّمها إليكم عند السداد، ويسجّل هنا كل خطوة بمرجعها.")}</p>
        {/* financing chosen with the file: the bank named is asked for it at the same time, and decides it first */}
        {s.financing && !s.financing.answer && <p className="text-[13px] text-muted">{s.financing.kind === "murabaha" ? tx("It is asked for Murabaha at the same time, and decides it under its own reference.", "ويُطلب منه المرابحة في الوقت نفسه، ويقرّرها بمرجعه.") : tx("It is asked for the import loan against a trust receipt at the same time, and decides it under its own reference.", "ويُطلب منه قرض الاستيراد مقابل إيصال الأمانة في الوقت نفسه، ويقرّره بمرجعه.")}</p>}
        {permitsOut.length > 0 && <p className="text-[13px] text-muted">{tx(`${upperFirst(named(permitsOut, true))} isn't in yet. The bank checks the goods may be imported before it opens the credit: get it first.`, `لم يرد ${named(permitsOut, false)} بعد. يتحقق البنك من جواز استيراد البضاعة قبل فتح الاعتماد، فاحصلوا عليه أولاً.`)}</p>}
        {known.length > 0 && (
          <div><label className={label} htmlFor="nb-which">{tx("Bank", "البنك")}</label>
            <select id="nb-which" value={bank} onChange={(e) => setBank(e.target.value)} className={field}>
              {known.map((o) => {
                // (two banks known by the same name: each by its contact's address too)
                const nm = L(me.st.orgs[o]?.short ?? { en: o, ar: o });
                const twin = known.some((x) => x !== o && L(me.st.orgs[x]?.short ?? { en: x, ar: x }) === nm);
                return <option key={o} value={o}>{twin && me.st.orgs[o]?.email ? `${nm} · ${me.st.orgs[o].email}` : nm}</option>;
              })}
              <option value="__new">{tx("Another bank", "بنك آخر")}</option>
            </select></div>
        )}
        {bank === "__new" && <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="nb-name">{known.length ? tx("Which bank", "أي بنك") : tx("Bank", "البنك")}</label><BankPick id="nb-name" value={name} onChange={setName} /></div>
          <div><label className={label} htmlFor="nb-email">{tx("Your contact's e-mail there", "بريد من تتعاملون معه هناك")}</label><input id="nb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cx(field, "ltr")} /></div>
        </div>}
      </div>
    </Modal>
  </>);
}

/**
 * The importer's bank isn't on Sila and released the documents in its own system: the importer records the release here
 * with the bank's reference and the day, signed, and its broker declares from them. The release is the bank's.
 */
export function RecordBankRelease({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const today = kwDay(clock()), from = kwDay(s.createdAt);
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(today);
  const [signing, setSigning] = useState(false);
  const bank = L(me.st.orgs[s.bank ?? ""]?.short ?? { en: "", ar: "" });
  const ok = !!ref.trim() && !!on && on <= today && on >= from;
  const given = s.mode === "sea" && (s.billKind ?? "paper") === "paper" ? tx("the bill of lading endorsed to you, or its release letter", "بتظهير سند الشحن إليكم أو بخطاب الإفراج") : tx("its release letter", "بخطاب الإفراج");
  const how = s.payment === "lc" ? tx("once you settled under the credit", "بعد تسويتكم بموجب الاعتماد") : s.collection === "da" ? tx("against your acceptance of the draft", "مقابل قبولكم الكمبيالة") : tx("against your payment", "مقابل سدادكم");
  return (<>
    <Modal open={open && !signing} onClose={onClose} title={tx(`Record the release by ${bank}`, `سجّلوا إفراج ${bank}`)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجعوا ووقّعوا")}</button>
      </>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{tx(`${bank} released the documents to you ${how}: ${given}. Give its reference for the release, as on its letter or advice.`, `أفرج ${bank} لكم عن المستندات ${how}: ${given}. أدخلوا مرجعه للإفراج كما في خطابه أو إشعاره.`)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="br-ref">{tx("The bank's reference", "مرجع البنك")}</label><input id="br-ref" value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="br-on">{tx("Released on", "تاريخ الإفراج")}</label><input id="br-on" type="date" value={on} min={from} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>
        </div>
      </div>
    </Modal>
    <SignDrawer open={signing} onClose={() => setSigning(false)} act={{ name: "recordBankRelease", subject: s.id }}
      title={tx(`Release of the documents by ${bank}`, `إفراج ${bank} عن المستندات`)}
      fields={[
        { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
        { label: tx("Bank", "البنك"), value: bank },
        { label: tx("The bank's reference", "مرجع البنك"), value: ref.trim(), mono: true },
        { label: tx("Released on", "تاريخ الإفراج"), value: fmtDate(`${on}T12:00:00Z`, lang) },
      ]}
      confirmLabel={tx("Sign and record", "وقّعوا وسجّلوا")}
      onSigned={() => { recordBankRelease(me.actor, s.id, ref.trim(), new Date(`${on}T12:00:00Z`).toISOString()); setSigning(false); setRef(""); onClose(); }} />
  </>);
}

/**
 * The goods arrived before the original bills of lading: the importer records the shipping guarantee its bank issued
 * to the carrier, with the bank's reference and the day, signed. The shipping agent issues the delivery order against
 * it. The guarantee is the bank's.
 */
export function RecordGuarantee({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const today = kwDay(clock()), from = kwDay(s.createdAt);
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(today);
  const [signing, setSigning] = useState(false);
  const bank = L(me.st.orgs[s.bank ?? ""]?.short ?? { en: "your bank", ar: "بنككم" });
  const agent = L(me.st.orgs[s.agent ?? ""]?.short ?? { en: "the shipping agent", ar: "الوكيل الملاحي" });
  const ok = !!ref.trim() && !!on && on <= today && on >= from;
  return (<>
    <Modal open={open && !signing} onClose={onClose} title={tx("Record a shipping guarantee", "سجّلوا ضماناً ملاحياً")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجعوا ووقّعوا")}</button>
      </>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{/* (where the originals are, with the bank or not sent to it yet, the step that opens this says already) */}
          {tx(`The goods are in and you don't hold an original bill of lading. ${owns(bank)} shipping guarantee to the carrier lets ${agent} issue the delivery order without one. Give the bank's reference for it, as on the guarantee.`, `وصلت البضاعة ولا تحملون أصلاً لسند الشحن. ويتيح الضمان الملاحي من ${bank} للناقل أن يصدر ${s.agent ? `الوكيل الملاحي ${agent}` : agent} إذن التسليم دون أصل. أدخلوا مرجع البنك له كما في الضمان.`)}</p>
        {s.payment === "lc" && <p className="text-[13px] text-muted">{tx("Under a credit, banks issue it against your undertaking to take up the documents whatever their discrepancies.", "وفي الاعتماد المستندي تصدره البنوك مقابل تعهدكم بقبول المستندات أياً كانت مخالفاتها.")}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="sg-ref">{tx("The bank's reference", "مرجع البنك")}</label><input id="sg-ref" value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="sg-on">{tx("Issued on", "تاريخ الإصدار")}</label><input id="sg-on" type="date" value={on} min={from} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>
        </div>
      </div>
    </Modal>
    <SignDrawer open={signing} onClose={() => setSigning(false)} act={{ name: "recordGuarantee", subject: s.id }}
      title={tx(`Shipping guarantee from ${bank}`, `الضمان الملاحي من ${bank}`)}
      fields={[
        { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
        { label: tx("Bank", "البنك"), value: bank },
        { label: tx("The bank's reference", "مرجع البنك"), value: ref.trim(), mono: true },
        { label: tx("Issued on", "تاريخ الإصدار"), value: fmtDate(`${on}T12:00:00Z`, lang) },
      ]}
      confirmLabel={tx("Sign and record", "وقّعوا وسجّلوا")}
      onSigned={() => { recordGuarantee(me.actor, s.id, ref.trim(), new Date(`${on}T12:00:00Z`).toISOString()); setSigning(false); setRef(""); onClose(); }} />
  </>);
}

/** Delivered against the bank's shipping guarantee: an original bill handed to the shipping agent, which returns the guarantee to the bank. */
export function ReturnGuarantee({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const g = s.guarantee;
  if (!g) return null;
  const bank = L(me.st.orgs[g.bank ?? ""]?.short ?? { en: "the bank", ar: "البنك" });
  const agent = L(me.st.orgs[s.agent ?? ""]?.short ?? { en: "the shipping agent", ar: "الوكيل الملاحي" });
  const isAgent = me.org.id === s.agent;
  return (
    <Modal open={open} onClose={onClose} title={isAgent ? tx("Record the original bill of lading taken", "سجّلوا تسلّم أصل سند الشحن") : tx("Record the original bill of lading handed in", "سجّلوا تسليم أصل سند الشحن")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button onClick={() => { returnGuarantee(me.actor, s.id); onClose(); }} className={btn.primary}>{tx("Record it", "سجّلوه")}</button>
      </>}>
      <p className="text-[13px] text-muted">{isAgent
        ? tx(`You took an original bill of lading for the goods delivered against ${owns(bank)} shipping guarantee ${g.ref}: you return the guarantee to the bank.`, `تسلّمتم أصل سند الشحن عن البضاعة المسلّمة مقابل الضمان الملاحي ${g.ref} من ${bank}: وتعيدون الضمان إلى البنك.`)
        : tx(`You handed ${agent} an original bill of lading endorsed by you, for the goods delivered against ${owns(bank)} shipping guarantee ${g.ref}: it returns the guarantee to the bank.`, `سلّمتم ${agent} أصل سند الشحن مظهّراً منكم، عن البضاعة المسلّمة مقابل الضمان الملاحي ${g.ref} من ${bank}: فتعيد الضمان إلى البنك.`)}</p>
    </Modal>
  );
}

/**
 * The bank the seller presents the documents through, on a file paid through the banks: the bank its credit is
 * available with, or its remitting bank for a collection. Optional (a seller may present to the buyer's bank direct),
 * and asked only where it does something in Sila: with an eBL, before the seller endorses the bill on. The bank the
 * credit names comes first. Picked from the banks on Sila, or named by its trade finance e-mail: Sila sends it its link
 * to the file, and the eBL passes to it once Sila has verified it.
 */
export function SellerBankLine({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const said = creditNames(creditOf(me.st, s));
  const banks = Object.values(me.st.orgs).filter((o) => o.kind === "bank" && o.verified === "verified" && !o.removed && o.id !== s.bank);
  const norm = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const credit = said ? banks.find((o) => norm(o.name.en).includes(norm(said)) || norm(said).includes(norm(o.name.en))) : undefined;
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(credit?.id ?? (said ? "__new" : ""));
  const [other, setOther] = useState({ name: credit ? "" : said ?? "", country: "", email: "" });
  if (me.org.id !== s.exporter || (s.payment !== "lc" && s.payment !== "cad")) return null;
  const named = s.sellerBank ? me.st.orgs[s.sellerBank] : undefined;
  // its link to the file, from the seller: a bank that hasn't joined the file hears of it only so
  const link = named && !bankJoined(me.st, s, named.id) ? me.st.requests.find((r) => r.shipment === s.id && r.to === named.id && r.from === s.exporter && r.state === "open") : undefined;
  if (named) return (
    <div className="space-y-1.5 text-[12.5px] text-muted">
      <p>{tx(`You present through ${L(named.name)}.`, `تقدّمون عبر ${L(named.name)}.`)}{named.verified !== "verified" && tx(" The eBL passes to it once Sila has verified it.", " ينتقل إليه سند الشحن الإلكتروني بعد أن توثّقه صلة.")}</p>
      {link && (() => {
        const url = `${location.origin}/request/?t=${link.token}`, m = requestMessage(me.st, s, link, url);
        return <>
          <p>{tx(`${L(named.short)} isn't on Sila and Sila doesn't e-mail it, so send it the link to this file.`, `${L(named.short)} غير مسجّل في صلة ولا ترسل إليه صلة بريداً، فأرسلوا إليه رابط هذا الملف.`)}</p>
          <ShareLink url={url} chat={requestChat(me.st, s, link, url)} title={m.subject} />
        </>;
      })()}
    </div>
  );
  const ok = pick === "__new" ? !!other.name.trim() && !!other.country && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(other.email.trim()) : !!pick;
  const countries = Object.entries(COUNTRY).sort((x, y) => L(x[1]).localeCompare(L(y[1])));
  const sorted = credit ? [credit, ...banks.filter((o) => o.id !== credit.id)] : banks;
  if (!open) return (
    <button type="button" onClick={() => setOpen(true)} className="text-[12.5px] font-medium text-accent-text">
      {s.payment === "lc" ? tx("Present through your own bank instead", "التقديم عبر بنككم بدلاً من ذلك") : tx("Send through your own remitting bank instead", "الإرسال عبر بنككم المرسِل بدلاً من ذلك")}
    </button>
  );
  return (
    <div className="space-y-2 rounded-xl border border-line px-3 py-3 text-[13px]">
      <label htmlFor="sb-pick" className={label}>{tx("The bank you present the documents through", "البنك الذي تقدّمون المستندات عبره")}</label>
      {said && <p className="text-[12px] text-muted">{tx(`The credit is available with ${said}.`, `الاعتماد متاح لدى ${said}.`)}</p>}
      <select id="sb-pick" value={pick} onChange={(e) => setPick(e.target.value)} className={field}>
        <option value="">{tx("Pick your bank", "اختاروا بنككم")}</option>
        {sorted.map((o) => <option key={o.id} value={o.id}>{L(o.name)} · {o.country}</option>)}
        <option value="__new">{tx("Another bank", "بنك آخر")}</option>
      </select>
      {pick === "__new" && (
        <div className="grid gap-2 sm:grid-cols-3">
          <div><label htmlFor="sb-name" className={label}>{tx("Bank", "البنك")}</label><input id="sb-name" value={other.name} onChange={(e) => setOther({ ...other, name: e.target.value })} className={field} /></div>
          <div><label htmlFor="sb-country" className={label}>{tx("Country", "البلد")}</label>
            <select id="sb-country" value={other.country} onChange={(e) => setOther({ ...other, country: e.target.value })} className={field}>
              <option value="" />
              {countries.map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}
            </select></div>
          <div><label htmlFor="sb-email" className={label}>{tx("Trade finance e-mail", "بريد تمويل التجارة")}</label><input id="sb-email" type="email" value={other.email} onChange={(e) => setOther({ ...other, email: e.target.value })} className={cx(field, "ltr")} /></div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button disabled={!ok} onClick={() => nameSellerBank(me.actor, s.id, pick === "__new" ? { name: other.name.trim(), country: other.country, email: other.email.trim() } : pick)} className={btn.primary}>{tx("Present through this bank", "التقديم عبر هذا البنك")}</button>
        <button type="button" onClick={() => setOpen(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
      </div>
    </div>
  );
}
