"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight, FilePlus2, UserPlus } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, rel, useNow, useTx } from "@/components/sila/bits";
import { brokerFiles } from "@/components/sila/broker";
import { type Client, clientsOf } from "@/components/sila/client";
import { Arriving, DueSoon, NeedsYou } from "@/components/sila/overview";
import { btn, Card, cx, Empty, field, label, Modal, PageHeader, TabBar } from "@/components/ui";
import { awaitingRelease, isActionable, isClosed, isOpen, owedNow, stage } from "@/lib/sila/engine";
import { useMe, type Me } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { inviteClient } from "@/lib/sila/store";
import { requestsOf, shipmentsAskedOf } from "@/components/sila/appoint";
import { InvitationLink } from "@/components/sila/share-link";
import { arDocs, arN, arOpenFiles } from "@/lib/i18n";
import { heldBack } from "@/lib/sila/bank";

/**
 * The broker's desk: one card per client, the ones that need the broker first. A card shows the client's open files
 * and what they still need; opening it goes to the client's profile, where the files are worked.
 */
export default function Desk() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const [inviting, setInviting] = useState(false);
  // on a phone the three lists take turns; on a wide screen they sit side by side
  const [view, setView] = useState<"clients" | "arriving" | "due">("clients");
  const [inv, setInv] = useState({ name: "", email: "" });
  const [sent, setSent] = useState<{ org: string; name: string } | null>(null);
  const close = () => { setInviting(false); setSent(null); setInv({ name: "", email: "" }); };
  if (!me) return null;
  // still moving, and an approved declaration until its MicroClear number is recorded (filing it is the broker's step)
  const live = brokerFiles(me.st, me.org.id).filter((s) => !isClosed(s) || (!s.cancelled && s.declaration.state === "approved") || awaitingRelease(s));
  const clients = clientsOf(me);
  const count = (k: ReturnType<typeof stage>) => live.filter((s) => stage(s) === k).length;
  const myItems = owedNow(live, me.org.id, now).length;
  const dueCount = live.flatMap((s) => s.checklist.filter((i) => isActionable(i, s, now) && !heldBack(me.st, s, i) && !!i.dueAt)).length;
  const summary: [number, string, string][] = [
    [count("problems"), tx("to fix", "للتصحيح"), "text-bad"],
    [myItems, tx(`document${myItems === 1 ? "" : "s"} you owe`, myItems === 1 ? "مستند عليكم" : "مستندات عليكم"), "text-warn"],
    [count("ready"), tx("ready to declare", "جاهز للبيان"), "text-ok"],
    [count("collecting"), tx("collecting", "قيد الجمع"), "text-fg"],
    [count("declared"), tx("declared", "مقدّم البيان"), "text-fg"],
  ];

  return (
    <>
      <PageHeader title={tx("Desk", "المكتب")} 
        actions={<>
          <button onClick={() => setInviting(true)} className={btn.secondary}><UserPlus className="size-4" />{tx("Invite a client", "ادعوا عميلاً")}</button>
          <Link href="/broker/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("Open a file", "افتحوا ملفاً")}</Link>
        </>} />

      <div className="-mt-1 mb-6 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] text-muted">
        {summary.filter(([n]) => n > 0).map(([n, label, tone]) => <span key={label}><span className={cx("font-semibold tabular-nums", tone)}>{n}</span> {label}</span>)}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <NeedsYou me={me} files={live} lead={requestsOf(me.st, me.org.id).map(({ m, files }) => (
            <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <Link href="/broker/requests/" className="group min-w-0 flex-1 basis-60">
                <span className="block text-[14px] font-semibold text-fg group-hover:underline">{tx(`${L(me.st.orgs[m.importer]?.short ?? { en: "", ar: "" })} asks you to be its customs broker`, `تطلب ${L(me.st.orgs[m.importer]?.short ?? { en: "", ar: "" })} أن تكونوا مخلّصها الجمركي`)}</span>
                <span className="mt-0.5 block text-[12.5px] text-muted">{files.length === 1 ? tx(`Shipment ${files[0].id}`, `الشحنة ${files[0].id}`) : files.length ? tx(`${files.length} shipments`, `${arN(files.length, ["شحنة واحدة", "شحنتان", "شحنات", "شحنة"])}`) : tx("No shipment yet", "لا شحنة بعد")}</span>
              </Link>
              <Link href="/broker/requests/" className={cx(btn.primary, "px-3 py-1.5")}>{tx("Answer", "أجيبوا")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
            </li>
          )).concat(shipmentsAskedOf(me.st, me.org.id).map((x) => (
            <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <Link href="/broker/requests/" className="group min-w-0 flex-1 basis-60">
                <span className="block text-[14px] font-semibold text-fg group-hover:underline">{tx(`${L(me.st.orgs[x.importer]?.short ?? { en: "", ar: "" })} asks you to clear shipment ${x.id}`, `تطلب ${L(me.st.orgs[x.importer]?.short ?? { en: "", ar: "" })} أن تخلّصوا الشحنة ${x.id}`)}</span>
                <span className="mt-0.5 block text-[12.5px] text-muted">{L(x.goods)}</span>
              </Link>
              <Link href="/broker/requests/" className={cx(btn.primary, "px-3 py-1.5")}>{tx("Answer", "أجيبوا")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
            </li>
          )))} />
          <div className="xl:hidden">
            <TabBar label={tx("Desk", "المكتب")} value={view} onChange={setView} items={[
              { value: "clients", label: tx("Clients", "العملاء"), count: clients.length },
              { value: "arriving", label: tx("Arriving", "الوصول"), count: live.length || undefined },
              { value: "due", label: tx("Due", "المستحق"), count: dueCount || undefined },
            ]} />
          </div>
          <section className={cx(view !== "clients" && "max-xl:hidden")}>
            <h2 className="mb-3 text-[15px] font-semibold max-xl:sr-only">{tx("Clients", "العملاء")}</h2>
            {clients.length === 0 ? <Card><Empty icon="queue" title={tx("No clients yet", "لا عملاء بعد")} sub={tx("Clients appear here when they appoint you.", "يظهر العملاء هنا عندما يفوّضونكم.")} /></Card> : (
              <ClientCards me={me} clients={clients} />
            )}
          </section>
        </div>
        <div className="space-y-6">
          <div className={cx(view !== "arriving" && "max-xl:hidden")}><Arriving me={me} files={live} title={tx("Arriving, all clients", "الوصول، لكل العملاء")} /></div>
          <div className={cx(view !== "due" && "max-xl:hidden")}><DueSoon me={me} files={live} /></div>
        </div>
      </div>
      <Modal open={inviting} onClose={close} title={tx("Invite a client", "ادعوا عميلاً")}
        footer={sent ? <button onClick={close} className={btn.primary}>{tx("Done", "تم")}</button> : <><button onClick={close} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!inv.name.trim() || !/\S+@\S+\.\S+/.test(inv.email)} onClick={async () => { const org = await inviteClient(me.actor, inv.name, inv.email); if (org) setSent({ org, name: inv.name.trim() }); }} className={btn.primary}>{tx("Send the invitation", "أرسلوا الدعوة")}</button></>}>
        {sent ? (
          <div className="space-y-3">
            <p className="text-[13.5px] text-muted">{tx(`Sila e-mailed ${sent.name} the invitation. To reach them faster, send them the link yourself:`, `أرسلت صلة الدعوة إلى ${sent.name} بالبريد. لتصلهم أسرع، أرسلوا لهم الرابط بأنفسكم:`)}</p>
            <InvitationLink st={me.st} from={me.org.id} org={sent.org} />
          </div>
        ) : <>
        <p className="mb-3 text-[13px] text-muted">{tx("They get a link to register their company and appoint you.", "يصلهم رابط لتسجيل شركتهم وتفويضكم.")}</p>
        <div className="space-y-3">
          <div><label className={label} htmlFor="inv-name">{tx("Company name", "اسم الشركة")}</label><input id="inv-name" value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} className={field} /></div>
          <div><label className={label} htmlFor="inv-email">{tx("Their e-mail", "بريدهم")}</label><input id="inv-email" type="email" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} className={cx(field, "ltr")} /></div>
        </div>
        </>}
      </Modal>
    </>
  );
}

