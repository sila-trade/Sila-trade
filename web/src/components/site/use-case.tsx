"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { FilmPlayer, FilmStill } from "@/components/site/film";
import { Crumb, CtaBand, Section, SitePage, useTx } from "@/components/site/shell";
import { btnLg, cx } from "@/components/ui";
import { FILMS, filmBySlug, filmHref, filmsFor, OLD_SLUGS, ROLE, type Film, type Role } from "@/lib/films";

/** The reading surface of the website pages: a shade lighter than the app's ice, like paper. */
const PAPER = "bg-[#f7f9fc]";

/** The chapter each film's card shows as its poster. */
const POSTER: Record<string, number> = { "import-to-release": 2, "customs-before-arrival": 0, "ebl-to-delivery": 1, "verify-a-document": 1 };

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

/** A film as a card: a still from it, its title and its one line. */
export function FilmCard({ film, className }: { film: Film; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <Link href={filmHref(film)} className={cx("group block", className)}>
      <div aria-hidden className="pointer-events-none relative h-[280px] overflow-hidden rounded-[18px] bg-[linear-gradient(160deg,#dfe9f6_0%,#eef3fa_55%,#f6f9fd_100%)] px-4 pt-5 sm:h-[300px] sm:px-6 sm:pt-6">
        <div className="mx-auto max-w-[520px] transition duration-500 group-hover:-translate-y-1"><FilmStill film={film} chapter={POSTER[film.slug] ?? 0} /></div>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,#eef3fa)]" />
        <span className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full bg-navy-900/85 px-3.5 py-2 text-[12.5px] font-medium text-white backdrop-blur sm:start-6">
          <Play className="size-3.5 fill-current" />{tx(`${film.chapters.length} steps`, `${film.chapters.length} خطوات`)}
        </span>
      </div>
      <h3 className="mt-5 text-[21px] font-semibold leading-snug tracking-[-0.015em] text-fg group-hover:underline">{L(film.title)}</h3>
      <p className="mt-2 text-body text-muted">{L(film.line)}</p>
    </Link>
  );
}

/** A film with its title, for a page section (solutions pages, the home page). */
export function FilmSection({ film, title, tone, more = true }: { film: Film; title?: string; tone?: "white"; more?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <Section tone={tone} title={title ?? L(film.title)} sub={L(film.line)}
      action={more ? <ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink> : undefined}>
      <FilmPlayer film={film} />
    </Section>
  );
}

/** On a solutions page: the workflow that matters most to that user, played. */
export function RoleCases({ role, tone }: { role: Role; tone?: "white" }) {
  return <FilmSection film={filmsFor(role)[0]} tone={tone} />;
}

/** Every film, as cards. */
export function UseCaseIndex() {
  const tx = useTx();
  return (
    <SitePage>
      <div className={PAPER}>
        <section className="mx-auto max-w-[1240px] px-5 pb-4 pt-10 sm:px-8 lg:pt-14">
          <Crumb here={tx("Use cases", "حالات الاستخدام")} />
          <div className="rise max-w-[48rem]">
            <h1 className="hx-1 text-fg">{tx("See it work", "شاهدها تعمل")}</h1>
            <p className="mt-5 text-lead text-muted">{tx("Four workflows, step by step, on the product's own screens.", "أربعة مسارات عمل، خطوة بخطوة، على شاشات المنصة نفسها.")}</p>
          </div>
        </section>
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-x-10 gap-y-14 px-5 pb-20 pt-10 sm:px-8 sm:pb-28 md:grid-cols-2">
          {FILMS.map((f) => <FilmCard key={f.slug} film={f} className="reveal" />)}
        </div>
      </div>
      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={tx("Tell us how your shipments move today, and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")} />
    </SitePage>
  );
}

/** An old use-case address: straight on to the film that replaced it. */
function Moved({ to }: { to: Film }) {
  const router = useRouter();
  const { L } = useT();
  useEffect(() => { router.replace(filmHref(to)); }, [router, to]);
  return <SitePage><div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8"><Link href={filmHref(to)} className="text-accent-text underline">{L(to.title)}</Link></div></SitePage>;
}

/** One film: its title and line, the film, who it is for, and the other films. */
export function UseCaseView({ slug }: { slug: string }) {
  const { L } = useT();
  const tx = useTx();
  const old = OLD_SLUGS[slug];
  const film = filmBySlug(old ?? slug)!;
  if (old) return <Moved to={film} />;
  const [lead, ...others] = film.roles;
  return (
    <SitePage>
      <div className={PAPER}>
        <section className="mx-auto max-w-[1240px] px-5 pb-14 pt-10 sm:px-8 lg:pb-20 lg:pt-14">
          <Crumb />
          <div className="rise max-w-[48rem]">
            <h1 className="hx-1 text-fg">{L(film.title)}</h1>
            <p className="mt-5 text-lead text-muted">{L(film.line)}</p>
          </div>
          <FilmPlayer film={film} className="rise mt-10 [animation-delay:120ms] lg:mt-14" />
          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-8">
            <Link href={contactFor(lead)} className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
            {[lead, ...others].map((r) => <ArrowLink key={r} href={ROLE[r].href}>{L(ROLE[r].for)}</ArrowLink>)}
          </div>
        </section>

        <section className="border-t border-line bg-white">
          <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-20">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <h2 className="hx-2 text-fg">{tx("More workflows", "مسارات أخرى")}</h2>
              <ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink>
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-3">
              {FILMS.filter((f) => f.slug !== film.slug).map((f) => <FilmCard key={f.slug} film={f} className="reveal" />)}
            </div>
          </div>
        </section>
      </div>
      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={tx("Tell us how your shipments move today, and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")}
        primary={{ href: contactFor(lead), label: tx("Talk to us", "تواصل معنا") }} secondary={{ href: "/verify/", label: tx("Verify a document", "تحقق من مستند") }} />
    </SitePage>
  );
}
