"use client";
import { useEffect, useState } from "react";
import { BadgeCheck, CircleAlert, FileSearch, History, LoaderCircle, Search, ShieldCheck, Upload } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { HashGlyph } from "@/components/sila/paper";
import { btn, cx, field } from "@/components/ui";
import { fmtDate, short } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { useSila } from "@/lib/sila/store";
import type { BankSet, Doc } from "@/lib/sila/types";
import { TermHelp } from "@/components/sila/explain";

async function sha256(file: File) {
  const buf = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Public verification: a document number, a fingerprint, or a file → what Sila holds about it. */
export function VerifyBox({ initial = "" }: { initial?: string }) {
  const st = useSila();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [q, setQ] = useState(initial);
  const [phase, setPhase] = useState<"idle" | "checking" | "done">(initial ? "checking" : "idle");
  const [hit, setHit] = useState<Doc | null>(null);
  // a document set made for a bank, by its reference
  const [set, setSet] = useState<BankSet | null>(null);
  const [asked, setAsked] = useState(initial);

  const find = (v: string) => {
    const k = v.trim().toLowerCase();
    if (!k) return null;
    return Object.values(st.docs).find((d) => d.fingerprint === k || d.number.toLowerCase() === k) ?? null;
  };

  const findSet = (v: string) => (st.bankSets ?? []).find((x) => x.id.toLowerCase() === v.trim().toLowerCase()) ?? null;
  const run = (v: string) => {
    setAsked(v); setPhase("checking");
    setTimeout(() => { setHit(find(v)); setSet(findSet(v)); setPhase("done"); }, 900);
  };

  useEffect(() => {
    if (!initial) return;
    const t = setTimeout(() => { setHit(find(initial)); setSet(findSet(initial)); setPhase("done"); }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const issuer = hit ? st.orgs[hit.submittedBy] : undefined;
  const newer = hit ? Object.values(st.docs).find((d) => d.supersedes === hit.id) : undefined;
  // only a matching fingerprint proves the copy in hand is unchanged; a number only proves the document is registered
  const byPrint = !!hit && hit.fingerprint === asked.trim().toLowerCase();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} dir="auto" aria-label={tx("Document number", "رقم المستند")} className={cx(field, "ps-10")} placeholder={tx("Document number", "رقم المستند")} />
          </div>
          <button className={btn.primary} disabled={!q.trim()}><FileSearch className="size-4" />{tx("Verify", "تحقق")}</button>
        </form>
        <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-white/50 px-6 py-8 text-center hover:border-sea-400">
          <Upload className="size-6 text-sea-500" strokeWidth={1.5} />
          <span className="text-[13px] font-semibold">{tx("Or choose the PDF you received", "أو اختر ملف PDF الذي استلمته")}</span>
          <span className="text-[12px] text-muted">{tx("We check it is exactly the file that was signed. It stays on your device.", "نتحقق من أنه الملف نفسه الذي وُقّع، ويبقى على جهازك.")}</span>
          <input type="file" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const h = await sha256(f); setQ(h); run(h); } }} />
        </label>
        <p className="mt-4 text-[12px] text-faint">{tx("Use the number printed on the document, such as ", "استخدم الرقم المطبوع على المستند، مثل ")}<span className="ltr whitespace-nowrap">IL-2026-118834</span>{tx(", a bill of lading number, or the reference on a document set for a bank.", "، أو رقم بوليصة الشحن، أو مرجع مجموعة المستندات المقدّمة إلى البنك.")}</p>
      </div>

      <div data-show="verify-result" className={cx("rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6", phase === "idle" && "max-lg:hidden")}>
        {phase === "idle" && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center text-muted">
            <ShieldCheck className="size-10 text-sea-400" strokeWidth={1.3} />
            <p className="max-w-xs text-[13px]">{tx("You will see who sent the document, who signed it, when, and whether your copy has changed.", "سترى من أرسل المستند ومن وقّعه ومتى، وما إذا كانت نسختك قد تغيّرت.")}</p>
          </div>
        )}
        {phase === "checking" && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
            <LoaderCircle className="size-8 animate-spin text-sea-500" />
            <p className="text-[13px] font-medium">{tx("Checking…", "جارٍ التحقق…")}</p>
            <p className="ltr max-w-[300px] truncate font-mono text-[12px] text-faint">{asked}</p>
          </div>
        )}
        {phase === "done" && set && <SetResult set={set} />}
        {phase === "done" && !hit && !set && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
            <CircleAlert className="size-10 text-warn" strokeWidth={1.4} />
            <div className="text-[15px] font-semibold">{tx("Not found on Sila", "غير موجود في صلة")}</div>
            <p className="max-w-xs text-[12.5px] text-muted">{tx("Nothing on Sila matches. Either the document never went through Sila, or this file has been changed since it was signed.", "لا يطابق شيء في صلة. فإما أن المستند لم يمر عبر صلة، أو أن هذا الملف تغيّر بعد توقيعه.")}</p>
          </div>
        )}
        {phase === "done" && hit && (
          <div className="rise">
            <div className={cx("flex items-center gap-2 text-[13px] font-semibold", newer ? "text-warn" : "text-ok")}>
              {newer ? <History className="size-5" /> : <ShieldCheck className="size-5" />}
              {newer ? tx("Found, but a newer version exists", "موجود، لكن توجد نسخة أحدث") : byPrint ? tx("Genuine and unchanged", "أصلي ولم يتغير") : tx("Found on Sila", "موجود في صلة")}
            </div>
            <div className="title mt-3 text-[20px] text-fg">{L(DOC[hit.type].name)}</div>
            <div className="mt-1 text-[12px] text-muted"><span className="ltr font-mono">{hit.number}</span>{hit.version > 1 ? tx(` · v${hit.version}`, ` · الإصدار ${hit.version}`) : ""}</div>
            <dl className="mt-5 divide-y divide-line rounded-xl border border-line bg-white text-[12.5px]">
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Sent by", "أرسله")}</dt><dd className="inline-flex items-center gap-1.5 font-medium">{L(issuer?.short ?? { en: "—", ar: "—" })}{issuer?.verified === "verified" ? <BadgeCheck className="size-3.5 text-sea-500" /> : <CircleAlert className="size-3.5 text-warn" />}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Company checked by Sila", "تحققت صلة من الشركة")}</dt><dd>{issuer?.verified === "verified" ? tx("Yes", "نعم") : tx("Not yet", "ليس بعد")}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Signed by", "الموقّع")}</dt><dd>{L(st.people[hit.person]?.name ?? { en: "—", ar: "—" })}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("When", "التاريخ")}</dt><dd>{fmtDate(hit.at, lang, true)}</dd></div>
              {hit.ebl && <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Bill of lading held by", "حامل البوليصة")}</dt><dd className="text-end">{hit.ebl.state === "active" ? tx(`${st.orgs[hit.ebl.holder]?.short.en}`, `${st.orgs[hit.ebl.holder]?.short.ar}`) : hit.ebl.state === "surrendered" ? tx(`Handed to ${st.orgs[hit.ebl.holder]?.short.en} for delivery`, `سُلّمت إلى ${st.orgs[hit.ebl.holder]?.short.ar} لاستلام البضاعة`) : hit.ebl.state === "transferring" || hit.ebl.state === "elsewhere" ? tx(`On ${hit.ebl.dcsa?.to?.platform ?? "another platform"}`, `على ${hit.ebl.dcsa?.to?.platform ?? "منصة أخرى"}`) : tx("Switched to paper", "حُوّلت إلى ورقية")}</dd></div>}
              {newer && <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Newest version", "أحدث نسخة")}</dt><dd>{tx(`v${newer.version}`, `الإصدار ${newer.version}`)} · {fmtDate(newer.at, lang)}</dd></div>}
            </dl>
            <div className="mt-5 flex items-center gap-4">
              <HashGlyph value={hit.fingerprint} className="size-20 shrink-0" />
              <p className="text-start text-[12px] text-muted"><span className="flex items-center gap-1 font-medium text-fg">{tx("Digital fingerprint", "البصمة الرقمية")}<TermHelp term="fingerprint" /></span><span className="ltr mt-0.5 block break-all font-mono text-[10.5px]">{hit.fingerprint}</span></p>
            </div>
            <p className="mt-4 text-[12px] text-faint">{byPrint ? tx("Your file is exactly the one this company signed. This confirms who sent it, not that everything it says is correct.", "ملفك هو نفسه الذي وقّعته هذه الشركة. ويؤكد هذا من أرسله، لا صحة كل ما فيه.") : tx("A document with this number was sent through Sila by this company. To check your copy hasn't been changed, choose the PDF.", "أُرسل مستند بهذا الرقم عبر صلة من هذه الشركة. وللتأكد من أن نسختك لم تتغير اختر ملف PDF.")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * A document set made for a bank: who made it and when, and each document in it with its sender and whether it is
 * still the current version. The bank compares these fingerprints with the pages it holds.
 */
function SetResult({ set }: { set: BankSet }) {
  const st = useSila();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const all = Object.values(st.docs);
  const docs = set.docs.map((id) => st.docs[id]).filter(Boolean);
  const replaced = docs.filter((d) => all.some((x) => x.supersedes === d.id)).length;
  return (
    <div className="rise">
      <div className={cx("flex items-center gap-2 text-[13px] font-semibold", replaced ? "text-warn" : "text-ok")}>
        {replaced ? <History className="size-5" /> : <ShieldCheck className="size-5" />}
        {replaced ? tx(`Found; ${replaced} document${replaced > 1 ? "s have" : " has"} a newer version`, `موجودة؛ ولـ${replaced} من مستنداتها إصدار أحدث`) : tx("Found on Sila", "موجودة في صلة")}
      </div>
      <div className="title mt-3 text-[20px] text-fg">{tx("Document set for a bank", "مجموعة مستندات لبنك")}</div>
      <div className="mt-1 text-[12px] text-muted"><span className="ltr font-mono">{set.id}</span> · {tx(`made by ${L(st.orgs[set.org]?.short ?? { en: "—", ar: "—" })}`, `أعدّتها ${L(st.orgs[set.org]?.short ?? { en: "—", ar: "—" })}`)} · {fmtDate(set.at, lang, true)}</div>
      <ul className="mt-5 divide-y divide-line rounded-xl border border-line bg-white text-[12.5px]">
        {docs.map((d) => {
          const newer = all.find((x) => x.supersedes === d.id);
          const by = st.orgs[d.submittedBy];
          return (
            <li key={d.id} className="px-4 py-2.5">
              <div className="flex items-baseline justify-between gap-3"><span className="font-medium">{L(DOC[d.type].name)}{d.version > 1 ? ` v${d.version}` : ""}</span><span className="ltr shrink-0 font-mono text-[11.5px] text-muted">{short(d.fingerprint)}</span></div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
                <span className="ltr font-mono">{d.number}</span> · <span className="inline-flex items-center gap-1">{L(by?.short ?? { en: "—", ar: "—" })}{by?.verified === "verified" && <BadgeCheck className="size-3.5 text-sea-500" />}</span> · {fmtDate(d.at, lang)}
                {newer && <span className="text-warn"> · {tx(`replaced by v${newer.version} on ${fmtDate(newer.at, "en")}`, `حلّ محله الإصدار ${newer.version} في ${fmtDate(newer.at, "ar")}`)}</span>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[12px] text-faint">{tx("Each document was signed in Sila by the company that sent it. Compare the fingerprints with the pages you hold, or choose a document's PDF to check it is unchanged.", "كل مستند وقّعته في صلة الشركة التي أرسلته. قارن البصمات بالصفحات التي لديك، أو اختر ملف PDF لمستند للتأكد من أنه لم يتغير.")}</p>
    </div>
  );
}
