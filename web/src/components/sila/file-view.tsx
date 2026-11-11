"use client";
import { ownFilePage, type OwnTab } from "@/lib/sila/own-page";
import { planBi } from "@/lib/sila/plan";
import { wordsOf } from "./page-block";
import type { PageBlock } from "@/lib/sila/page";
import { agenciesOn } from "@/lib/sila/env";
import { agentFieldFor } from "@/lib/sila/mode-words";
import { openingWords } from "@/lib/sila/goods-words";
import { isGov } from "@/lib/sila/gov";
import { AgenciesCard } from "./agency";
import { EndingCard } from "./ending";
import { HasOwnBack } from "../shell";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BellRing, CalendarClock, Check, Eye, FileSignature, History, Mail, MessagesSquare, PencilLine, Plus, Share2, ShieldCheck, ShieldOff, XCircle } from "lucide-react";
import { fmtDate,  kwDay, kwDayOf, kwStart } from "@/lib/format";
import { BILL_KINDS, billChoices, billRow, BILLS, countriesBy, DOC, docOn, GOODS, hasAgent, incotermOf, INCOTERMS, isBill, MODE, paymentOf, PAYMENTS, POSTS, termsWords } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { requestChat, requestMessage } from "@/lib/sila/request-message";
import { InvitationLink, InvitationShare, ShareLink } from "./share-link";
import { brokerageAt } from "@/lib/sila/actions";
import { appointBroker, appointBrokerByEmail, arrangeClearance, cancelShipment, chooseBroker, correctDetails, withdrawOrderChange, setCarriage, deleteShipment, inviteOrg, releaseDocuments, requestItems, returnItem, returnOriginals, setDistribution, setShared, unreadFor, untouched, updateDates } from "@/lib/sila/store";
import { SignDrawer } from "../sign-drawer";
import { problemText } from "@/components/live/auth";
import { paymentFixed, atCustoms,    creditsToDraw, brokerAsked,  canReturnOriginals, canWithdrawOrderChange, canSetDistribution, onImporterSide,  canAmend as mayAmend, canReclassify, canClose, canDate as mayDate,  canReplace, canShare as mayShare } from "@/lib/sila/policy";
import { INCOTERM_RULES } from "@/lib/sila/incoterms";
import { MODES, type BlKind, type Doc, type DocType, type Mode, type Payment, type Shipment } from "@/lib/sila/types";
import { LedgerTimeline } from "../ledger";
import { OnChain } from "./on-chain";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, label, Modal, Switch, TabBar } from "../ui";
import { EmailLine } from "./change-email";
import { PartyModal } from "./party";
import { DocIcon, Journey, OrgLine, Parties, RouteLine, StageBadge,  useNow, useSay, useTx } from "./bits";
import { addDays, DAY, docOf, houseBillExpected, goodsLines, hasArrived, shipped, inParts,  isOpen, orderOf, originClaim, partDocs, partiesOf, partnersOf } from "@/lib/sila/engine";
import { approvalsOf, lineOf, tariffLines, tariffReady } from "@/lib/sila/tariff";
import { dotted, GoodsPicker, useTariff } from "./tariff-codes";
import { BankSetCard } from "./bank-set";
import { CreditRequest } from "./credit-request";
import { BankSpaceCard } from "./bank-space";
import { creditOf } from "@/lib/sila/bank";
import { financingWords } from "@/lib/sila/acts-words";
import { Checklist, RequestDocument } from "./checklist";
import { bankCredit } from "@/lib/sila/policy";
import { Checks } from "./checks";
import { AddDocument } from "./add-document";
import { GoodsCard } from "./goods";
import { Guide } from "./guide";
import { NextStep } from "./next-step";
import { AdvancePayment } from "./advance-payment";
import { RequirementSheet } from "./sheet";
import { DocModal } from "./paper";
import { Questions } from "./questions";
import { SubmitModal } from "./submit";
import { PlacePicker, type PickedPlace } from "./place-picker";
import { AgentPicker, partyOk } from "./sailing";
import type { NewParty } from "@/lib/sila/actions";
import { commercialSet, CUSTOMS,  govShare,   seesGovSide } from "@/lib/sila/view";
import { customsValue } from "@/lib/sila/value";
import { ownDuty, sheetDuty } from "@/lib/sila/filing";
import {  ReleaseModal } from "./release";
import { partiesCard } from "@/lib/sila/parties-card";
import { Explain, IncotermHelp, TermHelp } from "./explain";
import { TERM } from "@/lib/sila/terms";
import { HOME } from "@/lib/sila/home";
import { FinancingCard } from "./financing";
import { amendWords, brokerLineWords, brokerModalWords, brokerMovingWords, closeOf, closeWords, creditDrawWords, customsCardWords, declarationCardWords, customsSwitchWords, dutyAboutWords, historyTitle, originalsBackWords, overviewWords,   returnReasonWords,  versionNote } from "@/lib/sila/file-words";

/** The file's identity: back link, number, goods, stage and route, then the stage tracker. Kept short so the tabs sit high. */
export function FileHeader({ s, me, back, actions }: { s: Shipment; me?: Me; back?: { href: string; label: React.ReactNode }; actions?: React.ReactNode }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <div className="rise mb-5">
      {/* on a phone the tab bar carries the way back: one arrow, not two */}
      {back && <><HasOwnBack /><Link href={back.href} className="-mt-2 mb-1 hidden items-center gap-1.5 py-2 text-[13px] font-medium text-muted hover:text-fg lg:inline-flex"><ArrowLeft className="size-4 rtl:-scale-x-100" />{back.label}</Link></>}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <div className="mb-1 text-[13px] text-muted">{tx("Shipment file", "ملف الشحنة")} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
          <h1 className="title text-[22px] text-fg sm:text-[26px]"><bdi>{L(s.goods)}</bdi></h1>
          {/* the trader's stage is the trader's: to an officer it would read as an instruction */}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">{!(me && isGov(me.st, me.org.id)) && <StageBadge s={s} />}<RouteLine s={s} compact /></div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="mt-5"><Journey s={s} /></div>
    </div>
  );
}

