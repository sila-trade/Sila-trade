import { inLang, msg, type Msg } from "../msg";
import type { Me, Shipment } from "../types";
import type { Action, Plan, Words } from "../plan";
import { bankSetHref, partyLabel, reachable } from "../plan";
import { bankSpace } from "../view";
import { requestOpen } from "../rows";
import { eblHeldDoc } from "../bills";
import { setAtBank } from "./act-rules";
import { leadAct, orgIn, type ActNow } from "./acts";
import { leadWords } from "./act-words";

/**
 * A party's lead as the page draws it (plan.ts Plan), from the act table alone (docs/build/PROCESS-MODEL.md, step 3):
 * its words from `leadWords`, its button from where the act is taken. One place per act, as Pega's assignment opens its
 * own form: the doer goes where it acts; one waiting writes to whoever it waits on.
 */
export function actPlan(s: Shipment, me: Me, now: number, words: Words): Plan {
  const st = me.st, org = me.org.id, ctx = { st, s, viewer: org };
  const say = (m?: Msg) => (m ? inLang(words.tx, m, ctx) : "");
  const label = (m: Msg) => inLang(words.tx, m, ctx);
  const l = leadAct(st, s, now, org), w = leadWords(st, s, now, org);
  const base: Plan = { tone: w.tone, title: say(w.title), body: say(w.body), ...(w.offline ? { offline: true as const } : {}) };
  // (a company the party can write to on the file, never itself)
  const message = (to?: string): Action | undefined => (to && to !== org && st.orgs[to] && reachable(st, st.orgs[to], s)
    ? { kind: "message", org: to, label: label(msg("lead.planOf.3", { name: { code: words.L(partyLabel(st, s, to)) } })) } : undefined);
  // (a company that works from its link and hasn't joined the file: the link is the party's to send it)
  const link = (to?: string): Action | undefined => {
    const r = to && !st.orgs[to]?.member ? st.requests.filter((x) => x.shipment === s.id && x.to === to && requestOpen(x) && !!x.token).pop() : undefined;
    return r ? { kind: "share", request: r.id, label: label(msg("lead.planOf.114")) } : undefined;
  };
  if (l.tone === "done") return base;
  if (l.tone === "do") {
    const at = placeOf(s, me, l.act, label, message), asker = l.act.act.asks ? orgIn(s, l.act.act.asks) : undefined;
    const second = at.secondary ?? message(asker);
    return { ...base, ...(at.primary ? { primary: at.primary } : {}), ...(second && second.kind !== at.primary?.kind ? { secondary: second } : {}), ...(at.step ? { step: at.step } : {}) };
  }
  const on = l.on && !("time" in l.on) ? l.on : undefined, by = on?.org ?? (l.act.org !== org ? l.act.org : undefined);
  const primary = message(by), secondary = link(by);
  return { ...base, ...(primary ? { primary } : {}), ...(secondary ? { secondary } : {}) };
}

/** The collecting bank's step each of its acts is, on its collection's step list (bank-card.ts collectionStepList). */
const BANK_STEP: Record<string, Plan["step"]> = {
  "collection.take": "agree", "set.receive": "docs", "collection.present": "present", "documents.release": "settle", "draft.record": "draft", "proceeds.remit": "remit",
};

