"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, LogOut } from "lucide-react";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import type { Me } from "@/lib/sila/me";
import { Done, Problem, problemText } from "@/components/live/auth";
import { btn, Card, CardHeader, cx, field, label, useConfirm } from "../ui";
import { useTx } from "./bits";

// A company's own security, for its admins (server: routes/company.ts, as CargoX's company security settings): how long
// a sign-in may sit idle, the domains the team's addresses must be at, the addresses its people work from (admins from
// anywhere), signing everyone out, the activity log, and everything the company holds in one download.

type Security = { idleMinutes: number | null; domains: string[]; ipAllow: string[]; idleChoices: number[]; yourAddress: string; youAreOutside?: boolean };
const list = (s: string) => s.split(/[\s,;،]+/).map((x) => x.trim()).filter(Boolean);

export function SecurityCard({ me }: { me: Me }) {
  const tx = useTx();
  const [sec, setSec] = useState<Security | null>(null);
  const [f, setF] = useState({ idle: "", domains: "", ips: "" });
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, ask] = useConfirm();
  const show = LIVE && me.admin && (me.ws === "trade" || me.ws === "broker");
  const take = (s: Security) => { setSec(s); setF({ idle: s.idleMinutes ? String(s.idleMinutes) : "", domains: s.domains.join(", "), ips: s.ipAllow.join(", ") }); };
  useEffect(() => {
    if (show) api<Security>("GET", "/api/company/security").then(take).catch((e) => setProblem(problemText(e, tx)));
  }, [show, tx]);
  if (!show) return null;

  const save = async () => {
    setBusy(true); setProblem(null); setSaved(null);
    try {
      const s = await api<Security>("POST", "/api/company/security", { idleMinutes: f.idle ? Number(f.idle) : null, domains: list(f.domains), ipAllow: list(f.ips) });
      take(s);
      setSaved(s.youAreOutside ? tx("Saved. Your own address isn't on the list: as an admin you still work from it.", "حُفظ. عنوانكم الحالي ليس في القائمة: بصفتكم مسؤولاً تواصلون العمل منه.") : tx("Saved", "تم الحفظ"));
    } catch (e) { setProblem(problemText(e, tx)); } finally { setBusy(false); }
  };
  const signOutAll = () => ask({
    title: tx("Sign everyone out?", "إخراج الجميع؟"),
    body: tx("Everyone at the company signs in again, but you.", "يسجّل كل من في الشركة الدخول مجدداً، عداكم."),
    confirm: tx("Sign everyone out", "أخرجوا الجميع"), danger: true,
    run: async () => {
      setProblem(null); setSaved(null);
      try { const r = await api<{ ended: number }>("POST", "/api/company/sign-out"); setSaved(tx(`${r.ended} sign-in${r.ended === 1 ? "" : "s"} ended`, `انتهت ${r.ended} من جلسات الدخول`)); }
      catch (e) { setProblem(problemText(e, tx)); }
    },
  });

  return (
    <Card>
      {confirming}
      <CardHeader title={tx("Security", "الأمان")} sub={tx("Rules for everyone's sign-in at the company. Admins set them.", "قواعد الدخول لكل من في الشركة، يضعها المسؤولون.")}
        action={<Link href={`/${me.ws}/activity/`} className={cx(btn.secondary, "shrink-0 whitespace-nowrap px-3 py-1.5")}>{tx("Activity log", "سجل النشاط")}</Link>} />
      {sec && (
        <div className="space-y-4 px-5 py-4">
          <div>
            <label className={label} htmlFor="sec-idle">{tx("Sign out after being idle for", "الخروج بعد عدم النشاط لمدة")}</label>
            <select id="sec-idle" value={f.idle} onChange={(e) => setF({ ...f, idle: e.target.value })} className={cx(field, "max-w-xs")}>
              <option value="">{tx("12 hours (Sila's limit)", "12 ساعة (حد صلة)")}</option>
              {sec.idleChoices.map((m) => <option key={m} value={m}>{m < 60 ? tx(`${m} minutes`, `${m} دقيقة`) : tx(`${m / 60} hour${m === 60 ? "" : "s"}`, `${m / 60} ساعة`)}</option>)}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="sec-domains">{tx("Team e-mail domains", "نطاقات البريد للفريق")}</label>
            <input id="sec-domains" value={f.domains} onChange={(e) => setF({ ...f, domains: e.target.value })} placeholder="example.com.kw" className={cx(field, "ltr")} />
            <p className="mt-1 text-[12px] text-muted">{tx("Invitations and sign-in addresses only at these. Empty: any domain.", "الدعوات وعناوين الدخول في هذه النطاقات فقط. فارغ: أي نطاق.")}</p>
          </div>
          <div>
            <label className={label} htmlFor="sec-ips">{tx("Work only from these addresses", "العمل من هذه العناوين فقط")}</label>
            <input id="sec-ips" value={f.ips} onChange={(e) => setF({ ...f, ips: e.target.value })} placeholder="203.0.113.0/24" className={cx(field, "ltr")} />
            <p className="mt-1 text-[12px] text-muted">{tx(`The office network's IP addresses or ranges. Admins work from anywhere. Empty: any address. Yours now: `, `عناوين IP لشبكة المكتب أو نطاقاتها. يعمل المسؤولون من أي مكان. فارغ: أي عنوان. عنوانكم الآن: `)}<span className="ltr inline-block">{sec.yourAddress}</span></p>
          </div>
          <Problem text={problem} />
          {saved && <Done title={saved} />}
          <div className="flex flex-wrap gap-2">
            <button disabled={busy} onClick={() => void save()} className={btn.primary}>{tx("Save", "احفظوا")}</button>
            <button onClick={signOutAll} className={btn.secondary}><LogOut className="size-4" />{tx("Sign everyone out", "أخرجوا الجميع")}</button>
          </div>
          <div className="border-t border-line pt-4">
            <a href="/api/company/export" className={btn.secondary}><Download className="size-4" />{tx("Download everything (ZIP)", "تنزيل كل شيء (ZIP)")}</a>
            <p className="mt-1.5 text-[12px] text-muted">{tx("The company's details, team and activity log, its papers, and each file with the documents you see there, in folders. Once an hour.", "بيانات الشركة وفريقها وسجل نشاطها، وأوراقها، وكل ملف بالمستندات التي ترونها فيه، في مجلدات. مرة كل ساعة.")}</p>
          </div>
        </div>
      )}
      {!sec && problem && <div className="px-5 py-4"><Problem text={problem} /></div>}
    </Card>
  );
}
