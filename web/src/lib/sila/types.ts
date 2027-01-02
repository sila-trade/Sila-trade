import type { Trigger } from "./regulation/trigger";
import type { Msg } from "./msg";
import type { CircularReading } from "./regulation/circular";
import type { Bi } from "../i18n";
import type { MailKind } from "./mail";
import type { Holiday } from "./home";

// The Sila data model (research/07_PLATFORM.md). One shipment file per import; documents are submitted into
// its checklist through Sila; customs reads shared files; Sila admin keeps the rules and verifies parties.

export const WORKSPACES = ["trade", "broker", "customs", "agency", "admin"] as const;
/**
 * What a seat at Sila's own company may do beyond seeing its workspace (the owner, 5 December: admin seats with chosen
 * permissions, one owner who holds them all). roles.ts `permsOf` says who holds which; policy.ts `staffCan` checks one.
 */
export const PERMS = ["admins", "companies", "remove", "accounts", "partners", "mail", "ops", "preview", "rules", "approve"] as const;
export type Perm = (typeof PERMS)[number];
export type Ws = (typeof WORKSPACES)[number];
export type OrgKind = "trading" | "broker" | "customs" | "agency" | "operator" | "carrier" | "bank";
/** Who arranges the customs clearance, where the importer leaves it to another party (Shipment.clearance). */
export type ClearanceBy = "forwarder" | "line" | "supplier";
export const PROFILES = ["importer", "exporter", "forwarder"] as const;
export type Profile = (typeof PROFILES)[number];
export const MODES = ["sea", "air", "land"] as const;
export type Mode = (typeof MODES)[number];
export const MILESTONES = ["before_shipping", "before_arrival", "before_declaration", "before_release"] as const;
export type Milestone = (typeof MILESTONES)[number];
export type Verify = "verified" | "pending" | "unverified";

/** Who issues a carrier's code: SMDG a line's, NMFTA an NVOCC's SCAC, IATA an airline's two-character designator. */
export type CarrierProvider = "SMDG" | "NMFTA" | "IATA";
export type Org = {
  /** the version of the GT&C the company accepted, when, and the person who accepted it for the company (gtc.ts) */
  accepted?: Accepted & { person: string };
  /** registered by a company a broker had recorded as its client off Sila, on this day: it took up that record (one company
   * a commercial registration), and the record's files open to it once Sila has verified it (owner's decision 7;
   * the simulation, SIM-S1-008, SIM-S3-011) */
  fromRecord?: string;
  id: string;
  kind: OrgKind;
  name: Bi;
  short: Bi;
  country: string;
  city: Bi;
  profile?: Profile;
  verified: Verify;
  member: boolean; // false: reached only by request links so far
  /**
   * Registered, and no one has confirmed its address yet (when): nobody's company until then. Its numbers and name
   * don't count against another registration's, and a registration with the same address takes its place (audit t2-02,
   * t3-10). Cleared the first time one of its people signs in from a confirmed address.
   */
  unconfirmed?: string;
  email: string;
  ids: { cr?: string; importLicence?: string; brokerLicence?: string; vat?: string; chamber?: string;
    /** an importer's code in Kuwait Customs' system (MicroClear), from registering with customs before its first import */
    customsCode?: string;
    /** an importer's GCC authorised economic operator certificate, its number and the GCC state whose customs issued it
     * (ISO 3166): the declaration states it in box 44 (Customs Circular 25/2026, Instruction 2/2025; audit LKW-014) */
    aeo?: string; aeoBy?: string;
    /** a bank's business identifier code (ISO 9362) and any company's legal entity identifier (ISO 17442), given with its papers */
    bic?: string; lei?: string };
  /** the customs code Sila's reviewer checked with customs (the declaration states any other as not verified: audit 228
   * KON-04) */
  customsCodeChecked?: string;
  /** When the company first accepted Sila's eBL terms (eblRulebook says which version, and by whom). */
  eblTerms?: string;
  /** the eBL Rulebook version the company accepted, by whose signature and when (accepted again on a new version) */
  eblRulebook?: { version: string; by: string; at: string };
  /**
   * A licensed plant's industrial exemption certificate from the Public Authority for Industry: its number, the day it
   * was issued, and the tariff codes (or headings) of the inputs it exempts from duty (GCC Unified Industrial
   * Regulation, Law 22/2009 Art. 17(1)). The importer's own record; each shipment's exemption is drawn on it.
   */
  industry?: { ref: string; on: string; codes: string[]; by: string; at: string };
  /** A carrier's or agent's modes of transport, as Sila's staff list it: files of other modes don't offer it. None: any. */
  modes?: Mode[];
  /** Suspended by Sila (a registry or licence problem): its people can't act until it is reinstated. */
  suspended?: { at: string; reason: string };
  /** Removed from Sila by its staff (registered by mistake, a duplicate, a test): out of every list, its people's access
   * ended; the record stays for the audit. */
  removed?: { at: string; reason: string };
  /** A government agency: the agencies it answers for, by KGAC's numbers in Kuwait's tariff (PAFN 2; PAI 5, 51–53). */
  agencies?: number[];
  /** Customs: the links its people made for colleagues to ask to join, and the asks made from them, each waiting for a
   * head to approve or refuse it. Customs' own: no one else reads them; an officer who isn't a head reads only its own links. */
  joins?: { links: JoinLink[]; asks: JoinAsk[] };
  /** A foreign company's verification, kept up to date all the time (research/18 §6). */
  kyb?: Kyb;
  /** Its account with Sila, where Sila charges per file (billing.ts): the files set up since charging began, and its
   * balance in fils. The company's own: no one else reads it. */
  billing?: { files: number; balance: number; off?: { at: string; by: string };
    /** its ask to have the balance given back, until the refunds leave nothing (audit 228 KBS-05) */
    refund?: { at: string; by: string } };
  /** What sanctions screening found on a company that isn't verified as a foreign company (its own checks hold its alerts). */
  alerts?: KybAlert[];
  /** Sila's due diligence on the party (docs/adr/0021): what the automatic checks found, for Sila's reviewers only. */
  dd?: Diligence;
  /** An importer: the products (6-digit HS codes) it has brought in before, from its earlier declarations. */
  imported?: string[];
  /** An importer's declared files, as an agency's projection gives them for its first-import rule (server
   * core/projection.ts): each file with when it was opened and its products (six-digit codes), never the file itself.
   * The rule counts only files opened before the one it judges, never that one (run C2: a file's own declaration made
   * its goods "imported before"). */
  declaredFiles?: { file: string; at: string; hs: string[] }[];
  /** The companies it has worked with on files (its suppliers, forwarders, brokers, banks, lines and buyers), kept when
   * a file is deleted or cleared: its own to read. */
  partners?: string[];
  /** A foreign supplier: whether its registration is for making goods or for trading them. */
  activity?: "maker" | "trader";
  /** Where it is: the street and postcode beside its city and country (an issuing carrier's address goes on its bills). */
  address?: { street: string; postCode?: string };
  /** Who its authority to sign (or, in Kuwait, its authenticated signatories) names as signing for it: on a request
   * link its signer is one of them. */
  signatories?: string[];
  /** A shipping line or NVOCC: its carrier code (SMDG for lines, SCAC from NMFTA for NVOCCs) and its standard terms. */
  carrier?: { code: string; provider: CarrierProvider; terms?: string };
  /** A supplier licensed in a free zone: goods coming out of one count as foreign goods (GCC Common Customs Law Art. 85, 88). */
  freeZone?: Bi;
  /** A foreign supplier: consignments an agency refused, as recorded from the agency's system (its record of failures). */
  refused?: { org: string; at: string; ref: string; outcome: Outcome; goods: Bi; file?: string }[];
};

/**
 * The things Sila checks about a foreign company from what it gave: that it exists in its country's registry, that the
 * person signing may sign for it, and, where it gave one (optional: the owner, 10 November), that the bank account on its
 * invoices is its own (kyb.ts kybKeysOf). Each check keeps where it was made.
 */
export type KybKey = "registry" | "signatory" | "bank";
/** `severity`: what a check that didn't pass found, for Sila's reviewer (high: can't be right as given; medium: look at it). */
export type KybCheck = { state: "ok" | "pending" | "suspended" | "missing"; at?: string; source: Bi; ref?: string; severity?: Severity };
/** How much a finding weighs for Sila's reviewer: high, it can't be right as given; medium, it needs a look. */
export type Severity = "high" | "medium";
/**
 * What monitoring found: a possible match on a sanctions list. Open until a Sila reviewer clears it or confirms it.
 * (`registry`, `bank` and `signer`: changes Sila watched before, kept on the record; it watches them no longer.)
 */
export type KybAlert = {
  id: string; at: string; kind: "registry" | "bank" | "signer" | "sanctions"; text: Bi;
  state: "open" | "cleared" | "confirmed"; decided?: { by: string; at: string; note: string };
  /** a sanctions screening's possible matches, closest first, for the reviewer to compare */
  matches?: SanctionMatch[];
};
/** A name on a sanctions list that screening found close to a company's name or its signatory's. */
/** the lists Sila screens against (docs/adr/0021) */
/** The sanctions lists Sila screens against, in the order it reads them (Kuwait's own last: audit 228 KRC-05). */
export const SANCTION_LISTS = ["un", "eu", "ofac", "uk", "us", "kw"] as const;
export type SanctionList = (typeof SANCTION_LISTS)[number];
/**
 * A possible match on a sanctions list, and why: the words of the two names matched one to one (`same`: the same word;
 * `spelling`: the same name in another spelling), and those left over on each side. No score: the rule is met or not.
 * (Matches recorded before the words were kept have none.)
 */
export type SanctionMatch = { list: SanctionList; ref: string; listed: string; words?: { ours: string; listed: string; how: "same" | "spelling" }[]; unmatched?: { ours: string[]; listed: string[] }; countries?: string[]; programs?: string[] };
/**
 * `since`: verified (by Sila's reviewer, on its application) and monitored since. `asked`: Sila asked the supplier, on
 * its link, for what verifies it, with no period (`due` and `lapsed`: the period asks made before 18 October 2026 had).
 * `given`: what the supplier gave. `refused`: Sila's reviewer rejected its application, and why (it gives again).
 */
export type Kyb = { checks: Record<KybKey, KybCheck>; since?: string; alerts: KybAlert[]; asked?: { at: string; due?: string; lapsed?: string }; given?: KybGiven; refused?: { at: string; reasons: Bi[]; by?: string };
  /** the last change a verified supplier made to what verifies it, from where, and whether its buyers were told */
  changed?: { at: string; what: KybKey[]; from: "link" | "workspace"; told?: true };
  /** further accounts its invoices may be paid to, each given by the verified supplier in its workspace with its own
   * bank's letter and checked as the first was (the owner, 3 November) */
  accounts?: KybAccount[] };
/** An account a verified supplier added: the number as it entered it, its bank, its bank's letter, and Sila's check of it. */
export type KybAccount = { id: string; iban: string; bank?: string; letter: string; at: string; by: string; check: KybCheck };
/** What a foreign supplier gives Sila to verify it: its registry extract (a document) and what it states, who signs, and the account if it chooses. */
/** `auth`: the authority to sign it gave beside its extract (a board resolution or power of attorney), for a signer the
 * extract doesn't name (the owner, OD-78). */
/** A sending of originals by courier or with the truck: who recorded it, when, the courier and its tracking number, what
 * it carried; `later`, the original certificates signed after the courier left, in a second sending (OD-55). */
export type OriginalsSending = { by: string; at: string; courier?: string; ref?: string; what?: OriginalsSet; later?: { by: string; at: string; courier?: string; ref?: string; certs: DocType[] }[] };
export type KybGiven = { at: string; extract?: string; letter?: string; auth?: string; registryNo?: string; authority?: string; issued?: string; signatory?: string; title?: string; iban?: string; bank?: string };

/**
 * The checks Sila's due diligence makes on every party automatically (docs/adr/0021), beside the sanctions screening:
 * politically exposed people among those who act for it, its record at the Global LEI register, who owns it, adverse
 * media, and its contact domain. Country risk and the bank account are read from what Sila already holds.
 */
export const DD_KEYS = ["pep", "registry", "ownership", "media", "domain", "papers"] as const;
export type DdKey = (typeof DD_KEYS)[number];
/**
 * What the papers check found on one paper, from the files Sila holds: a file Sila made itself, not one the issuer
 * issued (`made`); a file another company gave Sila first (`copied`); a registry extract issued more than six months
 * ago (`old`). (A paper's number and expiry against the registration are review.ts's.)
 */
export type PaperFinding = "made" | "copied" | "same" | "old";
/** One thing a check found, for the reviewer to compare: a name, what it says, and where to see it (papers: which paper, what about it). */
export type DdItem = { label: string; detail?: string; url?: string; paper?: DocType; /** the paper's number, as given */ number?: string; finding?: PaperFinding; /** the paper it is about, when the party gave several of a kind */ doc?: string };
export type DdCheck = {
  key: DdKey;
  /** clear: nothing found; found: something for Sila's reviewer; none: the source holds nothing on the party; failed: the source couldn't be read */
  state: "clear" | "found" | "none" | "failed";
  at: string;
  /** where the check was made */
  source: Bi;
  note: Bi;
  items?: DdItem[];
  /** registry: the record's LEI, entity status (ACTIVE, INACTIVE) and LEI status (ISSUED, LAPSED, …), and the number
   * it is registered under at its registration authority */
  lei?: string; entity?: string; registration?: string; registeredAs?: string;
  /** ownership: the parents' countries (ISO codes) */
  countries?: string[];
  /** domain: the address is on a free mail service; how many days ago the domain was registered; reserved for examples
   * (example.com, .test), so no company holds it; doesn't exist in the DNS; its mail goes to a throwaway mail service
   * (the mail server that takes it) */
  freeMail?: boolean; ageDays?: number; reserved?: boolean; exists?: boolean; throwaway?: string;
  /** papers: the papers (their documents' ids) whose number is printed in the file's own text, as Sila read it; and
   * those that carry no text to read (a scan or a photo) */
  read?: string[]; scans?: string[];
  /** the papers whose number is too short to look for in their text (diligence.ts numberPrinted) */
  short?: string[];
  /** Sila's reviewer on what was found: relevant (the same person, a real concern) or not, as the reviewer answered it
   * (on Screening or the party's card). `verification`: only on a record written before FE-101, when a verification
   * stood in for the answer (diligence.ts answerOf, weighingOf read it as the weighing it was) */
  review?: { relevant: boolean; by: string; at: string; note: string; verification?: string };
  /** weighed on this verification, with the reviewer's reason as written: not asked again as a decision (SIM-S3-008),
   * and still open to the reviewer's answer, relevant or not (FE-101) */
  weighed?: { verification: string; by: string; at: string; note: string };
};
export type Diligence = { at: string; checks: DdCheck[] };

/**
 * Someone at a company (or a customs post). `role`: their job title. `admin`: adds and removes people (for customs, the
 * head of the post). `licence`: a broker's own customs broker licence, KGAC's to issue to a person (Law 10/2003 Art. 109,
 * 113), with the name it is in (`licenceName`), the day it runs out (`licenceExpires`) and its holder's Civil ID
 * (`civilId`); with it, once Sila has checked it (`checking` cleared) and while it is in date, they approve declarations.
 * A company's registration makes no one a broker (audit 228 KON-03). `post`: the customs post an officer works at (none for the pre-arrival desk).
 * `invited`: added by a colleague and not signed in yet. `left`: access removed; kept so the history still names them.
 */
/** One numbered part of a PDF Sila made: its fingerprint, size and pages. */
export type PdfPart = { sha256: string; size: number; pages: number };
/** The version of the GT&C and privacy policy accepted (gtc.ts), and when: by ticking it on registering, by acting on a
 * link whose page says acting accepts it, or by accepting a new version in the app (audit 228 KBS-12). */
