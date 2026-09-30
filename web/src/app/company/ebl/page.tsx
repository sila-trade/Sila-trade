"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Inbox, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Ebl } from "@/lib/mock";
import { EBL_STATE } from "@/lib/labels";
import { fmtDate, fmtNum } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Empty, Flag, PageHeader, Stat, Tabs, btn, cx, field } from "@/components/ui";
import { ENDORSEMENT, RouteLine, eblGroup, involvesMe, nameOf, pendingEnvelope } from "@/components/company/ebl-detail";

type Tab = "held" | "sent" | "surrendered" | "all";

export default function EblRegister() {
  const s = useStore();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const tx = (en: string, a: string) => (ar ? a : en);
  const [q, setQ] = useState("");

  const mine = s.ebls.filter(involvesMe).sort((a, b) => b.issued.localeCompare(a.issued));
  const group = (b: Ebl) => eblGroup(s, b);
  const held = mine.filter((b) => group(b) === "held");
  const incoming = mine.filter((b) => group(b) === "incoming");
  const sent = mine.filter((b) => group(b) === "sent");
  const surrendered = mine.filter((b) => group(b) === "surrendered");
  const actionable = held.filter((b) => b.state === "ISSUED");
  const [tab, setTab] = useState<Tab>(() => (held.length ? "held" : "all"));

  const byTab: Record<Tab, Ebl[]> = { held, sent, surrendered, all: mine };
  const needle = q.trim().toLowerCase();
  const list = byTab[tab].filter((b) => !needle || [b.blNo, b.vessel, b.goods.en, b.goods.ar, b.pol.en, b.pod.en, L(nameOf(s, b.holder)), ...b.containers].some((v) => v.toLowerCase().includes(needle)));

  const EMPTY: Record<Tab, { title: string; sub: string }> = {
    held: { title: tx("You hold no eBLs right now", "لا توجد بوالص بحيازتكم حالياً"), sub: tx("Accept an incoming envelope to take possession of its bill of lading.", "اقبلوا مظروفاً وارداً لحيازة بوليصته.") },
    sent: { title: tx("Nothing transferred yet", "لم يتم نقل أي بوليصة بعد"), sub: tx("eBLs you transfer or endorse to a bank, buyer or forwarder appear here.", "تظهر هنا البوالص التي تنقلونها أو تظهّرونها لبنك أو مشترٍ أو وكيل شحن.") },
    surrendered: { title: tx("No surrendered eBLs", "لا توجد بوالص مسلّمة"), sub: tx("Bills surrendered to the carrier for delivery appear here.", "تظهر هنا البوالص المسلّمة للناقل للإفراج.") },
    all: { title: tx("No bills of lading", "لا توجد بوالص شحن"), sub: tx("eBLs you issue, receive or hold appear here.", "تظهر هنا البوالص التي تصدرونها أو تستلمونها أو تحوزونها.") },
  };

  return (
    <>
      <PageHeader icon="ebl" eyebrow={tx("Trade · eBL registry · DCSA 3.0", "التجارة · سجل البوالص · DCSA 3.0")}
        title={ar ? <>بوالص <em>الشحن</em></> : <>Bills of <em>lading</em></>}
        sub={tx("Electronic bills of lading held on the Sila registry. Possession and title are tracked separately; each move is signed and recorded.", "بوالص الشحن الإلكترونية المحفوظة في سجل صلة. تُتتبع الحيازة والملكية بشكل منفصل، وكل نقل موقّع ومسجّل.")}
        actions={<Link href="/company/inbox" className={btn.secondary}><Inbox className="size-4" />{t("navInbox")}</Link>} />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon="ebl" label={tx("Held by you", "بحيازتكم")} value={fmtNum(held.length, lang)} tone="mark"
          hint={actionable.length ? tx(`${actionable.length} ready to transfer or surrender`, `${actionable.length} جاهزة للنقل أو التسليم`) : tx("No action pending", "لا إجراءات معلقة")} />
        <Stat icon="inbox" label={tx("Awaiting your acceptance", "بانتظار قبولكم")} value={fmtNum(incoming.length, lang)} tone={incoming.length ? "warn" : undefined}
          hint={incoming.length ? tx("Accept the envelope to take possession", "اقبلوا المظروف لحيازة البوليصة") : tx("Nothing incoming", "لا يوجد وارد")} />
        <Stat icon="sent" label={tx("Transferred out", "منقولة للغير")} value={fmtNum(sent.length, lang)} hint={tx("Held by banks, buyers, forwarders", "بحيازة بنوك أو مشترين أو وكلاء")} />
        <Stat icon="archive" label={tx("Surrendered", "مسلّمة للإفراج")} value={fmtNum(surrendered.length, lang)} hint={tx("For delivery at destination", "للتسليم في ميناء الوصول")} />
      </div>

      {incoming.map((b) => {
        const env = pendingEnvelope(s, b.blNo)!;
        return (
          <Card key={b.blNo} className="rise mb-6 overflow-hidden border-warn/30">
            <div className="flex flex-wrap items-center gap-4 bg-warn-soft/50 px-5 py-4">
              <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-white text-warn shadow-sm"><Inbox className="size-[18px]" /></span>
              <div className="min-w-0 flex-[1_1_16rem]">
                <div className="eyebrow text-warn">{t("tasks")}</div>
                <div className="mt-1 text-[14px] font-semibold text-fg">
                  {ar ? <>أرسل {L(nameOf(s, env.from))} البوليصة <span className="ltr font-mono">{b.blNo}</span> لقبولكم</> : <>{L(nameOf(s, env.from))} sent <span className="ltr font-mono">{b.blNo}</span> for your acceptance</>}
                </div>
                <p className="mt-0.5 text-[12.5px] text-muted">{tx("Possession passes to you only when you accept and sign the envelope.", "لا تنتقل الحيازة إليكم إلا بعد قبول المظروف وتوقيعه.")}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/company/bl/?no=${b.blNo}`} className={btn.ghost}>{tx("View eBL", "عرض البوليصة")}</Link>
                <Link href={`/company/envelope/?id=${env.id}`} className={btn.primary}>{tx("Review envelope", "مراجعة المظروف")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
              </div>
            </div>
          </Card>
        );
      })}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onChange={setTab} items={[
          { value: "held", label: tx("Held by us", "بحيازتنا"), count: held.length },
          { value: "sent", label: tx("Sent", "مرسلة"), count: sent.length },
          { value: "surrendered", label: tx("Surrendered", "مسلّمة"), count: surrendered.length },
          { value: "all", label: tx("All", "الكل"), count: mine.length },
        ]} />
        <label className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className={cx(field, "ps-9")} placeholder={tx("B/L no., vessel, container…", "رقم البوليصة، السفينة، الحاوية…")} aria-label={t("search")} />
        </label>
      </div>

      {list.length === 0 ? (
        <Card><Empty icon="ebl" title={needle ? tx("No matches", "لا توجد نتائج") : EMPTY[tab].title} sub={needle ? tx("Try another B/L number, vessel or container.", "جرّب رقم بوليصة أو سفينة أو حاوية أخرى.") : EMPTY[tab].sub} /></Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map((b) => {
            const st = EBL_STATE[b.state];
            const g = group(b);
            const holder = s.companies[b.holder];
            return (
              <Link key={b.blNo} href={`/company/bl/?no=${b.blNo}`} className="group block min-w-0">
                <Card className="flex h-full flex-col overflow-hidden transition group-hover:border-sea-400 group-hover:shadow-[0_18px_50px_-28px_rgb(6_18_42/0.5)]">
                  <div className="flex items-start justify-between gap-3 px-5 pt-5">
                    <div className="min-w-0">
                      <div className="eyebrow text-faint">{tx("Electronic B/L", "بوليصة إلكترونية")} · {L(ENDORSEMENT[b.endorsement].label)}</div>
                      <div className="ltr mt-1.5 truncate text-start font-mono text-[15px] font-semibold text-fg">{b.blNo}</div>
                      <div className="mt-0.5 truncate text-[12.5px] text-muted">{L(b.goods)}</div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <Badge tone={st.tone}>{L(st.label)}</Badge>
                      {g === "incoming" && <Badge tone="warn">{tx("Awaiting acceptance", "بانتظار القبول")}</Badge>}
                    </div>
                  </div>
                  <div className="mx-5 mt-4 rounded-xl border border-line bg-white/50 px-4 py-3"><RouteLine b={b} compact /></div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 text-[12.5px]">
                    <div className="min-w-0">
                      <dt className="eyebrow text-faint">{t("vessel")}</dt>
                      <dd className="ltr mt-1 truncate text-start font-mono text-[12px] text-fg">{b.vessel}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="eyebrow text-faint">{t("holder")}</dt>
                      <dd className="mt-1 flex items-center gap-1.5 truncate">
                        {holder && <Flag cc={holder.country} />}
                        <span className={cx("truncate font-medium", b.holder === "me" ? "text-accent-text" : "text-fg")}>{b.holder === "me" ? tx("You", "أنتم") : L(nameOf(s, b.holder))}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="eyebrow text-faint">{tx("Containers", "الحاويات")}</dt>
                      <dd className="mt-1 text-fg"><span className="ltr tabular-nums">{fmtNum(b.containers.length, lang)}</span> · <span className="ltr tabular-nums">{fmtNum(b.packages, lang)}</span> {tx("pkgs", "طرد")}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow text-faint">{tx("Gross weight", "الوزن الإجمالي")}</dt>
                      <dd className="ltr mt-1 text-start tabular-nums text-fg">{fmtNum(b.weightKg, lang)} kg</dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[12px] text-muted">
                    <span>{tx("Issued", "صدرت")} {fmtDate(b.issued, lang)} · {L(nameOf(s, b.carrier))}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-accent-text opacity-70 transition group-hover:opacity-100">
                      {b.holder === "me" && b.state === "ISSUED" ? tx("Manage", "إدارة") : tx("Open", "فتح")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
