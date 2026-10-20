"use client";
import { OwnChecks } from "@/components/sila/kyb";
import { SellerBankLine } from "@/components/sila/bank-space";
import { asksVerify, VerifyCompany } from "@/components/sila/verify-company";
import { AddDocument } from "@/components/sila/add-document";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { linkMustRegister } from "@/lib/live/state";
import { Loading, useLinkState } from "@/components/live";
import { Problem, problemText } from "@/components/live/auth";
import { useRouter } from "next/navigation";
import { chooseSeat, currentMe, signInUrl } from "@/lib/live/session";
import { ArrowLeft, BadgeCheck, ChevronDown, CircleCheck, FilePen, FileUp, Lock, Mail, Plus, Wrench } from "lucide-react";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { amendmentNote, FromTo, ItemBadge, laterText, rel, useNow, useTx } from "@/components/sila/bits";
import { submitBlockers } from "@/lib/sila/procedure";
import { permitsFirst } from "@/lib/sila/process";
import { canAcceptOrder, canDate, canDeclineOrder, canNameForwarder, canReplace, declinableAs, mustRegister } from "@/lib/sila/policy";
import { Thread } from "@/components/sila/messages";
import { SubmitModal } from "@/components/sila/submit";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { fmtDate, fmtNum, kwDay, kwDayOf } from "@/lib/format";
import { askedAgain, billOn, DOC_GROUPS, docOn, MILESTONE, MODE, sellerCarries, TRANSPORT_ITEMS } from "@/lib/sila/catalog";
import { availableFrom, collectingOf, deliveredAgainst, docOf, hasArrived, isLater, isOpen, orderOf, ruleNote } from "@/lib/sila/engine";
import { govName } from "@/lib/sila/law";
import { blPreference, sheetOn, sheetTo, type Sheet } from "@/lib/sila/guide";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Doc, Org, Shipment } from "@/lib/sila/types";
import { onDay } from "@/components/sila/sailing";
import { answerBl, answerOrder, askLine, claimAccount, declineRequest, nameForwarder, openedLink, sendOriginals, updateDates, useSila } from "@/lib/sila/store";
import { BlPaper } from "@/components/sila/bill";
import { originalsOwed, originalsWhat, paperCerts } from "@/lib/sila/originals";
import { TitlePass } from "@/components/sila/title-pass";
import { SurrenderAnswer } from "@/components/sila/surrender";
import { ComingToBank, PresentToBank } from "@/components/sila/bank-present";
import { AskImporterButton, CreditTerms } from "@/components/sila/credit-request";
import { AdvancePayment } from "@/components/sila/advance-payment";
import { AmendmentAnswer, CollectionSteps, CollectionTerms, DeclineAmendment, DeclineCredit, GoodsAtBank, PresentedToYou } from "@/components/sila/bank-acts";
import { refIn, advancePending, creditConfirmed, creditOf, examineBy, bankOpen, heldForAdvance, heldForProforma, presentationDue, proformaPending, nextActs, actName, adviceTotal } from "@/lib/sila/bank";
import { clock, inSandbox } from "@/lib/sila/env";
import { DocModal } from "@/components/sila/paper";
import { DOC } from "@/lib/sila/catalog";
import { bankRole, bankSpace, CUSTOMS, docsOn, viewFor } from "@/lib/sila/view";
import { HOME, useSession } from "@/lib/auth";
import { useT } from "@/components/i18n-provider";
import { arDocs, lowerFirst, owns, termsIn, tidy } from "@/lib/i18n";
import { DocHelp, TermHelp } from "@/components/sila/explain";
import { isHome } from "@/lib/sila/home";

/**
 * What a party is asked for on one file, and everything it does there: a supplier, a forwarder, a shipping agent or a
 * bank. On its request link (`app/request`) for a company not on Sila, which submits inside Sila from the one request it
 * was sent: the e-mail carried only the link, never a document (07 §5.4; CargoX's remote-signing pattern). In its own
 * account (`seat`) for a company that has one: the same screen, as the signed-in seat, and its old links lead there.
 */
