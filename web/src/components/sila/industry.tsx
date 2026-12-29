"use client";
import { useState } from "react";
import { kwDay } from "@/lib/format";
import { clock } from "@/lib/sila/env";
import { DUTY_BASIS, RETURNED } from "@/lib/sila/exemptions";
import { citeText } from "@/lib/sila/law";
import type { Me } from "@/lib/sila/me";
import { canDropDutyExempt, exemptionFrom, exemptionLetter, exemptLines } from "@/lib/sila/policy";
import { addDocument, dropDutyExempt, recordDutyExempt } from "@/lib/sila/store";
import { docOn } from "@/lib/sila/catalog";
import { fmtDate } from "@/lib/format";
import { AddDocument } from "./add-document";
import { DUTY_BASES, ENTERED_LIMITS, type DutyBasis, type Shipment, TEXT_MAX } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, field, label, Modal, Select, Btn, tap } from "../ui";
import { useSay } from "./bits";
import { bodyDecidesWords, certCoversWords } from "@/lib/sila/watch-words";
import { A_INDUSTRY_UI } from "@/lib/sila/account-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { NumberField } from "@/components/sila/number-field";
import { DateField } from "@/components/date-field";

/**
 * A body's duty exemption for this shipment: the importer applied to the body (PAI under its certificate, KDIPA, the
 * ministry, the authority empowered), which sent the exemption to the customs system; for goods returned, customs reads
 * their export declaration. Its reference and day are recorded here; the duty estimate then leaves out the lines it
 * covers (after a repair abroad, it charges only the value the repair added), and the broker claims it on the
 * declaration. `basis` "industry": PAI's, offered where the importer's certificate covers the goods.
 */
