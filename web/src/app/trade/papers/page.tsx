"use client";
import { papersWhy, registersPapers } from "@/lib/sila/policy";
import { useState } from "react";
import { BadgeCheck, CircleAlert, Eye, FileUp, RefreshCcw } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, rel, useNow, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { PaperUpload } from "@/components/sila/paper-upload";
import { Badge, btn, Card, CardHeader, cx, Empty, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC, papersFor } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { PAPER_BASIS } from "@/lib/sila/parties";
import { Cites } from "@/components/sila/law";
import type { DocType } from "@/lib/sila/types";
import { isHome } from "@/lib/sila/home";
import { verifyingWords } from "@/lib/sila/kyb";
import { PERIODS } from "@/lib/sila/periods";

/**
 * The company's papers: given when it registered, kept on its account, used by every shipment, its broker and
 * customs' checks from there; expiry is watched, and a renewed one replaces the old for the open shipments.
 */
export default function Papers() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const [adding, setAdding] = useState<DocType | null>(null);
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const papers = st.papers.filter((p) => p.org === me.org.id);
  const mandates = st.mandates.filter((m) => m.importer === me.org.id && m.state === "active");
  // a paper registered by its number only, waiting for the paper itself
  const fileless = (p: { doc: string }) => !st.docs[p.doc]?.file;
  const missing = papersFor(me.org).filter((t) => !papers.some((p) => p.type === t));
  // a carrier, a ship agent or a forwarder: its papers verify it for the eBLs it issues, holds or delivers against (a
  // bank's account is opened, verified, by Sila's team: it keeps its papers here)
  const titles = me.org.kind === "carrier" || me.org.kind === "bank" || me.org.profile === "forwarder";
  const why = papersWhy(st, me.org.id);
  const used = (org: string) => st.shipments.filter((s) => s.importer === org && !s.cancelled).length;
  return (
    <>
      <PageHeader title={me.ws === "broker" ? tx("Office papers", "أوراق المكتب") : tx("Company papers", "أوراق الشركة")}
        sub={titles ? (why === "ebl" ? tx("Sila verifies your company from them: an eBL passes only between verified companies.", "توثّق صلة شركتكم منها: لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة.")
          : tx("Kept on your account, given when a file needs them.", "تُحفظ في حسابكم، وتُقدَّم حين يحتاجها ملف.")) : me.ws === "broker" ? tx("Given when you registered. Sila checks them to verify your office, and tells you before anything expires.", "قُدّمت عند تسجيلكم. تتحقق منها صلة لتوثيق مكتبكم، وتنبّهكم قبل انتهاء أي منها.") : tx("Given when you registered. Every shipment, your broker and customs use them from here. You're told before anything expires.", "قُدّمت عند تسجيلكم. تستخدمها كل شحنة ومخلّصكم والجمارك من هنا، وتُنبَّهون قبل انتهاء أي منها.")} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader title={tx("On your account", "في حسابكم")} count={papers.length} />
          {papers.length === 0 && !missing.length ? <Empty icon="archive" title={tx("No company papers", "لا أوراق للشركة")} /> : (
            <ul className="divide-y divide-line">
              {papers.map((p) => {
                const left = p.validUntil ? new Date(p.validUntil).getTime() - now : Infinity;
                const tone = left < 0 ? "bad" : left < PERIODS.paperExpiryWarnDays * DAY ? "warn" : "ok";
                return (
                  <li key={p.doc} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="text-[14px] font-semibold">{L(DOC[p.type].name)}</div>
                      <div className="mt-0.5 text-[12px] text-muted">{p.issuedBy.en ? <>{L(p.issuedBy)} · </> : null}<span className="ltr">{p.number}</span></div>
                      {fileless(p) && <div className="mt-0.5 text-[12px] text-warn">{tx("Upload the paper itself so Sila can verify it.", "ارفعوا الورقة نفسها لتتحقق منها صلة.")}</div>}
                    </div>
                    {!fileless(p) && <Badge tone={tone}>{p.validUntil ? (left < 0 ? tx("Expired", "منتهية") : `${tx("Valid until", "سارية حتى")} ${fmtDate(p.validUntil, lang)}`) : tx("No expiry", "دون انتهاء")}</Badge>}
                    {p.validUntil && left < PERIODS.paperExpiryWarnDays * DAY && <span className="text-[12px] text-warn">{rel(p.validUntil, lang)}</span>}
                    <div className="flex gap-2">
                      {!fileless(p) && <button onClick={() => setView(p.doc)} aria-label={tx("View", "عرض")} title={tx("View", "عرض")} className={cx(btn.ghost, "px-2.5 py-1.5")}><Eye className="size-4" /></button>}
                      {fileless(p)
                        ? <button onClick={() => setAdding(p.type)} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{tx("Upload", "رفع")}</button>
                        : <button onClick={() => setAdding(p.type)} className={cx(btn.secondary, "px-3 py-1.5")}><RefreshCcw className="size-4" />{tx("Upload renewed", "ارفعوا النسخة المجدّدة")}</button>}
                    </div>
                  </li>
                );
              })}
              {missing.map((t) => (
                <li key={t} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1 basis-56"><div className="text-[14px] font-semibold">{L(DOC[t].name)}</div>{PAPER_BASIS[t] && <div className="mt-0.5 text-[12px] text-muted">{tx("Asked under", "مطلوبة بموجب")} <Cites cs={PAPER_BASIS[t]!} /></div>}</div>
                  <button onClick={() => setAdding(t)} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{tx("Add", "أضيفوا")}</button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="space-y-6">
          {(me.org.verified === "verified" || registersPapers(me.org) || !!why) && <Card>
            <CardHeader title={me.org.verified === "verified" ? tx("Verified by Sila", "موثّقة لدى صلة") : L(verifyingWords(st, me.org).title)} action={me.org.verified === "verified" ? <BadgeCheck className="size-5 text-sea-500" /> : <CircleAlert className="size-5 text-warn" />} />
            <p className="px-5 py-4 text-[12.5px] leading-relaxed text-muted">{(() => {
              // what Sila's reviewer did, as the record shows it: each paper checked with its issuer, or the papers read
              const verified = me.org.verified === "verified";
              const decided = me.st.verifications.find((v) => v.org === me.org.id && !v.person && v.state === "verified");
              // a bank is verified by Sila's team, which opened its account
              if (me.org.kind === "bank" && verified) return tx("Verified by Sila's team, which opened your bank's account.", "وثّقها فريق صلة عند فتح حساب بنككم.");
              if (!isHome(me.org.country) && me.org.kind !== "bank") return verified ? tx("Your documents show as coming from a verified company.", "تظهر مستنداتكم صادرة عن شركة موثّقة.") : tx("Sila's reviewer checks what you gave before verifying the company.", "يراجع مراجع صلة ما قدّمتموه قبل توثيق الشركة.");
              // turned down: the reviewer's reason, and what to do (the same words as the banner: kyb.ts verifyingWords)
              const turned = verified ? undefined : verifyingWords(st, me.org);
              if (turned?.why) return `${turned.why.map(L).join(" ")} ${L(turned.banner)}`;
              if (!verified) return tx("Sila's reviewer checks each paper with its issuer before verifying the company.", "يتحقق مراجع صلة من كل ورقة لدى الجهة المصدرة لها قبل توثيق الشركة.");
              return decided?.handChecked && Object.keys(decided.handChecked).length ? tx("Sila's reviewer checked each paper with its issuer.", "تحقّق مراجع صلة من كل ورقة لدى الجهة المصدرة لها.") : tx("Verified by Sila's reviewer from these papers.", "وثّقها مراجع صلة من هذه الأوراق.");
            })()}</p>
          </Card>}
          {mandates.length > 0 && (
            <Card>
              <CardHeader title={tx("Your broker sees these", "يراها مخلّصكم")} />
              <ul className="divide-y divide-line">{mandates.map((m) => <li key={m.id} className="px-5 py-3 text-[13px]"><OrgLine org={st.orgs[m.broker]} /><div className="text-[12px] text-muted">{tx(`since ${fmtDate(m.from, "en")}`, `منذ ${fmtDate(m.from, "ar")}`)}</div></li>)}</ul>
            </Card>
          )}
          {me.ws === "trade" && used(me.org.id) > 0 && <p className="px-1 text-[12.5px] text-muted">{tx(`Your ${used(me.org.id)} shipment${used(me.org.id) === 1 ? "" : "s"} use them from here.`, `تستخدمها شحناتكم (${used(me.org.id)}) من هنا.`)}</p>}
        </div>
      </div>
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
      {adding && <PaperUpload me={me} type={adding} onClose={() => setAdding(null)} />}
    </>
  );
}