export type Accepted = { version: string; at: string };
export type Person = { id: string; org: string; name: Bi; role: Bi; email: string; admin?: boolean; accepted?: Accepted; licence?: string; licenceName?: string; licenceExpires?: string; civilId?: string; post?: string;
  /** at customs: reads the post's whole journal, given by its head (audit 228 KGV-06; policy.ts readsPostJournal) */
  journal?: boolean; invited?: string; checking?: string; left?: string;
  /** invited, and the invitation e-mail never went (past its time, held or failed): as the server's outbox has it, in
   * the team's own view, never stored (audit UI-06) */
  inviteMail?: "expired" | "held" | "failed";
  /** Sila's newest e-mail to this person never went (refused, or past its time unsent): shown to their own company,
   * whose admin corrects the address (projection.ts). */
  mailFailed?: true;
  /** customs: the post's arrivals in the day's e-mail (counts and a link only) */
  digest?: boolean;
  /** the day's e-mail of what is new in their workspace: on unless false */
  daily?: false;
  /** when the last day's e-mail went */
  digestAt?: string;
  /** a request link's contact Sila knows only by e-mail: named by the name they sign with, or give at sign-up */
  unnamed?: true;
  /** at Sila's own company: what this seat may do (none given: every permission with the admin switch on, the
   * everyday work without it, roles.ts permsOf) */
  perms?: Perm[];
  /** at Sila's own company: its owner, who holds every permission and can't be removed; one at a time */
  owner?: true };

/**
 * A customs post's own settings, approved by its head (research/10 A5): how many days' notice it asks for, and which
 * document rules apply to files arriving there. Rules Sila adds after the head's last approval wait for the next one.
 */
/**
 * A month's integrity brief for a post, made by Sila at the start of the next month from the files shared with the
 * post during it: the figures, and the PDF kept with its fingerprint.
 */
export type Brief = { id: string; post: string; month: string; at: string; figures: import("./brief").BriefFigures; pdf: { sha256: string; size: number; pages: number } };
/**
 * A link someone at customs passes to colleagues to ask to join, until a day, from addresses at one e-mail domain when
 * they give one. No post: who joins may work at a post or at headquarters, and a head places them. The link carries a
 * code the server makes from its id; it is never stored. Switched off by its maker or a head, or by its maker's next one.
 * (`post`: links made before, for the maker's post.)
 */
export type JoinLink = { id: string; post?: string; by: string; at: string; until: string; domain?: string; off?: { at: string; by: string } };
/** Someone asking to join from a link, their address confirmed, until a head approves (then invited) or refuses; the
 * language they asked in, which Sila writes to them in. */
export type JoinAsk = { id: string; link: string; post?: string; name: string; email: string; title?: string; lang?: "en" | "ar"; at: string;
  decided?: { ok: boolean; by: string; at: string; person?: string } };

/**
 * A post's own way of working, set by its head. `notice`: the days before arrival the head asks a file to be sent, once
 * a head sets them (`noticeBy`): no rule sets a pre-arrival notice, each administration sets its own (WTO Trade
 * Facilitation Agreement Art. 7.1), so there is none until then. What a file needs is not a post's: the documents a
 * declaration needs are the law's and the Director General's (GCC Common Customs Law Art. 48), the same at every post.
 */
export type PostConfig = { notice?: number; noticeBy?: { at: string; by: string } };

/**
 * The most characters each field a sender states about a document takes, and each of its lines: the server refuses a
 * longer one (server/src/core/registry.ts), so the form says which field before it is signed.
 */
export const ENTERED_MAX = {
  number: 80, incoterm: 80, vessel: 120, voyage: 60, flight: 120, plate: 80, container: 500, issuingBody: 200, entitlement: 80,
  producerName: 200, consigneeName: 200, notifyName: 200, agentName: 200, verifyRef: 80, body: 120, gcc: 80, pol: 120, pod: 120, creditRef: 80, buyerName: 200, availableWith: 120,
  rules: 40, amendment: 40, marks: 500, shipperName: 200, goodsAsPrinted: 500, deliveryAt: 120, creditGoods: 2000, creditConditions: 2000, receiptAt: 120, finalAt: 120, payBank: 140, payAccount: 60, haulier: 200, seals: 200,
} as const;
export const LINE_MAX = { desc: 500, unit: 30, batch: 60, model: 120, packSize: 60, container: 20 } as const;
/**
 * The most characters the server takes for each kind of text a person types into a command (server/src/core/registry.ts
 * builds its schemas from these), and that every field of the screens holds as it is typed (audit FC-101: a field that
 * took more than the server does was refused only after the act, its field unnamed). One table for both; a field of a
 * document's details reads ENTERED_MAX or LINE_MAX, a bill of lading's BL_MAX. `search` is a list's own filter, never
 * sent; `secret` a password, held by Keycloak.
 */
export const TEXT_MAX = {
  carrierCode: 4, bic: 11, signCode: 12, hs: 12, code: 20, lei: 20, amount: 24, paperNo: 40, day: 40, label: 60, iban: 64,
  ref: 80, title: 120, name: 200, line: 200, search: 200, domain: 253, email: 254, secret: 256, short: 300, note: 500,
  reason: 1000, text: 2000, terms: 4000,
} as const;
/** The most characters each field of a bill of lading drafted in Sila takes (registry.ts saveBl). */
export const BL_MAX = { number: 60, vessel: 120, voyage: 60, pol: 120, booking: 35, marks: 1000, desc: 500, kind: 60, hs: 20, container: 20, seal: 30, terms: 50_000 } as const;
/** How many of a document's lists Sila takes, and the ranges of its figures: the server holds them (core/registry.ts),
 *  and the form says each before signing, with its field. */
/** The days a customs post may ask files before arrival (setPostConfig): 0, none, to this, whole days. */
export const POST_NOTICE_MOST = 30;

export const ENTERED_LIMITS = {
  // (a consolidated invoice of spare parts or building materials runs to thousands of lines: audit ARC-11)
  lines: 5000, batches: 500, models: 500, calls: 40, terNumber: 80,
  coverMin: 100, coverMax: 200, presentationMin: 1, presentationMax: 365, toleranceMax: 50,
  // (an amount, a quantity or a weight, and a count of packages, wherever the form takes one: the wizard's value, a
  // document's figures; the server's bound said before signing, never "isn't in the form Sila expects", audit FC-101)
  amountMax: 1e12, packagesMax: 1e9, usanceMin: 1, usanceMax: 720, yearMin: 1900, yearMax: 2100,
  // (the years a day typed into any date field may fall in: the form's and the server's, one bound, audit R3-5-005; from
  // 1990, as no trade paper Sila takes is older, so a Hijri year typed as Gregorian is never a day 578 years back: audit
  // 228 KDR-09, day-typed.ts fromHijri)
  dayYearMin: 1990, dayYearMax: 2200,
  /** the Hijri years a typed day is read in (Umm al-Qura), its Gregorian day kept */
  hijriYearMin: 1300, hijriYearMax: 1500,
} as const;

/** Every document type Sila carries (the library, research/08 §3). The checklist uses a subset. */
export const DOC_TYPES = [
  // transport and title
  "BL", "EBL", "HBL", "FBL", "BIMCO", "SWB", "TELEX", "AWB", "HAWB", "CMR", "CIM", "MANIFEST", "ARRIVAL", "DO", "WR",
  "BKRQ", "BKCF", "SI", "VGM", "DGD", "MATE", "LOI", "DN", "DMG", "SURVEY", "TEMP", "MASTER", "SHIPADV",
  // commercial
  "INV", "PROFORMA", "PL", "WEIGHT", "PO", "ORSP", "CONTRACT", "BOM", "FREIGHT", "REPAIR", "BENCERT",
  // origin (the GCC and Arab certificates are forms of COO)
  "COO",
  // certificates, permits and approvals
  "HEALTH", "PHYTO", "VET", "HALAL", "FOOD", "PAAF", "MOH", "RELREQ", "KTIR", "GTEC", "COC", "TYPE", "DOCONF", "CHEM", "AGENCY", "VEHEX", "SDS", "COA", "FUMIGATION", "INSPECTION", "DUALUSE", "FREESALE", "CITES", "VTITLE",
  // finance and insurance
  "LC", "BOE", "PN", "GUARANTEE", "INSCERT", "INSPOL", "CLAIM", "PAYREQ", "REMIT", "SETTLE", "DCA", "BANKADV", "FINLETTER",
  // company papers
  "CR", "IL", "SIG", "ADDRESS", "MANDATE", "KCCI", "CBL", "EXTRACT", "BANKREF", "UBO", "AUTH", "BANKLIC", "KPALIC", "AGENTAPPT", "CARRIAGE",
  // customs and port
  "DECL", "CHECKREP", "PRE", "RELEASE", "DUTY", "EXEMPTION", "EXPORTDECL", "ENTRYDECL", "TIR", "ATA", "GATE", "NODISPOSE",
  // general
  "COVER", "NOTE", "VCOPY", "WARRANTY", "CHARTER", "INTENT", "OTHER",
] as const;
export type DocType = (typeof DOC_TYPES)[number];
/** What the goods did at a GCC port a transport document says they were loaded at: cleared there (entered the customs
 * union), kept in a free zone or a warehouse, or only transhipped under customs control (GCC Common Customs Law, Arts. 85,
 * 88; the customs union collects duty once, at the first point of entry). */
export const STOP_ANSWERS = ["cleared", "zone", "tranship"] as const;
/** Whether goods of Kuwait's own origin, coming in from abroad, are goods Kuwait exported coming back (GCC Common
 * Customs Law, Art. 105: returned without duty against their Kuwaiti export declaration): the importer's side says it. */
export const RETURN_ANSWERS = ["returned", "not"] as const;
/** Whether a right-hand drive vehicle on the file falls under an exception of Article 41 of Decision 76/1981, which the
 * broker confirms (customs' prohibited list, item 19; audit 228 KRG-07). */
export const VEHICLE_EXCEPTION_ANSWERS = ["excepted", "not"] as const;
/** What gaming machines or casino chips on a file are for, as the importer's side says: for gambling (they pay out money,
 * or play for it), barred outright; arcade games that pay out no money, admitted (audit 228 KRG-12). */
export const GAMING_ANSWERS = ["gambling", "arcade"] as const;
/** Where a correction of the vessel's manifest stands, as the forwarder or the carrier's agent marks it (audit 228 KDT-07). */
export const MANIFEST_FIX = ["filed", "requested", "accepted"] as const;
/** Why a file is cancelled, as a choice every party reads in its own language; anything else is the person's own words
 * (audit 228 KCF-10: a cancellation is final, a new file carries a shipment that goes ahead after all). */
export const CANCEL_REASONS = ["orderCancelled", "supplierWontShip", "openedTwice", "openedByMistake", "soldElsewhere", "notCleared", "cannotImport"] as const;
export type CancelReason = (typeof CANCEL_REASONS)[number];
export type GccStop = { cc: string; place: Bi; answer?: (typeof STOP_ANSWERS)[number]; at?: string; by?: string };

/** Goods types that add documents to the checklist (KGAC configures restrictions per HS code, note 13 §6.2 [K45]). */
/**
 * The brands a used vehicle's certificate of title or registration may carry on its status, as the exporting country
 * prints them, that bar it from Kuwait (PAI's list under Ministerial Resolution 33/2025, from 22 May 2026), and the
 * vehicle modified. `clean`: none of them.
 */
export const TITLE_BRANDS = ["clean", "salvage", "junk", "scrap", "total_loss", "flood", "severe_damage", "structural_damage", "fire", "lemon", "unbuildable", "taxi", "police", "government", "modified"] as const;
export type TitleBrand = (typeof TITLE_BRANDS)[number];
export const GOODS_KINDS = ["general", "food", "meat", "agri", "medical", "regulated", "radio", "chemicals"] as const;
export type Goods = (typeof GOODS_KINDS)[number];
export const LAYERS = ["baseline", "mode", "origin", "goods", "terms", "payment"] as const;
export type Layer = (typeof LAYERS)[number];
/** How the importer pays the supplier: decides where the original documents go. */
/** What a shipment may be exempt from duty on (exemptions.ts). */
export const DUTY_BASES = ["industry", "investment", "military", "diplomatic", "charity", "sme", "returned", "repaired"] as const;
export type DutyBasis = (typeof DUTY_BASES)[number];
/** (`ncv`: goods of no commercial value, samples or replacements sent free of charge: nothing is paid) */
export const PAYMENT_KINDS = ["advance", "open", "cad", "lc", "ncv"] as const;
export type Payment = (typeof PAYMENT_KINDS)[number];
/**
 * Paid through the banks: a letter of credit (UCP 600) or a documentary collection (URC 522), where the documents, and
 * with a bill to order the title to the goods, pass from the seller's bank to the buyer's. Advance payment, open account
 * and goods of no commercial value send them directly. The one test of it: every reader calls this.
 */
export const throughBanks = (s: { payment?: string }) => s.payment === "lc" || s.payment === "cad";
/** The payments that send the documents directly, outside the banks (throughBanks): every list of them is this one. A
 *  file whose payment isn't stated is outside the banks too (workflow/flows.ts holds). */
/** A sale's payments: every one but goods of no commercial value, which nobody pays for (the proforma, the deal's steps). */
export const SALES: Payment[] = PAYMENT_KINDS.filter((p) => p !== "ncv");
/** The file's importer itself, as a company: its name and the part it plays. Who stands for it on the file, sees and
 * does its part, is engine.ts importerSeat; this is only for naming it. */
export const importerItself = (s: Partial<Pick<Shipment, "importer">>, org?: string) => !!org && org === s.importer;
export const OUTSIDE_BANKS: Payment[] = PAYMENT_KINDS.filter((p) => !throughBanks({ payment: p }));
/** A file its bank may finance: paid through a credit, or a collection against payment (FINANCING below). */
export const financeable = (s: { payment?: string; collection?: string }) => s.payment === "lc" || (s.payment === "cad" && s.collection !== "da");
/**
 * How the importer's bank finances the goods, where it pays for them through a credit or a collection against payment:
 * an import loan against a trust receipt (the bank pays, and releases the documents against the importer's trust
 * receipt, repaid later), or Murabaha (the bank buys the goods, the transport document made out to its order, and sells
 * them to the importer on deferred payment before releasing the documents: AAOIFI Shari'ah Standard No. 8).
 */
export const FINANCING = ["trust_receipt", "murabaha"] as const;
export type Financing = (typeof FINANCING)[number];
/**
 * The bank's own product for an Islamic financing of the goods (the bank buys them and sells them on), as its letter
 * names it: each bank has its own terms, which its letter carries (the owner, audit 228 KTF-14).
 */
export const FINANCING_PRODUCTS = ["murabaha", "musawama", "wakala"] as const;
export type FinancingProduct = (typeof FINANCING_PRODUCTS)[number];
/** A documentary collection: documents against payment (D/P) or against acceptance of a draft (D/A), URC 522 Art. 7. */
export const COLLECTIONS = ["dp", "da"] as const;
export type Collection = (typeof COLLECTIONS)[number];
/** Who owes a rule's document: a party by its role; "freight" is the forwarder that bills the freight, else the importer. */
export const RULE_OWNERS = [...PROFILES, "broker", "agent", "freight"] as const;
export type RuleOwner = (typeof RULE_OWNERS)[number];
/** Where the goods come from, as Kuwait's rules group origins. */
export const ORIGIN_GROUPS = ["gcc", "non_gcc", "arab", "other"] as const;
export type OriginGroup = (typeof ORIGIN_GROUPS)[number];

