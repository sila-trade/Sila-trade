import { msg, renderBi } from "./msg";
import type { Bi } from "../i18n";
import type { Shipment } from "./types";
import { VESSEL_VOYAGE } from "./mode-words";
import { DOC } from "./catalog";
import { CONTACT } from "./home";
import { LIVE_UI } from "./live-ui";
import { billIssuedOnce, billStage, draftBill } from "./bills";
import { declinedLinkWords, linkDoneWords, takenBackWords, withdrawnWords } from "./link-words";
import { catalogued } from "./catalogued";

// The fixed words of a party's page on a file (party-screen.tsx and its forms), said here once: the screen holds none of
// its own (the owner's consolidation plan, step 2). What depends on the file is a function of it.

const b = (en: string, ar: string): Bi => ({ en, ar });

export const PARTY_UI = {
  // the offers beside the party's work, folded under one line (file-page.ts partyFilePage)
  moreOptions: catalogued("partyWords.moreOptions"),
  // a link that opens no file: why, and what follows
  fail: {
    suspended: catalogued("partyWords.t1"),
    suspendedSub: renderBi(msg("partyWords.PARTY_UI.1", { cONTACT: { code: `${CONTACT}` } })),
    cancelled: catalogued("partyWords.t2"),
    cancelledSub: catalogued("partyWords.t3"),
    closed: catalogued("partyWords.t4"),
    closedSub: catalogued("partyWords.t5"),
    invalid: catalogued("partyWords.t6"),
    invalidSub: catalogued("partyWords.t7"),
  },
  // working from an account instead of a link
  account: {
    checkEmail: catalogued("partyWords.t8"),
    sentAgain: catalogued("partyWords.t9"),
    sendAgain: catalogued("partyWords.t10"),
    setUp: catalogued("partyWords.t11"),
    create: catalogued("partyWords.t12"),
    register: catalogued("lead.planOf.228"),
  },
  newVersion: catalogued("partyWords.t13"),
  dates: {
    shipped: catalogued("partyWords.t14"), ships: catalogued("partyWords.t15"), newShip: catalogued("partyWords.t16"),
    arrived: catalogued("factsCard.t2"), arrives: catalogued("customsCard.t22"), newArrival: catalogued("partyWords.t17"),
  },
  originals: {
    courier: catalogued("partyWords.t18"), tracking: catalogued("partyWords.t19"), truck: catalogued("partyWords.t20"),
    record: catalogued("lead.planOf.251"), recordTelex: renderBi(msg("partyWords.n1", { d: { docType: "TELEX" } })), telex: catalogued("partyWords.t21"),
  },
  draft: {
    whatChange: catalogued("partyWords.t22"), send: catalogued("partyWords.t23"),
    approve: catalogued("partyWords.t24"), ask: catalogued("partyWords.t25"),
  },
  whoSends: {
    who: catalogued("partyWords.t26"), forwarder: catalogued("partyWords.t27"), yourselves: catalogued("partyWords.t28"),
    fwdName: catalogued("partyWords.t29"),
  },
  ebl: {
    view: catalogued("partyWords.t30"), number: DOC.EBL.short, vessel: VESSEL_VOYAGE, containers: catalogued("partyWords.t31"),
    packages: catalogued("partyWords.t32"), consignee: catalogued("partyWords.t33"), deliverTo: catalogued("partyWords.t34"),
  },
  sheet: { mustShow: catalogued("partyWords.t35"), whoIssues: catalogued("partyWords.t36"), where: catalogued("partyWords.t37") },
} as const;

/** The issuer's way into the eBL, and where it stands: started, with the shipper, approved, or being amended. */
export function blActionWords(s: Pick<Shipment, "bl">): { checking?: Bi; label: Bi } {
  const state = billStage(s);
  if (state === "checking") return { checking: catalogued("partyWords.t38"), label: b("", "") };
  return {
    // (the draft comes first, checked by the shipper: the lead's own words, "Draft the eBL in Sila")
    label: !draftBill(s) ? catalogued("lead.planOf.722")
      : billIssuedOnce(s) ? (state === "changes" ? catalogued("partyWords.t39") : catalogued("partyWords.t40"))
      : state === "approved" ? catalogued("partyWords.t41") : state === "changes" ? catalogued("partyWords.t39") : catalogued("partyWords.t42"),
  };
}

export const HAND_OVER_UI = {
  allOfThemAndAny: catalogued("partyWords.t43"),
  anotherForwarderOrAgent: catalogued("partyWords.t44"),
  companyName: catalogued("linkWords.t24"),
  handThemOver: catalogued("partyWords.t45"),
  itSendsThemForYou: catalogued("partyWords.t46"),
  letItSendThem: catalogued("partyWords.t47"),
  onlySome: catalogued("partyWords.t48"),
  tickSome: catalogued("partyWords.t49"),
  takeThemBack: catalogued("lead.planOf.639"),
  to: catalogued("partyWords.t50"),
  toWhichCompany: catalogued("partyWords.t51"),
} as const;

/** Why a link opened nothing, as every link page says it (the request page, the bank-set page: audit CR3-017): a
 * suspended company, a cancelled shipment with who cancelled it and why, a link done, withdrawn, declined, taken back
 * or closed; nothing for a failure that is none of these. */
export function linkFailedWords(failed: string | false | undefined, why?: Bi): { title: Bi; sub: Bi } | null {
  switch (failed) {
    case "company_suspended": return { title: PARTY_UI.fail.suspended, sub: PARTY_UI.fail.suspendedSub };
    case "file_cancelled": return { title: PARTY_UI.fail.cancelled, sub: why ?? PARTY_UI.fail.cancelledSub };
    case "link_done": return linkDoneWords();
    case "link_withdrawn": return withdrawnWords();
    case "link_declined": return declinedLinkWords();
    case "link_taken_back": return takenBackWords();
    case "link_closed": return { title: PARTY_UI.fail.closed, sub: PARTY_UI.fail.closedSub };
    case "link_incomplete": return { title: PARTY_UI.fail.invalid, sub: LIVE_UI.linkIncomplete };
    // (any other failure the link met: said too, never a page left loading)
    default: return failed ? { title: PARTY_UI.fail.invalid, sub: PARTY_UI.fail.invalidSub } : null;
  }
}