function ClientCard({ me, c }: { me: Me; c: Client }) {
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const org = me.st.orgs[c.id];
  const outstanding = c.open.reduce((n, s) => n + s.checklist.filter(isOpen).length, 0);
  const fix = c.open.filter((s) => stage(s) === "problems").length;
  const owe = owedNow(c.open, me.org.id, now).length;
  const ready = c.open.filter((s) => stage(s) === "ready").length;
  const unread = me.st.messages.filter((m) => m.from === c.id && m.to === me.org.id && !m.read).length;
  const needs: [number, string, string][] = [
    [fix, tx("to fix", "للتصحيح"), "text-bad"],
    [owe, tx(`document${owe === 1 ? "" : "s"} you owe`, owe === 1 ? "مستند عليكم" : "مستندات عليكم"), "text-warn"],
    [ready, tx("ready to declare", "جاهز للبيان"), "text-ok"],
    [unread, tx(`new message${unread === 1 ? "" : "s"}`, unread === 1 ? "رسالة جديدة" : "رسائل جديدة"), "text-sea-600"],
  ];
  const shown = c.open.slice(0, 3);
  const past = c.files.length - c.open.length;
  return (
    <Link href={`/broker/clients/?id=${c.id}`}
      className="group flex flex-col rounded-2xl border border-line bg-white shadow-card transition hover:border-sea-300 hover:shadow-raised">
      <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4">
        <div className="min-w-0">
          <div className="flex min-w-0 text-[16px] font-semibold text-fg"><OrgLine org={org} /></div>
          <div className="mt-0.5 text-[12.5px] text-muted">
            {c.open.length === 0 ? tx("No open files", "لا ملفات مفتوحة") : tx(`${c.open.length} open file${c.open.length === 1 ? "" : "s"}`, `${arOpenFiles(c.open.length)}`)}
            {c.open.length === 0 && past > 0 && <> · {tx(`${past} past file${past === 1 ? "" : "s"}`, arN(past, ["ملف سابق واحد", "ملفان سابقان", "ملفات سابقة", "ملفاً سابقاً"]))}</>}
            {c.open.length > 0 && <> · {outstanding ? tx(`${outstanding} document${outstanding === 1 ? "" : "s"} still needed`, `مطلوب بعد: ${arDocs(outstanding)}`) : tx("nothing outstanding", "لا شيء مطلوب")}</>}
          </div>
        </div>
        <ChevronRight className="mt-1 size-5 shrink-0 text-faint transition group-hover:text-accent-text rtl:-scale-x-100" />
      </div>
      {(needs.some(([n]) => n > 0) || (c.mandate && c.mandate.state !== "active")) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 px-5 pb-3 text-[12.5px] text-muted">
          {needs.filter(([n]) => n > 0).map(([n, label, tone]) => <span key={label}><span className={cx("font-semibold tabular-nums", tone)}>{n}</span> {label}</span>)}
          {c.mandate && c.mandate.state === "pending" && (org.member
            ? <span className="text-warn">{tx("Appointment waiting for the client's signature", "التفويض بانتظار توقيع العميل")}</span>
            : <span className="text-warn">{tx(`Invited ${rel(c.mandate.from, "en")}: waiting for them to register and appoint you`, `دُعوا ${rel(c.mandate.from, "ar")}: بانتظار تسجيلهم وتفويضكم`)}</span>)}
        </div>
      )}
      {shown.length > 0 && (
        <ul className="mt-auto divide-y divide-line border-t border-line">
          {shown.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
              <span className="min-w-0 truncate text-[13px] text-fg">{L(s.goods)}</span>
              {/* (its status is on the desk's lists: the card names the file) */}
              <span className="ltr shrink-0 font-mono text-[12px] text-muted">{s.id}</span>
            </li>
          ))}
          {c.open.length > shown.length && <li className="px-5 py-2 text-[12px] text-muted">{tx(`and ${c.open.length - shown.length} more`, `و${c.open.length - shown.length} غيرها`)}</li>}
        </ul>
      )}
    </Link>
  );
}

/** The brokerage's clients, a card each, in pages, found by name, e-mail or identifier. */
function ClientCards({ me, clients }: { me: Me; clients: Client[] }) {
  const tx = useTx();
  const [q, setQ] = useState("");
  const listed = clients.filter((c) => { const o = me.st.orgs[c.id]; return found(q, o?.name.en, o?.name.ar, o?.short.en, o?.short.ar, o?.email, ...Object.values(o?.ids ?? {})); });
  const { shown, top, pager } = usePages(listed, `${clients.length}|${q}`, true, 2);
  return (
    <>
      <div className="mb-3"><SearchBox value={q} onChange={setQ} placeholder={tx("Search by client name, e-mail or identifier", "ابحثوا باسم العميل أو البريد الإلكتروني أو المعرّف")} /></div>
      {listed.length === 0 && <Card><Empty icon="queue" title={tx("Nothing found", "لم يُعثر على شيء")} /></Card>}
      <div ref={top} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {shown.map((c) => <div key={c.id} data-row className="grid"><ClientCard me={me} c={c} /></div>)}
      </div>
      {pager}
    </>
  );
}