export type Line = {
  desc: Bi;
  hs: string; // 12-digit GCC tariff code
  /** the code is the file's: the document gave none, and Sila matched the line to the file's goods (audit DCT-07) */
  fileCode?: true;
  qty: number;
  unit: string;
  unitPrice: number;
  value: number;
  netKg: number;
  grossKg: number;
  packages: number;
  /** the kind of its packages, as a UN/ECE Recommendation 21 code (catalog: PACKAGE_KINDS) */
  kind?: string;
  origin: string;
  /** its invoice's currency, where the file's invoices are in more than one (docOf joining them): each line is converted
   *  at its own currency's rate, never added to another currency's */
  currency?: string;
  /** food, as the packing list gives each item (PAFN Resolution 6/2023 Art. 15): its batch, production and expiry dates */
  batch?: string;
  /** food, as the packing list gives each item: the size of its packages, "12 x 1 kg" (Art. 15), and the container it is
   *  in, where the consignment fills more than one (Art. 18(6); audit DOC-008) */
  packSize?: string;
  container?: string;
  produced?: string;
  expires?: string;
  /** a regulated product's model or size, as the inspection report names it */
  model?: string;
  /** a vehicle's year of manufacture, as the invoice gives it: its tariff line and whether it may be imported turn on it
   * (MOCI Resolution 59/2010, Art. 2) */
  year?: number;
  /** the duty paid on it at a GCC first point of entry, as that declaration gives it by line (audit 228 KRL-04) */
  duty?: number;
  /** a stand-in from the codes the importer gave when opening the file: only its code and origin are firm */
  estimate?: true;
  /** a stand-in for a further supplier's goods: the number of that supplier's invoice on the file (its first is 1) */
  part?: number;
};

/** The file a document came in as: its name and size, and on the server the SHA-256 of its bytes. */
export type DocFile = { name: string; size: number; sha256?: string; mime?: string };

export type Doc = {
  id: string;
  type: DocType;
  number: string;
  shipment?: string;
  issuer: string; // org that issued it (for papers: the issuing authority's holder org)
  submittedBy: string; // org that submitted it into Sila
  /** the party it is from, when another party on the file added it for that party: received outside Sila, unsigned by it */
  addedFor?: string;
  person: string; // person id who signed and sent
  /** the name its signer typed with the e-mailed code, where it isn't its person's own: another of the company's
   * signatories signing on its contact's link (the signature records it, routes/sign.ts; round 2 FC-112) */
  signedAs?: Bi;
  at: string;
  version: number;
  supersedes?: string;
  /** a new version of a letter of credit its bank sent as an amendment: it binds the beneficiary once it accepts it
   * (UCP 600, Art. 10); until then the credit stands as before */
  /** `on`: the amendment's own date (MT707 field 30), kept apart from the credit's issue date (field 31C), which stays
   * the document's date: an amendment never reissues the credit (UCP 600 Art. 10; audit t4-07) */
  amendment?: { no: string; state: "pending" | "accepted" | "rejected"; at?: string; by?: string; on?: string };
  fingerprint: string;
  source: "member" | "link" | "papers";
  /** the uploaded file (live mode: the fingerprint is its SHA-256) */
  file?: DocFile;
  // what Sila read from the document
  date: string;
  /** a bill of lading's on-board notation: the day the goods were shipped on board, which is the date of shipment where
   * the bill states it (UCP 600 Art. 20(a)(ii)); else the bill's date is */
  onBoard?: string;
  currency?: string;
  incoterm?: string;
  lines?: Line[];
  total?: number;
  packages?: number;
  grossKg?: number;
  netKg?: number;
  /** the shipping marks printed on the packages, as a packing list gives them */
  marks?: string;
  /** a document read as several together (each supplier's invoice or packing list, engine.ts together): how many, never stored */
  parts?: number;
  consignee?: string; // org id named as consignee on the transport document
  /** the consignee as the document prints it, where it is no company on the file ("someone else"): kept as stated, so
   *  the consignee check runs on what the document says (audit t3-03; UCP 600 Arts. 19 to 22) */
  consigneeName?: string;
  /** the notify party a bill of lading names: a company on the file, or "" for someone else, its name as printed in
   * notifyName; kept as stated, so the notify check runs on what the bill says (audit 228 KDT-01) */
  notify?: string;
  notifyName?: string;
  holder?: string; // licence holder org id (IL)
  validUntil?: string; // a letter of credit: its expiry
  /** a used vehicle's certificate of title or registration: its VIN, its first registration, the brand its status
   * carries, and which side its steering is on (Ministerial Resolution 33/2025; audit 228 KRG-07) */
  vin?: string;
  firstReg?: string;
  titleBrand?: TitleBrand;
  drive?: "left" | "right";
  /** a letter of credit: the latest date the goods may ship, and the documents it calls for */
  latestShipment?: string;
  creditBy?: string; // a proforma under a credit: the day the buyer is to open the credit by, if it says
  calls?: DocType[];
  /** an invoice under a letter of credit: the credit's number, as the invoice states it */
  creditRef?: string;
  /** a commercial invoice whose goods ship in parts, each part on a file of its own (partial shipments): the part a file
   * carries is what its own packing list lists, at the invoice's prices (engine: lotOf) */
  partial?: boolean;
  /** an invoice on a D term (DAP, DPU, DDP): what its price includes after import and it shows apart (Kuwait's duty and
   * taxes, the delivery after import), in its currency; customs values the goods without it (WTO Valuation Agreement,
   * note to Art. 1, which the GCC rules follow) */
  afterImport?: number;
  /** a commercial invoice: the buyer it is made out to, as it prints it (under a credit, the applicant: UCP 600 Art. 18(a)(ii)) */
  buyerName?: string;
  /** a pro-forma or an invoice: the seller's bank as it states it (the bank, its BIC, the account): where a credit is
   * advised to the seller, and where it is paid */
  payBank?: string;
  payBic?: string;
  payAccount?: string;
  /** (a transfer confirmation names the account it paid in `payAccount`) */
  /** an insurance certificate or policy: the premium paid for the cover (in `currency`), which customs adds to the value */
  premium?: number;
  /** the premium's own currency where it is paid in another than the sum insured's (a Kuwaiti insurer's KWD premium on
   *  cover in USD): customs converts it at its own rate (run C14) */
  premiumCurrency?: string;
  /** an insurance certificate or policy: the Institute Cargo Clauses it covers on, (A) the widest, or other cover
   * (Incoterms 2020 CIF A5, CIP A5; UCP 600 Art. 28(g); OD-49) */
  clauses?: "A" | "B" | "C" | "other";
  /** an insurance certificate or policy: the day its cover takes effect, where it states one apart from its own date
   * (dated after shipment, it must show cover effective by the shipment: UCP 600 Art. 28(e)) */
  effective?: string;
  /** a letter of credit: the insurance cover it calls for, in % of the CIF or CIP value (110 where it doesn't say, UCP 600 art. 28 (f)) */
  cover?: number;
  /** a letter of credit: the bank it is available with, as it names it ("Any bank" when any bank may take the documents) */
  availableWith?: string;
  /** a letter of credit: the rules it is subject to, as field 40E of the MT700 states them ("UCP LATEST VERSION"; "EUCP
   * LATEST VERSION" where documents may be presented electronically, the eBL among them: eUCP 2.1) */
  rules?: string;
  /** a letter of credit: the days after shipment the documents are presented within, where it sets its own (UCP 600 Art. 14 c) */
  presentationDays?: number;
  /** a letter of credit: the tolerance on its amount, in % more ("about" a sum: 10, UCP 600 Art. 30 a; field 39A's first
   * figure) */
  tolerance?: number;
  /** a letter of credit: the tolerance on its amount, in % less (field 39A's second figure; audit INT-010) */
  toleranceLess?: number;
  /** a letter of credit: how it is available (field 41a: by sight payment, deferred payment, acceptance, negotiation or
   * mixed payment; UCP 600 Art. 6(b)) and, paid later, its tenor in days from sight or from the bill's date (fields 42C,
   * 42P; audit INT-003) */
  availableBy?: "sight" | "deferred" | "acceptance" | "negotiation" | "mixed";
  usanceDays?: number;
  usanceFrom?: "sight" | "bl";
  /** a letter of credit: whether it allows partial shipments, as field 43P of the MT700 states it; where it doesn't say,
   * they are allowed (UCP 600 Art. 31 a) */
  partials?: "allowed" | "not allowed";
  /** a letter of credit: whether it allows transhipment, as field 43T of the MT700 states it; where it doesn't say, it is
   * allowed (UCP 600 Arts. 19-24 regulate it only where the credit prohibits it) */
  tranship?: "allowed" | "not allowed";
  /** a bill of lading or sea waybill: the port it states the goods are transhipped at, where it states one (UCP 600
   * Arts. 20(b), 21(b): unloading from one vessel and reloading to another between the ports of loading and discharge) */
  transhipAt?: string;
  /** a transport document: its shipper and its description of the goods, as it prints them, and a bill of lading's place
   * of delivery, where it states one past the port of discharge: for the broker to read beside the invoice, never
   * compared by a check (people describe goods differently; the owner, audit 228 KDT-02, KDT-11) */
  shipperName?: string;
  goodsAsPrinted?: string;
  deliveryAt?: string;
  /** a letter of credit: who its documents-required clause (field 46A of the MT700) asks the transport document to be
   * made out to: to the order of the issuing bank, the issuing bank, or the applicant (ISBP 821 E5, E6) */
  consigneeAsked?: "order_issuing_bank" | "issuing_bank" | "applicant" | "order_shipper";
  /** on a credit: what its documents-required clause (field 46A) asks the commercial invoice itself to state: each line's
   * origin, its packages, weights and marks, both or neither (bank.ts invoiceStatesUnderCredit); unstated, not known */
  invoiceStates?: "origin_packing" | "origin" | "packing" | "neither";
  /** a letter of credit, as the MT700 words it: the goods it describes (field 45A), its additional conditions (47A), its
   * confirmation instructions (49), its places of taking in charge or receipt and of final destination (44A, 44B), and
   * whether it states its amount or the goods' quantity "about" or "approximately", which allows 10% either way (UCP 600
   * Art. 30(a)). Read from the uploaded credit and confirmed by its sender (the owner, audit 228 KTF-10, KTF-15) */
  creditGoods?: string;
  creditConditions?: string;
  confirmation?: "confirm" | "may_add" | "without";
  receiptAt?: string;
  finalAt?: string;
  about?: "yes";
  vessel?: string;
  voyage?: string;
  /** a bill of lading subject to a charter party: the charter party's date, as the bill states it ("freight payable as
   * per charter party dated ...", UCP 600 Art. 22 a) */
  charterParty?: string;
  /** an uploaded bill of lading: shipped on board, or received for shipment, whose on-board notation then dates the
   * shipment (UCP 600 Art. 20(a)(ii); audit DCT-03) */
  boarding?: "shipped" | "received";
  /** a delivery order: the number of the transport document it releases the goods under (the house bill's, under a
   * forwarder's; audit DCT-05) */
  releases?: string;
  /** a delivery order by sea: what its issuer released the goods against, as it states it (an original bill of lading
   * handed in, endorsed; the bill released by telex; the eBL surrendered; a bank's guarantee in its place): run C1, N15 */
  against?: "original" | "telex" | "ebl" | "guarantee";
  /** an uploaded bill of title: made out to order, or straight to the consignee it names (ISBP 821 E5, E6) */
  madeOut?: "to_order" | "straight";
  /** a forwarder's transport document: its own house bill, or the line's (or airline's) bill it passes on, as it says;
   *  which decides who issues the delivery order at arrival (audit t3-08) */
  issuedAs?: "house" | "line";
  /** the freight as the transport document states it: prepaid, or collect at destination */
  freight?: "prepaid" | "collect";
  flight?: string;
  /** a road consignment note's lorry: its tractor's plate, and its trailer's or semi-trailer's (audit 228 KRL-06) */
  plate?: string;
  trailer?: string;
  /** a TIR carnet: its holder, the haulier, as the carnet names it, and the customs seals on the load compartment */
  haulier?: string;
  seals?: string;
  container?: string;
  /** a house air waybill's master air waybill, the one the airline carries the consolidation under (the owner, OD-79) */
  masterNo?: string;
  pol?: Bi;
  pod?: Bi;
  /** the ports or places of loading and discharge as UN/LOCODE codes, when the sender picked them from its list (an
   * insurance document's `pol` and `pod`: the voyage it covers, from and to, UCP 600 Art. 28(f)(iii)) */
  polCode?: string;
  podCode?: string;
  legalised?: boolean;
  /** A road consignment note's sender ticked that it is on the CMR Convention's form: named so only then (docNamed; audit
   * 228 KDT-10: Kuwait, Saudi Arabia and Iraq are not party to the Convention, so the note is the carrier's own) */
  cmrForm?: boolean;
  /**
   * What an invoice's sender ticks: the invoice carries the exporter's signature and stamp and a statement of the goods'
   * origin, on which customs takes the origin from it in place of a certificate (Customs Instruction 43/2024). Unticked,
   * an invoice standing for the certificate is said, never barred (engine.ts runChecks; audit 228 KDT-05). Ticked the
   * same way from 30 October to 1 November 2026.
   */
  originCertified?: boolean;
  /** sent for a party's ask (Request a document): the company that asked, which alone sees it with its sender */
  asker?: string;
  issuingBody?: Bi; // chamber, ministry, carrier, agent, the bank that issued a letter of credit
  note?: Bi;
  ebl?: Ebl; // electronic bill of lading: title and its history
  charges?: number; // arrival notice: the agent's charges, KWD
  freeUntil?: string; // the delivery order (or the carrier's arrival notice): the last day of the carrier's free time, if it says
  returnBy?: string; // arrival notice: return the empty container by
  arrives?: string; // arrival notice: the day the goods arrive (or arrived), as it states (audit 228 KWF-06)
  /** a health certificate: the latest production date it covers, and the reference to verify it with the issuing authority */
  produced?: string;
  verifyRef?: string;
  /** what a certificate or inspection report covers: packages, net weight (or the gross, where it states only that: PAFN
   * Resolution 6/2023 Art. 19 asks the total weight), batches; models and quantity for KUCAS goods */
  covers?: { packages?: number; netKg?: number; grossKg?: number; batches?: string[]; models?: string[]; qty?: number;
    /** the file's goods lines (1, 2, …) it covers, where it covers only some: a further certificate covers the others */
    lines?: number[] };
  /** a KUCAS technical inspection report: the approved body that inspected, when, and the technical evaluation behind it */
  body?: string;
  inspectedAt?: string;
  ter?: { number: string; tested: string; cb?: boolean };
  /** a Gulf type-examination certificate: the reference of its entry on GSO's conformity tracking system (GCTS) is
   * `verifyRef`, the models it lists `covers.models`, its expiry `validUntil` */
  /** tyres or vehicles holding a GCC conformity certificate (no technical evaluation needed under KUCAS) */
  gcc?: string;
  /**
   * a manufacturer's declaration of conformity for radio and telecom equipment: what CITRA takes as the proof behind it
   * (Decision 153/2021): the CE marking with the EU declaration (Art. 6), test reports from an ISO/IEC 17025 laboratory
   * that is an ILAC member (Art. 7.2 (b)), or a certificate from an ISO/IEC 17065 body under a mutual recognition
   * agreement (Art. 7.3). The test report or certificate is `ter` (its number and date), the laboratory or body `body`,
   * the models `covers.models`.
   */
  basis?: "ce" | "lab" | "mra";
  /**
   * a certificate of origin: its form (a GCC or Arab certificate, for duty-free entry, or the general one), the country
   * whose chamber issued it, and the company it names as the producer: a party on Sila (`producer`), or its name as
   * the certificate prints it when it isn't one (`producerName`)
   */
  form?: "gcc" | "arab" | "general";
  issuedIn?: string;
  producer?: string;
  producerName?: string;
  /** a medical invoice's local agent, distributor or licensed branch, as it names it (MOH Resolution 340/2025 Art. 3(1);
   * audit DOC-009) */
  agentName?: string;
  /**
   * the customs declaration at the first GCC point of entry (issued in `issuedIn`, by the office in `issuingBody`):
   * whether it shows the duty paid there, for Kuwait's account, or the goods moved on in transit, duty suspended
   */
  dutyPaid?: boolean;
  /** the duty's entitlement number on that declaration, from its barcode, which the broker enters in the customs system
   * (Customs Instruction 104/2017) */
  entitlement?: string;
};

