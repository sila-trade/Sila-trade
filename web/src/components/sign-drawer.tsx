"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Fingerprint, KeyRound, LoaderCircle, Mail, PenLine, ShieldCheck, Smartphone, TriangleAlert, X } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { tidy } from "@/lib/i18n";
import { ApiError } from "@/lib/live/api";
import { beginSigning, finishSigning, holdSignature, type Begun, type Method } from "@/lib/live/sign";
import { LIVE } from "@/lib/mode";
import { hash as fakeHash } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { fmtDate, fmtTime, short } from "@/lib/format";
import { useT } from "./i18n-provider";
import { btn, cx, field, Layer, useFocusTrap } from "./ui";

export type SignField = { label: string; value: string; mono?: boolean };
export type SignTone = "company" | "broker" | "gov" | "admin" | "danger";

type Props = {
  open: boolean;
  onClose: () => void;
  onSigned: () => void;
  title: string;
  fields: SignField[];
  tone?: SignTone;
  confirmLabel?: string;
  /** who signs; defaults to the signed-in person (the request link has no session) */
  signer?: { name: Bi; role: Bi; org: Bi; unnamed?: boolean };
  /** the act signed: its command and what it acts on (the file, the broker, the paper, the post); the signature is for it alone */
  act: { name: string; subject?: string };
  /** a document signed and sent: the signer certifies what it states is accurate, in the statement it signs */
  certify?: boolean;
};


/** How a person signs in the live product (server: auth/signing.ts). */
const LIVE_METHODS: Record<Method, [typeof Fingerprint, Bi, Bi]> = {
  idp: [KeyRound, { en: "Sign in again", ar: "سجّلوا الدخول مرة أخرى" }, { en: "Your password or passkey, then not again for 15 minutes", ar: "كلمة المرور أو مفتاح المرور، ثم لا تُطلب مجدداً لمدة 15 دقيقة" }],
  name: [PenLine, { en: "Your full name", ar: "اسمكم الكامل" }, { en: "Typed on this request link", ar: "يُكتب على رابط الطلب هذا" }],
  code: [Mail, { en: "Your full name and the code Sila e-mailed", ar: "اسمكم الكامل والرمز الذي أرسلته صلة" }, { en: "Sent to your company's address on record", ar: "أُرسل إلى عنوان شركتكم المسجّل" }],
};

/**
 * Signing ceremony for every consequential action. Mounting a fresh panel on each open resets its state. In the live
 * product the statement is fixed and hashed on the server as the panel opens, the signer proves it is them, and the
 * signature goes with the act; the demo walks through the same steps without a server.
 */
export function SignDrawer(props: Props) {
  return props.open ? <Layer><Panel {...props} /></Layer> : null;
}

