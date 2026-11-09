"use client";
import { useState } from "react";
import { Handshake } from "lucide-react";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, cx } from "../ui";
import { useSay, useTx } from "./bits";
import type { Me } from "@/lib/sila/me";
import { appointBroker, endMandate } from "@/lib/sila/store";
import { appointsBroker, canEndMandate } from "@/lib/sila/policy";
import { signAppointmentWords } from "@/lib/sila/org-words";

/**
 * Brokerages the importer invited that have registered since: their appointment waits for the importer's signature,
 * and the files waiting for them go to them as it is signed.
 */
export const toAppoint = (me: Me) => me.org.profile !== "importer" ? [] : me.st.mandates.filter((m) => m.importer === me.org.id && m.state === "pending" && me.st.orgs[m.broker]?.member);
// a brokerage's requests (requests-card.ts)
export { invitationsOf, requestsOf, shipmentsAskedOf } from "@/lib/sila/requests-card";
/**
 * Where a file's broker appointment stands. It is never uploaded: the importer signs a broker's appointment in Sila
 * once, and it covers every shipment the importer gives that broker (the owner, 7 November). "invited": the broker
 * isn't on Sila yet; "sign": it is, and the importer signs next; "asked": the broker answers next; "in": the file is the
 * broker's, under the appointment in force.
 */
export { appointStage, type AppointStage } from "@/lib/sila/checklist-words";
/** The files waiting for a brokerage the importer invited. */
export const waitingFor = (me: Me, broker: string) => me.st.shipments.filter((s) => s.importer === me.org.id && s.awaitingBroker === broker && !s.broker && !s.cancelled);
/** Brokerages to sign with no file waiting for them (one waiting for a file shows under that file instead). */
export const toAppointAlone = (me: Me) => toAppoint(me).filter((m) => !waitingFor(me, m.broker).length);

/**
 * Signing a brokerage's appointment where the importer is asked to: its details and the files that go to it, then the
 * importer's signature, once for every shipment it gives that broker.
 */
export function AppointButton({ me, broker, className }: { me: Me; broker: string; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const o = me.st.orgs[broker];
  const files = waitingFor(me, broker);
  // whether files through this broker go to customs before arrival is the importer's choice, made before it signs
  const [share, setShare] = useState(true);
  if (!appointsBroker(me.st, me.actor)) return null;
  return (
    <>
      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
        <label className="flex items-center gap-2 text-[12.5px] text-muted"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="size-4 accent-[#0e2a4f]" />{tx("Send my files to customs before arrival", "إرسال ملفاتنا إلى الجمارك قبل الوصول")}</label>
        <button onClick={() => setOpen(true)} className={className ?? cx(btn.primary, "px-3 py-1.5")}><Handshake className="size-4" />{tx("Sign the appointment", "وقّعوا التفويض")}</button>
      </span>
      <SignDrawer open={open} onClose={() => setOpen(false)} act={{ name: "appointBroker", subject: broker }} title={tx("Customs broker appointment", "تفويض المخلّص الجمركي")}
        fields={[{ label: tx("Customs broker", "المخلّص الجمركي"), value: o ? L(o.name) : "" }, { label: tx("Licence", "الرخصة"), value: o?.ids.brokerLicence ?? "" },
          { label: tx("Covers", "يغطّي"), value: tx("Every shipment you give them, until either of you ends it", "كل شحنة تسلّمونها إليه، حتى ينهيه أحد الطرفين") },
          ...(files.length ? [{ label: files.length === 1 ? tx("Shipment", "الشحنة") : tx("Shipments", "الشحنات"), value: files.map((s) => `${L(s.goods)} · ${s.id}`).join(", ") }] : []),
          { label: tx("Send to customs before arrival", "إرسال إلى الجمارك قبل الوصول"), value: share ? tx("Yes", "نعم") : tx("No", "لا") }]}
        confirmLabel={tx("Sign appointment", "توقيع التفويض")} onSigned={() => appointBroker(me.actor, broker, share)} />
    </>
  );
}

/** A brokerage waiting for the importer's signature with no file, on a line: who, how it came, and the button. */
export function AppointRow({ me, broker }: { me: Me; broker: string }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const name = L(me.st.orgs[broker].short);
  // the brokerage that invited this client to Sila, or one the client invited that has registered since
  const pending = me.st.mandates.find((m) => m.importer === me.org.id && m.broker === broker && m.state === "pending");
  const invitedUs = pending?.invitedBy === broker;
  return (
      <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
        <span className="min-w-0 flex-1 basis-60">
          <span className="block text-[14px] font-semibold text-fg">{say(signAppointmentWords(name))}</span>
          <span className="mt-0.5 block text-[12.5px] text-muted">{invitedUs ? tx("They invited you to Sila.", "دعوكم إلى صلة.") : tx("They registered on Sila.", "سجّلوا في صلة.")}</span>
        </span>
        <AppointButton me={me} broker={broker} />
        {/* not wanted after all (named on a file since closed, or by mistake): withdrawn, as nothing was signed */}
        {pending && canEndMandate(pending, me.actor) && <button onClick={() => endMandate(me.actor, pending.id)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{invitedUs ? tx("Decline", "اعتذروا عنه") : tx("Withdraw", "اسحبوه")}</button>}
      </li>
  );
}