/** An electronic bill of lading: who holds title now, and every step that got it there (01 §7; research/08 §2.2). */
export type EblStep = {
  at: string; kind: "issued" | "endorsed" | "returned" | "surrendered" | "paper" | "amended" | "received" | "transferred"; by: string; to: string; note?: string;
  /** a bank's own reference for passing title on or returning it: its decision, in its own system */
  ref?: string;
  /** the person who took the step in Sila (none when another system did, over DCSA's standards) */
  person?: string;
  /** between platforms: the other platform, the party there, the other platform's answer (DCSA's code), and what
   * happened to the eBL on other platforms before it came to Sila. On a surrender or paper asked of the line or its
   * agent, DCSA's codes too: asked (SREQ, AREQ), accepted (SURR), refused (SREJ) */
  platform?: string; party?: string; code?: string; history?: EblElsewhere[];
};
/** One transaction on another platform's transfer chain (DCSA's action code, the parties by name, the platform). */
export type EblElsewhere = { action: string; by: string; to?: string; on: string; at: string };
/** A party on another eBL platform, by a DCSA identifying code: the platform's own, or an LEI or D-U-N-S number. */
export type OtherPlatformParty = { name: string; platform: string; code: string; codeList: string; codeListName?: string };
export type Ebl = {
  carrier: string; // org id of the issuing carrier
  form: "to_order" | "straight";
  /** on Sila (active), surrender or paper asked of its carrier or its agent and not yet answered (surrendering), handed in (surrendered),
   * switched to paper, on its way to another platform (transferring), or held there (elsewhere) */
  state: "active" | "surrendering" | "surrendered" | "paper" | "transferring" | "elsewhere";
  holder: string; // org id holding title now (the last on Sila, while it is elsewhere)
  platform: Bi; // where it was issued: Sila, or another platform it came from over the DCSA standard
  steps: EblStep[];
  /** with other systems over DCSA's standards: the transport document's checksum; the party it is going to on another
   * platform and why (a transfer, or a surrender to its carrier there); the shipper as the document names it; the
   * carrier as its own platform names it (an eBL that came from another platform); whether its carrier issued it into
   * Sila over DCSA's issuance API (and so answers surrenders over DCSA's surrender API); and what was asked of it */
  dcsa?: { td: string; to?: OtherPlatformParty; purpose?: "transfer" | "surrender"; shipper?: string; carrier?: OtherPlatformParty; api?: boolean; asked?: "delivery" | "paper";
    /** the day the document has the goods shipped on board, and their planned arrival, where it states them */
    onBoard?: string; eta?: string };
  /** an eBL issued in Sila, surrendering: what its holder asked (surrender for delivery, or paper originals instead), of
   * whom (the line's agent on Sila, or the line; paper only of the line), by whom and when. It is answered in Sila */
  ask?: { why: "delivery" | "paper"; to: string; by: string; at: string };
};

/** How a bill of lading prepared in Sila is issued: an eBL to order (title), a sea waybill (no title) or paper. */
export type BlKind = "ebl" | "swb" | "paper";

/**
 * A bill of lading the carrier side prepares and issues in Sila (research/13): the forwarder for a house bill, or the
 * shipping line. Pre-filled from the file; the shipper checks the draft; the issuer signs it as an eBL, a sea waybill
 * or paper. After issue, the holder can ask for an amendment, which the issuer makes as a new version.
 */
export type BlForm = {
  issuer: string;
  house: boolean;
  source: "form" | "pdf";
  state: "draft" | "checking" | "changes" | "approved" | "issued";
  number: string;
  shipper: string;
  consignee: string;
  toOrder: boolean;
  notify: string;
  vessel: string;
  voyage: string;
  pol: string;
  /** the port of loading's UN/LOCODE, picked from its list */
  polCode?: string;
  pod: string;
  onBoard: string;
  /** when the goods are expected at the port of discharge, from the carrier's schedule */
  eta?: string;
  containers: { no: string; seal: string }[];
  /** the issuer says the goods are part of a shared container (none of their own); unset until it says either way */
  shared?: boolean;
  /** each line of goods, and (with more than one container) the container it is in */
  goods: { desc: string; packages: number; kind: string; grossKg: number; cbm: number; hs: string; container?: string }[];
  marks: string;
  freight: "prepaid" | "collect";
  /** on paper, the number of originals issued: the full set */
  originals?: number;
  /** the carrier's booking reference, and its terms and conditions as printed on the bill */
  booking?: string;
  terms?: string;
  /** where the carrier takes and hands over the cargo: container yard, store door, or freight station */
  receipt?: "CY" | "SD" | "CFS";
  delivery?: "CY" | "SD" | "CFS";
  kind?: BlKind;
  notes: { at: string; by: string; text: string }[]; // the shipper's change requests, the holder's amendment requests
  /** sent back to its issuer because the goods on the file changed, not by the shipper (actions.ts correctDetails) */
  revise?: "goods";
  version: number;
  doc?: string;
  /** an amendment its holder asked: the bill as it stood when issued (`was`), restored if the issuer declines it or
   * the holder withdraws it before the issuer reissues */
  amend?: { at: string; by: string; text: string; was?: Omit<BlForm, "amend" | "notes"> };
};

export type ItemState = "to_submit" | "in_review" | "checked" | "needs_correction";

export type ChecklistItem = {
  key: string;
  type: DocType;
  label: Bi;
  owner: string; // org id responsible
  due: Milestone;
  /** unset until the dates it counts from are known */
  dueAt?: string;
  state: ItemState;
  doc?: string;
  rule?: string; // rule id it came from
  layer?: Layer; // which layer of the rules added it
  /** where it came from: the rules, the broker, a customs or agency question, the letter of credit (it calls for it),
   * the importer's bank, which asked the importer for it through its link, or the sale's terms (between the importer and
   * the seller: never what the declaration is made from) */
  addedBy: "rules" | "broker" | "customs" | "credit" | "bank" | "terms" | "asked";
  /** a document beyond the law's, asked for by a company on the file (addedBy "asked"): who asked */
  asker?: string;
  /** and the other companies on the file its asker or its sender shared it with (shareAsk), who see it too */
  sharedWith?: string[];
  /** its asker opened what was sent for it (openAsked): until then, the asker's step leads with it (the owner, 1 November) */
  opened?: { by: string; at: string };
  /** the bank that asked for it (addedBy "bank"), and when (for any document asked by a company on the file, addedBy
   * "bank" or "asked"): it goes to that bank once uploaded */
  askedBy?: string;
  askedAt?: string;
  /** when its sender was first asked for it, where that came once the file was under way (another supplier's invoice
   * and what its goods call for, a certificate moved to another supplier): nothing of it is due before that day
   * (engine.ts owedFrom) */
  owedSince?: string;
  /** what sets its due day, as the one formula (actions.ts redue) set it: its rule's milestone, before arrival where
   * customs needs it sooner, the credit's latest shipment date (MT700 44C), its last day to present (UCP 600 Art. 14(c)),
   * the day the proforma gives to open the credit, or the proforma's validity for a payment in advance. Every row says its
   * day by this, never by comparing its day with others (link-words.ts askedDueWords did, N180 and N183). */
  dueFrom?: "milestone" | "arrival" | "shipBy" | "presentBy";
  reason?: Bi; // why it needs correction, or the customs question
  question?: string; // customs question id that created it
  /** asked for by customs or an agency, with the importer to decide: who issues it (the supplier abroad), until the
   * importer's side asks them for it, or answers the request another way */
  from?: string;
  returnedBy?: string; // person who sent it back for correction by hand
  /** when it was sent back for correction, by hand or by a bank: the asker's step shows it waiting since then */
  returnedAt?: string;
  /** the bank that refused it in a presented set: the refusal is between the sale's parties and their banks */
  bankReturn?: string;
  /** a credit its bank issued: the amendment its applicant asked the bank for, until the bank sends one */
  amendAsked?: { reason: Bi; at: string; by: string };
  /** the credit's bank declined the last amendment asked of it, under its reference and with its reason: the credit
   * stands as issued (UCP 600 Art. 10(a)), and its row says so until another is asked or sent */
  amendDeclined?: { asked: Bi; at: string; by: string; ref?: string; reason: string };
  /** under a credit, a document presented to the bank: what the broker asked the importer to have corrected (the bank
   * examines the documents, and what the sale's parties do about them is the importer's to decide), and the importer's
   * answer: asked of the seller, or in its own words. Between the importer and its broker. */
  brokerAsk?: { reason: Bi; at: string; by: string; answer?: { at: string; by: string; seller?: true; text?: string } };
  /** a point the importer added to the seller's correction of a document the bank refused, until the corrected one is in.
   * Between the importer and the seller. */
  alsoAsked?: { reason: Bi; at: string; by: string };
  /** in a party's view only: the document is in, with the importer, and not released to them (docs/adr/0014) */
  held?: true;
  fromPapers?: boolean;
  agencies?: number[]; // the agencies Kuwait's tariff names for the goods, by KGAC's numbers, when they decided the item
  /** a transport document covering several invoices: the second invoice and on (2, 3, …), each with its packing list of
   * the same part; the first is the file's own (no part) */
  part?: number;
  /** a further certificate of its type for the same invoice (2, 3, …): goods its first doesn't cover, issued by another
   * body (a mixed food consignment's meat and grain; audit 228 KRL-01) */
  also?: number;
  /** when Sila last reminded its owner of it (the daily round) */
  remindedAt?: string;
};

export type CheckState = "pass" | "warn" | "fail" | "pending";
/** `why`: a failed check's reason for each document it sends back, where each has its own (document id → reason). */
/** `reused`: of its documents, the ones already on another file (the duplicate check), to be replaced by the one issued
 * for this shipment rather than corrected. */
export type Check = { key: string; label: Bi; state: CheckState; detail: Bi; docs: string[]; why?: Record<string, Bi>; reused?: string[];
  /** The law or a body bars the goods as they stand (a barred origin, a body's ban, the vehicle age limit): what lifts it,
   * said where the check is made. Every reader takes the bar from here, never from a list of check names: the importer's
   * next step flags it, customs' signals weigh it (the owner, 9 November: a new bar reaches every reader by itself). */
  bars?: Bi;
  /** A full ban: goods the tariff prohibits outright, a body's ban on them from their origin, or a barred origin. The one
   * finding that holds the licensed broker's approval; every other one flags (the owner, 5 December: "a full ban is a
   * full ban", everything else a flag). */
  ban?: true;
  /** Told to customs from the file's opening, before the goods ship (a duty-free claim, an export declaration, a document
   * on another file). */
  early?: true;
  /** The sale's parties' and their banks' own check, on documents customs doesn't see (the credit): never customs'
   * signal, nor kept as caught before the declaration. */
  parties?: true;
  /** Told to customs apart, by its own signal (a body's ban, measure by measure). */
  apart?: true;
  /** What customs' signal weighs when it fails, and why, where the check's own words say more than a failure. */
  weighs?: { level: "high" | "medium"; why: Bi };
  /** Its warning is a signal to customs too (an origin no certificate covers). */
  warnSignals?: true;
  /** What it found, as the facts a decision on it binds to (the price differences the importer agrees to). */
  about?: string[] };

export type DeclState = "not_ready" | "draft" | "approved" | "filed" | "audited" | "released";
export type Declaration = {
  state: DeclState;
  preparedBy?: string;
  preparedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  tempNo?: string;
  filedAt?: string;
  /** the day customs registered it in its system (YYYY-MM-DD), as the broker gave it with the number: the day its
   * duties are those of (GCC CCL Art. 13), apart from the moment it was recorded on Sila (audit R3-2-006) */
  registeredOn?: string;
  /** the exchange rates the declaration was approved, then filed, at (tariff.ts keepRates): its sheet converts at them */
  rates?: import("./tariff").KeptRates;
  /** the importer's and the broker's numbers as the declaration states them, kept once approved (audit DT-03) */
  parties?: { cr?: string; customsCode?: string; importLicence?: string; brokerLicence?: string; aeo?: string; aeoBy?: string };
  finalNo?: string;
  outcome?: Bi;
  auditedAt?: string;
  releasedAt?: string;
  duty?: { amount: number; paidAt?: string }; // the payment request MicroClear raised, in KWD; the importer pays on the customs eServices
  inspection?: string; // when customs inspects the goods, if the declaration was referred for inspection
  /** After the filing, what customs decided as MicroClear shows it, recorded on Sila by choice (by an officer or the
   * file's broker): the goods' physical examination and its result, and their release with MicroClear's reference. The
   * decision stays customs', in MicroClear (docs/adr/0028). */
  examination?: { result: "matches" | "differs"; note?: string; on: string; by: string; org: string; at: string };
  /**
   * Customs released the goods, as MicroClear shows it: marked on Sila by the importer or its broker (or an officer),
   * with the day and MicroClear's reference where the one marking it has it — the broker reads it in MicroClear, the
   * importer may only have its broker's word (the owner, 1 November). The release is customs' decision; the file's story
   * ends on it.
   */
  release?: { ref?: string; on: string; by: string; org: string; at: string;
    /** recorded by customs itself; otherwise the importer's side marked it from MicroClear, not checked (audit KWF-01) */
    customs?: true };
  /** goods an agency refused: their re-export declared, or their destruction under customs' supervision, as MicroClear shows it */
  /** the filing package Sila made on the server for this check report (a later report makes a new one); `parts`, where it is made in numbered parts (its documents'
   * files too large for one PDF: audit SC-08), every part in order, the first the one above */
  package?: { report: string; sha256: string; size: number; pages: number; at: string; parts?: PdfPart[] };
};

/**
 * Where the original bills of lading are: sent by courier, through the banks (cash against documents, letter of
 * credit), or not needed at all (telex release). One original goes to the shipping agent for the delivery order.
 */
/** A paper bill's originals: how they travel, how many the carrier issued (the full set), the courier's reference */
/** What a collecting bank does with documents that went unpaid: keep holding them, return them, or have the draft
 * protested and return it. */
export type CollectionInstruction = "hold" | "return" | "protest";
/** What the seller may instruct once its collection went unpaid (URC 522 Art. 26(c)(iii)), as its bank would on its
 * behalf: besides holding or returning the documents (protesting the draft), present them again on new terms (a reduced
 * amount, the charges waived), or release them, and goods consigned to the bank, to another party it names. */
export type UnpaidInstruction = CollectionInstruction | "amend" | "deliver";

/** What one sending of the originals carried: the bills' set, and the original certificates, as they were when sent (a
 * certificate signed later didn't go with it; manual run 7, M109). */
export type OriginalsSet = { bills: boolean; certs: DocType[] };
export type Originals = { how: "courier" | "bank" | "telex"; issued?: number; ref?: string; receivedAt?: string };

export type Question = {
  id: string;
  by: string; // person id (officer)
  org?: string; // the agency that asked; customs when absent
  at: string;
  text: Bi;
  type?: DocType; // the document it is about
  answerBy?: string; // the day the officer gave for the answer, if it gave one (no rule sets one: the asker does)
  state: "open" | "answered";
  answer?: { text: Bi; by: string; at: string; doc?: string };
  /** the conversation after the question: the importer's side answering, the officer replying, in order */
  /** `doc`: a document on the file the importer's side sent with its reply (the owner, 1 November: an answer carries one) */
  thread?: { by: string; org: string; at: string; text: Bi; doc?: string }[];
};

export type CustomsSide = {
  /** The importer's consent to customs and the agencies seeing the file before arrival (given at opening, or later). */
  shared: boolean;
  sharedAt?: string;
  sharedBy?: string;
  /**
   * When the file reached the post: the first time customs was sent documents it uses (the supplier's invoice among
   * them). Consent alone sends nothing; until then the post neither lists the file nor hears of it.
   */
  reachedAt?: string;
  /** When the importer withdrew customs' access to a file that had reached it (audit PRC-02, the owner, 5 December):
   * customs' desk keeps only its number, "Access withdrawn". Gone once it is shared again. */
  withdrawnAt?: string;
  /** The agencies the file reached: each was sent documents it uses, once the invoice confirmed the goods are its own. */
  agencies?: string[];
  /** The importer consented when it opened the file, before its broker accepted: shared once the broker does. */
  shareOnAccept?: boolean;
  /** The importer said no: as it opened the file with its broker named, or since. An appointment it signs for the file
   * asks again, unticked. */
  declined?: boolean;
  reviewed?: { by: string; at: string };
  questions: Question[];
  notes: { by: string; at: string; text: Bi }[];
  views: { by: string; at: string }[];
};

