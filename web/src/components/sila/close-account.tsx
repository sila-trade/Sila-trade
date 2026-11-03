"use client";
import { withLang } from "@/lib/live/session";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { canCloseCompany } from "@/lib/sila/policy";
import { isDeclared, partiesOf } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { closeCompany } from "@/lib/sila/store";
import { api, ApiError } from "@/lib/live/api";
import { Problem, problemText } from "@/components/live/auth";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, Card, cx } from "../ui";
import { useTx } from "./bits";

// Closing what is one's own on Sila: a company's admin closes the company's account (actions.ts closeCompany), and a
// person deletes their own account (server: auth/account-deletion.ts). Names stay on the files' records; addresses and
// sign-ins go (the privacy policy).

/** A company's admin closing its account, signed, once no file it is on is still in progress. */
export function CloseCompanyCard({ me }: { me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const router = useRouter();
  const [sign, setSign] = useState(false);
  if (!canCloseCompany(me.st, me.actor)) return null;
  const open = me.st.shipments.filter((s) => !s.cancelled && !isDeclared(s) && (partiesOf(s).includes(me.org.id) || s.line === me.org.id || s.awaitingBroker === me.org.id));
  return (
    <Card className="p-5">
      <h2 className="text-[15px] font-semibold">{tx("Close the company's account", "إغلاق حساب الشركة")}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx(`Everyone at ${L(me.org.short)} loses access, and the company comes off Sila. Its declared and cancelled files stay, as the record the law keeps.`, `يفقد كل من في ${L(me.org.short)} صلاحيته وتخرج الشركة من صلة. تبقى ملفاتها المقدَّم بيانها والملغاة سجلاً كما يقتضي القانون.`)}</p>
      {open.length
        ? <p className="mt-3 text-[13px]">{tx("Finish or cancel these files first:", "أكملوا هذه الملفات أو ألغوها أولاً:")} {open.slice(0, 5).map((s, i) => <span key={s.id}>{i > 0 && tx(", ", "، ")}<bdi className="whitespace-nowrap font-mono text-[12.5px]">{s.id}</bdi></span>)}{open.length > 5 && tx(`, and ${open.length - 5} more`, `، و${open.length - 5} غيرها`)}</p>
        : <button onClick={() => setSign(true)} className={cx(btn.secondary, "mt-4 text-bad")}>{tx("Close the account", "أغلقوا الحساب")}</button>}
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="danger" act={{ name: "closeCompany" }}
        signer={{ name: me.person.name, role: me.person.role, org: me.org.name }}
        title={tx(`Close ${L(me.org.short)}'s account on Sila`, `إغلاق حساب ${L(me.org.short)} في صلة`)}
        fields={[{ label: tx("Company", "الشركة"), value: L(me.org.name) },
          { label: tx("Access", "الصلاحيات"), value: tx("Ends for everyone at the company", "تنتهي لكل من في الشركة") },
          { label: tx("Files", "الملفات"), value: tx("Declared and cancelled files stay, as the record", "تبقى الملفات المقدَّم بيانها والملغاة سجلاً") }]}
        confirmLabel={tx("Close the account", "أغلقوا الحساب")}
        onSigned={async () => { await closeCompany(me.actor); router.replace("/workspaces/"); }} />
    </Card>
  );
}

/**
 * The signed-in person deleting their own account: what stops it is said at once (a company left without an admin, or
 * without anyone); otherwise they sign in again, and back here the deletion goes through and they are signed out.
 */
export function DeleteAccountCard() {
  const tx = useTx();
  const { lang } = useT();
  const [confirm, setConfirm] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // back from signing in again: a token to delete with, or why there is none
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("delete")));
  const taken = useRef(false);
  useEffect(() => {
    if (!back || taken.current || ["cancelled", "expired", "not_this_person"].includes(back)) return;
    taken.current = true;
    window.history.replaceState(null, "", "/account/");
    api("POST", "/api/auth/delete/confirm", { token: back })
      .then(() => window.location.replace("/login/?deleted=1"))
      .catch((e) => setProblem(e instanceof ApiError && e.code === "link_expired" ? tx("Nothing was deleted: the request ran out. Ask for it again.", "لم يُحذف شيء: انتهت مهلة الطلب. اطلبوه مجدداً.") : problemText(e, tx)));
  }, [back, tx]);
  const why = back === "cancelled" ? tx("Nothing was deleted: you didn't sign in again.", "لم يُحذف شيء: لم تسجّلوا الدخول مجدداً.")
    : back === "expired" ? tx("Nothing was deleted: the request ran out. Ask for it again.", "لم يُحذف شيء: انتهت مهلة الطلب. اطلبوه مجدداً.")
    : back === "not_this_person" ? tx("Nothing was deleted: sign in again as yourself.", "لم يُحذف شيء: سجّلوا الدخول مجدداً بحسابكم.") : null;
  const ask = async () => {
    setProblem(null);
    try { const r = await api<{ reauth: string }>("POST", "/api/auth/delete"); window.location.assign(withLang(r.reauth, lang)); }
    catch (e) { setProblem(e instanceof ApiError && e.reason ? tx(e.reason.en, e.reason.ar) : problemText(e, tx)); }
  };
  return (
    <Card className="p-5">
      <h2 className="text-[15px] font-semibold">{tx("Delete your account", "حذف حسابكم")}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx("You leave every company you work for, and your sign-in and e-mail address are deleted. Your name stays on what you did on files, as the record the law keeps.", "تغادرون كل شركة تعملون فيها، ويُحذف دخولكم وبريدكم الإلكتروني. يبقى اسمكم على ما قمتم به في الملفات، سجلاً كما يقتضي القانون.")}</p>
      {(problem ?? why) && <div className="mt-3"><Problem text={problem ?? why} /></div>}
      {confirm
        ? <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => void ask()} className={cx(btn.secondary, "text-bad")}>{tx("Sign in again to delete it", "سجّلوا الدخول مجدداً لحذفه")}</button>
            <button onClick={() => setConfirm(false)} className={btn.ghost}>{tx("Keep it", "أبقوه")}</button>
          </div>
        : <button onClick={() => setConfirm(true)} className={cx(btn.secondary, "mt-4 text-bad")}>{tx("Delete the account", "احذفوا الحساب")}</button>}
    </Card>
  );
}
