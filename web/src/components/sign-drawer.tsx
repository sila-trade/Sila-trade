"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Fingerprint, KeyRound, LoaderCircle, Mail, PenLine, ShieldCheck, Smartphone, TriangleAlert, X } from "lucide-react";
import { type Bi, initialsOf } from "@/lib/i18n";
import { ApiError } from "@/lib/live/api";
import { beginSigning, finishSigning, holdSignature, resendCode, type Begun, type Method } from "@/lib/live/sign";
import type { SignedAct } from "@/lib/sila/actions";
import { certifyWords, statementOf } from "@/lib/sila/statement";
import type { Actor } from "@/lib/sila/policy";
import type { State } from "@/lib/sila/types";
import { currentMe, signInHere } from "@/lib/live/session";
import { LIVE } from "@/lib/mode";
import { hash as fakeHash } from "@/lib/sila/engine";
import { signKindWords } from "@/lib/sila/acts-words";
import { useMe } from "@/lib/sila/me";
import { fmtDate, short } from "@/lib/format";
import { useT } from "./i18n-provider";
import { Backdrop, Btn, btn, cx, field, iconTap, Layer, Select, useFocusTrap, Pair } from "./ui";
import { needOf } from "@/lib/sila/ui-words";
import { codeConfirmedWords, codeSentAtWords, codeSentToWords, mobileIdCodeWords, notAskedUntilWords, passwordConfirmedWords } from "@/lib/sila/sign-words";
import { SIGN_UI } from "@/lib/sila/doc-ui";
import { clock } from "@/lib/sila/env";
import { useSay } from "@/components/sila/bits";
import { typedDigits } from "@/lib/sila/paper-number";
import { TEXT_MAX } from "@/lib/sila/types";
import { retryWords } from "@/lib/sila/live-ui";

export type SignField = { label: string; value: string; mono?: boolean };

export type SignTone = "company" | "broker" | "gov" | "admin" | "danger";

type Props<A extends SignedAct = SignedAct> = {
  open: boolean;
  onClose: () => void;
  /** the act, sent with the arguments signed (held from the moment the panel opened) */
  onSigned: (args: A["args"], act: A) => unknown;
  tone?: SignTone;
  confirmLabel?: string;
  /** who signs; defaults to the signed-in person (the request link has no session) */
  signer?: { name: Bi; role: Bi; org: Bi; unnamed?: boolean };
  /** the act signed: its command and the arguments it is sent with, the same ones `onSigned` sends; the signature is for
   * that act with that data alone (audit 228 KSEC-02) */
  act: A;
  /** the records the statement is built on, and who signs: the signed-in seat's unless given (a bill's carrier on its
   * link) */
  on?: { st: State; actor: Actor };
  /** a choice the signer makes before signing, shown above what is signed (its value is among the fields): the importer's
   * consent to send its files to customs before arrival (audit t2-06) */
  choice?: ReactNode;
};


/** How a person signs in the live product (server: auth/signing.ts). */
const LIVE_METHODS: Record<Method, [typeof Fingerprint, Bi, Bi]> = {
  idp: [KeyRound, SIGN_UI.methodIdp, SIGN_UI.methodIdpSub],
  name: [PenLine, SIGN_UI.methodName, SIGN_UI.methodNameSub],
  code: [Mail, SIGN_UI.methodCode, SIGN_UI.methodCodeSub],
};

/**
 * Signing ceremony for every consequential action. Mounting a fresh panel on each open resets its state. In the live
 * product the statement is fixed and hashed on the server as the panel opens, the signer proves it is them, and the
 * signature goes with the act; the demo walks through the same steps without a server.
 */
export function SignDrawer<A extends SignedAct>(props: Props<A>) {
  return props.open ? <Layer><Panel {...(props as unknown as Props)} /></Layer> : null;
}

