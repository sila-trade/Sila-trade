"use client";
import { OwnChecks } from "@/components/sila/kyb";
import { kybStatus } from "@/lib/sila/kyb";
import { SellerBankLine } from "@/components/sila/bank-space";
import { asksVerify, VerifyCompany } from "@/components/sila/verify-company";
import { AddDocument } from "@/components/sila/add-document";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { linkClaimSent, linkMustRegister } from "@/lib/live/state";
import { Loading, useLinkState } from "@/components/live";
import { Problem, problemText } from "@/components/live/auth";
import { useRouter } from "next/navigation";
import { chooseSeat, currentMe, signInUrl } from "@/lib/live/session";
import { ArrowLeft, BadgeCheck, Check, ChevronDown, CircleCheck, FilePen, FileUp, Inbox, Lock, Mail, Plus, Wrench } from "lucide-react";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { amendmentNote, correctable, FromTo, ItemBadge,  rel, TermsLine, useNow, useSay, useTx, WithRefs } from "@/components/sila/bits";
import { eblCardWords } from "@/lib/sila/bank-words";
import { releasedCard } from "@/lib/sila/link-card";
import { askedItemLine, askedWords, cameInWords, claimedWords, datesNowWords, draftCheckWords, forwarderSendsLine, originalsCardWords, packagesWeight, questionByWords,  requestedLine,   declineAskedWords, declinedWords, issuerWords, lineIssuesWords, linkClosedWords, linkHeadWords, orderAnswerWords, orderChangeWords , withdrawnWords, declinedLinkWords, takenBackWords, handedRowWords } from "@/lib/sila/link-words";
import { usuallyWords } from "@/lib/sila/item-words";
import { submitBlockers } from "@/lib/sila/procedure";
import { canOpenAsked, canSendOriginals, canWithdrawAsk, messageable, canAcceptOrder, canAnswerOrderChange, canAddInvoice, canDate, canDeclineOrder, canNameForwarder, canReleaseByTelex, canReplace, canSetCarriage, declinableAs, declinedOrder, mustRegister } from "@/lib/sila/policy";
import { sendsFor } from "@/lib/sila/procedure";
import { MoreInvoices, RequestDocument, ShareAsked } from "./checklist";
import { Suggestions } from "./suggestions";
import { Thread } from "@/components/sila/messages";
import { SubmitModal } from "@/components/sila/submit";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { fmtDate, fmtNum, kwDay, kwDayOf } from "@/lib/format";
import { askedAgain, termsWords, COUNTRY, DOC_GROUPS, docOn, dueWords, MODE, paymentOf, sellerCarries, TRANSPORT_ITEMS, isBill, billRow } from "@/lib/sila/catalog";
import { dotted, lineName, lineOf } from "@/lib/sila/tariff";
import { useTariff } from "@/components/sila/tariff-codes";
import {  collectingOf,  handable, handOf, hasArrived,  isOpen, orderOf, ruleNote, shipped } from "@/lib/sila/engine";
import { ownWarnings } from "@/lib/sila/doc-words";
import { HandOver } from "@/components/sila/hand-over";
import { FinancingCard } from "@/components/sila/financing";
import { blPreference, sheetOn, sheetTo, type Sheet } from "@/lib/sila/guide";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Doc, Org, Shipment } from "@/lib/sila/types";
import { onDay } from "@/components/sila/sailing";
import { answerBl, answerOrder, answerOrderChange, askLine, claimAccount, declineRequest, nameForwarder, openAsked, openedLink, releaseByTelex, sendOriginals, setCarriage, updateDates, useSila, withdrawAsk } from "@/lib/sila/store";
import { BlPaper } from "@/components/sila/bill";
import { originalsFor,  originalsSentBy } from "@/lib/sila/originals";
import { TitlePass } from "@/components/sila/title-pass";
import { SurrenderAnswer } from "@/components/sila/surrender";
import { ComingToBank, PresentToBank } from "@/components/sila/bank-present";
import { CreditTerms } from "@/components/sila/credit-request";
import { AdvancePayment } from "@/components/sila/advance-payment";
import { AmendmentAnswer, CollectionSteps, CollectionTerms, DeclineAmendment, DeclineCredit, GoodsAtBank, PresentedToYou } from "@/components/sila/bank-acts";
import {  creditConfirmed, creditOf, heldForAdvance, heldForProforma } from "@/lib/sila/bank";
import { inSandbox } from "@/lib/sila/env";
import { DocModal } from "@/components/sila/paper";
import { bankKeeps, bankRole, bankSpace,  seesDoc, viewFor } from "@/lib/sila/view";
import { HOME, useSession } from "@/lib/auth";
import { useT } from "@/components/i18n-provider";
import { type Bi, tidy } from "@/lib/i18n";
import { DocHelp } from "@/components/sila/explain";
import { NextStep } from "@/components/sila/next-step";
import { CreditCancel } from "@/components/sila/credit-cancel";
import { CONTACT } from "@/lib/sila/home";
import { linesFor } from "@/lib/sila/parties";
import { consigneeBox } from "@/lib/sila/ebl-words";

/**
 * What a party is asked for on one file, and everything it does there: a supplier, a forwarder, a shipping agent or a
 * bank. On its request link (`app/request`) for a company not on Sila, which submits inside Sila from the one request it
 * was sent: the e-mail carried only the link, never a document (07 §5.4; CargoX's remote-signing pattern). In its own
 * account (`seat`) for a company that has one: the same screen, as the signed-in seat, and its old links lead there.
 */
