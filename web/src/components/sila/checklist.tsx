"use client";
import { useState } from "react";
import { ArrowRightLeft, BellRing, ChevronDown, Eye, FilePlus, FileUp, Handshake, MessageSquareText, Plus, RotateCcw, Send, Share2, ShieldQuestion, Wrench } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { askedAgain, BUYER_INSURANCE, DOC } from "@/lib/sila/catalog";
import { importerSeat, dueOf, exemptible, isDueSoon, isOpen, isOverdue, askedRecently, remindedToday, ruleNote, UNNAMED_AGENT, agentRoleOf, issuerOf, owedBy, senderOf } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { addCertificate, addInvoice, markInvoiceOriginal, answerBrokerAsk, askDocument, askOptional, chooseSender, declineInsurance, correctDetails, dropInvoice, passOn, recordExemption, shareAsk, withdrawAsk } from "@/lib/sila/store";
import { LIBRARY } from "@/lib/sila/library";
import { creditNote } from "@/lib/sila/doc-words";
import { countriesBy, originGroup, PAPER_TYPES } from "@/lib/sila/catalog";
import { otherSuppliersWords } from "@/lib/sila/goods-words";
import { HOME } from "@/lib/sila/home";
import { askedOnly } from "@/lib/sila/engine";
import { askableOf, askRefusal, bankCredit, canMarkInvoiceOriginal, canAddCertificate, canAddInvoice, canAddSupplier, canAmend, canAnswerBrokerAsk, canAskDocument, canAskImporter, canAskSellerFor, canDeclineInsurance, canChooseSender, canDropInvoice, canPassOn, canRecordExemption, canCorrect, canWithdrawAsk, senderChoosable, sendersOf, shareTargets } from "@/lib/sila/policy";
import { hasAgent } from "@/lib/sila/catalog";
import type { NewParty } from "@/lib/sila/actions";
import { AgentPicker, partyOk } from "./sailing";
import { SurrenderSign } from "./surrender";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { addsFor } from "@/lib/sila/procedure";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, cx, field, label, Modal, Select, Btn, onePress } from "../ui";
import { correctable, ItemBadge, OrgLine, Progress, questionTag, rel, onlyArrivalDate, submitOpen, submitRefusal, useNow, useSay } from "./bits";
import { AgencyNote } from "./agency";
import { agenciesOn } from "@/lib/sila/env";
import { Explain } from "./explain";
import { docHelp } from "@/lib/sila/terms";
import { partyLabel, roleOn } from "./release";
import { appointStage } from "./appoint";
import { GoodsPicker } from "./tariff-codes";
import { versionWords } from "@/lib/sila/doc-words";
import { brokerTurn, checklistCard } from "@/lib/sila/checklist-card";
import { addCertificateWords, addLorryWords, askForWords, brokerAskWords, checklistRowWords, dropCertificateWords, dropInvoiceWords, exemptionLine, exemptWords, agentPickerWords, nameAgentWords, shareTitle } from "@/lib/sila/checklist-words";
import { CHECKLIST_UI } from "@/lib/sila/doc-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { NewCompanyFields, newCompany, newCompanyOk } from "./new-company";
import { amendmentAsked, creditCalls, customsAsked, docIn, fromQuestion, isRequested, keptByImporter, rowChecked, rowDoc, rowDocId, rowReason, sentBack, toAskOf, toSend, stillToCome } from "@/lib/sila/rows";
import { DateField } from "@/components/date-field";
import { TEXT_MAX } from "@/lib/sila/types";

type Props = {
  s: Shipment;
  me: Me;
  /** the checklist as the file's page model carries it (own-page.ts); else worked out here */
  card?: unknown;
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
  /** whether what is done shows, held by the page around it (a file's page keeps it through live updates: audit t3-19) */
  showDone?: boolean;
  onShowDone?: (show: boolean) => void;
};

/**
 * The documents for this shipment (Kuwait's rules for it, 07 §5.2), grouped by what can be done about them now:
 * to confirm (a field Sila read with low confidence, on a document you uploaded), your turn, waiting on others, later
 * (the bill of lading before loading, the delivery order before arrival), done.
 * Reminders are offered only for what is due within a week and wasn't reminded today. Customs sees the same groups,
 * read-only.
 */
