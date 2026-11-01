"use client";
import { releasePlan } from "@/lib/sila/view";
import { useState } from "react";
import { ArrowRightLeft, BellRing, Check, ChevronDown, Eye, FilePlus, FileUp, Handshake, Plus, RotateCcw, ScanText, Send, Share2, ShieldQuestion, Wrench } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { askedAgain, DOC, readField } from "@/lib/sila/catalog";
import { exemptible, goodToAdd, isActionable, isDueSoon, isOpen, isOverdue, askedRecently, ownerOf as ruleOwner, remindedToday, cmpDate, ruleNote } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { addInvoice, askDocument, askOptional, chooseSender, correctDetails, dropInvoice, passOn, recordExemption, resolveReview, shareAsk, stateUninsured, withdrawAsk } from "@/lib/sila/store";
import { LIBRARY } from "@/lib/sila/library";
import { countriesBy, PAPER_TYPES } from "@/lib/sila/catalog";
import { HOME } from "@/lib/sila/home";
import { askedOnly, suppliersOf } from "@/lib/sila/engine";
import { askableOf, askRefusal, canAddInvoice, canAddSupplier, canAmend, canAskDocument, canChooseSender, canPassOn, canRecordExemption, canStateUninsured, onImporterSide, senderChoosable, shareTargets } from "@/lib/sila/policy";
import { bodyShort, type BodyId } from "@/lib/sila/law";
import { AGENT_NAME, hasAgent } from "@/lib/sila/catalog";
import type { NewParty } from "@/lib/sila/actions";
import { AgentPicker, partyOk } from "./sailing";
import { SurrenderSign } from "./surrender";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { addsFor } from "@/lib/sila/procedure";
import { owns } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, cx, field, label, Modal } from "../ui";
import { amendmentNote, correctable, ItemBadge, laterText, notYet, OrgLine, Progress, questionTag, rel, submitOpen, submitWhy, useNow, useTx } from "./bits";
import { AgencyNote } from "./agency";
import { Explain } from "./explain";
import { docHelp } from "@/lib/sila/terms";
import { partyLabel, roleOn, seenBy } from "./release";
import { AppointButton, appointStage } from "./appoint";

type Props = {
  s: Shipment;
  me: Me;
  onSubmit?: (key: string) => void;
  onReturn?: (key: string) => void;
  onRemind?: (owner: string, keys: string[]) => void;
  onView: (docId: string) => void;
  /** opens the document's sheet: what it is, what it must show, who, where and when */
  onOpen?: (key: string) => void;
  /** the importer chooses the file's broker, or signs the appointment of the one it waits for */
  onBroker?: () => void;
  readOnly?: boolean;
  /** "open" starts on the documents still needed, with a switch to every item. */
  initial?: "open" | "all";
};

/**
 * The documents for this shipment (Kuwait's rules for it, 07 §5.2), grouped by what can be done about them now:
 * to confirm (a field Sila read with low confidence, on a document you uploaded), your turn, waiting on others, later
 * (the bill of lading before loading, the delivery order before arrival), done.
 * Reminders are offered only for what is due within a week and wasn't reminded today. Customs sees the same groups,
 * read-only.
 */
