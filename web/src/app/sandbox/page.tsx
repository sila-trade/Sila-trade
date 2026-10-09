"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarCheck, ExternalLink, LogOut, RotateCcw } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { Badge, btn, Card, CardHeader, cx, Tabs } from "@/components/ui";
import { useNow } from "@/components/sila/bits";
import { HOME, logout } from "@/lib/auth";
import { fmtDate, kwDay } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { tidy } from "@/lib/i18n";
import { LIVE } from "@/lib/mode";
import { POSTS } from "@/lib/sila/catalog";
import { backToSila, currentMe, ensureMe, openSeatAs, resetSimulation, sandboxFiles, sandboxMail, sandboxParties, simulateArrival, simulationStart, subscribeMe, type SandboxFile, type SandboxMail, type SandboxOrg } from "@/lib/live/session";
import { resetLiveState } from "@/lib/live/state";

// The workflow simulation, in a sandbox (docs/adr/0017): Sila's admin opens any imaginary party's seat to work as them,
// reads the e-mails Sila sent them (their mailboxes don't exist), and resets the simulation with one button: everything
// done since its start is undone, and the parties are back as they started, to go through the workflow again.

const b = (en: string, ar: string): Bi => ({ en, ar });
/** the order parties are listed in, by the workspace they work in, then the link-only ones */
const GROUPS: { key: string; title: Bi; of: (o: SandboxOrg) => boolean }[] = [
  { key: "customs", title: b("Customs", "الجمارك"), of: (o) => o.kind === "customs" },
  { key: "agency", title: b("Government agencies", "الجهات الحكومية"), of: (o) => o.kind === "agency" },
  { key: "trade", title: b("Trading companies", "الشركات التجارية"), of: (o) => o.ws === "trade" && o.member && o.kind !== "bank" && o.kind !== "carrier" },
  { key: "broker", title: b("Customs brokerages", "مكاتب التخليص"), of: (o) => o.kind === "broker" },
  { key: "links", title: b("Suppliers, forwarders, lines, agents and banks on links", "الموردون ووكلاء الشحن والخطوط والوكلاء والبنوك عبر الروابط"), of: (o) => o.ws === "trade" && (!o.member || o.kind === "bank" || o.kind === "carrier") },
  { key: "admin", title: b("Sila", "صلة"), of: (o) => o.kind === "operator" },
];

export default function Page() {
  const router = useRouter();
  useEffect(() => { if (!LIVE) router.replace("/workspaces/"); }, [router]);
  return LIVE ? <Sandbox /> : <main className="min-h-screen bg-ice" />;
}

