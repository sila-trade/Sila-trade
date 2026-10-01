"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, Send } from "lucide-react";
import { fmtWhen } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { stage } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { messagesBetween, readMessages, sendMessage } from "@/lib/sila/store";
import type { DocType, Message, Org, Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, cx, Empty, field } from "../ui";
import { OrgLine, useNow, useTx } from "./bits";

/** The files an organisation is a party to. */
const partyTo = (s: Shipment, org: string) => [s.importer, s.exporter, s.forwarder, s.broker].includes(org);

export type Contact = { org: Org; files: Shipment[]; last?: Message; unread: number; client: boolean };

/**
 * Everyone this organisation can message: the members it shares a file with, its broker or the clients who appointed
 * it, and anyone it already has messages with. The latest conversation first; those without messages after.
 */
export function contactsOf(me: Me): Contact[] {
  const st = me.st, mine = me.org.id;
  const files = st.shipments.filter((s) => partyTo(s, mine));
  const ids = new Set<string>();
  for (const s of files) for (const p of [s.importer, s.exporter, s.forwarder, s.broker]) if (p) ids.add(p);
  for (const m of st.mandates) if (m.state !== "ended" && (m.broker === mine || m.importer === mine)) ids.add(m.broker === mine ? m.importer : m.broker);
  for (const m of st.messages) if (m.from === mine || m.to === mine) ids.add(m.from === mine ? m.to : m.from);
  ids.delete(mine);
  const clients = new Set(st.mandates.filter((m) => m.broker === mine).map((m) => m.importer));
  return [...ids].map((id) => st.orgs[id]).filter((o): o is Org => !!o && o.member && (o.kind === "trading" || o.kind === "broker")).map((org) => {
    const thread = messagesBetween(st, mine, org.id);
    return {
      org, files: files.filter((s) => partyTo(s, org.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      last: thread[thread.length - 1], unread: thread.filter((m) => m.to === mine && !m.read).length,
      client: clients.has(org.id) || (me.ws === "broker" && files.some((s) => s.importer === org.id)),
    };
  }).sort((a, b) => (b.last?.at ?? "").localeCompare(a.last?.at ?? "") || Number(b.client) - Number(a.client));
}

export const fileHref = (me: Me, id: string) => (me.ws === "broker" ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);

/** What a message is about, as plain text: the file and the document. */
function About({ m, me, link }: { m: Message; me: Me; link: boolean }) {
  const { L } = useT();
  const s = m.shipment ? me.st.shipments.find((x) => x.id === m.shipment) : undefined;
  if (!s && !m.type) return null;
  return (
    <div className="mt-1.5 text-[11.5px] text-muted">
      {s && (link
        ? <Link href={fileHref(me, s.id)} className="hover:text-fg hover:underline"><span className="ltr font-mono">{s.id}</span> · {L(s.goods)}</Link>
        : <><span className="ltr font-mono">{s.id}</span> · {L(s.goods)}</>)}
      {m.type && <>{s ? " · " : ""}{L(DOC[m.type].name)}</>}
    </div>
  );
}

/**
 * One conversation with another organisation: on one file when `shipment` is set, otherwise across every file shared
 * with them (each message names its file). Messages are kept with the record; documents go into the file, never here.
 */
export function Thread({ me, other, shipment, files, types, className }: {
  me: Me; other: string; shipment?: string; files?: Shipment[]; types?: DocType[]; className?: string;
}) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [text, setText] = useState("");
  const [file, setFile] = useState(shipment ?? "");
  const [type, setType] = useState<DocType | "">("");
  const list = useRef<HTMLDivElement>(null);
  const msgs = messagesBetween(me.st, me.org.id, other, shipment);
  const unread = msgs.some((m) => m.to === me.org.id && !m.read);
  const o = me.st.orgs[other];

  useEffect(() => { if (unread) readMessages(me.org.id, other, shipment); }, [unread, me.org.id, other, shipment]);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs.length, other, shipment]);

  const send = () => {
    const v = text.trim();
    if (!v) return;
    sendMessage(me.actor, other, { en: v, ar: v }, file || undefined, type || undefined);
    setText(""); setType("");
  };
  const lastMine = [...msgs].reverse().find((m) => m.from === me.org.id);
  const openFiles = (files ?? []).filter((s) => stage(s) !== "released");

  return (
    <div className={cx("flex min-h-0 flex-col", className)}>
      <div ref={list} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
        {msgs.length === 0 && <p className="py-8 text-center text-[13px] text-muted">{tx(`No messages with ${L(o?.short ?? { en: "", ar: "" })} yet.`, `لا رسائل مع ${L(o?.short ?? { en: "", ar: "" })} بعد.`)}</p>}
        {msgs.map((m) => {
          const mine = m.from === me.org.id;
          return (
            <div key={m.id} className={cx("flex flex-col", mine ? "items-end" : "items-start")}>
              <div className={cx("max-w-[88%] rounded-2xl px-3.5 py-2.5 sm:max-w-[78%]", mine ? "rounded-ee-md border border-sea-200/70 bg-ice-100" : "rounded-es-md border border-line bg-surface-solid")}>
                <div className="text-[11.5px] text-muted"><span className="font-medium text-fg">{L(me.st.people[m.by]?.name ?? me.st.orgs[m.from]?.short ?? { en: "", ar: "" })}</span> · {fmtWhen(m.at, lang, now)}</div>
                <p className="mt-0.5 whitespace-pre-line text-[13.5px] leading-relaxed text-fg">{L(m.text)}</p>
                <About m={m} me={me} link={!shipment} />
              </div>
              {m === lastMine && <span className="mt-1 px-1 text-[11px] text-faint">{m.read ? tx("Read", "مقروءة") : tx("Sent", "مُرسلة")}</span>}
            </div>
          );
        })}
      </div>

      <div className="border-t border-line px-4 py-3 sm:px-5">
        {(!shipment && openFiles.length > 0) || (types && types.length > 0) ? (
          <div className="mb-2 flex flex-wrap gap-2">
            {!shipment && openFiles.length > 0 && (
              <select value={file} onChange={(e) => setFile(e.target.value)} aria-label={tx("About", "بخصوص")} className={cx(field, "w-auto max-w-full py-1.5 text-[12.5px]")}>
                <option value="">{tx("Not about one file", "ليست عن ملف بعينه")}</option>
                {openFiles.map((s) => <option key={s.id} value={s.id}>{s.id} · {L(s.goods)}</option>)}
              </select>
            )}
            {types && types.length > 0 && (
              <select value={type} onChange={(e) => setType(e.target.value as DocType | "")} aria-label={tx("Document", "المستند")} className={cx(field, "w-auto max-w-full py-1.5 text-[12.5px]")}>
                <option value="">{tx("Not about one document", "ليست عن مستند بعينه")}</option>
                {types.map((t) => <option key={t} value={t}>{L(DOC[t].name)}</option>)}
              </select>
            )}
          </div>
        ) : null}
        <div className="flex items-end gap-2">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
            placeholder={tx(`Message ${L(o?.short ?? { en: "", ar: "" })}`, `رسالة إلى ${L(o?.short ?? { en: "", ar: "" })}`)} className={cx(field, "min-h-11 resize-none")} />
          <button onClick={send} disabled={!text.trim()} className={cx(btn.primary, "h-11 shrink-0")} aria-label={tx("Send", "إرسال")}>
            <Send className="size-4 rtl:-scale-x-100" /><span className="max-sm:hidden">{tx("Send", "إرسال")}</span>
          </button>
        </div>
        <p className="mt-1.5 text-[11.5px] text-faint">{tx("Messages are kept with the file. Documents are submitted into the file, so they are signed and checked.", "تُحفظ الرسائل مع الملف، وتُقدَّم المستندات في الملف لتُوقَّع وتُفحص.")}</p>
      </div>
    </div>
  );
}