export function Checklist({ s, me, onSubmit, onReturn, onRemind, onView, onOpen, onBroker, readOnly, initial = "all" }: Props) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [showDone, setShowDone] = useState(initial === "all");
  const rules = me.st.rules;
  const open = s.checklist.filter(isOpen);
  const done = s.checklist.filter((i) => !isOpen(i) && i.state !== "in_review" && !i.held);
  // in, and with the importer until it releases them to this party (docs/adr/0014)
  const held = s.checklist.filter((i) => i.held && !isOpen(i));
  const party = !readOnly;
  // a field Sila read with low confidence: the company that uploaded the document confirms it
  const uploader = (i: ChecklistItem) => (i.doc ? me.st.docs[i.doc]?.submittedBy : undefined);
  const confirming = s.checklist.filter((i) => i.state === "in_review");
  const toConfirm = party ? confirming.filter((i) => uploader(i) === me.org.id) : [];
  // the delivery order waits on the eBL its holder has to surrender: that makes it the holder's turn
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  const ebl = blItem?.doc ? me.st.docs[blItem.doc]?.ebl : undefined;
  const surrender = party && ebl?.state === "active" && ebl.holder === me.org.id ? blItem!.doc : undefined;
  // the broker's appointment waits on the broker: to register on Sila, or to accept what the importer signed
  const ownerOf = (i: ChecklistItem) => (brokerTurn(me.st, s, i) ? s.awaitingBroker! : i.owner);
  const mine = (i: ChecklistItem) => ownerOf(i) === me.org.id || (!!surrender && i.type === "DO" && i.owner === s.agent);
  const mineNow = party ? open.filter((i) => mine(i) && isActionable(i, s, now) && !notYet(me.st, s, i, now)).sort((a, b) => Number(b.state === "needs_correction") - Number(a.state === "needs_correction") || cmpDate(a.dueAt, b.dueAt) || Number(b.type === "INV") - Number(a.type === "INV")) : [];
  const othersNow = [...open.filter((i) => !mineNow.includes(i) && isActionable(i, s, now) && !notYet(me.st, s, i, now)), ...confirming.filter((i) => !toConfirm.includes(i))].sort((a, b) => cmpDate(a.dueAt, b.dueAt) || Number(b.type === "INV") - Number(a.type === "INV"));
  const later = open.filter((i) => notYet(me.st, s, i, now)).sort((a, b) => cmpDate(a.dueAt, b.dueAt));
  const owners = [...new Set(othersNow.map(ownerOf))];
  const canRemind = party && !!onRemind && (me.ws === "broker" || me.org.id === s.importer);
  const reminded = (org: string) => remindedToday(me.st.requests, s, org, now);
  // documents no rule requires that would help the goods through: the importer's side may ask for them
  const extra = party && onImporterSide(s, me.org.id) ? goodToAdd(me.st, s) : [];
  // the owner shows on a row only where no heading names it already ("Your turn", a supplier's group)
  const row = (it: ChecklistItem, isLaterRow = false, owner = false) => <Row key={it.key} it={it} s={s} me={me} rule={rules.find((r) => r.id === it.rule)} onSubmit={onSubmit} onReturn={onReturn} onView={onView} onOpen={onOpen} onBroker={onBroker} readOnly={readOnly} lang={lang} later={isLaterRow} owner={owner} surrender={it.type === "DO" && it.owner === s.agent ? surrender : undefined} />;
  const head = (title: string, hint?: React.ReactNode, end?: React.ReactNode) => (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-line bg-surface-2 px-5 py-2">
      <span className="flex flex-wrap items-baseline gap-x-2"><span className="text-[12.5px] font-semibold text-fg">{title}</span>{hint && <span className="text-[12px] text-faint">{hint}</span>}</span>
      {end}
    </div>
  );

  return (
    <Card>
      <div className="border-b border-line px-5 py-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold">{tx("Documents for this shipment", "مستندات هذه الشحنة")}</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              {/* in counts what is with the importer too, as the bar beside it does */}
              {open.length ? tx(`${done.length + held.length} of ${s.checklist.length} in`, `${done.length + held.length} من ${s.checklist.length} مقدّمة`) : tx("All in", "كلها مقدّمة")}
            </p>
          </div>
          <Progress s={s} className="w-40" />
        </div>
      </div>

      {toConfirm.length > 0 && (
        <section>
          {head(tx("To confirm", "للتأكيد"), tx(`${toConfirm.length} on your documents`, `${toConfirm.length} في مستنداتكم`))}
          <ul className="divide-y divide-line">{toConfirm.map((i) => row(i))}</ul>
        </section>
      )}

      {mineNow.length > 0 && (
        <section>
          {head(tx("Your turn", "دوركم"), tx(`${mineNow.length} to send`, `${mineNow.length} للإرسال`))}
          <ul className="divide-y divide-line">{mineNow.map((i) => row(i))}</ul>
        </section>
      )}

      {othersNow.length > 0 && (
        <section>
          {head(party ? tx("Waiting on others", "بانتظار الآخرين") : tx("Still to come", "بانتظار التقديم"), party && !mineNow.length && !(me.org.id === s.importer && releasePlan(me.st, s)) ? tx("nothing for you to do", "لا شيء عليكم") : undefined)}
          {owners.map((o) => {
            const items = othersNow.filter((i) => ownerOf(i) === o);
            // the appointment isn't chased: the broker answers it in its requests
            const chase = items.filter((i) => i.type !== "MANDATE");
            const soon = chase.some((i) => isOpen(i) && isDueSoon(i, now));
            return (
              <div key={o} className="border-b border-line last:border-b-0">
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-1 pt-3">
                  <span className="text-[12.5px] font-medium text-muted"><OrgLine org={me.st.orgs[o]} /></span>
                  {canRemind && soon && (askedRecently(me.st.requests, s, o, now) ? <span className="text-[12px] text-faint">{tx("Asked today", "طُلب اليوم")}</span> : reminded(o)
                    ? <span className="text-[12px] text-faint">{tx("Reminded today", "ذُكّروا اليوم")}</span>
                    : <button onClick={() => onRemind!(o, chase.map((i) => i.key))} className={cx(btn.secondary, "px-2.5 py-1 text-[12.5px]")}><BellRing className="size-3.5" />{tx("Remind", "تذكير")}</button>)}
                </div>
                <ul className="divide-y divide-line">{items.map((i) => row(i))}</ul>
              </div>
            );
          })}
        </section>
      )}

      {later.length > 0 && (
        <section>
          {/* usually later: sending one early is its owner's call (procedure.ts flags, not refusals) */}
          {head(tx("Later", "لاحقاً"), tx("not due yet", "لم يحن موعدها"))}
          <ul className="divide-y divide-line">{later.map((i) => row(i, true, true))}</ul>
        </section>
      )}

      {extra.length > 0 && (
        <section>
          {head(tx("Good to add", "يُستحسن إضافته"), tx("not required", "غير مطلوب"))}
          <ul className="divide-y divide-line">{extra.map((r) => {
            const by = ruleOwner(r.owner, s);
            return (
              <li key={r.id} className="flex flex-wrap items-start gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-fg">{L(r.label ?? DOC[r.type].name)}</div>
                  <p className="mt-0.5 text-[12.5px] text-muted">{L(r.optional!)}</p>
                </div>
                <button onClick={() => askOptional(me.actor, s.id, r.id)} className={cx(btn.secondary, "shrink-0 px-3 py-1.5")}>
                  {by === me.org.id ? tx("Add it to the list", "أضيفوه إلى القائمة") : tx(`Ask ${L(me.st.orgs[by]?.short ?? { en: "the supplier", ar: "المورد" })} for it`, `اطلبوه من ${L(me.st.orgs[by]?.short ?? { en: "", ar: "المورد" })}`)}
                </button>
              </li>
            );
          })}</ul>
        </section>
      )}

      {held.length > 0 && (
        <section>
          {head(tx(`With ${L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" })}`, `لدى ${L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" })}`), tx("in, not sent to you yet", "مقدّمة ولم تُرسل إليكم بعد"))}
          <ul className="divide-y divide-line">{held.map((i) => row(i, false, true))}</ul>
        </section>
      )}

      {done.length > 0 && (
        <section>
          {open.length > 0
            ? <button onClick={() => setShowDone(!showDone)} className="flex w-full items-center justify-between gap-3 border-b border-line bg-surface-2 px-5 py-2 text-start">
                <span className="text-[12.5px] font-semibold text-fg">{tx("Done", "مكتملة")} <span className="font-normal text-faint">{done.length}</span></span>
                <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{showDone ? tx("Hide", "إخفاء") : tx("Show", "عرض")}<ChevronDown className={cx("size-4 transition", showDone && "rotate-180")} /></span>
              </button>
            : head(tx("Done", "مكتملة"), `${done.length}`)}
          {(showDone || open.length === 0) && <ul className="divide-y divide-line">{done.map((i) => row(i, false, true))}</ul>}
        </section>
      )}
      {!readOnly && canAddInvoice(me.st, me.actor, s) && <MoreInvoices s={s} me={me} />}
      <Exemptions s={s} />
      {s.uninsured && <Uninsured s={s} me={me} readOnly={readOnly} />}
    </Card>
  );
}

