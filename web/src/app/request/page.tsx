"use client";
import { OwnChecks } from "@/components/sila/kyb";
import { SellerBankLine } from "@/components/sila/bank-space";
import { asksVerify, VerifyCompany } from "@/components/sila/verify-company";
import { AddDocument } from "@/components/sila/add-document";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { linkMustRegister } from "@/lib/live/state";
import { Loading, useLinkState } from "@/components/live";
import { Problem, problemText } from "@/components/live/auth";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, ChevronDown, CircleCheck, FilePen, FileUp, Lock, Mail, Plus, Wrench } from "lucide-react";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { FromTo, ItemBadge, laterText, rel, useNow, useTx } from "@/components/sila/bits";
import { submitBlockers } from "@/lib/sila/procedure";
import { canDate, canNameForwarder, canReplace, mustRegister } from "@/lib/sila/policy";
import { Thread } from "@/components/sila/messages";
import { SubmitModal } from "@/components/sila/submit";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { fmtDate, kwDay, kwDayOf } from "@/lib/format";
import { askedAgain, DOC_GROUPS, MILESTONE, MODE } from "@/lib/sila/catalog";
import { availableFrom, deliveredAgainst, isLater, isOpen } from "@/lib/sila/engine";
import { govName } from "@/lib/sila/law";
import { blPreference, SHEET, sheetFor, type Sheet } from "@/lib/sila/guide";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Doc, Org, Shipment } from "@/lib/sila/types";
import { onDay } from "@/components/sila/sailing";
import { answerBl, askLine, claimAccount, nameForwarder, openedLink, updateDates, useSila } from "@/lib/sila/store";
import { TitlePass } from "@/components/sila/title-pass";
import { BlPaper } from "@/components/sila/bill";
import { BankSetCard } from "@/components/sila/bank-set";
import { AmendmentAnswer, DeclineCredit, GoodsAtBank, PresentedToYou } from "@/components/sila/bank-acts";
import { actName, creditConfirmed, creditOf } from "@/lib/sila/bank";
import { DocModal } from "@/components/sila/paper";
import { DOC } from "@/lib/sila/catalog";
import { bankSpace, docsOn, viewFor } from "@/lib/sila/view";
import { inSandbox } from "@/lib/sila/env";
import { HOME, useSession } from "@/lib/auth";
import { useT } from "@/components/i18n-provider";
import { tidy, arDocsOf } from "@/lib/i18n";
import { DocHelp, TermHelp } from "@/components/sila/explain";

/**
 * The request link: a supplier who is not on Sila yet opens the one request they were sent and submits inside Sila.
 * The e-mail carried only this link, never a document (07 §5.4; CargoX's remote-signing pattern).
 */
