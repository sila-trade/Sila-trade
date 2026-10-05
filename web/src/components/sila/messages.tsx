"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, Check, CheckCheck, FileText, Link2, Search, X } from "lucide-react";
import { fmtTime, fmtWhen, kwDay } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { DOC } from "@/lib/sila/catalog";
import { hash, partiesOf, stage } from "@/lib/sila/engine";
import { bankSpace } from "@/lib/sila/view";
import type { Me } from "@/lib/sila/me";
import { messagesBetween, readMessages, sendMessage } from "@/lib/sila/store";
import type { DocType, Message, Org, Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, cx, Empty } from "../ui";
import { useNow, useTx } from "./bits";

/** The files an organisation is a party to. */
const partyTo = (s: Shipment, org: string) => partiesOf(s).includes(org);

export type Contact = { org: Org; files: Shipment[]; last?: Message; unread: number; client: boolean };

/**
 * Everyone this organisation can message: the members it shares a file with, its broker or the clients who appointed
 * it, and anyone it already has messages with. The latest conversation first; those without messages after.
 */
export function contactsOf(me: Me): Contact[] {
  const st = me.st, mine = me.org.id;
  const files = st.shipments.filter((s) => partyTo(s, mine));
  const ids = new Set<string>();
  for (const s of files) for (const p of partiesOf(s)) ids.add(p);
  for (const m of st.mandates) if (m.state !== "ended" && (m.broker === mine || m.importer === mine)) ids.add(m.broker === mine ? m.importer : m.broker);
  for (const m of st.messages) if (m.from === mine || m.to === mine) ids.add(m.from === mine ? m.to : m.from);
  ids.delete(mine);
  const clients = new Set(st.mandates.filter((m) => m.broker === mine).map((m) => m.importer));
  return [...ids].map((id) => st.orgs[id]).filter((o): o is Org => !!o && reachable(st, o) && (o.kind === "trading" || o.kind === "broker" || o.kind === "carrier")).map((org) => {
    const thread = messagesBetween(st, mine, org.id);
    return {
      org, files: files.filter((s) => partyTo(s, org.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      last: thread[thread.length - 1], unread: thread.filter((m) => m.to === mine && !m.read).length,
      client: clients.has(org.id) || (me.ws === "broker" && files.some((s) => s.importer === org.id)),
    };
  }).sort((a, b) => (b.last?.at ?? "").localeCompare(a.last?.at ?? "") || Number(b.client) - Number(a.client));
}

/**
 * Who can be messaged: a company on Sila, or one working from a request link (a supplier, a forwarder, a shipping
 * agent), which reads and answers on its link and hears of a new message by e-mail. On a file: its link to that file.
 */
export const reachable = (st: State, o: Org, s?: Shipment) => o.member || st.requests.some((r) => r.to === o.id && (!s || r.shipment === s.id));

/** The other parties on a file this organisation can message about it. */
export function fileContacts(st: State, s: Shipment, mine: string): Org[] {
  // a bank talks with the importer that shared the file with it, and the importer with the banks it shares it with
  const banks = st.requests.filter((r) => r.shipment === s.id && st.orgs[r.to]?.kind === "bank" && bankSpace(st, s, r.to)).map((r) => r.to);
  const who = st.orgs[mine]?.kind === "bank" ? [s.importer] : [s.importer, s.broker, s.exporter, s.forwarder, s.agent, ...(mine === s.importer ? banks : [])];
  return who.filter((x): x is string => !!x && x !== mine).map((x) => st.orgs[x])
    .filter((o): o is Org => !!o && reachable(st, o, s)).filter((o, i, a) => a.indexOf(o) === i);
}

export const fileHref = (me: Me, id: string) => (me.ws === "broker" ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);

// ------------------------------------------------------------------ avatar

const TINTS = ["bg-ice-100 text-sea-600", "bg-ok-soft text-ok", "bg-mark-soft text-mark", "bg-warn-soft text-warn", "bg-bad-soft text-bad", "bg-info-soft text-navy-700"];

/** Initials in a soft circle, the same tint for the same person or company everywhere. */
export function Avatar({ id, name, className }: { id: string; name: Bi; className?: string }) {
  const { L } = useT();
  const words = L(name).split(/\s+/).map((w) => w.replace(/^(Al-|ال)/, "")).filter(Boolean);
  const initials = words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const tint = TINTS[parseInt(hash(id).slice(0, 6), 16) % TINTS.length];
  return <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full font-semibold", tint, className ?? "size-9 text-[12.5px]")}>{initials}</span>;
}

// ------------------------------------------------------------------ the conversation

type Ctx = { shipment?: string; type?: DocType };
type Group = { day?: string; mine: boolean; by: string; ctx?: Ctx; msgs: Message[] };
const ctxKey = (c?: Ctx) => (c && (c.shipment || c.type) ? `${c.shipment ?? ""}|${c.type ?? ""}` : "");

/** Messages in runs: one sender, close in time, about the same thing. A day line and a "what it's about" line only when they change. */
function groupsOf(msgs: Message[], mine: string, oneFile: boolean): Group[] {
  const out: Group[] = [];
  let lastDay = "", lastCtx = "";
  for (const m of msgs) {
    const day = kwDay(m.at);
    const ctx: Ctx = { shipment: oneFile ? undefined : m.shipment, type: m.type };
    const key = ctxKey(ctx);
    const prev = out[out.length - 1];
    const prevMsg = prev?.msgs[prev.msgs.length - 1];
    const join = prev && day === lastDay && prev.by === m.by && key === lastCtx && new Date(m.at).getTime() - new Date(prevMsg!.at).getTime() < 15 * 60_000;
    if (join) { prev.msgs.push(m); continue; }
    out.push({ day: day !== lastDay ? day : undefined, mine: m.from === mine, by: m.by, ctx: key && key !== lastCtx ? ctx : undefined, msgs: [m] });
    if (day !== lastDay) lastDay = day;
    lastCtx = key;
  }
  return out;
}

/** "Today", "Yesterday", "30 Sept". */
function dayLabel(day: string, lang: "en" | "ar", now: number) {
  if (day === kwDay(now)) return lang === "ar" ? "اليوم" : "Today";
  if (day === kwDay(now - 864e5)) return lang === "ar" ? "أمس" : "Yesterday";
  return fmtWhen(`${day}T12:00:00+03:00`, lang, now, false);
}

/** What a run of messages is about: the file (in the inbox) and the document. */
function CtxChip({ ctx, me }: { ctx: Ctx; me: Me }) {
  const { L } = useT();
  const s = ctx.shipment ? me.st.shipments.find((x) => x.id === ctx.shipment) : undefined;
  const body = <><FileText className="size-3.5 shrink-0" />{s && <><span className="ltr shrink-0 whitespace-nowrap font-mono">{s.id}</span><span className="truncate">{L(s.goods)}</span></>}{s && ctx.type && <span aria-hidden className="shrink-0">·</span>}{ctx.type && <span className="min-w-0 truncate">{L(s ? DOC[ctx.type].short : DOC[ctx.type].name)}</span>}</>;
  const cls = "mb-1 inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-surface-solid px-2.5 py-1 text-[12px] text-muted";
  return s ? <Link href={fileHref(me, s.id)} className={cx(cls, "hover:border-sea-300 hover:text-fg")}>{body}</Link> : <span className={cls}>{body}</span>;
}

/** Pick the file (in the inbox) and the document a message is about, from a small menu above the box. */
function LinkMenu({ files, file, setFile, types, setType, oneFile }: {
  files: Shipment[]; file: string; setFile: (v: string) => void; types: DocType[]; setType: (v: DocType | "") => void; oneFile: boolean;
}) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  if (!files.length && !types.length) return <span />;
  const item = "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-[13px] text-fg hover:bg-surface-2";
  return (
    <div ref={ref}>
      <button type="button" onClick={() => setOpen(!open)} className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12.5px] font-medium transition", open ? "bg-ice-100 text-fg" : "text-muted hover:bg-surface-2 hover:text-fg")}>
        <Link2 className="size-4" />{oneFile ? tx("Link a document", "اربط مستنداً") : tx("Link a file", "اربط ملفاً")}
      </button>
      {open && (
        <div className="rise absolute bottom-full start-0 z-20 mb-2 max-h-80 w-[min(360px,100%)] overflow-y-auto rounded-xl border border-line bg-surface-solid p-1.5 shadow-2xl">
          {!oneFile && files.length > 0 && (
            <>
              <div className="px-2.5 pb-1 pt-1.5 text-[12px] font-medium text-muted">{tx("Files", "الملفات")}</div>
              {files.map((s) => (
                <button key={s.id} type="button" onClick={() => { setFile(s.id); setType(""); if (!s.checklist.length) setOpen(false); }} className={cx(item, file === s.id && "bg-ice-100")}>
                  <FileText className="size-4 shrink-0 text-faint" /><span className="min-w-0 flex-1 truncate">{L(s.goods)}</span><span className="ltr shrink-0 font-mono text-[12px] text-faint">{s.id}</span>
                </button>
              ))}
            </>
          )}
          {types.length > 0 && (
            <>
              <div className="px-2.5 pb-1 pt-2 text-[12px] font-medium text-muted">{tx("Documents in this file", "مستندات هذا الملف")}</div>
              {types.map((t) => (
                <button key={t} type="button" onClick={() => { setType(t); setOpen(false); }} className={item}>
                  <span className="min-w-0 flex-1 truncate">{L(DOC[t].name)}</span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * One conversation with another organisation: on one file when `shipment` is set, otherwise across every file shared
 * with them (each run of messages names its file). Messages are kept with the record; documents go into the file.
 */
export function Thread({ me, other, shipment, files, types, className }: {
  me: Me; other: string; shipment?: string; files?: Shipment[]; types?: DocType[]; className?: string;
}) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [text, setText] = useState("");
  const [file, setFile] = useState("");
  const [type, setType] = useState<DocType | "">("");
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const msgs = messagesBetween(me.st, me.org.id, other, shipment);
  const unread = msgs.some((m) => m.to === me.org.id && !m.read);
  const o = me.st.orgs[other];
  const oneFile = !!shipment;

  useEffect(() => { if (unread) readMessages(me.org.id, other, shipment); }, [unread, me.org.id, other, shipment]);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs.length, other, shipment]);
  useEffect(() => { const el = box.current; if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 168)}px`; }, [text]);

  const send = () => {
    const v = text.trim();
    if (!v) return;
    sendMessage(me.actor, other, { en: v, ar: v }, shipment ?? (file || undefined), type || undefined);
    setText(""); setType("");
  };
  const openFiles = (files ?? []).filter((s) => stage(s) !== "released");
  const linked = shipment ?? file;
  const linkedFile = linked ? me.st.shipments.find((s) => s.id === linked) : undefined;
  const docTypes = oneFile ? (types ?? []) : linkedFile ? [...new Set(linkedFile.checklist.map((i) => i.type))] : [];
  const groups = groupsOf(msgs, me.org.id, oneFile);
  const lastMine = [...msgs].reverse().find((m) => m.from === me.org.id);
  const name = (b?: Bi) => L(b ?? { en: "", ar: "" });

  return (
    <div className={cx("flex min-h-0 flex-col", className)}>
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 pt-2 sm:px-5">
        {msgs.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
            {o && <Avatar id={o.id} name={o.short} className="size-12 text-[15px]" />}
            <p className="mt-3 text-[14px] font-medium text-fg">{tx(`Start a conversation with ${name(o?.short)}`, `ابدأ محادثة مع ${name(o?.short)}`)}</p>
            <p className="mt-1 max-w-xs text-[12.5px] text-muted">{tx("Documents go into the file, where they are signed and checked.", "تُرفق المستندات بالملف، حيث تُوقّع وتُفحص.")}</p>
          </div>
        )}
        {groups.map((g) => {
          const person = me.st.people[g.by];
          const teammate = g.mine && g.by !== me.person.id;
          return (
            <div key={g.msgs[0].id}>
              {g.day && <div className="py-3 text-center text-[12px] font-medium text-faint">{dayLabel(g.day, lang, now)}</div>}
              <div className={cx("mt-2.5 flex items-end gap-2", g.mine && "justify-end")}>
                {!g.mine && <Avatar id={g.by} name={person?.name ?? o?.short ?? { en: "", ar: "" }} className="mb-5 size-7 text-[10.5px]" />}
                <div className={cx("flex min-w-0 max-w-[85%] flex-col sm:max-w-[72%]", g.mine ? "items-end" : "items-start")}>
                  {(!g.mine || teammate) && <div className="mb-1 px-1 text-[12px] text-muted">{name(person?.name ?? me.st.orgs[g.msgs[0].from]?.short)}</div>}
                  {g.ctx && <CtxChip ctx={g.ctx} me={me} />}
                  <div className={cx("flex flex-col gap-0.5", g.mine ? "items-end" : "items-start")}>
                    {g.msgs.map((m, i) => (
                      <div key={m.id} className={cx("whitespace-pre-line break-words rounded-[18px] px-3.5 py-2 text-[14px] leading-[1.45]",
                        g.mine ? cx("bg-sea-600 text-white rounded-ee-md", i > 0 && "rounded-se-md") : cx("bg-ice-100 text-fg rounded-es-md", i > 0 && "rounded-ss-md"))}>
                        {L(m.text)}
                      </div>
                    ))}
                  </div>
                  <div className="mt-1 flex items-center gap-1 px-1 text-[12px] text-faint">
                    {fmtTime(g.msgs[g.msgs.length - 1].at, lang)}
                    {g.msgs.includes(lastMine!) && (lastMine!.read
                      ? <><CheckCheck className="size-3.5 text-sea-500" /><span className="sr-only">{tx("Read", "مقروءة")}</span></>
                      : <><Check className="size-3.5" /><span className="sr-only">{tx("Sent", "مُرسلة")}</span></>)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-line p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:p-3">
        <div className="relative rounded-2xl border border-line-strong bg-surface-solid transition focus-within:border-sea-400 focus-within:ring-4 focus-within:ring-sea-400/15">
          {((!oneFile && linkedFile) || type) && (
            <div className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
              {!oneFile && linkedFile && (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-ice-100 py-1 pe-1 ps-2.5 text-[12px] text-fg">
                  <FileText className="size-3.5 shrink-0 text-sea-600" /><span className="ltr font-mono text-[12px]">{linkedFile.id}</span><span className="truncate">{L(linkedFile.goods)}</span>
                  <button type="button" onClick={() => { setFile(""); setType(""); }} className="rounded-full p-0.5 text-muted hover:bg-white hover:text-fg" aria-label={tx("Remove", "إزالة")}><X className="size-3.5" /></button>
                </span>
              )}
              {type && (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-ice-100 py-1 pe-1 ps-2.5 text-[12px] text-fg">
                  <span className="truncate">{L(DOC[type].name)}</span>
                  <button type="button" onClick={() => setType("")} className="rounded-full p-0.5 text-muted hover:bg-white hover:text-fg" aria-label={tx("Remove", "إزالة")}><X className="size-3.5" /></button>
                </span>
              )}
            </div>
          )}
          <textarea ref={box} value={text} onChange={(e) => setText(e.target.value)} rows={1}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
            placeholder={tx(`Message ${name(o?.short)}`, `رسالة إلى ${name(o?.short)}`)} style={{ outline: "none" }}
            className="block w-full resize-none bg-transparent px-3.5 pb-1 pt-2.5 text-[14px] text-fg outline-none placeholder:text-faint max-sm:text-[16px]" />
          <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5">
            <LinkMenu files={openFiles} file={file} setFile={setFile} types={docTypes} setType={setType} oneFile={oneFile} />
            <button type="button" onClick={send} disabled={!text.trim()} aria-label={tx("Send", "إرسال")}
              className="grid size-8 place-items-center rounded-full bg-sea-600 text-white transition hover:bg-sea-500 disabled:bg-surface-2 disabled:text-faint">
              <ArrowUp className="size-4" strokeWidth={2.25} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the inbox

/** A conversation's row: who, the latest message and when, and how many are unread. */
function ContactRow({ c, me, active, href }: { c: Contact; me: Me; active: boolean; href: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const preview = c.last ? `${c.last.from === me.org.id ? tx("You: ", "أنت: ") : ""}${L(c.last.text)}`
    : c.files.length ? tx(`${c.files.length} shared file${c.files.length === 1 ? "" : "s"}`, `${c.files.length} ملفات مشتركة`) : tx("No messages yet", "لا رسائل بعد");
  return (
    <Link href={href} className={cx("flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition", active ? "bg-ice-100" : "hover:bg-surface-2")}>
      <Avatar id={c.org.id} name={c.org.short} className="size-10 text-[13px]" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={cx("truncate text-[14px] text-fg", c.unread ? "font-semibold" : "font-medium")}>{L(c.org.short)}</span>
          {c.last && <span className={cx("shrink-0 text-[12px]", c.unread ? "font-medium text-sea-600" : "text-faint")}>{fmtWhen(c.last.at, lang, now, false)}</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className={cx("min-w-0 flex-1 truncate text-[13px]", c.unread ? "text-fg" : "text-muted")}>{preview}</span>
          {c.unread > 0 && <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-sea-600 px-1.5 text-[12px] font-semibold tabular-nums text-white">{c.unread}</span>}
        </span>
      </span>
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
  const [q, setQ] = useState("");
  const contacts = contactsOf(me);
  const sel = contacts.find((c) => c.org.id === other);
  const shown = contacts.filter((c) => !q.trim() || `${c.org.short.en} ${c.org.short.ar} ${c.org.name.en}`.toLowerCase().includes(q.trim().toLowerCase()));
  const groups: [string, Contact[]][] = me.ws === "broker"
    ? [[tx("Clients", "العملاء"), shown.filter((c) => c.client)], [tx("Suppliers and forwarders", "الموردون ووكلاء الشحن"), shown.filter((c) => !c.client)]]
    : [["", shown]];
  const profile = me.ws === "broker" && sel?.client ? `/broker/clients/?id=${sel.org.id}` : undefined;
  const people = sel ? Object.values(me.st.people).filter((p) => p.org === sel.org.id && !p.left).map((p) => L(p.name)).join(", ") : "";

  if (contacts.length === 0) return <Card><Empty icon="inbox" title={tx("No conversations yet", "لا محادثات بعد")} sub={tx("You can message anyone you share a file with.", "يمكنك مراسلة أي طرف تشاركه ملفاً.")} /></Card>;
  return (
    <Card className={cx("grid grid-cols-[minmax(0,1fr)] overflow-hidden lg:h-[calc(100svh-150px)] lg:min-h-[540px] lg:grid-cols-[340px_minmax(0,1fr)]",
      sel && "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:top-[61px] max-lg:z-10 max-lg:grid-rows-[minmax(0,1fr)] max-lg:rounded-none max-lg:border-x-0 max-lg:border-b-0 max-lg:bg-surface-solid")}>
      <aside className={cx("flex min-h-0 flex-col border-line lg:border-e", sel && "max-lg:hidden")}>
        <div className="p-3">
          <label className="relative block">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Search", "بحث")} aria-label={tx("Search conversations", "ابحث في المحادثات")} style={{ outline: "none" }}
              className="w-full rounded-xl bg-surface-2 py-2 pe-3 ps-9 text-[13.5px] text-fg outline-none transition placeholder:text-faint focus:bg-surface-solid focus:ring-2 focus:ring-sea-400/30 max-sm:text-[16px]" />
          </label>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pb-2">
          {groups.filter(([, l]) => l.length).map(([title, l]) => (
            <div key={title || "all"} className="mb-1">
              {title && <div className="px-3 pb-1 pt-2 text-[12px] font-medium text-muted">{title}</div>}
              {l.map((c) => <ContactRow key={c.org.id} c={c} me={me} active={c.org.id === other} href={`${base}?with=${c.org.id}`} />)}
            </div>
          ))}
          {shown.length === 0 && <p className="px-3 py-6 text-center text-[13px] text-muted">{tx("No matches", "لا نتائج")}</p>}
        </div>
      </aside>
      {sel ? (
        <section className="flex min-h-0 flex-col">
          <header className="flex items-center gap-3 border-b border-line px-3 py-2.5 sm:px-4">
            <Link href={base} className="-ms-1 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg lg:hidden" aria-label={tx("All conversations", "كل المحادثات")}><ArrowLeft className="size-5 rtl:-scale-x-100" /></Link>
            <Avatar id={sel.org.id} name={sel.org.short} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14.5px] font-semibold text-fg">{L(sel.org.short)}</div>
              <div className="truncate text-[12px] text-muted">{people || L(sel.org.city ?? sel.org.name)}</div>
            </div>
            {profile && <Link href={profile} className={cx(btn.ghost, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("Client profile", "ملف العميل")}</Link>}
          </header>
          <Thread key={sel.org.id} me={me} other={sel.org.id} files={sel.files} className="flex-1" />
        </section>
      ) : (
        <div className="grid place-items-center max-lg:hidden">
          <p className="text-[13px] text-muted">{tx("Choose a conversation", "اختر محادثة")}</p>
        </div>
      )}
    </Card>
  );
}
