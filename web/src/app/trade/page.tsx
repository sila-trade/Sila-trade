"use client";
import Link from "next/link";
import { ArrowUpRight, FilePlus2 } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, rel, ShipmentCard, useNow, useTx } from "@/components/sila/bits";
import { Owed } from "@/components/sila/owed";
import { btn, Card, CardHeader, cx, Empty, PageHeader, Stat } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { DAY, isActionable, isOpen, isOverdue, owedNow, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

export default function TradeHome() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const mine = st.shipments.filter((s) => [s.importer, s.exporter, s.forwarder].includes(me.org.id));
  const live = mine.filter((s) => stage(s) !== "released");
  // "Waiting on you, Ningbo Everbright" / "بانتظارك وبانتظار …": you first, then the other parties.
  const waitingOn = (s: (typeof st.shipments)[number]) => {
    const owners = [...new Set(s.checklist.filter((i) => isActionable(i, s, now)).map((i) => i.owner))];
    const others = owners.filter((o) => o !== me.org.id).map((o) => st.orgs[o].short);
    if (!owners.length) return tx("Everything that can be sent is in · the rest follows loading and arrival", "كل ما يمكن إرساله مقدّم · والباقي بعد التحميل والوصول");
    const mine = owners.includes(me.org.id);
    if (lang === "ar") return [mine ? "بانتظارك" : "", others.length ? `${mine ? "و" : ""}بانتظار ${others.map((o) => o.ar).join("، ")}` : ""].filter(Boolean).join(" ");
    return `Waiting on ${[...(mine ? ["you"] : []), ...others.map((o) => o.en)].join(", ")}`;
  };
  // Once every document is in, say where the file stands instead of who it waits on.
  const afterDocs = (s: (typeof st.shipments)[number]) => {
    const d = s.declaration;
    if (stage(s) === "ready") return d.state === "approved" ? tx("Every document checked · your broker is filing", "كل المستندات متحقق منها · المخلّص يقدّم البيان") : tx("Every document checked · with your broker to declare", "كل المستندات متحقق منها · لدى المخلّص لتقديم البيان");
    if (d.state === "filed") return tx(`Declared ${d.tempNo ?? ""} · waiting for the audit; approve the duty payment on KGAC eServices`, `قُدّم البيان ${d.tempNo ?? ""} · بانتظار التدقيق؛ اعتمد دفع الرسوم في الخدمات الإلكترونية للجمارك`);
    if (d.state === "audited") return tx(`${d.finalNo ?? ""} · ${d.outcome?.en ?? "audited"}`, `${d.finalNo ?? ""} · ${d.outcome?.ar ?? "دُقّق"}`);
    return tx("Every document checked", "كل المستندات متحقق منها");
  };
  const importer = me.org.profile === "importer";
  const owed = owedNow(mine, me.org.id, now).map((x) => x.it);
  const overdue = owed.filter((i) => isOverdue(i, now)).length;
  const waiting = live.flatMap((s) => s.checklist.filter((i) => i.owner !== me.org.id && isActionable(i, s, now)).map((i) => ({ s, i })));
  const papers = st.papers.filter((p) => p.org === me.org.id);
  const expiring = papers.filter((p) => p.validUntil && new Date(p.validUntil).getTime() - now < 60 * DAY);

  return (
    <>
      <PageHeader
        title={importer ? (tx("Your shipments into Kuwait", "شحناتك إلى الكويت")) : (tx("Requests from Kuwait", "طلبات من الكويت"))}
        sub={importer ? tx("Each shipment carries Kuwait's checklist. You see what's missing, who owes it, and when it's due.", "تحمل كل شحنة قائمة المستندات الكويتية: ما الناقص، ومن عليه، ومتى موعده.")
          : tx("What your Kuwaiti buyers need from you, before you ship. Problems are caught here, not at the border.", "ما يحتاجه مشتروك في الكويت منك قبل الشحن. تُكتشف المشكلات هنا لا على الحدود.")}
        actions={importer ? <Link href="/trade/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("New shipment", "شحنة جديدة")}</Link> : undefined} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Open shipments", "شحنات مفتوحة")} value={live.length} hint={tx(`${mine.length - live.length} released`, `${mine.length - live.length} مُفرج عنها`)} />
        <Stat label={tx("You owe", "عليك")} value={owed.length} hint={overdue ? tx(`${overdue} overdue`, `${overdue} متأخرة`) : tx("none overdue", "لا تأخير")} tone={overdue ? "warn" : "ok"} />
        <Stat label={importer ? tx("Ready or declared", "جاهزة أو مقدّمة") : tx("Buyers", "المشترون")} value={importer ? live.filter((s) => ["ready", "declared"].includes(stage(s))).length : new Set(mine.map((s) => s.importer)).size} hint={importer ? tx("with your broker", "لدى مخلّصك") : tx("in Kuwait", "في الكويت")} />
        {importer
          ? <Stat label={tx("Company papers", "أوراق الشركة")} value={papers.length} hint={expiring.length ? tx(`${expiring.length} expiring within 60 days`, `${expiring.length} تنتهي خلال 60 يوماً`) : tx("all valid", "كلها سارية")} tone={expiring.length ? "warn" : "ok"} />
          : <Stat label={tx("Verification", "التوثيق")} value={me.org.verified === "verified" ? tx("Verified", "موثّقة") : tx("Pending", "قيد المراجعة")} hint={tx("seen by every Kuwaiti buyer", "يراه كل المشترين في الكويت")} tone={me.org.verified === "verified" ? "ok" : "warn"} />}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <Owed me={me} limit={6} />
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">{tx("In progress", "قيد التنفيذ")}</h2>
              <Link href="/trade/shipments/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("All shipments", "كل الشحنات")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>
            </div>
            {live.length === 0 ? <Card><Empty icon="queue" title={tx("No open shipments", "لا شحنات مفتوحة")} /></Card> : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {live.map((s) => <ShipmentCard key={s.id} s={s} href={`/trade/shipment/?id=${s.id}`}
                  extra={s.checklist.some(isOpen)
                    ? <span>{waitingOn(s)}</span>
                    : <span>{afterDocs(s)}</span>} />)}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-6">
          {importer && (
            <Card>
              <CardHeader title={tx("Waiting on others", "بانتظار الآخرين")} count={waiting.length} sub={tx("Documents other parties can send now. Nothing for you to do unless one runs late.", "مستندات يمكن للأطراف الأخرى إرسالها الآن، ولا شيء عليك ما لم يتأخر أحدها.")} />
              <ul className="divide-y divide-line">
                {waiting.slice(0, 7).map(({ s, i }) => (
                  <li key={s.id + i.key} className="px-5 py-3 text-[12.5px]">
                    <div className="flex items-center justify-between gap-2"><span className="font-medium">{L(DOC[i.type].name)}</span><span className={cx(isOverdue(i, now) ? "font-medium text-warn" : "text-faint")}>{rel(i.dueAt, lang)}</span></div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-muted"><OrgLine org={st.orgs[i.owner]} /> · <Link href={`/trade/shipment/?id=${s.id}`} className="ltr font-mono text-[11px] text-accent-text">{s.id}</Link></div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card>
            <CardHeader title={tx("Company papers", "أوراق الشركة")} sub={tx("Kept once, used on every file", "تُحفظ مرة وتُستخدم في كل ملف")} action={<Link href="/trade/papers/" className="text-[12.5px] font-medium text-accent-text">{tx("Manage", "إدارة")}</Link>} />
            {papers.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("Your invoice templates and chamber certificates live here.", "تحفظ هنا قوالب الفواتير وشهادات الغرفة.")}</p> : (
              <ul className="divide-y divide-line">
                {papers.map((p) => (
                  <li key={p.doc} className="flex items-center justify-between gap-3 px-5 py-3 text-[12.5px]">
                    <span className="min-w-0"><span className="block font-medium">{L(DOC[p.type].name)}</span><span className="ltr block font-mono text-[11px] text-faint">{p.number}</span></span>
                    <span className={cx("shrink-0", p.validUntil && new Date(p.validUntil).getTime() - now < 60 * DAY ? "font-medium text-warn" : "text-muted")}>{p.validUntil ? `${tx("until", "حتى")} ${fmtDate(p.validUntil, lang)}` : tx("no expiry", "دون انتهاء")}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