export function Checklist({ s, me, onSubmit, onReturn, onRemind, onView, onOpen, onBroker, readOnly, initial = "all", card: model, ...lifted }: Props) {
  const { L, lang } = useT();
  const now = useNow();
  const [ownShowDone, setOwnShowDone] = useState(initial === "all");
  const showDone = lifted.showDone ?? ownShowDone, setShowDone = lifted.onShowDone ?? setOwnShowDone;
  const rules = me.st.rules;
  const party = !readOnly;
  // which documents are the reader's to do now, which wait on others, which come later: the file's checklist as this
  // reader sees it (checklist-card.ts), the same for every company
  const card = (model as ReturnType<typeof checklistCard> | undefined) ?? checklistCard(me.st, s, me.org.id, now, party);
  const { open, done, held, toConfirm, mineNow, othersNow, later, extra, owners, surrender } = card.data, { ownerOf } = card;
  const say = useSay(), hw = card.words;
  const canRemind = party && !!onRemind && (me.ws === "broker" || importerSeat(s, me.org.id));
  const reminded = (org: string) => remindedToday(me.st.requests, s, org, now);
  // the owner shows on a row only where no heading names it already ("Your turn", a supplier's group)
  const row = (it: ChecklistItem, isLaterRow = false, owner = false) => <Row key={it.key} it={it} s={s} me={me} rule={rules.find((r) => r.id === it.rule)} onSubmit={onSubmit} onReturn={onReturn} onView={onView} onOpen={onOpen} onBroker={onBroker} readOnly={readOnly} lang={lang} later={isLaterRow} owner={owner} surrender={it.type === "DO" && issuerOf(s, it) === s.agent ? surrender : undefined} />;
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
            <h2 className="text-[15px] font-semibold">{say(CHECKLIST_UI.documentsForThisShipment)}</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              {/* in counts what is with the importer too, as the bar beside it does */}
              {say(hw.count)}
            </p>
          </div>
          <Progress s={s} className="w-40" />
        </div>
      </div>

      {toConfirm.length > 0 && (
        <section>
          {head(say(CHECKLIST_UI.toConfirm), say(hw.toConfirm))}
          <ul className="divide-y divide-line">{toConfirm.map((i) => row(i))}</ul>
        </section>
      )}

      {mineNow.length > 0 && (
        <section>
          {head(say(CHECKLIST_UI.yourTurn), say(hw.mineNow))}
          <ul className="divide-y divide-line">{mineNow.map((i) => row(i))}</ul>
        </section>
      )}

      {othersNow.length > 0 && (
        <section>
          {head(party ? say(CHECKLIST_UI.waitingOnOthers) : say(CHECKLIST_UI.stillToCome), card.nothingForYou ? say(CHECKLIST_UI.nothingForYouToDo) : undefined)}
          {owners.map((o) => {
            const items = othersNow.filter((i) => ownerOf(i) === o);
            // the appointment isn't chased: the broker answers it in its requests
            const chase = items.filter((i) => i.type !== "MANDATE");
            const soon = chase.some((i) => isOpen(i) && isDueSoon(i, now));
            return (
              <div key={o} className="border-b border-line last:border-b-0">
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-1 pt-3">
                  <span className="min-w-0 max-w-full text-[12.5px] font-medium text-muted"><OrgLine org={me.st.orgs[o]} /></span>
                  {canRemind && soon && (askedRecently(me.st.requests, s, o, now) ? <span className="text-[12px] text-faint">{say(CHECKLIST_UI.askedToday)}</span> : reminded(o)
                    ? <span className="text-[12px] text-faint">{say(CHECKLIST_UI.remindedToday)}</span>
                    : <button onClick={() => onRemind!(o, chase.map((i) => i.key))} className={cx(btn.secondary, "px-2.5 py-1 text-[12.5px]")}><BellRing className="size-3.5" />{say(CHECKLIST_UI.remind)}</button>)}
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
          {head(say(CHECKLIST_UI.later), say(CHECKLIST_UI.notDueYet))}
          <ul className="divide-y divide-line">{later.map((i) => row(i, true, true))}</ul>
        </section>
      )}

      {extra.length > 0 && (
        <section>
          {head(say(CHECKLIST_UI.goodToAdd), say(CHECKLIST_UI.notRequired))}
          <ul className="divide-y divide-line">{extra.map((r, k) => {
            const ask = card.asks[k];
            return (
              <li key={r.id} className="flex flex-wrap items-start gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-fg">{L(r.label ?? DOC[r.type].name)}</div>
                  <p className="mt-0.5 text-[12.5px] text-muted">{L(r.optional!)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => askOptional(me.actor, s.id, r.id)} className={cx(btn.secondary, "max-w-full px-3 py-1.5 text-start")}>
                    {ask ? say(ask) : say(CHECKLIST_UI.addItToTheList)}
                  </button>
                  {/* (the buyer's own insurance, nobody having said whether it insured: the other answer; FA-03) */}
                  {r.id === BUYER_INSURANCE && canDeclineInsurance(me.st, s, me.actor) && <button onClick={() => declineInsurance(me.actor, s.id)} className={cx(btn.secondary, "max-w-full px-3 py-1.5 text-start")}>{say(CHECKLIST_UI.notInsured)}</button>}
                </div>
              </li>
            );
          })}</ul>
        </section>
      )}

      {held.length > 0 && (
        <section>
          {head(say(hw.withImporter), say(CHECKLIST_UI.inNotSentToYou))}
          <ul className="divide-y divide-line">{held.map((i) => row(i, false, true))}</ul>
        </section>
      )}

      {done.length > 0 && (
        <section>
          {open.length > 0
            ? <button onClick={onePress(() => setShowDone(!showDone))} className="flex w-full items-center justify-between gap-3 border-b border-line bg-surface-2 px-5 py-2 text-start">
                <span className="text-[12.5px] font-semibold text-fg">{say(CHECKLIST_UI.done)} <span className="font-normal text-faint">{done.length}</span></span>
                <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{showDone ? say(CHECKLIST_UI.hide) : say(CHECKLIST_UI.show)}<ChevronDown className={cx("size-4 transition", showDone && "rotate-180")} /></span>
              </button>
            : head(say(CHECKLIST_UI.done), `${done.length}`)}
          {(showDone || open.length === 0) && <ul className="divide-y divide-line">{done.map((i) => row(i, false, true))}</ul>}
        </section>
      )}
      {!readOnly && canAddInvoice(me.st, me.actor, s) && <MoreInvoices s={s} me={me} />}
      <Exemptions s={s} />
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
  const say = useSay();
  const [other, setOther] = useState(false);
  const [sup, setSup] = useState("");
  const [f, setF] = useState(newCompany());
  // its goods, picked in Kuwait's tariff as the first supplier's were (the owner, 6 November)
  const [codes, setCodes] = useState<string[]>([]);
  const [origin, setOrigin] = useState("");
  const ow = otherSuppliersWords("");
  const parts = [...new Set(s.checklist.filter((i) => i.part).map((i) => i.part!))];
  const unsent = parts.filter((n) => s.checklist.filter((i) => i.part === n).every((i) => !docIn(i) && toSend(i)) && canDropInvoice(me.st, me.actor, s, n));
  const others = canAddSupplier(me.st, me.actor, s), certs = canAddCertificate(me.st, me.actor, s), lorries = canAddCertificate(me.st, me.actor, s, "CMR");
  // the suppliers the importer knows, besides the file's own
  const known = Object.values(me.st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter" && !o.removed && o.id !== s.exporter);
  // (a GCC or Arab supplier's origin is a duty-free claim: stated, as for the first supplier)
  const home = sup === "__new" ? f.country : me.st.orgs[sup]?.country ?? "";
  const add = async () => { if (await addInvoice(me.actor, s.id, sup === "__new" ? { name: f.name.trim(), email: f.email.trim(), country: f.country } : sup, codes, origin || undefined)) { setOther(false); setSup(""); setCodes([]); setOrigin(""); } };
  return (
    <div className="border-t border-line px-5 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => addInvoice(me.actor, s.id)} className={cx(btn.secondary, "px-3 py-1.5")}><Plus className="size-4" />{say(CHECKLIST_UI.addAnInvoice)}</button>
        {others && <button onClick={onePress(() => setOther(!other))} aria-expanded={other} className={cx(btn.secondary, "px-3 py-1.5")}><Plus className="size-4" />{say(CHECKLIST_UI.anotherSupplierSInvoice)}</button>}
        {unsent.map((n) => <button key={n} onClick={() => dropInvoice(me.actor, s.id, n)} className={cx(btn.ghost, "px-3 py-1.5")}>{say(dropInvoiceWords(n))}</button>)}
        {certs && <button onClick={() => addCertificate(me.actor, s.id)} className={cx(btn.secondary, "px-3 py-1.5")}><Plus className="size-4" />{say(addCertificateWords())}</button>}
        {certs && s.checklist.filter((i) => i.type === "HEALTH" && i.also && !i.part && !docIn(i) && toSend(i)).map((i) =>
          <button key={i.key} onClick={() => addCertificate(me.actor, s.id, i.also)} className={cx(btn.ghost, "px-3 py-1.5")}>{say(dropCertificateWords(i.label))}</button>)}
        {lorries && <button onClick={() => addCertificate(me.actor, s.id, undefined, "CMR")} className={cx(btn.secondary, "px-3 py-1.5")}><Plus className="size-4" />{say(addLorryWords())}</button>}
        {lorries && s.checklist.filter((i) => i.type === "CMR" && i.also && !i.part && !docIn(i) && toSend(i)).map((i) =>
          <button key={i.key} onClick={() => addCertificate(me.actor, s.id, i.also, "CMR")} className={cx(btn.ghost, "px-3 py-1.5")}>{say(dropCertificateWords(i.label))}</button>)}
      </div>
      {other && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Select id="inv-supplier" aria-label={say(CHECKLIST_UI.supplier)} value={sup} onChange={(e) => setSup(e.target.value)} className={cx(field, "sm:col-span-2")}>
            <option value="" disabled>{say(CHECKLIST_UI.whichSupplier)}</option>
            {known.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
            <option value="__new">{say(CHECKLIST_UI.aNewSupplier)}</option>
          </Select>
          {sup === "__new" && <>
            <NewCompanyFields id="inv" role="exporter" value={f} onChange={setF} nameLabel={say(CHECKLIST_UI.companyName)} except={[HOME.country]} className="sm:col-span-2" />
          </>}
          <Select aria-label={say(ow.madeIn)} value={origin} onChange={(e) => setOrigin(e.target.value)} className={cx(field, "sm:col-span-2")}>
            <option value="" disabled={!!home && originGroup(home) !== "other"}>{originGroup(home) === "other" ? say(ow.madeInOwn) : say(ow.madeIn)}</option>
            {countriesBy(L, [HOME.country]).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}
          </Select>
          <div className="sm:col-span-2"><GoodsPicker codes={codes} origin={origin || home || undefined} onChange={setCodes} label={codes.length ? say(CHECKLIST_UI.addMoreOfItsGoods) : say(CHECKLIST_UI.findItsGoods)} /></div>
          <p className="text-[12px] text-faint sm:col-span-2">{say(CHECKLIST_UI.itGetsItsOwnLink)}</p>
          <div className="flex gap-2 sm:col-span-2">
            <Btn wait={needOf([[!codes.length, CHECKLIST_UI.findItsGoods], [!origin && originGroup(home) !== "other", ow.madeIn], [sup === "__new" ? !newCompanyOk(f) : !sup, CHECKLIST_UI.supplier]])} onClick={add} className={cx(btn.primary, "px-3 py-1.5")}>{say(CHECKLIST_UI.addItsInvoice)}</Btn>
            <button onClick={() => setOther(false)} className={cx(btn.ghost, "px-3 py-1.5")}>{say(UI.cancel)}</button>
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
  const say = useSay();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [from, setFrom] = useState("");
  const [fresh, setFresh] = useState<NewParty>(newCompany());
  if (!canAskDocument(me.st, s, me.actor)) return null;
  const parties = askableOf(me.st, s, me.actor);
  const kinds = LIBRARY.filter((e) => e.type !== "OTHER" && e.family !== "company" && e.family !== "customs" && !PAPER_TYPES.includes(e.type)).sort((a, b) => L(a.name).localeCompare(L(b.name)));
  // the title typed, or one of Sila's documents by its name in either language
  const typed = title.trim().replace(/\s+/g, " ");
  const known = kinds.find((k) => [k.name.en, k.name.ar].some((n) => n.toLowerCase() === typed.toLowerCase()));
  const other = from === "__new";
  // (each part that is missing named for itself: "Company name" stood for a bad e-mail too, readiness audit ws5-02)
  const freshEmail = /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(fresh.email.trim());
  const freshOk = newCompanyOk(fresh) && freshEmail;
  // (what Sila wouldn't take, said here: a document already asked of them)
  const no = typed && from ? askRefusal(me.st, s, me.actor, known ? known.type : "OTHER", other ? undefined : from, known ? "" : typed) : undefined;
  const close = () => { setOpen(false); setTitle(""); setFrom(""); setFresh(newCompany()); };
  const send = async () => { if (await askDocument(me.actor, s.id, known ? known.type : "OTHER", other ? { name: fresh.name.trim(), email: fresh.email.trim(), country: fresh.country } : from, known ? undefined : typed)) { close(); } };
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.secondary, "px-3 py-1.5 text-[13px]")}><FilePlus className="size-4" />{say(CHECKLIST_UI.requestADocument)}</button>
      <Modal open={open} onClose={close} title={say(CHECKLIST_UI.requestADocument)}
        footer={<><button onClick={close} className={btn.secondary}>{say(UI.cancel)}</button>{!no && <Btn wait={needOf([[!typed, CHECKLIST_UI.document], [!from, CHECKLIST_UI.from], [other && !fresh.name.trim(), CHECKLIST_UI.companyName], [other && !freshEmail, UI.itsEmail], [other && !fresh.country, CHECKLIST_UI.country]])} onClick={send} className={btn.primary}><Send className="size-4 rtl:-scale-x-100" />{say(CHECKLIST_UI.requestIt)}</Btn>}</>}>
        <div className="space-y-3">
          <div>
            <label className={label} htmlFor="ask-title">{say(CHECKLIST_UI.document)}</label>
            <input id="ask-title" list="ask-kinds" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={TEXT_MAX.ref} autoComplete="off" className={field} />
            <datalist id="ask-kinds">{kinds.map((k) => <option key={k.type} value={L(k.name)} />)}</datalist>
          </div>
          <div>
            <label className={label} htmlFor="ask-from">{say(CHECKLIST_UI.from)}</label>
            <Select id="ask-from" value={from} onChange={(e) => setFrom(e.target.value)} className={field}>
              <option value="" disabled>{say(CHECKLIST_UI.chooseACompany)}</option>
              {parties.map((o) => { const role = L(roleOn(me.st, s, o)); return <option key={o} value={o}>{L(partyLabel(me.st, s, o))}{role ? ` · ${role}` : ""}</option>; })}
              {/* (one on the file only by what it was asked asks those who asked it) */}
              {!askedOnly(s, me.org.id) && <option value="__new">{say(CHECKLIST_UI.anotherCompanyByItsE)}</option>}
            </Select>
          </div>
          {other && <NewCompanyFields id="ask-new" role="contact" value={fresh} onChange={setFresh} nameLabel={say(CHECKLIST_UI.companyName)} />}
          {no ? <p className="text-[12.5px] text-bad">{L(no)}.</p>
            : <p className="text-[12.5px] text-muted">{other
              ? say(CHECKLIST_UI.silaEMailsTheCompany)
              : say(CHECKLIST_UI.itGoesOnTheCompany)}</p>}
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
  const say = useSay();
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState<string[]>([]);
  const targets = shareTargets(me.st, s, me.actor, it);
  if (!targets.length) return null;
  const value = pick?.value ?? to, set = pick?.onChange ?? setTo;
  const boxes = (
    <fieldset>
      <legend className={label}>{pick ? say(CHECKLIST_UI.alsoShareItWith) : say(CHECKLIST_UI.shareItWith)}</legend>
      <div className="space-y-1.5">
        {targets.map((o) => { const role = L(roleOn(me.st, s, o)); return (
          <label key={o} className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={value.includes(o)} onChange={(e) => set(e.target.checked ? [...value, o] : value.filter((x) => x !== o))} className="size-4 shrink-0 accent-sea-500" />
            {L(partyLabel(me.st, s, o))}{role ? <span className="text-muted"> · {role}</span> : null}
          </label>
        ); })}
      </div>
      {/* (sent along as it is sent, they are told once it is in; shared once in, they are told now) */}
      <p className="mt-1.5 text-[12px] text-muted">{pick ? say(CHECKLIST_UI.theySeeItAsYou) : say(CHECKLIST_UI.theySeeItAsYou2)}</p>
    </fieldset>
  );
  if (pick) return <div className="mt-4">{boxes}</div>;
  const close = () => { setOpen(false); setTo([]); };
  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={say(CHECKLIST_UI.share)} className={cx(btn.ghost, "px-2 py-1.5 text-[12.5px]")}><Share2 className="size-4" /><span className="hidden sm:inline">{say(CHECKLIST_UI.share)}</span></button>
      <Modal open={open} onClose={close} title={say(shareTitle(it.label))}
        footer={<><button onClick={close} className={btn.secondary}>{say(UI.cancel)}</button><Btn wait={needOf([[!to.length, pick ? CHECKLIST_UI.alsoShareItWith : CHECKLIST_UI.shareItWith]])} onClick={async () => { if (await shareAsk(me.actor, s.id, it.key, to)) { close(); } }} className={btn.primary}>{say(CHECKLIST_UI.shareIt)}</Btn></>}>
        {boxes}
      </Modal>
    </>
  );
}

function Row({ it, s, me, rule, onSubmit, onReturn, onView, onOpen, onBroker, readOnly, lang, later, owner, surrender }: {
  it: ChecklistItem; s: Shipment; me: Me; rule?: Me["st"]["rules"][number]; onSubmit?: (k: string) => void; onReturn?: (k: string) => void; onView: (d: string) => void; onOpen?: (k: string) => void; onBroker?: () => void; readOnly?: boolean; lang: "en" | "ar"; later?: boolean; owner?: boolean; surrender?: string;
}) {
  const { L } = useT();
  const waitsOnBroker = brokerTurn(me.st, s, it);
  const mine = owedBy(s, me.org.id, it) && !waitsOnBroker, sender = senderOf(s, it);
  // a party that won't use its link: the importer or its broker adds its document as received outside Sila
  // (never one that is with the importer, not sent on to this party yet: it is the importer's and its sender's)
  const forThem = !readOnly && !mine && isOpen(it) && !keptByImporter(it) && !!onSubmit && addsFor(me.st, s, me.actor, it);
  const choosing = !readOnly && canChooseSender(me.st, me.actor, s) && senderChoosable(s, it) && sendersOf(s, it).length > 1;
  // asked for by customs or an agency, with the importer's side to decide: ask whoever issues it, or answer it yourselves
  const passable = !readOnly && canPassOn(s, me.actor, it);
  // the broker's appointment is signed in Sila, never uploaded: where it stands, and the importer's step on it
  const stage = it.type === "MANDATE" && isOpen(it) ? appointStage(me.st, s) : undefined;
  const isImporter = importerSeat(s, me.org.id), say = useSay(), rw = checklistRowWords(me.st, s, it, me.actor, { later, surrender });
  const appointing = !readOnly && isImporter && !!onBroker && (stage === "choose" || stage === "sign");
  // (a row under "Later" says already when the goods arrive: the refusal saying only that isn't said again)
  const refusal = submitRefusal(me.st, s, me.actor, it), why = refusal?.reason, whySaid = later && onlyArrivalDate(refusal);
  // (nor what it is made from, which isn't in yet: its "After …'s proforma invoice" says so; audit 15 November, N15)
  const open1 = submitOpen(me.st, s, me.actor, it)[0], still = later && open1?.code === "made_from" ? undefined : open1;
  const overdue = isOverdue(it, useNow());
  const doc = rowDoc(me.st, it);
  // an amended or replacement copy asked for by customs or an agency: the request's own row carries the status
  const correcting = !!doc && !fromQuestion(it) && s.checklist.some((x) => fromQuestion(x) && x.type === it.type && isOpen(x));
  const [signing, setSigning] = useState<string | null>(null);
  // the delivery order with no agent named yet: the importer's side names the line's agent at arrival, who gets its own
  // link and issues it there; uploading it themselves stays the fallback
  const askAgent = !readOnly && it.type === "DO" && stillToCome(it) && !s.agent && hasAgent(s.mode) && canAmend(me.st, s, me.actor);
  return (
    <li className={cx("px-5 py-3", mine && isOpen(it) && "bg-sea-300/[0.07]")}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {onOpen
              ? <button onClick={() => onOpen(it.key)} className="-my-1 py-1 text-start text-[13.5px] font-semibold text-fg underline decoration-line-strong decoration-1 underline-offset-[3px] hover:decoration-fg">{L(it.label)}</button>
              : <span className="text-[13.5px] font-semibold text-fg">{L(it.label)}</span>}
            {customsAsked(it) && <Badge tone="mark">{L(questionTag(s, me.st, it))}</Badge>}
            {/* what the document is, and the rule that asks for it on this file */}
            <Explain title={it.label} body={[...(docHelp(it.type, s)?.body ?? []), ...(rule ? [ruleNote(rule, s, me.st)] : []), ...(creditCalls(it) ? [CHECKLIST_UI.theCreditCallsForIt] : [])]} className="-ms-1" />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
            {(owner || choosing) && (choosing
              // several suppliers on the file: which of them sends it, the importer's to say (also under a supplier's
              // heading, which names the sender but can't change it)
              ? <Select aria-label={say(CHECKLIST_UI.whoSendsIt)} value={issuerOf(s, it)} onChange={(e) => chooseSender(me.actor, s.id, it.key, e.target.value)} className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[12px]">
                  {sendersOf(s, it).map((o) => <option key={o} value={o}>{L(me.st.orgs[o]?.short ?? { en: o, ar: o })}</option>)}
                </Select>
              : <span className="inline-flex min-w-0 max-w-full items-center gap-1">{sender === me.org.id ? <span className="font-medium text-navy-800">{say(CHECKLIST_UI.you)}</span> : sender === UNNAMED_AGENT ? <span>{L(agentRoleOf(me.st, s))}</span> : <OrgLine org={me.st.orgs[sender]} />}</span>)}
            {creditCalls(it) && <span>{say(CHECKLIST_UI.forTheLetterOfCredit)}</span>}
            {/* while the agencies aren't on Sila, customs gets the goods' own documents: the agency each is for */}
            {me.ws === "customs" && it.layer === "goods" && !agenciesOn() && rw.requiredBy && <span>{say(rw.requiredBy)}</span>}
            {rw.requested && <span>{say(rw.requested)}</span>}
            {rw.status ? <span>{say(rw.status)}</span>
                // (with the importer, not sent on yet: nothing of its deadline to a party it isn't sent to)
                : keptByImporter(it) ? null
                // no deadline until the dates that set it are known
                : dueOf(it) ? <span className={cx(overdue && "font-medium text-warn")}>{say(CHECKLIST_UI.due)} {fmtDate(dueOf(it), lang)} · {rel(dueOf(it)!, lang)}</span> : null}
            {doc && <span className="ltr font-mono text-[12px] text-faint">{doc.number}</span>}
            {doc && doc.version > 1 && <span className="text-[12px] text-faint">{say(versionWords(doc.version))}</span>}
            {rw.ebl && <span className="font-medium text-sea-600">{say(rw.ebl)}</span>}
            {rw.seenBy && <span className="text-faint">{say(rw.seenBy)}</span>}
          </div>
          {/* the eBL in Sila, where it stands: drafted, with the shipper, approved, or being amended by its issuer */}
          {rw.draft && <div className="mt-1 text-[12px] font-medium text-sea-600">{say(rw.draft)}</div>}
          {rw.warnings.map((w, i) => <div key={i} className="mt-0.5 text-[12px] text-warn">{say(w)}</div>)}
          {rowDocId(it) && creditNote(me.st, s, it, me.org.id === s.exporter) && <div className="mt-0.5 text-[12px] text-muted">{L(creditNote(me.st, s, it, me.org.id === s.exporter)!)}</div>}
          {isOpen(it) && <AgencyNote s={s} st={me.st} it={it} />}
          {rw.surrender && <div className="mt-0.5 text-[12px] text-muted">{say(rw.surrender)}</div>}
          {/* the invoice's paper original: customs sees it only on request; the broker marks it received (audit 228 KDT-13) */}
          {rw.original && <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[12px] text-muted">
            <span>{say(rw.original)}</span>
            {!readOnly && canMarkInvoiceOriginal(me.st, s, me.actor) && <button onClick={() => markInvoiceOriginal(me.actor, s.id, !s.invoiceOriginal)} className={cx(btn.ghost, "px-2 py-0.5 text-[12px]")}>{say(s.invoiceOriginal ? CHECKLIST_UI.originalNotReceived : CHECKLIST_UI.originalReceived)}</button>}
          </div>}
          {amendmentAsked(it) && <div className="mt-2 flex items-start gap-2 rounded-lg bg-mark-soft px-3 py-2 text-[12.5px] text-mark"><Wrench className="mt-px size-3.5 shrink-0" /><span>{L(amendmentAsked(it)!.reason)}</span></div>}
          <BrokerAsk it={it} s={s} me={me} readOnly={readOnly} />
          {rowReason(it) && (sentBack(it) || customsAsked(it)) && (
            <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", customsAsked(it) ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}>
              {customsAsked(it) ? <ShieldQuestion className="mt-px size-3.5 shrink-0" /> : <Wrench className="mt-px size-3.5 shrink-0" />}
              <span>{L(rowReason(it)!)}</span>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {correcting ? <span className="px-1 text-[12px] text-muted">{L(askedAgain(it.type))}</span>
            // (one being corrected before it was sent on: the line under its name says so, no problem badge for this party)
            : !waitsOnBroker && !(keptByImporter(it) && sentBack(it)) && <ItemBadge it={it} arrives={readOnly ? s.eta : undefined} quiet />}
          {doc && <button onClick={() => onView(doc.id)} className={cx(btn.ghost, "px-2 py-1.5")} aria-label={say(UI.view)}><Eye className="size-4" /><span className="hidden sm:inline">{say(UI.view)}</span></button>}
          {/* a document asked for beyond the law's: whoever asked withdraws it while it isn't sent */}
          {/* a document asked for and in: its asker, or its sender, shares it with another company on the file */}
          {!readOnly && isRequested(it) && docIn(it) && <ShareAsked s={s} me={me} it={it} />}
          {!readOnly && canWithdrawAsk(it, me.actor) && <button onClick={() => withdrawAsk(me.actor, s.id, it.key)} className={cx(btn.ghost, "px-2 py-1.5 text-[12.5px]")}>{say(UI.withdraw)}</button>}
          {/* its sender corrects a document already in, of its own accord: a new version, the earlier one kept */}
          {!readOnly && !!onSubmit && !correcting && correctable(me.st, s, me.actor, it) && <button onClick={() => onSubmit(it.key)} className={cx(btn.ghost, "px-2 py-1.5")} title={say(CHECKLIST_UI.sendACorrectedVersion)} aria-label={say(CHECKLIST_UI.sendACorrectedVersion)}><FileUp className="size-4" /><span className="hidden sm:inline">{say(CHECKLIST_UI.correct)}</span></button>}
          {!readOnly && (me.ws === "broker" || importerSeat(s, me.org.id)) && onReturn && doc && rowChecked(it) && !it.fromPapers && it.type !== "MANDATE" && !owedBy(s, me.org.id, it) && canCorrect(me.st, me.actor, s, it) && (
            // (a credit's amendment, the importer's to ask of its bank, named on the button: an icon alone hid it, the
            // owner, 8 November)
            bankCredit(me.st, it)
              ? <button onClick={() => onReturn(it.key)} className={cx(btn.secondary, "px-2.5 py-1.5 text-[12.5px]")}><RotateCcw className="size-4" />{say(CHECKLIST_UI.askForAnAmendment)}</button>
              : <button onClick={() => onReturn(it.key)} className={cx(btn.ghost, "px-2 py-1.5")} title={say(CHECKLIST_UI.returnForCorrection)} aria-label={say(CHECKLIST_UI.returnForCorrection)}><RotateCcw className="size-4" /></button>
          )}
          {/* under a credit, a document presented to the bank: the broker asks the importer, which decides (policy.ts canAskImporter) */}
          {!readOnly && onReturn && canAskImporter(me.st, me.actor, s, it) && <button onClick={() => onReturn(it.key)} className={cx(btn.secondary, "px-2.5 py-1.5 text-[12.5px]")}><RotateCcw className="size-4" />{L(brokerAskWords(me.st, s, it, me.org.id).button)}</button>}
        </div>
      </div>
      {appointing && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={onBroker} className={cx(btn.primary, "px-3 py-1.5")}><Handshake className="size-4" />{stage === "sign" ? say(CHECKLIST_UI.signTheAppointment) : say(CHECKLIST_UI.chooseTheBroker)}</button>
        </div>
      )}
      {askAgent && <NameAgent s={s} me={me} />}
      {!readOnly && isOpen(it) && it.type !== "MANDATE" && ((surrender && !later) || (mine && onSubmit) || forThem || passable) && (
        <div className="mt-2 flex flex-wrap gap-2">
          {passable && <button onClick={() => passOn(me.actor, s.id, [it.key])} className={cx(btn.primary, "px-3 py-1.5")}><Send className="size-4 rtl:-scale-x-100" />{say(askForWords(me.st, toAskOf(it)))}</button>}
          {forThem && (why ? !whySaid && <span className="text-[12.5px] text-muted">{L(why)}</span> : <button onClick={() => onSubmit!(it.key)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px] text-muted")}><FileUp className="size-3.5" />{say(CHECKLIST_UI.uploadAsReceivedOutsideSila)}</button>)}
          {surrender && !later && <button onClick={() => setSigning(surrender)} className={cx(btn.primary, "px-3 py-1.5")}><ArrowRightLeft className="size-4" />{say(CHECKLIST_UI.surrenderTheEbl)}</button>}
          {mine && onSubmit && (why
            ? !whySaid && <span className="text-[12.5px] text-muted">{L(why)}</span>
            : <>
              <button onClick={() => onSubmit(it.key)} className={cx(later || still || passable ? btn.secondary : btn.primary, "px-3 py-1.5")}>
                <FileUp className="size-4" />{sentBack(it) ? say(CHECKLIST_UI.sendACorrection) : say(CHECKLIST_UI.submit)}
              </button>
              {still && <span className="self-center text-[12.5px] text-muted">{L(still.reason)}</span>}
            </>
          )}
        </div>
      )}
      {!readOnly && canRecordExemption(me.st, s, me.actor, it) && <Exempt s={s} me={me} it={it} />}
      <SurrenderSign s={s} me={me} doc={signing} onClose={() => setSigning(null)} />
    </li>
  );
}

/**
 * Under a credit, the broker's request to the importer on a document presented to the bank: said to both (asked, and
 * how the importer answered), with the importer's two answers; and the importer's point beside the bank's, said to the
 * seller correcting it (checklist-words.ts brokerAskWords).
 */
function BrokerAsk({ it, s, me, readOnly }: { it: ChecklistItem; s: Shipment; me: Me; readOnly?: boolean }) {
  const { L } = useT();
  const [answering, setAnswering] = useState(false);
  const [text, setText] = useState("");
  const w = brokerAskWords(me.st, s, it, me.org.id);
  if (!w.note && !w.also) return null;
  const answers = !readOnly && canAnswerBrokerAsk(me.st, me.actor, s, it);
  return (
    <>
      {w.note && <div className="mt-2 flex items-start gap-2 rounded-lg bg-mark-soft px-3 py-2 text-[12.5px] text-mark"><MessageSquareText className="mt-px size-3.5 shrink-0" /><span>{L(w.note)}</span></div>}
      {w.also && <div className="mt-2 flex items-start gap-2 rounded-lg bg-bad-soft px-3 py-2 text-[12.5px] text-bad"><Wrench className="mt-px size-3.5 shrink-0" /><span>{L(w.also)}</span></div>}
      {answers && !answering && (
        <div className="mt-2 flex flex-wrap gap-2">
          {canAskSellerFor(me.st, me.actor, s, it) && <button onClick={() => answerBrokerAsk(me.actor, s.id, it.key, { seller: true })} className={cx(btn.primary, "px-3 py-1.5")}><Send className="size-4 rtl:-scale-x-100" />{L(w.askSeller)}</button>}
          <button onClick={() => setAnswering(true)} className={cx(btn.secondary, "px-3 py-1.5")}><MessageSquareText className="size-4" />{L(w.answer)}</button>
        </div>
      )}
      {answers && answering && (
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <textarea maxLength={TEXT_MAX.text} value={text} onChange={(e) => setText(e.target.value)} rows={2} className={cx(field, "min-w-0 flex-1")} aria-label={L(w.answer)} />
          <Btn wait={needOf([[!text.trim(), w.answer]])} onClick={async () => { if (await answerBrokerAsk(me.actor, s.id, it.key, { text: text.trim() })) { setAnswering(false); setText(""); } }} className={cx(btn.primary, "px-3 py-1.5")}>{L(w.answer)}</Btn>
        </div>
      )}
    </>
  );
}

/**
 * A document its body may lift for these goods (PAAF's permit for goods it judges low-risk): where the body did, the
 * importer's side records its decision with the reference, and the document is no longer asked.
 */
function Exempt({ s, me, it }: { s: Shipment; me: Me; it: ChecklistItem }) {
  const say = useSay();
  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [on, setOn] = useState("");
  const q = exemptible(me.st, s, it);
  if (!q) return null;
  const ew = exemptWords(q.body);
  if (!open) return <div className="mt-1"><button onClick={() => setOpen(true)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px] text-muted")}>{say(ew.button)}</button></div>;
  return (
    <div className="mt-2 flex flex-wrap items-end gap-2 rounded-lg bg-surface-2 px-3 py-2.5">
      <label className="text-[12.5px] font-medium">{say(ew.ref)}
        <input maxLength={TEXT_MAX.ref} value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr mt-1 w-48 py-1.5")} /></label>
      <label className="text-[12.5px] font-medium">{say(CHECKLIST_UI.decidedOn)}
        <DateField value={on} onChange={(v) => setOn(v)} className={cx(field, "mt-1 py-1.5")} /></label>
      <Btn wait={needOf([[!ref.trim(), ew.ref]])} onClick={async () => { if (await recordExemption(me.actor, s.id, it.key, ref, on || undefined)) { setOpen(false); } }} className={cx(btn.primary, "px-3 py-1.5")}>{say(CHECKLIST_UI.recordTheExemption)}</Btn>
      <button onClick={() => setOpen(false)} className={cx(btn.ghost, "px-3 py-1.5")}>{say(UI.cancel)}</button>
    </div>
  );
}

/** What a body lifted for these goods, by its own decision: one line each (who, when, the reference). */
export function Exemptions({ s }: { s: Shipment }) {
  const say = useSay();
  if (!s.exemptions?.length) return null;
  return (
    <ul className="divide-y divide-line border-t border-line">
      {s.exemptions.map((x) => {
        return <li key={x.rule} className="px-5 py-2.5 text-[12.5px] text-muted">
          {say(exemptionLine(x))}
        </li>;
      })}
    </ul>
  );
}

export function docName(t: keyof typeof DOC) { return DOC[t].name; }

/** Name the agent at arrival from the delivery order's line: one on Sila, or a company by its e-mail, sent its own link. */
export function NameAgent({ s, me }: { s: Shipment; me: Me }) {
  const say = useSay();
  const [open, setOpen] = useState(false);
  const [agent, setAgent] = useState<string | NewParty | undefined>(undefined);
  if (!open) return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button onClick={() => setOpen(true)} className={cx(btn.primary, "px-3 py-1.5")}><Send className="size-4 rtl:-scale-x-100" />{say(nameAgentWords(me.st, s))}</button>
      <span className="text-[12.5px] text-muted">{say(CHECKLIST_UI.itIssuesTheDeliveryOrder)}</span>
    </div>
  );
  return (
    <div className="mt-2 max-w-md space-y-2 rounded-xl border border-line bg-surface-solid/70 p-3">
      <AgentPicker id={`agent-${s.id}`} mode={s.mode} s={s} value={agent} onChange={setAgent} st={me.st} title={say(agentPickerWords(me.st, s))} />
      <div className="flex gap-2">
        <Btn wait={needOf([[!agent || !partyOk(agent), agentPickerWords(me.st, s)]])} onClick={async () => { if (await correctDetails(me.actor, s.id, { agent: agent! })) { setOpen(false); } }} className={cx(btn.primary, "px-3 py-1.5")}><Send className="size-4 rtl:-scale-x-100" />{say(CHECKLIST_UI.sendItsLink)}</Btn>
        <button onClick={() => setOpen(false)} className={cx(btn.ghost, "px-3 py-1.5")}>{say(UI.cancel)}</button>
      </div>
    </div>
  );
}

/** The broker's appointment, waiting on the broker: to register on Sila, or to accept the appointment signed for this file. */
