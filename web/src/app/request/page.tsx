"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, CircleCheck, FileUp, Lock, Wrench } from "lucide-react";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { ItemBadge, OrgLine, RouteLine, rel, useTx } from "@/components/sila/bits";
import { SubmitModal } from "@/components/sila/submit";
import { btn, Card, CardHeader, cx, Empty, field, label } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { MILESTONE } from "@/lib/sila/catalog";
import { isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { claimAccount, useSila } from "@/lib/sila/store";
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
  const me: Me = { ws: "trade", org, person, actor: { org: org.id, person: person.id }, role: "signatory", st };
  const items = s.checklist.filter((i) => i.owner === org.id && (req.keys.includes(i.key) || i.addedBy === "customs"));
  const left = items.filter(isOpen).length;
  const from = st.orgs[req.from];
  // the shipping agent is asked for one thing: the delivery order, issued here
  const issuing = org.id === s.agent && items.length > 0 && items.every((i) => i.type === "DO");
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  const surrendered = blItem?.doc ? st.docs[blItem.doc]?.ebl?.state === "surrendered" : false;

  return frame(
    <>
      <div className="rise">
        {(session?.ws === "trade" || session?.ws === "broker") && (
          <Link href={`${HOME[session.ws!]}${session.ws === "trade" ? "shipment" : "file"}/?id=${s.id}`} className="mb-4 flex items-center gap-2 rounded-lg border border-line bg-surface-solid px-3 py-2 text-[13px] text-muted hover:text-fg">
            <ArrowLeft className="size-4 rtl:-scale-x-100" />{tx(`This is the page ${L(org.short)} sees. Back to ${s.id}`, `هذه الصفحة التي يراها ${L(org.short)}. العودة إلى ${s.id}`)}
          </Link>
        )}
        <div className="mb-1 flex items-center gap-1.5 text-[13px] text-muted"><Lock className="size-3.5" />{org.member ? tx(`For ${L(org.short)}, also in your Sila inbox`, `لـ ${L(org.short)}، وفي صندوقك في صلة أيضاً`) : tx(`Secure link for ${L(org.short)}`, `رابط آمن لـ ${L(org.short)}`)}</div>
        <h1 className="title text-[24px] text-fg sm:text-[28px]">{issuing ? tx("Delivery order for a shipment", "إذن تسليم لشحنة") : tx("Documents for a shipment to Kuwait", "مستندات لشحنة إلى الكويت")}</h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
          {issuing ? tx(`${L(from?.short ?? { en: "", ar: "" })} ${surrendered ? "surrendered the electronic bill of lading to you" : "is handing in an original bill of lading"}. Issue the delivery order here once your charges are paid; it goes straight into the shipment file and the broker declares against it.`, `${surrendered ? `سلّمتكم ${L(from?.short ?? { en: "", ar: "" })} بوليصة الشحن الإلكترونية` : `تسلّمكم ${L(from?.short ?? { en: "", ar: "" })} أصل بوليصة الشحن`}. أصدروا إذن التسليم هنا بعد دفع رسومكم، فيدخل مباشرة إلى ملف الشحنة ويقدّم المخلّص البيان بموجبه.`)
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
        <CardHeader title={issuing ? tx("To issue", "للإصدار") : tx("What Kuwait needs from you", "ما تحتاجه الكويت منك")} sub={left ? (issuing ? tx("Issued into the shipment file as soon as you sign it.", "يدخل ملف الشحنة فور توقيعك.") : tx(`${left} of ${items.length} still to upload`, `${left} من ${items.length} بانتظار الرفع`)) : issuing ? tx("Issued", "صدر") : tx("All submitted", "قُدّمت كلها")} />
        <ul className="divide-y divide-line">
          {items.map((it) => {
            const rule = st.rules.find((r) => r.id === it.rule);
            return (
              <li key={it.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="text-[14px] font-semibold">{L(it.label)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{L(MILESTONE[it.due].label)} · {fmtDate(it.dueAt, lang)} ({rel(it.dueAt, lang)})</div>
                  {rule && <div className="mt-0.5 text-[12px] text-faint">{L(rule.note)}</div>}
                  {it.reason && (it.state === "needs_correction" || (it.addedBy === "customs" && isOpen(it))) && <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", it.addedBy === "customs" ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}><Wrench className="mt-px size-3.5 shrink-0" />{L(it.reason)}</div>}
                </div>
                <ItemBadge it={it} />
                {isOpen(it) ? <button onClick={() => setKey(it.key)} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{it.state === "needs_correction" ? tx("Fix", "تصحيح") : issuing ? tx("Issue", "أصدر") : tx("Upload", "رفع")}</button>
                  : <CircleCheck className="size-5 text-ok" />}
              </li>
            );
          })}
        </ul>
      </Card>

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

export default function Page() {
  return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>;
}
