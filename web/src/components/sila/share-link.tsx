"use client";
import { useEffect, useState } from "react";
import { Check, Link2, Mail, MessageCircle } from "lucide-react";
import { api } from "@/lib/live/api";
import { inviteChat } from "@/lib/sila/request-message";
import { isLive } from "@/lib/sila/store";
import type { State } from "@/lib/sila/types";
import { cx } from "../ui";
import { useTx } from "./bits";

/**
 * A link to send to a party however it already talks: copied to paste anywhere, in a WhatsApp message, or in an
 * e-mail from the sender's own mailbox. Sila e-mails the link itself as well; this is for reaching the person faster.
 */
export function ShareLink({ url, chat, mail, className }: {
  url: string;
  /** the short message that goes with the link in a chat */
  chat: string;
  /** the e-mail, written out, to the party's address (none where Sila's own e-mail is the whole message) */
  mail?: { to: string; subject: string; body: string };
  className?: string;
}) {
  const tx = useTx();
  const [copied, setCopied] = useState(false);
  const item = "inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-surface-solid px-3 text-[12.5px] font-medium text-fg hover:border-sea-300 hover:text-accent-text";
  return (
    <div className={cx("flex flex-wrap items-center gap-2", className)}>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(url).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className={item}>
        {copied ? <Check className="size-3.5 text-ok" /> : <Link2 className="size-3.5" />}{copied ? tx("Link copied", "نُسخ الرابط") : tx("Copy link", "انسخوا الرابط")}
      </button>
      <a href={`https://wa.me/?text=${encodeURIComponent(chat)}`} target="_blank" rel="noreferrer" className={item}><MessageCircle className="size-3.5" />WhatsApp</a>
      {mail && <a href={`mailto:${encodeURIComponent(mail.to)}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`} className={item}><Mail className="size-3.5" />{tx("E-mail", "البريد")}</a>}
    </div>
  );
}

/**
 * A company invited to register (a broker's client, an importer's broker): the invitation's link, for the inviter to
 * send themselves as well as Sila's e-mail. Live, each one is a one-time link Sila makes for it.
 */
export function InvitationLink({ st, from, org, className }: { st: State; from: string; org: string; className?: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let on = true;
    const got = isLive()
      ? api<{ url: string }>("POST", `/api/invitations/${encodeURIComponent(org)}/link`).then((r) => r.url).catch(() => undefined)
      : Promise.resolve(`${location.origin}/register/?invite=${org}`);
    got.then((u) => { if (on) setUrl(u); });
    return () => { on = false; };
  }, [org]);
  if (!url) return null;
  return <ShareLink url={url} chat={inviteChat(st, from, org, url)} className={className} />;
}

/** The same, behind one button where the invitation waits (each opening makes a new one-time link). */
export function InvitationShare({ st, from, org, className }: { st: State; from: string; org: string; className?: string }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  if (open) return <InvitationLink st={st} from={from} org={org} className={className} />;
  return (
    <button type="button" onClick={() => setOpen(true)} className={cx("inline-flex items-center gap-1.5 text-[12.5px] font-medium text-accent-text hover:underline", className)}>
      <Link2 className="size-3.5" />{tx("Send the link yourself", "أرسلوا الرابط بأنفسكم")}
    </button>
  );
}
