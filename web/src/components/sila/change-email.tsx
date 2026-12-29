"use client";
import { changeAsked } from "@/lib/sila/kyb";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { btn, cx, field, Select, tap, Btn } from "../ui";
import { useSay } from "./bits";
import type { Me } from "@/lib/sila/me";
import { canChangeEmail, canKeepPapers, canSetAeo, canSetArabicName, canSetContact, setsCustomsDetails, setsIndustry, invitesBroker, onImporterSide, remindable } from "@/lib/sila/policy";
import type { DocType } from "@/lib/sila/types";
import { PaperUpload } from "./paper-upload";
import { paperValidityWords } from "@/lib/sila/account-words";
import { changeEmail, inviteBroker, requestItems, setAeo, setArabicName, setContact, setCustomsCode, setIndustry } from "@/lib/sila/store";
import { COUNTRY, GCC, papersFor } from "@/lib/sila/catalog";
import { fmtDate, kwDay } from "@/lib/format";
import { clock } from "@/lib/sila/env";
import { isOpen, owedBy } from "@/lib/sila/engine";
import { heldBack } from "@/lib/sila/bank";
import { emailCorrectedWords } from "@/lib/sila/link-words";
import type { Org, Shipment } from "@/lib/sila/types";
import { tariffCodesWords } from "@/lib/sila/watch-words";
import { orgEmailWords } from "@/lib/sila/org-words";
import { A_CHANGE_EMAIL_UI } from "@/lib/sila/account-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { listIn } from "@/lib/i18n";
import { typedCodes } from "@/lib/sila/paper-number";
import { DateField } from "@/components/date-field";
import { isEmail } from "@/lib/sila/review";
import { TEXT_MAX } from "@/lib/sila/types";


