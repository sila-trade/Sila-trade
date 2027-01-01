import type { Bi } from "../i18n";
import { catalogued } from "./catalogued";
import { msg, renderBi } from "./msg";
import { crNumber, customsCodeNumber, isEmail } from "./review";

/**
 * Recording a client off Sila (actions.ts recordClient): what each field is, and what is wrong with it, said with its
 * reason. One rule set, read by the form under each field and by the command that refuses it, so the screen and the
 * refusal never disagree; a value given but wrong is never told "give it" as if it were empty (audit run 2 t2-17; the
 * root of t1-21 and ws2-07: the field rules were typed by hand, with no reason for the refusal).
 */
export type ClientFields = {
  name: string; cr: string; licence: string; until: string; code: string; address: string; email: string;
  /** the authorization the client signed: its number and the day */
  no: string; on: string;
  /** the copies uploaded: the import licence's and the authorization's */
  copy: boolean; auth: boolean;
};
export type ClientField = keyof ClientFields;
/** A field's problem: `empty` where nothing was given (the form lists those together), else what is wrong with it. */
export type ClientProblem = { field: ClientField; code: string; words: Bi; empty: boolean };

/** The import licence as Kuwait's licences print it: letters, digits, "/" and "-", 3 to 30 of them. */
export const licenceNumberOk = (x: string) => /^[A-Za-z0-9/-]{3,30}$/.test(x.trim());
/** A registered address given: more than a letter (the registration's own rule, register/page.tsx). */
export const addressGiven = (x: string) => x.trim().length >= 2;
const isDay = (x: string) => /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));

/** Every problem with the client's record as typed, in the order the command refuses them; `today` is Kuwait's day (kwDay). */
export function clientProblems(f: ClientFields, today: string): ClientProblem[] {
  const out: ClientProblem[] = [];
  const add = (field: ClientField, code: string, words: Bi, empty = false) => out.push({ field, code, words, empty });
  const il = { il: { docType: "IL" as const } };
  if (!f.name.trim()) add("name", "no_name", catalogued("refuse.noName"), true);
  if (!f.cr.trim()) add("cr", "bad_cr", renderBi(msg("refuse.badCr", { cr: { docType: "CR" } })), true);
  else if (!crNumber(f.cr)) add("cr", "bad_cr", renderBi(msg("client.field.crDigits", { cr: { docType: "CR" } })));
  if (!f.licence.trim()) add("licence", "bad_licence", renderBi(msg("refuse.badLicence", il)), true);
  else if (!licenceNumberOk(f.licence)) add("licence", "bad_licence", renderBi(msg("client.field.licenceChars", il)));
  if (!f.code.trim()) add("code", "bad_code", catalogued("refuse.badCode"), true);
  else if (!customsCodeNumber(f.code)) add("code", "bad_code", catalogued("client.field.codeDigits"));
  if (f.email.trim() && !isEmail(f.email)) add("email", "bad_email", catalogued("refuse.badEmail"));
  if (!f.copy) add("copy", "no_file", renderBi(msg("refuse.noFile.2", il)), true);
  const until = f.until.trim().slice(0, 10);
  if (!until) add("until", "bad_until", renderBi(msg("refuse.badUntil", il)), true);
  else if (!isDay(until)) add("until", "bad_until", renderBi(msg("refuse.badUntil", il)));
  // (a client imports under a licence in force: one run out is refused with its day, readiness audit ws4-18, ws2-06)
  else if (until < today) add("until", "licence_expired", renderBi(msg("refuse.licenceRanOut", { ...il, on: { date: until } })));
  if (!addressGiven(f.address)) add("address", "bad_address", renderBi(msg("client.field.address", { cr: { docType: "CR" } })), true);
  if (!f.no.trim()) add("no", "bad_authorization", catalogued("client.field.authorizationNo"), true);
  const on = f.on.trim().slice(0, 10);
  if (!on) add("on", "bad_authorization", catalogued("client.field.authorizationOn"), true);
  else if (!isDay(on)) add("on", "bad_authorization", catalogued("client.field.authorizationOn"));
  else if (on > today) add("on", "bad_authorization", catalogued("client.field.authorizationAhead"));
  if (!f.auth) add("auth", "no_authorization_copy", catalogued("refuse.noAuthorizationCopy"), true);
  return out;
}