function Panel({ onClose, onSigned, tone = "company", confirmLabel, signer, act: opened, on, choice }: Props) {

  const say = useSay();
  const { t, L, lang } = useT();
  const me = useMe();
  const [method, setMethod] = useState<"passkey" | "mobileid" | Method>("passkey");
  // the statement Sila fixed, for what the panel showed when it was fixed: one fixed for anything else is no longer it
  const [made, setMade] = useState<{ b: Begun; for: string; act: SignedAct } | null>(null);
  const setBegun = (b: Begun | null) => setMade(b ? { b, for: shown, act: opened } : null);
  const [secret, setSecret] = useState("");
  const [mailed, setMailed] = useState("");
  const [error, setError] = useState("");
  // signed out with the form filled: signed in again in a window of its own, the form kept (run C5, 14 December)
  const [out, setOut] = useState(false);
  const [agree, setAgree] = useState(false);
  const [phase, setPhase] = useState<"idle" | "signing" | "done">("idle");
  // what is signed is what the act does: its statement is built from the act's data and Sila's records (lib/sila/
  // statement.ts). Live, the server builds it, fixes and hashes it when the panel opens, and again whenever the act
  // changes before it is signed (a choice made in the panel: the consent to send files to customs); the screen shows the
  // server's, and until it comes the same built from this page's records (audit 228 KSEC-02)
  const by = on ?? me;
  const shown = JSON.stringify({ act: opened, lang });
  const begun = made && (made.for === shown || phase !== "idle") ? made.b : null;
  const act = LIVE ? made?.act ?? opened : opened;
  const said = (LIVE && begun?.statement) || (by ? statementOf(by.st, by.actor, opened) : { title: SIGN_UI.couldNotSign, fields: [] });
  // (a document's sender certifies, by signing, what it states: its own as accurate, another's to its knowledge)
  const title = L(said.title), certify = !!said.certify, certified = said.certify ? say(certifyWords(said.certify)) : "";
  const fields = said.fields.map((f) => ({ label: L(f.label), value: L(f.value), mono: f.mono }));
  // signed: "Signed" shows a moment, then the panel eases out before the act goes on
  const [leaving, setLeaving] = useState(false);
  // the act goes on (the form behind stays hidden until it has), then the panel is gone
  const finish = (hold: number) => setTimeout(() => {
    setLeaving(true);
    setTimeout(() => { Promise.resolve(onSigned(act.args, act)).finally(onClose); }, 320);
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
  // (the name once typed, or the signatory once chosen, is the one shown, and stays on the receipt: it read "Signed by
  // The name you type below" on a signature already recorded; audit of 15 November)
  const typed = unnamed && (method === "name" || method === "code") ? secret.trim() : "";
  const who = { name: again ? { en: again, ar: again } : typed ? { en: typed, ar: typed } : unnamed ? (begun?.signatories?.length ? SIGN_UI.theSignatoryYouChoose : SIGN_UI.theNameYouType) : signer?.name ?? me?.person.name ?? { en: "—", ar: "—" },
    role: unnamed || again ? { en: "", ar: "" } : signer?.role ?? me?.person.role ?? { en: "", ar: "" }, org: signer?.org ?? me?.org.name ?? { en: "", ar: "" } };
  const demoDigest = fakeHash(title + "|" + fields.map((f) => `${f.label}=${f.value}`).join("|"));
  const digest = LIVE ? begun?.digest ?? "" : demoDigest;
  const code = (parseInt(demoDigest.slice(0, 2), 16) % 90) + 10;
  const sigId = LIVE ? begun?.id.slice(0, 8).toUpperCase() ?? "" : `SIG-${demoDigest.slice(8, 12).toUpperCase()}-${demoDigest.slice(20, 26).toUpperCase()}`;
  // (the demo offers only what the live build has: Kuwait Mobile ID waits on PACI's integration, connections.ts; audit WRD-015)
  const methods: ("passkey" | "mobileid" | Method)[] = LIVE ? begun?.methods ?? [] : ["passkey"];

  const message = (e: unknown) => {
    setOut(e instanceof ApiError && e.code === "signed_out");
    if (e instanceof ApiError) {
      if (e.code === "popup_blocked") return say(SIGN_UI.yourBrowserBlockedTheSigning);
      if (e.code === "cancelled" || e.code === "access_denied") return say(SIGN_UI.theSigningWindowClosedBefore);
      if (e.code === "not_this_person") return say(SIGN_UI.signInAsYourselfTo);
      if (e.code === "signed_out") return say(SIGN_UI.youWereSignedOutSign);
      if (e.code === "too_many_attempts") return say(retryWords(e, clock()) ?? SIGN_UI.tooManyAttemptsWaitA);
      if (e.code === "no_signature" || e.code === "already_used" || e.code === "not_signed_yet") return say(SIGN_UI.thisSigningExpiredCloseIt);
      if (e.code === "type_your_full_name") return begun?.signatories?.length ? say(SIGN_UI.chooseWhoSigns) : say(SIGN_UI.typeYourFullName);
      if (e.code === "not_a_signatory") return say(SIGN_UI.chooseOneOfYourCompany);
      if (e.code === "wrong_code") return say(SIGN_UI.thatIsnTTheCode);
      if (e.code === "code_needed") return say(SIGN_UI.typeTheCodeSilaE);
      // (a refusal by the rules, in their own words; never the server's text as sent: audit UI-01)
      if (e.reason) return say(e.reason);
    }
    return say(SIGN_UI.couldNotSign);
  };

  // a new code to the same mailbox, the one before it no longer signing (audit run 2 t2-01)
  const [resending, setResending] = useState(false);
  const sendAgain = () => {
    if (!made) return;
    setResending(true); setError("");
    resendCode(made.b.id).then((r) => { setMade((m) => (m && m.b.id === made.b.id ? { ...m, b: { ...m.b, to: r.to, sent: r.sent } } : m)); setMailed(""); })
      .catch((e) => setError(message(e))).finally(() => setResending(false));
  };

  const begin = (on: () => boolean = () => true) => beginSigning({ act: opened, lang })
    .then((b) => { if (on()) { setBegun(b); setMethod(b.methods[0]); } })
    .catch((e) => { if (on()) setError(message(e)); });
  useEffect(() => {
    // (once signing has started, what it started on stands)
    if (phase !== "idle" || !LIVE) return;
    let on = true;
    void begin(() => on);
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);
  // back in the same seat, the statement made afresh under the new session
  const signIn = async () => {
    const was = currentMe();
    try {
      if (!(await signInHere({ hint: was?.user.email, lang, seat: was?.seat }))) return;
      setError(""); setOut(false); setBegun(null);
      await begin();
    } catch (e) { setError(message(e)); }
  };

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
        setSignedAt(new Date(clock()).toISOString()); setPhase("done");
        finish(1100);
      } catch (e) { setPhase("idle"); setError(message(e)); }
      return;
    }
    setPhase("signing");
    // Prototype: simulates the WebAuthn / Kuwait Mobile ID round-trip.
    setTimeout(() => {
      setSignedAt(new Date(clock()).toISOString());
      setPhase("done");
      finish(1300);
    }, method === "mobileid" ? 2600 : 1500);
  };

  // what the act is called, by who signs it: an agency's official act is its own, not customs'; a company's own act is
  // its company signature (acts-words.ts signKindWords)
  const named = signKindWords(tone, me?.org);
  const kind = say(named.kind);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <Backdrop className={cx("absolute inset-0 bg-navy-900/35 backdrop-blur-[3px]", leaving && "clear")} onClose={phase === "idle" ? onClose : undefined} />
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal aria-label={t("signTitle")}
        className={cx(leaving ? "sink" : "rise", "relative outline-none flex h-full w-full max-w-[468px] flex-col border-s border-line bg-surface-solid text-fg shadow-[0_0_80px_-20px_rgb(6_18_42/0.45)]")}>
        {/* header */}
        <div className="border-b border-line px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="title text-[19px] text-fg">{say(SIGN_UI.reviewAndSign)}</h2>
              <p className="mt-0.5 text-[12.5px] text-muted">{kind}</p>
            </div>
            <button onClick={onClose} disabled={phase !== "idle"} className={cx(iconTap, "-me-2 grid place-items-center rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-30")} aria-label={t("close")}>
              <X className="size-4" />
            </button>
          </div>
          {/* what is signed, and who signs it */}
          <p className="mt-3 text-[15px] font-semibold leading-snug text-fg">{title}</p>
          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-700 text-[11px] font-semibold text-white">
              {initialsOf(L(unnamed && !typed ? who.org : who.name))}
            </span>
            <div className="min-w-0 text-[12.5px] leading-snug">
              <div className="truncate"><span className="text-muted">{say(SIGN_UI.signedBy)} </span><span className="font-semibold text-fg">{L(who.name)}</span>{L(who.role) && <span className="text-muted"> · {L(who.role)}</span>}</div>
              <div className="truncate text-muted">{L(who.org)}</div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {phase === "idle" && (
            <>
              {choice}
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
                  {say(SIGN_UI.details)}<ChevronDown className="size-3.5 transition group-open:rotate-180" />
                </summary>
                <dl className="mt-2 space-y-1.5 rounded-xl bg-surface-2 px-4 py-3">
                  <div className="grid grid-cols-[7.5rem_1fr] gap-3 sm:grid-cols-[8.5rem_1fr]">
                    <dt className="text-muted">{say(SIGN_UI.signedDigest)}</dt>
                    <dd className="ltr break-all text-start font-mono text-[12px] text-muted">{digest ? `sha256 ${short(digest)}` : "…"}</dd>
                  </div>
                  <p className="leading-relaxed text-muted">{say(SIGN_UI.theSignatureCoversExactlyThe)}</p>
                </dl>
              </details>

              {named.warn && (
                <div className="flex items-start gap-2.5 rounded-xl border border-bad/25 bg-bad-soft px-3.5 py-3 text-[12.5px] text-bad">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  {say(named.warn)}
                </div>
              )}

              <div>
                <div className="mb-2 text-[13px] font-semibold">{t("signWith")}</div>
                {LIVE && !begun && !error && <p className="text-[12.5px] text-muted">{say(SIGN_UI.preparingTheStatement)}</p>}
                <div className="grid gap-2">
                  {methods.map((k) => {
                    const [Icon, label, sub] = k === "mobileid" ? [Smartphone, t("signingMobileId"), say(SIGN_UI.qualifiedCertificatePaci)] as const
                      : LIVE && k === "code" && begun?.confirmed ? [LIVE_METHODS.code[0], say(codeConfirmedWords(begun.confirmed.at)), say(notAskedUntilWords(begun.confirmed.until))] as const
                      : LIVE && k === "code" && begun?.to ? [LIVE_METHODS.code[0], L(LIVE_METHODS.code[1]), say(codeSentToWords(begun.to))] as const
                      : LIVE && k === "idp" && begun?.confirmed ? [LIVE_METHODS.idp[0], say(passwordConfirmedWords(begun.confirmed.at)), say(notAskedUntilWords(begun.confirmed.until, true))] as const
                      : LIVE && k === "name" && begun?.signatories?.length ? [LIVE_METHODS.name[0], L(LIVE_METHODS.name[1]), say(SIGN_UI.oneOfYourCompanyS)] as const
                      : LIVE && k !== "passkey" ? [LIVE_METHODS[k][0], L(LIVE_METHODS[k][1]), L(LIVE_METHODS[k][2])] as const
                      : [Fingerprint, t("signingPasskey"), say(SIGN_UI.fido2BoundToThisDevice)] as const;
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
                  <Select id="sign-name" aria-label={say(SIGN_UI.whoSigns)} value={secret} onChange={(e) => setSecret(e.target.value)} className={cx(field, "mt-2")}>
                    <option value="">{say(SIGN_UI.whoSigns)}</option>
                    {begun.signatories.map((n) => <option key={n} value={n}>{n}</option>)}
                  </Select>
                )}
                {LIVE && begun && !begun.confirmed && (method === "name" || method === "code") && !begun.signatories?.length && (
                  <input id="sign-name" aria-label={L(LIVE_METHODS.name[1])} placeholder={method === "code" ? L(LIVE_METHODS.name[1]) : undefined} value={secret} onChange={(e) => setSecret(e.target.value)}
                    type="text" maxLength={TEXT_MAX.title} autoComplete="name" className={cx(field, "mt-2")} />
                )}
                {LIVE && begun && !begun.confirmed && method === "code" && (
                  <input maxLength={TEXT_MAX.signCode} id="sign-code" aria-label={say(SIGN_UI.theCodeFromTheE)} placeholder={say(SIGN_UI.theCodeFromTheE)} value={mailed}
                    onChange={(e) => setMailed(typedDigits(e.target.value).slice(0, 6))} type="text" inputMode="numeric" autoComplete="one-time-code" className={cx(field, "ltr mt-2 font-mono tracking-widest")} />
                )}
                {LIVE && begun && !begun.confirmed && method === "code" && !!begun.to && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
                    {begun.sent && <span>{say(codeSentAtWords(begun.sent))}</span>}
                    <Btn type="button" onClick={sendAgain} busy={resending} className={cx(btn.ghost, "-ms-3")}>{say(SIGN_UI.sendCodeAgain)}</Btn>
                  </div>
                )}
                {error && <p role="alert" className="mt-2 text-[12.5px] text-bad">{error}</p>}
                {LIVE && out && <button type="button" onClick={signIn} className={cx(btn.secondary, "mt-2")}>{say(SIGN_UI.methodIdp)}</button>}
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
                {method === "idp" && begun?.confirmed ? say(SIGN_UI.checking)
                  : method === "idp"
                  ? say(SIGN_UI.signInAgainInThe)
                  : method === "passkey"
                  ? say(SIGN_UI.confirmWithYourFingerprintFace)
                  : LIVE ? say(SIGN_UI.checking)
                  : say(mobileIdCodeWords(code))}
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
                <Pair className="px-4 py-2.5" label={say(SIGN_UI.signature)} valueClass="ltr font-mono">{sigId}</Pair>
                <Pair className="px-4 py-2.5" label={say(SIGN_UI.time)}>{fmtDate(signedAt, lang, true)}</Pair>
                <Pair className="px-4 py-2.5" label={say(SIGN_UI.method)}>{LIVE ? L(LIVE_METHODS[method as Method][1]) : method === "passkey" ? t("signingPasskey") : t("signingMobileId")}</Pair>
                <Pair className="px-4 py-2.5" label={say(SIGN_UI.evidenceLedger)} valueClass={LIVE ? "" : "text-warn"}>{LIVE ? say(SIGN_UI.recordedWithTheAct) : t("pendingAnchor")}</Pair>
              </dl>
            </div>
          )}
        </div>

        <div className="border-t border-line bg-white/60 px-6 py-4 backdrop-blur">
          {phase === "idle" ? (
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={onClose} className={cx(btn.ghost, "flex-1 sm:flex-none")}>{t("cancel")}</button>
              <Btn onClick={() => void sign()} busy={LIVE && !begun} wait={needOf([[LIVE && !!begun && !begun.confirmed && (method === "name" || method === "code") && !secret.trim(), begun?.signatories?.length ? SIGN_UI.whoSigns : LIVE_METHODS.name[1]], [LIVE && !!begun && !begun.confirmed && method === "code" && mailed.length !== 6, SIGN_UI.theCodeFromTheE], [!agree, SIGN_UI.theConfirmationAbove]])} className={cx(tone === "danger" ? btn.danger : btn.primary, "flex-[2] py-3")}>
                <KeyRound className="size-4" />{confirmLabel ?? t("sign")}
              </Btn>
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
