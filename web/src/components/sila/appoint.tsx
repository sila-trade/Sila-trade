"use client";
import { useState } from "react";
import { Handshake } from "lucide-react";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, cx } from "../ui";
import { useTx } from "./bits";
import type { Me } from "@/lib/sila/me";
import type { Asked, Mandate, Shipment, State } from "@/lib/sila/types";
import { appointBroker, endMandate } from "@/lib/sila/store";
import { owns } from "@/lib/i18n";
import { isOpen } from "@/lib/sila/engine";
import { askedBrief } from "@/lib/sila/view";

/**
 * Brokerages the importer invited that have registered since: their appointment waits for the importer's signature,
 * and the files waiting for them go to them as it is signed.
 */
export const toAppoint = (me: Me) => me.org.profile !== "importer" ? [] : me.st.mandates.filter((m) => m.importer === me.org.id && m.state === "pending" && me.st.orgs[m.broker]?.member);
/**
 * A brokerage's requests: the appointments importers signed that it hasn't answered, each with the shipments it was
 * signed for (the real product hands them over as `asked`, since the files aren't the broker's yet).
 */
export function requestsOf(st: State, broker: string): { m: Mandate; files: Asked[] }[] {
  const asked = askedOf(st, broker).filter((x) => !x.askedAt);
  return st.mandates.filter((m) => m.broker === broker && m.state === "requested").sort((a, b) => b.from.localeCompare(a.from))
    .map((m) => ({ m, files: asked.filter((x) => x.importer === m.importer) }));
}
const askedOf = (st: State, broker: string): Asked[] => st.asked ?? st.shipments.filter((s) => s.awaitingBroker === broker && s.broker !== broker && !s.cancelled && (!!s.brokerAskedAt || !s.broker)).map((s) => askedBrief(st, s));
/** The shipments the brokerage's clients asked it to take on, each for its answer, the latest first. */
export const shipmentsAskedOf = (st: State, broker: string) => askedOf(st, broker).filter((x) => !!x.askedAt).sort((a, b) => b.askedAt!.localeCompare(a.askedAt!));
/**
 * Where a file's broker appointment stands. It is never uploaded: the importer chooses the broker and signs its
 * appointment for this shipment in Sila, and a broker not yet its own accepts or declines it. "invited": the broker
 * isn't on Sila yet; "sign": it is, and the importer signs next; "asked": signed, the broker answers next; "file": the
 * file is the broker's (it opened it, or had it given), and the importer signs its appointment for this shipment; "in":
 * signed for this shipment, and the file is the broker's.
 */
export type AppointStage = "choose" | "invited" | "sign" | "asked" | "file" | "in";
export function appointStage(st: Pick<State, "orgs" | "mandates">, s: Shipment): AppointStage {
  if (s.broker) return s.checklist.some((i) => i.type === "MANDATE" && isOpen(i)) ? "file" : "in";
  const b = s.awaitingBroker;
  if (!b) return "choose";
  if (s.brokerAskedAt || st.mandates.some((m) => m.importer === s.importer && m.broker === b && m.state === "requested")) return "asked";
  return st.orgs[b]?.member ? "sign" : "invited";
}
/** The appointments a brokerage was invited to that wait for the importer's signature, before the brokerage answers them. */
export const invitationsOf = (st: State, broker: string) =>
  st.mandates.filter((m) => m.broker === broker && m.state === "pending" && m.invitedBy !== broker && st.orgs[m.importer]?.member).sort((a, b) => b.from.localeCompare(a.from));
/** The files waiting for a brokerage the importer invited. */
export const waitingFor = (me: Me, broker: string) => me.st.shipments.filter((s) => s.importer === me.org.id && s.awaitingBroker === broker && !s.broker && !s.cancelled);
/** Brokerages to sign with no file waiting for them (one waiting for a file shows under that file instead). */
export const toAppointAlone = (me: Me) => toAppoint(me).filter((m) => !waitingFor(me, m.broker).length);

