import type { Bi } from "../i18n";
import { catalogued } from "./catalogued";

// Every e-mail the workflow sends, by kind: what the reader is asked to do and the button that takes them there. The
// subject and the line under it come from the event itself (actions.ts, notify); the server lays them out with the
// file they are about (server/src/mail/templates.ts). One template per kind, in Arabic and English.


export type MailKind =
  | "request" | "invite_client" | "invite_broker" | "registered" | "appointed" | "appointment_asked" | "appointment_answered" | "new_file" | "order" | "order_change" | "amendment" | "documents_asked" | "reminder"
  | "received" | "released" | "correction" | "ready" | "approve" | "bill_of_lading" | "ebl" | "bank" | "bank_act" | "collection_asked" | "amendment_asked" | "presented" | "paid" | "decision" | "customs_file"
  | "question" | "answered" | "agency_file" | "message" | "verification" | "account" | "update" | "digest" | "clearance_asked" | "broker_named" | "declined";

/** `seat`: what someone working in Sila is asked instead, where a link party is asked something else. */
export type MailTemplate = { ask?: Bi; cta: Bi; seat?: { ask?: Bi; cta: Bi } };

export const MAIL: Record<MailKind, MailTemplate> = {
  request: { ask: catalogued("mail.t1"), cta: catalogued("mail.t2") },
  invite_client: { ask: catalogued("mail.t3"), cta: catalogued("mail.t4") },
  invite_broker: { ask: catalogued("mail.t5"), cta: catalogued("mail.t6") },
  registered: { cta: catalogued("mail.t7") },
  appointed: { ask: catalogued("mail.t8"), cta: catalogued("mail.t9") },
  appointment_asked: { ask: catalogued("mail.t10"), cta: catalogued("mail.t11") },
  appointment_answered: { cta: catalogued("mail.t7") },
  clearance_asked: { ask: catalogued("mail.t12"), cta: catalogued("lead.planOf.75") },
  broker_named: { ask: catalogued("mail.t13"), cta: catalogued("mail.t14") },
  new_file: { ask: catalogued("mail.t15"), cta: catalogued("mail.t16") },
  order: { ask: catalogued("mail.t17"), cta: catalogued("lead.planOf.653") },
  // (the notice above it says the order stands until the supplier answers: said once)
  order_change: { ask: catalogued("mail.t18"), cta: catalogued("mail.t19") },
  // (the line above it names what is asked: "Issue the delivery order into this file"; the ask said "Upload to the file"
  // with nothing to upload, the review of 10 November)
  // (an amendment to a letter of credit, which the beneficiary accepts or rejects, UCP 600 Art. 10: the line above says so
  // and that the credit stands until it does; it went as "documents asked", whose ask said to upload what is above, manual
  // run 2, 15 November)
  amendment: { cta: catalogued("mail.t20") },
  documents_asked: { ask: catalogued("mail.t21"), cta: catalogued("mail.t2") },
  reminder: { ask: catalogued("mail.t22"), cta: catalogued("mail.t2") },
  received: { ask: catalogued("mail.t23"), cta: catalogued("mail.t24") },
  released: { ask: catalogued("mail.t25"), cta: catalogued("lead.planOf.138") },
  correction: { ask: catalogued("mail.t26"), cta: catalogued("mail.t27") },
  ready: { ask: catalogued("mail.t28"), cta: catalogued("lead.planOf.479") },
  // (the licensed broker asked to approve what a colleague prepared: never told to prepare it, audit 15 November)
  approve: { ask: catalogued("mail.t29"), cta: catalogued("lead.planOf.479") },
  bill_of_lading: { ask: catalogued("mail.t30"), cta: catalogued("mail.t31") },
  ebl: { ask: catalogued("mail.t32"), cta: catalogued("mail.t33") },
  bank: { ask: catalogued("mail.t34"), cta: catalogued("mail.t35"),
    seat: { ask: catalogued("mail.t36"), cta: catalogued("mail.t16") } },
  bank_act: { ask: catalogued("mail.t37"), cta: catalogued("lead.planOf.138") },
  // (the line above it says the documents come once the bank agrees: said once, run K, 10 November)
  collection_asked: { ask: catalogued("mail.t38"), cta: catalogued("bankCard.t5") },
  // (an amendment the applicant asks of the bank that issued its credit: the bank decides it, issuing it or declining it,
  // never a document to correct; UCP 600 Art. 10(a), audit t4-09)
  amendment_asked: { ask: catalogued("mail.amendmentAsked"), cta: catalogued("bankCard.t5") },
  presented: { ask: catalogued("mail.t39"), cta: catalogued("lead.planOf.138") },
  paid: { ask: catalogued("mail.t40"), cta: catalogued("mail.t41") },
  decision: { ask: catalogued("mail.t42"), cta: catalogued("mail.t16") },
  customs_file: { ask: catalogued("mail.t43"), cta: catalogued("mail.t16") },
  question: { ask: catalogued("mail.t44"), cta: catalogued("mail.t45") },
  answered: { cta: catalogued("mail.t46") },
  agency_file: { ask: catalogued("mail.t47"), cta: catalogued("mail.t16") },
  message: { ask: catalogued("mail.t48"), cta: catalogued("mail.t49") },
  verification: { cta: catalogued("mail.t7") },
  account: { cta: catalogued("mail.t7") },
  update: { cta: catalogued("mail.t16") },
  // a party declined what it was asked on the file (the order, a booking, a bill, a delivery order): the notice says why
  // and who names the next one; nothing was sent to correct (they went as "correction" e-mails, 9 November)
  declined: { cta: catalogued("mail.t16") },
  digest: { cta: catalogued("mail.t7") },
};

/**
 * News about a file (a document in, an update, a message) waits a few minutes and goes out together, one e-mail to each
 * company at an address (server: mail/burst.ts), so a supplier sending six documents makes one e-mail, not six. What
 * asks the reader to act goes at once, each its own e-mail: a party named on a file or asked for documents (its link),
 * a correction, a question, documents presented to a bank, the declaration ready; what joins companies (invitations,
 * appointments, verification), the account's own e-mails and the day's. A reminder goes apart from its file's news, with
 * the round's other reminders to the same person as one e-mail (burst.ts; by link, each file's own). Customs and the agencies are not
 * e-mailed about files (actions.ts notify): customs_file and agency_file only name e-mails sent before that.
 */
export const AT_ONCE: ReadonlySet<MailKind> = new Set<MailKind>(["order", "order_change", "amendment", "documents_asked", "correction", "question", "ready", "approve", "bank", "bank_act", "collection_asked", "amendment_asked", "presented", "paid", "decision", "bill_of_lading", "ebl",
  "new_file", "customs_file", "agency_file", "reminder", "declined", "invite_client", "invite_broker", "registered", "appointed", "appointment_asked", "appointment_answered", "verification", "account", "digest", "clearance_asked", "broker_named"]);

/** Of several e-mails sent as one, the kind whose ask and button lead it: what asks the reader to act, before news. */
export const LEADS: readonly MailKind[] = ["correction", "declined", "question", "order", "order_change", "amendment", "documents_asked", "received", "bank_act", "collection_asked", "amendment_asked", "presented", "paid", "decision", "ready", "approve", "bill_of_lading", "ebl", "bank", "request", "released", "customs_file", "agency_file", "answered", "message", "new_file", "update"];

/** The kind of an e-mail written before kinds existed: a request link, or a link into Sila. */
export const mailKind = (m: { kind?: MailKind; token?: string; lines?: Bi[] }): MailKind => m.kind ?? (m.token ? "request" : m.lines?.length ? "digest" : "update");
