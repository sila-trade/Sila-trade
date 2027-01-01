import { countOf, msg, renderBi, fragment, counted, edged, dotted } from "./msg";
import type { Bi } from "../i18n";
import { kwDay, relDays } from "../format";
import { COUNTRY, POSTS } from "./catalog";
import { agenciesOn, clock } from "./env";
import type { Asked, State } from "./types";
import { placeInArabic } from "./places";
import { travelsBy, termOf } from "./mode-words";
import { catalogued } from "./catalogued";
import { clearanceParty, clearanceRole } from "./stage";

// What the broker's requests say (broker/requests/page.tsx): the shipments and appointments asked of it, its answer, and
// what it reads of a shipment before it accepts, as functions of what was asked (the owner, 5 November: every sentence
// about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined): Bi => (id && st.orgs[id]?.short) || b("", "");

/** The broker's answer, said back once: a shipment or an appointment, accepted or declined. */
export function brokerAnsweredWords(st: Pick<State, "orgs">, a: { importer: string; file?: string; yes: boolean }): Bi {
  if (a.file) return a.yes ? edged(renderBi(msg("requests.brokerAnsweredWords.3", { file: { code: `${a.file}` } })), "", " ") : renderBi(msg("requests.brokerAnsweredWords.1", { file: { code: `${a.file}` }, n: { org: a.importer } }), { st });
  return a.yes ? edged(renderBi(msg("requests.brokerAnsweredWords.4", { n: { org: a.importer, owns: true } }), { st }), "", " ") : renderBi(msg("requests.brokerAnsweredWords.2", { n: { org: a.importer, owns: true } }), { st });
}

/** Declining a shipment, or an importer's appointment. */
export const brokerDeclineTitle = (st: Pick<State, "orgs">, d: { importer: string; file?: string }): Bi => (d.file ? renderBi(msg("requests.brokerDeclineTitle.1", { file: { code: `${d.file}` } })) : renderBi(msg("requests.brokerDeclineTitle.2", { n: { org: d.importer, owns: true } }), { st }));

/**
 * What declining does, under its title: the importer is told and chooses another broker. A shipment's title names only
 * the file, so the line names the importer (manual run E2: "It is told, and chooses another broker for it." under
 * "Decline shipment SF-26-01025", "it" with no company before it); an appointment's title names the importer already.
 */
export const brokerDeclineLine = (st: Pick<State, "orgs" | "shipments">, d: { importer: string; file?: string }): Bi => {
  if (!d.file) return renderBi(msg("requests.brokerDeclineLine.2"));
  // (whoever names the next broker: the supplier the clearance was left to, else the importer; decision 9, t3-19)
  const s = st.shipments.find((x) => x.id === d.file), by = s && clearanceParty(s);
  return renderBi(msg("requests.brokerDeclineLine.1", { n: { org: by || d.importer }, who: { key: (by && clearanceRole(s)) || "importer" } }), { st });
};

/** An importer's appointment asked of the broker, signed on its day. */
export const appointmentAskedWords = (from: string): Bi => renderBi(msg("requests.appointmentAskedWords.1", { from: { date: from } }));

/** The arrival (or departure) on its day: a Kuwait day reached reads as done, as the file's header says it. */
const reached = (iso: string, today: string) => kwDay(iso) <= today;
const arrivalMsg = (eta: string, today: string) => (reached(eta, today) ? msg("requests.arrivalWords.1", { eta: { date: eta } }) : msg("requests.arrivalWords.2", { eta: { date: eta } }));
const arrivalWords = (eta: string, today: string): Bi => fragment(arrivalMsg(eta, today));

/** A shipment asked of the broker, in one line: the client (where `client`), the supplier, the post, the arrival.
 * `today`: the Kuwait day. */
export function askedLine(st: Pick<State, "orgs">, x: Asked, client: boolean, today = kwDay(clock())): Bi {
  const imp = short(st, x.importer), post = POSTS[x.post]?.name ?? b(x.post, x.post);
  const at = x.eta ? arrivalWords(x.eta, today) : undefined;
  return fragment(msg("check.validity.pass", { certs: { list: [...(client ? [{ text: imp }] : []), ...(x.exporter ? [{ msg: msg("bank.collectionStepsWords.9", { owner: { org: x.exporter } }) }] : []),
    { text: post }, ...(at ? [{ text: at }] : [])], join: "dot" } }), { st });
}

/** What the broker reads of a shipment before it accepts: who, the route, the dates, and customs before arrival.
 * `today`: the Kuwait day. */
