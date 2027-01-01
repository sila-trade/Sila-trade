import type { Bi } from "../i18n";
import { msg, renderBi } from "./msg";
import { POSTS } from "./catalog";
import { PARTY, type PartyRole } from "./parties";
import type { Ws } from "./types";

// Where a signed-in person chooses to work (app/workspaces/page.tsx Seats), as data: each company it works for as a
// card, the regulators folded beside the companies, and the invitations waiting. The page lays the cards out and opens
// the one chosen, and decides nothing.

const b = (en: string, ar: string): Bi => ({ en, ar });

type SeatIn = { person: string; name: Bi; orgName: Bi; ws: Ws; role?: PartyRole | null; title?: Bi | null; post: string | null };

// what each seat's company is: in the trade workspace its own role (an importer, a supplier, a forwarder, a line, a
// ship agent, a bank), else the workspace
const KIND: Record<Ws, Bi> = { trade: b("Trading company", "شركة تجارية"), broker: b("Customs brokerage", "مكتب تخليص جمركي"), customs: b("Customs", "الجمارك"), agency: b("Government agency", "جهة حكومية"), admin: b("Sila", "صلة") };
// customs and the agencies: one folder beside the companies, so a list of twenty regulators doesn't bury them
const regulator = (x: SeatIn) => x.ws === "customs" || x.ws === "agency";

/** A seat that didn't open. */
export const SEAT_FAILED = b("It didn't open. Try again.", "تعذّر الفتح. حاولوا مرة أخرى.");

const seatCard = (x: SeatIn, current: string | null, invited: boolean) => {
  const kind = x.ws === "trade" && x.role ? PARTY[x.role].name : KIND[x.ws];
  const post = x.post ? POSTS[x.post]?.name ?? b(x.post, x.post) : undefined;
  return {
    data: { person: x.person, ws: x.ws, invited, here: current === x.person },
    title: x.orgName,
    // what the company is, the post, and who the person is there (what the company is goes where its name says it
    // already: Sila's own seat is "Sila", D492)
    line: b([kind.en === x.orgName.en ? undefined : kind.en, post?.en, x.name.en].filter(Boolean).join(" · "), [kind.ar === x.orgName.ar ? undefined : kind.ar, post?.ar, x.name.ar].filter(Boolean).join(" · ")),
    act: invited ? b("Accept the invitation and open", "قبول الدعوة والفتح") : b("Open", "فتح"),
    failed: invited ? b("This invitation is no longer valid. Ask for a new one.", "لم تعد هذه الدعوة صالحة. اطلبوا دعوة جديدة.") : SEAT_FAILED,
  };
};
export type SeatCard = ReturnType<typeof seatCard>;

/**
 * The groups an account with many seats is laid out in (the demo account holds every seat of the cast): by what each
 * company is on a shipment, in the order a file meets them, each as the trade names it.
 */
const GROUPS = [
  { key: "importer", title: b("Importers", "المستوردون"), has: (x: SeatIn) => x.ws === "trade" && x.role === "importer" },
  { key: "broker", title: b("Customs brokers", "المخلّصون الجمركيون"), has: (x: SeatIn) => x.ws === "broker" || (x.ws === "trade" && x.role === "broker") },
  { key: "exporter", title: b("Suppliers", "الموردون"), has: (x: SeatIn) => x.ws === "trade" && (x.role === "exporter" || !x.role) },
  { key: "forwarder", title: b("Freight forwarders", "وكلاء الشحن"), has: (x: SeatIn) => x.ws === "trade" && x.role === "forwarder" },
  { key: "carrier", title: b("Shipping lines and shipping agents", "الخطوط الملاحية والوكلاء الملاحيون"), has: (x: SeatIn) => x.ws === "trade" && (x.role === "line" || x.role === "nvocc" || x.role === "agent") },
  { key: "bank", title: b("Banks", "البنوك"), has: (x: SeatIn) => x.ws === "trade" && x.role === "bank" },
  { key: "customs", title: b("Customs", "الجمارك"), has: (x: SeatIn) => x.ws === "customs" },
  { key: "agency", title: b("Government agencies", "الجهات الحكومية"), has: (x: SeatIn) => x.ws === "agency" },
  { key: "admin", title: b("Sila", "صلة"), has: (x: SeatIn) => x.ws === "admin" },
] as const;
/** More seats than this and the page lists them by group, with a search, instead of a card each. */
export const MANY_SEATS = 6;

