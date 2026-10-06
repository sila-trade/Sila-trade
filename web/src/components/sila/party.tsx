"use client";
import { useT } from "../i18n-provider";
import { Badge, Flag, Modal } from "../ui";
import { countryName, useTx } from "./bits";
import { EmailLine } from "./change-email";
import { KYB_STATUS, kybStatus, kybTone } from "@/lib/sila/kyb";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";

/**
 * A company on a shipment, as the others on it see it: what it does on this shipment, where it is, whether it is on
 * Sila and verified, the registration and licences it holds. A company not on Sila yet shows the address Sila writes
 * to, which whoever brought it in can correct.
 */
export function PartyModal({ id, s, me, onClose }: { id: string; s: Shipment; me: Me; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const o = me.st.orgs[id];
  if (!o) return null;
  const roles = ([
    [s.exporter, tx("Supplier", "المورد")], [s.forwarder, tx("Forwarder", "وكيل الشحن")], [s.agent, tx("Shipping agent", "الوكيل الملاحي")],
    [s.line, tx("Shipping line", "الخط الملاحي")], [s.broker ?? s.awaitingBroker, tx("Customs broker", "المخلّص الجمركي")], [s.importer, tx("Importer", "المستورد")],
  ] as [string | undefined, string][]).filter(([x]) => x === id).map(([, r]) => r);
  const status = kybStatus(o);
  const city = L(o.city);
  const rows = ([
    [tx("On this shipment", "في هذه الشحنة"), roles.join(tx(", ", "، "))],
    [tx("Where", "المكان"), o.country ? <span className="inline-flex items-center gap-1.5"><Flag cc={o.country} />{countryName(o.country, L)}{city ? tx(`, ${city}`, `، ${city}`) : ""}</span> : city],
    [tx("On Sila", "في صلة"), o.member ? tx("Yes", "نعم") : tx("Not yet: works from the links Sila e-mails", "ليس بعد: يعمل من الروابط التي ترسلها صلة")],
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
        {!o.member && o.email && (
          <div className="py-2.5">
            <dt className="text-muted">{tx("E-mail", "البريد الإلكتروني")}</dt>
            <dd className="mt-1"><EmailLine org={o} me={me} className="text-[13px]" /></dd>
          </div>
        )}
      </dl>
    </Modal>
  );
}