/**
 * Signing a brokerage's appointment where the importer is asked to: its details and the files that go to it, then the
 * importer's signature. `file`: signed from that file, as that shipment's appointment.
 */
export function AppointButton({ me, broker, file, className }: { me: Me; broker: string; file?: string; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const o = me.st.orgs[broker];
  const files = file ? me.st.shipments.filter((s) => s.id === file) : waitingFor(me, broker);
  // whether files through this broker go to customs before arrival is the importer's choice, made before it signs (ticked
  // unless it said no on the file it signs for)
  const [share, setShare] = useState(!(file && files[0]?.customs.declined));
  // a file on its way to customs already: nothing left to consent to
  const sent = !!file && !!files[0]?.customs.shared;
  return (
    <>
      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
        {!sent && <label className="flex items-center gap-2 text-[12.5px] text-muted"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="size-4 accent-[#0e2a4f]" />{tx("Send my files to customs before arrival", "إرسال ملفاتنا إلى الجمارك قبل الوصول")}</label>}
        <button onClick={() => setOpen(true)} className={className ?? cx(btn.primary, "px-3 py-1.5")}><Handshake className="size-4" />{tx("Sign the appointment", "وقّعوا التفويض")}</button>
      </span>
      <SignDrawer open={open} onClose={() => setOpen(false)} act={{ name: "appointBroker", subject: broker }} title={file ? tx("Customs broker appointment for this shipment", "تفويض المخلّص الجمركي لهذه الشحنة") : tx("Customs broker appointment", "تفويض المخلّص الجمركي")}
        fields={[{ label: tx("Customs broker", "المخلّص الجمركي"), value: o ? L(o.name) : "" }, { label: tx("Licence", "الرخصة"), value: o?.ids.brokerLicence ?? "" },
          ...(files.length ? [{ label: files.length === 1 ? tx("Shipment", "الشحنة") : tx("Shipments", "الشحنات"), value: files.map((s) => `${L(s.goods)} · ${s.id}`).join(", ") }] : []),
          ...(sent ? [] : [{ label: tx("Send to customs before arrival", "إرسال إلى الجمارك قبل الوصول"), value: share ? tx("Yes", "نعم") : tx("No", "لا") }])]}
        confirmLabel={tx("Sign appointment", "توقيع التفويض")} onSigned={() => appointBroker(me.actor, broker, share && !sent, file)} />
    </>
  );
}

/** A brokerage waiting for the importer's signature with no file, on a line: who, how it came, and the button. */
export function AppointRow({ me, broker }: { me: Me; broker: string }) {
  const { L } = useT();
  const tx = useTx();
  const name = L(me.st.orgs[broker].short);
  // the brokerage that invited this client to Sila, or one the client invited that has registered since
  const pending = me.st.mandates.find((m) => m.importer === me.org.id && m.broker === broker && m.state === "pending");
  const invitedUs = pending?.invitedBy === broker;
  return (
      <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
        <span className="min-w-0 flex-1 basis-60">
          <span className="block text-[14px] font-semibold text-fg">{tx(`Sign ${owns(name)} appointment as your customs broker`, `وقّعوا تفويض ${name} مخلّصاً جمركياً لكم`)}</span>
          <span className="mt-0.5 block text-[12.5px] text-muted">{invitedUs ? tx("They invited you to Sila.", "دعوكم إلى صلة.") : tx("They registered on Sila.", "سجّلوا في صلة.")}</span>
        </span>
        <AppointButton me={me} broker={broker} />
        {/* not wanted after all (named on a file since closed, or by mistake): withdrawn, as nothing was signed */}
        {pending && <button onClick={() => endMandate(me.actor, pending.id)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{invitedUs ? tx("Decline", "اعتذروا عنه") : tx("Withdraw", "اسحبوه")}</button>}
      </li>
  );
}
