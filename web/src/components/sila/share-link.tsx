"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { api } from "@/lib/live/api";
import { inviteChat } from "@/lib/sila/request-message";
import { isLive } from "@/lib/sila/store";
import type { State } from "@/lib/sila/types";
import { cx, tap } from "../ui";
import { T_SHARE_LINK_UI } from "@/lib/sila/trade-ui";
import { useSay } from "@/components/sila/bits";

const noChange = () => () => {};

/**
 * A link to send to a party however it already talks: copied to paste anywhere, or through the device's own share
 * sheet (mail, messages, any app the person uses), where the device has one. Sila e-mails the link itself as well; this
 * is for reaching the person faster. The documents still come back only through the link.
 */
export function ShareLink({ url, chat, title, className }: {
  url: string;
  /** the short message that goes with the link */
  chat: string;
  /** what the share sheet calls it (an e-mail's subject, where the app it goes to has one) */
  title?: string;
  className?: string;
}) {
  const say = useSay();
  const [copied, setCopied] = useState<boolean | "no">(false);
  // the device's share sheet, where it has one (the page is first drawn without it)
  const canShare = useSyncExternalStore(noChange, () => typeof navigator.share === "function", () => false);
  const item = "inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-surface-solid px-3 text-[12.5px] font-medium text-fg hover:border-sea-300 hover:text-accent-text";
  return (
    <div className={cx("flex flex-wrap items-center gap-2", className)}>
      {/* (said copied only once the browser copied it; else the link, to copy by hand: audit CR10-004) */}
      <button type="button" onClick={() => { const done = (ok: boolean) => { setCopied(ok || "no"); if (ok) setTimeout(() => setCopied(false), 1500); };
        if (!navigator.clipboard) done(false); else navigator.clipboard.writeText(url).then(() => done(true), () => done(false)); }} className={item}>
        {copied === true ? <Check className="size-3.5 text-ok" /> : <Link2 className="size-3.5" />}{copied === true ? say(T_SHARE_LINK_UI.linkCopied) : say(T_SHARE_LINK_UI.copyLink)}
      </button>
      {canShare && <button type="button" onClick={() => navigator.share({ ...(title ? { title } : {}), text: chat }).catch(() => {})} className={item}><Share2 className="size-3.5" />{say(T_SHARE_LINK_UI.share)}</button>}
      {copied === "no" && <p role="alert" className="basis-full text-[12px] text-muted">{say(T_SHARE_LINK_UI.notCopied)} <bdi dir="ltr" className="select-all break-all font-mono text-fg">{url}</bdi></p>}
    </div>
  );
}

/**
 * A company invited to register (a broker's client, an importer's broker): the invitation's link, for the inviter to
 * send themselves as well as Sila's e-mail. Live, each one is a one-time link Sila makes for it.
 */
export function InvitationLink({ st, from, org, className }: { st: State; from: string; org: string; className?: string }) {
  const [url, setUrl] = useState<string | null>();
  // (asked again from "Try again": each try a new request)
  const [tries, setTries] = useState(0);
  const say = useSay();
  useEffect(() => {
    let on = true;
    // (a request Sila doesn't answer is given up after its time, api.ts ANSWER_MS, and said as not made)
    const got = isLive()
      ? api<{ url: string }>("POST", `/api/invitations/${encodeURIComponent(org)}/link`).then((r) => r.url).catch(() => null)
      : Promise.resolve(`${location.origin}/register/?invite=${org}`);
    got.then((u) => { if (on) setUrl(u); });
    return () => { on = false; };
  }, [org, tries]);
  // (a link Sila couldn't make is said, never a button that silently isn't there: audit CR10-004; with the way to ask
  // again, t2-07)
  if (url === null) return (
    <p role="alert" className={cx("text-[12px] text-muted", className)}>{say(T_SHARE_LINK_UI.linkNotMade)}{" "}
      <button type="button" onClick={() => { setUrl(undefined); setTries((n) => n + 1); }} className="font-medium text-accent-text underline">{say(T_SHARE_LINK_UI.tryAgain)}</button></p>
  );
  // (while Sila makes it: said, never nothing under "send it the link yourself:", audit t2-07)
  if (!url) return <p role="status" className={cx("text-[12px] text-muted", className)}>{say(T_SHARE_LINK_UI.makingLink)}</p>;
  return <ShareLink url={url} chat={inviteChat(st, from, org, url)} className={className} />;
}

/** The same, behind one button where the invitation waits (each opening makes a new one-time link). */
export function InvitationShare({ st, from, org, className }: { st: State; from: string; org: string; className?: string }) {
  const say = useSay();
  const [open, setOpen] = useState(false);
  if (open) return <InvitationLink st={st} from={from} org={org} className={className} />;
  return (
    <button type="button" onClick={() => setOpen(true)} className={cx(tap, "inline-flex items-center gap-1.5 text-[12.5px] font-medium text-accent-text hover:underline", className)}>
      <Link2 className="size-3.5" />{say(T_SHARE_LINK_UI.sendTheLinkYourself)}
    </button>
  );
}