/** Where an act is taken: the page or form its doer opens, and the collecting bank's step it is. */
function placeOf(s: Shipment, me: Me, a: ActNow, label: (m: Msg) => string, message: (to?: string) => Action | undefined): { primary?: Action; secondary?: Action; step?: Plan["step"] } {
  const st = me.st, id = a.act.id;
  const step = s.payment === "cad" ? BANK_STEP[id] : undefined;
  // (a checklist row: sent from its own form, with what it needs beside it)
  if (a.row) return { primary: { kind: "submit", key: a.row, label: label(msg("lead.planOf.637")) }, secondary: { kind: "sheet", key: a.row, label: label(msg("lead.planOf.665")) } };
  const set = setAtBank(st, s);
  const atSet = (anchor = ""): Action => ({ kind: "link", href: `${bankSetHref(me, s, set?.id)}${anchor}`, label: label(msg("lead.planOf.138")) });
  const space = bankSpace(st, s, me.org.id), req = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id).pop();
  const sheet: Action = { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: label(msg("lead.planOf.479")) };
  switch (id) {
    case "order.accept": return { primary: { kind: "link", href: "#order", label: label(msg("lead.planOf.653")) } };
    case "broker.accept": return { primary: { kind: "link", href: "/broker/requests/", label: label(msg("lead.planOf.15")) } };
    case "credit.apply": case "collection.bank": return { primary: { kind: "bank", label: label(msg("lead.planOf.531")) } };
    case "credit.issue": { const lc = s.checklist.find((i) => i.type === "LC"); return lc ? { primary: { kind: "submit", key: lc.key, label: label(msg("lead.planOf.637")) }, secondary: { kind: "sheet", key: lc.key, label: label(msg("lead.planOf.665")) } } : {}; }
    // (paid at its bank: its transfer confirmation sent, or its word that it paid)
    case "advance.pay": { const proof = s.checklist.find((i) => i.type === "SETTLE"); const paid: Action = { kind: "payment", act: "paid", label: label(msg("lead.planOf.681")) };
      return proof ? { primary: { kind: "submit", key: proof.key, label: label(msg("lead.planOf.637")) }, secondary: paid } : { primary: paid }; }
    case "advance.confirm": return { primary: { kind: "payment", act: "arrived", label: label(msg("lead.planOf.604")) } };
    case "collection.take": return { step, ...(space ? { primary: { kind: "link", href: `/request/?t=${space.token}#steps`, label: label(msg("lead.planOf.15")) } } : {}) };
    case "collection.instruct": return { primary: { kind: "link", href: "#collection", label: label(msg("lead.planOf.746")) } };
    case "set.originals": return { primary: atSet("#set-originals") };
    case "credit.advise": case "collection.present": return { step, primary: atSet("#advice") };
    case "set.present": case "set.receive": case "credit.examine": case "documents.release": case "importer.honour": case "draft.pay": case "draft.record": case "proceeds.remit":
      return { step, primary: atSet() };
    case "originals.send": return { primary: { kind: "link", href: "#originals", label: label(msg("lead.planOf.251")) } };
    case "originals.receive": return { primary: { kind: "billsIn", label: label(msg("lead.planOf.220")) } };
    // (the eBL's own page: its link's for a company working from one, its workspace's otherwise)
    case "line.name": return { primary: { kind: "link", href: req ? `/request/?t=${req.token}#line` : "#line", label: label(msg("lead.planOf.712")) } };
    case "bl.draft": case "bl.issue": return { primary: { kind: "link", href: req ? `/request/bl/?t=${req.token}` : `/trade/bl/?id=${s.id}`, label: label(msg(id === "bl.issue" ? "lead.planOf.730" : "lead.planOf.722")) } };
    case "bl.check": return { primary: { kind: "link", href: req ? `/request/?t=${req.token}#draft` : `/trade/bl/?id=${s.id}`, label: label(msg("lead.planOf.138")) } };
    case "ebl.release": case "ebl.give": return { primary: { kind: "link", href: me.via ? `/request/?t=${me.via}#ebl` : "/trade/#titles", label: label(msg("lead.planOf.239")) } };
    case "ebl.pass": return { primary: { kind: "link", href: "/trade/#titles", label: label(msg("lead.planOf.239")) } };
    case "ebl.surrender": { const doc = eblHeldDoc(st, s, me.org.id); return doc ? { primary: { kind: "surrender", doc: doc.id, label: label(msg("lead.planOf.688")) } } : {}; }
    case "ebl.accept": return { primary: { kind: "link", href: me.via ? `/request/?t=${me.via}#ebl` : "/trade/#asked", label: label(msg("lead.planOf.15")) } };
    case "goods.release": return { primary: { kind: "link", href: space ? `/request/?t=${space.token}#goods` : `/trade/shipment/?id=${s.id}#goods`, label: label(msg("lead.planOf.423")) } };
    // (at the carrier's agent's counter, outside Sila: the agent is who it writes to)
    case "do.collect": return { primary: message(s.agent ?? s.line) };
    case "declaration.prepare": case "declaration.approve": case "declaration.file": return me.ws === "broker" ? { primary: sheet } : {};
    case "credit.amend": { const lc = s.checklist.find((i) => i.type === "LC"); return lc ? { primary: { kind: "submit", key: lc.key, label: label(msg("lead.planOf.637")) } } : {}; }
    case "amendment.answer": return { primary: { kind: "link", href: "#amendment", label: label(msg("lead.planOf.621")) } };
    case "cancel.send": case "cancel.answer": case "cancel.record":
      return { primary: { kind: "link", href: req ? `/request/?t=${req.token}#credit-cancel` : "#credit-cancel", label: label(msg(id === "cancel.send" ? "lead.planOf.572" : id === "cancel.answer" ? "lead.planOf.621" : "lead.planOf.318")) } };
    case "release.record": return { primary: { kind: "released", label: label(msg("lead.planOf.483")) } };
    default: return {};
  }
}
