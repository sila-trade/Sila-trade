"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Photo } from "@/components/site/photo";
import {
  CustomsPreview, DeclarationPreview, DeskPreview, EblPreview, FilePreview, RequestPreview, ShareLogPreview, ShipmentsPreview, VerifyPreview,
} from "@/components/site/previews";
import { CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { btnLg, cx } from "@/components/ui";
import { PRICING } from "@/lib/site";
import { ROLE, USE_CASES, caseBySlug, caseHref, type PreviewKey, type Role, type UseCase } from "@/lib/use-cases";

const PREVIEW: Record<PreviewKey, () => React.ReactNode> = {
  file: () => <FilePreview size="lg" />,
  ebl: () => <EblPreview state="surrendered" size="lg" />,
  request: () => <RequestPreview size="lg" />,
  "shipments-forwarder": () => <ShipmentsPreview view="forwarder" size="lg" />,
  "customs-nuwaiseeb": () => <CustomsPreview post="nuwaiseeb" size="lg" />,
  "customs-shuwaikh": () => <CustomsPreview post="shuwaikh" size="lg" />,
  desk: () => <DeskPreview size="lg" />,
  declaration: () => <DeclarationPreview size="lg" />,
  sharelog: () => <ShareLogPreview size="lg" />,
  verify: () => <VerifyPreview size="lg" />,
};

/** The contact topic for a role: the last part of its solutions page. */
const contactFor = (r: Role) => `/contact/#${ROLE[r].href.split("/").filter(Boolean).pop()}`;

/** A text link with an arrow, as on the home page. */
export function ArrowLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cx("group inline-flex items-center gap-1.5 self-start border-b border-fg/25 pb-0.5 text-small font-medium text-fg transition hover:border-fg", className)}>
      {children}<ArrowRight className="size-3.5 transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
    </Link>
  );
}