/**
 * An agency's side of a file it approves (PAFN for food, PAI for KUCAS goods): who opened it, the certificates checked
 * before arrival, and the sampling or inspection it plans. Its decisions (the warehouse release, the release itself) are
 * made in its own system; Sila carries the request and records the decision with the agency's reference.
 */
export type AgencySide = {
  views: { by: string; at: string }[];
  checked?: { by: string; at: string };
  /** what the agency plans for the goods on arrival: a document check, an inspection, or samples held for the lab */
  plan?: { path: AgencyPath; by: string; at: string };
  /** the day and place the agency expects to sample or inspect: a heads-up; the appointment is made in its own system,
   * and recorded here with its reference (`ref`), the containers it covers (`units`), the inspector assigned (a person
   * of the agency) and whether the goods wait in cold storage; under a plan to hold the goods in quarantine, its last day
   * (`until`: the period the import permit sets, as the agency's system gives it) */
  booked?: { on: string; kind: "sample" | "inspection"; place: Bi; by: string; at: string; ref?: string; units?: string[]; inspector?: string; cold?: boolean; until?: string };
  /** each sample drawn from the goods (Resolution 6/2023 Art. 34–37), in the order drawn */
  samples?: AgencySample[];
  /** what the laboratory found on each sample, test by test, and what the inspector found on the consignment */
  results?: AgencyResult[];
  /** the outcome on the goods, as decided in the agency's own system */
  outcome?: { kind: Outcome; ref: string; by: string; at: string; note?: string };
};
/** A sample drawn: its number on the file, the goods line it is of (the invoice's, by its place), the batch, how much,
 * the seal on it, who drew it (a person of the agency) and on what day, and the laboratory it went to. */
export type AgencySample = { no: number; line: number; batch: string; qty: string; seal: string; drawnBy: string; on: string; lab: string; by: string; at: string };
/** One test's result on a sample (`sample`: its number), or one inspection point's on the consignment (no sample): the
 * test as the registry names it (regulation/tests.ts, its English words), whether the goods passed, and the report it is
 * in (the laboratory's, or the inspection's) with its number and day. */
export type AgencyResult = { sample?: number; test: string; pass: boolean; report: string; on: string; by: string; at: string };
export const AGENCY_PATHS = ["documents", "inspection", "sample", "quarantine"] as const;
export type AgencyPath = (typeof AGENCY_PATHS)[number];

/**
 * `audience`: a step between the parties to the sale and their banks ("banks"; "release" also the agent that delivers
 * on it; "applicant" only the importer and the bank it applies to for its credit), which nobody else sees; "gov": a step on
 * customs' or an agency's side (and the declaration), seen by the importer, its broker, customs and the agencies only; `docType`: the kind of document the step was on (whoever doesn't see that kind
 * doesn't see the step); `prev`: in a reader's view, the fingerprint of the step before when that step isn't shown to
 * it, so the history still checks; `withheld`: a step shown without its words (views made before steps were left out).
 */
/** `by`: the company that took the step (`actor` is how it reads: the person, or the company) */
export type LedgerEvent = { seq: number; at: string; action: Bi; actor: Bi; by?: string; hash: string; anchored: boolean; audience?: "banks" | "release" | "applicant" | "gov" | "desk"; withheld?: true; docType?: DocType; prev?: string };

export type Request = {
  id: string;
  shipment: string;
  from: string; // org
  to: string; // org
  keys: string[];
  at: string;
  token: string;
  /** the links this request went out under before, replaced when the company's address was corrected: each answers that
   * it was replaced, never that it isn't valid (audit t3-26). Stored as the link's hash only (server/src/core/sealed.ts):
   * `token` just after the correction, `hash` once kept. */
  replaced?: { token?: string; hash?: string; at: string }[];
  via: "sila" | "link";
  state: "open" | "done";
  /** Sila e-mailed the link; the link was first opened. */
  sent?: string;
  /** The newest e-mail of the link that never went: refused by the mail service, or past its time unsent (projection.ts,
   * for the two companies the link is between). */
  mailNotSent?: "expired" | "held" | "failed";
  opened?: string;
  /** The last time a document was added to it (another asked on the same link): an e-mail or an opening from before
   * that wasn't of this ask (manual runs M5, M8: "it has been opened" seconds after customs' ask was passed on). */
  lastAsked?: string;
  /** The last reminder, which adds to this open request rather than starting another. */
  reminded?: string;
  /** A bank's exchange space: open until this moment, or until the importer closes it. */
  until?: string;
  /** Withdrawn by whoever asked it (the importer asking another bank for the credit): its link says so (D244). */
  withdrawn?: string;
  /** Declined by the party asked, from its link or account: its link, opened again, says so and opens nothing (D247). */
  declined?: string;
  /** Closed because the party whose documents it sent for took them back (actions.ts takeBack): its link says so. */
  takenBack?: string;
};

/**
 * An e-mail Sila sent to a party who works from a request link (a supplier, forwarder or shipping agent has no inbox in
 * Sila): what it was about, and the link it carried. Only Sila's own e-mails are here; what people send from their own
 * mailbox, Sila can't see.
 */
/** An e-mail Sila sent: `token` for a request link, `href` for another link in it (a client's invitation to register). */
export type Mail = { id: string; at: string; to: string; email: string; shipment?: string; subject: Bi; token?: string; href?: string;
  /** the notice in Sila it repeats: once that is read, the e-mail waiting to go with others is left out */
  notice?: string;
  /** what the e-mail lists (the day's e-mail to someone working in Sila); a link's e-mail says what the link is for */
  lines?: Bi[];
  /** one event over many files (a ban published or lifted): its e-mails to one person go as one, the event and how many
   * of their files, with a link to the list (server: mail/burst.ts; audit run 2 t8-05) */
  group?: string;
  /** which e-mail it is (mail.ts): what the reader is asked to do and the button; the event's own line under the subject */
  kind?: MailKind; body?: Bi;
  /** the person it was sent to, when Sila knows them (someone working in Sila) */
  person?: string };

/** The terms of the order the buyer and the seller agree: the goods (as Kuwait's tariff lines), the delivery terms, the
 *  payment, and by sea the transport document and how its originals go. */
export type OrderTerms = { codes?: string[]; payment?: Payment; collection?: Collection; terms?: { rule: string; place?: string; code?: string }; billKind?: BlKind; telex?: boolean };

/** Under advance payment, a payment said sent or confirmed arrived: the day it was said for, when and by whom. */
export type Paid = { on: string; at: string; by: string };