export function DocumentsCard({ s, me, onView, onSubmit }: { s: Shipment; me: Me; onView: (id: string) => void; onSubmit?: (key: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const [adding, setAdding] = useState(false);
  const [replacing, setReplacing] = useState<Doc | null>(null);
  // the checklist already lists each item's current document: here, the rest (documents added beyond it, and earlier
  // versions of corrected ones)
  const current = new Set(s.checklist.map((i) => i.doc).filter(Boolean));
  const docs = s.docs.filter((id) => !current.has(id)).map((id) => me.st.docs[id]).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
  const canAdd = me.ws === "broker" || partiesOf(s).includes(me.org.id);
  // an earlier version says which version replaced it
  const newer = (id: string) => s.docs.map((x) => me.st.docs[x]).find((x) => x?.supersedes === id);
  // a credit stays in force until the beneficiary accepts its amendment (UCP 600, Art. 10 (c))
  const after = (n: Doc) => say(versionNote(n));
  if (!docs.length && !canAdd) return null;
  return (
    <Card>
      <CardHeader title={tx("Other documents", "مستندات أخرى")} count={docs.length || undefined} sub={tx("Added beyond the checklist, and earlier versions.", "ما أُضيف خارج القائمة، والإصدارات السابقة.")}
        action={canAdd ? <button onClick={() => setAdding(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Add", "إضافة")}</button> : undefined} />
      <AddDocument s={s} me={me} open={adding} onClose={() => setAdding(false)} onSubmit={onSubmit} />
      {replacing && <AddDocument key={replacing.id} s={s} me={me} open replace={replacing} onClose={() => setReplacing(null)} />}
      {!docs.length && <p className="px-5 py-3.5 text-[12.5px] text-muted">{tx("None yet. Add any other document the parties need, such as a contract or an inspection report.", "لا شيء بعد. أضيفوا أي مستند آخر تحتاجه الأطراف، مثل عقد أو تقرير فحص.")}</p>}
      <ul className="divide-y divide-line">
        {docs.map((d) => (
          <li key={d.id} className="flex items-center">
            <button onClick={() => onView(d.id)} className="flex min-w-0 flex-1 items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
              <DocIcon className="shrink-0 text-faint" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{L(docOn(s, d.type))}{d.number && <span className="ltr font-mono font-normal text-muted"> · {d.number}</span>}{(d.version > 1 || newer(d.id)) && <span className="font-normal text-faint"> · v{d.version}</span>}{newer(d.id) && <span className="font-normal text-faint">{after(newer(d.id)!)}</span>}</span>
                <span className="block truncate text-[12px] text-muted"><OrgLine org={me.st.orgs[d.submittedBy]} /> · {fmtDate(d.at, lang)}</span>
              </span>
              <Eye className="size-4 text-faint" />
            </button>
            {canReplace(me.st, s, me.actor, d) && <button onClick={() => setReplacing(d)} className="shrink-0 px-4 text-[12.5px] font-medium text-accent-text">{tx("New version", "إصدار جديد")}</button>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function CustomsCard({ s, me, card }: { s: Shipment; me: Me; card?: unknown }) {
  const { L, lang } = useT();
  const tx = useTx();
  const canShare = mayShare(me.st, me.actor, s);
  // sharing is one step: the documents in now that the post and the agencies use go with it
  const share = canShare && !s.customs.shared ? govShare(me.st, s, me.org.id) : undefined;
  const now = useNow(), say = useSay();
  const w = (card as ReturnType<typeof customsCardWords> | undefined) ?? customsCardWords(me.st, s, { canShare, share, now });
  return (
    <Card>
      {/* whoever has the switch reads where things stand on it; anyone else in the header and the card */}
      <CardHeader title={tx("Customs", "الجمارك")} sub={<>{w.status && <>{say(w.status)} · </>}{say(w.post)}</>} action={atCustoms(s) ? <ShieldCheck className="size-5 text-sea-500" /> : <ShieldOff className="size-5 text-faint" />} />
      <div className="space-y-2.5 px-5 py-4 text-[12.5px] empty:hidden">
        {s.customs.reviewed ? (
          <div className="flex items-start gap-2 rounded-xl bg-ok-soft px-3 py-2 text-ok"><Check className="mt-0.5 size-4 shrink-0" /><span>{tx("Reviewed before arrival by", "رُوجع قبل الوصول من")} {L(me.st.people[s.customs.reviewed.by]?.name ?? { en: "", ar: "" })} · {fmtDate(s.customs.reviewed.at, lang)}</span></div>
        ) : canShare ? null : atCustoms(s) ? (
          <p className="text-muted">{hasArrived(s) ? (agenciesOn() ? tx("Customs and the agencies that approve these goods see this file, with the documents sent to them.", "تطّلع الجمارك والجهات التي تعتمد هذه البضاعة على هذا الملف، مع المستندات المرسلة إليها.")
            : tx("Customs sees this file, with the documents sent to it.", "تطّلع الجمارك على هذا الملف، مع المستندات المرسلة إليها."))
            : agenciesOn() ? tx("Customs and the agencies that approve these goods see this file before arrival, with the documents sent to them.", "تطّلع الجمارك والجهات التي تعتمد هذه البضاعة على هذا الملف قبل الوصول، مع المستندات المرسلة إليها.")
            : tx("Customs sees this file before arrival, with the documents sent to it.", "تطّلع الجمارك على هذا الملف قبل الوصول، مع المستندات المرسلة إليها.")}</p>
        ) : s.customs.shared ? (
          <p className="text-muted">{commercialSet(s).many ? tx("The post sees it before arrival once the supplier's invoice and packing list are in and sent.", "يطّلع عليه المركز قبل الوصول بعد وصول فاتورة المورد وقائمة التعبئة وإرسالهما.")
            : tx("The post sees it before arrival once the supplier's invoice is in and sent.", "يطّلع عليه المركز قبل الوصول بعد وصول فاتورة المورد وإرسالها.")}</p>
        ) : (
          <p className="text-muted">{tx("The importer decides whether the post sees it before arrival.", "يقرّر المستورد إن كان المركز الجمركي يطّلع عليه قبل الوصول.")}</p>
        )}
        {atCustoms(s) && <div className="text-muted">{tx("Viewed by customs", "اطّلاع الجمارك")}: {say(w.viewed)}</div>}
        {/* an agency gets the file at its own milestone, later than the post: when, for each one it hasn't reached */}
        {w.agencyWhen.map((x) => <p key={x.en} className="text-muted">{say(x)}</p>)}
        {w.alsoSeen && <div className="text-muted">{say(w.alsoSeen)}</div>}
        {s.customs.questions.length > 0 && <div className="text-muted">{tx("Questions", "الأسئلة")}: {s.customs.questions.filter((q) => q.state === "open").length} {tx("open", "مفتوحة")} / {s.customs.questions.length}</div>}
        {/* what goes with it: the documents in now that the post and the agencies use */}
        {w.theySee && <p className="text-[12px] text-muted">{say(w.theySee)}</p>}
      </div>
      <CustomsSwitch s={s} me={me} />
    </Card>
  );
}

/**
 * The importer's switch for customs seeing the file before arrival: on from the opening unless it chose otherwise, and
 * off again in one place it can find, with what stopping means said before it does.
 */
export function CustomsSwitch({ s, me }: { s: Shipment; me: Me }) {
  const say = useSay(), w = customsSwitchWords(me.st, s, me.org.id), pending = w.pending;
  const tx = useTx();
  const [asking, setAsking] = useState(false);
  if (!mayShare(me.st, me.actor, s)) return null;
  const turnOn = () => {
    const share = govShare(me.st, s, me.org.id);
    if (!share.docs.length) { setShared(me.actor, s.id, true); return; }
    releaseDocuments(me.actor, s.id, share.to, share.docs);
    if (!share.to.includes(CUSTOMS)) setShared(me.actor, s.id, true);
  };
  return (
    <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 text-[12.5px]">
      <div className="min-w-0">
        <div className="font-medium text-fg">{hasArrived(s) ? tx("Customs sees this file", "تطّلع الجمارك على الملف") : tx("Customs sees this file before arrival", "تطّلع الجمارك على الملف قبل الوصول")}</div>
        <div className="text-muted">{say(w.state)}</div>
        {w.notice && <div className="mt-1 text-muted">{say(w.notice)}</div>}
      </div>
      <Switch checked={s.customs.shared || pending} onChange={(on) => (on ? turnOn() : setAsking(true))} label={hasArrived(s) ? tx("Customs sees this file", "تطّلع الجمارك على الملف") : tx("Customs sees this file before arrival", "تطّلع الجمارك على الملف قبل الوصول")} />
      <Modal open={asking} onClose={() => setAsking(false)} title={tx("Stop customs seeing this file?", "إيقاف اطّلاع الجمارك على الملف؟")}
        footer={<>
          <button onClick={() => setAsking(false)} className={btn.ghost}>{tx("Keep it on", "أبقوه مفعّلاً")}</button>
          <button onClick={() => { setShared(me.actor, s.id, false); setAsking(false); }} className={btn.danger}>{tx("Stop", "أوقفوا")}</button>
        </>}>
        <p className="text-[13px] text-muted">{say(w.stop)}</p>
      </Modal>
    </div>
  );
}

export function DeclarationCard({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const d = s.declaration, words = declarationCardWords(s);
  return (
    <Card>
      <CardHeader title={tx("Declaration", "البيان الجمركي")} sub={<><span className="font-medium text-fg">{L(words.label)}</span> · {tx("Filed by the licensed broker in the customs system", "يقدّمه المخلّص المرخّص في النظام الجمركي")}</>} action={me.ws === "broker" ? <Link href={`/broker/declaration/?id=${s.id}`} className={cx(btn.secondary, "px-3 py-1.5")}><FileSignature className="size-4" />{tx("Sheet", "ورقة البيان")}</Link> : undefined} />
      <dl className="divide-y divide-line text-[12.5px]">
        {d.preparedBy && <div className="flex justify-between gap-3 px-5 py-2.5"><dt className="text-muted">{tx("Prepared", "أعدّه")}</dt><dd>{L(me.st.people[d.preparedBy]?.name ?? { en: "", ar: "" })}</dd></div>}
        {d.approvedBy && <div className="flex justify-between gap-3 px-5 py-2.5"><dt className="text-muted">{tx("Approved", "اعتمده")}</dt><dd>{L(me.st.people[d.approvedBy]?.name ?? { en: "", ar: "" })}</dd></div>}
        {words.note && <div className="px-5 py-3 text-muted">{L(words.note)}</div>}
      </dl>
    </Card>
  );
}

/**
 * Everyone on the file, in one list: each party's role and where it stands. A party asked for documents shows what it
 * still owes; one reached by a link, the e-mail the link went to (correctable), whether it opened it, the link itself and
 * a reminder. The parties documents are sent on to (customs, the agencies) show how many of theirs they have, and the
 * documents are sent on from here.
 */
export function PartiesCard({ s, me, card: model }: { s: Shipment; me: Me; card?: unknown }) {
  const tx = useTx(), say = useSay();
  const now = useNow();
  const st = me.st;
  const [sending, setSending] = useState(false);
  // everyone on the file and where each stands, as the reader sees it (parties-card.ts), the same for every company
  // (as the file's page model carries it, own-page.ts; else worked out here)
  const card = (model as ReturnType<typeof partiesCard> | undefined) ?? partiesCard(st, s, me.org.id, me.actor, me.ws, now), { targets, ids } = card.data, waiting = card.waiting;
  const auto = !!s.autoRelease;
  if (!ids.length) return null;
  return (
    <Card>
      <CardHeader title={tx("Parties", "الأطراف")} count={waiting || undefined} sub={say(card.sub) || undefined}
        action={targets.length > 0 && <button onClick={() => setSending(true)} className={cx(waiting ? btn.primary : btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Share2 className="size-4" />{tx("Send documents", "إرسال المستندات")}</button>} />
      <ul className="divide-y divide-line text-[12.5px]">
        {card.rows.map((row) => {
          const { org: o, request: r, keys } = row.data, org = st.orgs[o];
          return (
            <li key={o} className="space-y-1 px-5 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                  {row.you ? <span className="font-medium">{tx("You", "أنتم")}</span> : row.label ? <span className="font-medium">{say(row.label)}</span> : <OrgLine org={org} className="font-medium" />}
                  {row.role.en && <span className="text-muted">{say(row.role)}</span>}
                </span>
                {row.status && <span className={cx("shrink-0", row.status.opened ? "text-ok" : "text-muted")}>{say(row.status.words)}</span>}
              </div>
              {row.email && <EmailLine org={org} me={me} s={s} />}
              {row.unanswered && <div className="text-mark">{say(row.unanswered)}</div>}
              {row.owes && <div className="text-muted">{say(row.owes)}</div>}
              {row.link && (
                <>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-faint">
                    {/* only what Sila itself sent: an e-mail from the importer's own mailbox, Sila can't see */}
                    <span>{say(row.link.emailed)}</span>
                    <Link href={`/request/?t=${r!.token}`} className="inline-flex items-center gap-1 font-medium text-accent-text">{say(row.link.seesWhat)}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>
                  </div>
                  {/* the same link, sent however the party already talks */}
                  {(() => {
                    const url = `${typeof location === "undefined" ? "" : location.origin}/request/?t=${r!.token}`;
                    const m = requestMessage(st, s, r!, url);
                    return <ShareLink url={url} chat={requestChat(st, s, r!, url)} title={m.subject} className="pt-1.5" />;
                  })()}
                </>
              )}
              {row.remind && <div className="text-faint">{say(row.remind)}</div>}
              {row.canRemind && <button onClick={() => requestItems(me.actor, s.id, o, keys)} className={cx(btn.secondary, "mt-1 px-2.5 py-1 text-[12.5px]")}><BellRing className="size-3.5" />{tx("Send a reminder", "أرسلوا تذكيراً")}</button>}
            </li>
          );
        })}
      </ul>
      {canSetDistribution(st, me.actor, s) && (
        <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 text-[12.5px]">
          <div className="min-w-0">
            <div className="font-medium text-fg">{tx("Send documents automatically", "إرسال المستندات تلقائياً")}</div>
            <div className="text-muted">{auto
              ? tx("Each document goes to the parties that use it as soon as it comes in.", "يذهب كل مستند إلى الأطراف التي تستخدمه فور وصوله.")
              : tx("Documents wait for you to send them on.", "تنتظر المستندات حتى ترسلوها أنتم.")}</div>
          </div>
          <Switch checked={auto} onChange={(on) => setDistribution(me.actor, s.id, on)} label={tx("Send documents automatically", "إرسال المستندات تلقائياً")} />
        </div>
      )}
      <ReleaseModal s={s} me={me} open={sending} onClose={() => setSending(false)} />
    </Card>
  );
}

type TabId = "overview" | "documents" | "customs";
const TAB_IDS: TabId[] = ["overview", "documents", "customs"];
/** older links to a file's tabs: the checks are with the documents, the goods and duty with customs */
// (and a card on a tab that a next step links to)
const OLD_TAB: Record<string, TabId> = { payment: "overview", balance: "overview", checklist: "documents", checks: "documents", goods: "customs", questions: "customs", "originals-back": "documents" };

/**
 * A paper bill sent back for correction once its originals were out: whoever holds the full set records sending it back
 * to the bill's sender, by courier with the tracking number (the corrected bill is issued against it).
 */
function OriginalsBackCard({ s, me, block }: { s: Shipment; me: Me; block?: PageBlock }) {
  const tx = useTx(), say = useSay();
  const [courier, setCourier] = useState("");
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  if (!canReturnOriginals(me.st, me.actor, s)) return null;
  const w = originalsBackWords(me.st, s)!;
  return (
    <Card id="originals-back" className="px-5 py-4">
      {/* (its title and line as its tab's model has them, said once: page.ts onePage) */}
      {(() => { const x = wordsOf(block, { title: w.title, line: w.body }); return <>
        {x.title && <h2 className="text-[13.5px] font-semibold">{say(x.title)}</h2>}
        {x.line && <p className="mt-0.5 text-[12.5px] text-muted">{say(x.line)}</p>}</>; })()}
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div className="w-48"><label htmlFor="back-courier" className={label}>{tx("Courier", "شركة البريد")}</label><input id="back-courier" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={80} className={field} /></div>
        <div className="w-48"><label htmlFor="back-ref" className={label}>{tx("Tracking number", "رقم التتبع")}</label><input id="back-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={80} className={cx(field, "ltr")} /></div>
        <button disabled={!courier.trim()} onClick={() => { try { setErr(""); returnOriginals(me.actor, s.id, courier, ref); } catch (e) { setErr(problemText(e, tx)); } }} className={btn.primary}>{tx("Record sending them", "سجّلوا الإرسال")}</button>
      </div>
      {err && <p className="mt-2 text-[12.5px] text-bad">{err}</p>}
    </Card>
  );
}
// (where a card sits: the column beside the tab's main one, and the customs tab's grid)
const SIDE = new Set(["the file's facts", "who is on the file", "other documents", "its bank", "the financing", "the credit it asks for", "the sets for the bank"]);
const GRID = new Set(["the declaration", "customs", "the agencies"]);
const tabFrom = (h: string): TabId | undefined => (TAB_IDS as string[]).includes(h) ? (h as TabId) : OLD_TAB[h];
/** a link to the file's history (#history, or the older #details) opens it */
const HISTORY = ["history", "details"];


/** Who is on the file, the dates that matter and the references: the facts beside the guide. */
function Facts({ s, me }: { s: Shipment; me: Me }) {
  // the approvals and the duty come from Kuwait's whole tariff: loaded here, and drawn again once it is in
  useTariff();
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const mono = (v?: string) => v ? <span className="ltr font-mono">{v}</span> : null;
  // a reference shows once the document that carries it is in the file, not before
  const sent = (...types: DocType[]) => s.checklist.some((i) => types.includes(i.type) && !!i.doc);
  const pay = paymentOf(s);
  const billAgreed = BILL_KINDS.find((k) => k.k === s.billKind);
  const blItem = s.checklist.find((i) => isBill(i.type) && i.doc);
  const blDoc = blItem ? me.st.docs[blItem.doc!] : undefined;
  // the letter of credit, as its copy in the file states it
  const credit = creditOf(me.st, s), ov = overviewWords(me.st, s);
  // the duty estimate from the supplier's invoice, on the goods as the file classifies them, until MicroClear's figure is in
  // (the declaration sheet's: the file's exemption, the duty paid at the first point of entry, said as the sheet says it)
  const invLines = docOf(me.st, s, "INV")?.lines?.length ? goodsLines(me.st, s) : [];
  const cv = customsValue(me.st, s);
  const est = invLines.length ? sheetDuty(me.st, s) : undefined, said = invLines.length ? ownDuty(me.st, s, { L, tx, lang }) : undefined;
  // duty-free on a GCC or Arab origin only once its certificate backs the claim: until then, what it would cost without
  const claim = est && est.kwd === 0 ? originClaim(me.st, s) : undefined;
  const unbacked = claim && claim.state !== "pass" && claim.state !== "warn" && claim.stake > 0 ? claim.stake : 0;
  const [dates, setDates] = useState(false);
  const [fix, setFix] = useState<"details" | "close" | "broker" | null>(null);
  // a party on the file, opened to its profile
  const [party, setParty] = useState<string | null>(null);
  // the broker this file waits for: invited, registered (its appointment to sign) or asked (its answer to come)
  const awaited = s.awaitingBroker ? me.st.orgs[s.awaitingBroker] : undefined;
  const askedNow = brokerAsked(me.st, s);
  // another of its brokers asked to take the file on from the one it has: it stays with that one until they accept
  const moving = !!s.broker && !!s.brokerAskedAt && !!awaited;
  const canDate = mayDate(s, me.actor);
  // the importer (or the broker who opened it) corrects or closes the file until it is declared
  const canAmend = mayAmend(me.st, s, me.actor);
  const approvals = approvalsOf([...new Set(s.lines.map((l) => l.hs))]);
  // the approvals and the duty are the customs side's: the importer's, its broker's and the officers'
  const govSide = seesGovSide(me.st, s, me.org.id);
  const invNos = partDocs(me.st, s, "INV").map((d) => d.number), partial = inParts(me.st, s);
  const rows: [React.ReactNode, React.ReactNode][] = ([
    // (when it ships is on the tracker above; where it arrives is said here)
    [s.eta && hasArrived(s) ? tx("Arrived", "الوصول") : tx("Arrives", "الوصول"), `${s.eta ? fmtDate(s.eta, lang) : tx("With the booking", "مع الحجز")} · ${L(POSTS[s.post].name)}`],
    // the carrier's free time, as the delivery order states it: demurrage, detention and storage start after it
    [tx("Free time ends", "آخر يوم في المهلة المجانية"), s.freeUntil && fmtDate(s.freeUntil, lang)],
    // the agencies whose approval the goods need, by their tariff lines (the kind of goods until the tariff is in)
    // (not in the MVP, with no agency on Sila: the approvals the law asks for are documents on the checklist)
    [tx("Approvals", "الموافقات"), govSide && agenciesOn() && (approvals ? (approvals.length ? approvals.map(L).join(" · ") : tx("None needed", "لا تحتاج إلى موافقات")) : L(GOODS[s.category].name))],
    [<>{tx("Terms", "الشروط")}<IncotermHelp terms={s.incoterm} className="ms-1" /></>, L(termsWords(s))],
    [<>{tx("Payment", "الدفع")}{pay && <Explain title={pay.name} body={[pay.hint, ...(s.payment === "lc" ? [TERM.lc.body] : s.payment === "cad" ? [TERM.collection.body] : [])]} className="ms-1" />}</>, pay && L(pay.name)],
    // the financing chosen with the file: the importer's and its bank's only (a party's view never carries another's)
    [tx("Financing", "التمويل"), s.financing && (me.org.id === s.importer || me.org.id === s.bank) && say(financingWords(me.st, s).fact!)],
    [say(DOC.LC.name), credit && <><span className="ltr font-mono">{credit.ref}</span>{credit.bank ? ` · ${L(credit.bank)}` : ""}{ov.creditExpires && <span className="block text-muted">{say(ov.creditExpires)}</span>}</>],
    // (a transport document covering several invoices: each one's number)
    // (and one whose goods ship in parts: this file carries one of them)
    [invNos.length > 1 ? tx("Invoices", "الفواتير") : L(docOn(s, "INV", "short")), sent("INV") && <>{mono(invNos.length > 1 ? invNos.join(", ") : s.refs.invoice)}{partial && tx(" · partial shipment", " · شحنة جزئية")}</>],
    // by sea, the form agreed until the bill is in, then its number
    [sent(...BILLS) ? L(docOn(s, "BL")) : tx("Transport document", "مستند النقل"), sent(...BILLS) ? mono(s.refs.bl) : s.mode === "sea" && billAgreed && L(billAgreed.name)],
    [say(DOC.AWB.name), sent("AWB") && mono(s.refs.awb)],
    [say(DOC.CMR.short), sent("CMR") && mono(s.refs.cmr)],
    [<>{tx("Originals", "الأصول")}<TermHelp term={s.originals?.how === "telex" ? "telex" : "originals"} className="ms-1" /></>, ov.originals && say(ov.originals)],
    [tx("Vessel", "السفينة"), blDoc?.vessel && `${blDoc.vessel}${blDoc.voyage ? ` · ${blDoc.voyage}` : ""}`],
    [tx("Containers", "الحاويات"), sent(...BILLS) && mono(s.refs.container)],
    // the declaration's number in the customs system, for the importer and its broker: filed, then released (the owner, 2 November)
    [say(DOC.DECL.name), onImporterSide(s, me.org.id) && (s.declaration.tempNo || s.declaration.release) && <>{s.declaration.tempNo && <>{mono(s.declaration.tempNo)} · </>}{say(ov.declaration)}</>],
    [tx("Truck plate", "لوحة الشاحنة"), sent("CMR") && mono(s.refs.plate)],
    [<>{say(DOC.DO.name)}<TermHelp term="deliveryOrder" className="ms-1" /></>, sent("DO") && mono(s.refs.do)],
    [<>{tx("Duty", "الرسوم الجمركية")}{est?.rated && <TermHelp term="dutyEstimate" className="ms-1" />}</>, govSide && (est?.rated || said) && <a href="#customs" className="text-accent-text hover:underline">{said ? said : say(dutyAboutWords({ kwd: est!.kwd, inPrice: !!cv.dutyInPrice, failed: claim?.state === "fail", unbacked }))}</a>],
  ] as [React.ReactNode, React.ReactNode][]).filter(([, v]) => v);
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={tx("Who's on this file", "أطراف الملف")} />
        <div className="px-5 py-4"><Parties s={s} st={me.st} self={me.org.id} onParty={setParty} /></div>
        {onImporterSide(s, me.org.id) && orderOf(s)?.answer === "accepted" && (
          <div className="border-t border-line px-5 py-2.5 text-[12.5px]"><span className="text-muted">{tx("Order", "الطلب")}</span> <span className="ms-3 text-fg">{say(ov.accepted)}</span></div>
        )}
        {/* a change to the order put to the supplier: the order stands as accepted until it answers */}
        {onImporterSide(s, me.org.id) && orderOf(s)?.change && (() => {
          const ch = orderOf(s)!.change!;
          return (
            <div className="border-t border-line px-5 py-2.5 text-[12.5px]">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="text-fg">{say(ov.change)}</span>
                {canWithdrawOrderChange(me.st, s, me.actor) && <button onClick={() => withdrawOrderChange(me.actor, s.id)} className="font-medium text-fg hover:text-accent-text">{tx("Withdraw the change", "اسحبوا التغيير")}</button>}
              </div>
              <ul className="mt-1 text-muted">{ch.lines.map((l) => <li key={l.en}>{L(l)}</li>)}</ul>
            </div>
          );
        })()}
        {party && <PartyModal id={party} s={s} me={me} onClose={() => setParty(null)} />}
        {canAmend && <CustomsSwitch s={s} me={me} />}
        {/* a broker on the file is changed to another appointed one until the declaration is approved */}
        {s.broker && me.org.id === s.importer && canAmend && (s.declaration.state === "not_ready" || s.declaration.state === "draft")
          && me.st.mandates.some((m) => m.importer === s.importer && m.broker !== s.broker && m.state === "active" && me.st.orgs[m.broker] && !me.st.orgs[m.broker].suspended) && (
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 border-t border-line px-5 py-2.5">
            {moving && <span className="me-auto text-[12.5px] text-muted">{say(brokerMovingWords(awaited!.short))}</span>}
            <button onClick={() => setFix("broker")} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}>{tx("Change the broker", "غيّروا المخلّص")}</button>
          </div>
        )}
        {!s.broker && me.org.id === s.importer && canAmend && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-5 py-3 text-[12.5px]">
            <span><span className="text-muted">{tx("Broker", "المخلّص")}</span> <span className="ms-3 text-fg">{say(brokerLineWords(me.st, s, askedNow))}</span>
              {awaited && !awaited.member && !askedNow && <InvitationShare st={me.st} from={me.org.id} org={awaited.id} className="mt-1.5 flex" />}</span>
            {/* (a plain button: choosing or confirming the broker is the banner's act, the screen's one primary) */}
            <button onClick={() => setFix("broker")} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{askedNow ? tx("Change the broker", "غيّروا المخلّص") : awaited?.member ? tx("Confirm the broker", "أكّدوا المخلّص") : tx("Choose the broker", "اختاروا المخلّص")}</button>
          </div>
        )}
      </Card>
      <Card id="dates">
        <CardHeader title={tx("Key facts", "أهم المعلومات")}
          action={canDate && <button onClick={() => setDates(true)} className={cx(btn.ghost, "-my-1 px-2 py-1 text-[12.5px]")}><CalendarClock className="size-4" />{s.etd || s.eta ? tx("Change dates", "غيّروا المواعيد") : tx("Add dates", "أضيفوا المواعيد")}</button>} />
        <dl className="divide-y divide-line text-[12.5px]">
          {rows.map(([k, v], i) => <div key={i} className="flex justify-between gap-4 px-5 py-2.5"><dt className="inline-flex shrink-0 items-center text-muted">{k}</dt><dd className="min-w-0 text-end">{v}</dd></div>)}
        </dl>
        {/* (the file's broker gives the goods their codes, nothing else of the file) */}
        {!canAmend && canReclassify(me.st, s, me.actor) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-5 py-3 text-[12.5px]">
            <button onClick={() => setFix("details")} className="inline-flex items-center gap-1.5 font-medium text-fg hover:text-accent-text"><PencilLine className="size-3.5" />{tx("Change the codes", "غيّروا الرموز")}</button>
          </div>
        )}
        {canAmend && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-5 py-3 text-[12.5px]">
            <button onClick={() => setFix("details")} className="inline-flex items-center gap-1.5 font-medium text-fg hover:text-accent-text"><PencilLine className="size-3.5" />{tx("Correct the details", "صحّحوا التفاصيل")}</button>
            {/* (asked of the credit's bank, the cancellation is its to record: the file closes then) */}
            {!(s.creditCancel && !s.creditCancel.outcome) && canClose(me.st, s, me.actor) && <button onClick={() => setFix("close")} className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-bad"><XCircle className="size-3.5" />{tx("Close this file", "أغلقوا هذا الملف")}</button>}
          </div>
        )}
      </Card>
      {dates && <DatesModal s={s} me={me} onClose={() => setDates(false)} />}
      {fix === "details" && <DetailsModal s={s} me={me} onClose={() => setFix(null)} />}
      {fix === "broker" && <BrokerModal s={s} me={me} onClose={() => setFix(null)} />}
      {fix === "close" && <CloseModal s={s} me={me} onClose={() => setFix(null)} />}
    </div>
  );
}

/** New sailing or arrival dates: the deadlines that hang off them move with them. */
function DatesModal({ s, me, onClose }: { s: Shipment; me: Me; onClose: () => void }) {
  const tx = useTx();
  const [etd, setEtd] = useState(kwDayOf(s.etd));
  const [eta, setEta] = useState(kwDayOf(s.eta));
  // a date moved keeps its time of day; one set for the first time starts that day in Kuwait
  const shift = (iso: string | undefined, day: string) => (iso ? addDays(iso, Math.round((new Date(day).getTime() - new Date(kwDay(iso)).getTime()) / DAY)) : kwStart(day));
  const ok = !!etd && !!eta && eta >= etd;
  const left = shipped(s);
  return (
    <Modal open onClose={onClose} title={tx("Change dates", "غيّروا المواعيد")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={() => { updateDates(me.actor, s.id, shift(s.etd, etd), shift(s.eta, eta)); onClose(); }} className={btn.primary}>{tx("Save the new dates", "احفظوا المواعيد الجديدة")}</button>
      </>}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label}>{left ? tx("Left on", "غادرت في") : tx("Leaves around", "تغادر نحو")}</label><input type="date" aria-label={left ? tx("Left on", "غادرت في") : tx("Leaves around", "تغادر نحو")} value={etd} onChange={(e) => setEtd(e.target.value)} className={field} /></div>
          <div><label className={label}>{tx("Arrives around", "تصل نحو")}</label><input type="date" aria-label={tx("Arrives around", "تصل نحو")} min={etd} value={eta} onChange={(e) => setEta(e.target.value)} className={field} /></div>
        </div>
        <p className="text-[13px] leading-relaxed text-muted">{tx("The deadlines for each document move with the dates, and everyone on the file is told.", "تتحرك مواعيد المستندات مع التواريخ، ويُبلَّغ كل أطراف الملف.")}</p>
      </div>
    </Modal>
  );
}

/**
 * The broker for a shipment with none yet, chosen on the shipment: one shortlist of the brokerages this importer added
 * (the one the shipment waits for first: appointed, registered and waiting for its signature, invited and not on Sila
 * yet), or one to add by its e-mail. One button does what the choice needs: hand the shipment over, sign the
 * appointment (the shipment goes to them in the same step), wait for them, or add them.
 */
function BrokerModal({ s, me, onClose }: { s: Shipment; me: Me; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const st = me.st;
  const mine = st.mandates.filter((m) => m.importer === s.importer);
  const broker = (id: string) => st.orgs[id];
  const usable = (id: string) => !!broker(id) && !broker(id).suspended;
  // a file with its broker goes to another appointed broker; one without may also wait for, or sign, another
  const changing = !!s.broker;
  const appointed = [...new Set(mine.filter((m) => m.state === "active").map((m) => m.broker))].filter((id) => usable(id) && id !== s.broker);
  // registered and waiting for the importer's signature, or its broker before: signed again here
  // asked: signed, waiting for the broker's answer
  const asked = changing ? [] : [...new Set(mine.filter((m) => m.state === "requested").map((m) => m.broker))].filter(usable);
  // (one that declined is no broker before: it is on Sila's list, to ask again)
  const toSign = changing ? [] : [...new Set(mine.filter((m) => (m.state === "pending" || (m.state === "ended" && !m.declined)) && broker(m.broker)?.member).map((m) => m.broker))].filter((id) => usable(id) && !appointed.includes(id) && !asked.includes(id));
  const invited = changing ? [] : [...new Set(mine.filter((m) => m.state === "pending" && !broker(m.broker)?.member).map((m) => m.broker))].filter((id) => !!broker(id));
  const known = new Set([...appointed, ...asked, ...toSign, ...invited]);
  // the brokerage the party arranging the clearance named, for the importer to sign
  const namedBy = s.clearance?.named?.broker === s.awaitingBroker && !s.brokerAskedAt ? s.awaitingBroker : "";
  type Pick = { how: "give" | "sign" | "wait"; id: string } | { how: "invite" };
  const [pick, setPick] = useState<Pick | null>(() => s.awaitingBroker && known.has(s.awaitingBroker)
    ? { how: toSign.includes(s.awaitingBroker) ? "sign" : s.awaitingBroker === namedBy && appointed.includes(namedBy) ? "give" : "wait", id: s.awaitingBroker }
    : appointed[0] ? { how: "give", id: appointed[0] } : null);
  // (the importer's answer on this file, where it gave one: ticked unless it said no)
  const [share, setShare] = useState(!s.customs.declined);
  const [sign, setSign] = useState(false);
  const [invite, setInvite] = useState("");
  const [invited_, setInvited] = useState("");
  const bw = brokerModalWords(st, s, { changing, named: !!namedBy, invited: invited_ || undefined }), namedNote = say(bw.named), namedYours = say(bw.namedYours);
  const [invitedOrg, setInvitedOrg] = useState("");
  const on = (p: Pick) => !arr && !!pick && pick.how === p.how && (!("id" in p) || ("id" in pick && pick.id === p.id));
  // or the clearance left to another party, which names the broker: the importer's forwarder, the shipping line (by
  // sea), the supplier delivering under D terms
  const [arr, setArr] = useState<"forwarder" | "line" | "supplier" | null>(null);
  const [arrOrg, setArrOrg] = useState("");
  const [arrNew, setArrNew] = useState({ name: "", email: "", country: "" });
  const arranges = !changing && !s.awaitingBroker && !s.clearance && me.org.id === s.importer;
  const fwds = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "forwarder" && !o.removed);
  const lines = Object.values(st.orgs).filter((o) => o.kind === "carrier" && !o.removed && (!o.modes || o.modes.includes("sea")));
  const arrPick = arr === "forwarder" ? arrOrg || s.forwarder || "" : arrOrg;
  const arrOk = arr === "supplier" || (!!arrPick && (arrPick !== "__new" || (!!arrNew.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(arrNew.email.trim()) && !!arrNew.country)));
  const leave = () => {
    if (!arr) return;
    arrangeClearance(me.actor, s.id, { as: arr, ...(arr === "supplier" ? {} : { org: arrPick === "__new" ? { name: arrNew.name.trim(), email: arrNew.email.trim(), country: arrNew.country } : arrPick }) });
    onClose();
  };
  const choice = (sel: boolean) => cx("flex w-full flex-col items-start rounded-xl border px-4 py-3 text-start text-[13.5px]", sel ? "border-sea-400 bg-white ring-2 ring-sea-400/20" : "border-line bg-white hover:border-line-strong");
  const card = (p: Pick & { id: string }, note: string) => (
    <button key={p.how + p.id} onClick={() => { setPick(p); setArr(null); }} aria-pressed={on(p)} className={choice(on(p))}>
      <OrgLine org={broker(p.id)} className="font-medium text-fg" />
      <span className="mt-0.5 block text-[12px] text-muted">{note}</span>
    </button>
  );
  // a broker the importer appointed already takes the shipment under its appointment, nothing signed (the owner, 7
  // November); one it appoints now is signed for, once
  const signing = pick?.how === "sign" ? pick.id : "";
  // added by its e-mail: appointed by it, signed (one not on Sila yet is invited, and this shipment waits for it)
  const byEmail = pick?.how === "invite" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invite.trim()) ? invite.trim().toLowerCase() : "";
  const at = byEmail ? brokerageAt(st, byEmail) : undefined;
  const waitingNow = pick?.how === "wait" && pick.id === s.awaitingBroker;
  const go = () => {
    if (!pick) return;
    if (pick.how === "give") { chooseBroker(me.actor, s.id, pick.id, share); onClose(); }
    else if (pick.how === "sign" || byEmail) setSign(true);
    else if (pick.how === "wait") { correctDetails(me.actor, s.id, { awaiting: pick.id }); onClose(); }
  };
  const action = !pick ? "" : pick.how === "give" ? tx("Ask the broker to clear it", "اطلبوا من المخلّص تخليصها") : pick.how === "sign" ? tx("Sign the appointment", "وقّعوا التفويض")
    : pick.how === "wait" ? tx("This shipment waits for the broker", "تنتظر هذه الشحنة المخلّص") : tx("Add and sign the appointment", "أضيفوا ووقّعوا التفويض");
  const ready = !!pick && !invited_ && !waitingNow && (pick.how !== "invite" || !!byEmail);
  return (
    <Modal open onClose={onClose} title={say(bw.title)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{invited_ ? tx("Done", "تم") : tx("Close", "إغلاق")}</button>
        {!invited_ && arr && <button disabled={!arrOk} onClick={leave} className={btn.primary}>{arr && say(openingWords.askArrange(arr))}</button>}
        {!invited_ && !arr && pick && !waitingNow && <button disabled={!ready} onClick={go} className={btn.primary}>{pick.how === "sign" ? <FileSignature className="size-4" /> : pick.how === "invite" ? <Mail className="size-4" /> : null}{action}</button>}
      </>}>
      {invited_ ? (
        <div className="space-y-3">
          <p className="text-[13.5px] text-muted">{say(bw.invited)}</p>
          <InvitationLink st={st} from={me.org.id} org={invitedOrg} />
        </div>
      ) : (
      <div className="space-y-2">
        <p className="mb-3 text-[12.5px] text-muted">{L(s.goods)} {tx("from", "من")} {L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}</p>
        {[
          ...appointed.map((id) => ({ p: { how: "give" as const, id }, note: id === namedBy ? namedYours : tx("Your broker: your appointment covers this shipment, nothing to sign. This shipment goes to it once it accepts", "مخلّصكم: يغطّي تفويضكم هذه الشحنة دون توقيع. وتُسلَّم إليه عند قبوله") })),
          ...asked.map((id) => ({ p: { how: "wait" as const, id }, note: id === s.awaitingBroker
            ? tx("Asked: this shipment goes to it once it accepts", "طُلب: تُسلَّم إليه هذه الشحنة عند قبوله")
            : tx("Asked: this shipment can wait for its answer too", "طُلب: يمكن أن تنتظر هذه الشحنة ردّه أيضاً") })),
          ...toSign.map((id) => ({ p: { how: "sign" as const, id }, note: id === namedBy ? namedNote : mine.some((m) => m.broker === id && m.state === "pending" && m.invitedBy === id)
            ? tx("It invited you: sign its appointment. This shipment goes to it once it accepts", "دعاكم: وقّعوا تفويضه، وتُسلَّم إليه هذه الشحنة عند قبوله")
            : mine.some((m) => m.broker === id && m.state === "pending")
            ? tx("Registered on Sila: sign its appointment. This shipment goes to it once it accepts", "سجّل في صلة: وقّعوا تفويضه، وتُسلَّم إليه هذه الشحنة عند قبوله")
            : tx("Your broker before: sign a new appointment. This shipment goes to it once it accepts", "مخلّصكم سابقاً: وقّعوا تفويضاً جديداً، وتُسلَّم إليه هذه الشحنة عند قبوله") })),
          ...invited.map((id) => ({ p: { how: "wait" as const, id }, note: id === s.awaitingBroker
            ? mine.some((m) => m.broker === id && m.state === "requested")
              ? tx("Invited, not on Sila yet. Your signed appointment and this shipment wait for it to register and accept.", "مدعو ولم يسجّل بعد. ينتظر تفويضكم الموقّع وهذه الشحنة أن يسجّل ويقبل.")
              : tx("Invited, not on Sila yet. This shipment waits until it registers and you sign its appointment.", "مدعو ولم يسجّل بعد. تنتظر هذه الشحنة حتى يسجّل وتوقّعوا تفويضه.")
            : tx("Invited, not on Sila yet. This shipment can wait for it.", "مدعو ولم يسجّل بعد. يمكن أن تنتظره هذه الشحنة.") })),
        // the one this shipment waits for, first
        ].sort((a, b) => Number(b.p.id === s.awaitingBroker) - Number(a.p.id === s.awaitingBroker)).map(({ p, note }) => card(p, note))}
        {!changing && (
        <div className={choice(on({ how: "invite" }))}>
          <button onClick={() => { setPick({ how: "invite" }); setArr(null); }} className="w-full text-start">
            <span className="block font-medium text-fg">{known.size ? tx("Add another broker", "أضيفوا مخلّصاً آخر") : tx("Add my broker", "أضيفوا مخلّصكم")}</span>
            <span className="mt-0.5 block text-[12px] text-muted">{tx("Enter its e-mail and sign its appointment. If it is on Sila, the appointment reaches it at once. If not, Sila invites it, and this shipment waits until it registers and accepts.", "أدخلوا بريده ووقّعوا تفويضه. إن كان في صلة يصله التفويض فوراً، وإلا تدعوه صلة وتنتظر هذه الشحنة حتى يسجّل ويقبل.")}</span>
          </button>
          {on({ how: "invite" }) && (
            <div className="mt-2 w-full max-w-sm">
              <label className={label} htmlFor="bm-email">{tx("The brokerage's e-mail", "البريد الإلكتروني لمكتب التخليص")}</label><input id="bm-email" autoComplete="off" type="email" value={invite} onChange={(e) => setInvite(e.target.value)} className={cx(field, "ltr")} />
            </div>
          )}
        </div>
        )}
        {arranges && <>
          <h3 className="pt-3 text-[13px] font-semibold text-muted">{tx("Or another party arranges it", "أو يرتّبه طرف آخر")}</h3>
          <button onClick={() => setArr("forwarder")} aria-pressed={arr === "forwarder"} className={choice(arr === "forwarder")}><span className="block font-medium text-fg">{tx("Your forwarder", "وكيل شحنكم")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("It collects the delivery order and has the goods cleared and delivered: it names the broker", "يستلم إذن التسليم ويتولى تخليص البضاعة وتوصيلها: يسمّي المخلّص")}</span></button>
          {s.mode === "sea" && <button onClick={() => setArr("line")} aria-pressed={arr === "line"} className={choice(arr === "line")}><span className="block font-medium text-fg">{tx("The shipping line or its agent", "الخط الملاحي أو وكيله")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("Door delivery: the line has the goods cleared and delivered, and names the broker", "التوصيل إلى المستودع: يتولى الخط تخليص البضاعة وتوصيلها ويسمّي المخلّص")}</span></button>}
          {/^D/.test(incotermOf(s.incoterm).rule) && <button onClick={() => setArr("supplier")} aria-pressed={arr === "supplier"} className={choice(arr === "supplier")}><span className="block font-medium text-fg">{tx("The supplier", "المورد")}</span><span className="mt-0.5 block text-[12px] text-muted">{say(bw.supplier)}</span></button>}
          {(arr === "forwarder" || arr === "line") && (
            <div className="max-w-sm space-y-2 pt-1">
              <label className={label} htmlFor="clr-org">{arr === "forwarder" ? tx("Your forwarder", "وكيل شحنكم") : tx("The shipping line or its agent", "الخط الملاحي أو وكيله")}</label>
              <select id="clr-org" value={arrPick} onChange={(e) => setArrOrg(e.target.value)} className={field}>
                <option value="" disabled>{tx("Choose", "اختاروا")}</option>
                {(arr === "forwarder" ? fwds : lines).map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
                <option value="__new">{arr === "forwarder" ? tx("A new forwarder", "وكيل شحن جديد") : tx("Another line or agent", "خط أو وكيل آخر")}</option>
              </select>
              {arrPick === "__new" && <>
                <div><label className={label} htmlFor="clr-name">{tx("Company name", "اسم الشركة")}</label><input id="clr-name" autoComplete="off" value={arrNew.name} onChange={(e) => setArrNew({ ...arrNew, name: e.target.value })} className={field} /></div>
                <div><label className={label} htmlFor="clr-email">{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id="clr-email" autoComplete="off" type="email" value={arrNew.email} onChange={(e) => setArrNew({ ...arrNew, email: e.target.value })} className={cx(field, "ltr")} /></div>
                <div><label className={label} htmlFor="clr-country">{tx("Country", "الدولة")}</label><select id="clr-country" value={arrNew.country} onChange={(e) => setArrNew({ ...arrNew, country: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
              </>}
              <p className="text-[12px] text-faint">{tx("It gets its own link to name the broker. No account needed.", "يصلها رابط خاص لتسمية المخلّص دون حاجة إلى حساب.")}</p>
            </div>
          )}
        </>}
        {!arr && (pick?.how === "sign" || pick?.how === "give" || byEmail) && !s.customs.shared && (
          <label className="flex items-center gap-2 pt-2 text-[12.5px] text-muted"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="size-4 accent-[#0e2a4f]" />{pick?.how === "give" ? tx("Send this shipment to customs before arrival", "إرسال هذه الشحنة إلى الجمارك قبل الوصول") : tx("Send my files to customs before arrival", "إرسال ملفاتنا إلى الجمارك قبل الوصول")}</label>
        )}
      </div>
      )}
      <SignDrawer open={sign} onClose={() => setSign(false)} act={byEmail ? { name: "appointBrokerByEmail", subject: byEmail } : { name: "appointBroker", subject: signing }} title={tx("Customs broker appointment", "تفويض المخلّص الجمركي")}
        fields={[{ label: tx("Customs broker", "المخلّص الجمركي"), value: signing ? L(st.orgs[signing].name) : at?.member ? L(at.name) : byEmail },
          { label: tx("Licence", "الرخصة"), value: signing ? st.orgs[signing].ids.brokerLicence ?? "" : at?.member ? at.ids.brokerLicence ?? "" : tx("Checked by Sila as it registers", "تتحقق منها صلة عند تسجيله") },
          { label: tx("Covers", "يغطّي"), value: tx("Every shipment you give them, until either of you ends it", "كل شحنة تسلّمونها إليه، حتى ينهيه أحد الطرفين") }, { label: tx("This shipment", "هذه الشحنة"), value: `${s.id} · ${L(s.goods)}` }, ...(s.customs.shared ? [] : [{ label: tx("Send to customs before arrival", "إرسال إلى الجمارك قبل الوصول"), value: share ? tx("Yes", "نعم") : tx("No", "لا") }])]}
        confirmLabel={tx("Sign appointment", "توقيع التفويض")} onSigned={async () => {
          if (!byEmail) { appointBroker(me.actor, signing, share, s.id); onClose(); return; }
          const r = await appointBrokerByEmail(me.actor, byEmail, share, s.id);
          // not on Sila yet: Sila e-mailed the invitation; the link, to send as well
          if (r && !at?.member) { setSign(false); setInvited(byEmail); setInvitedOrg(r.broker); } else onClose();
        }} />
    </Modal>
  );
}

/** Correcting what was entered when the file was opened. A party who already sent something stays. */
/** One of the invoice's goods lines and the line of Kuwait's tariff it is classified in, changed by picking another. */
function LineCode({ desc, code, onChange }: { desc: string; code: string; onChange: (code: string) => void }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-2.5 text-[13px]">
      <div className="flex items-start gap-3">
        <span className="min-w-0 flex-1"><span className="font-medium">{desc}</span> <span className="ltr font-mono text-[12.5px] text-muted">{dotted(code)}</span></span>
        <button type="button" onClick={() => setOpen(!open)} className="text-[12.5px] font-medium text-accent-text hover:underline">{open ? tx("Done", "تم") : tx("Change", "غيّروا")}</button>
      </div>
      {open && <div className="mt-2"><GoodsPicker codes={[code]} onChange={(codes) => { const next = codes.find((x) => x !== code); if (next) { onChange(next); setOpen(false); } }} label={tx("Its line in Kuwait's tariff", "بنده في التعرفة الكويتية")} /></div>}
    </div>
  );
}

const isEmail = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());
type Fresh = Record<"sup" | "fwd", { name: string; email: string; country: string }>;
/** A company new to the importer, named on the file by its name, e-mail and country (as at opening). */
function NewCompany({ id, k, what, fresh, setFresh, home }: { id: string; k: "sup" | "fwd"; what: string; fresh: Fresh; setFresh: (f: Fresh) => void; home: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const v = fresh[k], set = (x: Partial<Fresh["sup"]>) => setFresh({ ...fresh, [k]: { ...v, ...x } });
  return (
    <div className="grid gap-2 sm:col-span-2 sm:grid-cols-3">
      <div><label className={label} htmlFor={`${id}-name`}>{what}</label><input id={`${id}-name`} autoComplete="off" value={v.name} onChange={(e) => set({ name: e.target.value })} className={field} /></div>
      <div><label className={label} htmlFor={`${id}-email`}>{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id={`${id}-email`} type="email" autoComplete="off" value={v.email} onChange={(e) => set({ email: e.target.value })} className={cx(field, "ltr")} /></div>
      <div><label className={label} htmlFor={`${id}-country`}>{tx("Country", "الدولة")}</label><select id={`${id}-country`} value={v.country} onChange={(e) => set({ country: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L, home ? [] : [HOME.country]).map(([c, n]) => <option key={c} value={c}>{L(n)}</option>)}</select></div>
    </div>
  );
}

function DetailsModal({ s, me, onClose }: { s: Shipment; me: Me; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const st = me.st;
  const [f, setF] = useState({ codes: s.lines.map((l) => l.hs), payment: (s.payment ?? "") as Payment | "", exporter: s.exporter, forwarder: s.forwarder ?? "", broker: s.broker ?? "" });
  // once the supplier's invoice lists the goods, they are its lines: each keeps its place, under the line of Kuwait's
  // tariff it is classified in
  const fromInvoice = !!docOf(st, s, "INV")?.lines?.length;
  // (the file's broker, who doesn't correct the file, gives its goods their codes and nothing else: policy.ts canReclassify)
  const codesOnly = !mayAmend(st, s, me.actor);
  const kw = tariffLines(f.codes.map((hs) => ({ hs })));
  const recoded = f.codes.join() !== s.lines.map((l) => l.hs).join();
  const goodsOk = (fromInvoice && !recoded) || (!!kw && !kw.some((l) => l.prohibited.length));
  // the supplier is the importer's to change, among the suppliers it has shipped with (there is no public directory)
  const usual = partnersOf(st, s.importer);
  const exporters = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter" && !o.removed && (usual.has(o.id) || o.id === s.exporter));
  const ownSupplier = me.org.id === s.importer && !!s.exporter;
  // (not one that declined this file's booking)
  const forwarders = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "forwarder" && !o.removed && !s.turnedDown?.some((t) => t.org === o.id && t.as === "forwarder"));
  // a supplier or forwarder new to the importer, named by its e-mail: it gets its own link
  const [fresh, setFresh] = useState({ sup: { name: "", email: "", country: "" }, fwd: { name: "", email: "", country: "" } });
  const freshOk = (k: "sup" | "fwd") => !!fresh[k].name.trim() && isEmail(fresh[k].email) && !!fresh[k].country;
  const newOk = (f.exporter !== "__new" || freshOk("sup")) && (f.forwarder !== "__new" || freshOk("fwd"));
  const brokers = st.mandates.filter((m) => m.importer === s.importer && m.state === "active").map((m) => st.orgs[m.broker]).filter(Boolean);
  const supplierFixed = !untouched(s, s.exporter), forwarderFixed = !!s.forwarder && !untouched(s, s.forwarder);
  // by sea or air, the agent at arrival who issues the delivery order, until it has sent something
  const [agent, setAgent] = useState<string | NewParty | undefined>(s.agent);
  const agentFixed = !!s.agent && s.checklist.some((i) => i.owner === s.agent && i.type === "DO" && !!i.doc);
  const agentChanged = hasAgent(s.mode) && !agentFixed && !!agent && agent !== s.agent;
  // the delivery terms, if the deal changed: the rule, and its place where the contract names one (E and F terms in the
  // country the goods leave, C and D terms in Kuwait)
  const was = incotermOf(s.incoterm);
  const [terms, setTerms] = useState<{ rule: string; place: PickedPlace | null }>({ rule: was.rule, place: s.termsCode ? { code: s.termsCode, name: was.place } : null });
  const aw = amendWords(st, s, { rule: was.rule, place: was.place && !terms.place && terms.rule === was.rule ? was.place : undefined });
  const placeIn = /^[EF]/.test(terms.rule) ? s.origin.from ?? s.origin.country : HOME.country;
  const termsChanged = !!terms.rule && (terms.rule !== was.rule || (!!terms.place && terms.place.code !== s.termsCode));
  // by sea, the bill of lading the buyer and seller agreed, until it is issued
  const [bill, setBill] = useState<BlKind | "">(s.billKind ?? "");
  const billFixed = !!billRow(s)?.doc || s.bl?.state === "issued";
  // how the goods travel, until the transport document is in (under a credit already in, the credit states it)
  const [way, setWay] = useState({ mode: s.mode as Mode, post: s.post, bulk: !!s.bulk, multimodal: !!s.multimodal });
  const wayFixed = shipped(s) || s.bl?.state === "issued" ? tx("The transport document is in, so the goods travel as it says.", "وصل مستند النقل، فتُنقل البضاعة كما يذكر.")
    : s.payment === "lc" && creditOf(st, s) ? tx("The letter of credit states the transport document: it changes by an amendment to the credit.", "يحدّد الاعتماد المستندي مستند النقل: ويتغيّر بتعديل الاعتماد.") : undefined;
  // (the payment, while a bank acts on it; the way, while the terms are for sea only: each fixed with its reason, as Sila holds it)
  const payFixed = paymentFixed(st, s);
  const modeFixed = s.mode === "sea" && INCOTERM_RULES[was.rule as keyof typeof INCOTERM_RULES]?.seaOnly
    ? say(aw.seaOnly) : undefined;
  const leaves = s.origin.from ?? s.origin.country;
  const fromHere = (p: (typeof POSTS)[string]) => !p.faces || !Object.values(POSTS).some((x) => x.faces === leaves) || p.faces === leaves;
  const firstPost = (m: Mode) => Object.entries(POSTS).find(([, p]) => p.mode === m && fromHere(p))?.[0] ?? "";
  const wayChanged = !wayFixed && (way.mode !== s.mode || way.post !== s.post || way.bulk !== !!s.bulk || way.multimodal !== !!s.multimodal);
  // where the goods come from, as the supplier's invoice states it
  const [origin, setOrigin] = useState(s.origin.country);
  // a paper bill no bank holds title through: its originals by courier, or released by telex at origin, until it is in
  const [telex, setTelex] = useState(s.originals?.how === "telex");
  const telexOpen = way.mode === "sea" && (bill || "paper") === "paper" && !!f.payment && f.payment !== "lc" && f.payment !== "cad" && !billFixed;
  // under a letter of credit, a further shipment under one already issued to this supplier, while this file's own isn't in
  const draws = !s.drawnUnder && !s.checklist.some((i) => i.type === "LC" && !!i.doc) && me.org.id === s.importer ? creditsToDraw(st, s.importer, s.exporter).filter((x) => x.file !== s.id) : [];
  const [credit, setCredit] = useState("");
  const save = async () => {
    if (codesOnly) { if (recoded) correctDetails(me.actor, s.id, { codes: f.codes }); onClose(); return; }
    if (wayChanged) setCarriage(me.actor, s.id, { ...(way.mode !== s.mode ? { mode: way.mode } : {}), ...(way.post !== s.post ? { post: way.post } : {}), ...(way.bulk !== !!s.bulk ? { bulk: way.bulk } : {}), ...(way.multimodal !== !!s.multimodal ? { multimodal: way.multimodal } : {}) });
    const invite = (k: "sup" | "fwd") => inviteOrg(me.actor, fresh[k].name.trim(), fresh[k].country, fresh[k].email.trim(), k === "fwd" ? "forwarder" : "exporter");
    const exporter = f.exporter === "__new" ? await invite("sup") : f.exporter;
    const forwarder = f.forwarder === "__new" ? await invite("fwd") : f.forwarder;
    correctDetails(me.actor, s.id, { codes: recoded ? f.codes : undefined, payment: f.payment || undefined, exporter, forwarder: forwarder === (s.forwarder ?? "") ? undefined : forwarder || null, broker: f.broker || undefined,
      ...(termsChanged ? { terms: { rule: terms.rule, ...(terms.place ? { place: terms.place.name, code: terms.place.code } : {}) } } : {}),
      ...(agentChanged ? { agent } : {}), ...(bill && bill !== s.billKind && !billFixed && way.mode === "sea" ? { billKind: bill } : {}),
      ...(origin !== s.origin.country ? { origin } : {}), ...(telexOpen && telex !== (s.originals?.how === "telex") ? { telex } : {}),
      ...(f.payment === "lc" && credit && draws.some((x) => x.file === credit) ? { credit } : {}) });
    onClose();
  };
  const sel = (id: string, lab: string, value: string, on: (v: string) => void, opts: { v: string; l: string }[], fixed?: string) => (
    <div><label className={label} htmlFor={id}>{lab}</label>
      <select id={id} value={value} disabled={!!fixed} onChange={(e) => on(e.target.value)} className={field}>{opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select>
      {fixed && <p className="mt-1 text-[12px] text-faint">{fixed}</p>}</div>
  );
  return (
    <Modal open onClose={onClose} title={codesOnly ? tx("Change the codes", "غيّروا الرموز") : tx("Correct the details", "صحّحوا التفاصيل")}
      footer={<><button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!goodsOk || !partyOk(agent) || !newOk || (codesOnly && !recoded)} onClick={save} className={btn.primary}>{tx("Save the corrections", "احفظوا التصحيحات")}</button></>}>
      <div className="space-y-4">
        {/* the order the supplier accepted changes only as it agrees */}
        {!codesOnly && orderOf(s)?.answer === "accepted" && !s.shippedAtOpening && <p className="text-[13px] text-muted">{say(aw.toSupplier)}</p>}
        {fromInvoice
          ? <div className="space-y-2">
              <p className="text-[13px] text-muted">{tx("The goods as the supplier's invoice lists them, each under its line of Kuwait's tariff.", "البضاعة كما تذكرها فاتورة المورد، كلٌّ تحت بنده في التعرفة الكويتية.")}</p>
              {s.lines.map((l, i) => <LineCode key={i} desc={L(l.desc)} code={f.codes[i]} onChange={(code) => setF({ ...f, codes: f.codes.map((x, j) => (j === i ? code : x)) })} />)}
            </div>
          : <GoodsPicker codes={f.codes} onChange={(codes) => setF({ ...f, codes })} label={tx("Add goods", "أضيفوا بضاعة")} />}
        {!codesOnly && <>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* (FAS, FOB, CFR and CIF by sea only, Incoterms 2020) */}
          {sel("cd-terms", tx("Delivery terms", "شروط التسليم"), terms.rule, (v) => setTerms({ rule: v, place: null }), INCOTERMS.filter((t) => s.mode === "sea" || !INCOTERM_RULES[t].seaOnly || t === was.rule).map((t) => ({ v: t, l: t })))}
          <PlacePicker id="cd-place" country={placeIn} mode={s.mode} value={terms.place} onChange={(p) => setTerms({ ...terms, place: p })}
            label={say(aw.place)} />
          {sel("cd-payment", tx("Payment", "الدفع"), f.payment, (v) => setF({ ...f, payment: v as Payment }), [{ v: "", l: "—" }, ...PAYMENTS.map((p) => ({ v: p.k, l: L(p.name) }))], payFixed ? L(payFixed) : undefined)}
          {sel("cd-origin", tx("Country of origin", "بلد المنشأ"), origin, setOrigin, countriesBy(L).map(([k, v]) => ({ v: k, l: L(v) })))}
          {sel("cd-mode", tx("How the goods travel", "طريقة النقل"), way.mode, (v) => setWay({ mode: v as Mode, post: v === s.mode ? s.post : firstPost(v as Mode), bulk: false, multimodal: false }), MODES.map((m) => ({ v: m, l: L(MODE[m]) })), wayFixed ?? modeFixed)}
          {/* (by road, the border the goods come in at from where they leave: none other is offered, as Sila holds it) */}
          {sel("cd-post", tx("Arrives at", "يصل إلى"), way.post, (v) => setWay({ ...way, post: v }), Object.entries(POSTS).filter(([, p]) => p.mode === way.mode && fromHere(p)).map(([k, p]) => ({ v: k, l: L(p.name) })), wayFixed)}
          {way.mode === "sea" && (bill || "paper") === "paper" && sel("cd-bulk", tx("Cargo", "الشحنة"), way.bulk ? "bulk" : "containers", (v) => setWay({ ...way, bulk: v === "bulk" }), [{ v: "containers", l: tx("In containers", "في حاويات") }, { v: "bulk", l: tx("In bulk, on a chartered vessel", "سائبة، على سفينة مستأجرة") }], wayFixed)}
          {way.mode === "land" && sel("cd-multimodal", tx("Transport document", "مستند النقل"), way.multimodal ? "fbl" : "cmr", (v) => setWay({ ...way, multimodal: v === "fbl" }), [{ v: "cmr", l: tx("Road consignment note (CMR)", "إشعار الشحن البري (CMR)") }, { v: "fbl", l: tx("Multimodal bill of lading from origin", "سند شحن متعدد الوسائط من بلد الشحن") }], wayFixed)}
          {way.mode === "sea" && sel("cd-bill", tx("Transport document", "مستند النقل"), bill, (v) => setBill(v as BlKind), [...(s.billKind ? [] : [{ v: "", l: "—" }]), ...billChoices(s.billKind).map((k) => ({ v: k.k, l: L(k.name) }))], billFixed ? tx("It's in the file, so it stays as issued.", "وصلت إلى الملف، فتبقى كما صدرت.") : undefined)}
          {telexOpen && sel("cd-originals", tx("Original bills of lading", "أصول سند الشحن"), telex ? "telex" : "courier", (v) => setTelex(v === "telex"), [{ v: "courier", l: tx("Sent by courier", "تُرسل بالبريد السريع") }, { v: "telex", l: tx("Released by telex at origin", "إفراج برقي في بلد الشحن") }])}
          {f.payment === "lc" && draws.length > 0 && sel("cd-credit", say(DOC.LC.name), credit, setCredit, [{ v: "", l: tx("A new credit for this file", "اعتماد جديد لهذا الملف") }, ...draws.map((k) => ({ v: k.file, l: say(creditDrawWords(k)) }))])}
          {ownSupplier && sel("cd-supplier", tx("Supplier", "المورد"), f.exporter, (v) => setF({ ...f, exporter: v }), [...exporters.map((o) => ({ v: o.id, l: L(o.short) })), { v: "__new", l: tx("A new supplier", "مورد جديد") }], supplierFixed ? tx("They've already sent documents, so they stay.", "أرسلوا مستندات بالفعل، فيبقون.") : undefined)}
          {ownSupplier && f.exporter === "__new" && <NewCompany id="cd-sup" k="sup" what={tx("Supplier's company name", "اسم شركة المورد")} fresh={fresh} setFresh={setFresh} home={false} />}
          {sel("cd-forwarder", tx("Forwarder", "وكيل الشحن"), f.forwarder, (v) => setF({ ...f, forwarder: v }), [{ v: "", l: tx("None", "لا يوجد") }, ...forwarders.map((o) => ({ v: o.id, l: L(o.short) })), { v: "__new", l: tx("A new forwarder", "وكيل شحن جديد") }], forwarderFixed ? tx("They've already sent documents, so they stay.", "أرسلوا مستندات بالفعل، فيبقون.") : undefined)}
          {f.forwarder === "__new" && <NewCompany id="cd-fwd" k="fwd" what={tx("Forwarder's company name", "اسم شركة وكيل الشحن")} fresh={fresh} setFresh={setFresh} home />}
          {brokers.length > 0 && sel("cd-broker", tx("Broker", "المخلّص"), f.broker, (v) => setF({ ...f, broker: v }), brokers.map((o) => ({ v: o.id, l: L(o.short) })))}
        </div>
        {hasAgent(s.mode) && (agentFixed
          ? <p className="text-[13px] text-muted">{say(aw.agentStays)}</p>
          : <AgentPicker id="cd-agent" mode={s.mode} s={s} value={agent} onChange={setAgent} st={st} title={((f) => tx(f.en, f.ar))(agentFieldFor(s.mode, houseBillExpected(st, s)))} />)}
        <p className="text-[13px] leading-relaxed text-muted">{tx("A new supplier or forwarder gets its own link and the old one stops working. Other goods bring the approvals they need, and everything already sent stays. Everyone on the file is told.", "يصل إلى المورد أو وكيل الشحن الجديد رابطه الخاص ويتوقف الرابط القديم. وتأتي البضاعة الأخرى بالموافقات التي تحتاجها، ويبقى كل ما أُرسل. ويُبلَّغ كل أطراف الملف.")}</p>
        </>}
      </div>
    </Modal>
  );
}

/**
 * Closing the file, one action (the owner, 1 November): while nobody else has touched it, it is deleted with everything
 * on it, for everyone; once someone has, it is cancelled with the reason everyone on it sees, and stays in their records
 * (policy.ts closeDeletes). A bank at work on it, or a credit standing, keeps it open as before.
 */
function CloseModal({ s, me, onClose }: { s: Shipment; me: Me; onClose: () => void }) {
  const tx = useTx();
  const router = useRouter();
  const [why, setWhy] = useState("");
  const [busy, setBusy] = useState(false);
  const say = useSay(), c = closeOf(me.st, s, me.actor), cw = closeWords(me.st, s, me.actor);
  const { deletes, bank, holder, credit: k, byImporter } = c;
  const go = async () => {
    if (!deletes) { cancelShipment(me.actor, s.id, why); onClose(); return; }
    setBusy(true);
    const r = await deleteShipment(me.actor, s.id);
    setBusy(false);
    if (r === undefined && me.st.shipments.some((x) => x.id === s.id)) return;
    onClose();
    router.push(me.ws === "broker" ? "/broker/" : "/trade/shipments/");
  };
  return (
    <Modal open onClose={onClose} title={say(cw.title)}
      footer={<><button onClick={onClose} className={btn.secondary}>{tx("Keep the file", "أبقوا الملف")}</button><button disabled={deletes ? busy : !why.trim() || !!bank || holder !== undefined || (!!k && !byImporter)} onClick={() => void go()} className={btn.danger}>{say(cw.button)}</button></>}>
      <p className={cx("text-[13px] leading-relaxed text-muted", !deletes && "mb-3")}>{say(cw.body)}</p>
      {!deletes && holder === undefined && <>
        <label className={label} htmlFor="cx-why">{tx("Why", "السبب")}</label>
        <input id="cx-why" value={why} onChange={(e) => setWhy(e.target.value)} className={field} placeholder={tx("e.g. Order cancelled by the supplier", "مثال: ألغى المورد الطلب")} />
      </>}
    </Modal>
  );
}

/** Everything that happened on the file, in order and chained, opened from the file's header. */
function HistoryModal({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const tx = useTx(), say = useSay();
  return (
    <Modal open={open} onClose={onClose} wide title={say(historyTitle(s))}>
      <p className="mb-4 text-[12.5px] text-muted">{tx("Every step, in order. Nothing can be changed or removed without it showing.", "كل خطوة بترتيبها، ولا يمكن تغيير شيء أو حذفه دون أن يظهر ذلك.")}</p>
      <LedgerTimeline events={s.events} history={`file:${s.id}`} />
      <div className="mt-6"><OnChain s={s} st={me.st} /></div>
    </Modal>
  );
}

/**
 * The whole file for a trading company or a broker, in three tabs: an overview (the next step, the import step by
 * step and the key facts), the documents with their checks and who has them, and customs (the goods and duty, the
 * declaration, customs and the agencies, their questions). Messages and the history open from the header. Any
 * document opens its sheet: what it is, what it must show, who provides it, where and when.
 */
export function FileView({ s, me, back, actions }: { s: Shipment; me: Me; back?: { href: string; label: React.ReactNode }; actions?: React.ReactNode }) {
  const tx = useTx(), say = useSay(), now = useNow();
  const { L } = useT();
  const [tab, setTab] = useState<TabId>(() => {
    const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
    return tabFrom(h) ?? "overview";
  });
  const [showHistory, setShowHistory] = useState(() => typeof window !== "undefined" && HISTORY.includes(window.location.hash.slice(1)));
  const closeHistory = () => { setShowHistory(false); if (HISTORY.includes(window.location.hash.slice(1))) history.replaceState(null, "", window.location.pathname + window.location.search); };
  const bar = useRef<HTMLDivElement>(null);
  const router = useRouter();
  // an old link to the shipment's messages opens its folder in Messages
  useEffect(() => {
    const onHash = () => { if (window.location.hash === "#messages") router.replace(`/${me.ws === "broker" ? "broker" : "trade"}/messages/?file=${s.id}`); };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [router, me.ws, s.id]);
  // A link to #documents, #customs… while the file is open switches the tab too.
  useEffect(() => {
    const onHash = () => { const h = window.location.hash.slice(1), t = tabFrom(h); if (t) { setTab(t); setShowHistory(false); } if (HISTORY.includes(h)) setShowHistory(true); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  // a link to a card on a tab (#credit-check) scrolls to it once its tab shows
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (h && OLD_TAB[h] === tab) requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView({ block: "start" }));
  }, [tab]);
  const [submitKey, setSubmitKey] = useState<string | null>(null);
  const [sheetKey, setSheetKey] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [details, setDetails] = useState(false);
  // a link to #broker (the home's "Confirm the broker for shipment …") opens the shipment on its broker choice
  const choosable = !s.broker && s.importer === me.org.id;
  useEffect(() => {
    const onHash = () => { if (window.location.hash === "#broker" && choosable) setChoosing(true); };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [choosable]);
  const closeChoosing = () => { setChoosing(false); if (window.location.hash === "#broker") history.replaceState(null, "", window.location.pathname + window.location.search); };
  // a link to one document on the file (?doc= its id, or the type of the checklist's document) opens it
  const [viewDoc, setViewDoc] = useState<string | null>(() => {
    const d = typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("doc") ?? "";
    return !d ? null : me.st.docs[d] ? d : [...s.docs, ...s.checklist.map((i) => i.doc)].find((x) => x && me.st.docs[x]?.type === d) ?? null;
  });
  const [returnKey, setReturnKey] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const returning = s.checklist.find((i) => i.key === returnKey);

  const open = s.checklist.filter(isOpen);
  const mine = open.filter((i) => i.owner === me.org.id).length;
  const fails = s.checks.filter((c) => c.state === "fail").length;
  const openQs = s.customs.questions.filter((q) => q.state === "open").length;
  const unreadMsgs = unreadFor(me.st, me.org.id, s.id);
  // invoice lines whose code is short, isn't a line of Kuwait's tariff, or is prohibited
  const invLines = docOf(me.st, s, "INV")?.lines ?? [];
  const badLines = invLines.filter((l) => { const t = lineOf(l.hs); return l.hs.length !== 12 || (tariffReady() && !t) || (t?.prohibited.length ?? 0) > 0; }).length;
  const tabs: { id: TabId; label: React.ReactNode; count?: number; tone?: "warn" | "bad" | "mark" }[] = [
    { id: "overview", label: tx("Overview", "نظرة عامة") },
    { id: "documents", label: tx("Documents", "المستندات"), count: open.length || undefined, tone: fails ? "bad" : mine ? "warn" : undefined },
    // customs' and the agencies' side is the importer's, its broker's and theirs
    ...(seesGovSide(me.st, s, me.org.id) ? [{ id: "customs" as const, label: tx("Customs", "الجمارك"), count: badLines + openQs || undefined, tone: badLines ? "bad" as const : openQs ? "mark" as const : undefined }] : []),
  ];
  const at = tabs.some((t) => t.id === tab) ? tab : "overview";
  const go = (t: TabId, reveal = false) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
    const top = bar.current ? bar.current.getBoundingClientRect().top + window.scrollY - 61 : 0;
    if (reveal || window.scrollY > top) window.scrollTo({ top, behavior: reveal ? "smooth" : "auto" });
  };
  const remind = (owner: string, keys: string[]) => requestItems(me.actor, s.id, owner, keys);
  // the shipment's conversations are in Messages, in its own folder
  const folder = (org?: string) => `/${me.ws === "broker" ? "broker" : "trade"}/messages/?file=${s.id}${org ? `&with=${org}` : ""}`;
  const message = (org: string) => router.push(folder(org));

  // the file's own page, tab by tab, from the rules core (own-page.ts ownFilePage, what the walks read)
  const page = ownFilePage(me.st, s, me.org.id, me.actor, planBi(s, me, now), now, me.ws);
  const shown = (t: OwnTab) => page[t].filter((b) => b.shown);
  // (each card as its block draws it: its words from the block, its form and buttons its own)
  const draw = (b: PageBlock): React.ReactNode => {
    switch (b.id) {
      case "the step leading the page": return <NextStep s={s} me={me} onSubmit={setSubmitKey} onRemind={remind} onMessage={message} onOpen={setSheetKey} onBroker={() => setChoosing(true)} onDetails={() => setDetails(true)} />;
      // (paid in advance: the importer's "I have paid", where the next step isn't already the payment)
      case "the advance payment": return <AdvancePayment s={s} me={me} />;
      case "how this import goes": return <Guide s={s} me={me} onOpen={setSheetKey} />;
      case "the file's facts": return <Facts s={s} me={me} />;
      case "the originals back": return <OriginalsBackCard s={s} me={me} block={b} />;
      case "the checklist": return <Checklist s={s} me={me} card={b.card} initial="open" onSubmit={setSubmitKey} onView={setViewDoc} onOpen={setSheetKey} onBroker={choosable ? () => setChoosing(true) : undefined} onReturn={me.ws === "broker" || me.org.id === s.importer ? setReturnKey : undefined} onRemind={remind} />;
      case "the checks": return <Checks s={s} st={me.st} me={me} onView={setViewDoc} card={b.card} />;
      case "who is on the file": return <PartiesCard s={s} me={me} card={b.card} />;
      case "other documents": return <DocumentsCard s={s} me={me} onView={setViewDoc} onSubmit={setSubmitKey} />;
      case "its bank": return <BankSpaceCard s={s} me={me} card={b.card} />;
      case "the financing": return <FinancingCard s={s} me={me} />;
      case "the credit it asks for": return <CreditRequest s={s} me={me} />;
      case "the sets for the bank": return <BankSetCard s={s} me={me} card={b.card} />;
      case "goods and duty": return <GoodsCard s={s} me={me} card={b.card} />;
      case "the declaration": return <DeclarationCard s={s} me={me} />;
      case "customs": return <CustomsCard s={s} me={me} card={b.card} />;
      case "the agencies": return <AgenciesCard s={s} me={me} />;
      case "how the file ends": return <EndingCard s={s} me={me} />;
      case "customs' questions": return <Questions s={s} me={me} />;
      default: return null;
    }
  };
  const drawn = (b: PageBlock) => <Fragment key={`${b.id}|${b.key ?? ""}`}>{draw(b)}</Fragment>;

  return (
    <>
      <FileHeader s={s} back={back} actions={<>
        {actions}
        <RequestDocument s={s} me={me} />
        <button onClick={() => setShowHistory(true)} className={cx(btn.secondary, "px-3 py-1.5 text-[13px]")}><History className="size-4" />{tx("History", "السجل")}</button>
        <Link href={folder()} className={cx(btn.secondary, "px-3 py-1.5 text-[13px]")}><MessagesSquare className="size-4" />{tx("Messages", "الرسائل")}
          {unreadMsgs > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-sea-600 px-1.5 text-[12px] font-semibold tabular-nums text-white">{unreadMsgs}</span>}</Link>
      </>} />
      <TabBar label={tx("Shipment file", "ملف الشحنة")} value={at} onChange={go} barRef={bar} back={back && typeof back.label === "string" ? { href: back.href, label: back.label } : undefined}
        items={tabs.map((t) => ({ value: t.id, label: t.label, count: t.count, tone: t.tone }))} />

      <div role="tabpanel" className="min-w-0">
        {/* each tab as its model lays it out, card by card in its order, said once (own-page.ts ownFilePage); where a
            card sits (the column beside, the grid) is the screen's */}
        {at === "overview" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0">{shown("overview").filter((b) => !SIDE.has(b.id)).map(drawn)}</div>
            {shown("overview").filter((b) => SIDE.has(b.id)).map(drawn)}
          </div>
        )}
        {at === "documents" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">{shown("documents").filter((b) => !SIDE.has(b.id)).map(drawn)}</div>
            <div className="space-y-6">{shown("documents").filter((b) => SIDE.has(b.id)).map(drawn)}</div>
          </div>
        )}
        {at === "customs" && (
          <div className="space-y-6">
            {shown("customs").filter((b) => !GRID.has(b.id)).slice(0, 1).map(drawn)}
            <div className="grid gap-6 lg:grid-cols-2">{shown("customs").filter((b) => GRID.has(b.id)).map(drawn)}</div>
            {shown("customs").filter((b) => !GRID.has(b.id)).slice(1).map(drawn)}
          </div>
        )}
      </div>

      <HistoryModal s={s} me={me} open={showHistory} onClose={closeHistory} />

      <SubmitModal key={submitKey ?? "none"} s={s} itemKey={submitKey} me={me} onClose={() => setSubmitKey(null)} />
      <RequirementSheet s={s} me={me} itemKey={sheetKey} onClose={() => setSheetKey(null)} onSubmit={setSubmitKey} onRemind={remind} onMessage={message} onView={setViewDoc} onBroker={choosable ? () => setChoosing(true) : undefined} />
      {choosing && <BrokerModal s={s} me={me} onClose={closeChoosing} />}
      {details && <DetailsModal s={s} me={me} onClose={() => setDetails(false)} />}
      <DocModal docId={viewDoc} st={me.st} me={me} onClose={() => setViewDoc(null)} />
      <Modal open={!!returning} onClose={() => setReturnKey(null)} title={<>{returning && bankCredit(me.st, returning) ? tx("Ask for an amendment", "اطلبوا تعديلاً") : tx("Return for correction", "إعادة للتصحيح")} · {returning ? L(docOn(s, returning.type)) : ""}</>}
        footer={<>
          <button onClick={() => setReturnKey(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!reason.trim()} onClick={() => { const v = reason.trim(); returnItem(me.actor, s.id, returnKey!, { en: v, ar: v }); setReturnKey(null); setReason(""); }} className={btn.danger}>{returning && bankCredit(me.st, returning) ? tx("Ask for it", "اطلبوه") : tx("Send back", "إعادة")}</button>
        </>}>
        <p className="mb-3 text-[12.5px] text-muted">{returning && bankCredit(me.st, returning)
          ? tx("Your bank sees what you ask, and issues the amendment or declines it. The supplier accepts or rejects it before it counts.", "يرى بنككم طلبكم ويصدر التعديل أو يعتذر عنه، ويقبله المورد أو يرفضه قبل أن يُعتدّ به.")
          : returning ? say(returnReasonWords(me.st, returning, me.org.id)) : ""}</p>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className={field} aria-label={returning && bankCredit(me.st, returning) ? tx("The change to the credit", "التغيير المطلوب في الاعتماد") : tx("What needs correcting", "ما المطلوب تصحيحه")} placeholder={returning && bankCredit(me.st, returning) ? tx("The change to the credit", "التغيير المطلوب في الاعتماد") : tx("What needs correcting", "ما المطلوب تصحيحه")} />
      </Modal>
    </>
  );
}

export { Badge };