/** Whether a seat answers what was typed in the search: its company's name, the person's or their job, in either language. */
const answers = (x: SeatIn, query: string) => {
  const q = query.trim().toLowerCase();
  return !q || [x.orgName, x.name, ...(x.title ? [x.title] : [])].some((t) => t.en.toLowerCase().includes(q) || t.ar.includes(q));
};

/** Customs' desk that covers every post before arrival: a customs seat with no post of its own. */
const PRE_ARRIVAL = b("Pre-arrival desk", "مكتب ما قبل الوصول");
/** One seat in a group's company row: the person, and under it the post at customs, else the person's job there. */
const seatChoice = (x: SeatIn, current: string | null) => {
  const post = x.post ? POSTS[x.post]?.name ?? b(x.post, x.post) : x.ws === "customs" ? PRE_ARRIVAL : undefined;
  return { data: { person: x.person, ws: x.ws, here: current === x.person }, label: x.name, sub: post ?? x.title ?? undefined };
};
export type SeatChoice = ReturnType<typeof seatChoice>;

/** An account's seats by group, each company once with its people, what was searched for only. */
function grouped(seats: SeatIn[], current: string | null, query: string) {
  return GROUPS.map((g) => {
    const mine = seats.filter((x) => g.has(x) && answers(x, query));
    const orgs = [...new Map(mine.map((x) => [x.orgName.en, x.orgName])).values()];
    return {
      key: g.key, title: g.title, count: mine.length,
      companies: orgs.map((o) => ({ title: o, seats: mine.filter((x) => x.orgName.en === o.en).map((x) => seatChoice(x, current)) })),
    };
  }).filter((g) => g.count > 0);
}

/**
 * The page for one person: `seats` the companies it works for, `current` the seat it is in, `invitations` waiting,
 * `query` what was typed in the search (an account with many seats).
 */
export function seatsPage(seats: SeatIn[], current: string | null, invitations: SeatIn[] = [], query = "", closedDesks: { orgName: Bi }[] = []) {
  // the desks not open on Sila yet where the account has a seat, each said once (audit run 2 t8-08)
  const closed = closedDesks.map((x) => renderBi(msg("seats.deskClosed", { agency: { name: x.orgName } })));
  // many seats: by group, the seat it is in first, a search above
  if (seats.length > MANY_SEATS) {
    const here = seats.find((x) => x.person === current);
    return {
      title: b("Choose where to work", "اختاروا الجهة"),
      companies: [] as SeatCard[], regulators: undefined, none: undefined, closed: undefined as Bi[] | undefined,
      // (where the person works now, to carry on there in one step)
      current: here ? { title: here.orgName, line: seatCard(here, current, false).line, act: b("Continue", "متابعة"), data: { person: here.person, ws: here.ws } } : undefined,
      search: { label: b("Find a company or a person", "ابحثوا عن شركة أو شخص"), nothing: b("No company or person matches.", "لا تطابق البحثَ أيُّ شركة أو شخص.") },
      groups: grouped(seats, current, query),
      invitations: invitations.length ? { title: b("Invitations waiting for you", "دعوات بانتظاركم"), count: invitations.length, cards: invitations.map((x) => seatCard(x, current, true)) } : undefined,
    };
  }
  // the regulators fold away only beside companies; an account that is only regulators lists them
  const regulators = seats.filter(regulator);
  const fold = regulators.length > 0 && regulators.length < seats.length;
  return {
    title: b("Choose where to work", "اختاروا الجهة"),
    current: undefined, search: undefined, groups: undefined,
    companies: (fold ? seats.filter((x) => !regulator(x)) : seats).map((x) => seatCard(x, current, false)),
    regulators: fold ? {
      data: { here: regulators.some((x) => x.person === current) },
      title: b("Regulators", "الجهات الرقابية"), count: regulators.length,
      line: b("Customs and the government agencies", "الجمارك والجهات الحكومية"),
      cards: regulators.map((x) => seatCard(x, current, false)),
    } : undefined,
    // an account that works for no company yet, and has no invitation, registers one
    // (an officer whose only seat is at a desk not open yet is told that instead: a government body registers no company)
    none: !seats.length && !invitations.length && !closed.length ? b("Your account isn't part of a company yet. ", "حسابكم ليس مرتبطاً بأي شركة بعد. ") : undefined,
    closed: closed.length ? closed : undefined,
    invitations: invitations.length ? { title: b("Invitations waiting for you", "دعوات بانتظاركم"), count: invitations.length, cards: invitations.map((x) => seatCard(x, current, true)) } : undefined,
  };
}
export type SeatsPage = ReturnType<typeof seatsPage>;