export type Shipment = {
  id: string;
  goods: Bi;
  /** The goods' English name whole, where the tariff's is cut short in `goods` ("… ceiling or wall…"): the file's title
   * reads it (engine.ts nameGoods; owner, 13 November). */
  goodsWhole?: Bi;
  category: Goods;
  mode: Mode;
  /** `country`: where the goods are made (it decides the origin rules and the duty); `from`: the country the place is in, when the goods ship from somewhere else (re-exported from Jebel Ali) */
  /** where the goods are made (`country`), and where they leave from: `from` (when another country) and `place`, named
   * as UN/LOCODE names it (`locode`, its five-character code) */
  /** where the goods leave from: the place once known (the importer may not know it when it opens the file; the
   * transport document's port of loading fills it in) */
  /** `freeZone`: the goods leave from a free zone in the `from` country, never entered there (GCC customs union: imports from outside) */
  /** `stop`: a GCC port a transport document says the goods were loaded at, other than where the file says they leave
   * from: whether they were cleared there, kept in a free zone or a warehouse, or only transhipped is asked of the
   * importer (or its broker), never assumed; cleared, the declaration of that first point of entry is asked of it
   * (audit KRC-07, KDT-04) */
  origin: { country: string; place?: Bi; from?: string; locode?: string; freeZone?: true; stop?: GccStop };
  /** the days before arrival its customs post asks to see the file, as the post's head set them (OD-74): what is due
   * before arrival falls due by then, one deadline, the earlier */
  postNotice?: number;
  /** (in a party's view of the file only, view.ts releasedTo) the file's steps in the order the whole file has them,
   * worked out from everything on it: every party reads its steps in that one order, whatever it is not shown */
  stepOrder?: string[];
  post: string; // arrival post id
  /** when the goods leave and arrive, once known: rough from the proforma or a booking, then the carrier's; not needed
   * to open the file, and deadlines that count from them start once they are set */
  etd?: string;
  eta?: string;
  importer: string;
  exporter: string;
  forwarder?: string;
  agent?: string; // the carrier's agent at the arrival port: issues the delivery order (known once the goods are booked)
  broker?: string;
  /**
   * a brokerage the file waits for: one the importer invited goes on to sign its appointment; a broker of its own has
   * the shipment once it accepts it (each shipment is the broker's to accept or decline)
   */
  awaitingBroker?: string;
  /** when the importer, its appointment for this shipment signed, asked its broker to take the shipment on */
  brokerAskedAt?: string;
  /** the last brokerage asked that declined the shipment, with its reason: said on the file until another broker has it */
  brokerDeclined?: { org: string; at: string; reason?: string };
  /** the broker that came off the file as its appointment ended, when, and the company that ended it: the importer's
   * lead says so until another broker has the file (A to Z audit t3b-11) */
  brokerOff?: { org: string; at: string; by: string };
  /** who at the brokerage accepted the file, and when: a colleague answering after is told who did (audit t2-18) */
  brokerAccepted?: { by: string; at: string };
  /** the importer's authorization of the broker for this shipment: which broker, who gave it and when. A broker is
   * appointed per shipment and its authorization ended per shipment (the owner, 1 January; GCC Common Customs Law Arts.
   * 110–111): the file's copy of the appointment is signed by this, never by one signature covering every file. */
  brokerSigned?: { broker: string; by: string; at: string };
  /** the importer's authorization of the broker it asked to take the file over while another still holds it: the file's
   * authorization once that broker takes it (actions.ts giveToBroker), never replacing the holder's meanwhile (audit run 2
   * t2-06: asking a second broker left the first holding the file unauthorized) */
  askedSigned?: { broker: string; by: string; at: string };
  /** the brokers that held the file and whose authorization for it ended, and when: each keeps the file read-only, with
   * what it had (the owner, audit run 2 t2-03, Q3: the broker answers for the acts it did under it) */
  workedBy?: { broker: string; until: string }[];
  currency: string;
  /** the Incoterms 2020 rule and its named place ("FOB Ningbo"); the place alone may wait for the supplier's invoice */
  incoterm: string;
  /** the named place's UN/LOCODE, when it was picked from the list */
  termsCode?: string;
  /** the named place came from the supplier's invoice (the importer didn't name one): a corrected invoice updates it; or
   * Sila filled it when the file opened (catalog.ts openingPlace): the invoice's own place under a rule naming a place
   * of destination replaces it, and a change of carriage moves it */
  termsFrom?: "invoice" | "opening";
  /** the place Sila filled, in both languages (the incoterm holds its English) */
  termsPlace?: Bi;
  lines: Line[]; // the true goods (seed only; documents carry what was read)
  refs: { bl?: string; awb?: string; cmr?: string; invoice?: string; do?: string; container?: string; plate?: string; pre?: string; vessel?: string; voyage?: string; flight?: string };
  /** the last day of the carrier's free time, as this shipment's delivery order states it: the documents the declaration
   * needs are due by it, the day the goods start to cost demurrage, detention and storage */
  freeUntil?: string;
  /** the warning that the free time ends, last sent: the day it was for and the days that were left (actions.ts remindDue) */
  freeWarned?: string;
  /** the land filing's window, as reminded: its day and band (actions.ts remindDue; audit 228 KWF-09) */
  lapseWarned?: string;
  payment?: Payment;
  /** a documentary collection's terms (URC 522): documents against payment, or against acceptance of the draft */
  collection?: Collection;
  /**
   * By sea, the transport document the buyer and seller agreed on, as the importer recorded it when opening the file
   * (no default): an eBL issued in Sila, a paper bill of lading, or a sea waybill. The shipper asks its carrier for it,
   * the issuer issues it, and only with an eBL must the parties it passes through work from an account.
   */
  billKind?: BlKind;
  /**
   * By sea, bulk cargo on a chartered vessel (grain, cement, steel), as the importer recorded it when opening the file:
   * the transport document is a charter party bill of lading (UCP 600 Art. 22), with no containers; the seller's weight
   * certificate stands in for a packing list.
   */
  bulk?: true;
  /**
   * Under terms that leave the insurance to the buyer (E, F, CFR, CPT), the importer's word whether it insured the goods
   * for the voyage: yes, its premium is part of the customs value and its insurance document is asked with the premium;
   * no, nothing is added. GCC Common Customs Law, Rules of Implementation Art. 1 IV.B.1(viii) and IV.B.2: an addition
   * only to the extent incurred, on objective and quantifiable data (the owner's decision 19). Unanswered on files opened
   * before it was asked.
   */
  insured?: boolean;
  /** an eBL agreed under a credit, on paper while the issuing bank named can't hold it (no account Sila verified): that
   * bank, until it joins (actions.ts eblHolderFollows; the owner's decision 12) */
  eblAwaits?: string;
  /** the credit's terms the applicant asks its bank for, until the credit is in (actions.ts setCreditTerms; audit t4-08) */
  creditAsked?: CreditAsked;
  /**
   * By road, carried from origin under one multimodal bill of lading the forwarder issues (FIATA FBL; UCP 600 Art. 19):
   * by sea to a GCC port, then on by truck to the border. It is the file's transport document in place of the road
   * consignment note, and a document of title: its originals go by courier or through the banks, not with the truck.
   */
  multimodal?: true;
  /**
   * The declaration from the GCC port where the goods first entered states they passed on in transit, under seal, the
   * duty unpaid there (GCC Common Customs Law Arts. 69-73): it is a transit declaration, and every screen names it so
   * (catalog.ts docOn); Kuwait collects the duty. Kept from its sender's answer as it comes in (actions.ts submitDocument).
   */
  transit?: true;
  /**
   * An invoice on the file doesn't give each line's origin (engine.ts statesOrigin): of
   * goods from outside the GCC and the Arab states, a certificate of origin stands for it (O-COO-INV). Sila keeps it as
   * the invoices come in (engine.ts reorigin).
   */
  invoiceUncertified?: true;
  /**
   * Goods of a GCC State's national origin whose invoice is a national invoice (engine.ts nationalInvoice): it stands for
   * the GCC certificate of origin (Customs Instruction 58/2015). Sila keeps it as the invoices come in (engine.ts reorigin).
   */
  gccInvoice?: true;
  /** goods of Kuwait's own origin coming in from abroad: whether they are goods Kuwait exported, coming back, as the
   * importer's side said (policy.ts canAnswerReturn; audit 228 KCF-12) */
  kwReturn?: { answer: (typeof RETURN_ANSWERS)[number]; at: string; by: string };
  /** a right-hand drive vehicle on the file: whether an exception of Article 41 of Decision 76/1981 lets it in, as the
   * broker confirmed (policy.ts canAnswerVehicleException; audit 228 KRG-07) */
  vehicleException?: { answer: (typeof VEHICLE_EXCEPTION_ANSWERS)[number]; at: string; by: string };
  /** gaming machines or casino chips on the file: what they are for, as the importer's side said (policy.ts
   * canAnswerGaming; audit 228 KRG-12) */
  gaming?: { answer: (typeof GAMING_ANSWERS)[number]; at: string; by: string };
  /** the vessel's manifest as the forwarder or the carrier's agent marks it, with its number: filed with customs, its
   * correction asked of the carrier's agent, or that correction accepted by customs (audit 228 KDT-07) */
  manifestFix?: { state: (typeof MANIFEST_FIX)[number]; ref: string; at: string; by: string; org: string };
  /** the invoice's paper original, received by the broker: customs takes the invoice electronically and sees the paper
   * only on its request (GCC Common Customs Law Art. 27(1); audit 228 KDT-13). Never asked, never reminded. */
  invoiceOriginal?: { at: string; by: string };
  /**
   * A party asked for documents hands them, on this file, to another company that sends them for it (the supplier to
   * its forwarder at origin, a forwarder or the line to its agent): all it owes, those asked of it later too, or the
   * ones it chose (`keys`). What is sent stays the party's document, issued by it and
   * marked as sent for it. One hand-over per party, taken back by it any time for what isn't sent.
   */
  handedTo?: { from: string; to: string; keys?: string[]; at: string; by: string }[];
  /**
   * Other suppliers whose goods go in this shipment, beyond `exporter` (goods bought from several suppliers, loaded
   * together): each sends its own invoice and packing list (and certificate of origin), and what the importer has it
   * send. Each is paid between it and the importer, outside the file's terms, so a file under a credit or a collection
   * has one supplier (the credit's beneficiary, the collection's drawer).
   */
  suppliers?: string[];
  /** where a further supplier's goods leave from, by supplier, as the importer said opening the file (audit 228 KCF-14):
   * the country it named, the file's own or the supplier's */
  shipsFrom?: Record<string, string>;
  originals?: Originals;
  /** the originals sent on paper by whoever holds them (the bill's full set, the certificates an agency takes as
   * originals): by courier with its tracking number, through the banks, or with the truck */
  /** `later`: the original certificates signed after the courier left, sent in a second sending (OD-55) */
  originalsSent?: OriginalsSending;
  /**
   * The importer asked its bank to finance the goods (types.ts FINANCING): the bank's decision, under its reference and
   * with the day the financing is repaid, recorded by the bank or by the importer from the bank's letter (`recordedBy`);
   * under an Islamic financing, the bank's product and the day the importer's promise to purchase stands until, which
   * the importer is reminded of (`promiseReminded`). The bank's sale is its own, concluded in its system: its one step
   * on the file is passing the documents (the owner, audit 228 KTF-14).
   */
  financing?: { kind: Financing; at: string; by: string;
    answer?: { granted: boolean; ref: string; at: string; by: string; recordedBy: string; due?: string; reason?: string; product?: FinancingProduct; promiseBy?: string };
    promiseReminded?: string;
    /** what the seller is shown of it (view.ts): that the order is bought through the buyer's bank, never the bank's sale on
     * to the importer, so the bank's advice reads as its request for payment */
    seen?: "seller" };
  /** opened once the goods had already left (the importer came to Sila mid-shipment): the deal was struck and, paid in
   * advance, paid, so nothing waits for the proforma or the payment (bank.ts proformaPending, advancePending) */
  shippedAtOpening?: true;
  /** the supplier named without an e-mail: the company that named it (the importer, or the broker that opened and runs
   * the file) holds its papers and sends them for it, so Sila sends the supplier nothing, no order and no request
   * (stage.ts dealBehind, engine.ts supplierHand). Its documents stay required as for any supplier. */
  supplierOff?: string;
  /** another supplier's original certificates, sent by it (types.ts Shipment.suppliers) */
  originalsSentBy?: Record<string, OriginalsSending>;
  /** a paper bill sent back for correction once its originals were out: the full set goes back from whoever holds it
   * (`from`) to the bill's sender (`to`), which has the carrier issue the corrected bill against it, so no earlier
   * original stays in circulation; `sent` records the courier */
  originalsBack?: { from: string; to: string; at: string; by: string; sent?: { at: string; by: string; courier: string; ref?: string } };
  codes?: { by: string; at: string }; // the broker confirmed the HS codes against the tariff
  checklist: ChecklistItem[];
  docs: string[];
  checks: Check[];
  /** each check that failed on the file before it was declared, with when it first did: what Sila's checks caught, kept
   * once the document is put right (the integrity brief counts them) */
  caught?: Record<string, string>;
  /** the importer's word that the invoice's prices differ from the proforma's by agreement, for the invoices it saw
   * (actions.ts confirmPriceChange): the check against the proforma passes on it */
  /** The importer's word that the invoice's prices, where they differ from the proforma's, were agreed: the differences it
   * agreed to (engine.ts proformaCheck), and the invoices it was given on. */
  priceAgreed?: { at: string; by: string; invoices: string[]; prices?: string[] };
  declaration: Declaration;
  /** What follows the declaration, recorded by the broker or the importer with the reference the body or system gave
   * it (ending.ts): the duty paid, a body's decision from its notice (`decision:<body>`), the gate pass, the goods
   * received, the printed-matter deposit, the antiquity report. */
  after?: Record<string, { ref?: string; on: string; by: string; org: string; at: string; kind?: "released" | "refused" | "temporary"; note?: string }>;
  customs: CustomsSide;
  /** by agency org id */
  agencies?: Record<string, AgencySide>;
  events: LedgerEvent[];
  /** the people of each company who have worked the file in Sila (actions.ts noteWork): their morning e-mail is about
   * their own files. Each company sees only its own (view.ts) */
  workers?: Record<string, string[]>;
  createdAt: string;
  createdBy: string;
  /** The importer isn't on Sila: the customs broker that opened the file under its authorization does the importer's part
   * on it, sends its documents and is asked what it would be asked (actions.ts createShipment; the owner, 17 December). */
  clientOff?: true;
  demoFlaws?: string[]; // sample documents carry these until corrected (demo only)
  /** Cancelled before it was declared (opened by mistake, the order fell through): kept, with the reason. */
  // (`idle`: Sila closed it, no declaration and nothing done on it for IDLE_MONTHS; its importer's side restores it, and
  // it is deleted IDLE_GRACE_DAYS after: audit 228 KBS-10)
  cancelled?: { at: string; by: string; reason: Bi; org?: string; gone?: string; reopen?: string[]; idle?: true };
  /** each correction of a record another body's decision stands on, by whoever recorded it, with its reason (the
   * owner, 24 December 2026): the filing number, customs' release, the originals' courier, the advance's confirmation,
   * a cancellation undone, the port of discharge after loading */
  corrections?: { what: "filing" | "release" | "courier" | "advance" | "restore" | "discharge" | "lapsed" | "approval"; from?: string; to?: string; at: string; by: string; why: string }[];
  /**
   * The file's credit cancelled by agreement, as the file's cancellation asks while the credit stands (UCP 600 Art.
   * 10(a)): the importer asks its bank, the bank sends the cancellation to the beneficiary under its reference, the
   * beneficiary agrees or keeps the credit, and the bank records the outcome. Cancelled, the file closes; kept, the
   * credit stands to its expiry and the file stays open.
   */
  creditCancel?: {
    reason: Bi; at: string; by: string;
    sent?: { at: string; by: string; ref?: string };
    answer?: { accept: boolean; at: string; by: string; why?: Bi };
    outcome?: { cancelled: boolean; at: string; by: string; ref?: string };
  };
  /**
   * The supplier's answer to the order on this file: it takes it on, or declines it with its reason (the importer then
   * names another supplier or cancels the file). For the supplier named on it (`org`): naming another starts over. Its
   * first document takes the order on, when it hadn't answered (`sent`).
   */
  /** the seller's standing consent to Sila presenting its documents to the buyer's bank as the last of them comes in,
   * given once as it takes the order on a file paid through banks; each presentation Sila makes is made under it
   * (UCP 600 Art. 2: presentation is the beneficiary's delivery; OD-13) */
  presentConsent?: { at: string; by: string };
  order?: { org: string; answer: "accepted" | "declined"; at: string; by: string; reason?: string; sent?: true;
    /**
     * A change to the order the importer's side made after the supplier accepted it, put to the supplier: the order
     * stands as accepted until the supplier accepts the change or declines it (a contract changes only as both parties
     * agree). `lines`: each term from what to what, as the supplier read it.
     */
    change?: { at: string; by: string; org: string; c: OrderTerms; lines: Bi[] } };
  /**
   * A forwarder, shipping line or agent at arrival that turned down what it was asked for on the file, with its reason:
   * what it was to send went back to whoever arranges it, who names another.
   */
  turnedDown?: { org: string; as: "forwarder" | "line" | "agent"; at: string; by: string; reason: string }[];
  /**
   * The collecting bank's answer to the collection the importer named it for (URC 522, Art. 1(c)): it takes it on, under
   * its reference, or declines it with its reason (the importer then names another bank). Documents go to it once it
   * has taken the collection on.
   */
  collecting?: { org: string; answer: "accepted" | "declined"; at: string; by: string; ref: string; reason?: string };
  /** The bank last asked for the credit declined to issue it, with its reference and reason (the importer applies again). */
  creditDeclined?: { org: string; at: string; ref: string; reason: string };
  /**
   * The seller's collection instruction, which goes with its documents to the collecting bank (URC 522 Art. 4): the
   * account the proceeds are paid to and the bank it is with, who bears the collection charges, whether the draft is
   * protested if it isn't paid or accepted, what the bank does with the documents then, and under D/A the draft's tenor.
   */
  collectionTerms?: { account: string; remitting?: string; charges: "drawee" | "drawer"; protest: boolean; onUnpaid: CollectionInstruction;
    tenor?: { days: number; from: "sight" | "bl" };
    /** charges for the importer that it may refuse: whether the bank may then deliver the documents without them (URC
     * 522 Art. 21(b): unless the instruction says they may not be waived, it may; audit t4-12) */
    chargesNoWaiver?: true;
    /** interest to be collected (URC 522 Art. 20): its rate a year, the day it runs from to the day of payment, the
     * year it is counted on, and whether the bank may deliver the documents without it (unless stated, it may) */
    interest?: { rate: number; from: "presentation" | "bl" | "maturity"; basis: 360 | 365; noWaiver: boolean };
    /** the seller's representative in case of need, and its powers (URC 522 Art. 25): for information only, or to act
     * for the seller (unless stated, the bank takes no instructions from it) */
    caseOfNeed?: { name: string; powers: "advise" | "act" };
    /** anything else for the bank in the seller's own words (a waiver): carried as written, never read (owner, 5 Nov) */
    other?: string; at: string; by: string };
  /** The shipping line, when the supplier named it to issue the bill of lading in Sila. */
  line?: string;
  /** the account, of those Sila verified for the seller, it named for this file's payments (the owner, 3 November) */
  sellerAccount?: string;
  /**
   * The party the importer left the customs clearance to as it opened the file: its forwarder, the shipping line or its
   * agent (door delivery), or the supplier under D terms. It names the brokerage that clears the goods (`named`); the
   * importer signs that brokerage's appointment, the authorisation being the goods owner's (GCC Common Customs Law Arts.
   * 110–111).
   */
  clearance?: { by: string; as: ClearanceBy; at: string; named?: { broker: string; by: string; at: string } };
  /** The bill of lading being prepared and issued in Sila. */
  bl?: BlForm;
  /** What the importer released, to whom (docs/adr/0014). */
  releases?: Release[];
  /**
   * The importer sends this file's documents automatically: each that comes in goes to the parties that use it, as
   * its release would (customs and the agencies once the file is shared with customs). Who set it, and when; without
   * it, documents wait with the importer until it releases them.
   */
  autoRelease?: { by: string; at: string };
  /** The optional documents (their rules' ids) the importer asked for on this file. */
  asked?: string[];
  /** Documents a body lifted for these goods by its own decision (PAAF's import permit for goods it judges low-risk),
   * recorded with its reference: their rules no longer ask them of this file. */
  exemptions?: { rule: string; type: DocType; label: Bi; body: string; ref: string; on: string; by: string; at: string }[];
  /** The goods lines the importer gave when it opened the file, kept once the supplier's invoice replaced them. */
  opened?: Line[];
  /** The goods as Kuwait's tariff named them when the file was opened, kept under the invoice's own name once it is in. */
  openedGoods?: Bi;
  /** in customs' or an agency's view: items it doesn't see are still to come, so the file isn't ready to declare */
  openElsewhere?: boolean;
  /** in a party's view: a document of the file went to someone in a release or a bank's set it doesn't see */
  sentAway?: boolean;
  /**
   * Documents a company on the file sent another company on it (actions.ts sendDoc; the owner, 8 November: "anyone should
   * be able to send any document or request any document from anyone"): the document, the item it fills, if any (its
   * later versions go too), who it went to, and who sent it. In a party's view, only what it sent or was sent.
   */
  sent?: { doc: string; key?: string; to: string; org: string; by: string; at: string }[];
  /** Paid through the banks: the importer's bank, named by the importer, that issues its credit or collects against documents. */
  bank?: string;
  /** The seller's bank on Sila, named by the seller: the bank its credit nominates, or its remitting bank for a collection. */
  sellerBank?: string;
  /**
   * Goods consigned to a bank (the transport document names it): the carrier gives them to the importer only on that
   * bank's release (it endorses the bill of lading, or gives the carrier its release for an air waybill or a truck
   * consignment note), which the bank records here with its own reference.
   */
  bankHold?: { bank: string; released?: { at: string; ref: string; by: string; to?: string };
    /** the seller's instruction on the goods, once its collection with the bank ended unpaid: release them to the party it
     * names, or keep them at its disposal (URC 522 Art. 10; owner, 13 November) */
    instruction?: { kind: "release" | "keep"; to?: string; at: string; by: string } };
  /** the importer's bank released the documents (or the draft was accepted): the banks' part on the file is done */
  bankSettled?: string;
  /**
   * The importer's bank isn't on Sila and released the documents in its own system: the importer recorded that release,
   * under the bank's reference (`on`, the day the bank released them).
   */
  /** the importer's record of its bank's release of the documents, from the bank's notice. Where the bank works on Sila
   * it is the importer's word until the bank confirms it (`onSila`), or refuses it, which takes the record off (audit
   * KWF-03: the importer recorded a D/P release the bank never made, and the bank and the seller were locked out) */
  bankRelease?: { bank: string; ref: string; on: string; at: string; by: string; onSila?: true; confirmed?: { at: string; by: string } };
  /**
   * The goods arrived before the original bills of lading, still with the importer's bank: the bank issued its shipping
   * guarantee to the carrier, and the shipping agent issues the delivery order against it instead of an original. The
   * importer recorded it under the bank's reference (`on`, the day the bank issued it). `back`: an original bill was
   * handed to the agent once the bank released them, and the agent gave the guarantee back to the importer.
   * `returned`: the importer returned it to its bank. `cancelled`: the bank recorded it cancelled, its liability ended.
   */
  guarantee?: { bank?: string; /** the issuing bank by the name the importer gave, where it isn't on Sila (audit t3-04) */ bankName?: string; ref: string; on: string; at: string; by: string; back?: { at: string; by: string }; returned?: { at: string; by: string };
    cancelled?: { at: string; by: string }; delivered?: string };
  /**
   * PAI's industrial exemption for this shipment, which it sends to the customs system on the importer's application:
   * its reference and day, under the plant's certificate `cert`; `codes`, the file's tariff lines it covers, on which
   * Sila's duty estimate charges nothing. Customs applies it on the declaration.
   */
  /**
   * The shipment exempt from duty, as the importer records the exempting body's decision for it with that body's
   * reference (the decision is the body's, and customs applies it in its own system): `basis` (exemptions.ts), the lines
   * it covers, and for goods returned after repair abroad the value the repair added, which alone is charged (`added`,
   * in the invoice's currency). `cert`: under PAI's industrial exemption, the importer's certificate.
   */
  dutyExempt?: { basis: DutyBasis; ref: string; on: string; cert?: string; codes: string[]; added?: number; by: string; at: string;
    /** the exempting body's letter on the file, whose number and day these are (goods returned: none, their export
     * declaration stands for it; audit 228 KCF-01) */
    letter?: string };
  /** under a credit: when it first counted, and the supplier was asked for its documents under it */
  creditAskedAt?: string;
  /** in the view of a party that doesn't see the credit: whether the file still waits for it to count */
  creditPending?: boolean;
  /**
   * Under advance payment: the seller confirmed the importer's payment reached its account (`on`, the day it says it
   * arrived). It ships, and is asked for its shipping documents, from then.
   */
  advanceReceived?: Paid;
  /**
   * Under advance payment: the importer's own word that it has paid, on the day it says, without a document. It pays
   * at its bank, outside Sila; its bank's transfer confirmation (MT103) is worth having and Sila asks for it, but it
   * is never what lets the sale move: the importer may simply say it paid, and the seller confirms what reached its
   * account either way (the owner, 1 November).
   */
  advanceSent?: Paid;
  /** in the view of a party outside the sale: whether the file still waits for the seller to confirm the payment */
  advancePending?: boolean;
  /**
   * Under advance payment, each further supplier's own deal with the importer, by its company (audit SCN-007): `part` is
   * its invoice's on the checklist, where its proforma and the importer's transfer to it carry the same part; `sent` and
   * `received` are as `advanceSent` and `advanceReceived` are for the first supplier. It ships, and is asked for its
   * documents, once it confirms its money arrived.
   */
  advances?: Record<string, { part: number; sent?: Paid; received?: Paid }>;
  /** in the view of a party that doesn't see the proforma: whether the file still waits for it (collection, open account) */
  proformaPending?: boolean;
  /**
   * In the view of a party outside the banking (the broker, the carrier's side): whether the documents are still with the
   * importer's bank, and what releases them to the importer (false: released, or not paid through the banks)
   */
  bankDocs?: { ask: "pay" | "accept" | "settle"; ended?: "returned" | "delivered" } | false;
  /**
   * In the view of a party that doesn't see the banks' sets (the line, the forwarder): which of the file's documents
   * went to a bank in one. Such a document is corrected only once that bank refuses or returns it (UCP 600 Art. 16).
   */
  inBankSets?: string[];
  /** in the view of the delivery order's issuer, which doesn't see the eBL until it is surrendered to it: who holds it */
  eblHeldBy?: string;
  /**
   * In a view (view.ts): the acts on the file as the server works them out on the whole file (workflow/acts.ts actsNow),
   * with the events seen on it, a company the viewer doesn't know left out: every party's lead and step list are drawn
   * from the same acts, whatever its view leaves out (a bank's records, another party's requests).
   */
  actsSeen?: ActsSeen;
  /** Steps taken while the procedure still had something open, at the discretion of whoever took them (docs/adr/0018). */
  wentAhead?: WentAhead[];
};

