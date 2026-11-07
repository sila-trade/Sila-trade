"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck, ShieldOff } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useNow, useTx } from "@/components/sila/bits";
import { ClientFiles, clientsOf } from "@/components/sila/client";
import { Thread } from "@/components/sila/messages";
import { InvitationShare } from "@/components/sila/share-link";
import { SubmitModal } from "@/components/sila/submit";
import { Badge, btn, Card, CardHeader, cx, Empty, TabBar } from "@/components/ui";
import { HasOwnBack } from "@/components/shell";
import { endMandate } from "@/lib/sila/store";
import { fmtDate } from "@/lib/format";
import { DOC, HS_NAME } from "@/lib/sila/catalog";
import { lineName, lineOf } from "@/lib/sila/tariff";
import { dotted, useTariff } from "@/components/sila/tariff-codes";
import { DAY, isOpen, owedNow, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { arDocs, arFiles, arOpenFiles } from "@/lib/i18n";
import { PERIODS } from "@/lib/sila/periods";

/**
 * A client's profile: who they are and what they signed, their files with what each still needs (worked from here),
 * the conversation with them, and what the broker builds up over time: company papers, usual suppliers, HS codes.
 */
function Profile() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  useTariff();
  const [sel, setSel] = useState<{ id: string; key: string } | null>(null);
  const [ending, setEnding] = useState(false);
  // on a phone the files, the conversation and the client's details take turns
  const [view, setView] = useState<"files" | "messages" | "details">(() => (typeof window !== "undefined" && window.location.hash === "#messages" ? "messages" : "files"));
  // the clients themselves are on the desk; without a client, go there
  useEffect(() => { if (!id) router.replace("/broker/"); }, [id, router]);
  if (!me || !id) return null;
  const st = me.st;
  const c = clientsOf(me).find((x) => x.id === id);
  if (!c) return <Card><Empty icon="contacts" title={tx("Client not found", "العميل غير موجود")} sub={tx("They may not have appointed your brokerage.", "ربما لم يفوّض مكتبكم.")} action={<Link href="/broker/" className={btn.secondary}>{tx("Back to the desk", "العودة إلى المكتب")}</Link>} /></Card>;
  const org = st.orgs[id];
  const m = c.mandate;
  const papers = st.papers.filter((p) => p.org === id);
  const suppliers = [...new Set(c.files.map((s) => s.exporter))].map((x) => st.orgs[x]).filter(Boolean);
  const hs = new Map<string, number>();
  for (const s of c.files) for (const i of s.checklist) if (i.type === "INV" && i.doc) for (const l of st.docs[i.doc]?.lines ?? []) if (l.hs.length === 12) hs.set(l.hs, (hs.get(l.hs) ?? 0) + 1);
  const outstanding = c.open.reduce((n, s) => n + s.checklist.filter(isOpen).length, 0);
  const count = (k: ReturnType<typeof stage>) => c.open.filter((s) => stage(s) === k).length;
  const owe = owedNow(c.open, me.org.id, now).length;
  const summary: [number, string, string][] = [
    [count("problems"), tx("to fix", "للتصحيح"), "text-bad"],
    [owe, tx(`document${owe === 1 ? "" : "s"} you owe`, owe === 1 ? "مستند عليكم" : "مستندات عليكم"), "text-warn"],
    [count("ready"), tx("ready to declare", "جاهز للبيان"), "text-ok"],
    [count("collecting"), tx("collecting", "قيد جمع المستندات"), "text-fg"],
    [count("declared"), tx("declared", "قُدّم البيان"), "text-fg"],
  ];
  const selFile = sel ? st.shipments.find((x) => x.id === sel.id) : undefined;
  const unread = st.messages.filter((x) => x.from === id && x.to === me.org.id && !x.read).length;

  return (
    <>
      <div className="rise mb-6">
        <HasOwnBack /><Link href="/broker/" className={cx(btn.ghost, "-ms-3 mb-2")}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Client files", "ملفات العملاء")}</Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="title min-w-0 max-w-full text-[22px] text-fg sm:text-[26px]"><OrgLine org={org} /></h1>
          {m && <Badge tone={m.state === "active" ? "ok" : m.state === "pending" ? "warn" : "neutral"}>{m.state === "active" ? tx("Appointed", "مفوَّض") : m.state === "pending" ? (org.member ? tx("Waiting for the client's signature", "بانتظار توقيع العميل") : tx("Invited", "مدعوّ")) : tx("Appointment ended", "انتهى التفويض")}</Badge>}
        </div>
        {m?.state === "pending" && !org.member && (
          <div className="mt-3">
            <p className="mb-2 text-[13px] text-muted">{tx("Not registered yet. Send them their invitation link:", "لم يسجّلوا بعد. أرسلوا لهم رابط دعوتهم:")}</p>
            <InvitationShare st={st} from={me.org.id} org={org.id} />
          </div>
        )}
        <div className="mt-1.5 text-[13px] text-muted">
          {[org.ids.cr && (/^CR\b/i.test(org.ids.cr) ? org.ids.cr : `${tx("CR", "السجل التجاري")} ${org.ids.cr}`), org.ids.importLicence && `${tx("Import licence", "رخصة الاستيراد")} ${org.ids.importLicence}`, L(org.city ?? { en: "", ar: "" })].filter(Boolean).join(" · ")}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] text-muted">
          <span>{c.open.length === 0 ? tx("No open files", "لا ملفات مفتوحة") : tx(`${c.open.length} open file${c.open.length === 1 ? "" : "s"}`, `${arOpenFiles(c.open.length)}`)}{outstanding > 0 && <> · {tx(`${outstanding} document${outstanding === 1 ? "" : "s"} still needed`, `مطلوب بعد: ${arDocs(outstanding)}`)}</>}</span>
          {summary.filter(([n]) => n > 0).map(([n, label, tone]) => <span key={label}><span className={cx("font-semibold tabular-nums", tone)}>{n}</span> {label}</span>)}
        </div>
      </div>

      <div className="xl:hidden">
        <TabBar label={tx("Client", "العميل")} value={view} onChange={setView} items={[
          { value: "files", label: tx("Files", "الملفات"), count: c.files.length },
          ...(org.member ? [{ value: "messages" as const, label: tx("Messages", "الرسائل"), count: unread || undefined }] : []),
          { value: "details", label: tx("Appointment and papers", "التفويض والأوراق") },
        ]} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className={cx("min-w-0 space-y-6", view === "details" && "max-xl:hidden")}>
          <Card className={cx(view !== "files" && "max-xl:hidden")}>
            <CardHeader title={tx("Files", "الملفات")} count={c.files.length} sub={tx("Each open file, and the documents still needed from each party.", "كل ملف مفتوح، والمستندات التي ما زالت مطلوبة من كل طرف.")} />
            <ClientFiles me={me} files={c.files} onSubmit={(file, key) => setSel({ id: file, key })} />
          </Card>
          {org.member && (
            <div id="messages" className={cx("scroll-mt-20", view !== "messages" && "max-xl:hidden")}>
              <Card className="overflow-hidden">
                <CardHeader title={tx("Messages", "الرسائل")} count={unread || undefined} sub={tx(`Your conversation with ${L(org.short)}, each message tied to its file.`, `محادثتكم مع ${L(org.short)}، وكل رسالة مرتبطة بملفها.`)} />
                <Thread key={id} me={me} other={id} files={c.files} className="h-[460px]" />
              </Card>
            </div>
          )}
        </div>

        <div className={cx("space-y-6", view !== "details" && "max-xl:hidden")}>
          {m && (
            <Card>
              <CardHeader title={tx("Appointment", "التفويض")} />
              <div className="space-y-2.5 px-5 py-4 text-[12.5px]">
                <div className="flex justify-between gap-3"><span className="text-muted">{tx("Since", "منذ")}</span><span>{fmtDate(m.from, lang)}</span></div>
                <div className="flex items-center gap-1.5 border-t border-line pt-2.5 text-muted">
                  {m.shareWithCustoms ? <><ShieldCheck className="size-4 shrink-0 text-sea-500" />{tx("Consents to share files with customs", "يوافق على مشاركة الملفات مع الجمارك")}</> : <><ShieldOff className="size-4 shrink-0" />{tx("No consent to share with customs", "لا موافقة على المشاركة مع الجمارك")}</>}
                </div>
                {/* the broker ends its appointment too (Civil Code, the agent's withdrawal): the files not declared go back to the client */}
                {m.state === "active" && <div className="border-t border-line pt-2.5">
                  {ending ? <div className="space-y-2">
                    <p className="text-muted">{tx("Your client's files that aren't declared yet go back to it, to name another broker. Declared files stay as they are.", "تعود ملفات عميلكم التي لم يُقدَّم بيانها بعد إليه ليسمّي مخلّصاً آخر، وتبقى الملفات المصرّح بها كما هي.")}</p>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => { endMandate(me.actor, m.id); setEnding(false); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("End the appointment", "إنهاء التفويض")}</button>
                      <button onClick={() => setEnding(false)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{tx("Cancel", "إلغاء")}</button>
                    </div>
                  </div> : <button onClick={() => setEnding(true)} className="text-[12.5px] font-medium text-accent-text">{tx("End the appointment", "إنهاء التفويض")}</button>}
                </div>}
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title={tx("Company papers", "أوراق الشركة")} sub={tx("Kept once and added to every new file.", "تُحفظ مرة وتُضاف إلى كل ملف جديد.")} />
            {papers.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("None yet.", "لا شيء بعد.")}</p> : (
              <ul className="divide-y divide-line text-[12.5px]">
                {papers.map((p) => {
                  const left = p.validUntil ? new Date(p.validUntil).getTime() - now : Infinity;
                  return <li key={p.doc} className="flex items-center justify-between gap-3 px-5 py-2.5"><span>{L(DOC[p.type].short)}</span><span className={cx(left < PERIODS.paperExpiryWarnDays * DAY ? "font-medium text-warn" : "text-muted")}>{p.validUntil ? fmtDate(p.validUntil, lang) : tx("no expiry", "دون انتهاء")}</span></li>;
                })}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader title={tx("Usual suppliers", "المورّدون المعتادون")} count={suppliers.length} />
            {suppliers.length === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("None yet.", "لا شيء بعد.")}</p> : (
              <ul className="divide-y divide-line text-[12.5px]">{suppliers.map((o) => <li key={o.id} className="px-5 py-2.5"><OrgLine org={o} /></li>)}</ul>
            )}
          </Card>

          <Card>
            <CardHeader title={tx("HS codes used for this client", "الرموز المستخدمة لهذا العميل")} sub={tx("So the same goods are declared the same way.", "لتُصرَّح البضائع نفسها بالطريقة نفسها.")} />
            {hs.size === 0 ? <p className="px-5 py-4 text-[12.5px] text-muted">{tx("None yet.", "لا شيء بعد.")}</p> : (
              <ul className="divide-y divide-line text-[12.5px]">
                {[...hs].map(([code, n]) => (
                  <li key={code} className="flex items-center justify-between gap-3 px-5 py-2.5">
                    <span className="min-w-0"><span className="ltr font-mono text-[12px]">{dotted(code)}</span> <span className="text-muted">{L(lineOf(code) ? lineName(lineOf(code)!) : HS_NAME[code.slice(0, 4)] ?? { en: "", ar: "" })}</span></span>
                    <span className="shrink-0 text-faint">{tx(`${n} file${n === 1 ? "" : "s"}`, `${arFiles(n)}`)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {sel && selFile && <SubmitModal key={sel.id + sel.key} s={selFile} itemKey={sel.key} me={me} onClose={() => setSel(null)} />}
    </>
  );
}

export default function ClientPage() {
  return <Suspense fallback={null}><Profile /></Suspense>;
}
