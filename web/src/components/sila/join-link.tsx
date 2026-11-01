"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/live/api";
import { fmtDate } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { canOpenJoinLink, joinAsksFor, joinLinkOpen } from "@/lib/sila/policy";
import { closeJoinLink, decideJoin, isLive, openJoinLink } from "@/lib/sila/store";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, label, useConfirm } from "../ui";
import { useTx } from "./bits";
import { ShareLink } from "./share-link";

const DAYS = [1, 3, 7, 14, 30];

/**
 * A head at customs lets officers ask to join: a link to pass on (copied, or through the device's share sheet), open for
 * some days, from addresses at one domain if the head gives one. Whoever opens it confirms their address; each ask then
 * waits here for a head of the post to approve (Sila invites them to set their sign-in) or refuse. Nobody joins
 * customs from a link alone.
 */
export function JoinCards({ me }: { me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [confirming, ask] = useConfirm();
  const [days, setDays] = useState(7);
  const [domain, setDomain] = useState("");
  const [got, setGot] = useState<{ id: string; url: string }>();
  const [made, setMade] = useState(0);
  const post = me.person.post;
  const where = post && POSTS[post] ? L(POSTS[post].name) : tx("the pre-arrival desk", "مكتب ما قبل الوصول");
  const link = me.org.joins?.links.find((l) => (l.post ?? "") === (post ?? "") && joinLinkOpen(l));
  const linkId = link?.id;
  const asks = joinAsksFor(me.st, me.actor);
  // the link's address, made again by the server whenever it's asked for (never stored); in the demo, its id
  useEffect(() => {
    let on = true;
    if (!linkId) return;
    const asked = isLive() ? api<{ url: string }>("GET", "/api/customs/join-link").then((r) => r.url).catch(() => undefined) : Promise.resolve(`${location.origin}/join/?t=${linkId}`);
    asked.then((u) => { if (on && u) setGot({ id: linkId, url: u }); });
    return () => { on = false; };
  }, [linkId, made]);
  const url = got && got.id === linkId ? got.url : undefined;
  if (!canOpenJoinLink(me.st, me.actor)) return null;
  const domainOk = !domain.trim() || /^@?([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain.trim());
  const make = async () => { await openJoinLink(me.actor, { days, ...(domain.trim() ? { domain: domain.trim() } : {}) }); setMade((n) => n + 1); };
  return (
    <>
      {asks.length > 0 && (
        <Card className="mb-6">
          <CardHeader title={tx("Asking to join", "يطلبون الانضمام")} count={asks.length} sub={tx(`From your link to ${where}. Approve to give officer access: Sila e-mails them to set their sign-in.`, `من رابطكم إلى ${where}. وافقوا لمنح صلاحية الموظف، فتراسلهم صلة لإعداد دخولهم.`)} />
          <ul className="divide-y divide-line">
            {asks.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <div className="text-[13.5px] font-medium">{x.name}{x.title ? <span className="font-normal text-muted"> · {x.title}</span> : null}</div>
                  <div className="text-[12.5px] text-muted"><span className="ltr">{x.email}</span> · {tx(`asked ${fmtDate(x.at, "en")}`, `طلب في ${fmtDate(x.at, "ar")}`)}</div>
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
        <CardHeader title={tx("Link to join", "رابط الانضمام")} sub={link
          ? tx(`Officers who open it ask to join ${where}; you approve each one. Open until ${fmtDate(link.until, "en")}${link.domain ? `, for addresses at ${link.domain} only` : ""}.`,
            `من يفتحه من الموظفين يطلب الانضمام إلى ${where}، وتوافقون على كل طلب. يعمل حتى ${fmtDate(link.until, "ar")}${link.domain ? `، للعناوين في ${link.domain} فقط` : ""}.`)
          : tx(`Pass a link to officers to ask to join ${where}. Each ask waits here for you; nobody joins without your approval.`, `أرسلوا رابطاً للموظفين ليطلبوا الانضمام إلى ${where}. ينتظركم هنا كل طلب، ولا ينضم أحد دون موافقتكم.`)} />
        <div className="px-5 py-4">
          {link ? (
            <div className="flex flex-wrap items-center gap-3">
              {url && <ShareLink url={url} title={tx("Join customs on Sila", "الانضمام إلى الجمارك في صلة")} chat={tx(`Ask to join ${where} on Sila: ${url}`, `اطلبوا الانضمام إلى ${where} في صلة: ${url}`)} />}
              <button onClick={() => ask({ title: tx("Switch the link off?", "إيقاف الرابط؟"), body: tx("It stops opening. Asks already made still wait for you.", "يتوقف عن العمل، وتبقى الطلبات المرسلة بانتظاركم."), confirm: tx("Switch off", "إيقاف"), danger: true, run: () => closeJoinLink(me.actor, link.id) })}
                className="text-[12.5px] font-medium text-muted hover:text-danger">{tx("Switch off", "إيقاف")}</button>
            </div>
          ) : (
            <div className="grid max-w-xl gap-3 sm:grid-cols-2">
              <div><label className={label} htmlFor="join-days">{tx("Open for", "يعمل لمدة")}</label>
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