/**
 * A step taken past what was still open (procedure.ts flags): which step, who took it and when, and what was open. It
 * stays on the file for everyone who sees it, and the record check (procedure.ts outOfOrder) counts on it.
 */
export type WentAhead = { step: string; at: string; org: string; by: string; open: { code: string; reason: Bi }[];
  /** the document it was taken with, where the step sends one (its name heads the step: went-ahead.ts) */
  type?: DocType };

/**
 * Documents released on a file (docs/adr/0014): the importer's act (or its broker's, to customs and the agencies, where
 * the appointment consents), each document at its version, to the parties tagged. `customs` is the file's post.
 * `until`: a release into a bank's exchange space lasts while the space is open. `set`: the seller's presentation of a
 * document set to the buyer's bank. `auto`: sent as it came in, the importer having set the file to send automatically.
 */
/** `closed`: the space it was sent into was closed (by the importer, or the bank leaving): its `until` holds whatever the bank's role. */
export type Release = { id: string; at: string; org: string; by: string; to: string[]; docs: string[]; until?: string; set?: string; auto?: true; closed?: true };

/** Where a file stands; "declared" once the licensed broker approved the declaration, Sila's last step: archived. */
export type Stage = "collecting" | "problems" | "held" | "ready" | "declared" | "cancelled";

export type Paper = { org: string; type: DocType; number: string; issuedBy: Bi; validUntil?: string; doc: string;
  /** the brokerage that recorded it for a client off Sila, from its own copy (recordClient): that broker's, never
   * another's; none when the company gave it itself (audit run 2 t2-02) */
  by?: string;
  /** the days ahead its company was last told it runs out (60, 30, 7, 0), for this validity (actions.ts papersRound) */
  told?: { until: string; days: number } };

/**
 * A customs broker's appointment by an importer: `pending` while the importer invited the brokerage (or the brokerage
 * the importer) and nothing is signed; `requested` once the importer signed it, until the broker answers; `active` once
 * the broker accepted; `ended` when either ends it, or the broker declined (`declined`: when).
 */
export type Mandate = {
  id: string;
  importer: string;
  broker: string;
  state: "active" | "pending" | "requested" | "ended";
  /** the brokerage invited the importer: its invitation is its acceptance, and the importer's signature appoints it */
  invitedBy?: string;
  /** the file it was named on: unsigned, it goes with that file when the file is cancelled or deleted, unless another
   * file of the importer's waits for the broker */
  file?: string;
  declined?: string;
  /** how it ended, whichever way into it: when, by which company, and the reason given (a broker declining it gives
   * one); read by both sides' pages, which say it ended instead of "since" (A to Z audit ws2-21, ws2-22) */
  ended?: { at: string; by: string; reason?: string };
  from: string;
  /** an end date signed before appointments ran until ended; no longer read: no law sets a period */
  until?: string;
  shareWithCustoms: boolean; // importer's consent for files on the pilot lane
  /** the company-wide appointment paper signed before each shipment's own (Doc.shipment) */
  doc?: string;
  /** who last signed it for the importer, and when; each shipment carries its own signature (Shipment.brokerSigned: the
   * owner, 1 January, appointed per shipment), and each file holds a copy of the appointment (attachAppointment) */
  signed?: { by: string; at: string };
  /** the brokerage's people its admin assigned this client to (none: the whole team), on the brokerage's own lists; its
   * billing of the client stays outside Sila (the owner, 11 December) */
  team?: string[];
  /** the client's authorization to the brokerage to clear its goods, signed outside Sila (its number and date), which
   * Kuwait customs holds with the broker's licence: recorded by the broker (recordClient), the appointment in force at
   * once; the client need not be on Sila */
  authorization?: { no: string; on: string };
  /** recorded by the broker from the client's authorization (recordClient), not signed in Sila */
  outside?: true;
  /** the client's numbers as this brokerage recorded them for a client off Sila: its own record, which another broker's
   * never changes; once the client is on Sila its own numbers apply to every broker (audit run 2 t2-02, Q2) */
  record?: { importLicence: string; customsCode: string };
};

/** A shipment an importer asks a broker to clear, as the broker sees it before answering: what it is, from whom, when. */
/**
 * A shipment a client asked the brokerage to take on, as the brokerage reads it before it answers: who, from where to
 * which post and when, the goods by their tariff lines, the delivery terms, the documents and who sends each, and whether
 * the importer consented to customs seeing it before arrival. The documents themselves reach the broker once it accepts.
 */
/**
 * The terms an applicant asks its bank to issue the credit on, as every bank's application form takes them (SWIFT MT700:
 * 44C latest date of shipment, 31D date and place of expiry, 48 period for presentation, 43P partial shipments, 43T
 * transhipment, 41a available by, 42C drafts at). Sila records what the applicant asks; the credit the bank issues decides
 * (UCP 600 Art. 6, 14(c), 29, 31, 20(c)).
 */
export type CreditAsked = { latestShipment?: string; expiry?: string; expiryPlace?: string; presentationDays?: number; partials?: "allowed" | "not allowed";
  tranship?: "allowed" | "not allowed"; availableBy?: "sight" | "deferred" | "acceptance" | "negotiation"; usanceDays?: number };

export type Asked = { id: string; importer: string; exporter: string; goods: Bi; mode: Mode; bulk?: true; multimodal?: true; post: string; eta?: string; askedAt?: string;
  etd?: string; origin?: Shipment["origin"]; incoterm?: string; termsPlace?: Bi; lines?: { hs: string; desc: Bi }[]; docs?: { owner: string; items: Bi[]; who?: Bi }[]; customs?: boolean;
  /** the importer sends the documents on itself (no autoRelease): they reach the broker as it does, not on accepting */
  sentOn?: true };

/** A verified company's change of its own record, waiting on Sila's reviewer: the record keeps what it had until the
 * reviewer approves it (audit KON-01: a verified importer took another company's name, customs code and AEO and stayed
 * verified). `by`: an AEO certificate's GCC state; `list`: the signatories a paper names. */
export type OrgChange = { key: "name" | "nameAr" | "city" | "cr" | "importLicence" | "brokerLicence" | "chamber" | "customsCode" | "aeo" | "bic" | "lei" | "carrierCode" | "signatories";
  now: string; by?: string; list?: string[]; doc?: string };
export type Verification = {
  id: string;
  /** a verified company's changes, applied once the reviewer approves (audit KON-01) */
  pending?: OrgChange[];
  org: string;
  at: string;
  state: "pending_review" | "verified" | "rejected";
  /** A person's check (a broker's own licence, at a company already in Sila), not the company's. */
  person?: string;
  /** what was checked; `doc`: the paper the company uploaded for it, to open beside the decision */
  /** `matches`: the sanctions screening's possible matches, closest first, for the reviewer to compare */
  evidence: { label: Bi; ok: boolean | null; note: Bi; doc?: string; matches?: SanctionMatch[] }[];
  /** the reviewer's reason (a refusal's, in English) or note (an approval's, kept on the record only); `noteAr`: a
   * refusal's reason in Arabic, the company reading each half of its e-mail in its own language (audit run 2 t1-20) */
  note?: string; noteAr?: string;
  /** refused by Sila's automatic checks, not a reviewer, for these reasons (before Sila's reviewer decided every application) */
  auto?: true; reasons?: Bi[];
  /**
   * The application is complete (a Kuwaiti company's papers all given, a supplier's checklist given) and Sila's checks
   * run on it from then; `checked`: their results came in, and Sila's reviewers were told it is ready to decide.
   */
  ready?: string; checked?: string;
  /**
   * The papers Sila's reviewer checked with their issuers (MOCI, KGAC, the Chamber, the bank's regulator), which Sila
   * can't ask itself: by the line's key, who checked it and when. A company is verified only once each is checked.
   */
  handChecked?: Record<string, { by: string; at: string }>;
  decidedAt?: string;
  decidedBy?: string;
};

export type Review = {
  id: string;
  shipment: string;
  doc: string;
  field: string;
  read: string;
  confidence: number;
  at: string;
  state: "open" | "confirmed" | "corrected";
  value?: string;
  /** who confirmed or corrected it: someone at the company that uploaded the document */
  by?: string;
  resolvedAt?: string;
};

export type Rule = {
  id: string;
  layer: Layer;
  type: DocType;
  label?: Bi; // when the document has a more specific name under this rule (a GCC certificate of origin)
  /** "freight": the forwarder that bills the freight, else the importer that paid it */
  owner: RuleOwner;
  due: Milestone;
  /**
   * When the rule applies. The goods conditions read Kuwait's tariff once every goods line is a line of it: `trigger`
   * (the requirement's own condition, regulation/trigger.ts: the goods rules built from the requirements carry it), or
   * for a rule Sila's staff added, `agencies` (KGAC's numbers for the agencies whose release a line needs), `hs` (codes
   * the lines fall under) and `conformity` (a line on PAI's conformity list). Until then, `goods` (the type of goods the
   * importer chose) stands in for them.
   */
  when: { modes?: Mode[]; posts?: string[]; origin?: OriginGroup; goods?: Goods[]; trigger?: Trigger; agencies?: number[]; hs?: string[]; conformity?: boolean; incoterms?: string[]; payments?: Payment[]; collections?: Collection[];
    /** bulk on a chartered vessel (true), or packed goods (false); absent, either */
    bulk?: boolean;
    /** true: a document the seller presents to the banks with its set, on Sila. Optional on a file whose supplier was
     * named without its e-mail: it presents through the banks' own systems, where such a document stays, and whoever
     * holds a copy may add it (engine.ts optionalOn; Shipment.supplierOff) */
    presentedHere?: true;
    /** by road under one multimodal bill from origin (true), or under the road consignment note (false); absent, either */
    multimodal?: boolean;
    /** "gcc": the goods leave from a GCC country other than the one they were made in, from its own market (already inside
     * the customs union); "outside": they don't (from where they were made, or a free zone there, in transit) */
    from?: "gcc" | "outside";
    /** the goods were cleared at a GCC port the transport document says they were loaded at (Shipment origin.stop) */
    stopCleared?: true;
    /** only while an invoice on the file doesn't state the goods' origin with its exporter's certification */
    invoiceUncertified?: true;
    /** only while no national invoice stands for it (Customs Instruction 58/2015; engine.ts nationalInvoice) */
    noGccInvoice?: true;
    /** only where the importer's side said the goods are Kuwait's own, returned (true), or didn't say so (false) */
    returned?: boolean };
  /** the requirements (regulation/requirements.ts) a goods rule asks the document for */
  law?: string[];
  /** the Kuwaiti body (law.ts) that issues a permit or approval the rule asks for */
  issuer?: string;
  /** the form of the document the rule asks, where its kind has several (a certificate of origin: the GCC's or the Arab
   * one under GAFTA), as a document's own `form` says it */
  form?: "gcc" | "arab";
  source: Bi;
  note: Bi;
  /**
   * A document no rule of Kuwait's requires, that helps the goods through: what having it gets the importer. It goes on
   * a file only when the importer asks for it; until then the file shows it as good to add.
   */
  optional?: Bi;
  active: boolean;
  /**
   * Turned off by Sila admin (its rules screen), not by a release that stopped carrying the rule: a release carrying it
   * again leaves it off. A rule a release turned off comes back with the release that carries it again.
   */
  offByAdmin?: true;
};

/** `post` and `person`: at customs, a notice for one post's officers, or for one officer (an assignment). */
/** A file customs had whose importer withdrew its access (State.noAccess): its number, post, arrival and the day of the
 * withdrawal, nothing else of it (audit PRC-02, the owner, 5 December; its companies' names off, audit 228 KGV-03). */
export type NoAccess = { id: string; post: string; eta?: string; withdrawnAt: string };
/** How many files never sent to customs are expected at a post on a day (State.expected): the count alone, no company,
 * goods or number (audit 228 KGV-03). */
export type Expected = { post: string; day: string; n: number };

export type Notice = { id: string; ws: Ws; org: string; at: string; title: Bi; body: Bi; href: string; read: boolean; post?: string; person?: string;
  /** what it says as catalogue messages with their values (docs/build/WORDING-ARCHITECTURE.md): drawn for the reader
   * when read (actions.ts noticesFor); `title` and `body` keep the words as they were first said, and what was e-mailed */
  say?: { title?: Msg; body?: Msg };
  /** e-mailed when it happened, so the day's e-mail leaves it out */
  mailed?: true;
  /** news of a file at customs or an agency: on the desk only, never e-mailed */
  desk?: true };

/**
 * A message between two organisations on Sila, usually about one shipment file and sometimes one document in it.
 * Kept with the record: never edited or deleted. Documents are never sent as messages; they go into the file.
 */
export type Message = {
  id: string;
  from: string; // org
  by: string; // person
  to: string; // org
  at: string;
  text: Bi;
  shipment?: string;
  type?: DocType; // the document it is about
  /** the person it is written to at `to`: only they and the one who wrote it read it (the owner, 30 October). None on
   * one to Sila's team (a desk), or written before: the companies' */
  toPerson?: string;
  read: boolean; // read by the receiving organisation (by `toPerson`, when it has one)
};

/** `post`: for customs, the post it concerns (the file's post, or the officer's), so each head sees their own. */
/** `org`: the company that acted (absent on entries from before it was kept). */
/** `person`: who acted, by id, where a person did (audit 228 KGV-06: an officer reads their own entries) */
export type AuditEntry = { id?: string; at: string; who: Bi; what: Bi; ws: Ws; org?: string; post?: string; person?: string };

