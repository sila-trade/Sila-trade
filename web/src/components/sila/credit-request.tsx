"use client";
import { BlockHeader, wordsOf } from "./page-block";
import type { PageBlock } from "@/lib/sila/page";
import { CircleCheck } from "lucide-react";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, CardHeader } from "../ui";
import { useSay } from "./bits";
import { creditRequestCard, type CreditRequestCard } from "@/lib/sila/own-cards";
import { creditTermsCard } from "@/lib/sila/file-page";
import { useState } from "react";
import { Btn, btn, field, label, Select } from "../ui";
import { DateField } from "@/components/date-field";
import { canSetCreditTerms } from "@/lib/sila/policy";
import { setCreditTerms } from "@/lib/sila/store";
import { CREDIT_ASK_UI } from "@/lib/sila/bank-ui";
import { needOf } from "@/lib/sila/ui-words";
import type { CreditAsked } from "@/lib/sila/types";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * The terms the applicant asks its bank to issue the credit on (SWIFT MT700 44C, 31D, 48, 43P, 43T, 41a, 42C), until the
 * credit is in: on the application the bank reads (audit t4-08).
 */
function CreditAsk({ s, me }: { s: Shipment; me: Me }) {
  const say = useSay();
  const was = s.creditAsked ?? {};
  const [t, setT] = useState<CreditAsked>(was);
  const [days, setDays] = useState(was.presentationDays ? String(was.presentationDays) : "");
  const [tenor, setTenor] = useState(was.usanceDays ? String(was.usanceDays) : "");
  if (!canSetCreditTerms(me.st, s, me.actor)) return null;
  const usance = t.availableBy === "deferred" || t.availableBy === "acceptance";
  const allowed = (k: "partials" | "tranship") => (
    <div><label className={label} htmlFor={`ca-${k}`}>{say(CREDIT_ASK_UI[k])}</label>
      <Select id={`ca-${k}`} value={t[k] ?? ""} onChange={(e) => setT({ ...t, [k]: (e.target.value || undefined) as CreditAsked["partials"] })} className={field}>
        <option value="">{say(CREDIT_ASK_UI.notStated)}</option><option value="allowed">{say(CREDIT_ASK_UI.allowed)}</option><option value="not allowed">{say(CREDIT_ASK_UI.notAllowed)}</option>
      </Select></div>);
  return (
    <Card className="mt-6">
      <CardHeader title={say(CREDIT_ASK_UI.title)} sub={say(CREDIT_ASK_UI.sub)} />
      <div className="grid gap-3 px-5 pb-4 sm:grid-cols-2">
        <div><label className={label} htmlFor="ca-latest">{say(CREDIT_ASK_UI.latestShipment)}</label><DateField id="ca-latest" value={t.latestShipment?.slice(0, 10) ?? ""} onChange={(v) => setT({ ...t, latestShipment: v || undefined })} className={field} /></div>
        <div><label className={label} htmlFor="ca-expiry">{say(CREDIT_ASK_UI.expiry)}</label><DateField id="ca-expiry" value={t.expiry?.slice(0, 10) ?? ""} onChange={(v) => setT({ ...t, expiry: v || undefined })} className={field} /></div>
        <div><label className={label} htmlFor="ca-place">{say(CREDIT_ASK_UI.expiryPlace)}</label><input id="ca-place" value={t.expiryPlace ?? ""} maxLength={TEXT_MAX.ref} onChange={(e) => setT({ ...t, expiryPlace: e.target.value })} className={field} /></div>
        <div><label className={label} htmlFor="ca-days">{say(CREDIT_ASK_UI.presentationDays)}</label><input maxLength={TEXT_MAX.amount} id="ca-days" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))} className={field} /></div>
        {allowed("partials")}
        {allowed("tranship")}
        <div><label className={label} htmlFor="ca-by">{say(CREDIT_ASK_UI.availableBy)}</label>
          <Select id="ca-by" value={t.availableBy ?? ""} onChange={(e) => setT({ ...t, availableBy: (e.target.value || undefined) as CreditAsked["availableBy"] })} className={field}>
            <option value="">{say(CREDIT_ASK_UI.notStated)}</option>
            {(["sight", "deferred", "acceptance", "negotiation"] as const).map((k) => <option key={k} value={k}>{say(CREDIT_ASK_UI[k])}</option>)}
          </Select></div>
        {usance && <div><label className={label} htmlFor="ca-tenor">{say(CREDIT_ASK_UI.tenorDays)}</label><input maxLength={TEXT_MAX.amount} id="ca-tenor" inputMode="numeric" value={tenor} onChange={(e) => setTenor(e.target.value.replace(/\D/g, ""))} className={field} /></div>}
        <div className="sm:col-span-2">
          <Btn wait={needOf([[usance && !tenor, CREDIT_ASK_UI.tenorDays]])} onClick={() => setCreditTerms(me.actor, s.id, { ...t, ...(t.latestShipment ? { latestShipment: `${t.latestShipment.slice(0, 10)}T12:00:00Z` } : {}), ...(t.expiry ? { expiry: `${t.expiry.slice(0, 10)}T12:00:00Z` } : {}),
            presentationDays: days ? Number(days) : undefined, usanceDays: usance && tenor ? Number(tenor) : undefined })} className={btn.primary}>{say(CREDIT_ASK_UI.save)}</Btn>
        </div>
      </div>
    </Card>
  );
}


/**
 * The credit the importer asks its bank for, as the file states it: what the applicant writes on its bank's form and
 * the bank keys in. Until the credit is in.
 */
export function CreditTerms({ s, me, block, model }: { s: Shipment; me: Me; block?: PageBlock; model?: ReturnType<typeof creditTermsCard> }) {
  const { L } = useT();
  // (the card as the page model has it: file-page.ts creditTermsCard)
  const c = model ?? (block?.card as ReturnType<typeof creditTermsCard> | undefined) ?? creditTermsCard(me.st, s, me.org.id);
  if (!c) return null;
  const rows = c.rows;
  return (
    <Card className="mt-6">
      {(() => { const w = wordsOf(block, { title: c.title, line: c.sub }); return <BlockHeader title={w.title} sub={w.line} />; })()}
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
export function CreditRequest({ s, me, card }: { s: Shipment; me: Me; card?: CreditRequestCard }) {
  const { L } = useT();
  const say = useSay();
  // (the card as the page model has it: own-cards.ts creditRequestCard)
  const c = card ?? creditRequestCard(me.st, s, me.org.id);
  if (!c) return null;
  const asked = c.asked;
  return (
    <>
      <CreditTerms s={s} me={me} model={c.terms} />
      <CreditAsk s={s} me={me} />
      {asked && (
        <Card className="mt-6">
          <CardHeader title={say(asked.title)} count={asked.rows.filter((r) => r.data.open).length || undefined} />
          <ul className="divide-y divide-line">
            {asked.rows.map((r) => {
              return (
                <li key={r.data.key} className="flex items-center justify-between gap-3 px-5 py-3 text-[13.5px]">
                  <span className="min-w-0">
                    <span className="block font-medium">{L(r.name)}</span>
                    <span className="block text-[12px] text-muted">{say(r.line)}</span>
                  </span>
                  {!r.data.open && <CircleCheck className="size-5 shrink-0 text-ok" />}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}
