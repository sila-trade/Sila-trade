"use client";
import { withLang } from "@/lib/live/session";
import type { Bi } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { canCloseCompany } from "@/lib/sila/policy";
import { isDeclared, partiesOf } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { closeCompany } from "@/lib/sila/store";
import { accountOf } from "@/lib/sila/billing";
import { api, ApiError } from "@/lib/live/api";
import { Problem, problemWords } from "@/components/live/auth";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { Btn, btn, Card, choice, cx } from "../ui";
import { useSay, useTx } from "./bits";
import { closeAccountWords } from "@/lib/sila/org-words";
import { andMoreWords } from "@/lib/sila/count-words";
import { T_CLOSE_ACCOUNT_UI } from "@/lib/sila/trade-ui";
import { brokerAwaited, isCancelled } from "@/lib/sila/stage";

// Closing what is one's own on Sila: a company's admin closes the company's account (actions.ts closeCompany), and a
// person deletes their own account (server: auth/account-deletion.ts). Names stay on the files' records; addresses and
// sign-ins go (the privacy policy).

/** A company's admin closing its account, signed, once no file it is on is still in progress. */
export function CloseCompanyCard({ me }: { me: Me }) {
  const say = useSay();
  const router = useRouter();
  const [sign, setSign] = useState(false);
  // (money left on the balance: given back or given up, said before signing; audit 228 KBS-05)
  const [balance, setBalance] = useState<"refund" | "forgo" | undefined>();
  if (!canCloseCompany(me.st, me.actor)) return null;
  const left = accountOf(me.org).balance > 0;
  const open = me.st.shipments.filter((s) => !isCancelled(s) && !isDeclared(s) && (partiesOf(s).includes(me.org.id) || s.line === me.org.id || brokerAwaited(s) === me.org.id));
  return (
    <Card className="p-5">
      <h2 className="text-[15px] font-semibold">{say(T_CLOSE_ACCOUNT_UI.closeTheCompanySAccount)}</h2>
      <p className="mt-1 text-[13px] text-muted">{say(closeAccountWords(me.st, me.org.id))}</p>
      {open.length
        ? <p className="mt-3 text-[13px]">{say(T_CLOSE_ACCOUNT_UI.finishOrCancelTheseFiles)} {open.slice(0, 5).map((s, i) => <span key={s.id}>{i > 0 && say(T_CLOSE_ACCOUNT_UI.text)}<bdi className="whitespace-nowrap font-mono text-[12.5px]">{s.id}</bdi></span>)}{open.length > 5 && say(andMoreWords(open.length - 5))}</p>
        : <>
          {left && <div className="mt-4">
            <h3 className="text-[13px] font-semibold">{say(T_CLOSE_ACCOUNT_UI.whatOfTheBalance)}</h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {([["refund", T_CLOSE_ACCOUNT_UI.balanceBack], ["forgo", T_CLOSE_ACCOUNT_UI.balanceForgo]] as const).map(([k, words]) => (
                <button key={k} type="button" onClick={() => setBalance(k)} aria-pressed={balance === k} className={cx("min-w-0", choice(balance === k))}><span className="block font-medium text-fg">{say(words)}</span></button>
              ))}
            </div>
          </div>}
          <Btn wait={left && !balance && T_CLOSE_ACCOUNT_UI.whatOfTheBalance} onClick={() => setSign(true)} className={cx(btn.secondary, "mt-4 text-bad")}>{say(T_CLOSE_ACCOUNT_UI.closeTheAccount)}</Btn>
        </>}
      <SignDrawer on={me} open={sign} onClose={() => setSign(false)} tone="danger" act={{ name: "closeCompany", args: left && balance ? [balance] : [] }}
        signer={{ name: me.person.name, role: me.person.role, org: me.org.name }}
        confirmLabel={say(T_CLOSE_ACCOUNT_UI.closeTheAccount)}
        onSigned={async () => { if (await closeCompany(me.actor, left ? balance : undefined)) router.replace("/workspaces/"); }} />
    </Card>
  );
}

/**
 * The signed-in person deleting their own account: what stops it is said at once (a company left without an admin, or
 * without anyone); otherwise they sign in again, and back here the deletion goes through and they are signed out.
 */
export function DeleteAccountCard() {
  const tx = useTx(), say = useSay();
  const { lang } = useT();
  const [confirm, setConfirm] = useState(false);
  const [problem, setProblem] = useState<Bi | null>(null);
  // back from signing in again: a token to delete with, or why there is none
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("delete")));
  const taken = useRef(false);
  useEffect(() => {
    if (!back || taken.current || ["cancelled", "expired", "not_this_person"].includes(back)) return;
    taken.current = true;
    window.history.replaceState(null, "", "/account/");
    api("POST", "/api/auth/delete/confirm", { token: back })
      .then(() => window.location.replace("/login/?deleted=1"))
      .catch((e) => setProblem(e instanceof ApiError && e.code === "link_expired" ? T_CLOSE_ACCOUNT_UI.nothingWasDeletedTheRequest : problemWords(e)));
  }, [back, tx, say]);
  const why = back === "cancelled" ? T_CLOSE_ACCOUNT_UI.nothingWasDeletedYouDidn
    : back === "expired" ? T_CLOSE_ACCOUNT_UI.nothingWasDeletedTheRequest
    : back === "not_this_person" ? T_CLOSE_ACCOUNT_UI.nothingWasDeletedSignIn : null;
  const ask = async () => {
    setProblem(null);
    try { const r = await api<{ reauth: string }>("POST", "/api/auth/delete"); window.location.assign(withLang(r.reauth, lang)); }
    catch (e) { setProblem(e instanceof ApiError && e.reason ? e.reason : problemWords(e)); }
  };
  return (
    <Card className="p-5">
      <h2 className="text-[15px] font-semibold">{say(T_CLOSE_ACCOUNT_UI.deleteYourAccount)}</h2>
      <p className="mt-1 text-[13px] text-muted">{say(T_CLOSE_ACCOUNT_UI.youLeaveEveryCompanyYou)}</p>
      {(problem ?? why) && <div className="mt-3"><Problem text={problem ?? why} /></div>}
      {confirm
        ? <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => void ask()} className={cx(btn.secondary, "text-bad")}>{say(T_CLOSE_ACCOUNT_UI.signInAgainToDelete)}</button>
            <button onClick={() => setConfirm(false)} className={btn.ghost}>{say(T_CLOSE_ACCOUNT_UI.keepIt)}</button>
          </div>
        : <button onClick={() => setConfirm(true)} className={cx(btn.secondary, "mt-4 text-bad")}>{say(T_CLOSE_ACCOUNT_UI.deleteTheAccount)}</button>}
    </Card>
  );
}
