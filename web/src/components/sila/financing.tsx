"use client";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, label, Btn } from "../ui";
import { useSay } from "./bits";
import { financingWords } from "@/lib/sila/acts-words";
import { murabahaContractRef } from "@/lib/sila/bank";
import { anotherBankFor, canAnswerFinancing, canAskFinancing, canRecordSale } from "@/lib/sila/policy";
import { addDocument, answerFinancing, askFinancing, recordMurabahaSale } from "@/lib/sila/store";
import { AddDocument } from "./add-document";
import { AnotherBank, NameBank } from "./bank-space";
import type { Me } from "@/lib/sila/me";
import type { Financing, Shipment } from "@/lib/sila/types";
import { financeable, TEXT_MAX } from "@/lib/sila/types";
import { FINANCING_UI } from "@/lib/sila/bank-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { financingGranted, financingKind, financingOf } from "@/lib/sila/money";
import { DateField } from "@/components/date-field";
import { SignDrawer } from "../sign-drawer";
import { fmtDate } from "@/lib/format";
import { importerSeat } from "@/lib/sila/engine";

const signer = (me: Me) => ({ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed });

/**
 * The bank's financing of the goods (types.ts FINANCING): chosen once, as the file opens (the owner, 3 November); the
 * bank grants it under its reference, with the day it is repaid, or declines it, and under Murabaha records its sale of
 * the goods to the importer before releasing the documents. The importer records the bank's decision and sale from its
 * letters where the bank doesn't work on Sila, adding the bank's letter first. Declined, the importer names another bank
 * (asked afresh) or, under Murabaha, closes the file and opens a new one.
 */
