"use client";
import Link from "next/link";
import { ChevronRight, FilePlus2 } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { Arriving, DueSoon, liveFiles, NeedsYou } from "@/components/sila/overview";
import { AppointRow, toAppointAlone } from "@/components/sila/appoint";
import { TitlesDesk } from "@/components/sila/titles";
import { btn, cx, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { lowerFirst } from "@/lib/i18n";

/**
 * A trading company's overview: what needs it now (one line per file, with the button), what's on the way by
 * arrival date, and what's due in the next two weeks. The details live in each shipment's own page.
 */
export default function TradeHome() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  if (!me) return null;
  // a carrier, a ship agent or a bank: the eBLs it holds and passes on come first
  if (me.org.kind === "bank" || me.org.kind === "carrier") {
    const files = liveFiles(me);
    return (
      <>
        <PageHeader title={tx("Bills of lading", "بوالص الشحن")} />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <TitlesDesk me={me} />
          {files.length > 0 && <div className="space-y-6"><NeedsYou me={me} files={files} /><DueSoon me={me} files={files} /></div>}
        </div>
      </>
    );
  }
  const importer = me.org.profile === "importer";
  const files = liveFiles(me);
  // company papers about to expire also need the importer
  const expiring = me.st.papers.filter((p) => p.org === me.org.id && p.validUntil && new Date(p.validUntil).getTime() - now < 60 * DAY);
  // a broker the importer invited has registered: its appointment shows under each file waiting for it, or on its own
  const lead = toAppointAlone(me).map((m) => <AppointRow key={m.id} me={me} broker={m.broker} />);
  const extra = expiring.map((p) => (
    <li key={p.doc} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <Link href="/trade/papers/" className="group min-w-0 flex-1 basis-60">
        <span className="block text-[14px] font-semibold text-fg group-hover:underline">{tx(`Renew your ${lowerFirst(L(DOC[p.type].name))}`, `جدّد ${L(DOC[p.type].name)}`)}</span>
        <span className="mt-0.5 block text-[12.5px] text-muted">{tx(`Expires ${fmtDate(p.validUntil!, "en")}; every new file uses it`, `تنتهي ${fmtDate(p.validUntil!, "ar")}، وتُستخدم في كل ملف جديد`)}</span>
      </Link>
      <Link href="/trade/papers/" className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Open", "افتح")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
    </li>
  ));

  return (
    <>
      <PageHeader
        title={importer ? tx("Your shipments", "شحناتك") : tx("Your shipments to Kuwait", "شحناتك إلى الكويت")}
        actions={importer ? <Link href="/trade/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("New shipment", "شحنة جديدة")}</Link> : undefined} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <NeedsYou me={me} files={files} lead={lead} extra={extra} />
          <Arriving me={me} files={files} title={importer ? undefined : tx("Your shipments, by arrival", "شحناتك حسب الوصول")} />
        </div>
        <div className="space-y-6">
          <DueSoon me={me} files={files} />
        </div>
      </div>
    </>
  );
}