function Sandbox() {
  const me = useSyncExternalStore(subscribeMe, currentMe, () => undefined);
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  const router = useRouter();
  const [tab, setTab] = useState<"files" | "parties" | "mail">("files");
  const [orgs, setOrgs] = useState<SandboxOrg[] | null>(null);
  const [files, setFiles] = useState<SandboxFile[] | null>(null);
  const [mail, setMail] = useState<{ mails: SandboxMail[]; queued: number } | null>(null);
  const [start, setStart] = useState<{ at: string } | null | undefined>(undefined);
  const [resetting, setResetting] = useState<"asking" | "resetting" | "done" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  useEffect(() => { ensureMe(); }, []);
  useEffect(() => { if (me === null) router.replace("/login/"); else if (me && !me.sandbox) router.replace("/workspaces/"); }, [me, router]);
  const load = () => {
    sandboxParties().then((r) => setOrgs(r.orgs)).catch((e: Error) => setProblem(e.message));
    sandboxFiles().then((r) => setFiles(r.files)).catch((e: Error) => setProblem(e.message));
    sandboxMail().then(setMail).catch((e: Error) => setProblem(e.message));
    simulationStart().then((r) => setStart(r.start)).catch((e: Error) => setProblem(e.message));
  };
  const on = !!me?.sandbox;
  useEffect(() => { if (on) load(); }, [on]);
  if (!me?.sandbox) return <main className="min-h-screen bg-ice" />;
  const acting = me.sandbox.acting;

  const open = async (person: string, file?: string) => {
    setBusy(person); setProblem("");
    try { const ws = await openSeatAs(person); resetLiveState(); router.push(file ? fileIn(ws, file) : HOME[ws]); }
    catch (e) { setProblem((e as Error).message); setBusy(null); }
  };
  const arrive = async (file: string) => {
    setBusy(`arrive:${file}`); setProblem("");
    try { await simulateArrival(file); sandboxFiles().then((r) => setFiles(r.files)); }
    catch (e) { setProblem((e as Error).message); }
    setBusy(null);
  };
  const back = async () => {
    setBusy("back");
    await backToSila(); resetLiveState(); router.push(HOME.admin);
  };
  const reset = async () => {
    setResetting("resetting"); setProblem("");
    try { await resetSimulation(); resetLiveState(); setResetting("done"); setOrgs(null); setMail(null); load(); }
    catch (e) { setProblem((e as Error).message); setResetting(null); }
  };

  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <div className="ms-auto flex items-center gap-1">
            <span className="hidden text-[13px] text-muted sm:inline">{tx("Signed in as", "مسجّل باسم")} <span className="ltr text-fg">{me.user.email}</span></span>
            <LangToggle className="rounded-lg text-muted hover:bg-surface-2" />
            <button onClick={() => void logout().then(() => router.replace("/login/"))} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{tx("Sign out", "تسجيل الخروج")}</span>
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-8">
        <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1">
            <h1 className="title text-[24px] sm:text-[28px]">{tx("Workflow simulation", "محاكاة سير العمل")}</h1>
            <p className="mt-2 max-w-2xl text-[14px] text-muted">{tx("Imaginary parties. Open any party's seat to work as them, or read the e-mails Sila sent them.", "أطراف افتراضية. افتح مقعد أي طرف لتعمل باسمه، أو اقرأ الرسائل التي أرسلتها صلة إليه.")}</p>
          </div>
          {start && resetting !== "asking" && resetting !== "resetting" && <button onClick={() => setResetting("asking")} className={btn.danger}><RotateCcw className="size-4" />{tx("Reset the simulation", "أعد المحاكاة إلى بدايتها")}</button>}
        </div>
        {(resetting === "asking" || resetting === "resetting") && start && (
          <div role="alertdialog" aria-label={tx("Reset the simulation", "أعد المحاكاة إلى بدايتها")} className="mt-5 space-y-2 rounded-xl bg-bad-soft px-4 py-3 text-[13px] text-bad">
            <p>{tx("Everything done in the simulation since its start is undone: files, documents, messages, e-mails and the accounts made since. The parties stay, back as they started, ready to go through the workflow again.", "يُلغى كل ما جرى في المحاكاة منذ بدايتها: الملفات والمستندات والرسائل والبريد والحسابات التي أُنشئت منذ ذلك الحين. وتبقى الأطراف كما بدأت، جاهزة لسير العمل من جديد.")}</p>
            <div className="flex flex-wrap gap-2">
              <button disabled={resetting === "resetting"} onClick={() => void reset()} className={cx(btn.danger, "px-3 py-1.5 text-[12.5px]")}>{resetting === "resetting" ? tx("Resetting…", "جارٍ الإعادة…") : tx("Reset it", "أعدها")}</button>
              <button disabled={resetting === "resetting"} onClick={() => setResetting(null)} className={cx(btn.ghost, "px-3 py-1.5 text-[12.5px]")}>{tx("Not now", "ليس الآن")}</button>
            </div>
          </div>
        )}
        {resetting === "done" && <p role="status" className="mt-4 text-[13px] text-ok">{tx("The simulation is back at its start. The parties are as they started.", "عادت المحاكاة إلى بدايتها، والأطراف كما بدأت.")}</p>}
        {acting && (
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-surface-solid/80 px-4 py-3 text-[13.5px]">
            <span>{tx("You're working as", "تعمل باسم")} <span className="font-semibold">{L(acting.name)}</span> · {L(acting.orgName)}</span>
            <span className="ms-auto flex gap-2">
              <Link href={HOME[acting.ws]} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Continue", "متابعة")}</Link>
              <button disabled={!!busy} onClick={() => void back()} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Back to Sila admin", "العودة إلى إدارة صلة")}</button>
            </span>
          </div>
        )}
        {problem && <p role="alert" className="mt-4 text-[13px] text-bad">{problem}</p>}
        <div className="mt-6">
          <Tabs value={tab} onChange={setTab} label={tx("Workflow simulation", "محاكاة سير العمل")} items={[
            { value: "files", label: tx("Files", "الملفات"), count: files?.length },
            { value: "parties", label: tx("Parties", "الأطراف"), count: orgs?.length },
            { value: "mail", label: tx("Mail Sila sent", "الرسائل التي أرسلتها صلة"), count: mail?.mails.length },
          ]} />
        </div>
        {tab === "files" ? (
          <Files files={files} busy={busy} me={me.seat} onOpen={(p, f) => void open(p, f)} onArrive={(f) => void arrive(f)} />
        ) : tab === "parties" ? (
          <div className="mt-6 space-y-8">
            {!orgs ? <p className="text-[13px] text-muted">{tx("Loading…", "جارٍ التحميل…")}</p> : GROUPS.map((g) => {
              const list = orgs.filter(g.of);
              if (!list.length) return null;
              return (
                <section key={g.key}>
                  <h2 className="mb-3 text-[16px] font-semibold">{L(g.title)}</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {list.map((o) => <Party key={o.id} o={o} me={me.seat} busy={busy} onOpen={(p) => void open(p)} />)}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <Mailbox mail={mail} />
        )}
      </div>
    </main>
  );
}

/** A file's page in the workspace a seat works in. */
const fileIn = (ws: string, id: string) => (ws === "broker" ? `/broker/file/?id=${id}` : ws === "customs" ? `/customs/pack/?id=${id}` : ws === "agency" ? `/agency/file/?id=${id}` : ws === "trade" ? `/trade/shipment/?id=${id}` : HOME[ws as keyof typeof HOME]);

/**
 * The simulation's open files: on each, whose turn it is and what, with one click into that party (its seat, or its
 * link), and a shipped file moved to its arrival, so a walk-through follows the real order of dates.
 */
function Files({ files, busy, me, onOpen, onArrive }: { files: SandboxFile[] | null; busy: string | null; me: string | null; onOpen: (person: string, file: string) => void; onArrive: (file: string) => void }) {
  const { L, lang } = useT();
  const now = useNow();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  if (!files) return <p className="mt-6 text-[13px] text-muted">{tx("Loading…", "جارٍ التحميل…")}</p>;
  if (!files.length) return <p className="mt-6 text-[13px] text-muted">{tx("No open files in the simulation.", "لا ملفات مفتوحة في المحاكاة.")}</p>;
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {files.map((f) => (
        <Card key={f.id}>
          <CardHeader title={<><span className="ltr font-mono text-[13px]">{f.id}</span> · {L(f.goods)}</>}
            sub={!f.eta ? tx("Not booked yet", "لم تُحجز بعد") : kwDay(f.eta) <= kwDay(now) ? tx(`Arrived ${fmtDate(f.eta, "en")}`, `وصلت ${fmtDate(f.eta, "ar")}`) : tx(`Arrives ${fmtDate(f.eta, "en")}`, `تصل ${fmtDate(f.eta, "ar")}`)}
            action={f.arrive ? <button disabled={!!busy} onClick={() => onArrive(f.id)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><CalendarCheck className="size-4" />{busy === `arrive:${f.id}` ? tx("Moving…", "جارٍ النقل…") : tx("Goods arrive today", "تصل البضاعة اليوم")}</button> : undefined} />
          <ul className="divide-y divide-line">
            {f.turns.map((t) => (
              <li key={t.org} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-medium">{L(t.name)}</div>
                  <div className="truncate text-[12px] text-muted">{L(t.what)}</div>
                </div>
                {t.person ? (
                  <button disabled={!!busy || t.person === me} onClick={() => onOpen(t.person!, f.id)} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>
                    {t.person === me ? tx("In use", "قيد الاستخدام") : tx("Open", "فتح")}<ArrowRight className="size-3.5 text-faint rtl:-scale-x-100" />
                  </button>
                ) : t.token ? (
                  <a href={`/request/?t=${encodeURIComponent(t.token)}`} target="_blank" rel="noreferrer" className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Open the link", "فتح الرابط")}<ExternalLink className="size-3.5 text-faint" /></a>
                ) : null}
              </li>
            ))}
            {!f.turns.length && <li className="px-5 py-3 text-[12.5px] text-muted">{tx("Nobody's turn: the file waits on its dates.", "لا دور لأحد: ينتظر الملف مواعيده.")}</li>}
          </ul>
        </Card>
      ))}
    </div>
  );
}

function Party({ o, me, busy, onOpen }: { o: SandboxOrg; me: string | null; busy: string | null; onOpen: (person: string) => void }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  const seats = o.member || o.kind === "customs" || o.kind === "agency" || o.kind === "operator" ? o.people : [];
  const state = o.suspended ? <Badge tone="bad">{tx("Suspended", "معلّق")}</Badge> : o.verified === "verified" ? <Badge tone="ok">{tx("Verified", "موثّق")}</Badge> : o.verified === "pending" ? <Badge tone="warn">{tx("Pending", "قيد التحقق")}</Badge> : undefined;
  return (
    <Card>
      <CardHeader title={L(o.name)} action={state} />
      <ul className="divide-y divide-line">
        {seats.map((p) => (
          <li key={p.id} className="flex items-center gap-3 px-5 py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13.5px] font-medium">{L(p.name)}</div>
              <div className="truncate text-[12px] text-muted">{[L(p.role), p.post ? L(POSTS[p.post]?.name ?? { en: p.post, ar: p.post }) : "", p.admin ? tx("Admin", "مسؤول") : "", p.licence ? tx(`Licence ${p.licence}`, `ترخيص ${p.licence}`) : ""].filter(Boolean).join(" · ")}</div>
            </div>
            <button disabled={!!busy || p.id === me} onClick={() => onOpen(p.id)} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>
              {p.id === me ? tx("In use", "قيد الاستخدام") : tx("Open", "فتح")}<ArrowRight className="size-3.5 text-faint rtl:-scale-x-100" />
            </button>
          </li>
        ))}
        {o.links.map((l) => (
          <li key={l.token} className="flex items-center gap-3 px-5 py-3">
            <div className="min-w-0 flex-1 text-[13.5px]"><span className="ltr font-mono text-[12.5px]">{l.shipment}</span> · {tx("request link", "رابط الطلب")}</div>
            <a href={`/request/?t=${encodeURIComponent(l.token)}`} target="_blank" rel="noreferrer" className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Open the link", "فتح الرابط")}<ExternalLink className="size-3.5 text-faint" /></a>
          </li>
        ))}
        {!seats.length && !o.links.length && <li className="px-5 py-3 text-[12.5px] text-muted">{tx("Nothing open for this party.", "لا شيء مفتوح لهذا الطرف.")}</li>}
      </ul>
    </Card>
  );
}

function Mailbox({ mail }: { mail: { mails: SandboxMail[]; queued: number } | null }) {
  const { lang } = useT();
  const tx = (en: string, ar: string) => tidy(lang === "ar" ? ar : en);
  if (!mail) return <p className="mt-6 text-[13px] text-muted">{tx("Loading…", "جارٍ التحميل…")}</p>;
  return (
    <Card className="mt-6">
      <CardHeader title={tx("Mail Sila sent", "الرسائل التي أرسلتها صلة")} count={mail.mails.length} sub={mail.queued ? tx(`${mail.queued} waiting to go out`, `${mail.queued} بانتظار الإرسال`) : undefined} />
      <ul className="divide-y divide-line">
        {mail.mails.map((m) => (
          <li key={m.id} className="px-5 py-3">
            <details>
              <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="min-w-0 flex-1 text-[13.5px] font-medium">{m.subject}</span>
                <span className="ltr text-[12px] text-muted">{m.to}</span>
                <span className="text-[12px] text-faint">{fmtDate(m.at, lang, true)}</span>
              </summary>
              <pre className="mt-2 whitespace-pre-wrap break-words font-sans text-[12.5px] text-muted">{m.text}</pre>
              {!!m.links.length && <div className="mt-2 flex flex-wrap gap-2">{m.links.map((u) => <a key={u} href={u} target="_blank" rel="noreferrer" className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Open the link", "فتح الرابط")}<ExternalLink className="size-3.5 text-faint" /></a>)}</div>}
            </details>
          </li>
        ))}
        {!mail.mails.length && <li className="px-5 py-3 text-[12.5px] text-muted">{tx("No e-mail sent yet.", "لم تُرسل أي رسالة بعد.")}</li>}
      </ul>
    </Card>
  );
}
