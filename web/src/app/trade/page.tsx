"use client";
import Link from "next/link";
import { ChevronRight, FilePlus2 } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { Arriving, DueSoon, liveFiles, NeedsYou } from "@/components/sila/overview";
import { AppointRow, toAppointAlone } from "@/components/sila/appoint";
import { BankDesk, TitlesDesk } from "@/components/sila/titles";
import { papersMissing, papersWhy, holdsEbl } from "@/lib/sila/policy";
import { docsOn } from "@/lib/sila/view";
import type { Me } from "@/lib/sila/me";
import { btn, cx, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { lowerFirst } from "@/lib/i18n";
import { PERIODS } from "@/lib/sila/periods";

/**
 * A trading company's overview: what needs it now (one line per file, with the button), what's on the way by
 * arrival date, and the documents due. The details live in each shipment's own page.
 */
export default function TradeHome() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  if (!me) return null;
  // a bank: the files it is named on, with its credits, what was presented and its decisions; any eBL it holds after
  if (me.org.kind === "bank") {
    const holdsEbl = me.st.shipments.some((s) => docsOn(s).some((id) => { const e = me.st.docs[id]?.ebl; return !!e && (e.holder === me.org.id || e.steps.some((x) => x.by === me.org.id || x.to === me.org.id)); }));
    return (
      <>
        <PageHeader title={tx("Your files", "ملفاتكم")} />
        <div className="space-y-6">
          <PapersNeeded me={me} />
          <BankDesk me={me} />
          {holdsEbl && <TitlesDesk me={me} />}
        </div>
      </>
    );
  }
  // a shipping line or a shipping agent: what needs it now and its files by arrival, as a supplier has them; the bills
  // it issues and the eBLs that pass through it when there are any; only its own deadlines
  if (me.org.kind === "carrier") {
    const files = liveFiles(me);
    const titles = me.st.shipments.some((s) => (s.line === me.org.id || s.bl?.issuer === me.org.id) && !s.cancelled)
      || me.st.shipments.some((s) => docsOn(s).some((id) => { const e = me.st.docs[id]?.ebl; return !!e && (e.holder === me.org.id || e.carrier === me.org.id || e.steps.some((x) => x.by === me.org.id || x.to === me.org.id)); }));
    return (
      <>
        <PageHeader title={tx("Your files", "ملفاتكم")} />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-6">
            <PapersNeeded me={me} />
            <NeedsYou me={me} files={files} />
            {titles && <TitlesDesk me={me} />}
            <Arriving me={me} files={files} title={tx("Your files, by arrival", "ملفاتكم حسب الوصول")} />
          </div>
          <div className="space-y-6"><DueSoon me={me} files={files} own /></div>
        </div>
      </>
    );
  }
  const importer = me.org.profile === "importer";
  const files = liveFiles(me);
  // company papers about to expire also need the importer
  const expiring = me.st.papers.filter((p) => p.org === me.org.id && p.validUntil && new Date(p.validUntil).getTime() - now < PERIODS.paperExpiryWarnDays * DAY);
  // a broker the importer invited has registered: its appointment shows under each file waiting for it, or on its own
  const lead = toAppointAlone(me).map((m) => <AppointRow key={m.id} me={me} broker={m.broker} />);
  const extra = expiring.map((p) => (
    <li key={p.doc} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <Link href="/trade/papers/" className="group min-w-0 flex-1 basis-60">
        <span className="block text-[14px] font-semibold text-fg group-hover:underline">{tx(`Renew your ${lowerFirst(L(DOC[p.type].name))}`, `جدّد ${L(DOC[p.type].name)}`)}</span>
        <span className="mt-0.5 block text-[12.5px] text-muted">{tx(`Expires ${fmtDate(p.validUntil!, "en")}. Every new file uses it`, `تنتهي ${fmtDate(p.validUntil!, "ar")}، وتُستخدم في كل ملف جديد`)}</span>
      </Link>
      <Link href="/trade/papers/" className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Open", "افتحوا")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
    </li>
  ));

  return (
    <>
      <PageHeader
        title={importer ? tx("Your shipments", "شحناتكم") : tx("Your shipments to Kuwait", "شحناتكم إلى الكويت")}
        actions={importer ? <Link href="/trade/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("New shipment", "شحنة جديدة")}</Link> : undefined} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <NeedsYou me={me} files={files} lead={lead} extra={extra} />
          {!importer && me.st.shipments.some((s) => docsOn(s).some((id) => !!me.st.docs[id] && holdsEbl(me.st.docs[id], me.actor))) && <TitlesDesk me={me} />}
          <Arriving me={me} files={files} title={importer ? undefined : tx("Your shipments, by arrival", "شحناتكم حسب الوصول")} />
        </div>
        <div className="space-y-6">
          <DueSoon me={me} files={files} />
        </div>
      </div>
    </>
  );
}

/**
 * A carrier's or a bank's papers, only when something needs them: an eBL passing through it, or a credit it issues that
 * counts once Sila has confirmed the bank. Once given, one line while Sila checks them.
 */
function PapersNeeded({ me }: { me: Me }) {
  const tx = useTx();
  const why = papersWhy(me.st, me.org.id);
  if (!why) return null;
  const missing = papersMissing(me.st, me.org.id).length > 0;
  const reason = why === "ebl"
    ? tx("An electronic bill of lading passes only between verified companies", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة")
    : tx("Sila confirms a credit comes from your bank before the supplier is asked under it", "تتحقق صلة من صدور الاعتماد عن بنككم قبل أن يُطلب من المورد بموجبه");
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface-solid px-5 py-4">
      <p className="min-w-0 flex-1 basis-60 text-[13px]">{missing ? tx(`${reason}: add your company's papers.`, `${reason}: أضيفوا أوراق شركتكم.`) : tx(`${reason}. Sila is checking your papers.`, `${reason}. تراجع صلة أوراقكم.`)}</p>
      {missing && <Link href="/trade/papers/" className={cx(btn.primary, "px-3 py-1.5")}>{tx("Add papers", "أضيفوا الأوراق")}</Link>}
    </div>
  );
}