export function PartyScreen({ token, seat }: { token: string; seat?: Me }) {
  const all = useSila();
  const router = useRouter();
  const session = useSession();
  const { L, lang } = useT();
  const tx = useTx();
  const [key, setKey] = useState<string | null>(null);
  const [how, setHow] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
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
          <LangToggle className="ms-auto rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-[980px] px-4 pb-16 pt-8 sm:px-8">{body}</div>
    </main>
  );

  if (LIVE && !link.ready && !link.failed) return <Loading />;
  if (mine) return <Loading />;
  // a suspended company acts on no file: said before any one file's state
  if (link.failed === "company_suspended") return frame(<Card><Empty icon="inbox" title={tx("Your company's account is suspended", "حساب شركتكم معلّق")} sub={tx("Write to sila.team.kw@gmail.com to reinstate it.", "راسلونا على sila.team.kw@gmail.com لإعادة تفعيله.")} /></Card>);
  if (link.failed === "file_cancelled") return frame(<Card><Empty icon="inbox" title={tx("This shipment was cancelled", "أُلغيت هذه الشحنة")} sub={tx("Nothing more is needed from you for it.", "لا شيء مطلوب منكم بعد الآن لهذه الشحنة.")} /></Card>);
  if (link.failed === "link_closed") return frame(<Card><Empty icon="inbox" title={tx("This link no longer works", "لم يعد هذا الرابط يعمل")} sub={tx("You are no longer on this shipment, or its exchange space has closed.", "لم تعودوا طرفاً في هذه الشحنة، أو أُغلقت مساحة التبادل.")} /></Card>);
  if (!req || !s || !org || !person) return frame(<Card><Empty icon="inbox" title={tx("This link is not valid", "هذا الرابط غير صالح")} sub={tx("It may have expired or already been used.", "ربما انتهت صلاحيته أو استُخدم.")} /></Card>);
  if (org.suspended) return frame(<Card><Empty icon="inbox" title={tx("Your company's account is suspended", "حساب شركتكم معلّق")} sub={tx(`${org.suspended.reason}. Contact Sila to reinstate it.`, `${org.suspended.reason}. تواصلوا مع صلة لإعادة تفعيله.`)} /></Card>);
  if (s.cancelled) return frame(<Card><Empty icon="inbox" title={tx(`${L(st.orgs[s.importer].short)} cancelled this shipment`, `ألغت ${L(st.orgs[s.importer].short)} هذه الشحنة`)} sub={tx(`${L(s.cancelled.reason)}. Nothing more is needed from you for it.`, `${L(s.cancelled.reason)}. لا شيء مطلوب منكم بعد الآن لهذه الشحنة.`)} /></Card>);
  // not signed in: the company's account, where this file is
  if (inAccount && session === null) return frame(
    <Card><Empty icon="inbox" title={tx(`${L(org.short)} works in its Sila account`, `تعمل ${L(org.short)} من حسابها في صلة`)} sub={tx(`Sign in to open ${s.id} there.`, `سجّلوا الدخول لفتح ${s.id} هناك.`)}
      action={<a href={signInUrl({ to: `/request/?t=${encodeURIComponent(token)}`, lang })} className={btn.primary}>{tx("Sign in", "تسجيل الدخول")}</a>} /></Card>);
  const me: Me = seat ? { ...seat, st } : { ws: "trade", org, person, actor: { org: org.id, person: person.id }, admin: true, licensed: false, st };
  // a bank: the importer's exchange space with it, open until it closes
  const bank = org.kind === "bank";
  const space = bank ? bankSpace(st, s, org.id) : undefined;
  // a bank's page leads with where it stands: a set presented to it to decide on (by when, under a credit), the sets
  // that go through it, or its part on the file
  const due = bank ? (st.bankSets ?? []).find((x) => x.shipment === s.id && x.to === org.id && bankOpen(s, x, st.bankSets)) : undefined;
  const dueBy = due && s.payment === "lc" ? examineBy(due) : undefined;
  // under a credit, once the bank has decided: what it recorded, and what follows (the importer's settlement, then the
  // documents released to it)
  const decided = due && s.payment === "lc" && !nextActs(s, due, st.bankSets).some((k) => k === "complying" || k === "discrepant") ? due.acts?.at(-1) : undefined;
  const ref = bank ? creditOf(st, s)?.ref : undefined;
  // its part done under a credit: the set it took up and its last act on it (the documents released to the importer)
  const closed = bank && s.payment === "lc" && s.bank === org.id && s.bankSettled && !due
    ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === org.id && x.acts?.length).sort((a, b) => (a.presentedAt ?? "").localeCompare(b.presentedAt ?? "")).at(-1) : undefined;
  const closedAct = closed?.acts?.at(-1);
  const seller = L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" }), buyer = L(st.orgs[s.importer]?.short ?? { en: "", ar: "" });
  // the importer's own bank on a credit: the credit asked of it (to issue), or issued; and what it asked the importer for
  // that isn't in yet
  const credit = bank && s.payment === "lc" && s.bank === org.id ? s.checklist.find((i) => i.type === "LC" && i.owner === org.id) : undefined;
  const pf = credit ? docOf(st, s, "PROFORMA") : undefined;
  const asksOut = bank ? s.checklist.filter((i) => i.askedBy === org.id && isOpen(i)) : [];
  const waitingFor = asksOut.length ? tx(` Waiting for ${buyer}: ${asksOut.map((i) => lowerFirst(docOn(s, i.type).en)).join(", ")}.`, ` بانتظار ${buyer}: ${asksOut.map((i) => docOn(s, i.type).ar).join("، ")}.`) : "";
  const issued = credit?.doc ? st.docs[credit.doc] : undefined;
  // the collecting bank's page is its step list, which says where the collection stands
  const collecting = bank && s.payment === "cad" && s.bank === org.id;
  const bankLead = !bank || collecting ? "" : due && decided
    ? `${tx(`${owns(seller)} ${due.docs.length} documents${ref ? ` under ${ref}` : ""}: ${lowerFirst(actName(s, decided.kind, due.acts).en)}.`, `مستندات ${seller} (${arDocs(due.docs.length)})${ref ? ` بموجب ${ref}` : ""}: ${actName(s, decided.kind, due.acts).ar}.`)} ${decided.kind === "discrepant"
      ? tx(`${buyer} answers whether it waives the discrepancies; the decision on the documents stays yours.`, `تجيب ${buyer} إن كانت تتنازل عن أوجه عدم المطابقة، ويبقى القرار في المستندات لكم.`)
      : due.drawee?.pay
      ? tx(`${buyer} marked your request settled on ${fmtDate(due.drawee.on ?? due.drawee.at, "en")}: release the documents to it.`, `علّمت ${buyer} طلبكم مسوّى في ${fmtDate(due.drawee.on ?? due.drawee.at, "ar")}: أفرجوا عن المستندات إليها.`)
      : due.advice ? tx(`${buyer} settles your request for ${adviceTotal(due.advice)}${due.advice.payBy ? ` by ${fmtDate(due.advice.payBy, "en")}` : ""}.`, `تسوّي ${buyer} طلبكم بمبلغ ${adviceTotal(due.advice)}${due.advice.payBy ? ` بحلول ${fmtDate(due.advice.payBy, "ar")}` : ""}.`)
      : tx(`Send ${buyer} your request for payment.`, `أرسلوا إلى ${buyer} طلبكم للسداد.`)}`
    : due
    ? tx(`${seller} presented ${due.docs.length} documents${ref ? ` under ${ref}` : ""}${dueBy ? `: examine them by ${fmtDate(dueBy, "en")}` : ""}.`, `قدّمت ${seller} ${arDocs(due.docs.length)}${ref ? ` بموجب ${ref}` : ""}${dueBy ? `: افحصوها بحلول ${fmtDate(dueBy, "ar")}` : ""}.`)
    : closed && closedAct
    ? tx(`${owns(seller)} ${closed.docs.length} documents${ref ? ` under ${ref}` : ""}: ${lowerFirst(actName(s, closedAct.kind, closed.acts).en)}, ${fmtDate(closedAct.at, "en")}${closedAct.ref ? ` (${closedAct.ref})` : ""}. Your part on this file is done.`,
      `مستندات ${seller} (${arDocs(closed.docs.length)})${ref ? ` بموجب ${ref}` : ""}: ${actName(s, closedAct.kind, closed.acts).ar}، ${fmtDate(closedAct.at, "ar")}${closedAct.ref ? ` (${closedAct.ref})` : ""}. انتهى دوركم في هذا الملف.`)
    : org.id === s.sellerBank && org.id !== s.bank
    ? tx(`${seller} presents its documents through you${ref ? ` under ${ref}` : ""}.`, `تقدّم ${seller} مستنداتها عبركم${ref ? ` بموجب ${ref}` : ""}.`)
    // asked to issue: by whom, when, for how much and for whom; then what is still out, or the choice before it
    : credit && isOpen(credit) ? `${tx(`${buyer} asked you${space ? ` on ${fmtDate(space.at, "en")}` : ""} to issue a letter of credit${pf?.total !== undefined ? ` for ${pf.currency ?? s.currency} ${fmtNum(pf.total, "en")}` : ""} in favour of ${seller}.`,
        `طلبت ${buyer}${space ? ` في ${fmtDate(space.at, "ar")}` : ""} أن تُصدروا اعتماداً مستندياً${pf?.total !== undefined ? ` بمبلغ ${pf.currency ?? s.currency} ${fmtNum(pf.total, "ar")}` : ""} لصالح ${seller}.`)}${waitingFor || tx(" Issue it here, or ask for documents first.", " أصدروه هنا، أو اطلبوا مستندات أولاً.")}`
    : credit ? `${tx(`You issued ${ref ?? "the credit"}${issued ? ` on ${fmtDate(issued.at, "en")}` : ""}. ${owns(seller)} documents under it come here as they come in, and are presented with the last.`, `أصدرتم ${ref ?? "الاعتماد"}${issued ? ` في ${fmtDate(issued.at, "ar")}` : ""}. وتصل مستندات ${seller} بموجبه إلى هنا عند ورودها، وتُقدَّم مع آخرها.`)}${waitingFor}`
    : s.payment === "cad" ? tx(`${owns(seller)} documents for collection come here as they come in, and go for collection with the last.`, `تصل مستندات ${seller} للتحصيل إلى هنا عند ورودها، وتُرسل للتحصيل مع آخرها.`) : "";
  // the bank's page is named for the customer and what it runs for it
  const bankTitle = !bank ? "" : org.id === s.bank && s.payment === "lc" ? tx(`${owns(buyer)} letter of credit`, `الاعتماد المستندي لـ${buyer}`)
    : org.id === s.bank && s.payment === "cad" ? tx(`${owns(buyer)} documentary collection`, `التحصيل المستندي لـ${buyer}`)
    : tx(`Shared with you by ${L(st.orgs[space?.from ?? s.importer].short)}`, `مشاركة معكم من ${L(st.orgs[space?.from ?? s.importer].short)}`);
  // a bank the goods are consigned to still releases them after its space closed
  // and a bank holding the file's eBL still passes it on
  const holdsEbl = docsOn(s).some((id) => st.docs[id]?.ebl?.state === "active" && st.docs[id].ebl!.holder === org.id);
  if (bank && !space && !holdsEbl && !(s.bankHold?.bank === org.id && !s.bankHold.released)) return frame(<Card><Empty icon="inbox" title={tx("This space is closed", "هذه المساحة مغلقة")} sub={tx(`${L(st.orgs[s.importer].short)} can send you the file again.`, `يمكن لـ${L(st.orgs[s.importer].short)} إرسال الملف إليكم مجدداً.`)} /></Card>);
  // everything this party owes on the file, including what the checklist added after the request went out
  // (under a credit, the seller's documents follow it: until it counts, only the proforma the importer applies with)
  const creditWait = org.id === s.exporter && s.payment === "lc" && !creditConfirmed(st, s);
  // the import permits the buyer applies for with the proforma, before it asks its bank for the credit
  const permitsEn = permitsFirst(s).map((i) => docOn(s, i.type).en.replace(/^./, (c) => c.toLowerCase())).join(" and "), permitsAr = permitsFirst(s).map((i) => docOn(s, i.type).ar).join(" و");
  // (paid in advance, likewise: until the money reaches the seller, only what comes before the order)
  const payWait = advancePending(s) && s.checklist.some((i) => i.owner === org.id && heldForAdvance(s, i));
  // (by collection or on open account, the proforma first: the rest once it is in)
  const dealWait = proformaPending(s) && s.checklist.some((i) => i.owner === org.id && heldForProforma(s, i));
  const items = s.checklist.filter((i) => i.owner === org.id && (!creditWait || i.type === "PROFORMA") && !heldForAdvance(s, i) && !heldForProforma(s, i));
  const left = items.filter(isOpen).length;
  // the seller under a credit or a collection, everything sent: presenting to the bank is what comes next
  // the bill of lading (another party's to issue) comes first: it is the set's title document
  const billOut = s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && isOpen(i));
  // the file's transport document, by its mode and the bill's form
  const transportName = s.checklist.find((i) => TRANSPORT_TYPES.includes(i.type))?.label ?? DOC.BL.name;
  const presentFirst = org.id === s.exporter && !left && items.length > 0 && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad") && !billOut;
  const mySet = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.org === org.id && !!x.to && !x.replacedBy).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];
  const presented = !!mySet;
  // all in, and held on Sila's pre-check before going to the bank: the seller decides
  const heldAtBank = presentFirst && !presented && !!presentationDue(st, s, new Date(clock()).toISOString())?.held.length;
  // what the bank last recorded on it (honoured, refused, paid): the seller hears the outcome in the same line
  // returned for correction, of what is left: those are fixes, not uploads
  const fixes = items.filter((i) => isOpen(i) && i.state === "needs_correction").length;
  // most documents still to send are due the same day (the supplier's, before shipping): that day is said once, above
  // them, and only a document due another day says its own
  const counts = new Map<string, number>();
  for (const i of items) if (isOpen(i) && i.dueAt && i.addedBy !== "credit") counts.set(i.dueAt, (counts.get(i.dueAt) ?? 0) + 1);
  const oneDue = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1])[0]?.[0];
  const from = st.orgs[req.from];
  // the shipping agent: its arrival notice when the ship is due, then the delivery order once it can issue it
  // a forwarder that also handles arrival owes the transport document first
  const issuing = org.id === s.agent && !items.some((i) => TRANSPORT_TYPES.includes(i.type) && isOpen(i));
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  // the ship date moves until the goods are loaded: the forwarder's, and the supplier's unless the buyer's forwarder
  // books the carriage (E and F terms), when the supplier only hands the goods over; the forwarder and the agent move the arrival
  const canShip = (org.id === s.forwarder || (org.id === s.exporter && (!s.forwarder || sellerCarries(s.incoterm)))) && !s.checklist.some((i) => TRANSPORT_ITEMS.includes(i.type) && !!i.doc);
  // the seller who booked the carriage itself (C and D terms, no forwarder) holds the carrier's schedule
  const canArrive = org.id === s.forwarder || org.id === s.agent || (org.id === s.exporter && !s.forwarder && sellerCarries(s.incoterm));
  // an eBL is issued in Sila, by the line or by the forwarder for its house bill; a paper bill or a sea waybill is
  // uploaded as the line or forwarder issued it; a bill issued in Sila is amended there
  const issuesEbl = s.billKind === "ebl" && org.id !== s.exporter && (org.kind === "carrier" || org.profile === "forwarder");
  const amendsBl = org.id !== s.exporter && s.bl?.issuer === org.id && !!s.bl.doc;
  // the supplier names the shipping line, which sends the bill of lading from its own link
  const asksLine = (it: ChecklistItem) => (it.type === "BL" || it.type === "EBL") && org.id === s.exporter && it.owner === org.id;
  // what refuses sending an item (the file cancelled), and what is usually done first: its date, or what the procedure
  // still has open (procedure.ts), said beside it. The party may send it now all the same; the file records what was open
  const holds = (it: ChecklistItem) => submitBlockers(st, s, { org: org.id, person: person.id }, it).filter((x) => x.code !== "already_in");
  const refused = (it: ChecklistItem) => holds(it).find((x) => !x.flag);
  const usually = (it: ChecklistItem) => {
    if (isLater(it, s, now)) { const from = availableFrom(it, s); return from ? tx(`Usually from ${fmtDate(from, "en")}`, `عادةً من ${fmtDate(from, "ar")}`) : laterText(it, s, st, lang); }
    // (what a bank asked the importer for and is still out is said once, at the top)
    const first = holds(it).find((x) => x.flag && x.code !== "asks_open");
    return first ? L(first.reason) : "";
  };

  // the file's eBL passes through this party: it registers before it issues, holds or passes the eBL (policy:
  // mustRegister, decided on the whole file, which this party's own view of it doesn't show); its documents it sends now
  // (a collecting bank registers for the eBL once it has taken the collection on: until then it may still decline it)
  const register = seat || (s.payment === "cad" && org.id === s.bank && collectingOf(s)?.answer !== "accepted") ? false : LIVE ? linkMustRegister() : mustRegister(all, s, org.id);

  return frame(
    <fieldset disabled={LIVE && preview} className="m-0 min-w-0 border-0 p-0">
      <div className="rise">
        {elsewhere && (session?.ws === "trade" || session?.ws === "broker") && (
          <Link href={`${HOME[session.ws!]}${session.ws === "trade" ? "shipment" : "file"}/?id=${s.id}`} className="mb-4 flex items-center gap-2 rounded-lg border border-line bg-surface-solid px-3 py-2 text-[13px] text-muted hover:text-fg">
            <ArrowLeft className="size-4 rtl:-scale-x-100" />{preview ? tx(`This is the page ${L(org.short)} sees. Back to ${s.id}`, `هذه الصفحة التي يراها ${L(org.short)}. العودة إلى ${s.id}`)
              : tx(`You are acting as ${L(org.short)}, recorded under your name. Back to ${s.id}`, `تعمل بصفة ${L(org.short)}، ويُسجَّل ذلك باسمك. العودة إلى ${s.id}`)}
          </Link>
        )}
        {!seat && <div className="mb-1 flex items-center gap-1.5 text-[13px] text-muted"><Lock className="size-3.5" />{tx(`Secure link for ${L(org.short)}`, `رابط آمن لـ${L(org.short)}`)}</div>}
        <h1 className="title text-[24px] text-fg sm:text-[28px]">{bank ? bankTitle : issuing ? tx("The delivery order", "إذن التسليم") : tx(`Documents for ${L(from?.short ?? st.orgs[s.importer].short)}`, `مستندات لـ${L(from?.short ?? st.orgs[s.importer].short)}`)}</h1>
        <p className={cx("mt-2 max-w-2xl text-[14px] leading-relaxed text-muted", collecting && "hidden")}>
          {bank ? <>{bankLead}{space?.until && !bankRole(s, org.id) ? ` ${tx(`Open until ${fmtDate(space.until, "en")}.`, `مفتوحة حتى ${fmtDate(space.until, "ar")}.`)}` : ""}{(s.payment === "lc" || s.payment === "cad") && <TermHelp term={s.payment === "lc" ? "lc" : "collection"} className="ms-1" />}</>
            : issuing ? (!left ? tx(`The delivery order is in the file. ${L(st.orgs[s.importer].short)} and its broker take it from here.`, `إذن التسليم في الملف. وتتابع ${L(st.orgs[s.importer].short)} ومخلّصها من هنا.`)
              : s.eta && hasArrived(s) ? tx(`The goods arrived on ${fmtDate(s.eta, "en")}. Upload the delivery order once your charges are settled, against ${deliveredAgainst(s, st).en}.`, `وصلت البضاعة في ${fmtDate(s.eta, "ar")}. ارفعوا إذن التسليم بعد تسوية رسومكم، مقابل ${deliveredAgainst(s, st).ar}.`)
              : tx(`When the goods arrive, upload the delivery order once your charges are settled, against ${deliveredAgainst(s, st).en}.`, `عند وصول البضاعة ارفعوا إذن التسليم بعد تسوية رسومكم، مقابل ${deliveredAgainst(s, st).ar}.`))
            // the deal first: the seller's proforma, then the rest
            : dealWait && org.id !== s.exporter ? tx(`${L(st.orgs[s.exporter]?.short ?? { en: "The supplier", ar: "المورد" })}'s proforma invoice comes first. You are then asked here for the transport document.`, `تأتي الفاتورة المبدئية من ${L(st.orgs[s.exporter]?.short ?? { en: "The supplier", ar: "المورد" })} أولاً، ثم يُطلب منكم هنا مستند النقل.`)
            : dealWait ? (s.payment === "cad"
              ? tx(`${L(from?.short ?? { en: "", ar: "" })} needs your proforma invoice first: the goods, the price, the Incoterm and the payment term, documents through its bank. Your shipping documents and your collection instruction are asked here once it is in.`, `تحتاج ${L(from?.short ?? { en: "", ar: "" })} فاتورتكم المبدئية أولاً: البضاعة والسعر وشرط التسليم وشرط الدفع، والمستندات عبر بنكها. وتُطلب هنا مستندات الشحن وتعليمات التحصيل بعد ورودها.`)
              : tx(`${L(from?.short ?? { en: "", ar: "" })} needs your proforma invoice first: the goods, the price, the Incoterm and the payment term. Your shipping documents are asked here once it is in.`, `تحتاج ${L(from?.short ?? { en: "", ar: "" })} فاتورتكم المبدئية أولاً: البضاعة والسعر وشرط التسليم وشرط الدفع. وتُطلب هنا مستندات الشحن بعد ورودها.`))
            // all in: where things stand, and under the banks what comes next
            : payWait && !left ? (org.id === s.exporter
              // (the payment card below says what to do)
              ? (s.checklist.some((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc)
                ? tx(`${L(st.orgs[s.importer].short)} paid against your proforma invoice, through its bank.`, `دفعت ${L(st.orgs[s.importer].short)} بموجب فاتورتكم المبدئية عبر بنكها.`)
                : tx(`Your proforma invoice is in. ${L(st.orgs[s.importer].short)} pays against it, through its bank.`, `فاتورتكم المبدئية مقدّمة، وتدفع ${L(st.orgs[s.importer].short)} بموجبها عبر بنكها.`))
              : tx(`${L(st.orgs[s.exporter]?.short ?? { en: "The supplier", ar: "المورد" })} makes and ships once ${owns(L(st.orgs[s.importer].short))} payment reaches it. You are then asked here for the transport document.`, `تجهّز ${L(st.orgs[s.exporter]?.short ?? { en: "The supplier", ar: "المورد" })} البضاعة وتشحنها بعد وصول دفعة ${L(st.orgs[s.importer].short)} إليها، ثم يُطلب منكم هنا مستند النقل.`))
            : payWait && org.id === s.exporter ? tx(`${L(from?.short ?? { en: "", ar: "" })} pays in advance against your proforma invoice. Your shipping documents are asked here once the money reaches your account.`, `تدفع ${L(from?.short ?? { en: "", ar: "" })} مقدّماً بموجب فاتورتكم المبدئية، وتُطلب مستندات الشحن هنا بعد وصول المبلغ إلى حسابكم.`)
            : creditWait && !left ? (permitsEn
              ? tx(`${L(st.orgs[s.importer].short)} applies for the ${permitsEn} with your proforma invoice, then to its bank for the letter of credit. Once the credit is in, you are asked here for your documents under it.`, `تطلب ${L(st.orgs[s.importer].short)} ${permitsAr} بفاتورتكم المبدئية، ثم تتقدّم إلى بنكها لفتح الاعتماد المستندي. بعد ورود الاعتماد تُطلب منكم هنا مستنداتكم بموجبه.`)
              : tx(`${L(st.orgs[s.importer].short)} applies to its bank for the letter of credit with your proforma invoice. Once the credit is in, you are asked here for your documents under it.`, `تتقدّم ${L(st.orgs[s.importer].short)} إلى بنكها لفتح الاعتماد المستندي بفاتورتكم المبدئية. بعد ورود الاعتماد تُطلب منكم هنا مستنداتكم بموجبه.`))
            : creditWait && items.length === 1 ? (permitsEn
              ? tx(`${L(from?.short ?? { en: "", ar: "" })} needs your proforma invoice to apply for the ${permitsEn}, then to its bank for the letter of credit. Your other documents are asked here once the credit is in.`, `تحتاج ${L(from?.short ?? { en: "", ar: "" })} فاتورتكم المبدئية لطلب ${permitsAr}، ثم لتتقدّم إلى بنكها بطلب فتح الاعتماد المستندي. وتُطلب مستنداتكم الأخرى هنا بعد ورود الاعتماد.`)
              : tx(`${L(from?.short ?? { en: "", ar: "" })} needs your proforma invoice to apply to its bank for the letter of credit. Your other documents are asked here once the credit is in.`, `تحتاج ${L(from?.short ?? { en: "", ar: "" })} فاتورتكم المبدئية لتتقدّم إلى بنكها بطلب فتح الاعتماد المستندي. وتُطلب مستنداتكم الأخرى هنا بعد ورود الاعتماد.`))
            : items.length > 0 && !left ? (presentFirst && presented
              ? `${!mySet.received && !mySet.acts?.length && !mySet.originalsSent && s.docs.some((id) => !!st.docs[id]?.ebl) && !paperCerts(st, mySet.docs).length ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file, and the documents are with the bank: they count as received once the eBL reaches it.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف، والمستندات لدى البنك: وتُعدّ مستلمة حين تصله البوليصة الإلكترونية.`)
                : !mySet.received && !mySet.acts?.length && !mySet.originalsSent ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file, and the documents are with the bank as scans: send it the originals.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف، والمستندات لدى البنك صوراً: أرسل إليه الأصول.`) : tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file, and the documents are presented to the bank.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف، وقُدّمت المستندات إلى البنك.`)}`
              // (what the bank recorded shows once, on the presentation's card below)
              : presentFirst && heldAtBank
              ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file. Sila's check found something before presenting the documents to the bank: see below.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف. وجد فحص صلة ما يستدعي المراجعة قبل تقديم المستندات إلى البنك: انظروا أدناه.`)
              : presentFirst && s.payment === "cad" && s.bank && !s.collectionTerms && collectingOf(s)?.answer === "accepted"
              ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file. Give ${L(st.orgs[s.bank]?.short ?? { en: "the bank", ar: "البنك" })} your collection instruction: your documents go for collection with it.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف. أعطِ ${L(st.orgs[s.bank]?.short ?? { en: "the bank", ar: "البنك" })} تعليمات التحصيل: تُرسل مستنداتك للتحصيل معها.`)
              : presentFirst
              ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file.${s.bank ? " The documents for the bank are below." : ` They go to ${owns(L(st.orgs[s.importer].short))} bank once it names it.`}`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف.${s.bank ? " مستندات البنك أدناه." : ` وتُرسل إلى بنك ${L(st.orgs[s.importer].short)} بعد أن يسمّيه.`}`)
              : org.id === s.exporter && billOut && (s.payment === "lc" || s.payment === "cad")
              ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file. Once the ${lowerFirst(transportName.en)} is issued, the documents go to the bank.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف. بعد إصدار ${transportName.ar} تُرسل المستندات إلى البنك.`)
              : tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف.`))
            // what is asked, and how many, is the card below
            : ""}
        </p>
      </div>

      {register && <AccountCard org={org} token={token} />}
      <Card className="mt-6 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <div className="ltr text-start font-mono text-[12px] text-faint">{s.id}{s.refs.invoice ? ` · ${s.refs.invoice}` : ""}</div>
            <div className="text-[15px] font-semibold">{L(s.goods)}</div>
            <FromTo s={s} st={st} self={org.id} />
            {org.id === s.exporter && orderOf(s)?.answer === "accepted" && <div className="mt-1 text-[12.5px] text-muted">{orderOf(s)!.sent
              ? tx(`Order taken on with your first document · ${fmtDate(orderOf(s)!.at, "en")}`, `قُبل الطلب بأول مستند أرسلتموه · ${fmtDate(orderOf(s)!.at, "ar")}`)
              : tx(`You accepted the order · ${fmtDate(orderOf(s)!.at, "en")}`, `قبلتم الطلب · ${fmtDate(orderOf(s)!.at, "ar")}`)}</div>}
          </div>
          <div className="text-[12.5px] sm:text-end"><div className="font-medium">{s.eta ? tx(`Arrives ${fmtDate(s.eta, "en")}`, `الوصول ${fmtDate(s.eta, "ar")}`) : s.etd ? (kwDay(s.etd) <= kwDay(now) ? tx(`Shipped ${fmtDate(s.etd, "en")}`, `شُحنت ${fmtDate(s.etd, "ar")}`) : tx(`Ships ${fmtDate(s.etd, "en")}`, `الشحن ${fmtDate(s.etd, "ar")}`)) : tx("Not booked yet", "لم تُحجز بعد")}</div><div className="text-muted">{L(MODE[s.mode])}{s.eta ? ` · ${rel(s.eta, lang)}` : ""}</div></div>
        </div>
      </Card>

      {org.id === s.exporter && <OrderAnswer s={s} me={me} />}
      {bank && !collecting && <ComingToBank s={s} me={me} />}
      {collecting ? <CollectionSteps s={s} me={me} token={seat ? undefined : token} /> : bank && <PresentedToYou s={s} me={me} token={seat ? undefined : token} />}
      {/* the goods consigned to the bank: released after the documents, never before them on the page */}
      {bank && <GoodsAtBank s={s} me={me} />}
      {/* the shipper checks the draft eBL before it is issued */}
      {s.bl?.shipper === org.id && s.bl.state === "checking" && <DraftCheck s={s} me={me} />}
      {/* the shipper answered the draft: where it stands until the eBL is issued */}
      {s.bl?.shipper === org.id && !s.bl.doc && (s.bl.state === "changes" || s.bl.state === "approved") && (
        <Card className="mt-6 px-5 py-4 text-[13.5px]">
          <div className="font-semibold text-fg">{s.bl.state === "changes" ? tx(`You asked for a change to the draft ${billOn(s).en}`, `طلبتم تعديلاً على مسودة ${billOn(s).ar}`) : tx(`You approved the draft ${billOn(s).en}`, `اعتمدتم مسودة ${billOn(s).ar}`)}</div>
          <p className="mt-0.5 text-muted">{s.bl.state === "changes" ? tx(`${L(st.orgs[s.bl.issuer]?.short ?? { en: "The issuer", ar: "المُصدِر" })} sends a new draft for you to check.`, `يرسل ${L(st.orgs[s.bl.issuer]?.short ?? { en: "المُصدِر", ar: "المُصدِر" })} مسودة جديدة لتراجعوها.`) : tx(`${L(st.orgs[s.bl.issuer]?.short ?? { en: "The issuer", ar: "المُصدِر" })} issues it next.`, `يصدرها ${L(st.orgs[s.bl.issuer]?.short ?? { en: "المُصدِر", ar: "المُصدِر" })} تالياً.`)}</p>
        </Card>
      )}
      {/* the line or forwarder it named: issues the eBL in Sila, or sends a paper bill or sea waybill as it issued it */}
      {org.id === s.exporter && !(s.bl && !s.bl.doc && s.bl.state !== "draft") && blItem && isOpen(blItem) && blItem.owner !== org.id && (
        <Card className="mt-6 px-5 py-4 text-[13.5px]">
          <div className="font-semibold text-fg">{L(docOn(s, "BL"))}</div>
          <p className="mt-0.5 text-muted">{s.billKind === "ebl"
            ? tx(`${L(st.orgs[blItem.owner]?.short ?? { en: "The line", ar: "الخط" })} issues it in Sila. Its draft comes here for you to check first.`, `يصدرها ${L(st.orgs[blItem.owner]?.short ?? { en: "The line", ar: "الخط" })} في صلة، وتصل مسودتها إلى هنا لتراجعوها أولاً.`)
            : tx(`${L(st.orgs[blItem.owner]?.short ?? { en: "The line", ar: "الخط" })} sends it.`, `يرسلها ${L(st.orgs[blItem.owner]?.short ?? { en: "The line", ar: "الخط" })}.`)}</p>
          {/* an eBL passes to the bank the seller presents through: named ahead, so Sila can verify it before then */}
          {s.billKind === "ebl" && <div className="mt-2"><SellerBankLine s={s} me={me} /></div>}
        </Card>
      )}
      <EblHeld s={s} me={me} />
      {/* Sila couldn't verify the company: what to correct comes before anything else */}
      {org.kyb?.refused && <VerifyCompany me={me} className="mt-6" onLink />}
      {org.id === s.exporter && <AmendmentAnswer s={s} me={me} />}
      {/* paid in advance: the seller confirms the money reached it, then ships */}
      {org.id === s.exporter && <AdvancePayment s={s} me={me} />}
      {presentFirst && <PresentToBank s={s} me={me} token={seat ? undefined : token} className="mt-6" />}
      {(!bank || items.length > 0) && <Card className="mt-6">
        <CardHeader title={bank ? tx(`Asked of you by ${L(st.orgs[space?.from ?? s.importer].short)}`, `المطلوب منكم من ${L(st.orgs[space?.from ?? s.importer].short)}`) : tx("Asked of you", "المطلوب منكم")} sub={bank ? undefined : left ? (oneDue && !fixes ? tx(`${left} of ${items.length} still to upload · due ${fmtDate(oneDue, "en")} (${rel(oneDue, "en")})`, `${left} من ${items.length} بانتظار الرفع · الموعد ${fmtDate(oneDue, "ar")} (${rel(oneDue, "ar")})`) : (fixes === left ? tx(`${fixes} to correct`, `${fixes} للتصحيح`) : fixes ? tx(`${left - fixes} of ${items.length} still to send, ${fixes} to correct`, `${left - fixes} من ${items.length} بانتظار الإرسال، و${fixes} للتصحيح`) : tx(`${left} of ${items.length} still to upload`, `${left} من ${items.length} بانتظار الرفع`))) : tx("All submitted", "قُدّمت كلها")}  action={bank ? <AskImporterButton s={s} me={me} /> : <button onClick={() => setAdding(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Add a document", "إضافة مستند")}</button>} />
        <ul className="divide-y divide-line">
          {items.map((it) => {
            const rule = st.rules.find((r) => r.id === it.rule);
            // a document in that customs or an agency asked for again, amended or replaced: its new row carries the status
            const correcting = (x: typeof it) => !x.question && !isOpen(x) && s.checklist.some((y) => y.question && y.type === x.type && isOpen(y));
            // who asked, named in full: a supplier abroad doesn't know the initials
            const askedBy = (x: typeof it) => { const o = st.orgs[s.customs.questions.find((q) => q.id === x.question)?.org ?? CUSTOMS]; return o ? govName(o) : undefined; };
            return (
              <li key={it.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="flex items-center gap-1 text-[14px] font-semibold">{L(it.label)}<DocHelp type={it.type} s={s} /></div>
                  {/* sent: when; still to send: when it's due, once the dates that set it are known */}
                  <div className="mt-0.5 text-[12px] text-muted">{!isOpen(it) && it.doc && st.docs[it.doc] ? (st.docs[it.doc].addedFor === org.id
                      // the importer or its broker added it, as it had it from this party outside Sila
                      ? tx(`Added by ${L(st.orgs[st.docs[it.doc].submittedBy]?.short ?? { en: "", ar: "" })} ${fmtDate(st.docs[it.doc].at, "en")}, as received outside Sila`, `أضافه ${L(st.orgs[st.docs[it.doc].submittedBy]?.short ?? { en: "", ar: "" })} في ${fmtDate(st.docs[it.doc].at, "ar")} كما استلمه خارج صلة`)
                      : <>{tx(`Sent ${fmtDate(st.docs[it.doc].at, "en")}${st.docs[it.doc].number ? ` · ${st.docs[it.doc].number}` : ""}`, `أُرسل ${fmtDate(st.docs[it.doc].at, "ar")}${st.docs[it.doc].number ? ` · ${st.docs[it.doc].number}` : ""}`)}{amendmentNote(st.docs[it.doc]) && ` · ${L(amendmentNote(st.docs[it.doc])!)}`}</>)
                    // one the letter of credit calls for: presented to the bank, by the last day to present
                    : it.addedBy === "credit" ? <>{tx(`For the letter of credit ${creditOf(st, s)?.ref ?? ""}`, `للاعتماد المستندي ${creditOf(st, s)?.ref ?? ""}`)}{it.dueAt ? tx(` · present by ${fmtDate(it.dueAt, "en")} (${rel(it.dueAt, "en")})`, ` · يُقدَّم بحلول ${fmtDate(it.dueAt, "ar")} (${rel(it.dueAt, "ar")})`) : ""}</>
                    // asked of a bank: when, not the importer's own milestone
                    : bank && space && isOpen(it) ? tx(`Asked ${fmtDate(space.at, "en")}`, `طُلب ${fmtDate(space.at, "ar")}`)
                    : oneDue && it.dueAt === oneDue ? null
                    : <>{L(MILESTONE[it.due].label)}{it.dueAt ? ` · ${fmtDate(it.dueAt, lang)} (${rel(it.dueAt, lang)})` : ""}</>}</div>
                  {/* what the document must show and how to get it, on demand */}
                  {isOpen(it) && (rule || sheetOn(st, s, it.type)) && (
                    <>
                      <button onClick={() => setHow(how === it.key ? null : it.key)} aria-expanded={how === it.key} className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
                        {tx("What it needs", "ما يحتاجه")}<ChevronDown className={cx("size-3.5 transition", how === it.key && "rotate-180")} />
                      </button>
                      {how === it.key && <>
                        {rule && !sheetOn(st, s, it.type)?.shows && <p className="mt-1.5 text-[12.5px] text-muted">{L(ruleNote(rule, s))}</p>}
                        {it.type === "BL" && blPreference(s) && <p className="mt-1 text-[12.5px] font-medium text-sea-600">{L(blPreference(s)!)}</p>}
                        {sheetTo(st, s, it.type, it.owner) && <HowTo sheet={sheetTo(st, s, it.type, it.owner)!} />}
                      </>}
                    </>
                  )}
                  {(it.type === "BL" || it.type === "EBL") && isOpen(it) && s.billKind === "ebl" && <div className="mt-2"><SellerBankLine s={s} me={me} /></div>}
                  {isOpen(it) && TRANSPORT_TYPES.includes(it.type) && (asksLine(it) || canNameForwarder(s, me.actor)) && <WhoSends s={s} me={me} line={asksLine(it)} forwarder={canNameForwarder(s, me.actor)} />}
                  {it.amendAsked && <div className="mt-2 flex items-start gap-2 rounded-lg bg-mark-soft px-3 py-2 text-[12.5px] text-mark"><Wrench className="mt-px size-3.5 shrink-0" /><span>{L(it.amendAsked.reason)}</span></div>}
                  {it.reason && (it.state === "needs_correction" || (it.addedBy === "customs" && isOpen(it))) && <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", it.addedBy === "customs" ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}><Wrench className="mt-px size-3.5 shrink-0" /><span>{it.question && askedBy(it) && <span className="font-medium">{tx(`Asked by the ${L(askedBy(it)!)}: `, `بطلب من ${L(askedBy(it)!)}: `)}</span>}{L(it.reason)}</span></div>}
                </div>
                {/* an amended or replacement copy asked for: its own row carries the status */}
                {correcting(it)
                  ? <span className="text-[12px] text-muted">{L(askedAgain(it.type))}</span>
                  : isOpen(it) && <ItemBadge it={it} quiet />}
                {/* the line or forwarder issues an eBL in Sila, and amends there a bill it issued in Sila */}
                {(it.type === "BL" || it.type === "EBL") && isOpen(it) && (issuesEbl || amendsBl) ? <BlAction s={s} href={seat ? `/trade/bl/?id=${encodeURIComponent(s.id)}` : `/request/bl/?t=${token}`} />
                  : isOpen(it) && refused(it) ? <span className="text-[12.5px] text-muted">{L(refused(it)!.reason)}</span>
                  : isOpen(it) ? <span className="flex flex-wrap items-center justify-end gap-2">
                    {usually(it) && <span className="text-[12.5px] text-muted">{usually(it)}</span>}
                    {it.type === "LC" && bank && <DeclineCredit s={s} me={me} />}
                    <button onClick={() => setKey(it.key)} className={cx(usually(it) ? btn.secondary : btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{it.state === "needs_correction" ? tx("Fix", "تصحيح") : tx("Upload", "رفع")}</button>
                  </span>
                  // the credit's bank amends the credit it issued: a new version, accepted or rejected by the beneficiary
                  : it.type === "LC" && bank && it.owner === org.id ? <span className="flex flex-wrap items-center justify-end gap-2"><DeclineAmendment s={s} me={me} itemKey={it.key} /><button onClick={() => setKey(it.key)} className={cx(it.amendAsked ? btn.primary : btn.secondary, "px-3 py-1.5")}><FileUp className="size-4" />{tx("Send an amendment", "أرسلوا تعديلاً")}</button></span>
                  // refused, or returned, by the bank under the credit, or held by Sila's check before it: a corrected version
                  : s.payment === "lc" && it.doc && !submitBlockers(st, s, { org: org.id, person: person.id }, it).some((x) => !x.flag) ? <button onClick={() => setKey(it.key)} className={cx(btn.secondary, "px-3 py-1.5")}><FileUp className="size-4" />{tx("Send a corrected version", "أرسلوا نسخة مصحّحة")}</button>
                  : !correcting(it) && <CircleCheck className="size-5 text-ok" />}
              </li>
            );
          })}
          {/* what the supplier handed to its forwarder: who sends it now, and when it came in */}
          {org.id === s.exporter && s.forwarder && sellerCarries(s.incoterm) && s.checklist.filter((i) => i.owner === s.forwarder && !i.question).map((it) => {
            const fwd = L(st.orgs[s.forwarder!]?.short ?? { en: "", ar: "" }), d = it.doc ? st.docs[it.doc] : undefined;
            return (
              <li key={it.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="text-[14px] font-semibold">{L(it.label)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{d
                    ? tx(`Sent by ${fwd} ${fmtDate(d.at, "en")}${d.number ? ` · ${d.number}` : ""}`, `أرسله ${fwd} في ${fmtDate(d.at, "ar")}${d.number ? ` · ${d.number}` : ""}`)
                    : tx(`Asked of your forwarder, ${fwd}`, `مطلوب من وكيل الشحن ${fwd}`)}</div>
                </div>
                {d && !isOpen(it) && <CircleCheck className="size-5 text-ok" />}
              </li>
            );
          })}
        </ul>
      </Card>}


      {/* the credit asked for, as the file states it, until it is in */}
      {bank && <CreditTerms s={s} me={me} />}

      {/* the dates it books, below what it is asked for: the upload comes first */}
      {(canShip || canArrive) && canDate(s, { org: org.id, person: person.id }) && <Card className="mt-6 px-5 py-4"><DatesUpdate key={`${s.etd}|${s.eta}`} s={s} me={me} ship={canShip} arrive={canArrive} /></Card>}
      {/* a forwarder, line or agent that can't take on what it is asked for says so, with its reason */}
      <DeclineAsked s={s} me={me} />

      {/* anything else the party adds to the file itself: a pro-forma, a weight or analysis certificate, a covering letter */}
      <AddDocument s={s} me={me} open={adding} onClose={() => setAdding(false)} />
      <OriginalsCard s={s} me={me} />
      <CollectionTerms s={s} me={me} />
      <SentByYou s={s} me={me} />
      {/* one card for the company's setup: verification first; once it's given, the account it may work from instead */}
      {!org.kyb?.refused && <VerifyCompany me={me} className="mt-6" onLink footer={!org.member && !register && org.kyb?.given ? <AccountLine org={org} token={token} /> : undefined} />}
      <ReleasedToYou s={s} me={me} />
      {org.id === s.exporter && !presentFirst && <PresentToBank s={s} me={me} token={seat ? undefined : token} className="mt-6" />}
      <PartyMessages s={s} me={me} asker={req.from} />
      {/* in the account (a seat) the company changes its own details; on a link it signs in to do it */}
      {/* (while it is being verified, the verification card above says where it stands: one card, not two) */}
      {org.member && !asksVerify(me.st, org) && <OwnChecks me={me} onLink={!seat} />}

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
function DeclineAsked({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState("");
  const as = declinableAs(s, me.org.id);
  if (!as) return null;
  const namer = as === "line" || (as === "forwarder" && sellerCarries(s.incoterm)) ? s.exporter : s.importer;
  const them = L(me.st.orgs[namer]?.short ?? { en: "", ar: "" });
  const title = as === "forwarder" ? tx("Decline the booking", "اعتذروا عن الحجز") : as === "line" ? tx(`Decline the ${billOn(s).en}`, `اعتذروا عن ${billOn(s).ar}`) : tx("Decline the delivery order", "اعتذروا عن إذن التسليم");
  const body = as === "forwarder" ? tx(`If you can't take this shipment on, decline it and say why: ${them} names another forwarder.`, `إن لم تتمكنوا من تولّي هذه الشحنة فاعتذروا عنها واذكروا السبب، وتسمّي ${them} وكيل شحن آخر.`)
    : as === "line" ? tx(`If you don't carry these goods, decline and say why: ${them} names the line that does.`, `إن لم تكونوا ناقل هذه البضاعة فاعتذروا واذكروا السبب، وتسمّي ${them} الخط الذي ينقلها.`)
    : tx(`If you don't act for the carrier of these goods, decline and say why: ${them} asks the agent that does.`, `إن لم تكونوا وكلاء ناقل هذه البضاعة فاعتذروا واذكروا السبب، وتطلبه ${them} من الوكيل المعني.`);
  return (
    <Card className="mt-6 px-5 py-4">
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 text-[13px] text-muted">{body}</p>
          <button onClick={() => setOpen(true)} className={cx(btn.secondary, "shrink-0 px-3 py-1.5")}>{title}</button>
        </div>
      ) : (
        <div className="space-y-2">
          <label className={label} htmlFor="asked-why">{tx(`Why you decline it (${them} reads this)`, `سبب الاعتذار (تقرؤه ${them})`)}</label>
          <textarea id="asked-why" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={500} className={field} />
          <div className="flex flex-wrap gap-2">
            <button disabled={!why.trim()} onClick={() => declineRequest(me.actor, s.id, why.trim())} className={btn.danger}>{title}</button>
            <button onClick={() => { setOpen(false); setWhy(""); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
    </Card>
  );
}

/**
 * The supplier's answer to the order on its file: it accepts it (its documents below follow), or declines it with the
 * reason the importer reads. Once accepted it is one line on the file's summary; declined, the file is no longer its.
 */
function OrderAnswer({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [declining, setDeclining] = useState(false);
  const [why, setWhy] = useState("");
  const answer = orderOf(s);
  const buyer = L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" });
  if (answer?.answer === "declined") return (
    <Card className="mt-6 px-5 py-4 text-[13.5px]">
      <div className="font-semibold">{tx("You declined this order", "اعتذرتم عن هذا الطلب")}</div>
      <p className="mt-0.5 text-muted">{answer.reason} · {fmtDate(answer.at, lang)}</p>
    </Card>
  );
  if (!canAcceptOrder(s, me.actor)) return null;
  return (
    <Card className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`Accept ${owns(buyer)} order`, `اقبلوا طلب ${buyer}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx(`${buyer} ordered ${L(s.goods)} from you, ${termsIn(s.incoterm, "en")}. Accept it and send your documents below, or decline it and say why.`,
        `طلبت ${buyer} منكم ${L(s.goods)}، ${termsIn(s.incoterm, "ar")}. اقبلوه وأرسلوا مستنداتكم أدناه، أو اعتذروا عنه واذكروا السبب.`)}</p>
      {!declining ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => answerOrder(me.actor, s.id, true)} className={btn.primary}>{tx("Accept the order", "اقبلوا الطلب")}</button>
          {canDeclineOrder(s, me.actor) && <button onClick={() => setDeclining(true)} className={btn.secondary}>{tx("Decline it", "اعتذروا عنه")}</button>}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <label className={label} htmlFor="order-why">{tx(`Why you decline it (${buyer} reads this)`, `سبب الاعتذار (تقرؤه ${buyer})`)}</label>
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

/** Asking for the account: Sila e-mails the company's contact the link that sets the password (routes/auth.ts, claim). */
function useClaim(org: Org, token: string) {
  const tx = useTx();
  const [claimed, setClaimed] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const claim = async (name: string) => {
    if (!LIVE) { claimAccount(org.id, name); setClaimed(true); return; }
    setProblem(null);
    try { await api("POST", "/api/auth/claim", { link: token, name }); setClaimed(true); }
    catch (e) { setProblem(problemText(e, tx)); }
  };
  return { claimed, problem, claim };
}

/** Once claimed: where the account stands. */
function Claimed({ org }: { org: Org }) {
  const tx = useTx();
  return LIVE
    ? <div className="flex items-start gap-3"><Mail className="size-6 shrink-0 text-sea-500" /><div><div className="text-[14px] font-semibold">{tx("Check your e-mail", "تحققوا من بريدكم")}</div><p className="mt-1 text-[12.5px] text-muted">{tx(`Sila sent a link to ${org.email} to set the account's password. It works for 7 days.`, `أرسلت صلة رابطاً إلى ${org.email} لتعيين كلمة مرور الحساب، وهو صالح لمدة 7 أيام.`)}</p></div></div>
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
  const { claimed, problem, claim } = useClaim(org, token);
  if (claimed) return <Claimed org={org} />;
  return (
    <div className="text-[13px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="min-w-0"><span className="font-medium">{tx("Work from an account (optional)", "اعملوا من حساب (اختياري)")}</span>
          <span className="block text-[12.5px] text-muted">{org.kind === "bank" ? tx("Every file you're named on, in one place.", "كل ملف سُمّيتم فيه في مكان واحد.") : tx("Every file you're named on, in one place, instead of a link for each.", "كل ملف سُمّيتم فيه في مكان واحد، بدل رابط لكل منها.")}</span></span>
        {!open && <button onClick={() => setOpen(true)} className={cx(btn.secondary, "shrink-0 px-3 py-1.5 text-[12.5px]")}>{tx("Create my account", "أنشئ حسابي")}</button>}
      </div>
      {open && <div className="mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1"><label htmlFor="acc-name" className={label}>{tx("Your name", "اسمكم")}</label><input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} className={field} /></div>
        <button disabled={!name.trim()} onClick={() => claim(name)} className={btn.primary}>{tx("Create my account", "أنشئ حسابي")}</button>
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
  const { claimed, problem, claim } = useClaim(org, token);
  return (
    <Card className="mt-6 border-sea-300 p-6">
      {claimed ? <Claimed org={org} /> : (
        <>
          <h2 className="text-[15px] font-semibold">{tx("Register for the electronic bill of lading", "سجّلوا لبوليصة الشحن الإلكترونية")}</h2>
          <p className="mt-1 text-[12.5px] text-muted">{tx("This shipment's bill of lading is electronic (an eBL): it is issued, held and passed only between companies registered on Sila. Send your documents here now; register before you issue, hold or pass the eBL.", "بوليصة شحن هذه الشحنة إلكترونية: لا تُصدر ولا تُحاز ولا تنتقل إلا بين شركات مسجّلة في صلة. أرسلوا مستنداتكم هنا الآن، وسجّلوا قبل أن تصدروا البوليصة أو تحوزوها أو تنقلوها.")}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div><label className={label}>{tx("Company", "الشركة")}</label><input readOnly aria-label={tx("Company", "الشركة")} value={L(org.name)} className={cx(field, "bg-surface-2")} /></div>
            <div><label className={label}>{tx("E-mail", "البريد")}</label><input readOnly aria-label={tx("E-mail", "البريد")} value={org.email} className={cx(field, "ltr bg-surface-2")} /></div>
            <div><label className={label}>{tx("Your name", "اسمكم")}</label><input value={name} onChange={(e) => setName(e.target.value)} aria-label={tx("Your name", "اسمكم")} className={field} /></div>
          </div>
          {LIVE && <div className="mt-3"><Problem text={problem} /></div>}
          <button disabled={!name.trim()} onClick={() => claim(name)} className={cx(btn.primary, "mt-4")}>{tx("Register", "سجّلوا")}</button>
        </>
      )}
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
            {canReplace(me.st, s, me.actor, d) && <button onClick={() => setReplacing(d)} className="shrink-0 pe-5 text-[12.5px] font-medium text-accent-text">{tx("New version", "إصدار جديد")}</button>}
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
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  // a document set presented to this bank, or through it, lists its own documents
  const presented = new Set((me.st.bankSets ?? []).filter((x) => x.shipment === s.id && (x.to === me.org.id || x.via === me.org.id)).flatMap((x) => x.docs));
  // an eBL this party is on has its own card (EblHeld): it isn't something the importer sent
  const all = s.docs.map((id) => me.st.docs[id]).filter((d) => d && d.submittedBy !== me.org.id && d.issuer !== me.org.id && !presented.has(d.id) && !d.ebl);
  // each document at its latest version released to this party: one replaced since isn't listed
  const docs = all.filter((d) => !all.some((x) => x.supersedes === d.id)).sort((a, b) => b.at.localeCompare(a.at));
  // who sent it here, and when
  const sent = (d: Doc) => {
    const r = (s.releases ?? []).filter((x) => x.to.includes(me.org.id) && x.docs.includes(d.id)).sort((a, b) => a.at.localeCompare(b.at))[0];
    return r ? { org: r.org, at: r.at } : { org: d.submittedBy, at: d.at };
  };
  const asks = me.org.kind === "bank" ? s.checklist.filter((i) => i.askedBy === me.org.id && isOpen(i)) : [];
  const senders = [...new Set([...(asks.length ? [s.importer] : []), ...docs.map((d) => sent(d).org)])].filter((o) => me.st.orgs[o]);
  if (!senders.length) return null;
  const name = (o: string) => L(me.st.orgs[o]?.short ?? { en: "", ar: "" });
  return (
    <>
      {senders.map((o) => {
        const mine = docs.filter((d) => sent(d).org === o);
        const out = o === s.importer ? asks : [];
        return (
          <Card key={o} className="mt-6">
            <CardHeader title={tx(`From ${name(o)}`, `من ${name(o)}`)} count={mine.length || undefined} />
            <ul className="divide-y divide-line">
              {/* asked of the importer and not in yet */}
              {out.map((i) => (
                <li key={i.key} className="px-5 py-3">
                  <span className="block truncate text-[13px] font-medium">{L(docOn(s, i.type))}</span>
                  <span className="block truncate text-[12px] text-muted">{i.askedAt ? tx(`You asked ${fmtDate(i.askedAt, "en")}`, `طلبتموه ${fmtDate(i.askedAt, "ar")}`) : tx("You asked for it", "طلبتموه")}</span>
                </li>
              ))}
              {mine.map((d) => {
                const at = sent(d).at;
                // issued by another company than the one that sent it here (a supplier's pro-forma the importer sent on)
                const by = d.issuer && d.issuer !== o && me.st.orgs[d.issuer] ? name(d.issuer) : undefined;
                return (
                  <li key={d.id}>
                    <button onClick={() => setView(d.id)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">{L(docOn(s, d.type))}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                        <span className="block truncate text-[12px] text-muted">{d.number && <><span className="ltr font-mono">{d.number}</span> · </>}{by ? tx(`issued by ${by} · `, `أصدرتها ${by} · `) : ""}{fmtDate(at, lang)}</span>
                        {d.type === "LC" && amendmentNote(d) && <span className="block text-[12px] text-muted">{L(amendmentNote(d, me.org.id === s.exporter)!)}</span>}
                        {/* sent back to its sender for correction: this copy is the one being put right */}
                        {s.checklist.some((i) => i.doc === d.id && i.state === "needs_correction") && <span className="block text-[12px] font-medium text-warn">{tx(`Returned to ${name(d.submittedBy)} for correction`, `أُعيد إلى ${name(d.submittedBy)} للتصحيح`)}</span>}
                        {/* the credit, to its beneficiary: a copy for reference; the operative one is what its own bank advised (UCP 600, Art. 9) */}
                        {d.type === "LC" && me.org.kind !== "bank" && <span className="block text-[12px] text-muted">{tx(`Copy from ${L(me.st.orgs[d.submittedBy]?.short ?? { en: "the issuing bank", ar: "البنك المصدر" })} for reference; the credit your bank advised is the operative one.`, `نسخة من ${L(me.st.orgs[d.submittedBy]?.short ?? { en: "", ar: "البنك المصدر" })} للاطلاع؛ والاعتماد الذي أبلغكم به بنككم هو المعتمد.`)}</span>}
                      </span>
                      <span className="text-[12.5px] font-medium text-accent-text">{tx("View", "عرض")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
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
  // the dates the file has, as they stand (none said while none is known)
  const en = [ship && s.etd ? `ships ${fmtDate(s.etd, "en")}` : "", arrive && s.eta ? `arrives ${fmtDate(s.eta, "en")}` : ""].filter(Boolean).join(", ");
  const ar = [ship && s.etd ? `الشحن ${fmtDate(s.etd, "ar")}` : "", arrive && s.eta ? `الوصول ${fmtDate(s.eta, "ar")}` : ""].filter(Boolean).join("، ");
  const now = en ? tx(`${en.charAt(0).toUpperCase()}${en.slice(1)}.`, `${ar}.`) : "";
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-[13.5px] font-semibold">{title}</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">{saved ? tx(`Saved. ${now}`, `حُفظ. ${now}`) : now}</p>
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
  const tx = useTx();
  const { L } = useT();
  const st = useSila();
  const [courier, setCourier] = useState("");
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  const owed = originalsOwed(st, s);
  if (!owed || owed.from !== me.org.id || owed.how === "bank") return null;
  const what = originalsWhat(s, owed), sent = s.originalsSent, to = L(st.orgs[owed.to]?.short ?? { en: "", ar: "" });
  return (
    <Card id="originals" className="mt-6 px-5 py-4">
      <h2 className="text-[13.5px] font-semibold">{tx(`Send the originals to ${to}`, `أرسل الأصول إلى ${to}`)}</h2>
      {sent ? <p className="mt-0.5 text-[12.5px] text-muted">{tx(`Sent${sent.courier ? ` by ${sent.courier}` : ""}${sent.ref ? `${refIn(sent.ref)}` : ""} on ${fmtDate(sent.at, "en")}.`, `أُرسلت${sent.courier ? ` عبر ${sent.courier}` : ""}${sent.ref ? `${refIn(sent.ref)}` : ""} في ${fmtDate(sent.at, "ar")}.`)}</p> : <>
        <p className="mt-0.5 text-[12.5px] text-muted">{tx(`${what.en.charAt(0).toUpperCase()}${what.en.slice(1)}${owed.how === "truck" ? ", with the truck." : ", by courier."}`, `${what.ar}${owed.how === "truck" ? "، مع الشاحنة." : "، بالبريد السريع."}`)}</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          {owed.how === "courier" && <div className="w-48"><label htmlFor="orig-courier" className={label}>{tx("Courier", "شركة البريد")}</label><input id="orig-courier" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={80} className={field} /></div>}
          <div className="w-48"><label htmlFor="orig-ref" className={label}>{owed.how === "courier" ? tx("Tracking number", "رقم التتبع") : tx("Truck or consignment note (optional)", "الشاحنة أو إشعار الشحن (اختياري)")}</label><input id="orig-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={80} className={field} /></div>
          <button disabled={owed.how === "courier" && !courier.trim()} onClick={() => { try { setErr(""); sendOriginals(me.actor, s.id, courier, ref); } catch (e) { setErr(problemText(e, tx)); } }} className={btn.primary}>{tx("Record sending them", "سجّل الإرسال")}</button>
        </div>
        {err && <p className="mt-2 text-[12.5px] text-bad">{err}</p>}
      </>}
    </Card>
  );
}

/** Messages about this shipment with the buyer, its broker, and anyone else on the file who wrote. */
function PartyMessages({ s, me, asker }: { s: Shipment; me: Me; asker?: string }) {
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
  const parties = [...new Set([first, ...(bank ? [] : [s.importer, ...(s.broker ? [s.broker] : []), ...sellers]), ...wrote])].filter((id) => id !== me.org.id && me.st.orgs[id]);
  const latest = [...mine].reverse().find((m) => m.to === me.org.id && !m.read)?.from;
  const [with_, setWith] = useState(latest ?? first);
  const unread = (org: string) => mine.filter((m) => m.from === org && m.to === me.org.id && !m.read).length;
  return (
    <Card className="mt-6">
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

/** The issuer's way into the eBL, and where it stands: started, with the shipper, approved, or being amended. */
function BlAction({ s, href }: { s: Shipment; href: string }) {
  const tx = useTx();
  const state = s.bl?.state;
  if (state === "checking") return <span className="text-[12.5px] text-muted">{tx("With the shipper to check", "لدى الشاحن للمراجعة")}</span>;
  return <Link href={href} className={cx(btn.primary, "px-3 py-1.5")}><FilePen className="size-4" />{!s.bl ? tx("Issue the eBL in Sila", "أصدروا البوليصة الإلكترونية في صلة")
    : s.bl.doc ? (state === "changes" ? tx("Make the change", "أجروا التعديل") : tx("Amend it", "عدّلوها"))
    : state === "approved" ? tx("Issue it", "أصدروها") : state === "changes" ? tx("Make the change", "أجروا التعديل") : tx("Continue", "تابعوا")}</Link>;
}

/** The shipper checks the draft eBL: approve it, or ask for a change. */
function DraftCheck({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [change, setChange] = useState(false);
  const [note, setNote] = useState("");
  const issuer = L(me.st.orgs[s.bl!.issuer]?.short ?? { en: "", ar: "" });
  // the draft's packages and gross weight against what the shipper's own packing list and invoice state, where they differ
  const bill = { packages: s.bl!.goods.reduce((n, g) => n + (g.packages || 0), 0), grossKg: s.bl!.goods.reduce((n, g) => n + (g.grossKg || 0), 0) };
  const own = (["PL", "INV"] as const).map((t) => docOf(me.st, s, t)).filter((d): d is NonNullable<typeof d> => !!d && (d.addedFor ?? d.submittedBy) === me.org.id);
  const sum = (d: (typeof own)[number], k: "packages" | "grossKg") => d[k] || (d.lines ?? []).reduce((n, l) => n + (l[k] || 0), 0);
  const differs = own.flatMap((d) => (["packages", "grossKg"] as const).filter((k) => sum(d, k) > 0 && bill[k] > 0 && Math.abs(sum(d, k) - bill[k]) > (k === "grossKg" ? 0.5 : 0))
    .map((k) => tx(`Your ${docOn(s, d.type, "short").en.toLowerCase()} ${d.number} states ${sum(d, k).toLocaleString("en-GB")} ${k === "packages" ? "packages" : "kg gross"}; the draft states ${bill[k].toLocaleString("en-GB")}.`,
      `${docOn(s, d.type, "short").ar} ${d.number} لديكم يذكر ${sum(d, k).toLocaleString("en-GB")} ${k === "packages" ? "طرداً" : "كغ إجمالي"}، والمسودة تذكر ${bill[k].toLocaleString("en-GB")}.`)));
  return (
    <Card className="mt-6 border-sea-300">
      <CardHeader title={tx(`Check the draft ${billOn(s).en}`, `راجعوا مسودة ${billOn(s).ar}`)} sub={tidy(tx(`From ${issuer}. Check the names, the goods, the weights and the marks before it's issued.`, `من ${issuer}. راجعوا الأسماء والبضاعة والأوزان والعلامات قبل إصدارها.`))} />
      {differs.length > 0 && <ul className="space-y-1 border-b border-line bg-warn-soft px-5 py-3 text-[12.5px] text-warn">{differs.map((x) => <li key={x}>{x}</li>)}</ul>}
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
 * Who sends the transport document, one question: the shipping line (by sea, from its own link), the supplier's
 * forwarder, or the supplier itself with the row's Upload. Each moves the document to the party named.
 */
function WhoSends({ s, me, line, forwarder }: { s: Shipment; me: Me; line: boolean; forwarder: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const lines = Object.values(me.st.orgs).filter((o) => o.kind === "carrier" && !o.removed && !isHome(o.country));
  const [who, setWho] = useState<"line" | "forwarder" | null>(null);
  const [f, setF] = useState({ line: lines[0]?.id ?? "__new", name: "", email: "", country: s.origin.country });
  const named = who === "forwarder" || f.line === "__new";
  const ok = !named || (!!f.name.trim() && /\S+@\S+\.\S+/.test(f.email));
  const send = () => who === "line"
    ? askLine(me.actor, s.id, f.line === "__new" ? { name: f.name.trim(), email: f.email.trim(), country: f.country } : f.line)
    : nameForwarder(me.actor, s.id, { name: f.name.trim(), email: f.email.trim(), country: f.country });
  const pick = (k: "line" | "forwarder", label: string) => (
    <button onClick={() => setWho(who === k ? null : k)} aria-pressed={who === k} className={cx("rounded-md px-2 py-0.5 font-medium", who === k ? "bg-white text-fg ring-1 ring-line" : "text-accent-text")}>{label}</button>
  );
  return (
    <div className="mt-2 rounded-lg bg-ice-50 px-3 py-2.5 text-[12.5px]">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span className="text-muted">{tx("Who sends it?", "من يرسله؟")}</span>
        {line && pick("line", tx("The shipping line", "الخط الملاحي"))}
        {forwarder && pick("forwarder", tx("Your forwarder", "وكيل شحنكم"))}
        {s.billKind !== "ebl" && <span className="text-faint">{tx("Or upload it yourselves.", "أو ارفعوه بأنفسكم.")}</span>}
      </div>
      {who && (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {who === "line" && (
            <select aria-label={tx("Shipping line", "الخط الملاحي")} value={f.line} onChange={(e) => setF({ ...f, line: e.target.value })} className={cx(field, "sm:col-span-2")}>
              {lines.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
              <option value="__new">{tx("Another line", "خط آخر")}</option>
            </select>
          )}
          {named && <>
            <input aria-label={who === "line" ? tx("Line's name", "اسم الخط") : tx("Forwarder's company name", "اسم شركة وكيل الشحن")} placeholder={who === "line" ? tx("Line's name", "اسم الخط") : tx("Forwarder's company name", "اسم شركة وكيل الشحن")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} />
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
  const { L, lang } = useT();
  const tx = useTx();
  const it = s.checklist.find((i) => (i.type === "BL" || i.type === "EBL") && i.doc);
  const doc = it?.doc ? me.st.docs[it.doc] : undefined;
  if (!doc?.ebl) return null;
  const e = doc.ebl, org = me.org.id;
  const bank = me.org.kind === "bank";
  const named = [s.sellerBank, s.bank, s.bankHold?.bank].includes(org);
  if (org !== s.exporter && !named && !e.steps.some((x) => x.to === org || x.by === org)) return null;
  const name = (id: string) => L(me.st.orgs[id]?.short ?? { en: "", ar: "" });
  const held = e.holder === org && e.state === "active";
  const had = e.steps.some((x) => x.to === org);
  // the holder asked this agent or line to take it back: for delivery, or for paper originals in its place
  const ask = e.state === "surrendering" ? e.ask : undefined;
  const askedMe = ask?.to === org;
  // the surrender to this agent (its acceptance is the next step)
  const given = e.steps.findLast((x) => x.kind === "surrendered" && x.to === org);
  const banks = s.payment === "lc" || s.payment === "cad";
  const sub = held
    ? bank ? tx("Pass it on, or return it to whoever presented it, under your own reference.", "انقلوها أو أعيدوها إلى من قدّمها، بمرجعكم.")
      : banks ? tx("Pass it to the bank with the documents.", "انقلوها إلى البنك مع المستندات.")
      // paid in advance, or on open account with the documents (a straight eBL passes unendorsed)
      : e.form === "straight" ? tx(`Transfer it to ${name(s.importer)} with your documents.`, `انقلوها إلى ${name(s.importer)} مع مستنداتكم.`)
      : s.payment === "advance" ? tx(`You were paid in advance: endorse it to ${name(s.importer)}.`, `دُفع لكم مقدّماً: ظهّروها إلى ${name(s.importer)}.`)
      : tx(`Endorse it to ${name(s.importer)} with your documents.`, `ظهّروها إلى ${name(s.importer)} مع مستنداتكم.`)
    : e.state === "surrendered" ? (e.holder === org
      ? tx(`Surrendered to you for delivery by ${name(given?.by ?? "")}, ${fmtDate(given?.at, lang)}.`, `سلّمها إليكم ${name(given?.by ?? "")} لاستلام البضاعة، ${fmtDate(given?.at, lang)}.`)
      : tx(`Surrendered to ${name(e.holder)} for delivery.`, `سُلّمت إلى ${name(e.holder)} لاستلام البضاعة.`))
    : askedMe ? undefined
    : ask ? (ask.why === "paper" ? tx(`Paper originals asked of ${name(ask.to)}; waiting for its answer.`, `طُلبت أصول ورقية من ${name(ask.to)}؛ بانتظار ردّه.`) : tx(`Surrender asked of ${name(ask.to)}; waiting for its answer.`, `طُلب من ${name(ask.to)} تسلّم البوليصة؛ بانتظار ردّه.`))
    : e.state !== "active" ? tx("No longer active on Sila.", "لم تعد سارية في صلة.")
    : had || org === s.exporter ? tx(`Passed on; now with ${name(e.holder)}.`, `نُقلت؛ وهي الآن لدى ${name(e.holder)}.`)
    : tx(`With ${name(e.holder)}: it comes to you when they pass it on.`, `لدى ${name(e.holder)}: تصلكم عندما ينقلونها.`);
  return (
    <Card className={cx("mt-6", (held || askedMe) && "border-sea-300")}>
      <CardHeader title={held ? tx("You hold the eBL for this shipment", "لديكم البوليصة الإلكترونية لهذه الشحنة")
        : askedMe ? (ask!.why === "paper" ? tx("Paper originals asked of you", "طُلبت منكم أصول ورقية") : tx("The eBL surrendered to you for delivery", "البوليصة الإلكترونية المسلّمة إليكم لاستلام البضاعة"))
        : tx("The eBL for this shipment", "البوليصة الإلكترونية لهذه الشحنة")} sub={sub} />
      {held && <div className="px-5 py-4"><TitlePass s={s} doc={doc} me={me} /></div>}
      {askedMe && <div className="px-5 py-4"><SurrenderAnswer s={s} me={me} doc={doc} /></div>}
      {/* surrendered to this agent: the bill's particulars it issues the delivery order against */}
      {((e.state === "surrendered" && e.holder === org) || (askedMe && ask!.why === "delivery")) && (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 border-t border-line px-5 py-4 text-[12.5px] sm:grid-cols-2">
          {([
            [tx("eBL", "البوليصة"), doc.number, true],
            [tx("Vessel and voyage", "السفينة والرحلة"), [doc.vessel, doc.voyage].filter(Boolean).join(" · "), true],
            [tx("Containers", "الحاويات"), doc.container ?? "", true],
            [tx("Packages · gross weight", "الطرود · الوزن القائم"), [doc.packages !== undefined ? tx(`${doc.packages} packages`, `${doc.packages} طرد`) : "", doc.grossKg !== undefined ? tx(`${doc.grossKg.toLocaleString("en-GB")} kg`, `${doc.grossKg.toLocaleString("en-GB")} كغ`) : ""].filter(Boolean).join(" · "), false],
            [tx("Consignee", "المرسل إليه"), doc.consignee ? L(me.st.orgs[doc.consignee]?.name ?? { en: doc.consignee, ar: doc.consignee }) : "", false],
            [tx("Deliver to", "التسليم إلى"), name(s.importer), false],
          ] as [string, string, boolean][]).filter(([, v]) => !!v).map(([k, v, mono]) => (
            <div key={k}><dt className="text-muted">{k}</dt><dd className={cx("font-medium", mono && "ltr font-mono")}>{v}</dd></div>
          ))}
        </dl>
      )}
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