export function askedBriefWords(st: Pick<State, "orgs">, x: Asked, today = kwDay(clock())) {
  const from = (l: "en" | "ar") => (x.origin ? [x.origin.place ? placeInArabic(x.origin.place, x.origin.locode)[l] : "", COUNTRY[x.origin.from ?? x.origin.country] ? COUNTRY[x.origin.from ?? x.origin.country][l] : ""].filter(Boolean).join(l === "ar" ? "، " : ", ") : "");
  const made = x.origin && x.origin.from && x.origin.from !== x.origin.country && COUNTRY[x.origin.country] ? COUNTRY[x.origin.country] : undefined;
  return {
    title: renderBi(msg("docWords.mandateForWords.1", { shipment: { code: `${x.id}` } })),
    supplier: fragment(msg("requests.askedBriefWords.2", { exp: { org: x.exporter }, made: { text: made ?? { en: "", ar: "" } }, made2: { key: made ? "yes" : "no" } }), { st }),
    route: renderBi(msg("requests.route", { by: { text: travelsBy(x) }, known: { key: from("en") ? "yes" : "no" }, from: { text: { en: from("en"), ar: from("ar") } }, post: { text: POSTS[x.post]?.name ?? b(x.post, x.post) } })),
    dates: x.etd || x.eta ? (() => {
      const left = x.etd ? (reached(x.etd, today) ? renderBi(msg("requests.askedBriefWords.3", { etd: { date: x.etd } })) : renderBi(msg("requests.askedBriefWords.4", { etd: { date: x.etd } }))) : undefined;
      const at = x.eta ? arrivalWords(x.eta, today) : undefined;
      return dotted([left, at].filter((x): x is Bi => !!x?.en));
    })() : renderBi(msg("requests.withBooking", { booking: termOf(x, "booking") })),
    customs: x.customs === undefined ? undefined : x.customs ? (agenciesOn() ? fragment(msg("requests.askedBriefWords.5", { imp: { org: x.importer } }), { st })
      : fragment(msg("requests.askedBriefWords.6", { imp: { org: x.importer } }), { st })) : catalogued("requestsWords.t1") };
}

/** The broker's desk (broker/page.tsx): what is asked of it, what it owes, and each client's card. */
export const oweLabel = (n: number): Bi => renderBi(msg("label.youOwe", { n: { n } }));
export const unreadLabel = (n: number): Bi => renderBi(msg("label.newMessages", { n: { n } }));
export const appointmentAskWords = (st: Pick<State, "orgs">, importer: string): Bi => fragment(msg("notice.appointmentAsked.1", { importer: { org: importer } }), { st: { ...st, docs: {} } });
export const askedFilesWords = (files: { id: string }[]): Bi => (files.length === 1 ? renderBi(msg("docWords.mandateForWords.1", { shipment: { code: `${files[0].id}` } })) : files.length ? countOf("shipment", files.length) : catalogued("requestsWords.t2"));
/** Under a shipment a client asked the brokerage to clear, on its desk: the goods, and when they arrive (or arrived). */
export const askedDeskLine = (x: Pick<Asked, "goods" | "eta">, today = kwDay(clock())): Bi => {
  return fragment(msg("line.atArrival", { what: { text: x.goods }, at: { msg: x.eta ? arrivalMsg(x.eta, today) : msg("requests.arrivalUnknown"), inside: true } }));
};
export const clearAskWords = (st: Pick<State, "orgs">, x: { importer: string; id: string }): Bi => fragment(msg("notice.askBroker.1", { importer: { org: x.importer }, file: { code: x.id } }), { st: { ...st, docs: {} } });
export const inviteSentWords = (name: string): Bi => renderBi(msg("requests.inviteSentWords.1", { same: { code: `${name}` } }));
export function clientCardWords({ open, past, outstanding, invited, now }: { open: number; past: number; outstanding: number; invited?: string; now: number }) {
  return {
    open: open === 0 ? catalogued("requestsWords.t3") : countOf("openFile", open),
    past: open === 0 && past > 0 ? countOf("pastFile", past) : undefined,
    // what is still needed only: "nothing outstanding" beside the card's own "1 ready to declare" read as nothing to do
    // (manual run 2, M23)
    outstanding: open > 0 && outstanding > 0 ? fragment(msg("broker.stillNeededDocsWords.1", { count: counted("document", outstanding) })) : undefined,
    invited: invited ? renderBi(msg("requests.invited", { when: { text: { en: relDays(invited, "en", now), ar: relDays(invited, "ar", now) } } })) : undefined,
    more: (n: number) => fragment(msg("requests.andMore", { n: { n } })) };
}
