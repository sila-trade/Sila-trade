"use client";
import { agenciesOn } from "@/lib/sila/env";
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { btn, Card, CardHeader, Empty, PageHeader } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { useT } from "@/components/i18n-provider";
import { api } from "@/lib/live/api";
import { startPreview } from "@/lib/live/preview";
import { LIVE } from "@/lib/mode";
import { POSTS } from "@/lib/sila/catalog";
import type { Bi } from "@/lib/i18n";
import { useMe } from "@/lib/sila/me";

type Desk = { org: { id: string; name: Bi; short: Bi; kind: "customs" | "agency" }; people: { id: string; name: Bi; role: Bi; post: string | null; admin: boolean }[] };

/**
 * Customs and the agencies, as their officers see Sila: Sila's admin opens a desk as one of its people, on the real
 * files, read-only. The server refuses any change from it and puts each viewing on the audit.
 */
export default function Desks() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [desks, setDesks] = useState<Desk[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!LIVE) return;
    api<{ desks: Desk[] }>("GET", "/api/preview/desks").then((r) => setDesks(r.desks)).catch(() => setFailed(true));
  }, []);
  if (!me) return null;
  return (
    <>
      <PageHeader title={agenciesOn() ? tx("Customs and agencies", "الجمارك والجهات") : tx("Customs desks", "مكاتب الجمارك")}
        sub={tx("Open a desk as one of its officers to see the real files as they do. Nothing can be changed from it, and each opening is on the audit log.", "افتحوا مكتباً كما يراه أحد موظفيه لتروا الملفات الحقيقية كما يراها. لا يمكن تغيير شيء منه، وكل فتح يُسجَّل في سجل التدقيق.")} />
      {!LIVE ? <Card><Empty icon="drafts" title={tx("Available on the live platform", "متاح على المنصة الفعلية")} /></Card>
        : failed ? <Card><Empty icon="drafts" title={tx("The desks couldn't be loaded", "تعذّر تحميل المكاتب")} /></Card>
        : !desks ? null
        : !desks.length ? <Card><Empty icon="drafts" title={agenciesOn() ? tx("No customs or agency officers on Sila yet", "لا يوجد موظفو جمارك أو جهات على صلة بعد") : tx("No customs officers on Sila yet", "لا يوجد موظفو جمارك على صلة بعد")} /></Card>
        : <div className="space-y-6">
          {desks.map((d) => (
            <Card key={d.org.id}>
              <CardHeader title={L(d.org.name)} count={d.people.length} />
              <ul className="divide-y divide-line">
                {d.people.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium">{L(p.name)}</div>
                      <div className="text-[12.5px] text-muted">{[L(p.role), d.org.kind === "customs" ? (p.post && POSTS[p.post] ? L(POSTS[p.post].name) : tx("All posts", "كل المراكز")) : ""].filter(Boolean).join(" · ")}</div>
                    </div>
                    <button onClick={() => startPreview({ person: p.id, name: p.name, org: d.org.id, orgName: d.org.short, ws: d.org.kind === "customs" ? "customs" : "agency", post: p.post })} className={btn.secondary}>
                      <Eye className="size-4" />{tx("Open as them", "افتحوا كما يراه")}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>}
    </>
  );
}
