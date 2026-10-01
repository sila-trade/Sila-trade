"use client";
import Link from "next/link";
import { ChevronRight, FilePlus2 } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { Arriving, DueSoon, liveFiles, NeedsYou } from "@/components/sila/overview";
import { btn, cx, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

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
  const importer = me.org.profile === "importer";
  const agent = me.org.kind === "carrier";
  const supplier = me.org.profile === "exporter";
  const files = liveFiles(me);
  // company papers about to expire also need the importer
  const expiring = me.st.papers.filter((p) => p.org === me.org.id && p.validUntil && new Date(p.validUntil).getTime() - now < 60 * DAY);
  const extra = expiring.map((p) => (
    <li key={p.doc} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <Link href="/trade/papers/" className="group min-w-0 flex-1 basis-60">
        <span className="block text-[14px] font-semibold text-fg group-hover:underline">{tx(`Renew your ${L(DOC[p.type].name).toLowerCase()}`, `جدّد ${L(DOC[p.type].name)}`)}</span>
        <span className="mt-0.5 block text-[12.5px] text-muted">{tx(`Expires ${fmtDate(p.validUntil!, "en")}; every new file uses it`, `تنتهي ${fmtDate(p.validUntil!, "ar")}، وتُستخدم في كل ملف جديد`)}</span>
      </Link>
      <Link href="/trade/papers/" className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Open", "افتح")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
    </li>
  ));

  return (
    <>
      <PageHeader
        title={agent ? tx("Arrivals and delivery orders", "الوصول وأذونات التسليم") : supplier ? tx("Your shipments to buyers", "شحناتك إلى المشترين") : tx("Your shipments", "شحناتك")}
        sub={agent ? tx("What's arriving at your port and the delivery orders to issue. Open a shipment for its bill of lading and who holds it.", "ما يصل إلى مينائك وأذونات التسليم المطلوبة. افتح أي شحنة لترى بوليصتها ومن يحملها.")
          : supplier ? tx("The documents each buyer's shipment needs from you, and when. Open a shipment for its steps.", "المستندات التي تحتاجها شحنة كل مشترٍ منك ومواعيدها. افتح أي شحنة لترى خطواتها.")
            : tx("What needs you, what's on the way, and what's due. Open a shipment for its steps and documents.", "ما ينتظرك، وما في الطريق، وما هو مستحق. افتح أي شحنة لترى خطواتها ومستنداتها.")}
        actions={importer ? <Link href="/trade/new/" className={btn.primary}><FilePlus2 className="size-4" />{tx("New shipment", "شحنة جديدة")}</Link> : undefined} />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <NeedsYou me={me} files={files} extra={extra} />
          <Arriving me={me} files={files} by={supplier ? "etd" : "eta"} title={importer ? undefined : supplier ? tx("Shipping next", "الشحنات القادمة") : agent ? tx("Arriving at your port", "الواصل إلى مينائك") : tx("Your shipments, by arrival", "شحناتك حسب الوصول")} />
        </div>
        <div className="space-y-6">
          <DueSoon me={me} files={files} />
        </div>
      </div>
    </>
  );
}
