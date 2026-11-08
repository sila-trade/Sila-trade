"use client";
import { useT } from "../i18n-provider";
import { agentRole } from "@/lib/sila/catalog";
import { Badge, Flag, Modal } from "../ui";
import { countryName, useSay, useTx } from "./bits";
import { onSilaWords } from "@/lib/sila/bank-words";
import { EmailLine } from "./change-email";
import { KYB_STATUS, kybStatus, kybTone } from "@/lib/sila/kyb";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";

/**
 * A company on a shipment, as the others on it see it: what it does on this shipment, where it is, whether it is on
 * Sila and verified, the registration and licences it holds, and who Sila e-mails there: its people on Sila, or the
 * address of a company not on Sila yet, which whoever brought it in can correct.
 */
export function PartyModal({ id, s, me, onClose }: { id: string; s: Shipment; me: Me; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const o = me.st.orgs[id];
  if (!o) return null;
  const roles = ([
    [s.exporter, tx("Supplier", "المورد")], [s.forwarder, tx("Forwarder", "وكيل الشحن")], [s.agent, L(agentRole(s.mode))],
    [s.line, tx("Shipping line", "الخط الملاحي")], [s.broker ?? s.awaitingBroker, tx("Customs broker", "المخلّص الجمركي")], [s.importer, tx("Importer", "المستورد")],
  ] as [string | undefined, string][]).filter(([x]) => x === id).map(([, r]) => r);
  const status = kybStatus(o);
  const people = Object.values(me.st.people).filter((p) => p.org === id && !p.left && p.email);
  const city = L(o.city);
  const onSila = onSilaWords(me.st, s, id, me.org.id);
  const rows = ([
    [tx("On this shipment", "في هذه الشحنة"), roles.join(tx(", ", "، "))],
    [tx("Where", "المكان"), o.country ? <span className="inline-flex items-center gap-1.5"><Flag cc={o.country} />{countryName(o.country, L)}{city ? tx(`, ${city}`, `، ${city}`) : ""}</span> : city],
    [tx("On Sila", "في صلة"), say(onSila.on)],
    [tx("Commercial registration", "السجل التجاري"), o.ids.cr],
    [tx("Import licence", "رخصة الاستيراد"), o.ids.importLicence],
    [tx("Customs broker licence", "رخصة التخليص الجمركي"), o.ids.brokerLicence],
    [tx("Carrier code", "رمز الناقل"), o.carrier?.code],
  ] as [string, React.ReactNode][]).filter(([, v]) => v);
  return (
    <Modal open onClose={onClose} title={L(o.name)}>
      <Badge tone={kybTone(status)}>{L(KYB_STATUS[status])}</Badge>
      <dl className="mt-4 divide-y divide-line text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd className="min-w-0 text-end font-medium text-fg">{v}</dd>
          </div>
        ))}
        {(o.member ? people.length > 0 : !!o.email) && (
          <div className="py-2.5">
            <dt className="text-muted">{say(onSila.email)}</dt>
            <dd className="mt-1 space-y-1">
              {o.member
                ? people.map((p) => <div key={p.id} className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-[13px]">{!p.unnamed && <span className="font-medium text-fg">{L(p.name)}</span>}<span className="ltr break-all text-muted">{p.email}</span></div>)
                : <EmailLine org={o} me={me} s={s} className="text-[13px]" />}
            </dd>
          </div>
        )}
      </dl>
    </Modal>
  );
}