export type State = {
  v: number;
  seededAt: string;
  orgs: Record<string, Org>;
  people: Record<string, Person>;
  docs: Record<string, Doc>;
  shipments: Shipment[];
  papers: Paper[];
  mandates: Mandate[];
  requests: Request[];
  verifications: Verification[];
  reviews: Review[];
  rules: Rule[];
  /** Sila's calendar of holidays, edited by Sila's admin (home.ts Holiday; audit 228 KTF-03); none: the release's */
  holidays?: Holiday[];
  notices: Notice[];
  messages: Message[];
  mails: Mail[];
  posts: Record<string, PostConfig>;
  audit: AuditEntry[];
  /** the agencies' precautionary measures on products, by country or company */
  measures?: Measure[];
  /** UN Comtrade's benchmarks for the products and origins on the files in view, by `hs6-CC` (the real product) */
  benchmarks?: Record<string, { usdKg: number; usdUnit?: number; unit?: "item" | "m2"; years: string }>;
  /** why a key in view has no benchmark, where Comtrade was asked: none there, or the last try failed; absent, not fetched yet */
  benchmarkStates?: Record<string, { state: "none" } | { state: "failed"; at: string }>;
  /** the sanctions lists as last checked, and when each company the viewer sees was last screened against them */
  screening?: { lists: { id: SanctionList; published: string; checked?: string }[]; orgs: Record<string, string> };
  /** document sets made for banks, on request from a file */
  bankSets?: BankSet[];
  /** a broker's view (the real product): the shipments an appointment it hasn't answered yet was signed for */
  asked?: Asked[];
  /** each post's integrity brief for each month, kept by Sila (the post's head and Sila's admins see them) */
  briefs?: Brief[];
  /** the Central Bank of Kuwait's exchange rates in use: dinars per unit of each currency, and the day they are for */
  fx?: { date: string; source: string; kwd: Record<string, number> };
  /** FATF's lists as last read (server/src/reference/country-risk.ts), so the browser weighs countries as the server does */
  countryRisk?: { asOf: string; source: Bi; callForAction: string[]; monitored: string[] };
  /** what the regulation watcher found at the government sources Sila's rules rest on, for Sila's reviewer (ADR 0016) */
  regChanges?: RegChange[];
  /** the sources the watcher reads and how each stood at its last check (the real product, Sila's own view) */
  regulation?: { every: number; sources: RegSource[] };
  /** customs' desk: the files arriving at a post that customs can't open, never shared or their access withdrawn since
   * they reached it (audit PRC-02; the owner, 5 December: a tab "Arriving, no access", "access withdrawn" or "not
   * granted" inside it). Their number, the companies on them, the post and the arrival day: nothing else of the file. */
  noAccess?: NoAccess[];
  expected?: Expected[];
  /** the company this state was made for by the view (view.ts viewFor): what the view works out from what it then leaves
   * out (which documents went to a bank, whether the bank still holds them) is said once, where it was worked out */
  viewedFor?: string;
  /** the company's statement with Sila, newest first: its payments in and what each file took (billing.ts) */
  charges?: Charge[];
};

/**
 * A line of a company's statement with Sila (billing.ts): a file set up free or for its fee, or a payment received through
 * the payment gateway. Amounts in fils, signed (a fee is taken off); `balance`: the balance after it. Never changed or
 * removed once written.
 */
export type Charge = {
  id: string;
  org: string;
  at: string;
  /** forgone: the balance given up as the company closed, by its choice (audit 228 KBS-05) */
  kind: "free" | "file" | "topup" | "code" | "refund" | "chargeback" | "forgone";
  amount: number;
  balance: number;
  shipment?: string;
  /** a file's line on a broker's statement: the client it opened the file for, and paid for (audit 228 KBS-06) */
  for?: string;
  /** a refund or a chargeback: the gateway's reference of the payment it takes back (audit 228 KBS-02) */
  of?: string;
  /** the payment, as the gateway gave it: its reference, KNET or a card, and the receipt the payer was shown; `sim`: the
   *  payment simulation on Test, where no money moved */
  pay?: { gateway: "tap" | "sim"; ref: string; method: "knet" | "card"; receipt?: string };
  by?: string;
};

/**
 * A change the regulation watcher found at a source Sila's rules rest on: what the page says now that it didn't, and
 * what it no longer says, line by line (a document that isn't a page: that its file changed). Sila's reviewer reads it
 * and says what it means for the rules: nothing, or the rules changed for it. The publisher's decision stays theirs;
 * Sila records what it did about its own rules.
 */
export type RegChange = {
  id: string;
  source: string;
  at: string;
  publisher: Bi;
  title: Bi;
  url: string;
  /** the rules that cite the source */
  rules: string[];
  added: string[];
  removed: string[];
  /** lines past the ones kept here */
  more?: number;
  /** a document whose text isn't read: its file changed */
  file?: true;
  state: "open" | "no_change" | "rules_changed" | "measure";
  /** the measure, or the lift, Sila read in the lines it added (regulation/circular.ts): for the reviewer to approve or correct */
  proposal?: CircularReading;
  decided?: { by: string; at: string; note: string; rules: string[]; measures?: string[] };
};

/** A government source the regulation watcher reads, and how it stood at its last check. */
export type RegSource = {
  id: string;
  publisher: Bi;
  title: Bi;
  url: string;
  rules: string[];
  checked?: string;
  changed?: string;
  /** why the last check failed, while it fails */
  error?: string;
  /** the publisher's site answers only from Kuwait: read once Sila runs there */
  kuwaitOnly?: true;
};

/**
 * A document set for a bank, made on request from the file: the documents a credit or a collection calls for (or the
 * ones the maker picked), each at the version it had then, under a reference anyone can verify. Sila prepares the
 * set and the maker presents it through its bank, outside Sila: the bank examines a credit's documents (UCP 600) or
 * presents a collection's as listed (URC 522) in its own systems. `bank` and `ref`: the bank it goes to and the
 * credit's or the collection's number there, as the maker gives them.
 */
export type BankSet = {
  id: string;
  shipment: string;
  org: string;
  by: string;
  at: string;
  docs: string[];
  /** Sila's pre-check against the credit's terms when the set was made (the bank examines the documents itself) */
  terms: { label: Bi; ok: boolean | null; detail: Bi; docs: string[] }[];
  bank?: string;
  ref?: string;
  /** the set as one PDF, made by Sila on the server from the documents' own files: kept once, verifiable by its fingerprint */
  pdf?: { sha256: string; size: number; pages: number; at: string; parts?: PdfPart[] };
  /** presented by the seller to the buyer's bank on the file (`to`), through its own bank (`through`, named as it gave it) */
  to?: string;
  through?: string;
  /** the seller's own bank on Sila it went through (the bank the credit nominates, the remitting bank): it sees the set */
  via?: string;
  presentedAt?: string;
  /** the originals on paper: the seller's record of sending them to that bank (by courier, itself or through its own
   * bank), and the bank's record of receiving them under its own reference. The scans let it check ahead; it examines
   * (a credit, UCP 600 Art. 14(b)) or presents (a collection, URC 522 Art. 6) the originals once it holds them */
  /** `beside`: paper originals sent beside an electronic presentation under eUCP (the bank's days then run from them) */
  /** `delivered`: the day the courier delivered them, as the seller entered it from the tracking (audit 228 KTF-06) */
  originalsSent?: { at: string; by: string; courier?: string; ref?: string; beside?: true; delivered?: string };
  received?: { at: string; by: string; ref?: string };
  /** presented again after a refusal the bank held the documents under (UCP 600 Art. 16(c)(iii)(a), (b)): the documents
   * whose originals it already holds from that presentation. Only the others go to it by courier */
  kept?: string[];
  /** with an eBL, the original certificates an agency takes on paper, received before the eBL reached the bank: the
   * set counts as received once both are in */
  paperIn?: { at: string; by: string; ref?: string };
  /**
   * a collection's documents the collecting bank found missing, or other than listed, on receiving the originals, which
   * it advises at once to the seller (URC 522 Art. 12(a)); it presents the documents in the form received (Art. 5).
   * Then the seller's record of sending the ones owed, and the bank's of receiving them, under its reference
   */
  short?: { docs: { doc: string; how: Short; note?: string }[]; at: string; by: string; sent?: { at: string; by: string; courier: string; ref?: string }; in?: { at: string; by: string; ref?: string } };
  /** what that bank recorded on it, each with the bank's own reference */
  acts?: BankAct[];
  /** a later set the seller presented in its place (corrected after a refusal): this one is closed */
  replacedBy?: string;
  /** Sila presented it in the seller's name, as the last document it lists came in (the seller signed each document) */
  auto?: true;
  /** the bank it went to declined the collection (URC 522, Art. 1(c)): it holds none of it, and does nothing more with it */
  declined?: string;
  /** the applicant's signed answer to the bank's refusal: whether it waives the discrepancies (UCP 600, Art. 16 (b)) */
  waiver?: { waive: boolean; at: string; by: string };
  /** the seller's instruction once a collection went unpaid, or its accepted draft was dishonoured (URC 522 Art. 26(c)):
   * the bank keeps holding the documents, returns them, or has the draft protested and returns it */
  instruction?: { kind: UnpaidInstruction; at: string; by: string; note?: string; amount?: number; waiveCharges?: boolean; to?: string; against?: number;
    /** released to the importer itself (the drawee), on the seller's word: free of payment, or against what it pays */
    drawee?: true;
    /** how many acts the bank had recorded on the set when it was given: the advice it answers is among them */
    after?: number };
  /** the bank's advice to the importer of what it asks on these documents: the bill to pay (or the draft to accept) */
  advice?: Advice;
  /** the seller's new terms, the documents presented again on them: the amount asked, and the collection charges waived */
  amended?: { amount?: number; waiveCharges?: boolean; at: string; by: string };
  /** when Sila last reminded the importer, or the bank, of the accepted draft's maturity */
  remindedAt?: string;
  /**
   * the importer's record on what the bank asks of it: it paid the bank (under a credit, settled with it; against
   * acceptance, signed the draft there) on `on`, under its own payment reference if it gives one; or it refuses, with
   * its reasons, which the bank records unpaid and passes on (URC 522 Art. 26(c)(iii)). Payment is made at the bank,
   * never in Sila: the bank confirms it and releases the documents, recorded as its own act
   */
  drawee?: Answer;
  /** against acceptance, the importer's record on the accepted draft falling due: paid at the bank, or won't be, with why */
  atMaturity?: Answer;
};

/**
 * The importer's answer to its bank's advice: `pay` true, it marked it paid (against acceptance, the draft signed at the
 * bank) on `on`, having paid through the bank's own channels (the branch, its online banking); or it refuses, with its
 * reasons. The money moves only in the bank, which records the payment and the release itself.
 */
export type Answer = { pay: boolean; at: string; by: string; reason?: string; on?: string; ref?: string };

/**
 * The bank's advice to the importer, as its own system issues it and it uploads it (a document of type BANKADV): a
 * collecting bank's advice of documents arrived (URC 522 Art. 5, 6), or an issuing bank's notice of the bill under the
 * credit. What it states, as the bank confirmed it reading the upload: its number, the amount it asks and the currency,
 * and the day to pay (or accept) by. Its charges and how it is paid are on the document, as the bank wrote them.
 */
export type Advice = { doc?: string; ref?: string; amount: number; currency: string; payBy?: string; at: string; by: string };

/**
 * A bank's act on a set presented to it, recorded by the bank with its own reference (the decision is the bank's).
 * Under a credit the bank examines the documents: a complying presentation it honours, a discrepant one it refuses
 * listing the discrepancies (UCP 600 Art. 14–16), and it releases the documents to the applicant. Under a collection it
 * doesn't examine them: it presents them to the drawee, and releases them against payment, or records them unpaid
 * (URC 522).
 */
export const BANK_ACTS = ["complying", "discrepant", "presented", "released", "accepted", "unpaid", "returned", "paid", "dishonoured", "remitted", "delivered"] as const;
export type BankActKind = (typeof BANK_ACTS)[number];
/** What a bank refusing a presentation does with the documents, as its notice must state (UCP 600 Art. 16 c iii). */
export const DISPOSALS = ["holding", "waiver", "returning", "instructions"] as const;
export type Disposal = (typeof DISPOSALS)[number];
/** A collection's document the collecting bank didn't receive as its instruction lists it: missing, or other than listed
 * (URC 522 Art. 12(a)). */
export const SHORTS = ["missing", "other"] as const;
export type Short = (typeof SHORTS)[number];
export type BankAct = {
  kind: BankActKind; ref: string; at: string; by: string; note?: string;
  /** refused: the documents the discrepancies are on, returned to their senders for correction */
  docs?: string[];
  /** refused: what the bank does with the documents */
  disposal?: Disposal;
  /** a draft accepted: the day it falls due */
  maturity?: string;
  /** and the day the tenor in the seller's collection instruction gives, where the one recorded is another: the presenting
   * bank answers for the acceptance appearing complete and correct (URC 522 Art. 22), the drawer reads it (E6 file D) */
  tenorDue?: string;
  /** returned under a collection: the draft protested first, as the seller called for (URC 522 Art. 24) */
  protested?: true;
};

/**
 * An agency's precautionary measure (PAFN Resolution 6/2023 Art. 57–58): imports of a product suspended, or every
 * consignment sampled for a hazard, from one country (or one company, or everywhere), under the agency's reference.
 * `hs`: the 4- or 6-digit code it covers.
 */
export type Measure = {
  id: string; org: string; ref: string; hs: string; product: Bi; country?: string; exporter?: string;
  action: "ban" | "test"; hazard: Bi; since: string; by: string;
  /** the day it takes effect (YYYY-MM-DD), where its decision sets one after the day it was issued (a research record's
   * `in_force_from`): until then it holds no goods (audit R3-2-003) */
  from?: string;
  /** lifted by the body's circular that lifts it, as Sila's reviewer recorded it, with the day the lift takes effect
   * where it sets one after its own date: goods arriving before that day stay under the measure */
  lifted?: { by: string; at: string; circular?: { ref: string; issued?: string; from?: string; url?: string; change?: string } };
  /** a measure the body took in its own circular, which Sila's reviewer recorded with the circular's reference: where
   * it is published, and the change at a source it was found in */
  circular?: { url?: string; change?: string };
  /** the authority whose decision it is, where that isn't the body on Sila that applies it (law.ts BodyId: MOCI's
   * decision on PAAF's letter, applied at the border by customs), and the decision's own name for itself */
  issuer?: string; instrument?: string;
  /** the day its source was last checked against the publisher's own list, as Sila's reviewer recorded it (YYYY-MM-DD):
   * the ban list is as fresh as its newest check (engine.ts banListChecked; audit 228 KRC-08) */
  checked?: string;
  /** the regions of `country` it covers (counties, states, provinces), where not the whole country: the file doesn't
   * say where in a country goods were produced, so a file from that country shows it as a condition, not a ban */
  regions?: Bi[];
  /** the goods it leaves out, in its words (MOCI's Decision 143: poultry products heat-treated enough to kill the virus),
   * and the codes under `hs` such goods can be under (prepared poultry, 1602): on those lines the file doesn't say
   * whether the goods are excepted, so it shows as a condition, not a ban; on the others (raw meat) it stays a ban */
  except?: Bi; exceptOn?: string[];
  /** what goods must meet to come in despite it (a certificate of heat treatment): shown as a condition, not a ban */
  conditions?: Bi;
};

/** What the agency decided on the goods in its own system, recorded on the file with its reference. */
export const OUTCOMES = ["released", "reexport", "destroy", "retest", "refused", "temporary", "quarantine", "treat", "circulation", "relabel"] as const;
export type Outcome = (typeof OUTCOMES)[number];
/** An outcome that ends the agency's part: not a re-test, a temporary release under undertaking pending the results, a
 * hold in quarantine, a treatment or a label corrected at the port (agency.ts finalFor: a desk's law may say otherwise of a kind). */
export const finalOutcome = (kind: Outcome) => kind !== "retest" && kind !== "temporary" && kind !== "quarantine" && kind !== "treat" && kind !== "relabel";

/**
 * Who is looking, in a workspace: the company and person, how they act, and the state as they see it. `admin`: adds and
 * removes people (the head, at a customs post). `licensed`: approves declarations (brokerages). `via`: the request link
 * a party without an account works from, whose pages its steps lead to.
 */
/** `claimSent`: on a request link, Sila e-mailed the party the link that sets its account's password, not used yet
 * (routes/auth.ts claim): its step is that e-mail, never "Register" again (manual runs M6 F66, F70). */
export type Me = { ws: Ws; org: Org; person: Person; actor: { org: string; person: string }; admin: boolean; licensed: boolean; st: State; via?: string; claimSent?: boolean };

/** The acts on a file as a view carries them: each act by its id, its checklist row, who does it, where it stands and what it waits for. */
export type ActsSeen = { events: string[]; acts: { id: string; deal?: string; row?: string; org?: string; doer?: string; state: "done" | "open" | "waiting"; on: string[]; offline?: true }[] };