export function PartyScreen({ token, seat, onDeclined }: { token: string; seat?: Me; onDeclined?: (w: { title: Bi; sub: Bi }) => void }) {
  const all = useSila();
  const router = useRouter();
  const session = useSession();
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const [key, setKey] = useState<string | null>(null);
  const [how, setHow] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  // the party its step says to write to: its thread opens below
  const [talk, setTalk] = useState<{ org: string } | null>(null);
  // declined what it was asked: its link closes, and the page says what happens next
  const [declined, setDeclined] = useState<{ title: Bi; sub: Bi } | null>(null);
  const now = useNow();
  const link = useLinkState(seat ? "" : token);
  const req0 = all.requests.find((r) => r.token === token);
  // what the party the link is for may see (docs/adr/0014): the same the server sends it
  const st = useMemo(() => (req0 ? viewFor(all, req0.to) : all), [all, req0]);
  const req = st.requests.find((r) => r.token === token);
  const s = req ? st.shipments.find((x) => x.id === req.shipment) : undefined;
  const org = req ? st.orgs[req.to] : undefined;
  const person = org ? Object.values(st.people).find((p) => p.org === org.id) : undefined;
  // someone signed in at another company (the importer or broker looking at what the party sees) only looks: the server
  // takes nothing they send from here, and the link isn't marked opened. In a sandbox they act through it as the party,
  // recorded as at the keys (one tester playing every party on one device; a Sila admin likewise)
  const elsewhere = !seat && !!session?.org && !!req && session.org !== req.to && session.ws !== "admin";
  const preview = elsewhere && !inSandbox();
  useEffect(() => { if (req && !req.opened && session !== undefined && !elsewhere) openedLink(req.token); }, [req, session, elsewhere]);
  // a supplier, forwarder, shipping line, shipping agent or bank with an account works in it: its link signs in there and
  // opens the file in the account, at its seat at the company (the request's e-mails since its account went to its
  // people, with the file's address)
  const inAccount = LIVE && !seat && !!org?.member && (org.kind === "trading" || org.kind === "carrier" || org.kind === "bank");
  const mine = inAccount && session ? currentMe()?.seats.find((x) => x.org === org!.id) : undefined;
  useEffect(() => {
    if (!mine || !s) return;
    void (async () => {
      if (currentMe()?.seat !== mine.person) await chooseSeat(mine.person);
      router.replace(`/trade/shipment/?id=${encodeURIComponent(s.id)}`);
    })();
  }, [mine, s, router]);

  const frame = (body: React.ReactNode) => seat ? <div className="min-w-0">{body}</div> : (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[980px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <LangToggle wrap="ms-auto" className="rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-[980px] px-4 pb-24 pt-8 sm:px-8">{body}</div>
      {!preview && <Suggestions />}
    </main>
  );

  if (declined) return frame(<Card><Empty icon="inbox" title={say(declined.title)} sub={say(declined.sub)} /></Card>);
  if (LIVE && !link.ready && !link.failed) return <Loading />;
  if (mine) return <Loading />;
  // a suspended company acts on no file: said before any one file's state
  if (link.failed === "company_suspended") return frame(<Card><Empty icon="inbox" title={tx("Your company's account is suspended", "حساب شركتكم معلّق")} sub={tx("Write to sila.team.kw@gmail.com to reinstate it.", "راسلونا على sila.team.kw@gmail.com لإعادة تفعيله.")} /></Card>);
  if (link.failed === "file_cancelled") return frame(<Card><Empty icon="inbox" title={tx("This shipment was cancelled", "أُلغيت هذه الشحنة")} sub={tx("Nothing more is needed from you for it.", "لا شيء مطلوب منكم بعد الآن لهذه الشحنة.")} /></Card>);
  if (link.failed === "link_done") return frame(<Card><Empty icon="inbox" title={tx("Nothing more is needed from you", "لا شيء مطلوب منكم بعد الآن")} sub={tx("This shipment is declared, and this link has closed.", "قُدّم البيان لهذه الشحنة، وأُغلق هذا الرابط.")} /></Card>);
  if (link.failed === "link_withdrawn") { const w = withdrawnWords(); return frame(<Card><Empty icon="inbox" title={say(w.title)} sub={say(w.sub)} /></Card>); }
  if (link.failed === "link_declined") { const w = declinedLinkWords(); return frame(<Card><Empty icon="inbox" title={say(w.title)} sub={say(w.sub)} /></Card>); }
  if (link.failed === "link_taken_back") { const w = takenBackWords(); return frame(<Card><Empty icon="inbox" title={say(w.title)} sub={say(w.sub)} /></Card>); }
  if (link.failed === "link_closed") return frame(<Card><Empty icon="inbox" title={tx("This link no longer works", "لم يعد هذا الرابط يعمل")} sub={tx("You are no longer on this shipment, or its exchange space has closed.", "لم تعودوا طرفاً في هذه الشحنة، أو أُغلقت مساحة التبادل.")} /></Card>);
  // declined from here just now: the file left this party's view at once, and the page says what it declined (from the
  // file's record, which outlives the screen's own state)
  const gone = !s && req0 ? all.shipments.find((x) => x.id === req0.shipment) : undefined;
  const down = gone?.turnedDown?.filter((d) => d.org === req0!.to).at(-1);
  if (gone && down) { const w = declinedWords(all, gone, down.as); return frame(<Card><Empty icon="inbox" title={say(w.title)} sub={say(w.sub)} /></Card>); }
  if (!req || !s || !org || !person) return frame(<Card><Empty icon="inbox" title={tx("This link is not valid", "هذا الرابط غير صالح")} sub={tx("It may have expired or already been used.", "ربما انتهت صلاحيته أو استُخدم.")} /></Card>);
  if (org.suspended) return frame(<Card><Empty icon="inbox" title={tx("Your company's account is suspended", "حساب شركتكم معلّق")} sub={say(linkClosedWords(st, s, org).suspended)} /></Card>);
  // (titled as its step is)
  const closed = linkClosedWords(st, s, org);
  if (closed.cancelled) return frame(<Card><Empty icon="inbox" title={say(closed.cancelled.title)} sub={say(closed.cancelled.sub)} /></Card>);
  // not signed in: the company's account, where this file is
  if (inAccount && session === null) return frame(
    <Card><Empty icon="inbox" title={say(closed.signedOut.title)} sub={say(closed.signedOut.sub)}
      action={<a href={signInUrl({ to: `/request/?t=${encodeURIComponent(token)}`, lang })} className={btn.primary}>{tx("Sign in", "تسجيل الدخول")}</a>} /></Card>);
  const me: Me = seat ? { ...seat, st } : { ws: "trade", org, person, actor: { org: org.id, person: person.id }, admin: true, licensed: false, st, via: token };
  // a bank: the importer's exchange space with it, open until it closes
  const bank = org.kind === "bank";
  const space = bank ? bankSpace(st, s, org.id) : undefined;
  // the collecting bank's page is its step list, the order the collection runs in
  const collecting = bank && s.payment === "cad" && s.bank === org.id;
  // the page's head, from the rules core (link-words.ts): a bank's page is named for the customer and what it runs for it
  const head = linkHeadWords(st, s, org, { from: req.from, space, now });
  // a bank the goods are consigned to still releases them after its space closed, a bank holding the file's eBL still
  // passes it on, and the issuing bank's shipping guarantee stands until it comes back
  if (bank && !space && !bankKeeps(st, s, org.id)) return frame(<Card><Empty icon="inbox" title={tx("This space is closed", "هذه المساحة مغلقة")} sub={say(closed.spaceClosed)} /></Card>);
  // everything this party owes on the file, including what the checklist added after the request went out
  // (under a credit, the seller's documents follow it: until it counts, only the proforma the importer applies with)
  const creditWait = org.id === s.exporter && s.payment === "lc" && !creditConfirmed(st, s);
  // (the supplier's forwarder lists the supplier's documents it was handed to send)
  // (in the order they are sent: the proforma, then the commercial invoice, which says whether the packing list and the
  // certificate of origin are still asked, Customs Instruction 43/2024; the rest as the checklist has them)
  const first = (i: ChecklistItem) => (i.type === "PROFORMA" ? 0 : i.type === "INV" ? 1 : 2);
  const owed = s.checklist.filter((i) => i.owner === org.id || sendsFor(s, { org: org.id, person: "" }, i));
  const items = owed.filter((i) => (!creditWait || i.type === "PROFORMA") && !heldForAdvance(s, i) && !heldForProforma(s, i))
    .sort((a, b) => first(a) - first(b));
  // nothing asked yet: what its documents wait for (the payment, or the supplier's proforma invoice)
  const held = items.length ? undefined : owed.some((i) => heldForAdvance(s, i)) ? "advance" as const : owed.some((i) => heldForProforma(s, i)) ? "proforma" as const : undefined;
  const left = items.filter(isOpen).length;
  // the seller under a credit or a collection, everything sent: presenting to the bank is what comes next
  // the bill of lading (another party's to issue) comes first: it is the set's title document
  const billOut = s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && isOpen(i));
  const presentFirst = org.id === s.exporter && !left && items.length > 0 && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad") && !billOut;
  // returned for correction, of what is left: those are fixes, not uploads
  const fixes = items.filter((i) => isOpen(i) && i.state === "needs_correction").length;
  // most documents still to send are due the same day (the supplier's, before shipping): that day is said once, above
  // them, and only a document due another day says its own
  const counts = new Map<string, number>();
  for (const i of items) if (isOpen(i) && i.dueAt && i.addedBy !== "credit") counts.set(i.dueAt, (counts.get(i.dueAt) ?? 0) + 1);
  // (two days with as many: the sooner leads, so a document due today is never under a later date)
  const oneDue = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
  // what the list of asked documents says, and each document's line under its name (link-words.ts)
  const asked = askedWords(st, s, org, { space: bankSpace(st, s, org.id), items: items.length, held, left, fixes, oneDue, dueCount: oneDue ? counts.get(oneDue) : undefined, now });
  const line = (it: ChecklistItem) => askedItemLine(st, s, it, org, { space: org.kind === "bank" ? bankSpace(st, s, org.id) : undefined, open: isOpen(it), now });
  // the shipping agent: its arrival notice when the ship is due, then the delivery order once it can issue it
  // a forwarder that also handles arrival owes the transport document first
  // (titled by the delivery order only while that is all it is asked: a forwarder giving it too has its freight invoice)
  const issuing = org.id === s.agent && items.some((i) => i.type === "DO" || i.type === "ARRIVAL") && !items.some((i) => TRANSPORT_TYPES.includes(i.type) && isOpen(i)) && items.filter((i) => isOpen(i)).every((i) => i.type === "DO" || i.type === "ARRIVAL");
  const blItem = billRow(s);
  // the ship date moves until the goods are loaded: the forwarder's, and the supplier's where it books the carriage (C and
  // D terms); under E and F terms the buyer books it, itself or through its forwarder, and the supplier only hands the
  // goods over; the forwarder and the agent move the arrival (a file opened after the goods left, or once they are in,
  // has its ship date behind it)
  const canShip = (org.id === s.forwarder || (org.id === s.exporter && sellerCarries(s.incoterm))) && !s.checklist.some((i) => TRANSPORT_ITEMS.includes(i.type) && !!i.doc)
    && !s.shippedAtOpening && !hasArrived(s);
  // the seller who booked the carriage itself (C and D terms, no forwarder) holds the carrier's schedule
  const canArrive = org.id === s.forwarder || org.id === s.agent || (org.id === s.exporter && !s.forwarder && sellerCarries(s.incoterm));
  // an eBL is issued in Sila, by the line or by the forwarder for its house bill; a paper bill or a sea waybill is
  // uploaded as the line or forwarder issued it; a bill issued in Sila is amended there
  const issuesEbl = s.billKind === "ebl" && org.id !== s.exporter && (org.kind === "carrier" || org.profile === "forwarder");
  const amendsBl = org.id !== s.exporter && s.bl?.issuer === org.id && !!s.bl.doc;
  // the supplier names the shipping line, which sends the bill of lading from its own link
  const asksLine = (it: ChecklistItem) => isBill(it.type) && org.id === s.exporter && it.owner === org.id;
  // what refuses sending an item (the file cancelled), and what is usually done first: its date, or what the procedure
  // still has open (procedure.ts), said beside it. The party may send it now all the same; the file records what was open
  const holds = (it: ChecklistItem) => submitBlockers(st, s, { org: org.id, person: person.id }, it).filter((x) => x.code !== "already_in");
  const refused = (it: ChecklistItem) => holds(it).find((x) => !x.flag);
  const usually = (it: ChecklistItem) => say(usuallyWords(st, s, { org: org.id, person: person.id }, it, now));

  // the file's eBL passes through this party: it registers before it issues, holds or passes the eBL (policy:
  // mustRegister, decided on the whole file, which this party's own view of it doesn't show); its documents it sends now
  // (a collecting bank registers for the eBL once it has taken the collection on: until then it may still decline it)
  const register = seat || (s.payment === "cad" && org.id === s.bank && collectingOf(s)?.answer !== "accepted") ? false : LIVE ? linkMustRegister() : mustRegister(all, s, org.id);
  // the supplier reads the order and answers it before anything it sends (its documents are asked once it accepts)
  const ordering = org.id === s.exporter && canAcceptOrder(s, me.actor);
  // a further supplier on the file sells its own goods: its own invoice's number and itself as the seller, never the
  // first supplier's
  const further = org.id !== s.exporter && (s.suppliers ?? []).includes(org.id);
  const ownInvoice = further ? s.checklist.find((i) => i.type === "INV" && i.owner === org.id && !!i.doc) : undefined;
  const sellerRef = further ? (ownInvoice ? st.docs[ownInvoice.doc!]?.number : undefined) : s.refs.invoice;

  return frame(
    <fieldset disabled={LIVE && preview} className="m-0 min-w-0 border-0 p-0">
      <div className="rise">
        {elsewhere && (session?.ws === "trade" || session?.ws === "broker") && (
          <Link href={`${HOME[session.ws!]}${session.ws === "trade" ? "shipment" : "file"}/?id=${s.id}`} className="mb-4 flex items-center gap-2 rounded-lg border border-line bg-surface-solid px-3 py-2 text-[13px] text-muted hover:text-fg">
            <ArrowLeft className="size-4 rtl:-scale-x-100" />{say(preview ? head.preview : head.acting)}
          </Link>
        )}
        {!seat && <div className="mb-1 flex items-center gap-1.5 text-[13px] text-muted"><Lock className="size-3.5" />{say(head.secure)}</div>}
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
          <h1 className="title text-[24px] text-fg sm:text-[28px]">{!bank && issuing ? tx("The delivery order", "إذن التسليم") : say(head.title)}</h1>
          {!preview && !ordering && <RequestDocument s={s} me={me} />}
        </div>
        {/* where it stands for this party and the one thing to do now: the step Sila holds for it, as on every screen;
            for the supplier with the order unanswered, the order itself, read before anything is sent */}
        {ordering ? <OrderAnswer s={s} me={me} /> : (
          <div className="mt-4">
            <NextStep s={s} me={me} here={token} onSubmit={setKey} onRemind={() => undefined}
              onMessage={(o) => { setTalk({ org: o }); goTo("messages"); }} onOpen={(k) => { setHow(k); goTo(`item-${k}`); }} />
          </div>
        )}
        {/* what came in for what this party asked, until it opens it (the owner, 1 November: nothing on the screen said so) */}
        {!preview && <CameIn s={s} me={me} />}
        {/* a bank's space outlives its part only until the day the importer gave it */}
        {bank && head.openUntil && !bankRole(s, org.id) && <p className="-mt-2 text-[13px] text-muted">{say(head.openUntil)}</p>}
      </div>

      <Card className="mt-6 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <div className="ltr text-start font-mono text-[12px] text-faint">{s.id}{sellerRef ? ` · ${sellerRef}` : ""}</div>
            <div className="text-[15px] font-semibold">{L(s.goods)}</div>
            {/* (a further supplier: itself, where it is, as the sender; D249) */}
            <FromTo s={further ? { ...s, exporter: org.id, origin: { country: org.country } } : s} st={st} self={org.id} />
            {head.accepted && <div className="mt-1 text-[12.5px] text-muted">{say(head.accepted)}</div>}
          </div>
          <div className="text-[12.5px] sm:text-end"><div className="font-medium">{say(head.when)}</div><div className="text-muted">{L(MODE[s.mode])}{s.eta ? ` · ${rel(s.eta, lang)}` : ""}</div></div>
        </div>
      </Card>

      {org.id === s.exporter && !ordering && <OrderAnswer s={s} me={me} />}
      {org.id === s.exporter && <OrderChange s={s} me={me} />}
      {/* the credit's cancellation the importer asked: the bank sends it and records it, the beneficiary answers */}
      <CreditCancel s={s} me={me} />
      {bank && !collecting && <ComingToBank s={s} me={me} />}
      {collecting ? <div id="steps"><CollectionSteps s={s} me={me} token={seat ? undefined : token} /></div> : bank && <PresentedToYou s={s} me={me} token={seat ? undefined : token} />}
      {/* the goods consigned to the bank: released after the documents, never before them on the page */}
      {bank && <GoodsAtBank s={s} me={me} />}
      {/* the shipper checks the draft eBL before it is issued */}
      {s.bl?.shipper === org.id && s.bl.state === "checking" && <DraftCheck s={s} me={me} />}
      {/* the shipper answered the draft: where it stands until the eBL is issued */}
      {head.draft && (
        <Card className="mt-6 px-5 py-4 text-[13.5px]">
          <div className="font-semibold text-fg">{say(head.draft.title)}</div>
          <p className="mt-0.5 text-muted">{say(head.draft.sub)}</p>
        </Card>
      )}
      {/* the line or forwarder it named: issues the eBL in Sila, or sends a paper bill or sea waybill as it issued it */}
      {org.id === s.exporter && !(s.bl && !s.bl.doc && s.bl.state !== "draft") && blItem && isOpen(blItem) && blItem.owner !== org.id && (
        <Card className="mt-6 px-5 py-4 text-[13.5px]">
          <div className="font-semibold text-fg">{L(docOn(s, "BL"))}</div>
          <p className="mt-0.5 text-muted">{say(lineIssuesWords(st, s, blItem.owner))}</p>
          {/* an eBL passes to the bank the seller presents through: named ahead, so Sila can verify it before then */}
          {s.billKind === "ebl" && <div className="mt-2"><SellerBankLine s={s} me={me} /></div>}
        </Card>
      )}
      <EblHeld s={s} me={me} />
      {/* Sila couldn't verify the company: what to correct comes before anything else */}
      {org.kyb?.refused && <div id="verify"><VerifyCompany me={me} className="mt-6" onLink /></div>}
      {org.id === s.exporter && <AmendmentAnswer s={s} me={me} />}
      {/* paid in advance: the buyer says it has paid, the seller confirms the money reached it and ships */}
      {(org.id === s.exporter || org.id === s.importer) && <AdvancePayment s={s} me={me} />}
      {presentFirst && <PresentToBank s={s} me={me} token={seat ? undefined : token} className="mt-6" />}
      {/* the importer's bank: the financing it was asked for, and under Murabaha its sale of the goods */}
      {bank && org.id === s.bank && s.financing && <FinancingCard s={s} me={me} className="mt-6" />}
      {/* another company may send this party's documents for it (once handed, the next step says so while nothing else
          of its own is left to send) */}
      <HandOver s={s} me={me} className="mt-6" back={s.checklist.some((i) => i.owner === org.id && isOpen(i) && !i.doc && !(handable(s, i) && handOf(s, i)))} />
      {/* how the goods travel, for the seller contracting the carriage or the forwarder issuing the transport document */}
      {canSetCarriage(st, s, me.actor) && <CarriageLine s={s} me={me} />}
      {(!bank || items.length > 0) && !declinedOrder(s, me.actor) && !ordering && <Card id="asked" className="mt-6">
        <CardHeader title={say(asked.title)} sub={asked.sub && say(asked.sub)}  action={bank ? undefined : <button onClick={() => setAdding(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Add a document", "إضافة مستند")}</button>} />
        <ul className="divide-y divide-line">
          {items.map((it) => {
            const rule = st.rules.find((r) => r.id === it.rule);
            // a document in that customs or an agency asked for again, amended or replaced: its new row carries the status
            const correcting = (x: typeof it) => !x.question && !isOpen(x) && s.checklist.some((y) => y.question && y.type === x.type && isOpen(y));
            // its own document it handed to another company, still to send: that company sends it (audit C2)
            const handed = isOpen(it) && !it.doc && it.owner === org.id && handable(s, it) ? handOf(s, it) : undefined;
            return (
              <li key={it.key} id={`item-${it.key}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="flex items-center gap-1 text-[14px] font-semibold">{L(it.label)}<DocHelp type={it.type} s={s} /></div>
                  {/* sent: when; still to send: when it's due, once the dates that set it are known */}
                  <div className="mt-0.5 text-[12px] text-muted">{line(it) ? <>{say(line(it))}{!isOpen(it) && it.doc && st.docs[it.doc] && st.docs[it.doc].addedFor !== org.id && amendmentNote(st.docs[it.doc]) && ` · ${L(amendmentNote(st.docs[it.doc])!)}`}</>
                    : oneDue && it.dueAt === oneDue ? null
                    : <>{[dueWords(it) ? L(dueWords(it)!) : "", it.dueAt ? `${fmtDate(it.dueAt, lang)} (${rel(it.dueAt, lang)})` : ""].filter(Boolean).join(" · ")}</>}</div>
                  {/* what the document must show and how to get it, on demand */}
                  {isOpen(it) && (rule || sheetOn(st, s, it.type)) && (
                    <>
                      <button onClick={() => setHow(how === it.key ? null : it.key)} aria-expanded={how === it.key} className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
                        {tx("What it needs", "ما يحتاجه")}<ChevronDown className={cx("size-3.5 transition", how === it.key && "rotate-180")} />
                      </button>
                      {how === it.key && <>
                        {/* (and why one asked only on a condition is: the invoice that doesn't certify the origin, O-COO-INV) */}
                        {rule && (!sheetOn(st, s, it.type)?.shows || rule.when.invoiceUncertified) && <p className="mt-1.5 text-[12.5px] text-muted">{L(ruleNote(rule, s))}</p>}
                        {it.type === "BL" && blPreference(s) && <p className="mt-1 text-[12.5px] font-medium text-sea-600">{L(blPreference(s)!)}</p>}
                        {sheetTo(st, s, it.type, it.owner) && <HowTo sheet={sheetTo(st, s, it.type, it.owner)!} />}
                      </>}
                    </>
                  )}
                  {isBill(it.type) && isOpen(it) && s.billKind === "ebl" && <div className="mt-2"><SellerBankLine s={s} me={me} /></div>}
                  {isOpen(it) && !handed && TRANSPORT_TYPES.includes(it.type) && (asksLine(it) || canNameForwarder(s, me.actor)) && <WhoSends s={s} me={me} line={asksLine(it)} forwarder={canNameForwarder(s, me.actor)} />}
                  {it.amendAsked && <div className="mt-2 flex items-start gap-2 rounded-lg bg-mark-soft px-3 py-2 text-[12.5px] text-mark"><Wrench className="mt-px size-3.5 shrink-0" /><span>{L(it.amendAsked.reason)}</span></div>}
                  {/* a warning on its own document: said to it, the one that corrects a mistake (doc-words.ts ownWarnings) */}
                  {ownWarnings(s, it, me.org.id).map((w) => <div key={w.en} className="mt-2 flex items-start gap-2 rounded-lg bg-mark-soft px-3 py-2 text-[12.5px] text-mark"><Wrench className="mt-px size-3.5 shrink-0" /><span>{L(w)}</span></div>)}
                  {it.reason && (it.state === "needs_correction" || (it.addedBy === "customs" && isOpen(it))) && <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", it.addedBy === "customs" ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}><Wrench className="mt-px size-3.5 shrink-0" /><span>{questionByWords(st, s, it) && <span className="font-medium">{say(questionByWords(st, s, it))}</span>}{L(it.reason)}</span></div>}
                </div>
                {/* an amended or replacement copy asked for: its own row carries the status */}
                {correcting(it)
                  ? <span className="text-[12px] text-muted">{L(askedAgain(it.type))}</span>
                  : isOpen(it) && <ItemBadge it={it} quiet />}
                {/* the line or forwarder issues an eBL in Sila, and amends there a bill it issued in Sila */}
                {isBill(it.type) && isOpen(it) && (issuesEbl || amendsBl) ? <BlAction s={s} href={seat ? `/trade/bl/?id=${encodeURIComponent(s.id)}` : `/request/bl/?t=${token}`} />
                  : isOpen(it) && refused(it) ? <span className="text-[12.5px] text-muted">{L(refused(it)!.reason)}</span>
                  : handed ? <span className="text-[12.5px] text-muted">{say(handedRowWords(st, handed.to))}</span>
                  : isOpen(it) ? <span className="flex flex-wrap items-center justify-end gap-2">
                    {usually(it) && <span className="text-[12.5px] text-muted">{usually(it)}</span>}
                    {it.type === "LC" && bank && <DeclineCredit s={s} me={me} />}
                    <button onClick={() => setKey(it.key)} className={cx(usually(it) ? btn.secondary : btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{it.state === "needs_correction" ? tx("Send a correction", "أرسلوا التصحيح") : tx("Upload", "رفع")}</button>
                  </span>
                  // the credit's bank amends the credit it issued: a new version, accepted or rejected by the beneficiary
                  : it.type === "LC" && bank && it.owner === org.id && !s.bankSettled ? <span className="flex flex-wrap items-center justify-end gap-2"><DeclineAmendment s={s} me={me} itemKey={it.key} /><button onClick={() => setKey(it.key)} className={cx(it.amendAsked ? btn.primary : btn.secondary, "px-3 py-1.5")}><FileUp className="size-4" />{tx("Send an amendment", "أرسلوا تعديلاً")}</button></span>
                  // refused, or returned, by the bank under the credit, or held by Sila's check before it: a corrected version
                  // its own document, corrected of its own accord while it can change (or refused, or returned, by the
                  // bank under the credit, or held by Sila's check before it): a corrected version, the earlier one kept
                  : correctable(st, s, { org: org.id, person: person.id }, it) ? <span className="flex items-center gap-2"><CircleCheck className="size-5 text-ok" /><button onClick={() => setKey(it.key)} className={cx(btn.ghost, "px-2.5 py-1 text-[12.5px]")}><FileUp className="size-4" />{tx("Send a corrected version", "أرسلوا نسخة مصحّحة")}</button></span>
                  : !correcting(it) && <CircleCheck className="size-5 text-ok" />}
              </li>
            );
          })}
          {/* what the supplier handed to its forwarder: who sends it now (once in, it is under the forwarder's name below) */}
          {org.id === s.exporter && s.forwarder && sellerCarries(s.incoterm) && s.checklist.filter((i) => i.owner === s.forwarder && !i.question && (isOpen(i) || !i.doc || !seesDoc(st, s, org.id, i.doc))).map((it) => {
            const d = it.doc ? st.docs[it.doc] : undefined;
            return (
              <li key={it.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="text-[14px] font-semibold">{L(it.label)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{say(forwarderSendsLine(st, s, it))}</div>
                </div>
                {d && !isOpen(it) && <CircleCheck className="size-5 text-ok" />}
              </li>
            );
          })}
        </ul>
        {!bank && canAddInvoice(st, me.actor, s) && <MoreInvoices s={s} me={me} />}
      </Card>}


      {/* the credit asked for, as the file states it, until it is in */}
      {bank && <CreditTerms s={s} me={me} />}

      {/* the dates it books, below what it is asked for: the upload comes first */}
      {(canShip || canArrive) && canDate(s, { org: org.id, person: person.id }) && !ordering && <Card className="mt-6 px-5 py-4"><DatesUpdate key={`${s.etd}|${s.eta}`} s={s} me={me} ship={canShip} arrive={canArrive} /></Card>}
      {/* a forwarder, line or agent that can't take on what it is asked for says so, with its reason */}
      <DeclineAsked s={s} me={me} onDone={(w) => { setDeclined(w); onDeclined?.(w); }} />

      {/* anything else the party adds to the file itself: a pro-forma, a weight or analysis certificate, a covering letter */}
      <AddDocument s={s} me={me} open={adding} onClose={() => setAdding(false)} />
      <OriginalsCard s={s} me={me} />
      <CollectionTerms s={s} me={me} />
      <RequestedByYou s={s} me={me} />
      <SentByYou s={s} me={me} />
      {/* the company's setup, after what is asked of it on this file: the account an eBL passing through it needs, then
          verification (once it's given, the account it may work from instead) */}
      {register && <AccountCard org={org} token={token} />}
      {!org.kyb?.refused && <div id="verify"><VerifyCompany me={me} className="mt-6" onLink footer={!org.member && !register && org.kyb?.given ? <AccountLine org={org} token={token} /> : undefined} /></div>}
      <ReleasedToYou s={s} me={me} />
      {org.id === s.exporter && !presentFirst && <PresentToBank s={s} me={me} token={seat ? undefined : token} className="mt-6" />}
      <PartyMessages s={s} me={me} asker={req.from} talk={talk} />
      {/* in the account (a seat) the company changes its own details; on a link it signs in to do it */}
      {/* (while it is being verified, the verification card above says where it stands: one card, not two) */}
      {/* (its verified accounts, and the one this file is paid to: a company never asked to verify has none to show) */}
      {org.member && kybStatus(org) === "verified" && <OwnChecks me={me} onLink={!seat} s={s} />}

      {/* any party may work from an account instead of a link for each file: a supplier, a line, a bank holding eBLs
          across many files */}
      {!org.member && !register && !asksVerify(me.st, org) && <Card className="mt-6 px-5 py-4"><AccountLine org={org} token={token} /></Card>}
      <SubmitModal key={key ?? "none"} s={s} itemKey={key} me={me} via={org.member ? "member" : "link"} onClose={() => setKey(null)} />
    </fieldset>,
  );
}

/**
 * The forwarder, the shipping line or the agent at arrival turns down what it was asked for, while it has sent nothing:
 * whoever named it names another.
 */
function DeclineAsked({ s, me, onDone }: { s: Shipment; me: Me; onDone: (w: { title: Bi; sub: Bi }) => void }) {
  const tx = useTx(), say = useSay();
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState("");
  const as = declinableAs(s, me.org.id);
  if (!as) return null;
  // what it says, from the rules core (link-words.ts): the party that names it names another
  const w = declineAskedWords(me.st, s, me.org.id)!, title = say(w.title), body = say(w.body);
  return (
    <Card className="mt-6 px-5 py-4">
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 text-[13px] text-muted">{body}</p>
          <button onClick={() => setOpen(true)} className={cx(btn.secondary, "max-w-full px-3 py-1.5 text-start")}>{title}</button>
        </div>
      ) : (
        <div className="space-y-2">
          <label className={label} htmlFor="asked-why">{say(w.why)}</label>
          <textarea id="asked-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={500} className={field} />
          <div className="flex flex-wrap gap-2">
            <button disabled={!why.trim()} onClick={async () => { const done = w.done; await declineRequest(me.actor, s.id, why.trim()); onDone(done); }} className={btn.danger}>{title}</button>
            <button onClick={() => { setOpen(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
    </Card>
  );
}

/**
 * The supplier's answer to the order on its file, before anything it sends: who orders (its registered details), the
 * goods, the terms and the documents it would send, then it accepts or declines with the reason the importer reads.
 * Once accepted it is one line on the file's summary; declined, the file is no longer its. Goods shipped before the
 * file opened: the sale stands, and only a supplier named wrongly declines it.
 */
function OrderAnswer({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  useTariff();
  const [declining, setDeclining] = useState(false);
  const [why, setWhy] = useState("");
  const o = me.st.orgs[s.importer];
  // goods shipped before the order: the supplier can only decline it
  const shippedFirst = !!s.shippedAtOpening;
  if (shippedFirst ? !canDeclineOrder(s, me.actor) : !canAcceptOrder(s, me.actor)) return null;
  // (a city that names its country already, "Shuwaikh Industrial, Kuwait", isn't followed by it again)
  const city = o ? L(o.city) : "", land = o && COUNTRY[o.country] ? L(COUNTRY[o.country]) : "";
  const place = [o?.address?.street, o?.address?.postCode, city, land && !city.endsWith(land) ? land : ""].filter(Boolean).join(", ");
  // what it says about the order, from the rules core (link-words.ts)
  const w = orderAnswerWords(me.st, s);
  const estimate = s.lines.filter((l) => l.estimate).reduce((n, l) => n + l.value, 0);
  const pay = paymentOf(s);
  // (the pro-forma first: it is asked first, the rest once it is in)
  const mine = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i)).sort((a, b) => Number(b.type === "PROFORMA") - Number(a.type === "PROFORMA"));
  const rows: [string, React.ReactNode][] = ([
    [tx("Buyer", "المشتري"), o && <>{L(o.name)}{o.verified === "verified" && <span className="text-muted">{tx(" · verified by Sila", " · وثّقتها صلة")}</span>}</>],
    [tx("Registered address", "العنوان المسجّل"), place],
    [tx("Commercial registration", "السجل التجاري"), o?.ids.cr && <span className="ltr">{o.ids.cr}</span>],
    [tx("Import licence", "رخصة الاستيراد"), o?.ids.importLicence && <span className="ltr">{o.ids.importLicence}</span>],
    [tx("Terms", "الشروط"), L(termsWords(s))],
    [tx("Payment", "الدفع"), pay ? L(pay.name) : ""],
    [tx("Route", "المسار"), say(w.route)],
    [tx("Approximate value", "القيمة التقريبية"), estimate > 0 ? <span className="ltr">{s.currency} {fmtNum(estimate, lang)}</span> : ""],
  ] as [string, React.ReactNode][]).filter(([, v]) => !!v);
  return (
    <Card id="order" className="mt-4 scroll-mt-20 border-sea-300 px-5 py-4">
      {shippedFirst
        ? <p className="text-[13px] text-muted">{say(w.shipped)}</p>
        : <>
          <h2 className="text-[15px] font-semibold">{say(w.title)}</h2>
          <p className="mt-1 text-[13px] text-muted">{tx("Read it, then accept it or decline it. Your documents are asked once you accept.", "اقرؤوه ثم اقبلوه أو اعتذروا عنه. وتُطلب منكم مستنداتكم بعد قبوله.")}</p>
          {/* under Murabaha the buyer's bank buys: accepted subject to its financing, firm once it agrees (the owner, 3 November) */}
          {w.murabaha && <p className="mt-1 text-[13px] text-fg">{say(w.murabaha)}</p>}
          <dl className="mt-3 divide-y divide-line text-[13px]">
            {rows.map(([k, v]) => <div key={k} className="grid gap-x-4 py-2 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{k}</dt><dd className="text-fg">{v}</dd></div>)}
            <div className="grid gap-x-4 py-2 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{tx("Goods", "البضاعة")}</dt>
              <dd><ul className="space-y-1">{s.lines.map((l, i) => { const kw = lineOf(l.hs); return <li key={`${l.hs}-${i}`}><span className="ltr font-mono text-[12.5px] text-muted">{dotted(l.hs)}</span> <bdi className="text-fg">{kw ? L(lineName(kw)) : L(l.desc)}</bdi></li>; })}</ul></dd></div>
            {mine.length > 0 && <div className="grid gap-x-4 py-2 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{tx("Your documents", "مستنداتكم")}</dt><dd className="text-fg">{mine.map((i) => L(i.label)).join(tx(", ", "، "))}</dd></div>}
          </dl>
        </>}
      {!declining ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {!shippedFirst && <button onClick={() => answerOrder(me.actor, s.id, true)} className={btn.primary}><Check className="size-4" />{tx("Accept the order", "اقبلوا الطلب")}</button>}
          {canDeclineOrder(s, me.actor) && <button onClick={() => setDeclining(true)} className={btn.secondary}>{tx("Decline it", "اعتذروا عنه")}</button>}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <label className={label} htmlFor="order-why">{say(w.why)}</label>
          <textarea id="order-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={500} className={field} />
          <div className="flex flex-wrap gap-2">
            <button disabled={!why.trim()} onClick={() => answerOrder(me.actor, s.id, false, why.trim())} className={btn.danger}>{tx("Decline the order", "اعتذروا عن الطلب")}</button>
            <button onClick={() => { setDeclining(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
    </Card>
  );
}

/**
 * A change to the order the supplier accepted, put to it by the importer's side: each term from what to what. It accepts
 * the change or declines it with the reason the importer reads; the order stands as accepted until it answers.
 */
function OrderChange({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const [declining, setDeclining] = useState(false);
  const [why, setWhy] = useState("");
  const ch = orderOf(s)?.change;
  if (!ch || !canAnswerOrderChange(s, me.actor)) return null;
  return (
    <Card id="order-change" className="mt-4 scroll-mt-20 border-sea-300 px-5 py-4">
      {/* (the step above it says the order stands until the supplier answers) */}
      <h2 className="text-[15px] font-semibold">{say(orderChangeWords(me.st, s).title)}</h2>
      <ul className="mt-3 divide-y divide-line text-[13px]">{ch.lines.map((l) => <li key={l.en} className="py-2 text-fg">{L(l)}</li>)}</ul>
      {!declining ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => answerOrderChange(me.actor, s.id, true)} className={btn.primary}><Check className="size-4" />{tx("Accept the change", "اقبلوا التغيير")}</button>
          <button onClick={() => setDeclining(true)} className={btn.secondary}>{tx("Decline it", "اعتذروا عنه")}</button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <label className={label} htmlFor="change-why">{say(orderChangeWords(me.st, s).why)}</label>
          <textarea id="change-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={500} className={field} />
          <div className="flex flex-wrap gap-2">
            <button disabled={!why.trim()} onClick={() => answerOrderChange(me.actor, s.id, false, why.trim())} className={btn.danger}>{tx("Decline the change", "اعتذروا عن التغيير")}</button>
            <button onClick={() => { setDeclining(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
    </Card>
  );
}

/** Sila's own address, to write to. */
const ContactLink = () => <a href={`mailto:${CONTACT}`} className="ltr inline-block font-medium text-accent-text hover:text-navy-800">{CONTACT}</a>;

/** Asking for the account: Sila e-mails the company's contact the link that sets the password (routes/auth.ts, claim). */
function useClaim(org: Org, token: string) {
  const tx = useTx();
  // (the e-mail already sent from this link, its link still to be used: the page says so, reloaded or not)
  const [claimed, setClaimed] = useState(() => LIVE && !!linkClaimSent());
  const [problem, setProblem] = useState<string | null>(null);
  const [again, setAgain] = useState(false);
  const claim = async (name: string) => {
    if (!LIVE) { claimAccount(org.id, name); setClaimed(true); return; }
    setProblem(null);
    try { await api("POST", "/api/auth/claim", { link: token, name }); setClaimed(true); }
    catch (e) { setProblem(problemText(e, tx)); }
  };
  /** the e-mail sent once more, on request only */
  const resend = async () => {
    setProblem(null);
    try { await api("POST", "/api/auth/claim", { link: token, again: true }); setAgain(true); }
    catch (e) { setProblem(problemText(e, tx)); }
  };
  return { claimed, problem, claim, resend, again };
}

/** Once claimed: where the account stands, and the e-mail sent once more only on request. */
function Claimed({ org, c }: { org: Org; c: ReturnType<typeof useClaim> }) {
  const tx = useTx(), say = useSay();
  return LIVE
    ? <div className="flex items-start gap-3"><Mail className="size-6 shrink-0 text-sea-500" /><div><div className="text-[14px] font-semibold">{tx("Check your e-mail", "تحققوا من بريدكم")}</div><p className="mt-1 text-[12.5px] text-muted"><WithRefs text={say(claimedWords(org))} /></p>
      {c.again ? <p role="status" className="mt-2 text-[12.5px] text-muted">{tx("Sent again.", "أُرسل مرة أخرى.")}</p>
        : <button onClick={() => c.resend()} className={cx(btn.secondary, "mt-2 px-3 py-1.5 text-[12.5px]")}>{tx("Send the e-mail again", "أرسلوا البريد مرة أخرى")}</button>}
      <div className="mt-2"><Problem text={c.problem} /></div></div></div>
    : <div className="flex items-start gap-3"><BadgeCheck className="size-6 shrink-0 text-sea-500" /><div><div className="text-[14px] font-semibold">{tx("Your Sila account is set up", "حسابكم في صلة جاهز")}</div></div></div>;
}

/**
 * Optional: the party works from an account instead of a link for each file (a supplier, a line, a bank holding eBLs
 * across many files). One line, opened on demand; for a supplier, offered once its verification is given.
 */
function AccountLine({ org, token }: { org: Org; token: string }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const c = useClaim(org, token), { claimed, problem, claim } = c;
  // a bank's account is opened by Sila's team
  if (org.kind === "bank") return (
    <div className="text-[13px]"><span className="font-medium">{tx("Work from an account", "اعملوا من حساب")}</span>
      <span className="block text-[12.5px] text-muted">{tx("Sila's team opens a bank's account. Get in touch: ", "يفتح فريق صلة حسابات البنوك. تواصلوا معنا: ")}<ContactLink /></span></div>
  );
  if (claimed) return <Claimed org={org} c={c} />;
  return (
    <div className="text-[13px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="min-w-0"><span className="font-medium">{tx("Work from an account (optional)", "اعملوا من حساب (اختياري)")}</span>
          <span className="block text-[12.5px] text-muted">{tx("Every file you're named on, in one place, instead of a link for each.", "كل ملف سُمّيتم فيه في مكان واحد، بدل رابط لكل منها.")}</span></span>
        {!open && <button onClick={() => setOpen(true)} className={cx(btn.secondary, "shrink-0 px-3 py-1.5 text-[12.5px]")}>{tx("Create my account", "إنشاء حسابي")}</button>}
      </div>
      {open && <div className="mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1"><label htmlFor="acc-name" className={label}>{tx("Your name", "اسمكم")}</label><input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} className={field} /></div>
        <button disabled={!name.trim()} onClick={() => claim(name)} className={btn.primary}>{tx("Create my account", "إنشاء حسابي")}</button>
        <TermsLine act="account" className="w-full" />
      </div>}
      {LIVE && <div className="mt-2"><Problem text={problem} /></div>}
    </div>
  );
}

/**
 * A party the file's eBL passes through registers its company first: the eBL passes only between companies on Sila.
 */
/** Registering before the eBL reaches this party: it is issued, held and passed only between companies on Sila. */
function AccountCard({ org, token }: { org: Org; token: string }) {
  const { L } = useT();
  const tx = useTx();
  const [name, setName] = useState("");
  const c = useClaim(org, token), { claimed, problem, claim } = c;
  // a bank's account is opened by Sila's team, once the bank gets in touch
  if (org.kind === "bank") return (
    <Card id="register" className="mt-6 border-sea-300 p-6">
      <h2 className="text-[15px] font-semibold">{tx("An account for the electronic bill of lading", "حساب لسند الشحن الإلكتروني")}</h2>
      <p className="mt-1 text-[12.5px] text-muted">{tx("This shipment's bill of lading is electronic (an eBL): it is held and passed only between companies with an account on Sila. Sila's team opens a bank's account: get in touch at ", "سند شحن هذه الشحنة إلكتروني: لا يُحمل ولا ينتقل إلا بين شركات لها حساب في صلة. يفتح فريق صلة حسابات البنوك: تواصلوا معنا على ")}<ContactLink />{tx(". Send your documents here meanwhile.", ". وأرسلوا مستنداتكم هنا في الأثناء.")}</p>
    </Card>
  );
  return (
    <Card id="register" className="mt-6 border-sea-300 p-6">
      {claimed ? <Claimed org={org} c={c} /> : (
        <>
          <h2 className="text-[15px] font-semibold">{tx("Register for the electronic bill of lading", "سجّلوا لسند الشحن الإلكتروني")}</h2>
          <p className="mt-1 text-[12.5px] text-muted">{tx("This shipment's bill of lading is electronic (an eBL): it is issued, held and passed only between companies registered on Sila. Send your documents here now. Register before you issue, hold or pass the eBL.", "سند شحن هذه الشحنة إلكتروني: لا يُصدر ولا يُحمل ولا ينتقل إلا بين شركات مسجّلة في صلة. أرسلوا مستنداتكم هنا الآن، وسجّلوا قبل أن تصدروا سند الشحن أو تحملوه أو تنقلوه.")}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div><label className={label}>{tx("Company", "الشركة")}</label><input readOnly aria-label={tx("Company", "الشركة")} value={L(org.name)} className={cx(field, "bg-surface-2")} /></div>
            <div><label className={label}>{tx("E-mail", "البريد")}</label><input readOnly aria-label={tx("E-mail", "البريد")} value={org.email} className={cx(field, "ltr bg-surface-2")} /></div>
            <div><label className={label}>{tx("Your name", "اسمكم")}</label><input value={name} onChange={(e) => setName(e.target.value)} aria-label={tx("Your name", "اسمكم")} className={field} /></div>
          </div>
          {LIVE && <div className="mt-3"><Problem text={problem} /></div>}
          <button disabled={!name.trim()} onClick={() => claim(name)} className={cx(btn.primary, "mt-4")}>{tx("Register", "سجّلوا")}</button>
          <TermsLine act="register" className="mt-2" />
        </>
      )}
    </Card>
  );
}

/**
 * A document this party asked another company for has come in: said at the top of its page, with the document to open,
 * until it opens it (openAsked). Its own work stays its step; this is what arrived for it meanwhile.
 */
function CameIn({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx(), say = useSay();
  const [view, setView] = useState<string | null>(null);
  const came = s.checklist.filter((i) => canOpenAsked(me.st, s, me.actor, i.key) && i.state !== "needs_correction" && !!me.st.docs[i.doc!]);
  if (!came.length && !view) return null;
  return (
    <div className="mt-4 space-y-2">
      {came.map((i) => {
        const d = me.st.docs[i.doc!], w = cameInWords(me.st, s, i);
        return (
          <div key={i.key} role="status" className="flex items-center gap-3 rounded-xl border border-sea-300 bg-surface-solid px-4 py-3">
            <Inbox className="size-4 shrink-0 text-sea-600" />
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-medium text-fg">{say(w.title)}</span>
              <span className="block text-[12px] text-muted">{say(w.received)}</span>
            </span>
            <button onClick={() => { setView(d.id); openAsked(me.actor, s.id, i.key); }} className={cx(btn.primary, "shrink-0 px-3 py-1.5")}>{tx("Open it", "افتحوه")}</button>
          </div>
        );
      })}
      <DocModal docId={view} st={me.st} me={me} onClose={() => setView(null)} />
    </div>
  );
}

/**
 * The documents this party requested of others on the file, while they are still to come: each can be withdrawn. What
 * is sent for one shows with the documents others sent it (view.ts seesDoc).
 */
function RequestedByYou({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const [view, setView] = useState<string | null>(null);
  // (and once one is in, it can be shared with another company on the file: ShareAsked)
  const asks = s.checklist.filter((i) => i.addedBy === "asked" && i.asker === me.org.id && (!!i.doc || isOpen(i)));
  if (!asks.length) return null;
  return (
    <Card className="mt-6">
      <CardHeader title={tx("Requested by you", "طلبتموه")} count={asks.length} />
      <ul className="divide-y divide-line">
        {asks.map((i) => {
          const d = i.doc ? me.st.docs[i.doc] : undefined;
          return (
            <li key={i.key} className="flex items-center gap-3 px-5 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{L(i.label)}</span>
                {/* once it is in, the receipt: from whom and when, and the document itself (the owner, 1 November) */}
                <span className="block truncate text-[12px] text-muted">{say(requestedLine(me.st, i))}</span>
              </span>
              {d ? <>
                <button onClick={() => { setView(d.id); if (canOpenAsked(me.st, s, me.actor, i.key)) openAsked(me.actor, s.id, i.key); }} className="shrink-0 text-[12.5px] font-medium text-accent-text">{tx("View", "عرض")}</button>
                <ShareAsked s={s} me={me} it={i} />
              </> : canWithdrawAsk(i, me.actor) && <button onClick={() => withdrawAsk(me.actor, s.id, i.key)} className="shrink-0 text-[12.5px] font-medium text-accent-text">{tx("Withdraw", "اسحبوا الطلب")}</button>}
            </li>
          );
        })}
      </ul>
      <DocModal docId={view} st={me.st} me={me} onClose={() => setView(null)} />
    </Card>
  );
}

/**
 * What this party added to the file beyond its checklist (an insurance certificate, a weight certificate), each at its
 * latest version: to look at, and to send a new version of (a corrected one goes to whoever had the earlier).
 */
function SentByYou({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const [replacing, setReplacing] = useState<Doc | null>(null);
  const docs = s.docs.map((id) => me.st.docs[id]).filter((d): d is Doc => !!d && d.submittedBy === me.org.id && !s.checklist.some((i) => i.doc === d.id)
    && !s.docs.some((x) => me.st.docs[x]?.supersedes === d.id)).sort((a, b) => b.at.localeCompare(a.at));
  if (!docs.length) return null;
  return (
    <Card className="mt-6">
      <CardHeader title={tx("Also sent by you", "أرسلتموه أيضاً")} count={docs.length} />
      <ul className="divide-y divide-line">
        {docs.map((d) => (
          <li key={d.id} className="flex items-center">
            <button onClick={() => setView(d.id)} className="flex min-w-0 flex-1 items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{L(docOn(s, d.type))}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                <span className="block truncate text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {fmtDate(d.at, lang)}</span>
              </span>
              <span className="text-[12.5px] font-medium text-accent-text">{tx("View", "عرض")}</span>
            </button>
            {/* (a collecting bank replaces its request in its step for the importer's answer) */}
            {canReplace(me.st, s, me.actor, d) && !(d.type === "BANKADV" && s.payment === "cad" && s.bank === me.org.id) && <button onClick={() => setReplacing(d)} className="shrink-0 pe-5 text-[12.5px] font-medium text-accent-text">{tx("New version", "إصدار جديد")}</button>}
          </li>
        ))}
      </ul>
      <DocModal docId={view} st={me.st} me={me} onClose={() => setView(null)} />
      {replacing && <AddDocument key={replacing.id} s={s} me={me} open replace={replacing} onClose={() => setReplacing(null)} />}
    </Card>
  );
}

/**
 * The documents on the file others sent this party (docs/adr/0014), one card per sender: whoever sent it here (the
 * release that carried it), else whoever uploaded it. A bank also sees, under the importer, what it asked the importer
 * for: what is still out first.
 */
function ReleasedToYou({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx(), say = useSay();
  const [view, setView] = useState<string | null>(null);
  // the documents sent to this party, by the company that sent them (link-card.ts): the same for every company
  const card = releasedCard(me.st, s, me.org.id);
  if (!card) return null;
  return (
    <>
      {card.senders.map((g) => (
        <Card key={g.data.org} className="mt-6">
          <CardHeader title={say(g.title)} count={g.count || undefined} />
          <ul className="divide-y divide-line">
            {/* asked of the importer and not in yet */}
            {g.asked.map((x) => (
              <li key={x.data.item.key} className="px-5 py-3">
                <span className="block truncate text-[13px] font-medium">{say(x.name)}</span>
                <span className="block truncate text-[12px] text-muted">{say(x.line)}</span>
              </li>
            ))}
            {g.docs.map((x) => {
              const d = x.data.doc;
              return (
                <li key={d.id}>
                  <button onClick={() => setView(d.id)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{say(x.name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                      <span className="block truncate text-[12px] text-muted">{d.number && <><span className="ltr font-mono">{d.number}</span> · </>}{say(x.line)}</span>
                      {x.amendment && <span className="block text-[12px] text-muted">{say(x.amendment)}</span>}
                      {x.returned && <span className="block text-[12px] font-medium text-warn">{say(x.returned)}</span>}
                      {x.creditCopy && <span className="block text-[12px] text-muted">{say(x.creditCopy)}</span>}
                    </span>
                    <span className="text-[12.5px] font-medium text-accent-text">{tx("View", "عرض")}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      <DocModal docId={view} st={me.st} me={me} onClose={() => setView(null)} />
    </>
  );
}

/**
 * Dates the party on the link knows best: the supplier the ship date, the agent the arrival, the forwarder both.
 * Every deadline on the file moves with them, and everyone on it is told.
 */
function DatesUpdate({ s, me, ship, arrive }: { s: Shipment; me: Me; ship: boolean; arrive: boolean }) {
  const tx = useTx();
  const [etd, setEtd] = useState(kwDayOf(s.etd));
  const [eta, setEta] = useState(kwDayOf(s.eta));
  const [saved, setSaved] = useState(false);
  const changed = etd !== kwDayOf(s.etd) || eta !== kwDayOf(s.eta);
  const title = !s.etd && !s.eta ? tx("When does it ship and arrive?", "متى تُشحن وتصل؟") : ship && arrive ? tx("The dates changed?", "تغيّرت المواعيد؟") : ship ? tx("The ship date changed?", "تغيّر موعد الشحن؟") : tx("The arrival date changed?", "تغيّر موعد الوصول؟");
  // the dates the file has, as they stand (none said while none is known): a day passed reads as done, as the header says it
  const today = kwDay(useNow()), say = useSay();
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-[13.5px] font-semibold">{title}</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">{say(datesNowWords(s, { ship, arrive, today, saved }))}</p>
        </div>
        {ship && <div className="w-44"><label className="mb-1 block text-[12px] text-muted" htmlFor="d-ship">{tx("Ships", "الشحن")}</label><input id="d-ship" type="date" value={etd} onChange={(e) => { setEtd(e.target.value); setSaved(false); }} className={field} aria-label={tx("New ship date", "موعد الشحن الجديد")} /></div>}
        {arrive && <div className="w-44"><label className="mb-1 block text-[12px] text-muted" htmlFor="d-arrive">{tx("Arrives", "الوصول")}</label><input id="d-arrive" type="date" min={etd} value={eta} onChange={(e) => { setEta(e.target.value); setSaved(false); }} className={field} aria-label={tx("New arrival date", "موعد الوصول الجديد")} /></div>}
        <button disabled={!changed || (!!eta && !!etd && eta < etd)} onClick={() => {
          // a later sailing pushes the arrival back by the same days unless the arrival was changed too
          const shift = s.etd && s.eta && etd && eta === kwDay(s.eta) ? Math.round((new Date(etd).getTime() - new Date(kwDay(s.etd)).getTime()) / 86_400_000) : 0;
          const newEtd = etd ? onDay(s.etd, etd) : undefined, newEta = shift ? new Date(new Date(s.eta!).getTime() + shift * 86_400_000).toISOString() : eta ? onDay(s.eta, eta) : undefined;
          updateDates(me.actor, s.id, newEtd, newEta); setSaved(true);
        }} className={btn.secondary}>{tx("Update", "حدّثوا")}</button>
      </div>
    </div>
  );
}

/** The originals on paper (a paper bill's full set, the certificates an agency takes as originals): sent by courier
 * with its tracking number, or with the truck; through the banks, presenting them sends them. */
function OriginalsCard({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx(), say = useSay();
  const st = useSila();
  const [courier, setCourier] = useState("");
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  const [telex, setTelex] = useState(false);
  const owed = originalsFor(st, s, me.org.id), w = originalsCardWords(st, s, me.org.id);
  if (w?.telex) return <Card id="originals" className="mt-6 px-5 py-4"><h2 className="text-[13.5px] font-semibold">{say(w.title)}</h2><p className="mt-0.5 text-[12.5px] text-muted">{say(w.sent)}</p></Card>;
  if (!owed || !canSendOriginals(st, s, me.actor) || owed.how === "bank" || !w) return null;
  const sent = originalsSentBy(s, me.org.id);
  return (
    <Card id="originals" className="mt-6 px-5 py-4">
      {/* (unsent, the step above asks for them: here, the originals themselves and how they go) */}
      <h2 className="text-[13.5px] font-semibold">{say(w.title)}</h2>
      {sent ? <p className="mt-0.5 text-[12.5px] text-muted">{say(w.sent)}</p> : <>
        <p className="mt-0.5 text-[12.5px] text-muted">{say(w.how)}</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          {owed.how === "courier" && <div className="w-48"><label htmlFor="orig-courier" className={label}>{tx("Courier", "شركة البريد")}</label><input id="orig-courier" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={80} className={field} /></div>}
          <div className="w-48"><label htmlFor="orig-ref" className={label}>{owed.how === "courier" ? tx("Tracking number", "رقم التتبع") : tx("Truck or consignment note (optional)", "الشاحنة أو إشعار الشحن (اختياري)")}</label><input id="orig-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={80} className={field} /></div>
          <button disabled={owed.how === "courier" && !courier.trim()} onClick={() => { try { setErr(""); sendOriginals(me.actor, s.id, courier, ref); } catch (e) { setErr(problemText(e, tx)); } }} className={btn.primary}>{tx("Record sending them", "سجّلوا الإرسال")}</button>
        </div>
        {/* a paper bill no bank holds title through: surrendered at origin instead, the carrier releasing it by telex */}
        {owed.bills && canReleaseByTelex(st, s, me.actor) && (telex
          ? <div className="mt-3 flex flex-wrap items-end gap-3 border-t border-line pt-3">
              <div className="w-48"><label htmlFor="telex-ref" className={label}>{tx("Carrier's release reference (optional)", "مرجع إفراج الناقل (اختياري)")}</label><input id="telex-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={80} className={field} /></div>
              <button onClick={() => { try { setErr(""); releaseByTelex(me.actor, s.id, ref); } catch (e) { setErr(problemText(e, tx)); } }} className={btn.secondary}>{tx("Record the telex release", "سجّلوا الإفراج البرقي")}</button>
            </div>
          : <p className="mt-3 text-[12.5px] text-muted">{tx("Or surrender them at the carrier's office at origin. ", "أو سلّموها في مكتب الناقل في بلد الشحن. ")}<button onClick={() => setTelex(true)} className="font-medium text-accent-text">{tx("Released by telex", "إفراج برقي")}</button></p>)}
        {err && <p className="mt-2 text-[12.5px] text-bad">{err}</p>}
      </>}
    </Card>
  );
}

/** Messages about this shipment with the buyer, its broker, and anyone else on the file who wrote. */
function PartyMessages({ s, me, asker, talk }: { s: Shipment; me: Me; asker?: string; talk?: { org: string } | null }) {
  const { L } = useT();
  const tx = useTx();
  const mine = me.st.messages.filter((m) => m.shipment === s.id && (m.to === me.org.id || m.from === me.org.id));
  const wrote = [...mine].reverse().map((m) => (m.from === me.org.id ? m.to : m.from));
  // first whoever asked it here (the seller that named its bank, line or forwarder; the importer, else); a bank talks
  // with that customer alone, the others also with the buyer and its broker, and the seller with the forwarder it
  // booked the carriage through (C and D terms), which settle the booking between them
  const bank = me.org.kind === "bank";
  const sellers = s.forwarder ? [s.exporter, s.forwarder].filter((x) => x !== me.org.id && [s.exporter, s.forwarder].includes(me.org.id)) : [];
  const first = asker && me.st.orgs[asker] ? asker : s.importer;
  // (only those Sila takes a message to, policy.ts messageable: a company asked by its e-mail, whoever asked it; and
  // whoever wrote, whose conversation stays, closed where it has ended)
  const parties = [...new Set([...[first, ...(bank ? [] : [s.importer, ...(s.broker ? [s.broker] : []), ...sellers])].filter((id) => messageable(me.st, me.org.id, id, s)), ...wrote])].filter((id) => id !== me.org.id && me.st.orgs[id]);
  const latest = [...mine].reverse().find((m) => m.to === me.org.id && !m.read)?.from;
  const [with_, setWith] = useState(latest ?? first);
  // the party its step said to write to (taken when the step asks, not on every render)
  const [asked, setAsked] = useState(talk);
  if (talk !== asked) { setAsked(talk); if (talk && parties.includes(talk.org)) setWith(talk.org); }
  const unread = (org: string) => mine.filter((m) => m.from === org && m.to === me.org.id && !m.read).length;
  return (
    <Card id="messages" className="mt-6">
      <CardHeader title={tx("Messages", "الرسائل")} />
      {parties.length > 1 && (
        <div className="scroll-row flex gap-1.5 overflow-x-auto border-b border-line px-4 py-2.5">
          {parties.map((id) => (
            <button key={id} onClick={() => setWith(id)} aria-pressed={id === with_} className={cx("shrink-0 rounded-lg px-3 py-1.5 text-[13px]", id === with_ ? "bg-ice-100 font-semibold text-fg" : "text-muted hover:bg-surface-2")}>
              {L(me.st.orgs[id].short)}{unread(id) > 0 && <span className="ms-1.5 rounded-full bg-accent px-1.5 text-[12px] font-semibold text-accent-fg">{unread(id)}</span>}
            </button>
          ))}
        </div>
      )}
      <Thread me={me} other={with_} shipment={s.id} className="h-[420px]" />
    </Card>
  );
}

const TRANSPORT_TYPES: string[] = [...DOC_GROUPS.sea, ...DOC_GROUPS.air, ...DOC_GROUPS.road];

/** A card further down the page, brought into view once it has rendered. */
const goTo = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));

/** The issuer's way into the eBL, and where it stands: started, with the shipper, approved, or being amended. */
function BlAction({ s, href }: { s: Shipment; href: string }) {
  const tx = useTx();
  const state = s.bl?.state;
  if (state === "checking") return <span className="text-[12.5px] text-muted">{tx("With the shipper to check", "لدى الشاحن للمراجعة")}</span>;
  return <Link href={href} className={cx(btn.primary, "px-3 py-1.5")}><FilePen className="size-4" />{!s.bl ? tx("Issue the eBL in Sila", "أصدروا سند الشحن الإلكتروني في صلة")
    : s.bl.doc ? (state === "changes" ? tx("Make the change", "أجروا التعديل") : tx("Amend it", "عدّلوها"))
    : state === "approved" ? tx("Issue it", "أصدروها") : state === "changes" ? tx("Make the change", "أجروا التعديل") : tx("Continue", "تابعوا")}</Link>;
}

/** The shipper checks the draft eBL: approve it, or ask for a change. */
function DraftCheck({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const [change, setChange] = useState(false);
  const [note, setNote] = useState("");
  const w = draftCheckWords(me.st, s, me.org.id)!, say = useSay();
  return (
    <Card id="draft" className="mt-6 border-sea-300">
      <CardHeader title={say(w.title)} sub={tidy(say(w.sub))} />
      {w.differs.length > 0 && <ul className="space-y-1 border-b border-line bg-warn-soft px-5 py-3 text-[12.5px] text-warn">{w.differs.map((x) => <li key={x.en}>{say(x)}</li>)}</ul>}
      <div className="px-5 py-4"><BlPaper f={s.bl!} st={me.st} /></div>
      <div className="space-y-2 border-t border-line px-5 py-4">
        {change ? <>
          <label className={label} htmlFor="bl-change">{tx("What should change", "ما الذي يجب تعديله")}</label>
          <textarea id="bl-change" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={field} />
          <div className="flex flex-wrap gap-2"><button disabled={!note.trim()} onClick={() => answerBl(me.actor, s.id, false, note)} className={btn.primary}>{tx("Send to the issuer", "أرسلوا إلى المُصدِر")}</button><button onClick={() => setChange(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button></div>
        </> : <div className="flex flex-wrap gap-2">
          <button onClick={() => answerBl(me.actor, s.id, true)} className={btn.primary}><CircleCheck className="size-4" />{tx("Approve the draft", "اعتمدوا المسودة")}</button>
          <button onClick={() => setChange(true)} className={btn.secondary}>{tx("Ask for a change", "اطلبوا تعديلاً")}</button>
        </div>}
      </div>
    </Card>
  );
}

/**
 * How the goods travel, stated by the seller contracting the carriage or the forwarder issuing the transport document,
 * while that document is still to come: by sea on a paper bill, in containers or in bulk on a chartered vessel; by road,
 * under the truck's consignment note or one multimodal bill from origin.
 */
function CarriageLine({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const [err, setErr] = useState("");
  const sea = s.mode === "sea" && (s.billKind ?? "paper") === "paper";
  if (shipped(s) || (s.payment === "lc" && creditOf(me.st, s)) || (!sea && s.mode !== "land")) return null;
  const set = (c: { bulk?: boolean; multimodal?: boolean }) => { try { setErr(""); setCarriage(me.actor, s.id, c); } catch (e) { setErr(problemText(e, tx)); } };
  const [now, ask, then, next] = sea
    ? s.bulk ? [tx("In bulk on a chartered vessel, under a charter party bill of lading.", "سائبة على سفينة مستأجرة، بسند شحن صادر بموجب مشارطة إيجار."), tx("In containers after all?", "في حاويات بدلاً من ذلك؟"), "", { bulk: false }]
      : [tx("In containers.", "في حاويات."), tx("In bulk, on a chartered vessel?", "سائبة، على سفينة مستأجرة؟"), tx("The transport document becomes a charter party bill of lading, with a weight certificate in place of the packing list.", "يصبح مستند النقل سند شحن بموجب مشارطة إيجار، مع شهادة وزن بدلاً من قائمة التعبئة."), { bulk: true }]
    : s.multimodal ? [tx("Under one multimodal bill of lading from origin.", "بموجب سند شحن واحد متعدد الوسائط من بلد الشحن."), tx("The truck's consignment note instead?", "إشعار شحن الشاحنة بدلاً منها؟"), "", { multimodal: false }]
      : [tx("By road, under the truck's consignment note.", "براً، بموجب إشعار شحن الشاحنة."), tx("One multimodal bill of lading from origin?", "سند شحن واحد متعدد الوسائط من بلد الشحن؟"), tx("By sea to a GCC port and on by truck, on one bill in place of the road consignment note.", "بحراً إلى ميناء خليجي ثم بالشاحنة، بسند شحن واحد بدلاً من إشعار الشحن البري."), { multimodal: true }];
  return (
    <div id="carriage" className="mt-6 rounded-lg bg-ice-50 px-4 py-3 text-[12.5px]">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-muted">{now}</span>
        <button onClick={() => set(next as { bulk?: boolean; multimodal?: boolean })} className="font-medium text-accent-text">{ask}</button>
      </div>
      {then && <p className="mt-1 text-faint">{then}</p>}
      {err && <p className="mt-1 text-bad">{err}</p>}
    </div>
  );
}

/**
 * Who sends the transport document, one question: the shipping line (by sea, from its own link), the supplier's
 * forwarder, or the supplier itself with the row's Upload. Each moves the document to the party named.
 */
function WhoSends({ s, me, line, forwarder }: { s: Shipment; me: Me; line: boolean; forwarder: boolean }) {
  const { L } = useT();
  const tx = useTx();
  // (the lines that carry this way; none chosen until the supplier picks one)
  const lines = linesFor(me.st, s), issuer = issuerWords(s);
  const [who, setWho] = useState<"line" | "forwarder" | null>(null);
  const [f, setF] = useState({ line: "", name: "", email: "", country: s.origin.country });
  const named = who === "forwarder" || f.line === "__new";
  const ok = (who !== "line" || !!f.line) && (!named || (!!f.name.trim() && /\S+@\S+\.\S+/.test(f.email)));
  const send = () => who === "line"
    ? askLine(me.actor, s.id, f.line === "__new" ? { name: f.name.trim(), email: f.email.trim(), country: f.country } : f.line)
    : nameForwarder(me.actor, s.id, { name: f.name.trim(), email: f.email.trim(), country: f.country });
  const pick = (k: "line" | "forwarder", label: string) => (
    <button onClick={() => setWho(who === k ? null : k)} aria-pressed={who === k} className={cx("rounded-md px-2 py-0.5 font-medium", who === k ? "bg-white text-fg ring-1 ring-line" : "text-accent-text")}>{label}</button>
  );
  return (
    <div id="line" className="mt-2 rounded-lg bg-ice-50 px-3 py-2.5 text-[12.5px]">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span className="text-muted">{tx("Who sends it?", "من يرسله؟")}</span>
        {line && pick("line", L(issuer.who))}
        {forwarder && pick("forwarder", tx("Your forwarder", "وكيل شحنكم"))}
        {s.billKind !== "ebl" && <span className="text-faint">{tx("Or upload it yourselves.", "أو ارفعوه بأنفسكم.")}</span>}
      </div>
      {who && (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {who === "line" && (
            <select aria-label={L(issuer.list)} value={f.line} onChange={(e) => setF({ ...f, line: e.target.value })} className={cx(field, "sm:col-span-2")}>
              <option value="" disabled>{tx("Choose", "اختاروا")}</option>
              {lines.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
              <option value="__new">{L(issuer.other)}</option>
            </select>
          )}
          {named && <>
            <input aria-label={who === "line" ? L(issuer.name) : tx("Forwarder's company name", "اسم شركة وكيل الشحن")} placeholder={who === "line" ? L(issuer.name) : tx("Forwarder's company name", "اسم شركة وكيل الشحن")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} />
            <input aria-label={tx("Their e-mail", "بريدهم")} placeholder={tx("Their e-mail", "بريدهم")} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} />
          </>}
          <button disabled={!ok} onClick={send} className={cx(btn.primary, "sm:col-span-2")}>{s.billKind === "ebl" ? tx("Ask them to issue it in Sila", "اطلبوا منهم إصدارها في صلة") : tx("Ask them to send it", "اطلبوا منهم إرساله")}</button>
        </div>
      )}
    </div>
  );
}

/**
 * The eBL on a link: the supplier passes title on, to the buyer once paid or to the bank on a file paid through the
 * banks; a bank on the file passes it on or returns it under its own reference, and sees where it is meanwhile.
 */
function EblHeld({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  // the eBL itself, as issued: what its holder holds, with the holder's own acts on it (an amendment asked of its issuer)
  const [viewing, setViewing] = useState(false);
  const it = s.checklist.find((i) => isBill(i.type) && i.doc);
  const doc = it?.doc ? me.st.docs[it.doc] : undefined;
  if (!doc?.ebl) return null;
  const e = doc.ebl, org = me.org.id;
  // who holds it now and what this party does with it, from the rules core (bank-words.ts)
  const w = eblCardWords(me.st, s, doc, org);
  if (!w) return null;
  const name = (id: string) => L(me.st.orgs[id]?.short ?? { en: "", ar: "" });
  const held = e.holder === org && e.state === "active";
  // the holder asked this agent or line to take it back: for delivery, or for paper originals in its place
  const ask = e.state === "surrendering" ? e.ask : undefined;
  const askedMe = ask?.to === org;
  return (
    <Card id="ebl" className={cx("mt-6", (held || askedMe) && "border-sea-300")}>
      <CardHeader title={say(w.title)} sub={w.sub && say(w.sub)}
        action={<button onClick={() => setViewing(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("View the eBL", "اعرضوا سند الشحن")}</button>} />
      {held && <div className="px-5 py-4"><TitlePass s={s} doc={doc} me={me} /></div>}
      {askedMe && <div className="px-5 py-4"><SurrenderAnswer s={s} me={me} doc={doc} bare /></div>}
      {/* surrendered to this agent: the bill's particulars it issues the delivery order against */}
      {((e.state === "surrendered" && e.holder === org) || (askedMe && ask!.why === "delivery")) && (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 border-t border-line px-5 py-4 text-[12.5px] sm:grid-cols-2">
          {([
            [tx("eBL", "سند الشحن"), doc.number, true],
            [tx("Vessel and voyage", "السفينة والرحلة"), [doc.vessel, doc.voyage].filter(Boolean).join(" · "), true],
            [tx("Containers", "الحاويات"), doc.container ?? "", true],
            [tx("Packages · gross weight", "الطرود · الوزن القائم"), say(packagesWeight(doc)), false],
            [tx("Consignee", "المرسل إليه"), L(consigneeBox(me.st, doc) ?? { en: "", ar: "" }), false],
            [tx("Deliver to", "التسليم إلى"), name(s.importer), false],
          ] as [string, string, boolean][]).filter(([, v]) => !!v).map(([k, v, mono]) => (
            <div key={k}><dt className="text-muted">{k}</dt><dd className={cx("font-medium", mono && "ltr font-mono")}>{v}</dd></div>
          ))}
        </dl>
      )}
      <DocModal docId={viewing ? doc.id : null} st={me.st} me={me} onClose={() => setViewing(false)} />
    </Card>
  );
}

/** For the sender: what the document must show, who issues or stamps it, where, and a tip. */
function HowTo({ sheet }: { sheet: Sheet }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <div className="mt-2 space-y-2 rounded-xl bg-surface-2 px-3.5 py-3 text-[12.5px] leading-relaxed text-muted">
      {sheet.shows && <div><span className="font-medium text-fg">{tx("It must show", "يجب أن يتضمن")}</span><ul className="mt-1 space-y-0.5">{sheet.shows.map((x) => <li key={x.en} className="flex gap-2"><span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-faint" />{L(x)}</li>)}</ul></div>}
      <div><span className="font-medium text-fg">{tx("Who issues it", "من يصدره")}</span> · {L(sheet.who)}</div>
      {sheet.where && <div><span className="font-medium text-fg">{tx("Where", "أين")}</span> · {L(sheet.where)}</div>}
      {sheet.tip && <div>{L(sheet.tip)}</div>}
    </div>
  );
}