/**
 * A transport document covering several invoices: the next one, with a packing list unless its invoice stands for one
 * (Customs Instruction 43/2024); one added and not sent yet can go. Or another supplier's invoice, where the goods were
 * bought from several suppliers: it gets its own link.
 */
export function MoreInvoices({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [other, setOther] = useState(false);
  const [sup, setSup] = useState("");
  const [f, setF] = useState({ name: "", email: "", country: s.origin.country });
  const parts = [...new Set(s.checklist.filter((i) => i.part).map((i) => i.part!))];
  const unsent = parts.filter((n) => s.checklist.filter((i) => i.part === n).every((i) => !i.doc && i.state === "to_submit"));
  const others = canAddSupplier(me.st, me.actor, s);
  // the suppliers the importer knows, besides the file's own
  const known = Object.values(me.st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter" && !o.removed && o.id !== s.exporter);
  const ok = sup === "__new" ? !!f.name.trim() && /\S+@\S+\.\S+/.test(f.email) && !!f.country : !!sup;
  const add = () => { addInvoice(me.actor, s.id, sup === "__new" ? { name: f.name.trim(), email: f.email.trim(), country: f.country } : sup); setOther(false); setSup(""); };
  return (
    <div className="border-t border-line px-5 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => addInvoice(me.actor, s.id)} className={cx(btn.secondary, "px-3 py-1.5")}><Plus className="size-4" />{tx("Add an invoice", "أضيفوا فاتورة")}</button>
        {others && <button onClick={() => setOther(!other)} aria-expanded={other} className={cx(btn.secondary, "px-3 py-1.5")}><Plus className="size-4" />{tx("Another supplier's invoice", "فاتورة مورد آخر")}</button>}
        {unsent.map((n) => <button key={n} onClick={() => dropInvoice(me.actor, s.id, n)} className={cx(btn.ghost, "px-3 py-1.5")}>{tx(`Take invoice ${n} off`, `احذفوا الفاتورة ${n}`)}</button>)}
      </div>
      {other && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <select id="inv-supplier" aria-label={tx("Supplier", "المورد")} value={sup} onChange={(e) => setSup(e.target.value)} className={cx(field, "sm:col-span-2")}>
            <option value="" disabled>{tx("Which supplier", "أي مورد")}</option>
            {known.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
            <option value="__new">{tx("A new supplier", "مورد جديد")}</option>
          </select>
          {sup === "__new" && <>
            <input id="inv-name" aria-label={tx("Company name", "اسم الشركة")} placeholder={tx("Company name", "اسم الشركة")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} />
            <input id="inv-email" aria-label={tx("Their e-mail", "بريدهم")} placeholder={tx("Their e-mail", "بريدهم")} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} />
            <select id="inv-country" aria-label={tx("Country", "الدولة")} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} className={cx(field, "sm:col-span-2")}>
              {countriesBy(L, [HOME.country]).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}
            </select>
          </>}
          <p className="text-[12px] text-faint sm:col-span-2">{tx("It gets its own link for its invoice, and for its packing list if the invoice doesn't give each line's packages and weights, and the shipping marks. You pay it between you, outside this file's terms.", "يصله رابطه الخاص لفاتورته، ولقائمة تعبئته إذا لم تذكر الفاتورة طرود كل بند وأوزانه وعلامات الشحن. وتدفعون له فيما بينكم، خارج شروط هذا الملف.")}</p>
          <div className="flex gap-2 sm:col-span-2">
            <button disabled={!ok} onClick={add} className={cx(btn.primary, "px-3 py-1.5")}>{tx("Add its invoice", "أضيفوا فاتورته")}</button>
            <button onClick={() => setOther(false)} className={cx(btn.ghost, "px-3 py-1.5")}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Request a document, from the top of the file (the owner's decision, 29 October): any company on the file asks any
 * other for one beyond what the rules ask. The title is typed; one of Sila's documents, chosen as it is typed, keeps
 * Sila's checks on it. It joins their list as asked by you, and never holds up the declaration. A company related to
 * the shipment that isn't on the file yet (an inspection company, an insurer, the airline's cargo agent before it is
 * named) is asked by its name and e-mail (the owner, 31 October). What Sila wouldn't take is said before sending
 * (policy.ts askRefusal), never after: a document already asked of them shows as such.
 */
export function RequestDocument({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [from, setFrom] = useState("");
  const [fresh, setFresh] = useState<NewParty>({ name: "", email: "", country: HOME.country });
  if (!canAskDocument(me.st, s, me.actor)) return null;
  const parties = askableOf(me.st, s, me.actor);
  const kinds = LIBRARY.filter((e) => e.type !== "OTHER" && e.family !== "company" && e.family !== "customs" && !PAPER_TYPES.includes(e.type)).sort((a, b) => L(a.name).localeCompare(L(b.name)));
  // the title typed, or one of Sila's documents by its name in either language
  const typed = title.trim().replace(/\s+/g, " ");
  const known = kinds.find((k) => [k.name.en, k.name.ar].some((n) => n.toLowerCase() === typed.toLowerCase()));
  const other = from === "__new";
  const freshOk = !!fresh.name.trim() && /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(fresh.email.trim());
  // (what Sila wouldn't take, said here: a document already asked of them)
  const no = typed && from ? askRefusal(me.st, s, me.actor, known ? known.type : "OTHER", other ? undefined : from, known ? "" : typed) : undefined;
  const ok = !!typed && !!from && !no && (!other || freshOk);
  const close = () => { setOpen(false); setTitle(""); setFrom(""); setFresh({ name: "", email: "", country: HOME.country }); };
  const send = () => { askDocument(me.actor, s.id, known ? known.type : "OTHER", other ? { name: fresh.name.trim(), email: fresh.email.trim(), country: fresh.country } : from, known ? undefined : typed); close(); };
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.secondary, "px-3 py-1.5 text-[13px]")}><FilePlus className="size-4" />{tx("Request a document", "اطلبوا مستنداً")}</button>
      <Modal open={open} onClose={close} title={tx("Request a document", "اطلبوا مستنداً")}
        footer={<><button onClick={close} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!ok} onClick={send} className={btn.primary}><Send className="size-4 rtl:-scale-x-100" />{tx("Request it", "اطلبوه")}</button></>}>
        <div className="space-y-3">
          <div>
            <label className={label} htmlFor="ask-title">{tx("Document", "المستند")}</label>
            <input id="ask-title" list="ask-kinds" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} autoComplete="off" className={field} />
            <datalist id="ask-kinds">{kinds.map((k) => <option key={k.type} value={L(k.name)} />)}</datalist>
          </div>
          <div>
            <label className={label} htmlFor="ask-from">{tx("From", "من")}</label>
            <select id="ask-from" value={from} onChange={(e) => setFrom(e.target.value)} className={field}>
              <option value="" disabled>{tx("Choose a company", "اختاروا شركة")}</option>
              {parties.map((o) => { const role = L(roleOn(me.st, s, o)); return <option key={o} value={o}>{L(partyLabel(me.st, s, o))}{role ? ` · ${role}` : ""}</option>; })}
              {/* (one on the file only by what it was asked asks those who asked it) */}
              {!askedOnly(s, me.org.id) && <option value="__new">{tx("Another company, by its e-mail", "شركة أخرى ببريدها الإلكتروني")}</option>}
            </select>
          </div>
          {other && <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className={label} htmlFor="ask-new-name">{tx("Company name", "اسم الشركة")}</label><input id="ask-new-name" value={fresh.name} onChange={(e) => setFresh({ ...fresh, name: e.target.value })} maxLength={200} className={field} /></div>
            <div><label className={label} htmlFor="ask-new-email">{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id="ask-new-email" type="email" value={fresh.email} onChange={(e) => setFresh({ ...fresh, email: e.target.value })} className={cx(field, "ltr")} /></div>
            <div><label className={label} htmlFor="ask-new-country">{tx("Country", "الدولة")}</label><select id="ask-new-country" value={fresh.country} onChange={(e) => setFresh({ ...fresh, country: e.target.value })} className={field}>{countriesBy(L).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
          </div>}
          {no ? <p className="text-[12.5px] text-bad">{L(no)}.</p>
            : <p className="text-[12.5px] text-muted">{other
              ? tx("Sila e-mails them a link to upload it. They see only what they are asked and what they send. It doesn't hold up the declaration.", "ترسل لهم صلة رابطاً لرفعه، ولا يرون إلا ما يُطلب منهم وما يرسلونه. ولا يؤخّر البيان.")
              : tx("It goes on their list and they are told. It doesn't hold up the declaration.", "يُضاف إلى قائمتهم ويصلهم إشعار به، ولا يؤخّر البيان.")}</p>}
        </div>
      </Modal>
    </>
  );
}

/**
 * Share a document a party asked for with other companies on the file (policy.ts shareTargets): its sender, as it
 * sends it or after, or its asker once it is in. `pick` alone: the choice inside the sending form, without its own button.
 */
export function ShareAsked({ s, me, it, pick }: { s: Shipment; me: Me; it: ChecklistItem; pick?: { value: string[]; onChange: (v: string[]) => void } }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState<string[]>([]);
  const targets = shareTargets(me.st, s, me.actor, it);
  if (!targets.length) return null;
  const value = pick?.value ?? to, set = pick?.onChange ?? setTo;
  const boxes = (
    <fieldset>
      <legend className={label}>{pick ? tx("Also share it with", "شاركوه أيضاً مع") : tx("Share it with", "شاركوه مع")}</legend>
      <div className="space-y-1.5">
        {targets.map((o) => { const role = L(roleOn(me.st, s, o)); return (
          <label key={o} className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={value.includes(o)} onChange={(e) => set(e.target.checked ? [...value, o] : value.filter((x) => x !== o))} className="size-4 shrink-0 accent-sea-500" />
            {L(partyLabel(me.st, s, o))}{role ? <span className="text-muted"> · {role}</span> : null}
          </label>
        ); })}
      </div>
      <p className="mt-1.5 text-[12px] text-muted">{tx("They see it as you do, and are told once it is in. Nobody else sees it.", "يرونه كما ترونه، ويصلهم إشعار حين يصل. ولا يراه غيرهم.")}</p>
    </fieldset>
  );
  if (pick) return <div className="mt-4">{boxes}</div>;
  const close = () => { setOpen(false); setTo([]); };
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.ghost, "px-2 py-1.5 text-[12.5px]")}><Share2 className="size-4" /><span className="hidden sm:inline">{tx("Share", "شاركوه")}</span></button>
      <Modal open={open} onClose={close} title={tx(`Share the ${it.label.en.charAt(0).toLowerCase()}${it.label.en.slice(1)}`, `شاركوا ${it.label.ar}`)}
        footer={<><button onClick={close} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!to.length} onClick={() => { shareAsk(me.actor, s.id, it.key, to); close(); }} className={btn.primary}>{tx("Share it", "شاركوه")}</button></>}>
        {boxes}
      </Modal>
    </>
  );
}