export function RecordIndustry({ s, me, open, onClose, basis: fixed }: { s: Shipment; me: Me; open: boolean; onClose: () => void; basis?: DutyBasis }) {
  const say = useSay();
  const { L, lang } = useT();
  const today = kwDay(clock()), opened = exemptionFrom(me.st, s);
  const [basis, setBasis] = useState<DutyBasis | "">(fixed ?? "");
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(today);
  const [added, setAdded] = useState("");
  const [left, setLeft] = useState<string[]>([]);
  const k = (fixed ?? basis) || undefined, x = k ? DUTY_BASIS[k] : undefined;
  const returned = !!k && RETURNED.includes(k);
  const may = k ? exemptLines(me.st, s, k) : [];
  const lines = s.lines.filter((l) => may.includes(l.hs));
  const codes = k === "industry" ? may : may.filter((c) => !left.includes(c));
  const from = returned ? undefined : opened;
  const cert = me.org.industry?.ref ?? "";
  // (a body's exemption is recorded from its letter, uploaded here: its number and date, which customs checks with the
  // body, Sila doesn't; goods returned rest on their export declaration: audit 228 KCF-01)
  const [uploading, setUploading] = useState(false);
  const letter = k && !returned ? exemptionLetter(me.st, s) : undefined;
  const theirs = letter ? letter.number : ref.trim(), day = letter?.date ? kwDay(letter.date) : on;
  return (<>
    <Modal open={open} onClose={onClose} title={fixed === "industry" ? say(A_INDUSTRY_UI.recordPaiSExemptionFor) : say(A_INDUSTRY_UI.recordADutyExemptionFor)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!k, A_INDUSTRY_UI.exemptAs], [!!k && !returned && !letter, A_INDUSTRY_UI.uploadIt], [!!x && !theirs, x?.ref ?? A_INDUSTRY_UI.exemptAs], [!day || day > today || (!!from && day < from), returned ? A_INDUSTRY_UI.exportedOn : A_INDUSTRY_UI.issuedOn], [!!k && !codes.length, A_INDUSTRY_UI.theLinesItCovers], [k === "repaired" && !(Number(added) > 0 && Number(added) <= ENTERED_LIMITS.amountMax), A_INDUSTRY_UI.valueTheRepairAddedIn]])} onClick={async () => { if (await recordDutyExempt(me.actor, s.id, k!, theirs, new Date(`${day}T12:00:00Z`).toISOString(), k === "industry" ? undefined : codes, k === "repaired" ? Number(added) : undefined)) { setRef(""); onClose(); } }} className={btn.primary}>{say(A_INDUSTRY_UI.recordIt)}</Btn>
      </>}>
      <div className="space-y-3">
        {!fixed && <div><label className={label} htmlFor="de-basis">{say(A_INDUSTRY_UI.exemptAs)}</label>
          <Select id="de-basis" value={basis} onChange={(e) => { setBasis(e.target.value as DutyBasis); setLeft([]); }} className={field}>
            <option value="" disabled>{say(UI.choose)}</option>
            {DUTY_BASES.filter((b) => exemptLines(me.st, s, b).length > 0).map((b) => <option key={b} value={b}>{L(DUTY_BASIS[b].row)}</option>)}
          </Select></div>}
        {k === "industry"
          ? <p className="text-[13px] text-muted">{say(certCoversWords(cert, lines.length, s.lines.length))}</p>
          : x && <p className="text-[13px] text-muted">{L(x.hint)} {returned
            ? say(A_INDUSTRY_UI.customsDecidesItOnThe)
            : say(bodyDecidesWords(x.body))} <span className="text-faint">{L(citeText(x.law))}</span></p>}
        {k && !returned && (letter
          ? <p className="text-[13px]">{L(docOn(s, "EXEMPTION"))} <span className="ltr font-mono">{letter.number}</span>{letter.date ? ` · ${fmtDate(letter.date, lang)}` : ""}</p>
          : <p className="text-[13px] text-muted">{say(A_INDUSTRY_UI.uploadTheLetter)} <button type="button" onClick={() => setUploading(true)} className={cx(tap, "font-medium text-accent-text underline-offset-2 hover:underline")}>{say(A_INDUSTRY_UI.uploadIt)}</button></p>)}
        {k && returned && <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="ie-ref">{L(x!.ref)}</label><input id="ie-ref" value={ref} maxLength={TEXT_MAX.ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="ie-on">{returned ? say(A_INDUSTRY_UI.exportedOn) : say(A_INDUSTRY_UI.issuedOn)}</label><DateField id="ie-on" value={on} min={from} max={today} onChange={(v) => setOn(v)} className={cx(field, "ltr")} /></div>
        </div>}
        {k === "repaired" && <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="ie-added">{say(A_INDUSTRY_UI.valueTheRepairAddedIn)}</label><NumberField id="ie-added" value={added} onValue={(_, t) => setAdded(t)} className={cx(field, "ltr")} /></div>
        </div>}
        {k && k !== "industry" && lines.length > 1 && <fieldset><legend className={label}>{say(A_INDUSTRY_UI.theLinesItCovers)}</legend>
          <div className="space-y-1">{lines.map((l) => <label key={l.hs} className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={!left.includes(l.hs)} onChange={(e) => setLeft(e.target.checked ? left.filter((c) => c !== l.hs) : [...left, l.hs])} /><span className="ltr">{l.hs}</span> {L(l.desc)}</label>)}</div>
        </fieldset>}
      </div>
    </Modal>
    {uploading && <AddDocument s={s} me={me} open onClose={() => setUploading(false)} send={{
      type: "EXEMPTION", act: "addDocument", title: L(docOn(s, "EXEMPTION")), fields: [{ label: say(A_INDUSTRY_UI.exemptAs), value: x ? L(x.row) : "" }],
      run: (file, entered) => addDocument(me.actor, s.id, "EXEMPTION", file, entered) }} />}
  </>);
}

/** The importer withdraws the exemption it recorded, with its reason, until the declaration is approved (KCF-01). */
export function DropExemption({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const [why, setWhy] = useState("");
  if (!canDropDutyExempt(me.st, s, me.actor)) return null;
  return (
    <Modal open={open} onClose={onClose} title={say(A_INDUSTRY_UI.withdrawTheExemption)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!why.trim(), A_INDUSTRY_UI.whyWithdraw]])} onClick={async () => { if (await dropDutyExempt(me.actor, s.id, why.trim())) { setWhy(""); onClose(); } }} className={btn.primary}>{say(A_INDUSTRY_UI.withdrawTheExemption)}</Btn>
      </>}>
      <label className={label} htmlFor="de-why">{say(A_INDUSTRY_UI.whyWithdraw)}</label>
      <textarea id="de-why" rows={2} maxLength={TEXT_MAX.reason} value={why} onChange={(e) => setWhy(e.target.value)} className={field} />
    </Modal>
  );
}
