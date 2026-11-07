"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/live/api";
import { fmtDate } from "@/lib/format";
import type { Me } from "@/lib/sila/me";
import { canOpenJoinLink, joinAsksFor, joinLinkOpen } from "@/lib/sila/policy";
import { closeJoinLink, decideJoin, isLive, openJoinLink } from "@/lib/sila/store";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, label, useConfirm } from "../ui";
import { useTx } from "./bits";
import { ShareLink } from "./share-link";

const DAYS = [1, 3, 7, 14, 30];

/**
 * Anyone at customs invites colleagues (the owner, 1 November): a link to pass on (copied, through the device's share
 * sheet, or e-mailed by Sila), open for some days, from addresses at one domain if they give one. Whoever opens it gives
 * a name and confirms their address; each ask then waits here for a head to approve (Sila invites them to set their
 * sign-in) or refuse. No post is assumed: who joins may work at headquarters. Nobody joins customs from a link alone.
 */
export function JoinCards({ me }: { me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [confirming, ask] = useConfirm();
  const [days, setDays] = useState(7);
  const [domain, setDomain] = useState("");
  const [got, setGot] = useState<{ id: string; url: string }>();
  // (the link is made here first, then on the server: its address is asked for once the server has it)
  const [making, setMaking] = useState(false);
  const [emails, setEmails] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: string[]; skipped: { email: string; why: string }[] } | { error: string }>();
  const where = L(me.org.short);
  const link = me.org.joins?.links.find((l) => l.by === me.person.id && joinLinkOpen(l));
  const linkId = link?.id;
  const asks = joinAsksFor(me.st, me.actor);
  const inviter = (id: string) => { const by = me.org.joins?.links.find((l) => l.id === id)?.by; return by ? (by === me.person.id ? tx("you", "أنتم") : L(me.st.people[by]?.name ?? { en: "", ar: "" })) : ""; };
  // the link's address, made again by the server whenever it's asked for (never stored); in the demo, its id
  useEffect(() => {
    let on = true;
    if (!linkId || making) return;
    const asked = isLive() ? api<{ url: string }>("GET", "/api/customs/join-link").then((r) => r.url).catch(() => undefined) : Promise.resolve(`${location.origin}/join/?t=${linkId}`);
    asked.then((u) => { if (on && u) setGot({ id: linkId, url: u }); });
    return () => { on = false; };
  }, [linkId, making]);
  const url = got && got.id === linkId ? got.url : undefined;
  if (!canOpenJoinLink(me.st, me.actor)) return null;
  const domainOk = !domain.trim() || /^@?([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain.trim());
  const list = [...new Set(emails.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean))];
  const listOk = list.length > 0 && list.length <= 20 && list.every((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x));
  const why = (w: string) => w === "join_domain_only" ? tx("not at the link's domain", "ليس في نطاق الرابط") : w === "already_on_team" ? tx("already at customs", "يعمل في الجمارك") : w === "join_waiting" ? tx("already asking", "طلب من قبل") : tx("today's invitations are used up", "استُنفدت دعوات اليوم");
  const send = async () => {
    setSending(true); setResult(undefined);
    try {
      const r = isLive() ? await api<{ sent: string[]; skipped: { email: string; why: string }[] }>("POST", "/api/customs/join-link/send", { emails: list, lang }) : { sent: list, skipped: [] };
      setResult(r); if (r.sent.length) setEmails("");
    } catch { setResult({ error: tx("Sila couldn't send them. Try again.", "تعذّر الإرسال. حاولوا مجدداً.") }); }
    setSending(false);
  };
  const make = async () => { setMaking(true); try { await openJoinLink(me.actor, { days, ...(domain.trim() ? { domain: domain.trim() } : {}) }); } finally { setMaking(false); } };
  return (
    <>
      {asks.length > 0 && (
        <Card className="mb-6">
          <CardHeader title={tx("Asking to join", "يطلبون الانضمام")} count={asks.length} sub={tx("From links your colleagues sent. Approve to give officer access: Sila e-mails them to set their sign-in.", "من روابط أرسلها زملاؤكم. وافقوا لمنح صلاحية الموظف، فتراسلهم صلة لإعداد دخولهم.")} />
          <ul className="divide-y divide-line">
            {asks.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <div className="text-[13.5px] font-medium">{x.name}{x.title ? <span className="font-normal text-muted"> · {x.title}</span> : null}</div>
                  <div className="text-[12.5px] text-muted"><span className="ltr">{x.email}</span> · {tx(`asked ${fmtDate(x.at, "en")}`, `طلب في ${fmtDate(x.at, "ar")}`)}{inviter(x.link) ? (me.org.joins?.links.find((l) => l.id === x.link)?.by === me.person.id ? tx(" · from your link", " · من رابطكم") : tx(` · from ${inviter(x.link)}'s link`, ` · من رابط ${inviter(x.link)}`)) : ""}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => decideJoin(me.actor, x.id, true)} className={btn.primary}>{tx("Approve", "موافقة")}</button>
                  <button onClick={() => ask({ title: tx(`Refuse ${x.name}?`, `رفض ${x.name}؟`), body: tx("Sila tells them by e-mail that you did not approve it.", "تبلغهم صلة بالبريد أنكم لم توافقوا."), confirm: tx("Refuse", "رفض"), danger: true, run: () => decideJoin(me.actor, x.id, false) })}
                    className={btn.ghost}>{tx("Refuse", "رفض")}</button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Card className="mb-6">
        <CardHeader title={tx("Invite colleagues", "ادعوا زملاءكم")} sub={link
          ? tx(`Colleagues who open it can request to join ${where}, and a head approves each one. Open until ${fmtDate(link.until, "en")}${link.domain ? `, for addresses at ${link.domain} only` : ""}.`,
            `من يفتحه من الزملاء يطلب الانضمام إلى ${where}، ويوافق رئيس على كل طلب. يعمل حتى ${fmtDate(link.until, "ar")}${link.domain ? `، للعناوين في ${link.domain} فقط` : ""}.`)
          : tx(`Invite colleagues to ${where} with a link. Nobody joins without a head's approval.`, `ادعوا زملاءكم إلى ${where} برابط. لا ينضم أحد دون موافقة رئيس.`)} />
        <div className="px-5 py-4">
          {link ? (<>
            <div className="flex flex-wrap items-center gap-3">
              {url && <ShareLink url={url} title={tx(`Join ${where} on Sila`, `الانضمام إلى ${where} في صلة`)} chat={tx(`Ask to join ${where} on Sila: ${url}`, `اطلبوا الانضمام إلى ${where} في صلة: ${url}`)} />}
              <button onClick={() => ask({ title: tx("Switch the link off?", "إيقاف الرابط؟"), body: tx("It stops opening. Asks already made still wait for a head.", "يتوقف عن العمل، وتبقى الطلبات المرسلة بانتظار رئيس."), confirm: tx("Switch off", "إيقاف"), danger: true, run: () => closeJoinLink(me.actor, link.id) })}
                className="text-[12.5px] font-medium text-muted hover:text-danger">{tx("Switch off", "إيقاف")}</button>
            </div>
            <div className="mt-4 max-w-xl">
              <label className={label} htmlFor="join-emails">{tx("Or Sila e-mails it to them", "أو ترسله صلة إليهم بالبريد")}</label>
              <div className="flex flex-wrap gap-2">
                <input id="join-emails" value={emails} onChange={(e) => setEmails(e.target.value)} placeholder={link.domain ? `name@${link.domain}, …` : "name@example.com, …"} className={cx(field, "ltr min-w-0 flex-1 basis-60")} />
                <button disabled={!listOk || sending} onClick={send} className={btn.secondary}>{tx("Send", "أرسلوا")}</button>
              </div>
              <p className="mt-1 text-[12px] text-muted">{tx("Up to 20 addresses. Each gets its own link with the address on it: they give their name, and the ask waits for a head.", "حتى 20 عنواناً. يصل كلاً منهم رابطه بعنوانه: يذكر اسمه، وينتظر طلبه موافقة رئيس.")}</p>
              {result && ("error" in result ? <p role="alert" className="mt-2 text-[12.5px] text-danger">{result.error}</p> : <p role="status" className="mt-2 text-[12.5px]">
                {result.sent.length > 0 && tx(`Sent to ${result.sent.join(", ")}.`, `أُرسل إلى ${result.sent.join("، ")}.`)}
                {result.skipped.length > 0 && <span className="text-muted"> {tx("Not sent", "لم يُرسل")}: {result.skipped.map((x) => `${x.email} (${why(x.why)})`).join(", ")}</span>}</p>)}
            </div>
          </>) : (
            <div className="grid max-w-xl gap-3 sm:grid-cols-2">
              <div><label className={label} htmlFor="join-days">{tx("Open for", "مدة صلاحية الرابط")}</label>
                <select id="join-days" value={days} onChange={(e) => setDays(Number(e.target.value))} className={field}>
                  {DAYS.map((d) => <option key={d} value={d}>{lang === "ar" ? (d === 1 ? "يوم واحد" : `${d} ${d <= 10 ? "أيام" : "يوماً"}`) : `${d} day${d === 1 ? "" : "s"}`}</option>)}
                </select></div>
              <div><label className={label} htmlFor="join-domain">{tx("Only addresses at (optional)", "العناوين في هذا النطاق فقط (اختياري)")}</label>
                <input id="join-domain" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="customs.gov.kw" className={cx(field, "ltr")} />
                {!domainOk && <p className="mt-1 text-[12px] text-danger">{tx("A domain, like customs.gov.kw", "نطاق، مثل customs.gov.kw")}</p>}</div>
              <div className="sm:col-span-2"><button disabled={!domainOk} onClick={make} className={btn.primary}>{tx("Make the link", "أنشئوا الرابط")}</button></div>
            </div>
          )}
        </div>
      </Card>
      {confirming}
    </>
  );
}