/** A credit its bank issued: what the importer asks of it is an amendment, never a correction (UCP 600, Art. 10). */
export const amendable = (me: Me, it: ChecklistItem) => it.type === "LC" && !!it.doc && me.st.orgs[me.st.docs[it.doc]?.submittedBy ?? ""]?.kind === "bank";
function Row({ it, s, me, rule, onSubmit, onReturn, onView, onOpen, onBroker, readOnly, lang, later, owner, surrender }: {
  it: ChecklistItem; s: Shipment; me: Me; rule?: Me["st"]["rules"][number]; onSubmit?: (k: string) => void; onReturn?: (k: string) => void; onView: (d: string) => void; onOpen?: (k: string) => void; onBroker?: () => void; readOnly?: boolean; lang: "en" | "ar"; later?: boolean; owner?: boolean; surrender?: string;
}) {
  const { L } = useT();
  const tx = useTx();
  const waitsOnBroker = brokerTurn(me.st, s, it);
  const mine = it.owner === me.org.id && !waitsOnBroker;
  // a party that won't use its link: the importer or its broker adds its document as received outside Sila
  // (never one that is with the importer, not sent on to this party yet: it is the importer's and its sender's)
  const forThem = !readOnly && !mine && isOpen(it) && !it.held && !!onSubmit && addsFor(me.st, s, me.actor, it);
  const choosing = !readOnly && canChooseSender(me.st, me.actor, s) && senderChoosable(s, it);
  // asked for by customs or an agency, with the importer's side to decide: ask whoever issues it, or answer it yourselves
  const passable = !readOnly && canPassOn(s, me.actor, it);
  // the broker's appointment is signed in Sila, never uploaded: where it stands, and the importer's step on it
  const stage = it.type === "MANDATE" && isOpen(it) ? appointStage(me.st, s) : undefined;
  const short = (id?: string, en = "the broker", ar = "المخلّص") => L(me.st.orgs[id ?? ""]?.short ?? { en, ar });
  const isImporter = me.org.id === s.importer;
  const signedOn = stage === "asked" ? me.st.mandates.find((m) => m.importer === s.importer && m.broker === s.awaitingBroker && m.state === "requested")?.from : undefined;
  const appointing = !readOnly && isImporter && !!onBroker && (stage === "choose" || stage === "sign");
  const why = submitWhy(me.st, s, me.actor, it);
  const still = submitOpen(me.st, s, me.actor, it)[0];
  const overdue = isOverdue(it, useNow());
  const doc = it.doc ? me.st.docs[it.doc] : undefined;
  // an amended or replacement copy asked for by customs or an agency: the request's own row carries the status
  const correcting = !!doc && !it.question && s.checklist.some((x) => x.question && x.type === it.type && isOpen(x));
  const [signing, setSigning] = useState<string | null>(null);
  // the delivery order with no agent named yet: the importer's side names the line's agent at arrival, who gets its own
  // link and issues it there; uploading it themselves stays the fallback
  const askAgent = !readOnly && it.type === "DO" && isOpen(it) && !it.doc && !s.agent && hasAgent(s.mode) && canAmend(me.st, s, me.actor);
  return (
    <li className={cx("px-5 py-3", mine && isOpen(it) && "bg-sea-300/[0.07]")}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {onOpen
              ? <button onClick={() => onOpen(it.key)} className="-my-1 py-1 text-start text-[13.5px] font-semibold text-fg underline decoration-line-strong decoration-1 underline-offset-[3px] hover:decoration-fg">{L(it.label)}</button>
              : <span className="text-[13.5px] font-semibold text-fg">{L(it.label)}</span>}
            {it.addedBy === "customs" && <Badge tone="mark">{L(questionTag(s, me.st, it))}</Badge>}
            {/* what the document is, and the rule that asks for it on this file */}
            <Explain title={it.label} body={[...(docHelp(it.type, s)?.body ?? []), ...(rule ? [ruleNote(rule, s)] : []), ...(it.addedBy === "credit" ? [{ en: "The letter of credit calls for it: the supplier presents it to the bank to be paid.", ar: "يطلبه الاعتماد المستندي: يقدّمه المورد إلى البنك ليُدفع له." }] : [])]} className="-ms-1" />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
            {owner && (choosing
              // several suppliers on the file: which of them sends it, the importer's to say
              ? <select aria-label={tx("Who sends it", "من يرسله")} value={it.owner} onChange={(e) => chooseSender(me.actor, s.id, it.key, e.target.value)} className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[12px]">
                  {suppliersOf(s).map((o) => <option key={o} value={o}>{L(me.st.orgs[o]?.short ?? { en: o, ar: o })}</option>)}
                </select>
              : <span className="inline-flex items-center gap-1">{mine ? <span className="font-medium text-navy-800">{tx("You", "أنتم")}</span> : <OrgLine org={me.st.orgs[it.owner]} />}</span>)}
            {it.addedBy === "credit" && <span>{tx("For the letter of credit", "للاعتماد المستندي")}</span>}
            {it.addedBy === "asked" && it.asker && <span>{it.asker === me.org.id ? tx("Requested by you", "طلبتموه") : tx(`Requested by ${L(partyLabel(me.st, s, it.asker))}`, `بطلب من ${L(partyLabel(me.st, s, it.asker))}`)}</span>}
            {doc && !isOpen(it) ? <span>{it.type === "MANDATE" ? tx("Signed", "وُقّع") : tx("Submitted", "قُدّم")} {fmtDate(doc.at, lang)}</span>
              // with the importer, not sent on yet: a party it isn't sent to sees only that its sender is correcting it (the
              // importer's reason stays between the two of them), and the file isn't its problem
              : it.held ? (it.state === "needs_correction" ? <span>{tx("Being corrected by its sender", "يصحّحه مرسله")}</span> : null)
              : stage === "choose" ? <span>{isImporter ? tx("Signed in Sila as you choose your broker", "يوقَّع في صلة عند اختيار مخلّصكم") : tx(`Waiting for ${short(s.importer, "the importer", "المستورد")} to choose the broker`, `بانتظار أن تختار ${short(s.importer, "the importer", "المستورد")} المخلّص`)}</span>
              : stage === "invited" ? <span>{tx(`Waiting for ${short(s.awaitingBroker)} to register on Sila`, `بانتظار تسجيل ${short(s.awaitingBroker)} في صلة`)}</span>
              : stage === "sign" ? <span>{isImporter ? tx(`${short(s.awaitingBroker)} is on Sila: sign their appointment`, `${short(s.awaitingBroker)} في صلة: وقّعوا تفويضه`) : tx(`Waiting for ${short(s.importer, "the importer", "المستورد")} to sign the appointment`, `بانتظار توقيع ${short(s.importer, "the importer", "المستورد")} للتفويض`)}</span>
              : stage === "asked" ? <span>{tx(`Signed ${fmtDate(signedOn, "en")}; waiting for ${short(s.awaitingBroker)} to accept`, `وُقّع ${fmtDate(signedOn, "ar")}، بانتظار قبول ${short(s.awaitingBroker)}`)}</span>
              : stage === "file" ? <span>{isImporter ? tx(`Sign ${owns(short(s.broker))} appointment for this shipment`, `وقّعوا تفويض ${short(s.broker)} لهذه الشحنة`) : tx(`Waiting for ${short(s.importer, "the importer", "المستورد")} to sign it for this shipment`, `بانتظار توقيع ${short(s.importer, "the importer", "المستورد")} له لهذه الشحنة`)}</span>
              : later ? <span>{laterText(it, s, me.st, lang)}</span>
                // no deadline until the dates that set it are known
                : it.dueAt ? <span className={cx(overdue && "font-medium text-warn")}>{tx("Due", "الموعد")} {fmtDate(it.dueAt, lang)} · {rel(it.dueAt, lang)}</span> : null}
            {doc && <span className="ltr font-mono text-[12px] text-faint">{doc.number}{doc.version > 1 ? ` · v${doc.version}` : ""}</span>}
            {doc?.ebl && <span className="font-medium text-sea-600">{doc.ebl.state === "active" ? tx(`eBL · title held by ${doc.ebl.holder === me.org.id ? "you" : L(me.st.orgs[doc.ebl.holder]?.short ?? { en: "", ar: "" })}`, `بوليصة إلكترونية · الملكية ${doc.ebl.holder === me.org.id ? "لديكم" : `لدى ${L(me.st.orgs[doc.ebl.holder]?.short ?? { en: "", ar: "" })}`}`) : doc.ebl.state === "surrendered" ? tx("eBL · surrendered for delivery", "بوليصة إلكترونية · سُلّمت لاستلام البضاعة") : doc.ebl.state === "transferring" ? tx(`eBL · on its way to ${doc.ebl.dcsa?.to?.platform ?? "another platform"}`, `بوليصة إلكترونية · في طريقها إلى ${doc.ebl.dcsa?.to?.platform ?? "منصة أخرى"}`) : doc.ebl.state === "elsewhere" ? tx(`eBL · held on ${doc.ebl.dcsa?.to?.platform ?? "another platform"}`, `بوليصة إلكترونية · على ${doc.ebl.dcsa?.to?.platform ?? "منصة أخرى"}`) : tx("eBL · switched to paper", "بوليصة إلكترونية · حُوّلت إلى ورقية")}</span>}
            {doc && me.org.id === s.importer && !isOpen(it) && (() => {
              // who else sees it: the importer releases each document to the parties (docs/adr/0014)
              const has = seenBy(me.st, s, doc.id, me).map((o) => L(partyLabel(me.st, s, o)));
              return <span className="text-faint">{has.length ? tx(`Seen by ${has.join(", ")}`, `يطّلع عليه ${has.join("، ")}`) : tx("Not sent on yet", "لم يُرسل بعد")}</span>;
            })()}
          </div>
          {/* the eBL in Sila, where it stands: drafted, with the shipper, approved, or being amended by its issuer */}
          {(it.type === "BL" || it.type === "EBL") && s.bl && s.bl.state !== "issued" && (() => {
            const who = (id: string) => (id === me.org.id ? tx("you", "أنتم") : L(me.st.orgs[id]?.short ?? { en: "", ar: "" }));
            const bl = s.bl;
            return <div className="mt-1 text-[12px] font-medium text-sea-600">{bl.doc ? tx(`Being amended by ${who(bl.issuer)}`, `يعدّلها ${who(bl.issuer)}`)
              : bl.state === "checking" ? tx(`Draft with ${who(bl.shipper)} to check`, `المسودة لدى ${who(bl.shipper)} للمراجعة`)
              : bl.state === "changes" ? tx(`${who(bl.shipper)} asked for a change`, `طلب ${who(bl.shipper)} تعديلاً`)
              : bl.state === "approved" ? tx(`Draft approved; ${who(bl.issuer)} issues it next`, `اعتُمدت المسودة ويصدرها ${who(bl.issuer)} تالياً`)
              : tx(`Draft being prepared in Sila by ${who(bl.issuer)}`, `يُعدّ ${who(bl.issuer)} المسودة في صلة`)}</div>;
          })()}
          {it.type === "LC" && it.doc && amendmentNote(me.st.docs[it.doc]) && <div className="mt-0.5 text-[12px] text-muted">{L(amendmentNote(me.st.docs[it.doc])!)}</div>}
          {it.state === "in_review" && <ReadToConfirm it={it} s={s} me={me} readOnly={readOnly} />}
          {isOpen(it) && <AgencyNote s={s} st={me.st} it={it} />}
          {surrender && isOpen(it) && <div className="mt-0.5 text-[12px] text-muted">{tx(`${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} issues it into the file once you surrender the eBL and their charges are paid.`, `تصدره ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} في الملف بعد تسليمكم البوليصة الإلكترونية ودفع رسومها.`)}</div>}
          {it.amendAsked && <div className="mt-2 flex items-start gap-2 rounded-lg bg-mark-soft px-3 py-2 text-[12.5px] text-mark"><Wrench className="mt-px size-3.5 shrink-0" /><span>{L(it.amendAsked.reason)}</span></div>}
          {it.reason && (it.state === "needs_correction" || it.addedBy === "customs") && (
            <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", it.addedBy === "customs" ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}>
              {it.addedBy === "customs" ? <ShieldQuestion className="mt-px size-3.5 shrink-0" /> : <Wrench className="mt-px size-3.5 shrink-0" />}
              <span>{L(it.reason)}</span>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {correcting ? <span className="px-1 text-[12px] text-muted">{L(askedAgain(it.type))}</span>
            // (one being corrected before it was sent on: the line under its name says so, no problem badge for this party)
            : !waitsOnBroker && !(it.held && it.state === "needs_correction") && <ItemBadge it={it} arrives={readOnly ? s.eta : undefined} quiet />}
          {doc && <button onClick={() => onView(doc.id)} className={cx(btn.ghost, "px-2 py-1.5")} aria-label={tx("View", "عرض")}><Eye className="size-4" /><span className="hidden sm:inline">{tx("View", "عرض")}</span></button>}
          {/* a document asked for beyond the law's: whoever asked withdraws it while it isn't sent */}
          {/* a document asked for and in: its asker, or its sender, shares it with another company on the file */}
          {!readOnly && it.addedBy === "asked" && !!it.doc && <ShareAsked s={s} me={me} it={it} />}
          {!readOnly && it.addedBy === "asked" && it.asker === me.org.id && !it.doc && isOpen(it) && <button onClick={() => withdrawAsk(me.actor, s.id, it.key)} className={cx(btn.ghost, "px-2 py-1.5 text-[12.5px]")}>{tx("Withdraw", "اسحبوا الطلب")}</button>}
          {/* its sender corrects a document already in, of its own accord: a new version, the earlier one kept */}
          {!readOnly && !!onSubmit && !correcting && correctable(me.st, s, me.actor, it) && <button onClick={() => onSubmit(it.key)} className={cx(btn.ghost, "px-2 py-1.5")} title={tx("Send a corrected version", "أرسلوا نسخة مصحّحة")} aria-label={tx("Send a corrected version", "أرسلوا نسخة مصحّحة")}><FileUp className="size-4" /><span className="hidden sm:inline">{tx("Correct", "تصحيح")}</span></button>}
          {!readOnly && (me.ws === "broker" || me.org.id === s.importer) && onReturn && doc && it.state === "checked" && !it.fromPapers && it.type !== "MANDATE" && it.owner !== me.org.id && (
            <button onClick={() => onReturn(it.key)} className={cx(btn.ghost, "px-2 py-1.5")} title={amendable(me, it) ? tx("Ask for an amendment", "اطلبوا تعديلاً") : tx("Return for correction", "إعادة للتصحيح")} aria-label={amendable(me, it) ? tx("Ask for an amendment", "اطلبوا تعديلاً") : tx("Return for correction", "إعادة للتصحيح")}><RotateCcw className="size-4" /></button>
          )}
        </div>
      </div>
      {!readOnly && isImporter && stage === "file" && s.broker && <div className="mt-2"><AppointButton me={me} broker={s.broker} file={s.id} /></div>}
      {appointing && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={onBroker} className={cx(btn.primary, "px-3 py-1.5")}><Handshake className="size-4" />{stage === "sign" ? tx("Sign the appointment", "وقّعوا التفويض") : tx("Choose the broker", "اختاروا المخلّص")}</button>
        </div>
      )}
      {askAgent && <NameAgent s={s} me={me} />}
      {!readOnly && isOpen(it) && it.type !== "MANDATE" && ((surrender && !later) || (mine && onSubmit) || forThem || passable) && (
        <div className="mt-2 flex flex-wrap gap-2">
          {passable && <button onClick={() => passOn(me.actor, s.id, [it.key])} className={cx(btn.primary, "px-3 py-1.5")}><Send className="size-4 rtl:-scale-x-100" />{tx(`Ask ${L(me.st.orgs[it.from!]?.short ?? { en: "the supplier", ar: "المورد" })} for it`, `اطلبوه من ${L(me.st.orgs[it.from!]?.short ?? { en: "", ar: "المورد" })}`)}</button>}
          {forThem && (why ? <span className="text-[12.5px] text-muted">{L(why)}</span> : <button onClick={() => onSubmit!(it.key)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px] text-muted")}><FileUp className="size-3.5" />{tx("Upload as received outside Sila", "ارفعوه كما استلمتموه خارج صلة")}</button>)}
          {surrender && !later && <button onClick={() => setSigning(surrender)} className={cx(btn.primary, "px-3 py-1.5")}><ArrowRightLeft className="size-4" />{tx("Surrender the eBL", "سلّموا البوليصة")}</button>}
          {mine && onSubmit && (why
            ? <span className="text-[12.5px] text-muted">{L(why)}</span>
            : <>
              <button onClick={() => onSubmit(it.key)} className={cx(later || still || passable ? btn.secondary : btn.primary, "px-3 py-1.5")}>
                <FileUp className="size-4" />{it.state === "needs_correction" ? tx("Fix", "تصحيح") : tx("Submit", "تقديم")}
              </button>
              {still && <span className="self-center text-[12.5px] text-muted">{L(still.reason)}</span>}
            </>
          )}
        </div>
      )}
      {!readOnly && canRecordExemption(me.st, s, me.actor, it) && <Exempt s={s} me={me} it={it} />}
      {/* where the terms leave the insurance to the buyer: insured, it gives its certificate; uninsured, it says so */}
      {!readOnly && it.rule === "T-INSBUYER" && canStateUninsured(me.st, s, me.actor) && <div className="mt-1"><button onClick={() => stateUninsured(me.actor, s.id)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px] text-muted")}>{tx("The goods aren't insured", "البضاعة غير مؤمّنة")}</button></div>}
      <SurrenderSign s={s} me={me} doc={signing} onClose={() => setSigning(null)} />
    </li>
  );
}

/**
 * A document its body may lift for these goods (PAAF's permit for goods it judges low-risk): where the body did, the
 * importer's side records its decision with the reference, and the document is no longer asked.
 */
function Exempt({ s, me, it }: { s: Shipment; me: Me; it: ChecklistItem }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [on, setOn] = useState("");
  const q = exemptible(me.st, s, it);
  if (!q) return null;
  const body = L(bodyShort(q.body));
  if (!open) return <div className="mt-1"><button onClick={() => setOpen(true)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px] text-muted")}>{tx(`${body} exempted these goods from it`, `أعفت ${body} هذه البضاعة منه`)}</button></div>;
  return (
    <div className="mt-2 flex flex-wrap items-end gap-2 rounded-lg bg-surface-2 px-3 py-2.5">
      <label className="text-[12.5px] font-medium">{tx(`${body}'s reference`, `مرجع ${body}`)}
        <input value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr mt-1 w-48 py-1.5")} /></label>
      <label className="text-[12.5px] font-medium">{tx("Decided on", "تاريخ القرار")}
        <input type="date" value={on} onChange={(e) => setOn(e.target.value)} className={cx(field, "mt-1 py-1.5")} /></label>
      <button disabled={!ref.trim()} onClick={() => { recordExemption(me.actor, s.id, it.key, ref, on || undefined); setOpen(false); }} className={cx(btn.primary, "px-3 py-1.5")}>{tx("Record the exemption", "سجّلوا الإعفاء")}</button>
      <button onClick={() => setOpen(false)} className={cx(btn.ghost, "px-3 py-1.5")}>{tx("Cancel", "إلغاء")}</button>
    </div>
  );
}

/** What a body lifted for these goods, by its own decision: one line each (who, when, the reference). */
export function Exemptions({ s }: { s: Shipment }) {
  const { L } = useT();
  const tx = useTx();
  if (!s.exemptions?.length) return null;
  return (
    <ul className="divide-y divide-line border-t border-line">
      {s.exemptions.map((x) => {
        const body = bodyShort(x.body as BodyId);
        return <li key={x.rule} className="px-5 py-2.5 text-[12.5px] text-muted">
          {tx(`${L(x.label)}: ${body.en} exempted these goods on ${fmtDate(x.on, "en")}, reference ${x.ref}`, `${L(x.label)}: أعفت ${body.ar} هذه البضاعة في ${fmtDate(x.on, "ar")}، المرجع ${x.ref}`)}
        </li>;
      })}
    </ul>
  );
}

/** The importer's statement that the goods travel uninsured, on one line; it takes it back while it may. */
function Uninsured({ s, me, readOnly }: { s: Shipment; me: Me; readOnly?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const imp = L(me.st.orgs[s.importer]?.short ?? { en: "The importer", ar: "المستورد" });
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-2.5 text-[12.5px] text-muted">
      <span>{tx(`Insurance: not insured, as ${me.org.id === s.importer ? "you" : imp} stated on ${fmtDate(s.uninsured!.at, "en")}`, `التأمين: البضاعة غير مؤمّنة، كما ذكر${me.org.id === s.importer ? "تم" : `ت ${imp}`} في ${fmtDate(s.uninsured!.at, "ar")}`)}</span>
      {!readOnly && canStateUninsured(me.st, s, me.actor, false) && <button onClick={() => stateUninsured(me.actor, s.id, false)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px]")}>{tx("They are insured", "البضاعة مؤمّنة")}</button>}
    </div>
  );
}

/**
 * A field Sila read with low confidence on a document: the company that uploaded it confirms it or corrects it; everyone
 * else sees who it waits on.
 */
function ReadToConfirm({ it, s, me, readOnly }: { it: ChecklistItem; s: Shipment; me: Me; readOnly?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const [fixing, setFixing] = useState(false);
  const [value, setValue] = useState("");
  const r = me.st.reviews.find((x) => x.shipment === s.id && x.doc === it.doc && x.state === "open");
  if (!r) return null;
  const f = L(readField(r.field));
  const uploader = me.st.docs[r.doc]?.submittedBy;
  if (readOnly || uploader !== me.org.id)
    return <div className="mt-1 text-[12px] font-medium text-sea-600">{tx(`Waiting for ${L(me.st.orgs[uploader ?? ""]?.short ?? { en: "", ar: "" })} to confirm the ${f}`, `بانتظار أن تؤكد ${L(me.st.orgs[uploader ?? ""]?.short ?? { en: "", ar: "" })} ${f}`)}</div>;
  return (
    <div className="mt-2 rounded-lg bg-info-soft px-3 py-2.5 text-[12.5px]">
      <div className="flex items-start gap-2 text-info"><ScanText className="mt-px size-3.5 shrink-0" /><span>{tx(`Sila read the ${f} as "${r.read}" (${r.confidence}% sure). Is that what your document says?`, `قرأت صلة ${f} على أنه «${r.read}» (بثقة ${r.confidence}%). هل هذا ما يقوله مستندكم؟`)}</span></div>
      {fixing ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input value={value} onChange={(e) => setValue(e.target.value)} aria-label={tx(`The ${f} on the document`, `${f} في المستند`)} className={cx(field, "ltr w-56 py-1.5 font-mono text-[12.5px]")} />
          <button disabled={!value.trim()} onClick={() => resolveReview(me.actor, r.id, value)} className={cx(btn.primary, "px-3 py-1.5")}>{tx("Save the correction", "احفظوا التصحيح")}</button>
          <button onClick={() => setFixing(false)} className={cx(btn.ghost, "px-3 py-1.5")}>{tx("Cancel", "إلغاء")}</button>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={() => resolveReview(me.actor, r.id)} className={cx(btn.primary, "px-3 py-1.5")}><Check className="size-4" />{tx(`It says ${r.read}`, `يذكر ${r.read}`)}</button>
          <button onClick={() => { setValue(r.read); setFixing(true); }} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Correct it", "صحّحوه")}</button>
        </div>
      )}
    </div>
  );
}

export function docName(t: keyof typeof DOC) { return DOC[t].name; }

/** Name the agent at arrival from the delivery order's line: one on Sila, or a company by its e-mail, sent its own link. */
export function NameAgent({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [agent, setAgent] = useState<string | NewParty | undefined>(undefined);
  const as = AGENT_NAME[s.mode === "air" ? "air" : "sea"];
  if (!open) return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button onClick={() => setOpen(true)} className={cx(btn.primary, "px-3 py-1.5")}><Send className="size-4 rtl:-scale-x-100" />{tx(`Name ${as.en}`, `سمّوا ${as.ar}`)}</button>
      <span className="text-[12.5px] text-muted">{tx("It issues the delivery order here, from its own link.", "يصدر إذن التسليم هنا، من رابطه الخاص.")}</span>
    </div>
  );
  return (
    <div className="mt-2 max-w-md space-y-2 rounded-xl border border-line bg-surface-solid/70 p-3">
      <AgentPicker id={`agent-${s.id}`} mode={s.mode} value={agent} onChange={setAgent} st={me.st} title={s.mode === "air" ? tx("The airline's cargo agent at the arrival airport", "وكيل الشحن لشركة الطيران في مطار الوصول") : tx("The shipping line's agent at the port of discharge", "وكيل الخط الملاحي في ميناء التفريغ")} />
      <div className="flex gap-2">
        <button disabled={!agent || !partyOk(agent)} onClick={() => { correctDetails(me.actor, s.id, { agent: agent! }); setOpen(false); }} className={cx(btn.primary, "px-3 py-1.5")}><Send className="size-4 rtl:-scale-x-100" />{tx("Send its link", "أرسلوا رابطه")}</button>
        <button onClick={() => setOpen(false)} className={cx(btn.ghost, "px-3 py-1.5")}>{tx("Cancel", "إلغاء")}</button>
      </div>
    </div>
  );
}

/** The broker's appointment, waiting on the broker: to register on Sila, or to accept the appointment signed for this file. */
export const brokerTurn = (st: Me["st"], s: Shipment, it: ChecklistItem) => it.type === "MANDATE" && isOpen(it) && ["invited", "asked"].includes(appointStage(st, s));
