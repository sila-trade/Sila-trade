"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Photo } from "@/components/site/photo";
import {
  AgencyPreview, BankPreview, BriefPreview, ChecksPreview, CustomsPreview, DeclarationPreview, DeskPreview, EblPreview, FilePreview, PackagePreview,
  ReleasePreview, RequestPreview, ShipmentsPreview, VerifyPreview,
} from "@/components/site/previews";
import { Card, Crumb, CtaBand, Section, SitePage, useTx } from "@/components/site/shell";
import { btnLg, cx } from "@/components/ui";
import { caseBySlug, caseHref, casesFor, ROLE, ROLES, type PreviewKey, type Role, type UseCase } from "@/lib/use-cases";

/** The reading surface of the website pages: a shade lighter than the app's ice, like paper. */
const PAPER = "bg-[#f7f9fc]";

const PREVIEW: Record<PreviewKey, () => React.ReactNode> = {
  file: () => <FilePreview size="lg" />,
  checks: () => <ChecksPreview size="lg" />,
  request: () => <RequestPreview size="lg" />,
  "shipments-forwarder": () => <ShipmentsPreview view="forwarder" size="lg" />,
  desk: () => <DeskPreview size="lg" />,
  declaration: () => <DeclarationPreview size="lg" />,
  customs: () => <CustomsPreview size="lg" />,
  brief: () => <BriefPreview size="lg" />,
  verify: () => <VerifyPreview size="lg" />,
  release: () => <ReleasePreview size="lg" />,
  package: () => <PackagePreview size="lg" />,
  credit: () => <BankPreview view="credit" size="lg" />,
  collection: () => <BankPreview view="collection" size="lg" />,
  bankset: () => <BankPreview view="set" size="lg" />,
  ebl: () => <EblPreview state="surrendered" size="lg" />,
  agency: () => <AgencyPreview size="lg" />,
};

/** The contact topic for a user: the last part of its solutions page. */
const contactFor = (r: Role) => `/contact/#${ROLE[r].href.split("/").filter(Boolean).pop()}`;

/** A text link with an arrow, as on the home page. */
export function ArrowLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cx("group inline-flex items-center gap-1.5 self-start border-b border-fg/25 pb-0.5 text-small font-medium text-fg transition hover:border-fg", className)}>
      {children}<ArrowRight className="size-3.5 transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
    </Link>
  );
}

/** One use case as a title, its sentence and a link. */
function CaseItem({ u, className }: { u: UseCase; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <article className={cx("flex flex-col", className)}>
      <h3 className="text-[21px] font-semibold leading-snug tracking-[-0.015em] text-fg"><Link href={caseHref(u)} className="hover:underline">{L(u.title)}</Link></h3>
      <p className="mt-2.5 text-body text-muted">{L(u.line)}</p>
      <ArrowLink href={caseHref(u)} className="mt-4">{tx("Learn more", "اعرف المزيد")}</ArrowLink>
    </article>
  );
}