/** A use case as a photo card: the photograph, its title, two sentences and a link. */
export function CaseCard({ u, className }: { u: UseCase; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const href = caseHref(u);
  return (
    <article className={cx("reveal flex flex-col", className)}>
      <Link href={href} className="group block overflow-hidden rounded-[14px]" tabIndex={-1} aria-hidden>
        <Photo name={u.photo} alt="" sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw" className="block aspect-[4/3]" imgClassName="transition duration-700 group-hover:scale-[1.04]" />
      </Link>
      <h3 className="mt-6 text-[21px] font-semibold leading-snug tracking-[-0.015em] text-fg"><Link href={href} className="hover:underline">{L(u.title)}</Link></h3>
      <p className="mt-3 text-body text-muted">{L(u.short)}</p>
      <ArrowLink href={href} className="mt-5">{tx("See it step by step", "شاهدها خطوة بخطوة")}</ArrowLink>
    </article>
  );
}

/** The first use case large, beside its text; for the top of a list of use cases. */
export function CaseFeature({ u }: { u: UseCase }) {
  const { L } = useT();
  const tx = useTx();
  const href = caseHref(u);
  return (
    <article className="reveal grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
      <Link href={href} className="group block overflow-hidden rounded-[18px]" tabIndex={-1} aria-hidden>
        <Photo name={u.photo} alt="" sizes="(min-width: 1024px) 700px, 92vw" className="block aspect-[4/3] sm:aspect-[16/10]" imgClassName="transition duration-700 group-hover:scale-[1.03]" />
      </Link>
      <div className="flex flex-col">
        <h3 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-fg sm:text-[32px]"><Link href={href} className="hover:underline">{L(u.title)}</Link></h3>
        <p className="story-p mt-4 text-muted">{L(u.short)}</p>
        <ArrowLink href={href} className="mt-6">{tx("See it step by step", "شاهدها خطوة بخطوة")}</ArrowLink>
      </div>
    </article>
  );
}

/** The use cases told from one role's side, for the end of its solutions page. */
export function RoleCases({ role }: { role: Role }) {
  const tx = useTx();
  const items = USE_CASES.filter((u) => u.role === role);
  if (!items.length) return null;
  return (
    <Section title={items.length === 1 ? tx("Use case", "حالة استخدام") : tx("Use cases", "حالات الاستخدام")}
      sub={tx("A real shipment, step by step, from your side of the file.", "شحنة حقيقية خطوة بخطوة، من جهتك في الملف.")}
      action={<ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink>}>
      <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
        {items.map((u) => <CaseCard key={u.slug} u={u} />)}
      </div>
    </Section>
  );
}

/** One use case: who, what and where; how it goes today; how it runs on Sila, step by step; what changes. */
export function UseCaseView({ slug }: { slug: string }) {
  const { L } = useT();
  const tx = useTx();
  const u = caseBySlug(slug)!;
  const role = ROLE[u.role];
  const i = USE_CASES.indexOf(u);
  const more = [1, 2, 3].map((k) => USE_CASES[(i + k) % USE_CASES.length]);

  return (
    <SitePage>
      <PageHero title={L(u.title)} sub={L(u.lead)}
        actions={<>
          <Link href={contactFor(u.role)} className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href={role.href} className={btnLg.secondary}>{L(role.for)}</Link>
        </>}
        visual={
          <dl className="grid grid-cols-1 gap-x-8 border-t border-line sm:grid-cols-2 lg:mt-2">
            {u.facts.map(([k, v]) => (
              <div key={k.en} className="border-b border-line py-4">
                <dt className="text-caption text-muted">{L(k)}</dt>
                <dd className="mt-1 text-small font-medium text-fg">{L(v)}</dd>
              </div>
            ))}
          </dl>
        } />

      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Photo name={u.photo} alt={L(u.alt)} eager sizes="(min-width: 1240px) 1180px, 92vw" className="block aspect-[4/3] overflow-hidden rounded-[18px] sm:aspect-[16/9] lg:aspect-[21/9]" />
      </div>

      <Section title={tx("How it goes today", "كيف تجري اليوم")}>
        <ul className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-3">
          {u.today.map((t) => <li key={t.en} className="border-t border-fg/15 pt-5 text-body text-muted">{L(t)}</li>)}
        </ul>
      </Section>

      <Section tone="white" title={tx("How it runs on Sila", "كيف تجري في صلة")}
        sub={tx("Step by step, on one shared file.", "خطوة بخطوة، في ملف مشترك واحد.")}>
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:gap-16">
          <ol className="relative ps-8">
            <span aria-hidden className="absolute bottom-3 start-[5px] top-2.5 w-px bg-[rgb(6_18_42/0.14)]" />
            {u.steps.map((s, n) => (
              <li key={n} className="relative pb-10 last:pb-0">
                <span aria-hidden className="absolute -start-8 top-[0.4em] size-[11px] rounded-full border border-sea-600 bg-white" />
                <div className="text-caption text-muted">{L(s.when)} · {L(s.who)}</div>
                <h3 className="mt-1 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-fg">{L(s.title)}</h3>
                <p className="mt-2 text-body text-muted">{L(s.body)}</p>
              </li>
            ))}
          </ol>
          <div className="min-w-0">
            <div className="space-y-8 lg:sticky lg:top-24">
              {u.previews.map((p) => <div key={p}>{PREVIEW[p]()}</div>)}
            </div>
          </div>
        </div>
      </Section>

      <Section title={tx("What changes", "ما الذي يتغير")}
        action={<ArrowLink href={role.href}>{L(role.for)}</ArrowLink>}>
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-3">
          {u.outcomes.map(([t, d]) => (
            <div key={t.en} className="border-t border-fg/15 pt-5">
              <h3 className="text-[21px] font-semibold leading-snug tracking-[-0.015em] text-fg">{L(t)}</h3>
              <p className="mt-3 text-body text-muted">{L(d)}</p>
            </div>
          ))}
        </div>
      </Section>

      <section className="border-t border-line bg-[#f7f9fc]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 className="hx-2 text-fg">{tx("More use cases", "حالات استخدام أخرى")}</h2>
            <ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink>
          </div>
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
            {more.map((m, k) => <CaseCard key={m.slug} u={m} className={cx(k === 2 && "sm:max-lg:hidden")} />)}
          </div>
        </div>
      </section>

      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={L(PRICING)}
        primary={{ href: contactFor(u.role), label: tx("Talk to us", "تواصل معنا") }} secondary={{ href: "/verify/", label: tx("Verify a document", "تحقق من مستند") }} />
    </SitePage>
  );
}

/** Every use case: the first large, the rest as photo cards. */
export function UseCaseIndex() {
  const tx = useTx();
  const [first, ...rest] = USE_CASES;
  return (
    <SitePage>
      <PageHero title={tx("Use cases", "حالات الاستخدام")}
        sub={tx("Seven shipments, each told from one side of the file: who does what, day by day, and what changes for them. By sea, air and land.",
          "سبع شحنات، كل منها من جهة واحدة في الملف: من يفعل ماذا، يوماً بيوم، وما الذي يتغير بالنسبة له. بحراً وجواً وبراً.")} />
      <section>
        <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-4 sm:px-8 sm:pb-28">
          <CaseFeature u={first} />
          <div className="mt-20 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:mt-24 lg:grid-cols-3 lg:gap-x-10">
            {rest.map((u) => <CaseCard key={u.slug} u={u} />)}
          </div>
        </div>
      </section>
      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={tx("Every party on the shipment works from the same file. Tell us which side you're on.", "تعمل كل أطراف الشحنة من الملف نفسه. أخبرنا من أي جهة أنت.")} />
    </SitePage>
  );
}
