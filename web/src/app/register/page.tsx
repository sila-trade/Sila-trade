"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BriefcaseBusiness, Building2, type LucideIcon } from "lucide-react";
import { enterAs, HOME, useSession } from "@/lib/auth";
import { registerCompany, useSila } from "@/lib/sila/store";
import { useT } from "@/components/i18n-provider";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { btn, Card, cx, field, label } from "@/components/ui";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { Done, PasswordField, Problem, problemText } from "@/components/live/auth";
import type { Bi } from "@/lib/i18n";
import { TermsLine, WithRefs } from "@/components/sila/bits";

type Kind = "trading" | "broker";

/**
 * Registration for the companies that work in Sila, in two steps: the company and the person who signs for it here;
 * then, signed in, the company's papers (FinishRegistering), given once and kept on its account. A trading company or a
 * customs brokerage starts work once they are in, while Sila checks them. Customs officers don't register: the head of
 * their post gives them access.
 */
export default function Register() {
  return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>;
}

function Inner() {
  const s = useSession();
  const { L, lang } = useT();
  const router = useRouter();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  // an invitation: the company a broker (its client) or an importer (its broker) created, waiting to be completed
  const st = useSila();
  const params = useSearchParams();
  const invite = params.get("invite") ?? "";
  // a link for one kind of company ("Register your brokerage"): straight to its form
  const asked: Kind | "" = params.get("kind") === "broker" ? "broker" : params.get("kind") === "trading" ? "trading" : "";
  // live mode: the invitation is a token, and the server says which company it is for and who invited it
  const [liveInv, setLiveInv] = useState<{ kind: string; email: string; org: Bi | null; orgName: Bi | null; by: Bi | null; signed?: boolean } | null>(null);
  const [invState, setInvState] = useState<"loading" | "ok" | "bad">(LIVE && invite ? "loading" : "ok");
  useEffect(() => {
    if (!LIVE || !invite) return;
    api<{ kind: string; email: string; org: Bi | null; orgName: Bi | null; by: Bi | null; signed?: boolean }>("GET", `/api/auth/invite?token=${encodeURIComponent(invite)}`)
      .then((r) => {
        if (r.kind !== "client" && r.kind !== "broker") { setInvState("bad"); return; }
        setLiveInv(r); setInvState("ok"); setKind(r.kind === "broker" ? "broker" : "trading");
        setF((x) => ({ ...x, name: x.name || r.orgName?.en || "", email: x.email || r.email }));
      })
      .catch(() => setInvState("bad"));
  }, [invite]);
  const inv = LIVE ? (liveInv ? { id: "", name: liveInv.orgName ?? { en: liveInv.email, ar: liveInv.email }, email: liveInv.email, kind: liveInv.kind === "broker" ? "broker" : "trading" } : undefined)
    : invite && st.orgs[invite] && !st.orgs[invite].member && (st.orgs[invite].kind === "trading" || st.orgs[invite].kind === "broker") ? st.orgs[invite] : undefined;
  // who invited: the broker of an invited client, or the importer of an invited broker
  const by = LIVE || !inv ? undefined : inv.kind === "broker" ? st.orgs[st.mandates.find((m) => m.broker === inv.id && m.state === "pending")?.importer ?? ""]
    : st.orgs[st.mandates.find((m) => m.importer === inv.id && m.state === "pending")?.broker ?? ""];
  // the kind the link decides (an invitation's, or the one asked for): no choosing then
  const fixed: Kind | "" = inv ? (inv.kind === "broker" ? "broker" : "trading") : asked;
  const [kind, setKind] = useState<Kind | "">(fixed);
  // (a brokerage invited by its e-mail alone goes by it until it names itself here: no name filled in for it)
  const [f, setF] = useState({ name: inv && inv.name.en !== inv.email ? inv.name.en : "", cr: "", city: "", email: inv?.email ?? "", licence: "", customsCode: "", person: "", role: "", personEmail: "" });
  const [pw, setPw] = useState({ a: "", b: "" });
  const [sent, setSent] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  useEffect(() => { if (!LIVE && s === null) router.replace("/login/"); }, [s, router]);
  if (!LIVE && !s) return <main className="min-h-screen bg-ice" />;

  // the papers the next step asks for, as Kuwait issues them (catalog: papersFor)
  const needs = kind === "broker"
    ? [tx("Commercial registration", "السجل التجاري"), tx("Customs broker licence (General Administration of Customs)", "رخصة التخليص الجمركي (الإدارة العامة للجمارك)"), tx("Signature authentication (Public Authority for Manpower)", "اعتماد التوقيع (الهيئة العامة للقوى العاملة)"), tx("Chamber membership (KCCI)", "عضوية غرفة التجارة")]
    : [tx("Commercial registration", "السجل التجاري"), tx("Import licence (Ministry of Commerce and Industry)", "رخصة الاستيراد (وزارة التجارة والصناعة)"), tx("Signature authentication (Public Authority for Manpower)", "اعتماد التوقيع (الهيئة العامة للقوى العاملة)"), tx("Chamber membership (KCCI)", "عضوية غرفة التجارة")];
  // what's still missing, said beside the button rather than a button that does nothing
  const missing = [
    !kind && tx("the kind of company", "نوع الشركة"),
    !f.name.trim() && tx("the company's legal name", "الاسم القانوني للشركة"),
    !f.cr.trim() && tx("the commercial registration number", "رقم السجل التجاري"),
    f.city.trim().length < 2 && tx("the registered address", "العنوان المسجّل"),
    kind === "broker" && !f.licence.trim() && tx("the customs broker licence number", "رقم رخصة التخليص الجمركي"),
    kind === "trading" && !f.licence.trim() && tx("the import licence number", "رقم رخصة الاستيراد"),
    kind === "trading" && !f.customsCode.trim() && tx("the customs code", "الكود الجمركي"),
    !f.email.includes("@") && tx("the company e-mail", "بريد الشركة"),
    !f.person.trim() && tx(kind === "broker" ? "the licensed broker's name" : "the signatory's name", kind === "broker" ? "اسم المخلّص المرخّص" : "اسم المفوض بالتوقيع"),
    !f.personEmail.includes("@") && tx("their e-mail", "بريده الإلكتروني"),
    LIVE && pw.a.length < 12 && tx(`a password of at least 12 characters (${pw.a.length} so far)`, `كلمة مرور من 12 حرفاً على الأقل (${pw.a.length} حتى الآن)`),
    LIVE && pw.a.length >= 12 && pw.a !== pw.b && tx("the same password again", "كلمة المرور نفسها مرة أخرى"),
  ].filter((x): x is string => !!x);
  const ok = missing.length === 0;
  const submitLive = async () => {
    setPending(true); setProblem(null);
    try {
      await api("POST", "/api/auth/register", { kind, company: { name: f.name, cr: f.cr, city: f.city, email: f.email, licence: f.licence, ...(kind === "trading" ? { customsCode: f.customsCode } : {}) }, person: { name: f.person, role: f.role, email: f.personEmail }, password: pw.a, invite: invite || undefined, lang });
      setSent(true);
    } catch (e) { setProblem(problemText(e, tx)); }
    setPending(false);
  };
  const submit = async () => {
    const r = await registerCompany({ kind: kind as Kind, name: f.name, cr: f.cr, city: f.city, email: f.email, licence: f.licence, ...(kind === "trading" ? { customsCode: f.customsCode } : {}), person: { name: f.person, role: f.role, email: f.personEmail } }, inv?.id);
    const ws = kind === "broker" ? "broker" : "trade";
    if (!r) return;
    enterAs(ws, r.org, r.person);
    // signed in: the company's papers next (the workspace asks for them before anything else), then, invited by a
    // broker, signing its appointment
    router.push(inv && kind === "trading" ? "/trade/partners/" : HOME[ws]);
  };
  const choice = (k: Kind, Icon: LucideIcon, title: string, desc: string) => (
    <button onClick={() => setKind(k)} className={cx("flex items-start gap-3 rounded-xl border px-4 py-4 text-start transition", kind === k ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(6_18_42/0.35)] ring-2 ring-sea-400/20" : "border-line bg-surface-solid/60 hover:border-line-strong")}>
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-sea-600"><Icon className="size-[18px]" strokeWidth={1.75} /></span>
      <span><span className="block text-[14.5px] font-semibold text-fg">{title}</span><span className="mt-0.5 block text-[12.5px] text-muted">{desc}</span></span>
    </button>
  );
  // (the person's e-mail is the account's username: a browser's password manager pairs it with the new password below)
  const input = (k: keyof typeof f, lab: string, opts: { ltr?: boolean; placeholder?: string } = {}) => (
    <div><label className={label} htmlFor={`r-${k}`}>{lab}</label><input id={`r-${k}`} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} placeholder={opts.placeholder}
      {...(k === "personEmail" ? { type: "email", name: "username", autoComplete: "username" } : k === "email" ? { type: "email" } : {})} className={cx(field, opts.ltr && "ltr")} /></div>
  );

  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[880px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <LangToggle wrap="ms-auto" className="rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-[880px] px-4 pb-16 pt-8 sm:px-8">
        <Link href={LIVE ? "/login/" : "/workspaces/"} className="-mt-2 mb-2 inline-flex items-center gap-1.5 py-2 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{LIVE ? tx("Sign in", "تسجيل الدخول") : tx("Workspaces", "مساحات العمل")}</Link>
        <h1 className="title text-[24px] sm:text-[28px]">{fixed === "broker" ? tx("Register your brokerage", "سجّلوا مكتب التخليص") : tx("Register your company", "سجّلوا شركتكم")}</h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">{fixed === "broker" ? tx("Your company's papers come next, once. You start while Sila checks them.", "تأتي أوراق مكتبكم بعد ذلك، مرة واحدة. وتبدؤون العمل بينما تتحقق منها صلة.")
          : fixed === "trading" ? tx("Your company's papers come next, once. You start while Sila checks them.", "تأتي أوراق شركتكم بعد ذلك، مرة واحدة. وتبدؤون العمل بينما تتحقق منها صلة.")
          : tx("For trading companies and customs brokerages. Your company's papers come next, once. You start while Sila checks them. Customs officers get access from the head of their post.", "للشركات التجارية ومكاتب التخليص. تُقدَّم أوراق شركتكم بعد ذلك مرة واحدة، وتبدؤون العمل أثناء تحقق صلة منها. ويحصل موظفو الجمارك على صلاحية الدخول من رئيس مركزهم.")}</p>

        {inv && by && inv.kind !== "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{tx(`${L(by.name)} invited you to Sila, to appoint them as your customs broker. Register here, then sign the appointment.`, `دعاكم ${L(by.name)} إلى صلة لتفوّضوه مخلّصاً جمركياً لكم. سجّلوا هنا، ثم وقّعوا التفويض.`)}</p>}
        {inv && by && inv.kind === "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{tx(`${L(by.name)} invited ${L(inv.name)} to Sila as its customs broker. Register your brokerage here. ${L(by.short)} then signs your appointment.`, `دعا المستورد ${L(by.name)} ${L(inv.name)} إلى صلة مخلّصاً جمركياً له. سجّلوا مكتبكم هنا، ثم يوقّع المستورد تفويضكم.`)}</p>}
        {LIVE && liveInv && liveInv.kind !== "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{liveInv.by
          ? tx(`${L(liveInv.by)} invited you to Sila, to appoint them as your customs broker. Register here, then sign the appointment.`, `دعاكم ${L(liveInv.by)} إلى صلة لتفوّضوه مخلّصاً جمركياً لكم. سجّلوا هنا، ثم وقّعوا التفويض.`)
          : tx("Your customs broker invited you to Sila. Register here, then sign the appointment.", "دعاكم مخلّصكم الجمركي إلى صلة. سجّلوا هنا، ثم وقّعوا التفويض.")}</p>}
        {LIVE && liveInv && liveInv.kind === "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{liveInv.by && liveInv.signed
          // signed as it invited the brokerage: the appointment waits for its answer once it has registered
          ? tx(`${L(liveInv.by)} has appointed you as its customs broker. Register your brokerage here: the appointment waits for your answer in Sila.`, `فوّضتكم ${L(liveInv.by)} مخلّصاً جمركياً لها. سجّلوا مكتبكم هنا، وينتظر التفويض ردّكم في صلة.`)
          : liveInv.by
          ? tx(`${L(liveInv.by)} invited you to Sila as its customs broker. Register your brokerage here. ${L(liveInv.by)} then signs your appointment.`, `دعتكم ${L(liveInv.by)} إلى صلة مخلّصاً جمركياً لها. سجّلوا مكتبكم هنا، ثم توقّع ${L(liveInv.by)} تفويضكم.`)
          : tx("A client invited you to Sila as its customs broker. Register your brokerage here. Your client then signs your appointment.", "دعاكم أحد العملاء إلى صلة مخلّصاً جمركياً له. سجّلوا مكتبكم هنا، ثم يوقّع عميلكم تفويضكم.")}</p>}
        {LIVE && invite && invState === "bad" && <p className="mt-4 rounded-xl border border-line bg-white px-4 py-3 text-[13.5px] leading-relaxed">{tx("This invitation link is no longer valid: it was used, or a newer one was sent. Ask whoever invited you to send it again, or register below.", "رابط الدعوة هذا لم يعد صالحاً: استُخدم، أو أُرسل رابط أحدث. اطلبوا ممن دعاكم إرساله مجدداً، أو سجّلوا أدناه.")}</p>}
        {sent ? <Card className="mt-6 p-5 sm:p-6"><Done title={tx("Check your e-mail", "تحققوا من بريدكم")}><p className="mt-1 text-muted"><WithRefs text={tx(`Sila sent a link to ${f.personEmail}. Open it to confirm the address and sign in. Then you add these papers, which finish registering:`, `أرسلت صلة رابطاً إلى ${f.personEmail}. افتحوه لتأكيد العنوان وتسجيل الدخول، ثم أضيفوا هذه الأوراق لإكمال التسجيل:`)} /></p>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-[13px] text-fg">{needs.map((n) => <li key={n}>{n}</li>)}</ul></Done></Card> :
        <Card className="mt-6 space-y-6 p-5 sm:p-6">
          {!fixed && invState !== "loading" && (
            <section>
              <h2 className="text-[16px] font-semibold">{tx("What kind of company?", "ما نوع الشركة؟")}</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {choice("trading", Building2, tx("Trading company", "شركة تجارية"), tx("You import goods: open shipments, get your suppliers' documents, appoint a broker.", "تستوردون البضائع: افتحوا الشحنات واستلموا مستندات الموردين وفوّضوا مخلّصاً."))}
                {choice("broker", BriefcaseBusiness, tx("Customs brokerage", "مكتب تخليص جمركي"), tx("You clear goods for clients: files that fill themselves, and the declaration sheet.", "تخلّصون البضائع لعملائكم: ملفات تكتمل تلقائياً وورقة بيان جاهزة."))}
              </div>
            </section>
          )}

          {kind && <>
            <section>
              <h2 className="text-[16px] font-semibold">{tx("The company", "الشركة")}</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">{input("name", tx("Legal name, as on the commercial registration", "الاسم القانوني كما في السجل التجاري"))}</div>
                {input("cr", tx("Commercial registration number", "رقم السجل التجاري"), { ltr: true, placeholder: "CR 000000" })}
                {input("licence", kind === "broker" ? tx("Customs broker licence number", "رقم رخصة التخليص الجمركي") : tx("Import licence number", "رقم رخصة الاستيراد"), { ltr: true })}
                {kind === "trading" && input("customsCode", tx("Customs code, from registering with Kuwait Customs", "الكود الجمركي، من التسجيل لدى الجمارك"), { ltr: true })}
                {input("email", tx("Company e-mail", "بريد الشركة"), { ltr: true })}
                <div className="sm:col-span-2">{input("city", tx("Registered address, as on the commercial registration", "العنوان المسجّل كما في السجل التجاري"), { placeholder: tx("Block 2, Street 21, Building 14, Shuwaikh Industrial", "قطعة 2، شارع 21، مبنى 14، الشويخ الصناعية") })}</div>
              </div>
            </section>
            <section>
              <h2 className="text-[16px] font-semibold">{kind === "broker" ? tx("The licensed broker", "المخلّص المرخّص") : tx("Who signs for the company", "المفوض بالتوقيع")}</h2>
              <p className="mt-1 text-[13px] text-muted">{kind === "broker" ? tx("They approve declarations and run the team. Add colleagues from Team once you're in.", "يعتمد البيانات ويدير الفريق، ويمكنكم إضافة الزملاء من الفريق بعد الدخول.") : tx("They sign for the company and run the team. Add colleagues once you're in.", "يوقّع عن الشركة ويدير الفريق، ويمكنكم إضافة الزملاء بعد الدخول.")}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {input("person", tx("Full name", "الاسم الكامل"))}
                {input("role", tx("Role", "الصفة"), { placeholder: kind === "broker" ? tx("Licensed broker", "مخلّص مرخّص") : tx("General manager", "المدير العام") })}
                {input("personEmail", tx("E-mail", "البريد الإلكتروني"), { ltr: true })}
              </div>
            </section>
            {LIVE && <section>
              <h2 className="text-[16px] font-semibold">{tx("Your password", "كلمة المرور")}</h2>
              <p className="mt-1 text-[13px] text-muted">{tx(`For signing in as ${f.personEmail || "the person above"}. At least 12 characters.`, `للدخول باسم ${f.personEmail || "الشخص أعلاه"}. 12 حرفاً على الأقل.`)}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div><label htmlFor="r-pw" className={label}>{tx("Password", "كلمة المرور")}</label><PasswordField id="r-pw" auto="new-password" value={pw.a} onChange={(v) => setPw((x) => ({ ...x, a: v }))} /></div>
                <div><label htmlFor="r-pw2" className={label}>{tx("Again", "مرة أخرى")}</label><PasswordField id="r-pw2" auto="new-password" value={pw.b} onChange={(v) => setPw((x) => ({ ...x, b: v }))} /></div>
              </div>
            </section>}
            <section>
              <h2 className="text-[16px] font-semibold">{tx("Next: your company's papers", "التالي: أوراق شركتكم")}</h2>
              <p className="mt-1 text-[13px] text-muted">{LIVE ? tx("Once you've confirmed your e-mail and signed in, you add them before anything else. They stay on your account, and no shipment asks for them again.", "بعد تأكيد بريدكم وتسجيل الدخول تضيفونها قبل أي شيء آخر. تبقى في حسابكم ولا تطلبها أي شحنة مجدداً.") : tx("Straight after this, before anything else. They stay on your account, and no shipment asks for them again.", "مباشرة بعد هذه الخطوة وقبل أي شيء آخر. تبقى في حسابكم ولا تطلبها أي شحنة مجدداً.")}</p>
              <ul className="mt-3 list-disc space-y-1 ps-5 text-[13px] text-fg">{needs.map((n) => <li key={n}>{n}</li>)}</ul>
            </section>
            {LIVE && <Problem text={problem} />}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <button disabled={!ok || pending} onClick={LIVE ? submitLive : submit} className={btn.primary}>{tx("Register and start", "سجّلوا وابدأوا")}</button>
              {!ok && <p className="w-full text-[12.5px] text-warn">{tx(`Still needed: ${missing.join(", ")}.`, `ما زال مطلوباً: ${missing.join("، ")}.`)}</p>}
              <TermsLine act="register" className="w-full" />
            </div>
          </>}
        </Card>}
      </div>
    </main>
  );
}
