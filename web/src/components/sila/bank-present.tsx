"use client";
import Link from "next/link";
import { useState } from "react";
import { CircleCheck, CircleDashed, Send, TriangleAlert } from "lucide-react";
import { callsOnFile, creditConfirmed, creditOf, eblWithPresentation, presentationDue } from "@/lib/sila/bank";
import { docAs } from "@/lib/sila/catalog";
import { clock } from "@/lib/sila/env";
import type { Me } from "@/lib/sila/me";
import { canPresentNow, canSendSetOriginals } from "@/lib/sila/policy";
import { eblReady } from "@/lib/sila/kyb";
import { presentAsTheyAre } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx } from "../ui";
import { useSay, useTx } from "./bits";
import { RulebookNote, useRulebookField } from "./rulebook";
import { rulebookAccepted } from "@/lib/sila/parties";
import { SendOriginalsForm } from "./bank-acts";
import { callStatus, comingToBankWords, presentedSetOf, presentToBankWords } from "@/lib/sila/bank-words";
import { bankSetHref } from "@/lib/sila/plan";

/**
 * Each document the credit (or the collection) calls for, in or still to come, with who sends it: what the bank is
 * presented with once the last is in.
 */
function Calls({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const say = useSay();
  // (each as it stands on the file, one reading for every list and count of them: bank.ts callsOnFile; where each
  // stands, as the reader reads it: bank-words.ts callStatus)
  const calls = callsOnFile(me.st, s);
  return (
    <ul className="divide-y divide-line border-t border-line text-[12.5px]">
      {calls.map((c) => (
        <li key={c.type} className="flex items-center gap-2.5 px-5 py-2">
          {c.in ? <CircleCheck className="size-4 shrink-0 text-ok" /> : <CircleDashed className="size-4 shrink-0 text-faint" />}
          <span className="min-w-0 flex-1 truncate">{L(docAs(s, c.doc, c.type))}</span>
          <span className="shrink-0 text-muted">{say(callStatus(me.st, c, me.org.id))}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The seller's view of its presentation to the buyer's bank: the documents go to the bank as they come in, and with the
 * last one they are presented, with nothing to make or send. Held only when Sila's pre-check found something: the
 * seller corrects the document, or presents them as they are (signed). Then where the bank stands on them.
 */
export function PresentToBank({ s, me, token, className }: { s: Shipment; me: Me; token?: string; className?: string }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const [signing, setSigning] = useState(false);
  const rulebookField = useRulebookField(me.org);
  const st = me.st;
  if (me.org.id !== s.exporter || !(s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) return null;
  const bank = s.bank ? L(st.orgs[s.bank]?.short ?? { en: "", ar: "" }) : "";
  const set = presentedSetOf(st, s);
  const due = s.bank ? presentationDue(st, s, new Date(clock()).toISOString()) : undefined;
  const ref = creditOf(st, s)?.ref;
  const can = canPresentNow(st, s, me.actor);
  // the eBL the seller holds goes with the documents, under the same signature, when the bank is its next holder
  const ebl = eblWithPresentation(st, s, me.org.id);
  const eblGoes = !!ebl && eblReady(st, me.org.id) && eblReady(st, ebl.to);
  const eblDoc = ebl ? st.docs[ebl.doc] : undefined;
  // the signature accepts Sila's eBL Rulebook for the company too, once a version (eBL Rulebook, 2.2)
  const termsLine = eblGoes && <RulebookNote org={me.org} className="mt-3 text-[12.5px] text-muted" />;
  // what the card says, from the rules core (bank-words.ts)
  const w = presentToBankWords(st, s, me.org.id, due, eblGoes);
  // presented: where the bank stands on them, and the set itself
  if (set && w.presented) {
    return (
      <Card id="bank" className={className}>
        <CardHeader title={say(w.title)} sub={say(w.sub)}
          action={<Link href={bankSetHref(me, s, set.id, token)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("Open", "افتحوا")}</Link>} />
        {/* the originals follow the scans by courier: the bank examines or presents them once it has them */}
        {canSendSetOriginals(st, s, me.actor, set) && <SendOriginalsForm s={s} me={me} set={set} />}
      </Card>
    );
  }
  if (w.presented) return null;
  return (
    <Card id="bank" className={className}>
      <CardHeader title={say(w.title)} sub={say(w.sub)} />
      {due?.held.length ? (
        <div className="border-t border-line px-5 py-3.5 text-[12.5px]">
          <ul className="space-y-1.5">
            {due.held.map((r, i) => <li key={i} className="flex items-start gap-2 text-warn"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" /><span><span className="font-medium">{L(r.label)}</span>: {L(r.detail)}</span></li>)}
          </ul>
          <p className="mt-2.5 text-muted">{say(w.heldWhat)}</p>
          {can && termsLine}
          {can && <button onClick={() => setSigning(true)} className={cx(btn.secondary, "mt-3")}><Send className="size-4 rtl:-scale-x-100" />{say(w.button)}</button>}
        </div>
      ) : due ? (
        <div className="border-t border-line px-5 py-3.5">
          {can && termsLine}
          {can && <button onClick={() => setSigning(true)} className={cx(btn.primary, termsLine ? "mt-3" : "")}><Send className="size-4 rtl:-scale-x-100" />{say(w.button)}</button>}
        </div>
      ) : s.bank ? <Calls s={s} me={me} /> : null}
      {due && (
        <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }} act={{ name: "presentAsTheyAre", subject: s.id }}
          title={say(w.signTitle)}
          fields={[
            { label: tx("Shipment", "الشحنة"), value: s.id, mono: true },
            ...(ref ? [{ label: tx("Credit", "الاعتماد"), value: ref, mono: true }] : []),
            { label: tx("Documents", "المستندات"), value: due.docs.map((d) => L(docAs(s, st.docs[d]))).join(tx(", ", "، ")) },
            ...(due.held.length ? [{ label: tx("Found by Sila's check", "ما وجده فحص صلة"), value: due.held.map((r) => L(r.label)).join(tx(", ", "، ")) }] : []),
            ...(eblGoes ? rulebookField : []),
            ...(eblGoes && eblDoc ? [{ label: ebl!.hand ? tx("eBL handed over", "سند الشحن الإلكتروني المسلَّم") : tx("eBL endorsed", "سند الشحن الإلكتروني المظهَّر"), value: `${eblDoc.number} → ${bank}`, mono: true }] : []),
          ]}
          confirmLabel={tx("Sign and present", "وقّعوا وقدّموا")}
          onSigned={() => { presentAsTheyAre(me.actor, s.id, eblGoes, eblGoes && !rulebookAccepted(me.org)); setSigning(false); }} />
      )}
    </Card>
  );
}

/**
 * The buyer's bank, before anything is presented to it: the documents its credit (or the collection) calls for, as
 * they come in. They are presented to it with the last of them, and its examination runs from then.
 */
export function ComingToBank({ s, me }: { s: Shipment; me: Me }) {
  const say = useSay();
  const st = me.st;
  if (me.org.id !== s.bank || !(s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad")) return null;
  if ((st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === me.org.id)) return null;
  const w = comingToBankWords(st, s);
  return (
    <Card className="mt-6">
      <CardHeader title={say(w.title)} sub={say(w.sub)} />
      <Calls s={s} me={me} />
    </Card>
  );
}
