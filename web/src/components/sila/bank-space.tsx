"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Landmark, Plus } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { BANK_DOCS } from "@/lib/sila/bank";
import { isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { closeBankSpace, nameBank, shareWithBank } from "@/lib/sila/store";
import { KW_BANKS } from "@/lib/sila/banks";
import { canNameBank } from "@/lib/sila/policy";
import type { Shipment } from "@/lib/sila/types";
import { bankSpace, currentDocs, released } from "@/lib/sila/view";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, label, Modal } from "../ui";
import { useTx } from "./bits";

const isEmail = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());

/** The banks this importer has shared a file with: picked again by name, without their e-mail. */
const banksOf = (me: Me) => [...new Set(me.st.requests.filter((r) => r.from === me.org.id && me.st.orgs[r.to]?.kind === "bank").map((r) => r.to))];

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
  const banks = [...new Set(st.requests.filter((r) => r.shipment === s.id && st.orgs[r.to]?.kind === "bank").map((r) => r.to))];
  if (!banks.length && s.payment !== "lc" && s.payment !== "cad") return null;
  // paid through the banks: the bank the credit or the collection goes through, named first
  const unnamed = canNameBank(st, s, me.actor) && !s.bank;
  const what = s.payment === "lc" ? tx("letter of credit", "الاعتماد المستندي") : tx("collection", "التحصيل المستندي");
  return (
    <Card id="bank">
      <CardHeader title={tx("Your bank", "بنكك")} count={banks.length || undefined}
        sub={s.bank ? tx(`${L(st.orgs[s.bank]?.short ?? { en: "", ar: "" })} is your bank for the ${what}: ${L(st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "المورد" })} presents the documents to it, and it records what it does with them here.`, `${L(st.orgs[s.bank]?.short ?? { en: "", ar: "" })} بنكك لـ${what}: تقدّم ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "المورد" })} المستندات إليه، ويسجّل هنا ما يقوم به.`)
          : unnamed ? tx(`Name the bank your ${what} goes through. ${L(st.orgs[s.exporter]?.short ?? { en: "The supplier", ar: "المورد" })} presents the documents to it in Sila.`, `سمِّ البنك الذي يمر عبره ${what}، وتقدّم ${L(st.orgs[s.exporter]?.short ?? { en: "", ar: "المورد" })} المستندات إليه في صلة.`)
          : tx("Share documents with your bank and ask it for the letter of credit, through a link. It closes after 30 days.", "شارك المستندات مع بنكك واطلب منه الاعتماد المستندي عبر رابط، ويُغلق بعد 30 يوماً.")}
        action={unnamed ? <button onClick={() => setNaming(true)} className={cx(btn.primary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Landmark className="size-4" />{tx("Name your bank", "سمِّ بنكك")}</button>
          : <button onClick={() => setSharing("")} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Share", "شارك")}</button>} />
      {banks.length > 0 && (
        <ul className="divide-y divide-line">
          {banks.map((bank) => {
            const space = bankSpace(st, s, bank);
            const last = st.requests.filter((r) => r.shipment === s.id && r.to === bank).sort((a, b) => b.at.localeCompare(a.at))[0];
            const shared = currentDocs(st, s).filter((d) => released(s, bank, d));
            const owed = s.checklist.filter((i) => i.owner === bank && isOpen(i));
            return (
              <li key={bank} className="space-y-1 px-5 py-3 text-[12.5px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 font-medium"><Landmark className="size-4 shrink-0 text-faint" /><span className="truncate">{L(st.orgs[bank]?.short ?? { en: "", ar: "" })}</span></span>
                  <span className="shrink-0 text-muted">{space?.until ? tx(`Open until ${fmtDate(space.until, "en")}`, `مفتوحة حتى ${fmtDate(space.until, "ar")}`) : tx("Closed", "مغلقة")}</span>
                </div>
                <div className="text-muted">
                  {[shared.length ? tx(`${shared.length} shared`, `${shared.length} مشاركة`) : "", owed.length ? tx(`Waiting for ${owed.map((i) => L(DOC[i.type]?.short ?? i.label)).join(", ")}`, `بانتظار ${owed.map((i) => L(DOC[i.type]?.short ?? i.label)).join("، ")}`) : ""].filter(Boolean).join(" · ") || tx("Nothing waiting", "لا شيء بالانتظار")}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  {space && <button onClick={() => setSharing(bank)} className="font-medium text-accent-text">{tx("Share more", "شارك المزيد")}</button>}
                  {last && <Link href={`/request/?t=${last.token}`} className="inline-flex items-center gap-1 font-medium text-accent-text">{tx("See what the bank sees", "ما يراه البنك")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>}
                  {(space || owed.length > 0) && <button onClick={() => closeBankSpace(me.actor, s.id, bank)} className="font-medium text-muted hover:text-fg">{tx("Close the space", "أغلق المساحة")}</button>}
                </div>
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

/** What to share with the bank and what to ask it for, then the importer's signature (it releases documents). */
function ShareWithBank({ s, me, bank: given, onClose }: { s: Shipment; me: Me; bank: string; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const st = me.st;
  const known = banksOf(me);
  const [bank, setBank] = useState(given || known[0] || "__new");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const docs = currentDocs(st, s).map((id) => st.docs[id]).filter((d) => d && !(bank !== "__new" && released(s, bank, d.id))).sort((a, b) => b.at.localeCompare(a.at));
  // only what a bank issues: the credit, a guarantee, its advices
  const askable = s.checklist.filter((i) => i.owner === s.importer && isOpen(i) && BANK_DOCS.includes(i.type));
  const [picked, setPicked] = useState<string[]>([]);
  const [ask, setAsk] = useState<string[]>(() => askable.filter((i) => i.type === "LC").map((i) => i.key));
  const [signing, setSigning] = useState(false);
  const toggle = (xs: string[], set: (v: string[]) => void, x: string) => set(xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
  const bankOk = bank !== "__new" || (!!name.trim() && isEmail(email));
  const bankName = bank === "__new" ? name.trim() : L(st.orgs[bank]?.short ?? { en: "", ar: "" });
  const join = (xs: string[]) => (lang === "ar" ? xs.join("، ") : xs.join(", "));
  const send = () => { shareWithBank(me.actor, s.id, bank === "__new" ? { name: name.trim(), email: email.trim(), country: "KW" } : bank, picked, ask); onClose(); };
  if (signing) return (
    <SignDrawer open onClose={() => setSigning(false)} tone="company"
      title={tx(`Share ${s.id} with ${bankName}`, `مشاركة ${s.id} مع ${bankName}`)}
      fields={[
        { label: tx("Bank", "البنك"), value: bank === "__new" ? `${bankName} · ${email.trim()}` : bankName },
        ...(picked.length ? [{ label: tx("Shared", "المشاركة"), value: join(picked.map((d) => `${L(DOC[st.docs[d].type].name)} ${st.docs[d].number}`)) }] : []),
        ...(ask.length ? [{ label: tx("Asked for", "المطلوب"), value: join(ask.map((k) => L(s.checklist.find((i) => i.key === k)!.label))) }] : []),
        { label: tx("Meaning", "المعنى"), value: tx("The bank sees these documents through its link until the space closes, and uploads what you ask for", "يطّلع البنك على هذه المستندات عبر رابطه حتى تُغلق المساحة، ويرفع ما تطلبه") },
      ]}
      confirmLabel={tx("Sign and share", "وقّع وشارك")}
      onSigned={send} />
  );
  return (
    <Modal open wide onClose={onClose} title={tx("Share with your bank", "شارك مع بنكك")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!bankOk || (!picked.length && !ask.length)} onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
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
            <div><label className={label} htmlFor="bs-email">{tx("Your contact's e-mail there", "بريد من تتعامل معه هناك")}</label><input id="bs-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cx(field, "ltr")} /></div>
          </>}
        </section>
        {askable.length > 0 && (
          <section>
            <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("Ask the bank to upload", "اطلب من البنك رفع")}</h3>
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
          <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("Share from the file", "شارك من الملف")}</h3>
          {docs.length ? (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {docs.map((d) => (
                <li key={d.id}><label className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 hover:bg-surface-2">
                  <input type="checkbox" checked={picked.includes(d.id)} onChange={() => toggle(picked, setPicked, d.id)} className="mt-0.5 size-4 shrink-0 accent-sea-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium">{L(DOC[d.type].name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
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
      <option value="">{tx("Pick your bank", "اختر بنكك")}</option>
      {KW_BANKS.map((x) => <option key={x.id} value={x.name.en}>{L(x.name)}</option>)}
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
  // under a credit still to come, naming the bank goes on to asking it for the credit (pre-ticked, one signature)
  const credit = s.checklist.some((i) => i.type === "LC" && i.owner === s.importer && isOpen(i));
  const [askNext, setAskNext] = useState(false);
  return (<>
    {askNext && s.bank && <ShareWithBank s={s} me={me} bank={s.bank} onClose={() => setAskNext(false)} />}
    <Modal open={open} onClose={onClose} title={tx("Name your bank", "سمِّ بنكك")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={() => { nameBank(me.actor, s.id, bank === "__new" ? { name, email: email.trim(), country: "KW" } : bank); if (credit) setAskNext(true); onClose(); }} className={btn.primary}>{credit ? tx("Name it and ask for the credit", "سمِّه واطلب الاعتماد") : tx("Name the bank", "سمِّ البنك")}</button>
      </>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{s.payment === "lc" ? tx("The bank that issues your letter of credit. The supplier presents the documents to it here, and it records its decision with its reference.", "البنك الذي يصدر اعتمادك المستندي. يقدّم المورد المستندات إليه هنا، ويسجّل قراره بمرجعه.")
          : tx("The bank that collects for the supplier: it holds the documents and hands them to you when you pay, recording each step here with its reference.", "البنك الذي يحصّل لصالح المورد: يحتفظ بالمستندات ويسلّمها إليك عند السداد، ويسجّل هنا كل خطوة بمرجعها.")}</p>
        {known.length > 0 && (
          <div><label className={label} htmlFor="nb-which">{tx("Bank", "البنك")}</label>
            <select id="nb-which" value={bank} onChange={(e) => setBank(e.target.value)} className={field}>
              {known.map((o) => <option key={o} value={o}>{L(me.st.orgs[o]?.short ?? { en: o, ar: o })}</option>)}
              <option value="__new">{tx("Another bank", "بنك آخر")}</option>
            </select></div>
        )}
        {bank === "__new" && <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="nb-name">{known.length ? tx("Which bank", "أي بنك") : tx("Bank", "البنك")}</label><BankPick id="nb-name" value={name} onChange={setName} /></div>
          <div><label className={label} htmlFor="nb-email">{tx("Your contact's e-mail there", "بريد من تتعامل معه هناك")}</label><input id="nb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cx(field, "ltr")} /></div>
        </div>}
      </div>
    </Modal>
  </>);
}
