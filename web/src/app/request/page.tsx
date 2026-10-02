"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, ChevronDown, CircleCheck, FileUp, Lock, Wrench } from "lucide-react";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { ItemBadge, OrgLine, RouteLine, rel, useNow, useTx } from "@/components/sila/bits";
import { Thread } from "@/components/sila/messages";
import { SubmitModal } from "@/components/sila/submit";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { fmtDate, kwDay } from "@/lib/format";
import { MILESTONE } from "@/lib/sila/catalog";
import { availableFrom, isLater, isOpen } from "@/lib/sila/engine";
import { blPreference, SHEET, type Sheet } from "@/lib/sila/guide";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { onDay } from "@/components/sila/sailing";
import { claimAccount, updateDates, useSila } from "@/lib/sila/store";
import { HOME, useSession } from "@/lib/auth";
import { useT } from "@/components/i18n-provider";

/**
 * The request link: a supplier who is not on Sila yet opens the one request they were sent and submits inside Sila.
 * The e-mail carried only this link, never a document (07 §5.4; CargoX's remote-signing pattern).
 */
function Inner() {
  const token = useSearchParams().get("t") ?? "";
  const st = useSila();
  const session = useSession();
  const { L, lang } = useT();
  const tx = useTx();
  const [key, setKey] = useState<string | null>(null);
  const [how, setHow] = useState<string | null>(null);
  const now = useNow();
  const [name, setName] = useState("");
  const [claimed, setClaimed] = useState(false);
  const req = st.requests.find((r) => r.token === token);
  const s = req ? st.shipments.find((x) => x.id === req.shipment) : undefined;
  const org = req ? st.orgs[req.to] : undefined;
  const person = org ? Object.values(st.people).find((p) => p.org === org.id) : undefined;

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

  if (!req || !s || !org || !person) return frame(<Card><Empty icon="inbox" title={tx("This link is not valid", "هذا الرابط غير صالح")} sub={tx("It may have expired or already been used.", "ربما انتهت صلاحيته أو استُخدم.")} /></Card>);
  const me: Me = { ws: "trade", org, person, actor: { org: org.id, person: person.id }, admin: true, licensed: false, st };
  const items = s.checklist.filter((i) => i.owner === org.id && (req.keys.includes(i.key) || i.addedBy === "customs"));
  const left = items.filter(isOpen).length;
  const from = st.orgs[req.from];
  // the shipping agent: its arrival notice when the ship is due, then the delivery order once it can issue it
  const issuing = org.id === s.agent;
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  const blDoc = blItem?.doc ? st.docs[blItem.doc] : undefined;
  const surrendered = blDoc?.ebl?.state === "surrendered";
  // the supplier moves the ship date until the goods are loaded; the forwarder and the agent move the arrival
  const canShip = (org.id === s.exporter || org.id === s.forwarder) && !s.checklist.some((i) => ["BL", "AWB", "CMR"].includes(i.type) && !!i.doc);
  const canArrive = org.id === s.forwarder || org.id === s.agent;
  const blocked = (it: ChecklistItem) => {
    if (isLater(it, s, now)) return tx(`From ${fmtDate(availableFrom(it, s)!, "en")}`, `من ${fmtDate(availableFrom(it, s)!, "ar")}`);
    if (issuing && it.type === "DO" && (!s.port?.paidAt || !(surrendered || s.port?.originalAt || s.originals?.how === "telex"))) return !s.port?.paidAt ? tx("After your charges are paid", "بعد دفع رسومكم") : tx("After the bill of lading is handed in", "بعد تسليم بوليصة الشحن");
    return "";
  };

  return frame(
    <>
      <div className="rise">
        {(session?.ws === "trade" || session?.ws === "broker") && (
          <Link href={`${HOME[session.ws!]}${session.ws === "trade" ? "shipment" : "file"}/?id=${s.id}`} className="mb-4 flex items-center gap-2 rounded-lg border border-line bg-surface-solid px-3 py-2 text-[13px] text-muted hover:text-fg">
            <ArrowLeft className="size-4 rtl:-scale-x-100" />{tx(`This is the page ${L(org.short)} sees. Back to ${s.id}`, `هذه الصفحة التي يراها ${L(org.short)}. العودة إلى ${s.id}`)}
          </Link>
        )}
        <div className="mb-1 flex items-center gap-1.5 text-[13px] text-muted"><Lock className="size-3.5" />{org.member ? tx(`For ${L(org.short)}, also in your Sila inbox`, `لـ ${L(org.short)}، وفي صندوقك في صلة أيضاً`) : tx(`Secure link for ${L(org.short)}`, `رابط آمن لـ ${L(org.short)}`)}</div>
        <h1 className="title text-[24px] text-fg sm:text-[28px]">{issuing ? tx("Arrival notice and delivery order", "إشعار الوصول وإذن التسليم") : tx("Documents for a shipment to Kuwait", "مستندات لشحنة إلى الكويت")}</h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
          {issuing ? tx(`When the ship is due, upload your arrival notice; ${L(st.orgs[s.broker ?? s.importer]?.short ?? { en: "", ar: "" })} sees your charges and the free days. Once they have paid and the bill of lading is ${blDoc?.ebl ? "surrendered" : "handed in"}, upload the delivery order. Both go straight into the shipment file.`, `عند قرب وصول السفينة ارفعوا إشعار الوصول، فيرى ${L(st.orgs[s.broker ?? s.importer]?.short ?? { en: "", ar: "" })} رسومكم والأيام المجانية. وبعد الدفع و${blDoc?.ebl ? "تسليم البوليصة الإلكترونية" : "تسليم أصل البوليصة"} ارفعوا إذن التسليم. يدخل كلاهما مباشرة إلى ملف الشحنة.`)
            : tx(`${L(from?.short ?? { en: "", ar: "" })} asked for ${items.length} documents. Upload each one here: Sila reads it, checks it against Kuwait's rules and the rest of the file, and tells you straight away if anything needs fixing, before you ship.`, `طلبت ${L(from?.short ?? { en: "", ar: "" })} ${items.length} مستندات. ارفع كل مستند هنا: تقرؤه صلة وتطابقه مع القواعد الكويتية وبقية الملف وتخبرك فوراً إن احتاج شيء إلى تصحيح قبل الشحن.`)}
        </p>
      </div>

      <Card className="mt-6 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0"><div className="ltr text-start font-mono text-[11.5px] text-faint">{s.id}{s.refs.invoice ? ` · ${s.refs.invoice}` : ""}</div><div className="text-[15px] font-semibold">{L(s.goods)}</div></div>
          <div className="text-[12.5px] text-muted">{tx("Buyer", "المشتري")}: <OrgLine org={st.orgs[s.importer]} className="font-medium text-fg" /></div>
        </div>
        <div className="mt-2"><RouteLine s={s} /></div>
      </Card>

      <Card className="mt-6">
        <CardHeader title={issuing ? tx("For this shipment", "لهذه الشحنة") : tx("What Kuwait needs from you", "ما تحتاجه الكويت منك")} sub={left ? (issuing ? tx("Each goes into the shipment file as soon as you sign it.", "يدخل كل منهما ملف الشحنة فور توقيعكم.") : tx(`${left} of ${items.length} still to upload`, `${left} من ${items.length} بانتظار الرفع`)) : tx("All submitted", "قُدّمت كلها")} />
        <ul className="divide-y divide-line">
          {items.map((it) => {
            const rule = st.rules.find((r) => r.id === it.rule);
            return (
              <li key={it.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="text-[14px] font-semibold">{L(it.label)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{L(MILESTONE[it.due].label)} · {fmtDate(it.dueAt, lang)} ({rel(it.dueAt, lang)})</div>
                  {rule && <div className="mt-0.5 text-[12px] text-faint">{L(rule.note)}</div>}
                  {it.type === "BL" && isOpen(it) && blPreference(s) && <div className="mt-1 text-[12.5px] font-medium text-sea-600">{L(blPreference(s)!)}</div>}
                  {SHEET[it.type] && isOpen(it) && (
                    <>
                      <button onClick={() => setHow(how === it.key ? null : it.key)} aria-expanded={how === it.key} className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
                        {tx("How to get it", "كيف تحصل عليه")}<ChevronDown className={cx("size-3.5 transition", how === it.key && "rotate-180")} />
                      </button>
                      {how === it.key && <HowTo sheet={SHEET[it.type]!} />}
                    </>
                  )}
                  {it.reason && (it.state === "needs_correction" || (it.addedBy === "customs" && isOpen(it))) && <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", it.addedBy === "customs" ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}><Wrench className="mt-px size-3.5 shrink-0" />{L(it.reason)}</div>}
                </div>
                <ItemBadge it={it} />
                {isOpen(it) && blocked(it) ? <span className="text-[12.5px] text-muted">{blocked(it)}</span>
                  : isOpen(it) ? <button onClick={() => setKey(it.key)} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{it.state === "needs_correction" ? tx("Fix", "تصحيح") : tx("Upload", "رفع")}</button>
                  : <CircleCheck className="size-5 text-ok" />}
              </li>
            );
          })}
        </ul>
      </Card>

      {s.declaration.state === "not_ready" && (canShip || canArrive) && <DatesUpdate s={s} me={me} ship={canShip} arrive={canArrive} />}
      <BuyerMessages s={s} me={me} />

      {!org.member && <Card className="mt-6 p-6">
        {claimed ? (
          <div className="flex items-start gap-3"><BadgeCheck className="size-6 text-sea-500" /><div><div className="text-[15px] font-semibold">{tx("Your Sila account is set up", "حسابك في صلة جاهز")}</div><p className="mt-1 text-[12.5px] text-muted">{tx("Sila is verifying your company. Once verified, every Kuwaiti buyer sees your documents as coming from a verified company.", "تتحقق صلة من شركتك. بعد التوثيق يرى كل المشترين في الكويت مستنداتك صادرة عن شركة موثّقة.")}</p></div></div>
        ) : (
          <>
            <h2 className="text-[15px] font-semibold">{tx("Keep a free Sila account (optional)", "احتفظ بحساب مجاني في صلة (اختياري)")}</h2>
            <p className="mt-1 text-[12.5px] text-muted">{tx("Verified once, it works for every buyer in Kuwait, and next time the request lands in your Sila inbox.", "يُوثّق مرة ويصلح لكل المشترين في الكويت، وفي المرة القادمة يصل الطلب إلى صندوقك في صلة.")}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div><label className={label}>{tx("Company", "الشركة")}</label><input readOnly value={L(org.name)} className={cx(field, "bg-surface-2")} /></div>
              <div><label className={label}>{tx("E-mail", "البريد")}</label><input readOnly value={org.email} className={cx(field, "ltr bg-surface-2")} /></div>
              <div><label className={label}>{tx("Your name", "اسمك")}</label><input value={name} onChange={(e) => setName(e.target.value)} className={field} /></div>
            </div>
            <button disabled={!name.trim()} onClick={() => { claimAccount(org.id, name); setClaimed(true); }} className={cx(btn.secondary, "mt-4")}>{tx("Create my account", "أنشئ حسابي")}</button>
          </>
        )}
      </Card>}
      <p className="mt-6 text-center text-[11.5px] text-faint">{tx("This page opens only this request. Documents stay inside Sila; e-mail only carried the link.", "تفتح هذه الصفحة هذا الطلب فقط. تبقى المستندات داخل صلة؛ البريد حمل الرابط فقط.")} · <Link href="/verify/" className="text-accent-text">{tx("Verify a document", "تحقق من مستند")}</Link></p>
      <SubmitModal key={key ?? "none"} s={s} itemKey={key} me={me} via={org.member ? "member" : "link"} onClose={() => setKey(null)} />
    </>,
  );
}

/**
 * Dates the party on the link knows best: the supplier the ship date, the agent the arrival, the forwarder both.
 * Every deadline on the file moves with them, and everyone on it is told.
 */
function DatesUpdate({ s, me, ship, arrive }: { s: Shipment; me: Me; ship: boolean; arrive: boolean }) {
  const { lang } = useT();
  const tx = useTx();
  const [etd, setEtd] = useState(kwDay(s.etd));
  const [eta, setEta] = useState(kwDay(s.eta));
  const [saved, setSaved] = useState(false);
  const changed = etd !== kwDay(s.etd) || eta !== kwDay(s.eta);
  const title = ship && arrive ? tx("The dates changed?", "تغيّرت المواعيد؟") : ship ? tx("The ship date changed?", "تغيّر موعد الشحن؟") : tx("The arrival date changed?", "تغيّر موعد الوصول؟");
  const now = ship && arrive ? tx(`Ships ${fmtDate(s.etd, lang)}, arrives ${fmtDate(s.eta, lang)}.`, `الشحن ${fmtDate(s.etd, lang)}، الوصول ${fmtDate(s.eta, lang)}.`) : ship ? tx(`Ships ${fmtDate(s.etd, lang)}.`, `الشحن ${fmtDate(s.etd, lang)}.`) : tx(`Arrives ${fmtDate(s.eta, lang)}.`, `الوصول ${fmtDate(s.eta, lang)}.`);
  return (
    <Card className="mt-6 px-5 py-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-[14px] font-semibold">{title}</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">{saved ? tx(`Saved. ${now} Everyone on the file was told.`, `حُفظ. ${now} أُبلغ كل أطراف الملف.`) : tx(`${now} Every deadline on the file moves with it, and everyone on it is told.`, `${now} تتحرك معه كل مواعيد الملف ويُبلَّغ كل أطرافه.`)}</p>
        </div>
        {ship && <div className="w-44"><input type="date" value={etd} onChange={(e) => { setEtd(e.target.value); setSaved(false); }} className={field} aria-label={tx("New ship date", "موعد الشحن الجديد")} /></div>}
        {arrive && <div className="w-44"><input type="date" min={etd} value={eta} onChange={(e) => { setEta(e.target.value); setSaved(false); }} className={field} aria-label={tx("New arrival date", "موعد الوصول الجديد")} /></div>}
        <button disabled={!changed || eta < etd} onClick={() => {
          // a later sailing pushes the arrival back by the same days unless the arrival was changed too
          const shift = eta === kwDay(s.eta) ? Math.round((new Date(etd).getTime() - new Date(kwDay(s.etd)).getTime()) / 86_400_000) : 0;
          const newEtd = onDay(s.etd, etd), newEta = shift ? new Date(new Date(s.eta).getTime() + shift * 86_400_000).toISOString() : onDay(s.eta, eta);
          updateDates(me.actor, s.id, newEtd, newEta); setSaved(true);
        }} className={btn.secondary}>{tx("Update", "حدّث")}</button>
      </div>
    </Card>
  );
}

/** Messages with the buyer about this shipment, from the link: questions, delays, anything that isn't a document. */
function BuyerMessages({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <Card className="mt-6">
      <CardHeader title={tx(`Messages with ${L(me.st.orgs[s.importer].short)}`, `الرسائل مع ${L(me.st.orgs[s.importer].short)}`)} sub={tx("About this shipment. Documents go in through the list above.", "حول هذه الشحنة. تُرسل المستندات عبر القائمة أعلاه.")} />
      <Thread me={me} other={s.importer} shipment={s.id} className="h-[420px]" />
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
