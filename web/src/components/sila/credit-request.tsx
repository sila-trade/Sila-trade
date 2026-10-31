"use client";
import { useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { creditAgainstApplication, creditDetails } from "@/lib/sila/credit";
import { creditOf } from "@/lib/sila/bank";
import { isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { canCheckCredit } from "@/lib/sila/policy";
import { confirmCredit, returnItem } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, label } from "../ui";
import { useTx, WithRefs } from "./bits";

const shortOf = (me: Me, id?: string) => (id ? me.st.orgs[id]?.short : undefined);

/**
 * The credit the importer asks its bank for, as the file states it: what the applicant writes on its bank's form and
 * the bank keys in. Until the credit is in.
 */
export function CreditTerms({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const lc = s.checklist.find((i) => i.type === "LC");
  if (s.payment !== "lc" || !lc || !isOpen(lc)) return null;
  const rows = creditDetails(me.st, s);
  if (!rows.length) return null;
  const bank = me.org.kind === "bank";
  const imp = L(shortOf(me, s.importer) ?? { en: "the importer", ar: "المستورد" });
  return (
    <Card className="mt-6">
      <CardHeader title={bank ? tx(`The credit ${imp} asks for`, `الاعتماد الذي تطلبه ${imp}`) : tx("The credit you ask for", "الاعتماد الذي تطلبونه")}
        sub={bank ? tx("As the file states it, for your application.", "كما يذكره الملف، لطلب الاعتماد.") : tx("As the file states it, for your bank's application form.", "كما يذكره الملف، لنموذج طلب الاعتماد لدى بنككم.")} />
      <dl className="divide-y divide-line">
        {rows.map((r, i) => (
          <div key={i} className="grid gap-x-4 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[170px_1fr]">
            <dt className="text-[12.5px] text-muted">{L(r.k)}</dt>
            <dd className="text-[13.5px]">{L(r.v)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** The importer's side: the credit it asks for, and what its bank asked it for (each goes to the bank on upload). */
export function CreditRequest({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const asked = s.checklist.filter((i) => !!i.askedBy).sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)));
  const bank = L(shortOf(me, s.bank) ?? { en: "your bank", ar: "بنككم" });
  return (
    <>
      <CreditTerms s={s} me={me} />
      <CreditCheck s={s} me={me} />
      {asked.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={tx(`Asked by ${bank}`, `بطلب من ${bank}`)} count={asked.filter(isOpen).length || undefined} />
          <ul className="divide-y divide-line">
            {asked.map((i) => {
              const d = i.doc ? me.st.docs[i.doc] : undefined;
              return (
                <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-3 text-[13.5px]">
                  <span className="min-w-0">
                    <span className="block font-medium">{L(docOn(s, i.type))}</span>
                    <span className="block text-[12px] text-muted">{isOpen(i) || !d
                      ? (i.askedAt ? tx(`Asked ${fmtDate(i.askedAt, "en")}`, `طُلب ${fmtDate(i.askedAt, "ar")}`) : tx("Asked", "مطلوب"))
                      : `${tx("Sent", "أُرسل")} ${fmtDate(d.at, lang)}${d.number ? ` · ${d.number}` : ""}`}</span>
                  </span>
                  {!isOpen(i) && <CircleCheck className="size-5 shrink-0 text-ok" />}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}

/**
 * The credit its bank issued, against what the importer applied for: each term side by side, the differences marked by
 * a fixed rule. The importer takes it, or asks its bank to amend it (UCP 600 Art. 10); once taken, one line.
 */
export function CreditCheck({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [asking, setAsking] = useState(false);
  const [text, setText] = useState("");
  const k = creditOf(me.st, s), d = k ? me.st.docs[k.doc] : undefined;
  if (!k || !d || me.st.orgs[d.submittedBy]?.kind !== "bank") return null;
  const can = canCheckCredit(me.st, s, me.actor), checked = s.creditChecked?.doc === d.id ? s.creditChecked : undefined;
  if (!can && !checked) return null;
  const rows = creditAgainstApplication(me.st, s), off = rows.filter((r) => r.ok === false);
  const bank = L(me.st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" });
  // the credit's row carries its latest version, an amendment the beneficiary rejected included
  const lc = s.checklist.find((i) => i.type === "LC");
  const draft = off.map((r) => (lang === "en" ? `${r.k.en}: applied for ${r.asked.en}; the credit says ${r.issued.en}.` : `${r.k.ar}: المطلوب ${r.asked.ar}؛ وفي الاعتماد ${r.issued.ar}.`)).join(" ");
  if (checked) return (
    <Card className="mt-6" id="credit-check">
      <CardHeader title={tx("The credit against your application", "الاعتماد مقابل طلبكم")} />
      <p className="flex items-center gap-2 px-5 py-3.5 text-[13px] text-muted"><CircleCheck className="size-4 shrink-0 text-ok" /><span className="min-w-0"><WithRefs text={tx(`You took credit ${k.ref}`, `قبلتم الاعتماد ${k.ref}`)} numbered /> · {L(me.st.people[checked.by]?.name ?? { en: "", ar: "" })} · {fmtDate(checked.at, lang)}</span></p>
    </Card>
  );
  return (
    <Card className="mt-6" id="credit-check">
      <CardHeader title={tx("The credit against your application", "الاعتماد مقابل طلبكم")}
        sub={off.length ? tx(`Credit ${k.ref} from ${bank} differs on ${off.length === 1 ? "one term" : `${off.length} terms`}.`, `يختلف الاعتماد ${k.ref} من ${bank} في ${off.length === 1 ? "شرط واحد" : `${off.length} شروط`}.`) : tx(`Credit ${k.ref} from ${bank}.`, `الاعتماد ${k.ref} من ${bank}.`)} />
      {/* (by the card's own width: it sits in the file's narrow side column too) */}
      <ul className="@container divide-y divide-line">
        {rows.map((r) => (
          <li key={r.k.en} className="grid gap-1 px-5 py-3 text-[13px] @lg:grid-cols-[10rem_1fr_1fr_1.25rem] @lg:gap-3">
            <span className="font-medium">{L(r.k)}</span>
            <span className="min-w-0 break-words text-muted"><span className="@lg:hidden">{tx("Applied for: ", "المطلوب: ")}</span>{L(r.asked)}</span>
            <span className={cx("min-w-0 break-words", r.ok === false ? "text-bad" : "text-fg")}><span className="text-muted @lg:hidden">{tx("Credit: ", "الاعتماد: ")}</span>{L(r.issued)}</span>
            <span className="hidden @lg:block">{r.ok === false ? <CircleAlert className="size-4 text-bad" /> : r.ok ? <CircleCheck className="size-4 text-ok" /> : null}</span>
          </li>
        ))}
      </ul>
      {can && (
        <div className="border-t border-line px-5 py-4">
          {asking ? (
            <div className="max-w-xl space-y-3">
              <div><label className={label} htmlFor="amend-text">{tx(`What ${bank} amends (it reads this)`, `ما يعدّله ${bank} (يقرؤه البنك)`)}</label><textarea id="amend-text" rows={4} value={text} onChange={(e) => setText(e.target.value)} className={field} /></div>
              <div className="flex flex-wrap gap-2">
                <button disabled={!text.trim() || !lc} onClick={() => { returnItem(me.actor, s.id, lc!.key, { en: text.trim(), ar: text.trim() }); setAsking(false); }} className={btn.primary}>{tx(`Send to ${bank}`, `أرسلوا إلى ${bank}`)}</button>
                <button onClick={() => setAsking(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => { setText(draft); setAsking(true); }} className={off.length ? btn.primary : btn.secondary}>{tx("Ask the bank to amend it", "اطلبوا من البنك تعديله")}</button>
              <button onClick={() => confirmCredit(me.actor, s.id)} className={off.length ? btn.secondary : btn.primary}>{off.length ? tx("Take it as issued", "اقبلوه كما صدر") : tx("Take it", "اقبلوه")}</button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