function Inner() {
  const token = useSearchParams().get("t") ?? "";
  const all = useSila();
  const session = useSession();
  const { L, lang } = useT();
  const tx = useTx();
  const [key, setKey] = useState<string | null>(null);
  const [how, setHow] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const now = useNow();
  const link = useLinkState(token);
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
  const elsewhere = !!session?.org && !!req && session.org !== req.to && session.ws !== "admin";
  const preview = elsewhere && !inSandbox();
  useEffect(() => { if (req && !req.opened && session !== undefined && !elsewhere) openedLink(req.token); }, [req, session, elsewhere]);

  const frame = (body: React.ReactNode) => (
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
  if (link.failed === "file_cancelled") return frame(<Card><Empty icon="inbox" title={tx("This shipment was cancelled", "أُلغيت هذه الشحنة")} sub={tx("Nothing more is needed from you for it.", "لا شيء مطلوب منكم بعد الآن لهذه الشحنة.")} /></Card>);
  if (link.failed === "link_closed") return frame(<Card><Empty icon="inbox" title={tx("This link no longer works", "لم يعد هذا الرابط يعمل")} sub={tx("You are no longer on this shipment, or its exchange space has closed.", "لم تعودوا طرفاً في هذه الشحنة، أو أُغلقت مساحة التبادل.")} /></Card>);
  if (!req || !s || !org || !person) return frame(<Card><Empty icon="inbox" title={tx("This link is not valid", "هذا الرابط غير صالح")} sub={tx("It may have expired or already been used.", "ربما انتهت صلاحيته أو استُخدم.")} /></Card>);
  if (org.suspended) return frame(<Card><Empty icon="inbox" title={tx("Your company's account is suspended", "حساب شركتكم معلّق")} sub={tx(`${org.suspended.reason}. Contact Sila to reinstate it.`, `${org.suspended.reason}. تواصلوا مع صلة لإعادة تفعيله.`)} /></Card>);
  if (s.cancelled) return frame(<Card><Empty icon="inbox" title={tx(`${L(st.orgs[s.importer].short)} cancelled this shipment`, `ألغت ${L(st.orgs[s.importer].short)} هذه الشحنة`)} sub={tx(`${L(s.cancelled.reason)}. Nothing more is needed from you for it.`, `${L(s.cancelled.reason)}. لا شيء مطلوب منكم بعد الآن لهذه الشحنة.`)} /></Card>);
  const me: Me = { ws: "trade", org, person, actor: { org: org.id, person: person.id }, admin: true, licensed: false, st };
  // a bank: the importer's exchange space with it, open until it closes
  const bank = org.kind === "bank";
  const space = bank ? bankSpace(st, s, org.id) : undefined;
  // a bank the goods are consigned to still releases them after its space closed
  // and a bank holding the file's eBL still passes it on
  const holdsEbl = docsOn(s).some((id) => st.docs[id]?.ebl?.state === "active" && st.docs[id].ebl!.holder === org.id);
  if (bank && !space && !holdsEbl && !(s.bankHold?.bank === org.id && !s.bankHold.released)) return frame(<Card><Empty icon="inbox" title={tx("This space is closed", "هذه المساحة مغلقة")} sub={tx(`${L(st.orgs[s.importer].short)} can send you the file again.`, `يمكن لـ${L(st.orgs[s.importer].short)} إرسال الملف إليكم مجدداً.`)} /></Card>);
  // everything this party owes on the file, including what the checklist added after the request went out
  // (under a credit, the seller's documents follow it: until it counts, only the proforma the importer applies with)
  const creditWait = org.id === s.exporter && s.payment === "lc" && !creditConfirmed(st, s);
  const items = s.checklist.filter((i) => i.owner === org.id && (!creditWait || i.type === "PROFORMA"));
  const left = items.filter(isOpen).length;
  // the seller under a credit or a collection, everything sent: presenting to the bank is what comes next
  // the bill of lading (another party's to issue) comes first: it is the set's title document
  const billOut = s.checklist.some((i) => TRANSPORT_TYPES.includes(i.type) && isOpen(i));
  const presentFirst = org.id === s.exporter && !left && items.length > 0 && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad") && !billOut;
  const mySet = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.org === org.id && !!x.to && !x.replacedBy).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];
  const presented = !!mySet;
  // what the bank last recorded on it (honoured, refused, paid): the seller hears the outcome in the same line
  const bankSaid = mySet?.acts?.at(-1);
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
  const issuing = org.id === s.agent && !items.some((i) => ["BL", "EBL", "HBL", "AWB", "CMR"].includes(i.type) && isOpen(i));
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  // the supplier moves the ship date until the goods are loaded; the forwarder and the agent move the arrival
  const canShip = (org.id === s.exporter || org.id === s.forwarder) && !s.checklist.some((i) => ["BL", "AWB", "CMR"].includes(i.type) && !!i.doc);
  const canArrive = org.id === s.forwarder || org.id === s.agent;
  // a forwarder (for its house bill) or a shipping line issues the bill of lading in Sila
  const issuesBl = org.id !== s.exporter && (org.kind === "carrier" || org.profile === "forwarder");
  // what refuses sending an item (the file cancelled), and what is usually done first: its date, or what the procedure
  // still has open (procedure.ts), said beside it. The party may send it now all the same; the file records what was open
  const holds = (it: ChecklistItem) => submitBlockers(st, s, { org: org.id, person: person.id }, it).filter((x) => x.code !== "already_in");
  const refused = (it: ChecklistItem) => holds(it).find((x) => !x.flag);
  const usually = (it: ChecklistItem) => {
    if (isLater(it, s, now)) { const from = availableFrom(it, s); return from ? tx(`Usually from ${fmtDate(from, "en")}`, `عادةً من ${fmtDate(from, "ar")}`) : laterText(it, s, st, lang); }
    const first = holds(it).find((x) => x.flag);
    return first ? L(first.reason) : "";
  };

  // the file's eBL passes through this party: it registers first, then works here or from its account (policy:
  // mustRegister, decided on the whole file, which this party's own view of it doesn't show)
  if (LIVE ? linkMustRegister() : mustRegister(all, s, org.id)) return frame(
    <fieldset disabled={LIVE && preview} className="m-0 min-w-0 border-0 p-0">
      <div className="rise">
        <div className="mb-1 flex items-center gap-1.5 text-[13px] text-muted"><Lock className="size-3.5" />{tx(`Secure link for ${L(org.short)}`, `رابط آمن لـ${L(org.short)}`)}</div>
        <h1 className="title text-[24px] text-fg sm:text-[28px]">{tx("A shipment to Kuwait", "شحنة إلى الكويت")}</h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">{bank
          ? tx(`${L(st.orgs[s.importer].short)} named you as a bank on this shipment.`, `سمّتكم ${L(st.orgs[s.importer].short)} بنكاً في هذه الشحنة.`)
          : tx(`${L(from?.short ?? { en: "", ar: "" })} asked you for your part in this shipment.`, `طلبت منكم ${L(from?.short ?? { en: "", ar: "" })} دوركم في هذه الشحنة.`)}</p>
      </div>
      <Card className="mt-6 px-5 py-4">
        <div className="ltr text-start font-mono text-[12px] text-faint">{s.id}</div>
        <div className="text-[15px] font-semibold">{L(s.goods)}</div>
        <FromTo s={s} st={st} self={org.id} />
      </Card>
      <AccountCard org={org} token={token} required />
      <PartyMessages s={s} me={me} />
      <p className="mt-6 text-center text-[12px] text-faint">{tx("This page opens only this request. Documents stay inside Sila; e-mail only carried the link.", "تفتح هذه الصفحة هذا الطلب فقط. تبقى المستندات داخل صلة، ولم يحمل البريد سوى الرابط.")}</p>
    </fieldset>,
  );

  return frame(
    <fieldset disabled={LIVE && preview} className="m-0 min-w-0 border-0 p-0">
      <div className="rise">
        {elsewhere && (session?.ws === "trade" || session?.ws === "broker") && (
          <Link href={`${HOME[session.ws!]}${session.ws === "trade" ? "shipment" : "file"}/?id=${s.id}`} className="mb-4 flex items-center gap-2 rounded-lg border border-line bg-surface-solid px-3 py-2 text-[13px] text-muted hover:text-fg">
            <ArrowLeft className="size-4 rtl:-scale-x-100" />{preview ? tx(`This is the page ${L(org.short)} sees. Back to ${s.id}`, `هذه الصفحة التي يراها ${L(org.short)}. العودة إلى ${s.id}`)
              : tx(`You are acting as ${L(org.short)} in the sandbox, recorded under your name. Back to ${s.id}`, `تعمل بصفة ${L(org.short)} في بيئة الاختبار، ويُسجَّل ذلك باسمك. العودة إلى ${s.id}`)}
          </Link>
        )}
        <div className="mb-1 flex items-center gap-1.5 text-[13px] text-muted"><Lock className="size-3.5" />{tx(`Secure link for ${L(org.short)}`, `رابط آمن لـ${L(org.short)}`)}</div>
        <h1 className="title text-[24px] text-fg sm:text-[28px]">{bank ? tx(`Shared with you by ${L(st.orgs[space?.from ?? s.importer].short)}`, `مشاركة معكم من ${L(st.orgs[space?.from ?? s.importer].short)}`) : issuing ? tx("The delivery order", "إذن التسليم") : tx("Documents for a shipment to Kuwait", "مستندات لشحنة إلى الكويت")}</h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
          {bank ? <>{tx(`The documents sent to you from the shipment file, and what you are asked to upload. Open until ${fmtDate(space!.until!, "en")}.`, `المستندات المرسلة إليكم من ملف الشحنة، وما يُطلب منكم رفعه. مفتوحة حتى ${fmtDate(space!.until!, "ar")}.`)}{(s.payment === "lc" || s.payment === "cad") && <TermHelp term={s.payment === "lc" ? "lc" : "collection"} className="ms-1" />}</>
            : issuing ? tx(`When the goods arrive, upload the delivery order once your charges are settled, against ${deliveredAgainst(s, st).en}. It goes straight into the shipment file.`, `عند وصول البضاعة ارفعوا إذن التسليم بعد تسوية رسومكم، مقابل ${deliveredAgainst(s, st).ar}. يدخل مباشرة في ملف الشحنة.`)
            // all in: where things stand, and under the banks what comes next
            : creditWait && !left ? tx(`${L(st.orgs[s.importer].short)} applies to its bank for the letter of credit with your proforma invoice. Once the credit is in, you are asked here for your documents under it.`, `تتقدّم ${L(st.orgs[s.importer].short)} إلى بنكها لفتح الاعتماد المستندي بفاتورتكم المبدئية. بعد ورود الاعتماد تُطلب منكم هنا مستنداتكم بموجبه.`)
            : creditWait && items.length === 1 ? tx(`${L(from?.short ?? { en: "", ar: "" })} needs your proforma invoice to apply to its bank for the letter of credit. Your other documents are asked here once the credit is in.`, `تحتاج ${L(from?.short ?? { en: "", ar: "" })} فاتورتكم المبدئية لتتقدّم إلى بنكها بطلب فتح الاعتماد المستندي. وتُطلب مستنداتكم الأخرى هنا بعد ورود الاعتماد.`)
            : items.length > 0 && !left ? (presentFirst && presented
              ? `${tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file, and the documents are presented to the bank.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف، وقُدّمت المستندات إلى البنك.`)}${bankSaid && mySet?.to ? ` ${L(st.orgs[mySet.to]?.short ?? { en: "", ar: "" })}: ${L(actName(s, bankSaid.kind))}${bankSaid.ref ? ` (${bankSaid.ref})` : ""}.` : ""}`
              : presentFirst
              ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file. Next, present the documents to the bank: make the set below.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف. الخطوة التالية تقديم المستندات للبنك: أعدّوا المجموعة أدناه.`)
              : org.id === s.exporter && billOut && (s.payment === "lc" || s.payment === "cad")
              ? tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file. Once the bill of lading is issued, you present the documents to the bank.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف. بعد إصدار بوليصة الشحن تقدّمون المستندات إلى البنك.`)
              : tx(`Everything ${L(from?.short ?? { en: "", ar: "" })} asked for is in the file.`, `كل ما طلبته ${L(from?.short ?? { en: "", ar: "" })} في الملف.`))
            : items.length === 1
              ? tx(`${L(from?.short ?? { en: "", ar: "" })} asked for one document. Upload it here: Sila checks it against Kuwait's rules and the rest of the file, and tells you straight away if anything needs fixing.`, `طلبت ${L(from?.short ?? { en: "", ar: "" })} مستنداً واحداً. ارفعوه هنا: تطابقه صلة مع القواعد الكويتية وبقية الملف وتخبركم فوراً إن احتاج إلى تصحيح.`)
              : tx(`${L(from?.short ?? { en: "", ar: "" })} asked for ${items.length} documents. Upload each one here: Sila checks it against Kuwait's rules and the rest of the file, and tells you straight away if anything needs fixing, before you ship.`, `طلبت ${L(from?.short ?? { en: "", ar: "" })} ${arDocsOf(items.length, true)}. ارفعوا كل مستند هنا: تطابقه صلة مع القواعد الكويتية وبقية الملف وتخبركم فوراً إن احتاج شيء إلى تصحيح قبل الشحن.`)}
        </p>
      </div>

      <Card className="mt-6 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <div className="ltr text-start font-mono text-[12px] text-faint">{s.id}{s.refs.invoice ? ` · ${s.refs.invoice}` : ""}</div>
            <div className="text-[15px] font-semibold">{L(s.goods)}</div>
            <FromTo s={s} st={st} self={org.id} />
          </div>
          <div className="text-[12.5px] sm:text-end"><div className="font-medium">{s.eta ? tx(`Arrives ${fmtDate(s.eta, "en")}`, `الوصول ${fmtDate(s.eta, "ar")}`) : s.etd ? (kwDay(s.etd) <= kwDay(now) ? tx(`Shipped ${fmtDate(s.etd, "en")}`, `شُحنت ${fmtDate(s.etd, "ar")}`) : tx(`Ships ${fmtDate(s.etd, "en")}`, `الشحن ${fmtDate(s.etd, "ar")}`)) : tx("Not booked yet", "لم تُحجز بعد")}</div><div className="text-muted">{L(MODE[s.mode])}{s.eta ? ` · ${rel(s.eta, lang)}` : ""}</div></div>
        </div>
      </Card>

      {bank && <GoodsAtBank s={s} me={me} />}
      {bank && <PresentedToYou s={s} me={me} token={token} />}
      {s.bl?.shipper === org.id && s.bl.state === "checking" && <DraftCheck s={s} me={me} />}
      {/* the shipper answered the draft: where it stands until the bill is issued */}
      {s.bl?.shipper === org.id && (s.bl.state === "changes" || s.bl.state === "approved") && (
        <Card className="mt-6 px-5 py-4 text-[13.5px]">
          <div className="font-semibold text-fg">{s.bl.state === "changes" ? tx("You asked for a change to the draft bill of lading", "طلبتم تعديلاً على مسودة بوليصة الشحن") : tx("You approved the draft bill of lading", "اعتمدتم مسودة بوليصة الشحن")}</div>
          <p className="mt-0.5 text-muted">{s.bl.state === "changes" ? tx(`${L(st.orgs[s.bl.issuer]?.short ?? { en: "The issuer", ar: "المُصدِر" })} sends a new draft for you to check.`, `يرسل ${L(st.orgs[s.bl.issuer]?.short ?? { en: "المُصدِر", ar: "المُصدِر" })} مسودة جديدة لتراجعوها.`) : tx(`${L(st.orgs[s.bl.issuer]?.short ?? { en: "The issuer", ar: "المُصدِر" })} issues it next.`, `يصدرها ${L(st.orgs[s.bl.issuer]?.short ?? { en: "المُصدِر", ar: "المُصدِر" })} تالياً.`)}</p>
        </Card>
      )}
      {/* the line or forwarder it named issues the bill: one line until the draft comes back to check */}
      {org.id === s.exporter && !s.bl && blItem && isOpen(blItem) && blItem.owner !== org.id && (
        <Card className="mt-6 px-5 py-4 text-[13.5px]">
          <div className="font-semibold text-fg">{tx("Bill of lading", "بوليصة الشحن")}</div>
          <p className="mt-0.5 text-muted">{tx(`${L(st.orgs[blItem.owner]?.short ?? { en: "The line", ar: "الخط" })} issues it in Sila. Its draft comes here for you to check first.`, `يصدرها ${L(st.orgs[blItem.owner]?.short ?? { en: "The line", ar: "الخط" })} في صلة، وتصل مسودتها إلى هنا لتراجعوها أولاً.`)}</p>
          {/* an eBL passes to the bank the seller presents through: named ahead, so Sila can verify it before then */}
          {s.billKind === "ebl" && <div className="mt-2"><SellerBankLine s={s} me={me} /></div>}
        </Card>
      )}
      <EblHeld s={s} me={me} />
      {/* Sila couldn't verify the company: what to correct comes before anything else */}
      {org.kyb?.refused && <VerifyCompany me={me} className="mt-6" onLink />}
      {org.id === s.exporter && <AmendmentAnswer s={s} me={me} />}
      {presentFirst && <BankSetCard s={s} me={me} token={token} className="mt-6" />}
      {(!bank || items.length > 0) && <Card className="mt-6">
        <CardHeader title={bank ? tx("Asked of you", "المطلوب منكم") : issuing ? tx("For this shipment", "لهذه الشحنة") : items.some((i) => i.addedBy === "credit" || i.type === "PROFORMA") ? tx("What this shipment needs from you", "ما تحتاجه هذه الشحنة منكم") : tx("What Kuwait needs from you", "ما تحتاجه الكويت منكم")} sub={left ? (issuing ? tx("Each goes into the shipment file as soon as you sign it.", "يدخل كل مستند ملف الشحنة فور توقيعكم.") : oneDue && !fixes ? tx(`${left} of ${items.length} still to upload · due ${fmtDate(oneDue, "en")} (${rel(oneDue, "en")})`, `${left} من ${items.length} بانتظار الرفع · الموعد ${fmtDate(oneDue, "ar")} (${rel(oneDue, "ar")})`) : (fixes === left ? tx(`${fixes} to correct`, `${fixes} للتصحيح`) : fixes ? tx(`${left} of ${items.length} still to send, ${fixes} to correct`, `${left} من ${items.length} بانتظار الإرسال، منها ${fixes} للتصحيح`) : tx(`${left} of ${items.length} still to upload`, `${left} من ${items.length} بانتظار الرفع`))) : tx("All submitted", "قُدّمت كلها")}  action={<button onClick={() => setAdding(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Add a document", "إضافة مستند")}</button>} />
        <ul className="divide-y divide-line">
          {items.map((it) => {
            const rule = st.rules.find((r) => r.id === it.rule);
            // a document in that customs or an agency asked for again, amended or replaced: its new row carries the status
            const correcting = (x: typeof it) => !x.question && !isOpen(x) && s.checklist.some((y) => y.question && y.type === x.type && isOpen(y));
            // who asked, named in full: a supplier abroad doesn't know the initials
            const askedBy = (x: typeof it) => { const o = st.orgs[s.customs.questions.find((q) => q.id === x.question)?.org ?? "kgac"]; return o ? govName(o) : undefined; };
            return (
              <li key={it.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="flex items-center gap-1 text-[14px] font-semibold">{L(it.label)}<DocHelp type={it.type} /></div>
                  {/* sent: when; still to send: when it's due, once the dates that set it are known */}
                  <div className="mt-0.5 text-[12px] text-muted">{!isOpen(it) && it.doc && st.docs[it.doc] ? (st.docs[it.doc].addedFor === org.id
                      // the importer or its broker added it, as it had it from this party outside Sila
                      ? tx(`Added by ${L(st.orgs[st.docs[it.doc].submittedBy]?.short ?? { en: "", ar: "" })} ${fmtDate(st.docs[it.doc].at, "en")}, as received outside Sila`, `أضافه ${L(st.orgs[st.docs[it.doc].submittedBy]?.short ?? { en: "", ar: "" })} في ${fmtDate(st.docs[it.doc].at, "ar")} كما استلمه خارج صلة`)
                      : tx(`Sent ${fmtDate(st.docs[it.doc].at, "en")}${st.docs[it.doc].number ? ` · ${st.docs[it.doc].number}` : ""}`, `أُرسل ${fmtDate(st.docs[it.doc].at, "ar")}${st.docs[it.doc].number ? ` · ${st.docs[it.doc].number}` : ""}`))
                    // one the letter of credit calls for: presented to the bank, by the last day to present
                    : it.addedBy === "credit" ? <>{tx(`For the letter of credit ${creditOf(st, s)?.ref ?? ""}`, `للاعتماد المستندي ${creditOf(st, s)?.ref ?? ""}`)}{it.dueAt ? tx(` · present by ${fmtDate(it.dueAt, "en")} (${rel(it.dueAt, "en")})`, ` · يُقدَّم بحلول ${fmtDate(it.dueAt, "ar")} (${rel(it.dueAt, "ar")})`) : ""}</>
                    : oneDue && it.dueAt === oneDue ? null
                    : <>{L(MILESTONE[it.due].label)}{it.dueAt ? ` · ${fmtDate(it.dueAt, lang)} (${rel(it.dueAt, lang)})` : ""}</>}</div>
                  {/* what the document must show and how to get it, on demand */}
                  {isOpen(it) && (rule || SHEET[it.type]) && (
                    <>
                      <button onClick={() => setHow(how === it.key ? null : it.key)} aria-expanded={how === it.key} className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
                        {tx("What it needs", "ما يحتاجه")}<ChevronDown className={cx("size-3.5 transition", how === it.key && "rotate-180")} />
                      </button>
                      {how === it.key && <>
                        {rule && <p className="mt-1.5 text-[12.5px] text-muted">{L(rule.note)}</p>}
                        {it.type === "BL" && blPreference(s) && <p className="mt-1 text-[12.5px] font-medium text-sea-600">{L(blPreference(s)!)}</p>}
                        {SHEET[it.type] && <HowTo sheet={sheetFor(it.type, s.mode)!} />}
                      </>}
                    </>
                  )}
                  {(it.type === "BL" || it.type === "EBL") && isOpen(it) && org.id === s.exporter && <AskLine s={s} me={me} />}
                  {(it.type === "BL" || it.type === "EBL") && isOpen(it) && s.billKind === "ebl" && <div className="mt-2"><SellerBankLine s={s} me={me} /></div>}
                  {isOpen(it) && TRANSPORT_TYPES.includes(it.type) && canNameForwarder(s, me.actor) && <AskForwarder s={s} me={me} />}
                  {it.amendAsked && <div className="mt-2 flex items-start gap-2 rounded-lg bg-mark-soft px-3 py-2 text-[12.5px] text-mark"><Wrench className="mt-px size-3.5 shrink-0" /><span>{L(it.amendAsked.reason)}</span></div>}
                  {it.reason && (it.state === "needs_correction" || (it.addedBy === "customs" && isOpen(it))) && <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", it.addedBy === "customs" ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}><Wrench className="mt-px size-3.5 shrink-0" /><span>{it.question && askedBy(it) && <span className="font-medium">{tx(`Asked by the ${L(askedBy(it)!)}: `, `بطلب من ${L(askedBy(it)!)}: `)}</span>}{L(it.reason)}</span></div>}
                </div>
                {/* an amended or replacement copy asked for: its own row carries the status */}
                {correcting(it)
                  ? <span className="text-[12px] text-muted">{L(askedAgain(it.type))}</span>
                  : <ItemBadge it={it} quiet />}
                {(it.type === "BL" || it.type === "EBL") && isOpen(it) && issuesBl ? <BlAction s={s} token={token} />
                  : isOpen(it) && refused(it) ? <span className="text-[12.5px] text-muted">{L(refused(it)!.reason)}</span>
                  : isOpen(it) ? <span className="flex flex-wrap items-center justify-end gap-2">
                    {usually(it) && <span className="text-[12.5px] text-muted">{usually(it)}</span>}
                    {it.type === "LC" && bank && <DeclineCredit s={s} me={me} />}
                    <button onClick={() => setKey(it.key)} className={cx(usually(it) ? btn.secondary : btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{it.state === "needs_correction" ? tx("Fix", "تصحيح") : tx("Upload", "رفع")}</button>
                  </span>
                  // the credit's bank amends the credit it issued: a new version, accepted or rejected by the beneficiary
                  : it.type === "LC" && bank && it.owner === org.id ? <button onClick={() => setKey(it.key)} className={cx(btn.secondary, "px-3 py-1.5")}><FileUp className="size-4" />{tx("Send an amendment", "أرسلوا تعديلاً")}</button>
                  : !correcting(it) && <CircleCheck className="size-5 text-ok" />}
              </li>
            );
          })}
        </ul>
      </Card>}


      {/* the dates it books, below what it is asked for: the upload comes first */}
      {(canShip || canArrive) && canDate(s, { org: org.id, person: person.id }) && <Card className="mt-6 px-5 py-4"><DatesUpdate s={s} me={me} ship={canShip} arrive={canArrive} /></Card>}

      {/* anything else the party adds to the file itself: a pro-forma, a weight or analysis certificate, a covering letter */}
      <AddDocument s={s} me={me} open={adding} onClose={() => setAdding(false)} />
      <SentByYou s={s} me={me} />
      {/* one card for the company's setup: verification first; once it's given, the account it may work from instead */}
      {!org.kyb?.refused && <VerifyCompany me={me} className="mt-6" onLink footer={!org.member && org.kyb?.given ? <AccountLine org={org} token={token} /> : undefined} />}
      <ReleasedToYou s={s} me={me} />
      {org.id === s.exporter && !presentFirst && <BankSetCard s={s} me={me} token={token} className="mt-6" />}
      <PartyMessages s={s} me={me} />
      {org.member && <OwnChecks me={me} onLink />}

      {/* any party may work from an account instead of a link for each file: a supplier, a line, a bank holding eBLs
          across many files */}
      {!org.member && !asksVerify(me.st, org) && <Card className="mt-6 px-5 py-4"><AccountLine org={org} token={token} /></Card>}
      <p className="mt-6 text-center text-[12px] text-faint">{tx("This page opens only this request. Documents stay inside Sila; e-mail only carried the link.", "تفتح هذه الصفحة هذا الطلب فقط. تبقى المستندات داخل صلة، ولم يحمل البريد سوى الرابط.")} · <Link href="/verify/" className="text-accent-text">{tx("Verify a document", "تحققوا من مستند")}</Link></p>
      <SubmitModal key={key ?? "none"} s={s} itemKey={key} me={me} via={org.member ? "member" : "link"} onClose={() => setKey(null)} />
    </fieldset>,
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
          <span className="block text-[12.5px] text-muted">{org.kind === "bank" ? tx("Every file you're named on, in one place, instead of a link for each.", "كل ملف سُمّيتم فيه في مكان واحد، بدل رابط لكل ملف.") : tx("Every shipment your buyers send you, in one place, instead of a link for each.", "كل شحنة يرسلها إليكم مشتروكم في مكان واحد، بدل رابط لكل منها.")}</span></span>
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
function AccountCard({ org, token }: { org: Org; token: string; required?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const [name, setName] = useState("");
  const { claimed, problem, claim } = useClaim(org, token);
  return (
    <Card className="mt-6 border-sea-300 p-6">
      {claimed ? <Claimed org={org} /> : (
        <>
          <h2 className="text-[15px] font-semibold">{tx("Register your company first", "سجّلوا شركتكم أولاً")}</h2>
          <p className="mt-1 text-[12.5px] text-muted">{tx("This shipment's bill of lading is electronic (an eBL), and it passes only between companies registered on Sila. Register, then work on the shipment here or from your account.", "بوليصة شحن هذه الشحنة إلكترونية، ولا تنتقل إلا بين شركات مسجّلة في صلة. سجّلوا، ثم اعملوا على الشحنة هنا أو من حسابكم.")}</p>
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
                <span className="block truncate text-[13px] font-medium">{L(DOC[d.type].name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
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

/** The documents on the file someone else sent that the importer released to this party (docs/adr/0014). */
function ReleasedToYou({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  // a document set presented to this bank lists its own documents
  const presented = new Set((me.st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === me.org.id).flatMap((x) => x.docs));
  // an eBL this party is on has its own card (EblHeld): it isn't something the importer sent
  const all = s.docs.map((id) => me.st.docs[id]).filter((d) => d && d.submittedBy !== me.org.id && d.issuer !== me.org.id && !presented.has(d.id) && !d.ebl);
  // each document at its latest version released to this party: one replaced since isn't listed
  const docs = all.filter((d) => !all.some((x) => x.supersedes === d.id)).sort((a, b) => b.at.localeCompare(a.at));
  if (!docs.length) return null;
  return (
    <Card className="mt-6">
      <CardHeader title={tx(`From ${L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" })}`, `من ${L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" })}`)} count={docs.length} />
      <ul className="divide-y divide-line">
        {docs.map((d) => (
          <li key={d.id}>
            <button onClick={() => setView(d.id)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{L(DOC[d.type].name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                <span className="block truncate text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {L(me.st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })} · {fmtDate(d.at, lang)}</span>
                {/* the credit, to its beneficiary: a copy for reference; the operative one is what its own bank advised (UCP 600, Art. 9) */}
                {d.type === "LC" && <span className="block text-[12px] text-muted">{tx(`Copy from ${L(me.st.orgs[d.submittedBy]?.short ?? { en: "the issuing bank", ar: "البنك المصدر" })} for reference; the credit your bank advised is the operative one.`, `نسخة من ${L(me.st.orgs[d.submittedBy]?.short ?? { en: "", ar: "البنك المصدر" })} للاطلاع؛ والاعتماد الذي أبلغكم به بنككم هو المعتمد.`)}</span>}
              </span>
              <span className="text-[12.5px] font-medium text-accent-text">{tx("View", "عرض")}</span>
            </button>
          </li>
        ))}
      </ul>
      <DocModal docId={view} st={me.st} me={me} onClose={() => setView(null)} />
    </Card>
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
          <p className="mt-0.5 text-[12.5px] text-muted">{saved ? tx(`Saved. ${now} Everyone on the file was told.`, `حُفظ. ${now} أُبلغ كل أطراف الملف.`) : now ? tx(`${now} Every deadline on the file moves with it, and everyone on it is told.`, `${now} تتحرك معه كل مواعيد الملف ويُبلَّغ كل أطرافه.`) : tx("Every deadline on the file counts from the dates, and everyone on it is told.", "تُحسب كل مواعيد الملف من هذه التواريخ ويُبلَّغ كل أطرافه.")}</p>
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

/** Messages with the buyer about this shipment, from the link: questions, delays, anything that isn't a document. */
/** Messages about this shipment with the buyer, its broker, and anyone else on the file who wrote. */
function PartyMessages({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const mine = me.st.messages.filter((m) => m.shipment === s.id && (m.to === me.org.id || m.from === me.org.id));
  const wrote = [...mine].reverse().map((m) => (m.from === me.org.id ? m.to : m.from));
  // a bank talks with the importer that shared the file with it; the others with the buyer and its broker
  const bank = me.org.kind === "bank";
  const parties = [...new Set([s.importer, ...(s.broker && !bank ? [s.broker] : []), ...wrote])].filter((id) => id !== me.org.id && me.st.orgs[id]);
  const latest = [...mine].reverse().find((m) => m.to === me.org.id && !m.read)?.from;
  const [with_, setWith] = useState(latest ?? s.importer);
  const unread = (org: string) => mine.filter((m) => m.from === org && m.to === me.org.id && !m.read).length;
  return (
    <Card className="mt-6">
      <CardHeader title={tx("Messages", "الرسائل")} sub={bank ? tx("About this shipment, with the importer. Documents go in through the list above.", "حول هذه الشحنة، مع المستورد. تُرسل المستندات عبر القائمة أعلاه.") : tx("About this shipment, with the buyer and its broker. Documents go in through the list above.", "حول هذه الشحنة، مع المشتري ومخلّصه. تُرسل المستندات عبر القائمة أعلاه.")} />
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

/** The issuer's way into the bill of lading, and where it stands. */
function BlAction({ s, token }: { s: Shipment; token: string }) {
  const tx = useTx();
  const state = s.bl?.state;
  if (state === "checking") return <span className="text-[12.5px] text-muted">{tx("With the shipper to check", "لدى الشاحن للمراجعة")}</span>;
  return <Link href={`/request/bl/?t=${token}`} className={cx(btn.primary, "px-3 py-1.5")}><FilePen className="size-4" />{!s.bl ? tx("Issue the bill of lading", "أصدروا بوليصة الشحن") : state === "approved" ? tx("Issue it", "أصدروها") : state === "changes" ? tx("Make the change", "أجروا التعديل") : tx("Continue", "تابعوا")}</Link>;
}

/** No forwarder: the supplier names the shipping line, which issues the bill of lading in Sila from its own link. */
function AskLine({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const lines = Object.values(me.st.orgs).filter((o) => o.kind === "carrier" && !o.removed && o.country !== "KW");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ line: lines[0]?.id ?? "__new", name: "", email: "", country: s.origin.country });
  const ok = f.line !== "__new" || (!!f.name.trim() && /\S+@\S+\.\S+/.test(f.email));
  return (
    <div className="mt-2 rounded-lg bg-ice-50 px-3 py-2.5 text-[12.5px]">
      <span className="text-muted">{tx("Ask the shipping line to issue it in Sila.", "اطلبوا من الخط الملاحي إصدارها في صلة.")}</span>
      {!open ? <button onClick={() => setOpen(true)} className="ms-1 font-medium text-accent-text">{tx("Name the line", "سمّوا الخط")}</button> : (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <select aria-label={tx("Shipping line", "الخط الملاحي")} value={f.line} onChange={(e) => setF({ ...f, line: e.target.value })} className={field}>
            {lines.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
            <option value="__new">{tx("Another line", "خط آخر")}</option>
          </select>
          {f.line === "__new" && <><input aria-label={tx("Line's name", "اسم الخط")} placeholder={tx("Line's name", "اسم الخط")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /><input aria-label={tx("Documentation e-mail", "بريد المستندات")} placeholder="docs@line.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr sm:col-span-2")} /></>}
          <button disabled={!ok} onClick={() => askLine(me.actor, s.id, f.line === "__new" ? { name: f.name, email: f.email, country: f.country } : f.line)} className={cx(btn.primary, "sm:col-span-2")}>{tx("Ask them to issue it in Sila", "اطلبوا منه إصدارها في صلة")}</button>
        </div>
      )}
      <div className="mt-1 text-faint">{tx("Or upload the paper bill the line gave you.", "أو ارفعوا البوليصة الورقية التي أعطاكم إياها الخط.")}</div>
    </div>
  );
}

/** Under C and D terms the supplier books the transport: it names its forwarder, which then sends the transport document. */
function AskForwarder({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", country: s.origin.country });
  const ok = !!f.name.trim() && /\S+@\S+\.\S+/.test(f.email);
  return (
    <div className="mt-2 rounded-lg bg-ice-50 px-3 py-2.5 text-[12.5px]">
      <span className="text-muted">{tx("Your forwarder sends it?", "يرسله وكيل شحنكم؟")}</span>
      {!open ? <button onClick={() => setOpen(true)} className="ms-1 font-medium text-accent-text">{tx("Name your forwarder", "سمّوا وكيل الشحن")}</button> : (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <input aria-label={tx("Forwarder's company name", "اسم شركة وكيل الشحن")} placeholder={tx("Forwarder's company name", "اسم شركة وكيل الشحن")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} />
          <input aria-label={tx("Their e-mail", "بريدهم")} placeholder={tx("Their e-mail", "بريدهم")} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cx(field, "ltr")} />
          <button disabled={!ok} onClick={() => nameForwarder(me.actor, s.id, { name: f.name.trim(), email: f.email.trim(), country: f.country })} className={cx(btn.primary, "sm:col-span-2")}>{tx("Ask them to send it in Sila", "اطلبوا منه إرساله في صلة")}</button>
        </div>
      )}
    </div>
  );
}

/** The shipper checks the draft bill of lading: approve it, or ask for a change. */
function DraftCheck({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [change, setChange] = useState(false);
  const [note, setNote] = useState("");
  const issuer = L(me.st.orgs[s.bl!.issuer]?.short ?? { en: "", ar: "" });
  return (
    <Card className="mt-6 border-sea-300">
      <CardHeader title={tx("Check the draft bill of lading", "راجعوا مسودة بوليصة الشحن")} sub={tidy(tx(`From ${issuer}. Check the names, the goods, the weights and the marks before it's issued.`, `من ${issuer}. راجعوا الأسماء والبضاعة والأوزان والعلامات قبل إصدارها.`))} />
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
  const banks = s.payment === "lc" || s.payment === "cad";
  const sub = held
    ? bank ? tx("Pass it on, or return it to whoever presented it, under your own reference: title passes the moment you sign.", "انقلوها أو أعيدوها إلى من قدّمها، بمرجعكم: تنتقل الملكية لحظة توقيعكم.")
      : banks ? tx("Pass it to the bank for the documents: title passes the moment you sign.", "انقلوها إلى البنك مع المستندات: تنتقل الملكية لحظة توقيعكم.")
      : tx(`Endorse it to ${name(s.importer)} once you've been paid: title passes the moment you sign.`, `ظهّروها إلى ${name(s.importer)} بعد أن يصلكم الدفع: تنتقل الملكية لحظة توقيعكم.`)
    : e.state === "surrendered" ? (e.holder === org
      ? tx(`Surrendered to you for delivery by ${name(e.steps.at(-1)?.by ?? "")}, ${fmtDate(e.steps.at(-1)?.at, lang)}.`, `سلّمها إليكم ${name(e.steps.at(-1)?.by ?? "")} لاستلام البضاعة، ${fmtDate(e.steps.at(-1)?.at, lang)}.`)
      : tx(`Surrendered to ${name(e.holder)} for delivery.`, `سُلّمت إلى ${name(e.holder)} لاستلام البضاعة.`))
    : e.state !== "active" ? tx("No longer active on Sila.", "لم تعد سارية في صلة.")
    : had || org === s.exporter ? tx(`Passed on; now with ${name(e.holder)}.`, `نُقلت؛ وهي الآن لدى ${name(e.holder)}.`)
    : tx(`With ${name(e.holder)}: it comes to you when they pass it on.`, `لدى ${name(e.holder)}: تصلكم عندما ينقلونها.`);
  return (
    <Card className={cx("mt-6", held && "border-sea-300")}>
      <CardHeader title={held ? tx("You hold the eBL for this shipment", "لديكم البوليصة الإلكترونية لهذه الشحنة") : tx("The eBL for this shipment", "البوليصة الإلكترونية لهذه الشحنة")} sub={sub} />
      {held && <div className="px-5 py-4"><TitlePass s={s} doc={doc} me={me} /></div>}
      {/* surrendered to this agent: the bill's particulars it issues the delivery order against */}
      {e.state === "surrendered" && e.holder === org && (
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

export default function Page() {
  return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>;
}