function Panel({ onClose, onSigned, title, fields, tone = "company", confirmLabel, signer, act, certify }: Props) {
  const { t, L, lang } = useT();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  const me = useMe();
  const [method, setMethod] = useState<"passkey" | "mobileid" | Method>("passkey");
  const [begun, setBegun] = useState<Begun | null>(null);
  const [secret, setSecret] = useState("");
  const [mailed, setMailed] = useState("");
  const [error, setError] = useState("");
  const [agree, setAgree] = useState(false);
  // (a document's sender certifies, by signing, that what it states is accurate: its origin, its goods, its figures)
  const certified = tx("I certify that what this document states is accurate.", "أشهد بأن ما يذكره هذا المستند صحيح.");
  const [phase, setPhase] = useState<"idle" | "signing" | "done">("idle");
  // signed: "Signed" shows a moment, then the panel eases out before the act goes on
  const [leaving, setLeaving] = useState(false);
  // the act goes on (the form behind stays hidden until it has), then the panel is gone
  const finish = (hold: number) => setTimeout(() => {
    setLeaving(true);
    setTimeout(() => { Promise.resolve(onSigned() as unknown).finally(onClose); }, 320);
  }, hold);
  const [signedAt, setSignedAt] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, true);

  // the signatory is the signed-in person, acting for their organisation
  // someone on a request link Sila knows only by its company's e-mail signs with the name they type below
  // on a request link whoever holds the link signs, with the name they type: no name is shown for them
  // on a link, the code was typed a little while ago in this browser: the same person signs again, without a new one
  const again = LIVE && begun?.confirmed && begun.name ? begun.name : "";
  const unnamed = !again && ((signer ? !!signer.unnamed : !!me?.person.unnamed) || (LIVE && !!begun?.methods.length && begun.methods.every((m) => m === "name" || m === "code")));
  const who = { name: again ? { en: again, ar: again } : unnamed ? (begun?.signatories?.length ? { en: "The signatory you choose below", ar: "المفوض الذي تختارونه أدناه" } : { en: "The name you type below", ar: "الاسم الذي تكتبونه أدناه" }) : signer?.name ?? me?.person.name ?? { en: "—", ar: "—" },
    role: unnamed || again ? { en: "", ar: "" } : signer?.role ?? me?.person.role ?? { en: "", ar: "" }, org: signer?.org ?? me?.org.name ?? { en: "", ar: "" } };
  const demoDigest = useMemo(() => fakeHash(title + "|" + fields.map((f) => `${f.label}=${f.value}`).join("|")), [title, fields]);
  const digest = LIVE ? begun?.digest ?? "" : demoDigest;
  const code = (parseInt(demoDigest.slice(0, 2), 16) % 90) + 10;
  const sigId = LIVE ? begun?.id.slice(0, 8).toUpperCase() ?? "" : `SIG-${demoDigest.slice(8, 12).toUpperCase()}-${demoDigest.slice(20, 26).toUpperCase()}`;
  const methods: ("passkey" | "mobileid" | Method)[] = LIVE ? begun?.methods ?? [] : ["passkey", "mobileid"];

  const message = (e: unknown) => {
    if (e instanceof ApiError) {
      if (e.code === "popup_blocked") return tx("Your browser blocked the signing window. Allow pop-ups for Sila, then sign again.", "منع متصفحكم نافذة التوقيع. اسمحوا بالنوافذ المنبثقة لصلة ثم وقّعوا من جديد.");
      if (e.code === "cancelled" || e.code === "access_denied") return tx("The signing window closed before you signed in.", "أُغلقت نافذة التوقيع قبل أن تسجّلوا الدخول.");
      if (e.code === "not_this_person") return tx("Sign in as yourself to sign. Someone else's sign-in doesn't sign for you.", "سجّلوا الدخول بحسابكم أنتم لتوقّعوا. دخول شخص آخر لا يوقّع عنكم.");
      if (e.code === "signed_out") return tx("You were signed out. Sign in again, then sign.", "خرجتم من صلة. سجّلوا الدخول مجدداً ثم وقّعوا.");
      if (e.code === "too_many_attempts") return tx("Too many attempts. Wait a few minutes and try again.", "محاولات كثيرة. انتظروا بضع دقائق ثم حاولوا مرة أخرى.");
      if (e.code === "no_signature" || e.code === "already_used" || e.code === "not_signed_yet") return tx("This signing expired. Close it and sign again.", "انتهت مهلة هذا التوقيع. أغلقوه ووقّعوا من جديد.");
      if (e.code === "type_your_full_name") return begun?.signatories?.length ? tx("Choose who signs.", "اختاروا من يوقّع.") : tx("Type your full name.", "اكتبوا اسمكم الكامل.");
      if (e.code === "not_a_signatory") return tx("Choose one of your company's authorised signatories.", "اختاروا أحد المفوضين بالتوقيع لدى شركتكم.");
      if (e.code === "wrong_code") return tx("That isn't the code Sila e-mailed. Type the code from the latest e-mail.", "هذا ليس الرمز الذي أرسلته صلة. اكتبوا الرمز من آخر رسالة.");
      if (e.code === "code_needed") return tx("Type the code Sila e-mailed.", "اكتبوا الرمز الذي أرسلته صلة.");
    }
    return e instanceof Error ? e.message : String(e);
  };

  // live: the statement is fixed (and hashed on the server) when the panel opens
  useEffect(() => {
    if (!LIVE) return;
    let on = true;
    beginSigning({ title, fields: [...fields.map(({ label, value }) => ({ label, value })), ...(certify ? [{ label: tx("Certified", "إقرار"), value: certified }] : [])], act })
      .then((b) => { if (on) { setBegun(b); setMethod(b.methods[0]); } })
      .catch((e) => { if (on) setError(message(e)); });
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && phase === "idle") onClose(); };
    window.addEventListener("keydown", k);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = prev; };
  }, [phase, onClose]);

  const sign = async () => {
    if (LIVE) {
      if (!begun) return;
      setError(""); setPhase("signing");
      try {
        const r = await finishSigning(begun, method as Method, secret, lang, mailed);
        // the signature goes with the act the signer confirms, and with nothing else
        holdSignature(r.signature);
        setSignedAt(new Date().toISOString()); setPhase("done");
        finish(1100);
      } catch (e) { setPhase("idle"); setError(message(e)); }
      return;
    }
    setPhase("signing");
    // Prototype: simulates the WebAuthn / Kuwait Mobile ID round-trip.
    setTimeout(() => {
      setSignedAt(new Date().toISOString());
      setPhase("done");
      finish(1300);
    }, method === "mobileid" ? 2600 : 1500);
  };

  // an agency's official act is its own, not customs'
  const agency = me?.org.kind === "agency" ? me.org.short : undefined;
  const kind = tone === "gov" || tone === "danger"
    ? agency ? tx(`Official act · ${agency.en}`, `إجراء رسمي · ${agency.ar}`) : tx("Official act · Customs", "إجراء رسمي · الجمارك")
    : tone === "admin" ? tx("Operator act · Sila operations", "إجراء تشغيلي · عمليات صلة")
    : tone === "broker" ? tx("Licensed broker's signature", "توقيع المخلّص المرخّص")
    : tx("Company signature", "توقيع الشركة");

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className={cx("absolute inset-0 bg-navy-900/35 backdrop-blur-[3px]", leaving && "clear")} onClick={phase === "idle" ? onClose : undefined} />
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal aria-label={t("signTitle")}
        className={cx(leaving ? "sink" : "rise", "relative outline-none flex h-full w-full max-w-[468px] flex-col border-s border-line bg-surface-solid text-fg shadow-[0_0_80px_-20px_rgb(6_18_42/0.45)]")}>
        {/* header */}
        <div className="border-b border-line px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="title text-[19px] text-fg">{tx("Review and sign", "المراجعة والتوقيع")}</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">{kind}</p>
            </div>
            <button onClick={onClose} disabled={phase !== "idle"} className="-me-2 rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-30" aria-label={t("close")}>
              <X className="size-4" />
            </button>
          </div>
          {/* what is signed, and who signs it */}
          <p className="mt-3 text-[15px] font-semibold leading-snug text-fg">{title}</p>
          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-700 text-[11px] font-semibold text-white">
              {L(unnamed ? who.org : who.name).split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <div className="min-w-0 text-[12.5px] leading-snug">
              <div className="truncate"><span className="text-muted">{tx("Signed by", "يوقّع")} </span><span className="font-semibold text-fg">{L(who.name)}</span>{L(who.role) && <span className="text-muted"> · {L(who.role)}</span>}</div>
              <div className="truncate text-muted">{L(who.org)}</div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {phase === "idle" && (
            <>
              <dl className="overflow-hidden rounded-xl border border-line bg-surface-solid/80">
                {fields.map((f, i) => (
                  <div key={`${f.label}-${i}`} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line px-4 py-2.5 last:border-b-0 sm:grid-cols-[8.5rem_1fr]">
                    <dt className="text-[12px] text-muted">{f.label}</dt>
                    <dd className={cx("min-w-0 break-words text-[13px] font-medium text-fg", f.mono && "ltr text-start font-mono text-[12px]")}>{f.value}</dd>
                  </div>
                ))}
              </dl>
              {/* how the signature is made and kept, on demand */}
              <details className="group -mt-2 text-[12.5px]">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-medium text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
                  {tx("Details", "التفاصيل")}<ChevronDown className="size-3.5 transition group-open:rotate-180" />
                </summary>
                <dl className="mt-2 space-y-1.5 rounded-xl bg-surface-2 px-4 py-3">
                  <div className="grid grid-cols-[7.5rem_1fr] gap-3 sm:grid-cols-[8.5rem_1fr]">
                    <dt className="text-muted">{tx("Signed digest", "البصمة الموقّعة")}</dt>
                    <dd className="ltr break-all text-start font-mono text-[12px] text-muted">{digest ? `sha256 ${short(digest)}` : "…"}</dd>
                  </div>
                  <p className="leading-relaxed text-muted">{tx("The signature covers exactly the details above. It is kept with them in the evidence ledger.", "يشمل التوقيع التفاصيل أعلاه تماماً، ويُحفظ معها في سجل الأدلة.")}</p>
                </dl>
              </details>

              {tone === "danger" && (
                <div className="flex items-start gap-2.5 rounded-xl border border-bad/25 bg-bad-soft px-3.5 py-3 text-[12.5px] text-bad">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  {tx("This is a negative decision. The affected party is notified with the reason you gave.", "هذا قرار سلبي. سيُبلَّغ الطرف المعني بالسبب الذي ذكرتموه.")}
                </div>
              )}

              <div>
                <div className="mb-2 text-[13px] font-semibold">{t("signWith")}</div>
                {LIVE && !begun && !error && <p className="text-[12.5px] text-muted">{tx("Preparing the statement…", "جارٍ تجهيز الإقرار…")}</p>}
                <div className="grid gap-2">
                  {methods.map((k) => {
                    const [Icon, label, sub] = k === "mobileid" ? [Smartphone, t("signingMobileId"), tx("Qualified certificate · PACI", "شهادة معتمدة · الهيئة العامة للمعلومات المدنية")] as const
                      : LIVE && k === "code" && begun?.confirmed ? [LIVE_METHODS.code[0], tx(`Code confirmed at ${fmtTime(begun.confirmed.at, "en")}`, `أُكّد الرمز عند ${fmtTime(begun.confirmed.at, "ar")}`), tx(`Not asked again until ${fmtTime(begun.confirmed.until, "en")}`, `لا يُطلب مجدداً قبل ${fmtTime(begun.confirmed.until, "ar")}`)] as const
                      : LIVE && k === "code" && begun?.to ? [LIVE_METHODS.code[0], L(LIVE_METHODS.code[1]), tx(`Sent to ${begun.to}, then not asked again for 15 minutes`, `أُرسل إلى ${begun.to}، ثم لا يُطلب مجدداً لمدة 15 دقيقة`)] as const
                      : LIVE && k === "idp" && begun?.confirmed ? [LIVE_METHODS.idp[0], tx(`Password confirmed at ${fmtTime(begun.confirmed.at, "en")}`, `أُكّدت كلمة المرور عند ${fmtTime(begun.confirmed.at, "ar")}`), tx(`Not asked again until ${fmtTime(begun.confirmed.until, "en")}`, `لا تُطلب مجدداً قبل ${fmtTime(begun.confirmed.until, "ar")}`)] as const
                      : LIVE && k === "name" && begun?.signatories?.length ? [LIVE_METHODS.name[0], L(LIVE_METHODS.name[1]), tx("One of your company's authorised signatories", "أحد المفوضين بالتوقيع لدى شركتكم")] as const
                      : LIVE && k !== "passkey" ? [LIVE_METHODS[k][0], L(LIVE_METHODS[k][1]), L(LIVE_METHODS[k][2])] as const
                      : [Fingerprint, t("signingPasskey"), tx("FIDO2 · bound to this device", "FIDO2 · مرتبط بهذا الجهاز")] as const;
                    return (
                    <label key={k} className={cx(
                      "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition",
                      method === k ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(43_92_158/0.6)]" : "border-line bg-surface-solid/50 hover:border-line-strong",
                    )}>
                      <input type="radio" name="sign-method" className="sr-only" checked={method === k} onChange={() => { setMethod(k); setSecret(""); setError(""); }} />
                      <span className={cx("grid size-9 place-items-center rounded-lg", method === k ? "bg-accent text-white" : "bg-surface-2 text-muted")}><Icon className="size-[18px]" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold">{label}</span>
                        <span className="block text-[12px] text-muted">{sub}</span>
                      </span>
                      <span className={cx("grid size-4 place-items-center rounded-full border", method === k ? "border-sea-500" : "border-line-strong")}>
                        {method === k && <span className="size-2 rounded-full bg-sea-500" />}
                      </span>
                    </label>
                    );
                  })}
                </div>
                {LIVE && begun && !begun.confirmed && (method === "name" || method === "code") && !!begun.signatories?.length && (
                  <select id="sign-name" aria-label={tx("Who signs", "من يوقّع")} value={secret} onChange={(e) => setSecret(e.target.value)} className={cx(field, "mt-2")}>
                    <option value="">{tx("Who signs", "من يوقّع")}</option>
                    {begun.signatories.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                )}
                {LIVE && begun && !begun.confirmed && (method === "name" || method === "code") && !begun.signatories?.length && (
                  <input id="sign-name" aria-label={L(LIVE_METHODS.name[1])} placeholder={method === "code" ? L(LIVE_METHODS.name[1]) : undefined} value={secret} onChange={(e) => setSecret(e.target.value)}
                    type="text" maxLength={120} autoComplete="name" className={cx(field, "mt-2")} />
                )}
                {LIVE && begun && !begun.confirmed && method === "code" && (
                  <input id="sign-code" aria-label={tx("The code from the e-mail", "الرمز من الرسالة")} placeholder={tx("The code from the e-mail", "الرمز من الرسالة")} value={mailed}
                    onChange={(e) => setMailed(e.target.value.replace(/\D/g, "").slice(0, 6))} type="text" inputMode="numeric" autoComplete="one-time-code" className={cx(field, "ltr mt-2 font-mono tracking-widest")} />
                )}
                {error && <p role="alert" className="mt-2 text-[12.5px] text-bad">{error}</p>}
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-solid/50 p-3.5 text-[12.5px] leading-relaxed">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#0e2a4f]" />
                <span>{certify ? `${certified} ${t("confirmFinal")}` : t("confirmFinal")}</span>
              </label>
            </>
          )}

          {phase === "signing" && (
            <div className="rise flex flex-col items-center px-2 py-10 text-center">
              <div className="relative grid size-36 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-sea-300/30 [animation-duration:1.8s]" />
                <span className="absolute inset-3 rounded-full border border-sea-300/60" />
                <span className="absolute inset-6 rounded-full bg-white shadow-[0_12px_40px_-12px_rgb(43_92_158/0.6)]" />
                {method === "passkey" || method === "idp"
                  ? <Fingerprint className="relative size-12 text-sea-600" strokeWidth={1.3} />
                  : LIVE ? <LoaderCircle className="relative size-10 animate-spin text-sea-600" strokeWidth={1.5} />
                  : <span className="ltr relative font-mono text-[34px] font-semibold tracking-wider text-navy-800">{code}</span>}
              </div>
              <div className="mt-6 text-[14px] font-semibold">{t("signing")}</div>
              <p className="mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-muted">
                {method === "idp" && begun?.confirmed ? tx("Checking…", "جارٍ التحقق…")
                  : method === "idp"
                  ? tx("Sign in again in the window that opened. It closes by itself once you have.", "سجّلوا الدخول مرة أخرى في النافذة التي فُتحت. تُغلق وحدها بعد ذلك.")
                  : method === "passkey"
                  ? tx("Confirm with your fingerprint, face or device PIN.", "أكّدوا باستخدام البصمة أو الوجه أو رمز الجهاز.")
                  : LIVE ? tx("Checking…", "جارٍ التحقق…")
                  : tx(`Open Kuwait Mobile ID on your phone and confirm the code ${code}.`, `افتحوا تطبيق هويتي على هاتفكم وأكّدوا الرمز ${code}.`)}
              </p>
              {!LIVE && <>
                <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full origin-[0%_50%] rounded-full bg-sea-500 rtl:origin-[100%_50%]" style={{ animation: `sila-sign ${method === "mobileid" ? 2.6 : 1.5}s linear forwards` }} />
                </div>
                <style>{"@keyframes sila-sign{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>
              </>}
            </div>
          )}

          {phase === "done" && (
            <div className="rise flex flex-col items-center px-2 py-8 text-center">
              <span className="grid size-20 place-items-center rounded-full bg-ok text-white shadow-[0_16px_40px_-16px_rgb(27_127_107/0.8)]"><Check className="size-9" strokeWidth={2.2} /></span>
              <div className="title mt-5 text-[20px] text-fg">{t("signed")}</div>
              <dl className="mt-6 w-full divide-y divide-line rounded-xl border border-line bg-surface-solid/80 text-start text-[12px]">
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Signature", "التوقيع")}</dt><dd className="ltr font-mono">{sigId}</dd></div>
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Time", "الوقت")}</dt><dd>{fmtDate(signedAt, lang, true)}</dd></div>
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Method", "الطريقة")}</dt><dd>{LIVE ? L(LIVE_METHODS[method as Method][1]) : method === "passkey" ? t("signingPasskey") : t("signingMobileId")}</dd></div>
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Evidence ledger", "سجل الأدلة")}</dt><dd className={LIVE ? "" : "text-warn"}>{LIVE ? tx("Recorded with the act", "يُسجَّل مع الإجراء") : t("pendingAnchor")}</dd></div>
              </dl>
            </div>
          )}
        </div>

        <div className="border-t border-line bg-white/60 px-6 py-4 backdrop-blur">
          {phase === "idle" ? (
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={onClose} className={cx(btn.ghost, "flex-1 sm:flex-none")}>{t("cancel")}</button>
              <button onClick={() => void sign()} disabled={!agree || (LIVE && (!begun || (!begun.confirmed && (((method === "name" || method === "code") && !secret.trim()) || (method === "code" && mailed.length !== 6)))))} className={cx(tone === "danger" ? btn.danger : btn.primary, "flex-[2] py-3")}>
                <KeyRound className="size-4" />{confirmLabel ?? t("sign")}
              </button>
            </div>
          ) : (
            <div className={cx("flex items-center justify-center gap-2 py-2.5 text-[13px] font-semibold", phase === "done" ? "text-ok" : "text-muted")}>
              {phase === "done" ? <><ShieldCheck className="size-4" />{t("signed")}</> : <><LoaderCircle className="size-4 animate-spin" />{t("signing")}</>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
