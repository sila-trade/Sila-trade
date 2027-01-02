"use client";
import Link from "next/link";
import { Children, createElement, Fragment, isValidElement, type ButtonHTMLAttributes, type ReactNode, type SelectHTMLAttributes, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Archive, BarChart3, Building2, CalendarClock, FilePlus2, Files, House, Inbox, LayoutDashboard, type LucideIcon,
  ArrowLeft, ChevronDown, MessageSquareText, Package, Send, ShieldCheck, Users, X,
} from "lucide-react";
import type { Tone } from "@/lib/labels";
import type { Bi } from "@/lib/i18n";
import { useT } from "./i18n-provider";
import { UI } from "@/lib/sila/ui-words";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

const TONES: Record<Tone, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  info: "bg-info-soft text-info",
  mark: "bg-mark-soft text-mark",
  neutral: "bg-surface-2 text-muted",
};

export function Badge({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[12px] font-medium", TONES[tone], className)}>
      {children}
    </span>
  );
}

/** Line icons by semantic name, so call sites say what a thing is, not which glyph it uses. */
export const ICON: Record<string, LucideIcon> = {
  compass: House, overview: LayoutDashboard, queue: Package, drafts: FilePlus2, documents: Files, archive: Archive,
  contacts: Users, company: Building2, tenants: Building2, inbox: MessageSquareText, verify: ShieldCheck,
  filings: CalendarClock, stats: BarChart3, sent: Send, health: BarChart3,
};
export const iconOf = (name: string): LucideIcon => ICON[name] ?? Inbox;

export function Card({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <div id={id} className={cx("glass min-w-0 rounded-xl shadow-[0_1px_2px_rgb(6_18_42/0.05),0_8px_24px_-18px_rgb(6_18_42/0.2)]", className)}>{children}</div>;
}

/**
 * Details on demand: a summary stays on screen and the rest opens with one press ("Show all 6 checks"). Long lists,
 * evidence and legal references go behind it, so a card leads with what matters.
 */
export function More({ show, hide, children, className }: { show: React.ReactNode; hide: React.ReactNode; children: React.ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && children}
      <button type="button" onClick={onePress(() => setOpen(!open))} aria-expanded={open} className={cx(tap, "gap-1 text-[12.5px] font-medium text-accent-text hover:underline", className)}>
        {open ? hide : show}<ChevronDown className={cx("size-3.5 transition", open && "rotate-180")} />
      </button>
    </>
  );
}

/** An on/off setting, named by `label` (the text beside it says what it does). */
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (on: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cx(reach, "inline-flex h-5 w-9 shrink-0 items-center rounded-full transition disabled:opacity-50", checked ? "bg-accent" : "bg-line-strong")}>
      <span className={cx("inline-block size-4 rounded-full bg-white shadow-sm transition-transform", checked ? "translate-x-[18px] rtl:-translate-x-[18px]" : "translate-x-0.5 rtl:-translate-x-0.5")} />
    </button>
  );
}

/** A card's head: its title, count, one line and action. Without a title (`title` undefined) where the page's own title
 * already names the card, its line and action alone: a block never repeats its page's title (audit r2 FF-104). */
