"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { api } from "@/lib/live/api";
import { fmtDate } from "@/lib/format";
import { AuthPage, Done, Problem, problemText, useTx } from "@/components/live/auth";
import { useT } from "@/components/i18n-provider";
import { btn, cx, field, label } from "@/components/ui";

type Link = { org: Bi; post: Bi; domain: string | null; until: string; email?: string };

/**
 * Asking to join customs from a head's link: name and work address, then the address confirmed from Sila's e-mail
 * (?confirm=), and the ask waits for a head of the post. Nobody joins from the link alone.
 */
function Inner() {
  const tx = useTx();
  const { L, lang } = useT();
  const q = useSearchParams();
  const t = q.get("t") ?? "", confirm = q.get("confirm") ?? "", invite = q.get("invite") ?? "";
  const [link, setLink] = useState<Link | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState("");
  const [asked, setAsked] = useState<{ post: Bi | null } | null>(null);
  const once = useRef("");
  useEffect(() => {
    const key = confirm ? `c:${confirm}` : invite ? `i:${invite}` : t ? `t:${t}` : "";
    if (!key || once.current === key) return;
    once.current = key;
    if (confirm) api<{ post: Bi | null }>("POST", "/api/join/confirm", { token: confirm }).then(setAsked).catch((e) => setProblem(problemText(e, tx)));
    else if (invite) api<Link>("GET", `/api/join/invited?token=${encodeURIComponent(invite)}`).then(setLink).catch((e) => setProblem(problemText(e, tx)));
    else api<Link>("GET", `/api/join?t=${encodeURIComponent(t)}`).then(setLink).catch((e) => setProblem(problemText(e, tx)));
  }, [t, confirm, invite, tx]);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    setPending(true); setProblem(null);
    const name = String(f.get("name") ?? "").trim(), title = String(f.get("title") ?? "").trim();
    try {
      // invited by e-mail, the address is proven: the ask goes straight to the head
      if (invite) setAsked(await api<{ post: Bi | null }>("POST", "/api/join/invited", { token: invite, name, ...(title ? { title } : {}) }));
      else { await api("POST", "/api/join", { t, name, email, ...(title ? { title } : {}), lang }); setSent(email); }
    } catch (err) { setProblem(problemText(err, tx)); }
    setPending(false);
  };
  if (confirm || asked) return (
    <AuthPage title={tx("Your ask to join", "طلبكم الانضمام")}>
      <Problem text={problem} />
      {asked && <Done title={tx("Your ask is sent", "أُرسل طلبكم")}>
        <p className="mt-1">{tx(`It waits for the head of ${asked.post ? L(asked.post) : "the post"}. If they approve it, Sila e-mails you to set your sign-in.`, `ينتظر رئيس ${asked.post ? L(asked.post) : "المركز"}. وإن وافق تراسلكم صلة لإعداد دخولكم.`)}</p>
      </Done>}
      {!asked && !problem && <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{tx("One moment…", "لحظة…")}</p>}
    </AuthPage>
  );
  return (
    <AuthPage title={link ? tx(`Ask to join ${L(link.post)}`, `اطلبوا الانضمام إلى ${L(link.post)}`) : tx("Ask to join", "طلب الانضمام")}
      sub={link ? link.email ? tx(`${L(link.org)} on Sila. Give your name: the head of ${L(link.post)} then approves or refuses your ask.`, `${L(link.org)} في صلة. اذكروا اسمكم، ثم يوافق رئيس ${L(link.post)} على طلبكم أو يرفضه.`)
        : tx(`${L(link.org)} on Sila. Sila sends a link to confirm your address; the head of ${L(link.post)} then approves or refuses your ask.`,
        `${L(link.org)} في صلة. ترسل صلة رابطاً لتأكيد عنوانكم، ثم يوافق رئيس ${L(link.post)} على طلبكم أو يرفضه.`) : undefined}>
      <Problem text={problem} />
      {sent ? (
        <Done title={tx("Check your e-mail", "تحقّقوا من بريدكم")}>
          <p className="mt-1">{tx(`Open the link Sila sent to ${sent} within 24 hours to send your ask.`, `افتحوا الرابط الذي أرسلته صلة إلى ${sent} خلال 24 ساعة لإرسال طلبكم.`)}</p>
        </Done>
      ) : link && (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div><label htmlFor="name" className={label}>{tx("Your name", "اسمكم")}</label><input id="name" name="name" required minLength={2} maxLength={200} autoComplete="name" className={field} /></div>
          <div><label htmlFor="email" className={label}>{tx("Work e-mail", "بريد العمل")}</label>
            {link.email ? <input id="email" name="email" type="email" value={link.email} readOnly className={cx(field, "ltr bg-surface-2")} />
              : <input id="email" name="email" type="email" required autoComplete="email" placeholder={link.domain ? `name@${link.domain}` : undefined} className={cx(field, "ltr")} />}
            {link.domain && !link.email && <p className="mt-1 text-[12px] text-muted">{tx(`Addresses at ${link.domain} only.`, `العناوين في ${link.domain} فقط.`)}</p>}</div>
          <div><label htmlFor="title" className={label}>{tx("Job title (optional)", "المسمى الوظيفي (اختياري)")}</label><input id="title" name="title" maxLength={120} className={field} /></div>
          <button type="submit" disabled={pending} className={cx(btn.primary, "w-full py-2.5")}>{pending && <Loader2 className="size-4 animate-spin" />}{tx("Send the ask", "أرسلوا الطلب")}</button>
          <p className="text-[12px] text-faint">{tx(`The link works until ${fmtDate(link.until, "en")}.`, `يعمل الرابط حتى ${fmtDate(link.until, "ar")}.`)}</p>
        </form>
      )}
      {!link && !problem && <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{tx("One moment…", "لحظة…")}</p>}
    </AuthPage>
  );
}
export default function Join() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