/** A conversation's row in the list: who, the latest message and when, and how many are unread. */
function ContactRow({ c, me, active, href }: { c: Contact; me: Me; active: boolean; href: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  return (
    <Link href={href} className={cx("flex items-start gap-3 px-4 py-3 transition sm:px-5", active ? "bg-ice-100" : "hover:bg-surface-2")}>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <OrgLine org={c.org} className={cx("text-[13.5px]", c.unread ? "font-semibold text-fg" : "font-medium text-fg")} />
          {c.last && <span className="shrink-0 text-[11px] text-faint">{fmtWhen(c.last.at, lang, now, false)}</span>}
        </span>
        <span className={cx("mt-0.5 block truncate text-[12.5px]", c.unread ? "text-fg" : "text-muted")}>
          {c.last ? <>{c.last.from === me.org.id && <>{tx("You", "أنت")}: </>}{L(c.last.text)}</> : tx(`${c.files.length ? `${c.files.length} shared file${c.files.length === 1 ? "" : "s"}` : "No messages yet"}`, c.files.length ? `${c.files.length} ملفات مشتركة` : "لا رسائل بعد")}
        </span>
      </span>
      {c.unread > 0 ? <span className="mt-0.5 grid min-w-5 place-items-center rounded-full bg-sea-500 px-1.5 text-[11px] font-semibold tabular-nums text-white">{c.unread}</span>
        : <ChevronRight className="mt-0.5 size-4 shrink-0 text-faint lg:hidden rtl:-scale-x-100" />}
    </Link>
  );
}

/**
 * Messages: every conversation on the left, the open one on the right. On a phone the list and the conversation are
 * separate screens. `base` is this page's path; `with` picks the conversation.
 */
export function Inbox({ me, base, other }: { me: Me; base: string; other?: string }) {
  const { L } = useT();
  const tx = useTx();
  const contacts = contactsOf(me);
  const sel = contacts.find((c) => c.org.id === other);
  const groups: [string, Contact[]][] = me.ws === "broker"
    ? [[tx("Clients", "العملاء"), contacts.filter((c) => c.client)], [tx("Suppliers and forwarders", "الموردون ووكلاء الشحن"), contacts.filter((c) => !c.client)]]
    : [["", contacts]];
  const profile = me.ws === "broker" && sel?.client ? `/broker/clients/?id=${sel.org.id}` : undefined;

  if (contacts.length === 0) return <Card><Empty icon="inbox" title={tx("No conversations yet", "لا محادثات بعد")} sub={tx("You can message anyone you share a file with.", "يمكنك مراسلة أي طرف تشاركه ملفاً.")} /></Card>;
  return (
    <Card className="grid overflow-hidden lg:h-[calc(100svh-210px)] lg:min-h-[520px] lg:grid-cols-[320px_1fr]">
      <div className={cx("min-h-0 overflow-y-auto border-line lg:border-e", sel && "max-lg:hidden")}>
        {groups.filter(([, l]) => l.length).map(([title, l]) => (
          <div key={title || "all"}>
            {title && <div className="border-b border-line bg-surface-2/60 px-4 py-2 text-[12px] font-medium text-muted sm:px-5">{title}</div>}
            <ul className="divide-y divide-line border-b border-line">
              {l.map((c) => <li key={c.org.id}><ContactRow c={c} me={me} active={c.org.id === other} href={`${base}?with=${c.org.id}`} /></li>)}
            </ul>
          </div>
        ))}
      </div>
      {sel ? (
        <div className="flex min-h-0 flex-col max-lg:h-[calc(100svh-150px)]">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
            <Link href={base} className="-ms-1.5 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg lg:hidden" aria-label={tx("All conversations", "كل المحادثات")}><ArrowLeft className="size-4 rtl:-scale-x-100" /></Link>
            <div className="min-w-0 flex-1">
              <OrgLine org={sel.org} className="text-[14.5px] font-semibold text-fg" />
              <div className="truncate text-[12px] text-muted">{L(sel.org.city ?? { en: "", ar: "" }) || L(sel.org.name)}</div>
            </div>
            {profile && <Link href={profile} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("Client profile", "ملف العميل")}</Link>}
          </div>
          <Thread key={sel.org.id} me={me} other={sel.org.id} files={sel.files} className="flex-1" />
        </div>
      ) : (
        <div className="grid place-items-center max-lg:hidden"><p className="text-[13px] text-muted">{tx("Choose a conversation.", "اختر محادثة.")}</p></div>
      )}
    </Card>
  );
}

/** The other members on a file this organisation can message about it. */
export function fileContacts(st: State, s: Shipment, mine: string): Org[] {
  return [s.importer, s.broker, s.exporter, s.forwarder].filter((x): x is string => !!x && x !== mine).map((x) => st.orgs[x])
    .filter((o): o is Org => !!o && o.member).filter((o, i, a) => a.indexOf(o) === i);
}