export function CardHeader({ title, action, sub, count }: { title?: React.ReactNode; action?: React.ReactNode; sub?: React.ReactNode; count?: number }) {
  if (title === undefined) return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-line px-5 py-3.5">
      {sub && <p className="min-w-0 flex-1 basis-40 text-[12.5px] leading-relaxed text-muted">{sub}</p>}
      {action}
    </div>
  );
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-line px-5 py-3.5">
      {/* (on a phone an action beside a long line drops below it, instead of squeezing it into a column) */}
      <div className="min-w-0 flex-1 basis-40">
        {/* (the count kept apart: after a name in Latin letters on an Arabic page it would join the name; the gap on a span
            that keeps the page's direction, as a bare number's own runs left to right and would put it on the far side) */}
        <h2 className="text-[15px] font-semibold text-fg">{title}{count !== undefined && <span className="ms-2"><bdi className="font-normal tabular-nums text-faint">{count}</bdi></span>}</h2>
        {sub && <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, sub, actions, crumb }: { title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode; crumb?: React.ReactNode }) {
  return (
    <div className="rise mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {crumb && <div className="mb-1 text-[13px] text-muted">{crumb}</div>}
        <h1 className="title text-[22px] text-fg sm:text-[26px]">{title}</h1>
        {sub && <p className="mt-1.5 max-w-3xl text-[14px] leading-relaxed text-muted">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const TONE_TEXT: Record<Tone, string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", info: "text-info", mark: "text-mark", neutral: "text-muted" };

export function Stat({ label, value, hint, tone, href }: { label: React.ReactNode; value: React.ReactNode; hint?: React.ReactNode; tone?: Tone; href?: string }) {
  const body = (
    <>
      <div className="text-[13px] font-medium text-muted">{label}</div>
      <div className="title mt-1.5 text-[26px] tabular-nums text-fg sm:text-[28px]">{value}</div>
      {hint && <div className={cx("mt-1 text-[12.5px]", tone ? TONE_TEXT[tone] : "text-muted")}>{hint}</div>}
    </>
  );
  // with somewhere to go: the whole card opens the list it counts
  return href
    ? <Card className="transition hover:border-line-strong"><Link href={href} className="block rounded-[inherit] p-4 sm:p-5">{body}</Link></Card>
    : <Card className="p-4 sm:p-5">{body}</Card>;
}

// (44 px tall on a touch screen, as `tap`: every button at once, audit 4 PS-11; and never on paper, where it does nothing:
// a printed file or declaration sheet carried "Mark as released", "Close this file" and the rest, audit r2 FF-116)
const base = "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:opacity-45 pointer-coarse:min-h-11 print:hidden";
export const btn = {
  primary: cx(base, "bg-accent text-accent-fg shadow-[0_1px_2px_rgb(6_18_42/0.2)] hover:bg-accent-hover"),
  secondary: cx(base, "border border-line-strong bg-surface-solid text-fg hover:bg-ice-50"),
  ghost: cx(base, "px-3 text-muted hover:bg-surface-2 hover:text-fg"),
  danger: cx(base, "border border-bad/30 bg-bad-soft text-bad hover:border-bad/60"),
  ok: cx(base, "bg-ok text-white hover:opacity-90"),
};

/**
 * A button that can wait. Given what it waits for (`wait`: a sentence, or the fields still needed, stillNeededWords), it
 * can't be pressed and says so under itself, tied to it for a screen reader; `busy`: pressed and at work, which its own
 * label shows. A button never waits without saying for what: a disabled button is this one, or busy, or a page's own
 * stop (check-facts.mjs silent-disabled; the eBL's issue button waited for the day on board saying nothing, run C20,
 * N245). The layout's classes (a grid's span, a margin, full width) go to the pair, the rest to the button.
 */
export function Btn({ wait, busy, ask, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { wait?: Bi | string | false | null; busy?: boolean; ask?: boolean }) {
  const id = useId();
  const { L } = useT();
  // (`ask`: a box's own send button, whose one wait is the box being empty: it stays pressable and says what it waits for
  // when pressed, rather than a note under every empty box; a message thread, a reply, a suggestion)
  const [asked, setAsked] = useState(false);
  if (ask && !wait && asked) setAsked(false);
  const off = !!wait || !!busy || !!rest.disabled;
  // (a button and what it waits for are no part of a printout, whatever its look: FF-116)
  className = cx(className, "print:hidden");
  if (!wait) return <button {...rest} disabled={off} className={className} />;
  if (ask && !busy) return (
    <span className={cx("inline-flex max-w-full flex-col gap-1 print:hidden")}>
      <button {...rest} aria-disabled aria-describedby={asked ? id : undefined} onClick={(e) => { e.preventDefault(); setAsked(true); }} className={className} />
      {asked && <span id={id} role="status" className="text-[12px] leading-snug text-muted">{typeof wait === "string" ? wait : L(wait)}</span>}
    </span>
  );
  const cls = (className ?? "").split(/\s+/), pair = (c: string) => /^(?:[a-z]+:)?(?:col-span|row-span|m[tbsexy]?-|w-full|self-|justify-self|order-|ms-auto|me-auto|flex-1|flex-none|grow|shrink|basis-)/.test(c);
  return (
    <span className={cx("inline-flex max-w-full flex-col gap-1 print:hidden", cls.filter(pair).join(" "))}>
      <button {...rest} disabled aria-describedby={id} className={cls.filter((c) => !pair(c)).join(" ")} />
      <span id={id} className="text-[12px] leading-snug text-muted">{typeof wait === "string" ? wait : L(wait)}</span>
    </span>
  );
}

/** A word that acts on its own, not inside a sentence (a company's name, a law, "Change", "See the goods"): a target 24 px
 * tall, 44 px on a touch screen, with the room taken in the layout so that words stacked close don't overlap (WCAG 2.2
 * SC 2.5.8; audit SCR-014). Words inside a sentence are exempt and keep the sentence's line. */
export const tap = "inline-flex min-h-6 items-center pointer-coarse:min-h-11";
/** A row's action as a word (Edit, Suspend, People): a finger's height on a touch screen, gone on paper (round 2, M10:
 * the admin's rows had 19 px words side by side on a phone). */
export const act = "inline-flex min-h-6 items-center font-medium pointer-coarse:min-h-11 print:hidden";
/** A control that is only an icon (close, menu, notifications, back): at least 44 px each way on a touch screen, as a
 * button (audit 4 PS-11: the header's were 34 to 40 px). */
export const iconTap = "pointer-coarse:min-h-11 pointer-coarse:min-w-11 print:hidden";
/** One of a few choices, drawn as a card (who the supplier is, how a file is paid, which way it goes): the one chosen
 * ringed; a control, so not on paper (round 2, M10: three screens drew their own). */
export const choice = (on: boolean) => cx("rounded-xl border px-4 py-3 text-start text-[13.5px] transition pointer-coarse:min-h-11 print:hidden",
  on ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(6_18_42/0.35)] ring-2 ring-sea-400/20" : "border-line bg-surface-solid/60 hover:border-line-strong");
/** A small control whose box keeps its size in a dense line (a chip's ×, a pager's arrow, a copy button beside its
 * value, a switch): its reach, not its box, is 44 px each way on a touch screen, centred on it, as the "?" of a term's
 * help has (explain.tsx; audit r2 FC-104: 22 to 36 px boxes on the declaration sheet, the pager, the sharing switch).
 * Not for a positioned control (absolute or fixed), which is sized by its place. */
export const reach = "relative print:hidden pointer-coarse:after:absolute pointer-coarse:after:left-1/2 pointer-coarse:after:top-1/2 pointer-coarse:after:size-11 pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:content-['']";

/** Larger buttons for the public site's heroes and calls to action (44px+ tap targets on phones). */
const baseLg = "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-[15px] font-medium transition max-sm:h-11 max-sm:rounded-[10px] max-sm:px-[18px] max-sm:py-0 print:hidden";
export const btnLg = {
  primary: cx(baseLg, "bg-accent text-accent-fg shadow-[0_1px_2px_rgb(6_18_42/0.2)] hover:bg-accent-hover"),
  secondary: cx(baseLg, "border border-line-strong bg-surface-solid text-fg hover:bg-ice-50"),
};

// (44 px tall on a touch screen, as every button: audit r2 FD-122, every text field was 42)
export const field = "pointer-coarse:min-h-11 block w-full rounded-lg border border-line-strong bg-surface-solid px-3 py-2 text-[13.5px] max-sm:text-[16px] text-fg outline-none transition placeholder:text-faint focus:border-accent focus:ring-4 focus:ring-accent/15";
export const label = "mb-1.5 block text-[12px] font-medium text-muted";

/**
 * A label and its value, as a row of a <dl>: side by side while both fit, the value under its label when they don't (a
 * long label or value on a phone), never a value squeezed a word wide beside its label, nor a row wider than its card
 * (audit r2 FF-114: the filing package's values broke inside words at 390 px; FD-110: a customs card's row ran 18 px out
 * of the page). Every label-and-value row of the screens is this one (server/test/rows-shrink.test.ts).
 */
export function Pair({ label, children, className, labelClass, valueClass }: { label: React.ReactNode; children?: React.ReactNode; className?: string; labelClass?: string; valueClass?: string }) {
  return (
    <div className={cx("flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5", className)}>
      <dt className={cx("min-w-0 text-muted", labelClass)}>{label}</dt>
      <dd className={cx("ms-auto min-w-0 max-w-full break-words text-end", valueClass)}>{children}</dd>
    </div>
  );
}

/**
 * A box that scrolls on its own (a wide table, a document beside its details): a keyboard reaches it (it takes focus, so
 * the arrow keys scroll it) and a screen reader names it, by the words of what it holds (`label`) or by its heading's id
 * (`labelledBy`) (WCAG 2.2 SC 2.1.1; axe scrollable-region-focusable: audit r2 FC-106, the filing package's tables and the
 * document viewer's panels). A box that scrolls and holds no control of its own is this one
 * (server/test/scroll-regions.test.ts).
 */
export function Scroll({ label, labelledBy, className, children, ref, ...rest }: { label?: string; labelledBy?: string; className?: string; children: React.ReactNode; ref?: React.Ref<HTMLDivElement> } & Omit<React.HTMLAttributes<HTMLDivElement>, "role" | "tabIndex">) {
  return <div {...rest} ref={ref} tabIndex={0} role="region" aria-label={label} aria-labelledby={labelledBy} className={cx("outline-none focus-visible:ring-2 focus-visible:ring-accent/40", className)}>{children}</div>;
}

export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={cx("px-4 py-2.5 text-start text-[12.5px] font-medium text-muted", className)}>{children}</th>;
}
export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cx("px-4 py-3.5 align-middle text-[13.5px]", className)}>{children}</td>;
}

/** A country's flag. Isolated from its line: its letters (regional indicators) are strong left-to-right characters, and
 * a cut line (`.truncate`, unicode-bidi: plaintext) takes its direction from its first strong character, so a flag first
 * on an Arabic line laid it out left to right and cut it at its start (audit r2 FF-102: customs' arrivals, "…ميكا
 * ليفانتي"). An isolate is skipped, and the line's own text decides. */
export function Flag({ cc }: { cc: string }) {
  const f = cc.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
  return <span aria-hidden className="text-base leading-none [unicode-bidi:isolate]">{f}</span>;
}

/** A tab with nothing in it: no count, so the tabs with something to see lead (audit FL-01: six
 * tabs at 0 drawn as loud as full ones on an empty desk). Still a tab: a person may open it. */
const quiet = (t: { count?: number }) => t.count === 0;

/** Tabs that filter a list (shipments by stage, documents sent or received): the same underlined look as a view's TabBar, in place rather than sticky. */
export function Tabs<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: { value: T; label: React.ReactNode; count?: number }[]; label?: string }) {
  // the tab shown is in sight, on a phone too where the row scrolls (a list that opens on its archive): the row scrolls
  // sideways to it, the page doesn't move
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = row.current, el = r?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!r || !el) return;
    const a = el.getBoundingClientRect(), b = r.getBoundingClientRect();
    if (a.left < b.left) r.scrollBy({ left: a.left - b.left - 8 });
    else if (a.right > b.right) r.scrollBy({ left: a.right - b.right + 8 });
  }, [value]);
  return (
    <div className="border-b border-line">
      <div ref={row} role="tablist" aria-label={label} className="scroll-row -mb-px flex gap-1 overflow-x-auto">
        {items.map((it) => (
          <button key={it.value} role="tab" aria-selected={value === it.value} onClick={() => onChange(it.value)}
            className={cx("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[13.5px] font-medium transition pointer-coarse:min-h-11",
              value === it.value ? "border-navy-800 text-fg" : "border-transparent text-muted hover:text-fg")}>
            {it.label}
            {it.count !== undefined && !quiet(it) && <span className="min-w-5 rounded-full bg-surface-2 px-1.5 text-center text-[12px] font-semibold tabular-nums text-muted">{it.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * The tab a view is on, kept in the address (#tab) so a link, a notification or the back button opens it. Until one is
 * picked it shows `start` (or the first tab), which can depend on data that arrives after the first render. `go` also
 * brings the tab bar back into view when the page was scrolled past it.
 */
export function useHashTab<T extends string>(tabs: readonly T[], start?: T) {
  const [picked, setPicked] = useState<string | undefined>(() => (typeof window === "undefined" ? undefined : window.location.hash.slice(1) || undefined));
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => setPicked(window.location.hash.slice(1) || undefined);
    // a link inside the app renders the page before the address carries its #tab; read it again once mounted
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const tab = picked && (tabs as readonly string[]).includes(picked) ? (picked as T) : start ?? tabs[0];
  const go = (t: T) => {
    setPicked(t);
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${t}`);
    const top = bar.current ? bar.current.getBoundingClientRect().top + window.scrollY - 61 : 0;
    if (window.scrollY > top) window.scrollTo({ top });
  };
  return { tab, go, bar };
}

/**
 * Underlined tabs across the top of a view (a file, the broker's clients, customs posts). Sticks under the app's
 * top bar and scrolls sideways on phones. Counts can carry a tone for what needs attention.
 */
export function TabBar<T extends string>({ label, value, onChange, items, barRef, back }: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  items: { value: T; label: React.ReactNode; count?: number; tone?: "warn" | "bad" | "mark" }[];
  barRef?: React.Ref<HTMLDivElement>;
  /** the list the view was opened from: on a phone, a way back that stays on screen as the view scrolls */
  back?: { href: string; label: string };
}) {
  const row = useRef<HTMLDivElement>(null);
  const { lang } = useT();
  // the row scrolls sideways on phones: bring the chosen tab into view when it changes (or a link opened it), and again
  // when the tabs change width (the Arabic font arriving, a count appearing)
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const bring = () => {
      const tab = el.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab) return;
      const r = el.getBoundingClientRect(), t = tab.getBoundingClientRect();
      if (t.left < r.left) el.scrollLeft -= r.left - t.left + 16;
      else if (t.right > r.right) el.scrollLeft += t.right - r.right + 16;
    };
    bring();
    const ro = new ResizeObserver(bring);
    for (const c of Array.from(el.children)) ro.observe(c);
    return () => ro.disconnect();
  }, [value, lang]);
  return (
    <div ref={barRef} className="sticky top-[61px] z-10 -mx-4 mb-6 flex items-stretch border-b border-line bg-bg/92 px-4 backdrop-blur-xl sm:-mx-8 sm:px-8 print:hidden">
      {back && <Link href={back.href} aria-label={back.label} title={back.label} className="-ms-2 me-1 flex shrink-0 items-center rounded-lg px-2 text-muted hover:text-fg lg:hidden"><ArrowLeft className="size-5 rtl:-scale-x-100" /></Link>}
      <div ref={row} role="tablist" aria-label={label} className="scroll-row -mb-px flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {items.map((t) => (
          <button key={t.value} role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)}
            className={cx("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-[13.5px] font-medium transition pointer-coarse:min-h-11",
              value === t.value ? "border-navy-800 text-fg" : "border-transparent text-muted hover:text-fg")}>
            {t.label}
            {t.count !== undefined && !quiet(t) && <span className={cx("min-w-5 rounded-full px-1.5 text-center text-[12px] font-semibold tabular-nums",
              t.tone === "bad" ? "bg-bad-soft text-bad" : t.tone === "warn" ? "bg-warn-soft text-warn" : t.tone === "mark" ? "bg-mark-soft text-mark" : "bg-surface-2 text-muted")}>{t.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Escape closes what is open on top of the page (WAI-ARIA dialog pattern): every overlay listens while it is open
 * (audit r2 FC-117: the header's Suggestions panel stayed open on Escape, 183 times in the press pass). */
export function useEscape(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, close]);
}

/**
 * Keyboard behaviour for anything that sits on top of the page (a dialog, a drawer, the phone menu): it takes focus
 * when it opens, Tab stays inside it, and focus goes back where it was when it closes. Escape is the caller's.
 */
export function useFocusTrap(ref: React.RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const before = document.activeElement as HTMLElement | null;
    const stops = () => Array.from(el.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'))
      .filter((x) => x.getClientRects().length > 0);
    // the panel itself, not its first field: no keyboard popping up on a phone
    if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = stops();
      if (!list.length) { e.preventDefault(); return; }
      const first = list[0], last = list[list.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || at === el || !el.contains(at))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !el.contains(at))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); if (before?.isConnected) before.focus({ preventScroll: true }); };
  }, [active, ref]);
}

/**
 * The shade behind an overlay, which closes it on a single press that begins and ends on the shade. The second press of
 * a double press on the button that opened it lands on the shade just drawn under the pointer (its click counted 2), and
 * closed the overlay at once (audit r2 FC-110: the signing panel opened and closed, nothing sent); a press that began
 * inside the panel and ended on the shade (a selection dragged out) closes nothing either. Every overlay's shade is this
 * one (server/test/overlays.test.ts).
 */
/**
 * A press handler for a button that toggles something open and shut (a menu, a popover, a section): the second click of a
 * double press is no second press, so a double press leaves it open, as one press does (audit r2 FC-110; SIM-S2-004, a
 * double press is one act). A keyboard's press counts no clicks and always acts.
 */
export const onePress = <E extends { detail: number }>(f: (e: E) => void) => (e: E) => { if (e.detail <= 1) f(e); };

export function Backdrop({ onClose, className }: { onClose?: () => void; className?: string }) {
  const began = useRef(false);
  return <div aria-hidden className={className}
    onPointerDown={(e) => { began.current = e.target === e.currentTarget; }}
    onClick={(e) => { const mine = began.current && e.target === e.currentTarget && e.detail <= 1; began.current = false; if (mine) onClose?.(); }} />;
}

/**
 * An overlay drawn on the screen, not inside the page: a fixed element inside a frosted card (backdrop-filter) or
 * an animated one (transform) is placed and clipped by that card, which on a phone left a panel inside a card.
 */
export function Layer({ children }: { children: React.ReactNode }) {
  return typeof document === "undefined" ? null : createPortal(children, document.body);
}

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean | "page" }) {
  const { lang } = useT();
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, open);
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <Layer>
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <Backdrop className="absolute inset-0 bg-navy-950/55 backdrop-blur-sm" onClose={onClose} />
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal aria-labelledby={id} className={cx("rise relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-xl bg-surface-solid text-fg shadow-2xl outline-none sm:rounded-xl", wide === "page" ? "sm:max-w-4xl lg:max-w-6xl" : wide ? "sm:max-w-4xl" : "sm:max-w-lg")}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id={id} className="text-[15px] font-semibold">{title}</h2>
          <button onClick={onClose} className={cx(iconTap, "-me-2 grid place-items-center rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg")} aria-label={UI.close[lang]}><X className="size-4" /></button>
        </div>
        <Scroll labelledBy={id} className="overflow-y-auto px-6 py-5">{children}</Scroll>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
    </Layer>
  );
}

type Ask = { title: string; body?: string; confirm: string; danger?: boolean; run: () => void };
/** A confirmation inside the page, in the reader's language, instead of the browser's: `ask(...)` opens it; the action runs on confirm. */
export function useConfirm() {
  const [q, setQ] = useState<Ask | null>(null);
  const { lang } = useT();
  const node = (
    <Modal open={!!q} onClose={() => setQ(null)} title={q?.title ?? ""}
      footer={<><button onClick={() => setQ(null)} className={btn.ghost}>{UI.cancel[lang]}</button><button onClick={() => { q?.run(); setQ(null); }} className={q?.danger ? btn.danger : btn.primary}>{q?.confirm}</button></>}>
      {q?.body && <p className="text-[13.5px] leading-relaxed text-muted">{q.body}</p>}
    </Modal>
  );
  return [node, setQ] as const;
}

export function Empty({ icon, title, sub, action, page }: { icon?: string; title: React.ReactNode; sub?: React.ReactNode; action?: React.ReactNode; page?: boolean }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {icon && <span className="grid size-11 place-items-center rounded-full bg-surface-2 text-faint">{createElement(iconOf(icon), { className: "size-5", strokeWidth: 1.75 })}</span>}
      {page ? <h1 className={cx("text-[14.5px] font-semibold", icon && "mt-3")}>{title}</h1> : <div className={cx("text-[14.5px] font-semibold", icon && "mt-3")}>{title}</div>}
      {sub && <p className="mt-1 max-w-sm text-[13px] text-muted">{sub}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** A page that is only a note (a file not found, a link that no longer opens, a page for another seat): the note is the
 * page's title, its one h1 (audit FC-19: such pages had none). */
export function PageEmpty(p: { icon?: string; title: React.ReactNode; sub?: React.ReactNode; action?: React.ReactNode }) {
  return <Card><Empty {...p} page /></Card>;
}

/** The values a select's options carry, as the browser reads them (an option without a value, its text). */
function optionValues(children: ReactNode): string[] {
  return Children.toArray(children).flatMap((c) => {
    if (!isValidElement(c)) return [];
    const p = c.props as { value?: unknown; children?: ReactNode };
    if (c.type === Fragment) return optionValues(p.children);
    if (c.type !== "option") return [];
    return [p.value !== undefined ? String(p.value) : typeof p.children === "string" ? p.children : ""];
  });
}
/** What a select shows when its value is none of its options. */
const UNSET = "\u2014";
/**
 * A choice from a list: every select in the app is this one (server/scripts/check-facts.mjs, hand-selects). Its value
 * reads as chosen only when one of its options carries it; otherwise it reads unset, never as the first option, which
 * the browser shows in its place (manual run E2: "Correct the details" showed the brokerage that had just declined the
 * shipment as its broker, the shipment having none).
 */
export function Select({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  if (!("value" in props) || props.multiple) return <select {...props}>{children}</select>;
  const v = props.value === undefined || props.value === null ? "" : String(props.value);
  return <select {...props} value={v}>{!optionValues(children).includes(v) && <option value={v} disabled>{UNSET}</option>}{children}</select>;
}