export function FinancingCard({ s, me, className, card }: { s: Shipment; me: Me; className?: string; card?: unknown }) {
  const { L, lang } = useT();
  const say = useSay();
  const [letter, setLetter] = useState(false);
  const [naming, setNaming] = useState(false);
  const [asking, setAsking] = useState(false);
  const [deciding, setDeciding] = useState<"" | "grant" | "decline">("");
  const [ref, setRef] = useState("");
  const [due, setDue] = useState("");
  const [why, setWhy] = useState("");
  const [typed, setSale] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const f = financingOf(s), bankOrg = s.bank ? me.st.orgs[s.bank] : undefined, fw = (card as ReturnType<typeof financingWords> | undefined) ?? financingWords(me.st, s, me.org.id);
  const bank = L(bankOrg?.short ?? FINANCING_UI.yourBank);
  const isBank = me.org.id === s.bank;
  // (the sale is recorded under the number of the Murabaha contract the bank uploaded, unless changed)
  const sale = typed ?? murabahaContractRef(me.st, s) ?? "";
  const other = anotherBankFor(me.st, s, me.actor);
  if (!financeable(s) || (!f && !canAskFinancing(me.st, s, me.actor))) return null;
  const kinds: [Financing, string][] = [["trust_receipt", say(FINANCING_UI.importLoanAgainstATrust)], ["murabaha", say(FINANCING_UI.murabaha)]];
  const name = (k: Financing) => kinds.find(([x]) => x === k)![1];
  // the bank's letter granting it, added by the importer (where the bank doesn't work on Sila)
  const hasLetter = s.docs.some((id) => me.st.docs[id]?.type === "FINLETTER" && me.st.docs[id].submittedBy === me.org.id);
  return (
    <Card className={className}>
      <CardHeader title={say(FINANCING_UI.financing)} sub={!f ? say(FINANCING_UI.notFinanced) : name(financingKind(s)!)} />
      <div className="space-y-3 px-5 pb-4 text-[12.5px]">
        {/* where it stands, said once */}
        {f && <p className="text-muted">{say(fw.where)}</p>}
        {/* on a file its broker opened, the importer chooses it once, before the supplier answers the order */}
        {!isBank && canAskFinancing(me.st, s, me.actor) && (
          <div className="flex flex-wrap gap-2">
            {kinds.map(([k, n]) => <button key={k} onClick={() => askFinancing(me.actor, s.id, k)} className={cx(btn.secondary, "px-3 py-1.5")}>{n}</button>)}
          </div>)}
        {/* declined: another bank is asked afresh, or (Murabaha) a new file */}
        {/* (asked afresh while the first bank's credit request is out; named where none is bound; never once a credit is
            issued, which binds its bank) */}
        {/* (declined by its bank outside Sila too: the importer names another, no decline recorded; OD-11) */}
        {!isBank && f && !financingGranted(s) && importerSeat(s, me.org.id) && other && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button onClick={() => other === "ask" ? setAsking(true) : setNaming(true)} className={cx(btn.secondary, "px-3 py-1.5")}>{say(FINANCING_UI.nameAnotherBank)}</button>
            {financingKind(s) === "murabaha" && <span className="text-muted">{say(FINANCING_UI.orCloseThisFileAnd)}</span>}
          </div>)}
        {/* the bank's decision: by the bank, or by the importer from the bank's letter */}
        {canAnswerFinancing(me.st, s, me.actor) && (
          <div className="space-y-2 border-t border-line pt-3">
            {!isBank && <p className="text-muted">{say(fw.decided)}</p>}
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setDeciding("grant")} className={cx(deciding === "grant" ? btn.primary : btn.secondary, "px-3 py-1.5")}>{isBank ? say(FINANCING_UI.grantIt) : say(FINANCING_UI.granted)}</button>
              {isBank && <button onClick={() => setDeciding("decline")} className={cx(deciding === "decline" ? btn.primary : btn.secondary, "px-3 py-1.5")}>{say(UI.declineIt)}</button>}
            </div>
            {/* the importer records the grant from the bank's letter, added first (seen by the importer and the bank only) */}
            {deciding === "grant" && !isBank && !hasLetter && <div className="space-y-2">
              <p className="text-muted">{say(fw.letterFirst)}</p>
              <button onClick={() => setLetter(true)} className={btn.primary}>{say(FINANCING_UI.addTheBankSLetter)}</button>
            </div>}
            {deciding === "grant" && (isBank || hasLetter) && <div className="flex flex-wrap items-end gap-3">
              <div className="w-48"><label htmlFor="fin-ref" className={label}>{say(FINANCING_UI.bankSReference)}</label><input id="fin-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={TEXT_MAX.ref} className={field} /></div>
              <div className="w-44"><label htmlFor="fin-due" className={label}>{financingKind(s) === "murabaha" ? say(FINANCING_UI.pricePayableByOptional) : say(FINANCING_UI.repaidByOptional)}</label><DateField id="fin-due" value={due} onChange={(v) => setDue(v)} className={field} /></div>
              <Btn wait={needOf([[!ref.trim(), FINANCING_UI.bankSReference]])} onClick={() => setSigning(true)} className={btn.primary}>{say(FINANCING_UI.recordIt)}</Btn>
            </div>}
            {deciding === "decline" && <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1 basis-64"><label htmlFor="fin-why" className={label}>{say(FINANCING_UI.reason)}</label><input id="fin-why" value={why} onChange={(e) => setWhy(e.target.value)} maxLength={TEXT_MAX.short} className={field} /></div>
              <div className="w-48"><label htmlFor="fin-ref2" className={label}>{say(isBank ? FINANCING_UI.bankSReference : FINANCING_UI.bankSReferenceOptional)}</label><input id="fin-ref2" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={TEXT_MAX.ref} className={field} /></div>
              <Btn wait={needOf([[!why.trim(), FINANCING_UI.reason], [isBank && !ref.trim(), FINANCING_UI.bankSReference]])} onClick={() => setSigning(true)} className={btn.primary}>{say(FINANCING_UI.recordIt)}</Btn>
            </div>}
          </div>
        )}
        {/* under Murabaha: the sale of the goods to the importer, before the documents are released */}
        {canRecordSale(me.st, s, me.actor) && (
          <div className="space-y-2 border-t border-line pt-3">
            <p className="text-muted">{isBank ? say(FINANCING_UI.recordYourSaleOfThe)
              : say(fw.sold)}</p>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-48"><label htmlFor="fin-sale" className={label}>{say(FINANCING_UI.contractReference)}</label><input id="fin-sale" value={sale} onChange={(e) => setSale(e.target.value)} maxLength={TEXT_MAX.ref} className={field} /></div>
              <Btn wait={needOf([[!sale.trim(), FINANCING_UI.contractReference]])} ask onClick={() => recordMurabahaSale(me.actor, s.id, sale)} className={btn.primary}>{say(FINANCING_UI.recordTheSale)}</Btn>
            </div>
          </div>
        )}
      </div>
      {/* the bank's decision on the financing, or the importer's record of it from the bank's letter: signed (audit t4-11) */}
      <SignDrawer open={signing && !!deciding} onClose={() => setSigning(false)} tone="company" signer={signer(me)} act={{ name: "answerFinancing", subject: s.id }}
        title={say(deciding === "grant" ? FINANCING_UI.financingGranted : FINANCING_UI.financingDeclined)}
        fields={[
          { label: say(FINANCING_UI.shipment), value: s.id, mono: true },
          { label: say(FINANCING_UI.financing), value: financingKind(s) ? name(financingKind(s)!) : "" },
          ...(ref.trim() ? [{ label: say(FINANCING_UI.bankSReference), value: ref.trim(), mono: true }] : []),
          ...(deciding === "grant" && due ? [{ label: financingKind(s) === "murabaha" ? say(FINANCING_UI.pricePayableBy) : say(FINANCING_UI.repaidBy), value: fmtDate(due, lang) }] : []),
          ...(deciding === "decline" ? [{ label: say(FINANCING_UI.reason), value: why.trim() }] : []),
        ]}
        confirmLabel={say(FINANCING_UI.signAndRecord)}
        onSigned={async () => {
          const ok = deciding === "grant" ? await answerFinancing(me.actor, s.id, true, ref, due || undefined) : await answerFinancing(me.actor, s.id, false, ref, undefined, why);
          if (ok) { setSigning(false); setDeciding(""); }
        }} />
      {letter && <AddDocument s={s} me={me} open={letter} onClose={() => setLetter(false)} send={{
        type: "FINLETTER", act: "addDocument", title: say(fw.letterTitle),
        fields: [{ label: say(FINANCING_UI.shipment), value: s.id, mono: true }, { label: say(FINANCING_UI.from), value: bank }],
        run: (file, entered) => addDocument(me.actor, s.id, "FINLETTER", file, entered) }} />}
      <NameBank s={s} me={me} open={naming} onClose={() => setNaming(false)} />
      {asking && <AnotherBank s={s} me={me} onClose={() => setAsking(false)} />}
    </Card>
  );
}
