"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Download, Forward, Undo2, PenLine } from "lucide-react";
import { COMPANIES, ENVELOPES, type Envelope, type LedgerEvent } from "@/lib/mock";
import { ENVELOPE_STATUS } from "@/lib/labels";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, btn } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import { LedgerTimeline } from "@/components/ledger";
import { SignDrawer } from "@/components/sign-drawer";

export function EnvelopeDetail({ id }: { id: string }) {
  const { t, L, lang } = useT();
  const initial = ENVELOPES.find((e) => e.id === id);
  const [env, setEnv] = useState<Envelope | undefined>(initial);
  const [open, setOpen] = useState(false);
  const [payer, setPayer] = useState<"me" | "them">("me");

  if (!env) return <p className="text-sm text-muted">Not found.</p>;
  const from = COMPANIES[env.from];
  const to = COMPANIES[env.to];
  const st = ENVELOPE_STATUS[env.status];
  const isDraft = env.status === "draft";
  const isAwaiting = env.status === "awaiting";
  const back = env.folder === "inbox" ? "/company/inbox" : env.folder === "drafts" ? "/company/drafts" : env.folder === "sent" ? "/company/sent" : "/company/archive";

  const addEvent = (action: LedgerEvent["action"], status: Envelope["status"]) =>
    setEnv({
      ...env,
      status,
      events: [...env.events, { seq: (env.events.at(-1)?.seq ?? 0) + 1, at: new Date().toISOString(), action, actor: { en: "Gulf Horizon Trading", ar: "شركة الأفق الخليجي" }, hash: Math.random().toString(16).slice(2).padEnd(64, "0").slice(0, 64), anchored: false }],
    });

  const titleDoc = env.docs.find((d) => d.cls === "full");
  const fields = isDraft
    ? [
        { label: lang === "ar" ? "الإجراء" : "Action", value: lang === "ar" ? "نقل الحيازة والإرسال" : "Transfer possession and send" },
        { label: t("to"), value: L(to.name) },
        { label: t("documents"), value: env.docs.map((d) => `${d.code} ${d.number}`).join(", "), mono: true },
        { label: t("price"), value: `${env.price} ${t("units")} · ${payer === "me" ? t("iPay") : t("recipientPays")}` },
        { label: lang === "ar" ? "بصمة المستند" : "Document fingerprint", value: "sha256 3f9c1e…a41d07", mono: true },
      ]
    : [
        { label: lang === "ar" ? "الإجراء" : "Action", value: lang === "ar" ? "قبول الاستلام وحيازة البوليصة" : "Accept delivery and take possession of eBL" },
        { label: t("from"), value: L(from.name) },
        { label: lang === "ar" ? "مستند الملكية" : "Title document", value: titleDoc ? `${titleDoc.code} ${titleDoc.number}` : "—", mono: true },
        { label: t("documents"), value: `${env.docs.length}` },
      ];

  return (
    <>
      <Link href={back} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4 rtl:rotate-180" />{t("back")}</Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="ltr text-start font-mono text-xs text-muted">{env.id}</div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{L(env.subject)}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Badge tone={st.tone}>{L(st.label)}</Badge>
            <span>{t("from")} <b className="font-medium text-ink">{L(from.name)}</b></span>
            <span>{lang === "ar" ? "←" : "→"}</span>
            <span>{t("to")} <b className="font-medium text-ink">{L(to.name)}</b></span>
            <span>· {fmtDate(env.date, lang, true)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAwaiting && (
            <>
              <button className={btn.danger}><Undo2 className="size-4" />{lang === "ar" ? "إعادة" : "Return"}</button>
              <button onClick={() => setOpen(true)} className={btn.primary}><CheckCircle2 className="size-4" />{lang === "ar" ? "قبول وتوقيع" : "Accept & sign"}</button>
            </>
          )}
          {isDraft && <button onClick={() => setOpen(true)} className={btn.primary}><PenLine className="size-4" />{t("signAndSend")}</button>}
          {!isDraft && !isAwaiting && (
            <>
              <button className={btn.secondary}><Download className="size-4" />{t("download")}</button>
              <button className={btn.secondary}><Forward className="size-4 rtl:rotate-180" />{lang === "ar" ? "إعادة توجيه" : "Forward"}</button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {L(env.message) && (
            <Card className="p-5">
              <div className="text-xs font-medium text-muted">{t("message")}</div>
              <p className="mt-1 text-sm leading-relaxed">{L(env.message)}</p>
            </Card>
          )}
          <Card>
            <CardHeader title={t("documents")} sub={lang === "ar" ? "مستندات الملكية تنتقل لحائز واحد فقط في كل مرة." : "Title documents move to exactly one holder at a time."} />
            <DocList docs={env.docs} />
          </Card>
          {isDraft && (
            <Card className="p-5">
              <div className="mb-3 text-sm font-medium">{t("whoPays")}</div>
              <div className="flex flex-wrap gap-2">
                {(["me", "them"] as const).map((p) => (
                  <button key={p} onClick={() => setPayer(p)} className={payer === p ? btn.primary : btn.secondary}>{p === "me" ? t("iPay") : t("recipientPays")}</button>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">{t("price")}: <b className="text-ink">{env.price} {t("units")}</b></p>
            </Card>
          )}
        </div>
        <Card>
          <CardHeader title={t("chainOfCustody")} sub={lang === "ar" ? "كل خطوة موقّعة ومرتبطة بسلسلة تجزئة، وتُثبت دورياً." : "Every step is signed, hash-chained and periodically anchored."} />
          <LedgerTimeline events={env.events} />
        </Card>
      </div>

      <SignDrawer
        open={open}
        onClose={() => setOpen(false)}
        title={L(env.subject)}
        fields={fields}
        confirmLabel={isDraft ? t("signAndSend") : lang === "ar" ? "قبول وتوقيع" : "Accept & sign"}
        onSigned={() =>
          isDraft
            ? addEvent({ en: `Sent to ${to.name.en}`, ar: `إرسال إلى ${to.name.ar}` }, "sent")
            : addEvent({ en: "Accepted — possession taken", ar: "تم القبول — انتقال الحيازة" }, "delivered")
        }
      />
    </>
  );
}