/** The address a company on Sila is contacted at: its own to give, set by its people. */
export function ContactLine({ me }: { me: Me }) {
  const say = useSay();
  const [v, setV] = useState<string | null>(null);
  const o = me.org;
  if (v === null) return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <span className="ltr break-all">{o.email || "—"}</span>
      {canSetContact(me.st, me.actor) && <button type="button" onClick={() => setV(o.email)} className={cx(tap, "text-[12.5px] font-medium text-accent-text hover:underline")}>{say(A_CHANGE_EMAIL_UI.change)}</button>}
    </span>
  );
  return (
    <span className="flex flex-wrap items-center gap-2">
      <input maxLength={TEXT_MAX.email} type="email" value={v} onChange={(e) => setV(e.target.value)} autoComplete="email" autoFocus aria-label={say(A_CHANGE_EMAIL_UI.contactEMail)} className={cx(field, "ltr min-w-[220px] flex-1 py-1.5 text-[13px]")} />
      <Btn type="button" wait={needOf([[!isEmail(v), A_CHANGE_EMAIL_UI.contactEMail], [isEmail(v) && v.trim().toLowerCase() === o.email.trim().toLowerCase(), UI.nothingChanged, "said"]])} onClick={async () => { if (await setContact(me.actor, v.trim())) { setV(null); } }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>{say(A_CHANGE_EMAIL_UI.save)}</Btn>
      <button type="button" onClick={() => setV(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{say(UI.cancel)}</button>
    </span>
  );
}

/**
 * One of the company's details and the paper that shows it: Update gives the new paper, and the detail follows it
 * (a commercial registration also gives the legal name and address). Sila checks the paper and the change.
 */
// (`own`: the row is the paper's own number, where its validity is said; a detail it gives, the name or the address, says
// none, as a status shows once)
export function PaperDetail({ me, type, value, own = true }: { me: Me; type: DocType; value: React.ReactNode; own?: boolean }) {
  const say = useSay();
  const { L } = useT();
  const [open, setOpen] = useState(false);
  const may = canKeepPapers(me.st, me.actor) && papersFor(me.org).includes(type);
  const valid = own ? paperValidityWords(me.st, me.org.id, type) : undefined;
  return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <span className="min-w-0 break-words">{value || "—"}</span>
      {valid && <span className={cx("text-[12.5px]", valid.ran ? "font-medium text-bad" : "text-muted")}>{L(valid.said)}</span>}
      {may && <button type="button" onClick={() => setOpen(true)} className={cx(tap, "text-[12.5px] font-medium text-accent-text hover:underline")}>{say(UI.update)}</button>}
      {open && <PaperUpload me={me} type={type} onClose={() => setOpen(false)} />}
    </span>
  );
}

/** The company's name in Arabic, or the person's own, as Arabic screens give it: given where it registered with one name
 *  (actions.ts setArabicName; run C8). */
export function ArabicNameLine({ me, whose }: { me: Me; whose: "company" | "person" }) {
  const say = useSay();
  const [v, setV] = useState<string | null>(null);
  const cur = whose === "company" ? me.org.name.ar : me.person.name.ar;
  const now = /[\u0600-\u06FF]/.test(cur) ? cur : "";
  const may = whose === "company" ? canSetArabicName(me.st, me.actor) : canSetContact(me.st, me.actor);
  if (v === null) return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <span className="break-words" dir="rtl">{now || "—"}</span>
      {may && <button type="button" onClick={() => setV(now)} className={cx(tap, "text-[12.5px] font-medium text-accent-text hover:underline")}>{now ? say(A_CHANGE_EMAIL_UI.change) : say(A_CHANGE_EMAIL_UI.add)}</button>}
    </span>
  );
  return (
    <span className="flex flex-wrap items-center gap-2">
      <input maxLength={TEXT_MAX.name} value={v} onChange={(e) => setV(e.target.value)} dir="rtl" autoFocus aria-label={say(whose === "company" ? A_CHANGE_EMAIL_UI.nameInArabic : A_CHANGE_EMAIL_UI.yourNameInArabic)} className={cx(field, "min-w-[220px] flex-1 py-1.5 text-[13px]")} />
      <Btn type="button" wait={needOf([[!/[\u0600-\u06FF]/.test(v) || /[A-Za-z]/.test(v), whose === "company" ? A_CHANGE_EMAIL_UI.nameInArabic : A_CHANGE_EMAIL_UI.yourNameInArabic], [v.trim() === now, UI.nothingChanged, "said"]])} onClick={async () => { if (await setArabicName(me.actor, v.trim(), whose)) { setV(null); } }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>{say(A_CHANGE_EMAIL_UI.save)}</Btn>
      <button type="button" onClick={() => setV(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{say(UI.cancel)}</button>
    </span>
  );
}

/** An importer's code in Kuwait Customs' system, which its broker files declarations under: its own to give. */
export function CustomsCodeLine({ me }: { me: Me }) {
  const say = useSay();
  const [v, setV] = useState<string | null>(null);
  const code = me.org.ids.customsCode ?? "";
  const may = setsCustomsDetails(me.st, me.actor);
  if (v === null) return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <span className="ltr break-all">{code || (may ? say(A_CHANGE_EMAIL_UI.notGivenYet) : "—")}</span>
      {changeAsked(me.st, me.org.id, "customsCode") && <span className="text-[12.5px] text-muted"><span className="ltr">{changeAsked(me.st, me.org.id, "customsCode")!.now}</span> · {say(A_CHANGE_EMAIL_UI.underReview)}</span>}
      {may && <button type="button" onClick={() => setV(code)} className={cx(tap, "text-[12.5px] font-medium text-accent-text hover:underline")}>{code ? say(A_CHANGE_EMAIL_UI.change) : say(A_CHANGE_EMAIL_UI.add)}</button>}
    </span>
  );
  return (
    <span className="flex flex-wrap items-center gap-2">
      <input maxLength={TEXT_MAX.paperNo} value={v} onChange={(e) => setV(e.target.value)} autoFocus aria-label={say(A_CHANGE_EMAIL_UI.customsCode)} className={cx(field, "ltr min-w-[180px] flex-1 py-1.5 text-[13px]")} />
      <Btn type="button" wait={needOf([[v.trim().length < 2, A_CHANGE_EMAIL_UI.customsCode], [v.trim() === code, UI.nothingChanged, "said"]])} onClick={async () => { if (await setCustomsCode(me.actor, v.trim())) { setV(null); } }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>{say(A_CHANGE_EMAIL_UI.save)}</Btn>
      <button type="button" onClick={() => setV(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{say(UI.cancel)}</button>
    </span>
  );
}

/**
 * An importer's GCC authorised economic operator certificate: its number and the GCC state whose customs issued it. Its
 * own to give; the declaration states it in box 44 (audit LKW-014).
 */
export function AeoLine({ me }: { me: Me }) {
  const { L } = useT();
  const say = useSay();
  const { aeo, aeoBy } = me.org.ids;
  const may = canSetAeo(me.st, me.actor);
  const [v, setV] = useState<{ n: string; by: string } | null>(null);
  if (v === null) return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <span>{aeo ? <><span className="ltr">{aeo}</span> · {L(COUNTRY[aeoBy ?? ""] ?? { en: aeoBy ?? "", ar: aeoBy ?? "" })}</> : may ? say(A_CHANGE_EMAIL_UI.noneGiven) : "—"}</span>
      {changeAsked(me.st, me.org.id, "aeo") && <span className="text-[12.5px] text-muted"><span className="ltr">{changeAsked(me.st, me.org.id, "aeo")!.now}</span> · {say(A_CHANGE_EMAIL_UI.underReview)}</span>}
      {may && <button type="button" onClick={() => setV({ n: aeo ?? "", by: aeoBy ?? "KW" })} className={cx(tap, "text-[12.5px] font-medium text-accent-text hover:underline")}>{aeo ? say(A_CHANGE_EMAIL_UI.change) : say(A_CHANGE_EMAIL_UI.add)}</button>}
      {may && aeo && <button type="button" onClick={() => setAeo(me.actor, null)} className={cx(tap, "text-[12.5px] font-medium text-muted hover:underline")}>{say(A_CHANGE_EMAIL_UI.remove)}</button>}
    </span>
  );
  return (
    <span className="grid gap-2">
      <span className="grid gap-2 sm:grid-cols-2">
        <input id="aeo-n" value={v.n} onChange={(e) => setV({ ...v, n: e.target.value })} maxLength={TEXT_MAX.paperNo} placeholder={say(A_CHANGE_EMAIL_UI.certificateNumber)} aria-label={say(A_CHANGE_EMAIL_UI.certificateNumber)} className={cx(field, "ltr py-1.5 text-[13px]")} />
        <Select id="aeo-by" value={v.by} onChange={(e) => setV({ ...v, by: e.target.value })} aria-label={say(A_CHANGE_EMAIL_UI.issuedBy)} className={cx(field, "py-1.5 text-[13px]")}>
          {GCC.map((c) => <option key={c} value={c}>{L(COUNTRY[c])}</option>)}
        </Select>
      </span>
      <span className="flex flex-wrap gap-2">
        <Btn type="button" wait={needOf([[v.n.trim().length < 2, A_CHANGE_EMAIL_UI.certificateNumber], [v.n.trim() === aeo && v.by === aeoBy, UI.nothingChanged, "said"]])} onClick={async () => { if (await setAeo(me.actor, v.n.trim(), v.by)) { setV(null); } }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>{say(A_CHANGE_EMAIL_UI.save)}</Btn>
        <button type="button" onClick={() => setV(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{say(UI.cancel)}</button>
      </span>
    </span>
  );
}

/**
 * A licensed plant's industrial exemption certificate from the Public Authority for Industry: its number, the day it
 * was issued and the tariff codes or headings of the inputs it lists. Its own to give; each shipment's exemption is
 * recorded on the file, under it.
 */
export function IndustryLine({ me }: { me: Me }) {
  const { lang } = useT();
  const say = useSay();
  const c = me.org.industry;
  const may = setsIndustry(me.st, me.actor);
  const today = kwDay(clock());
  const [v, setV] = useState<{ ref: string; on: string; codes: string } | null>(null);
  if (v === null) return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <span>{c ? <><span className="ltr">{c.ref}</span> · {fmtDate(c.on, lang)} · {say(tariffCodesWords(c.codes.length))}</> : may ? say(A_CHANGE_EMAIL_UI.noneGiven) : "—"}</span>
      {may && <button type="button" onClick={() => setV(c ? { ref: c.ref, on: kwDay(c.on), codes: listIn(c.codes, "en", { and: false }) } : { ref: "", on: today, codes: "" })} className={cx(tap, "text-[12.5px] font-medium text-accent-text hover:underline")}>{c ? say(A_CHANGE_EMAIL_UI.change) : say(A_CHANGE_EMAIL_UI.add)}</button>}
      {may && c && <button type="button" onClick={() => setIndustry(me.actor, null)} className={cx(tap, "text-[12.5px] font-medium text-muted hover:underline")}>{say(A_CHANGE_EMAIL_UI.remove)}</button>}
    </span>
  );
  const codes = typedCodes(v.codes);
  return (
    <span className="grid gap-2">
      <span className="grid gap-2 sm:grid-cols-2">
        <input id="ind-ref" value={v.ref} onChange={(e) => setV({ ...v, ref: e.target.value })} maxLength={TEXT_MAX.ref} placeholder={say(A_CHANGE_EMAIL_UI.certificateNumber)} aria-label={say(A_CHANGE_EMAIL_UI.certificateNumber)} className={cx(field, "ltr py-1.5 text-[13px]")} />
        <DateField id="ind-on" value={v.on} max={today} onChange={(day) => setV({ ...v, on: day })} aria-label={say(A_CHANGE_EMAIL_UI.issuedOn)} className={cx(field, "ltr py-1.5 text-[13px]")} />
      </span>
      <textarea maxLength={TEXT_MAX.text} id="ind-codes" value={v.codes} onChange={(e) => setV({ ...v, codes: e.target.value })} rows={2} placeholder={say(A_CHANGE_EMAIL_UI.theTariffCodesOrHeadings)} aria-label={say(A_CHANGE_EMAIL_UI.tariffCodes)} className={cx(field, "ltr py-1.5 text-[13px]")} />
      <span className="flex flex-wrap gap-2">
        <Btn type="button" wait={needOf([[!v.ref.trim(), A_CHANGE_EMAIL_UI.certificateNumber], [!v.on || v.on > today, A_CHANGE_EMAIL_UI.issuedOn], [!codes.length || !codes.every((x) => x.length >= 4 && x.length <= 12), A_CHANGE_EMAIL_UI.tariffCodes]])} onClick={async () => { if (await setIndustry(me.actor, { ref: v.ref.trim(), on: new Date(`${v.on}T12:00:00Z`).toISOString(), codes })) { setV(null); } }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>{say(A_CHANGE_EMAIL_UI.save)}</Btn>
        <button type="button" onClick={() => setV(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{say(UI.cancel)}</button>
      </span>
    </span>
  );
}

/**
 * The address Sila writes to, for a company not on Sila yet, and the way to correct it for whoever brought the company
 * in: the old links stop working; an order it hasn't answered goes to the new address at once, and what else it was
 * asked goes again on "Send the request again". A company on Sila gives its own address.
 */
export function EmailLine({ org, me, s, className }: { org: Org; me: Me; s?: Shipment; className?: string }) {
  const { L } = useT();
  const say = useSay();
  const [v, setV] = useState<string | null>(null);
  const [saved, setSaved] = useState<"" | "changed" | "sent">("");
  if (org.member || !org.email) return null;
  const may = canChangeEmail(me.st, me.actor, org.id);
  // once corrected, what went to the old address goes again only when asked: this shipment's request, or the invitation
  // (what waits for the proforma, the credit or the payment in advance is asked when its time comes, not again now)
  const owed = s ? s.checklist.filter((i) => owedBy(s, org.id, i) && isOpen(i) && !heldBack(me.st, s, i)).map((i) => i.key) : [];
  const invite = org.kind === "broker" && invitesBroker(me.st, me.actor) && me.st.mandates.some((m) => m.state === "pending" && m.broker === org.id && m.importer === me.org.id);
  // (an order not yet answered went again by itself: said, with nothing more to send, link-words.ts)
  const resent = emailCorrectedWords(s, org.id);
  const again = resent ? undefined : s && owed.length && onImporterSide(s, me.org.id) && remindable(me.st, s, org.id) ? { label: say(A_CHANGE_EMAIL_UI.sendTheRequestAgain), go: () => requestItems(me.actor, s.id, org.id, owed) }
    : invite ? { label: say(A_CHANGE_EMAIL_UI.sendTheInvitationAgain), go: () => inviteBroker(me.actor, L(org.name), org.email) } : undefined;
  if (v === null) return (
    <span className={cx("flex min-w-0 flex-wrap items-baseline gap-x-2 text-[12px] text-muted", className)}>
      <span className="ltr break-all">{org.email}</span>
      {may && saved !== "changed" && <button type="button" onClick={() => setV(org.email)} className={cx(tap, "font-medium text-accent-text hover:underline")}>{say(A_CHANGE_EMAIL_UI.changeEMail)}</button>}
      {saved === "changed" && resent && <span>{L(resent)}</span>}
      {saved === "changed" && again && <button type="button" onClick={async () => { await again.go(); setSaved("sent"); }} className={cx(tap, "font-medium text-accent-text hover:underline")}>{again.label}</button>}
      {saved === "sent" && <span>{say(A_CHANGE_EMAIL_UI.sent)}</span>}
    </span>
  );
  return (
    <span className={cx("mt-1 flex flex-wrap items-center gap-2", className)}>
      <input maxLength={TEXT_MAX.email} type="email" value={v} onChange={(e) => setV(e.target.value)} autoComplete="off" autoFocus aria-label={say(orgEmailWords(L(org.short)))}
        className={cx(field, "ltr min-w-[220px] flex-1 py-1.5 text-[13px]")} />
      <Btn type="button" wait={needOf([[!isEmail(v), orgEmailWords(L(org.short))], [isEmail(v) && v.trim().toLowerCase() === org.email.trim().toLowerCase(), UI.nothingChanged, "said"]])} onClick={async () => { if (await changeEmail(me.actor, org.id, v.trim())) { setV(null); setSaved("changed"); } }} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>
        {say(A_CHANGE_EMAIL_UI.save)}
      </Btn>
      <button type="button" onClick={() => setV(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{say(UI.cancel)}</button>
    </span>
  );
}