/** Users and their use cases as photo cards, for the home page: the user's photograph and name, and its use cases as links. */
export function RoleGrid() {
  const { L } = useT();
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
      {ROLES.map((r) => (
        <article key={r} className="reveal flex flex-col">
          <Link href={`/use-cases/#${r}`} className="group block overflow-hidden rounded-[14px]" tabIndex={-1} aria-hidden>
            <Photo name={ROLE[r].photo} alt="" sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw" className="block aspect-[4/3]" imgClassName="transition duration-700 group-hover:scale-[1.04]" />
          </Link>
          <h3 className="mt-6 text-[21px] font-semibold leading-snug tracking-[-0.015em] text-fg">{L(ROLE[r].name)}</h3>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {casesFor(r).map((u) => (
              <li key={u.slug}>
                <Link href={caseHref(u)} className="group flex min-h-11 items-center justify-between gap-3 py-2.5 text-body text-fg/80 hover:text-fg">
                  {L(u.title)}<ArrowRight className="size-4 shrink-0 text-faint transition group-hover:text-fg rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

/** A user's use cases, for the end of its solutions page. */
export function RoleCases({ role }: { role: Role }) {
  const { L } = useT();
  const tx = useTx();
  const items = casesFor(role);
  if (!items.length) return null;
  return (
    <Section title={tx("Use cases", "حالات الاستخدام")} action={<ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink>}>
      <div className={cx("grid gap-4", items.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {items.map((u) => <Card key={u.slug} href={caseHref(u)} icon={u.icon} title={L(u.title)}>{L(u.line)}</Card>)}
      </div>
    </Section>
  );
}

/** One use case: what it is beside the product, then its three points side by side, then related use cases. */
export function UseCaseView({ slug }: { slug: string }) {
  const { L } = useT();
  const tx = useTx();
  const u = caseBySlug(slug)!;
  const [lead, ...others] = u.roles;
  return (
    <SitePage>
      <div className={PAPER}>
        <section className="mx-auto max-w-[1240px] px-5 pb-16 pt-10 sm:px-8 lg:pb-20 lg:pt-14">
          <Crumb />
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
            <div className="rise max-w-2xl">
              <h1 className="hx-1 text-fg">{L(u.headline)}</h1>
              <p className="mt-5 text-lead text-muted">{L(u.intro)}</p>
              <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
                <Link href={contactFor(lead)} className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
                <Link href={ROLE[lead].href} className={btnLg.secondary}>{L(ROLE[lead].for)}</Link>
              </div>
              {others.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                  {others.map((r) => <ArrowLink key={r} href={ROLE[r].href}>{L(ROLE[r].for)}</ArrowLink>)}
                </div>
              )}
            </div>
            <div className="rise min-w-0 [animation-delay:120ms]">{PREVIEW[u.preview]()}</div>
          </div>
        </section>

        <section className="border-t border-line bg-white">
          <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-x-10 gap-y-12 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-3">
            {u.points.map(([t, p]) => (
              <div key={t.en} className="reveal border-t border-fg/15 pt-5">
                <h2 className="text-[21px] font-semibold leading-snug tracking-[-0.015em] text-fg">{L(t)}</h2>
                <p className="mt-3 text-body text-muted">{L(p)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-20">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <h2 className="hx-2 text-fg">{tx("Related use cases", "حالات استخدام ذات صلة")}</h2>
              <ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink>
            </div>
            <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
              {u.related.map((s) => caseBySlug(s)!).map((r) => <CaseItem key={r.slug} u={r} className="reveal border-t border-fg/15 pt-6" />)}
            </div>
          </div>
        </section>
      </div>

      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={tx("Tell us how your shipments move today, and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")}
        primary={{ href: contactFor(lead), label: tx("Talk to us", "تواصل معنا") }} secondary={{ href: "/verify/", label: tx("Verify a document", "تحقق من مستند") }} />
    </SitePage>
  );
}

/** Every use case, by user: the user's photograph beside its use cases. */
export function UseCaseIndex() {
  const { L } = useT();
  const tx = useTx();
  return (
    <SitePage>
      <div className={PAPER}>
        <section className="mx-auto max-w-[1240px] px-5 pb-4 pt-10 sm:px-8 lg:pt-14">
          <Crumb here={tx("Use cases", "حالات الاستخدام")} />
          <div className="rise max-w-[48rem]">
            <h1 className="hx-1 text-fg">{tx("Use cases", "حالات الاستخدام")}</h1>
            <p className="mt-5 text-lead text-muted">
              {tx("Everyone on a shipment works from the same file: the importer and its suppliers, the forwarder and the shipping agent, the customs broker and the customs authority. Each uses it for a different job.",
                "يعمل كل أطراف الشحنة من الملف نفسه: المستورد ومورّدوه، ووكيل الشحن والوكيل الملاحي، والمخلّص الجمركي والجهة الجمركية. ويستخدمه كل منهم لمهمة مختلفة.")}
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-12 sm:px-8 sm:pb-28">
          {ROLES.map((r) => (
            <section key={r} id={r} className="reveal grid scroll-mt-24 grid-cols-1 gap-8 border-t border-line pt-12 [&+section]:mt-16 lg:grid-cols-[5fr_7fr] lg:gap-14">
              <Photo name={ROLE[r].photo} alt={L(ROLE[r].alt)} sizes="(min-width: 1024px) 480px, 92vw" className="block aspect-[4/3] self-start overflow-hidden rounded-[18px]" />
              <div>
                <h2 className="hx-2 text-fg">{L(ROLE[r].name)}</h2>
                <div className="mt-8 space-y-10">
                  {casesFor(r).map((u) => <CaseItem key={u.slug} u={u} />)}
                </div>
                <ArrowLink href={ROLE[r].href} className="mt-10">{L(ROLE[r].for)}</ArrowLink>
              </div>
            </section>
          ))}
        </div>
      </div>
      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={tx("Tell us how your shipments move today, and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")} />
    </SitePage>
  );
}
