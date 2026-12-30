import type { Bi } from "../i18n";
import type { Me, Perm, Person, State, Ws } from "./types";
import { PERMS } from "./types";
import { dotted, dottedIn, msg, renderBi } from "./msg";
import { catalogued } from "./catalogued";
import { kwDay } from "../format";
import { clock } from "./env";


/**
 * What people can do. Sila is business to business: every account belongs to a registered company (or, for
 * customs, to a post), and everyone in it works all of its files. Two switches add to that: an admin adds and removes
 * people (at customs, the head of the post), and at a brokerage a licensed broker approves declarations.
 */
export type Access = { member: { name: Bi; can: Bi }; admin: { name: Bi; can: Bi }; licensed?: { name: Bi; can: Bi } };

export const ACCESS: Record<Ws, Access> = {
  trade: {
    member: { name: catalogued("roles.t1"), can: catalogued("roles.t2") },
    admin: { name: catalogued("roles.t3"), can: catalogued("roles.t4") },
  },
  broker: {
    member: { name: catalogued("roles.t1"), can: catalogued("roles.t5") },
    admin: { name: catalogued("roles.t3"), can: catalogued("roles.t4") },
    licensed: { name: catalogued("roles.t6"), can: renderBi(msg("roles.licensedCan", { cbl: { docType: "CBL", a: true } })) },
  },
  customs: {
    member: { name: catalogued("actions.t44"), can: catalogued("roles.t7") },
    admin: { name: catalogued("roles.t8"), can: catalogued("roles.t17") },
  },
  agency: {
    member: { name: catalogued("roles.t9"), can: catalogued("roles.t10") },
    admin: { name: catalogued("roles.t11"), can: catalogued("roles.t4") },
  },
  admin: {
    member: { name: catalogued("roles.t1"), can: catalogued("roles.t12") },
    admin: { name: catalogued("roles.t3"), can: catalogued("roles.t4") },
  },
};

export const isAdmin = (p?: Person) => !!p && !!p.admin && !p.left;

/** What a seat at Sila with no list of its own does: what Sila's staff did before there were permissions. */
const EVERYDAY: readonly Perm[] = ["companies", "rules"];
/**
 * The permissions a person holds: none outside Sila's own company, or once they've left. Sila's owner holds every one;
 * a seat with a list holds that list; one without (from before there were permissions) every one with the admin switch
 * on, the everyday work without it (verifying companies and keeping the document rules).
 */
export function permsOf(p: Person | undefined, orgKind: string | undefined): Perm[] {
  if (!p || p.left || orgKind !== "operator") return [];
  if (p.owner) return [...PERMS];
  if (p.perms) return PERMS.filter((x) => p.perms!.includes(x));
  return p.admin ? [...PERMS] : [...EVERYDAY];
}
/** Sila's owner: the one seat at its own company marked so, still there. */
export const silaOwner = (st: Pick<State, "people" | "orgs">) =>
  Object.values(st.people).find((p) => p.owner && !p.left && st.orgs[p.org]?.kind === "operator");
/** Approves declarations: holds a licence Sila has checked. */
/** A broker who approves declarations: their own licence given, checked by Sila, and in date (a licence that ran out
 * gives no right: audit 228 KON-03; one given before its day was kept has none to run out). */
export const isLicensed = (p?: Person) => !!p && !!p.licence && !p.checking && !p.left && (!p.licenceExpires || p.licenceExpires >= kwDay(new Date(clock()).toISOString()));

/** Who works together: the company's people, or for customs the post's people (the pre-arrival desk has no post). */
export function teamOf(st: State, p: Pick<Person, "org" | "post">): Person[] {
  return Object.values(st.people).filter((x) => x.org === p.org && !x.left && x.post === p.post);
}

/** A person's access in words: "Admin · Licensed broker", or the plain member name. */
export function accessOf(ws: Ws, p: Person): Bi {
  const a = ACCESS[ws];
  const parts = [p.admin ? a.admin.name : undefined, ws === "broker" && p.licence ? a.licensed?.name : undefined].filter(Boolean) as Bi[];
  if (!parts.length) return ws === "customs" ? a.member.name : catalogued("roles.t13");
  return dotted(parts);
}

/** Job title and access in one line, each word once: "Declarations · Admin", "Licensed broker · Admin", "Member". */
export function titleOf(ws: Ws, p: Person): Bi {
  // customs titles already say it all ("Head · Shuwaikh Port customs")
  if (ws === "customs" && p.role.en) return p.role;
  const parts = (lang: "en" | "ar") => [...p.role[lang].split(" · "), ...accessOf(ws, p)[lang].split(" · ")].map((x) => x.trim()).filter(Boolean);
  const en = parts("en"), ar = parts("ar");
  // a part said twice goes, by its English: the Arabic may differ in gender ("رئيسة" and "رئيس" are one "Head"); so
  // does a part an earlier one already says in more words ("Licensed customs broker · Licensed broker", "Head of
  // post · Head")
  const words = (x: string) => x.toLowerCase().split(/\s+/).filter(Boolean);
  const keep = en.map((x, i) => !en.slice(0, i).some((y) => words(x).every((w) => words(y).includes(w))));
  // "Member" only when there's nothing else to say
  const kept = keep.filter(Boolean).length;
  const pick = (xs: string[], lang: "en" | "ar") => xs.filter((x, i) => (xs.length === en.length ? keep[i] : true) && !(kept > 1 && x === catalogued("roles.t1")[lang]));
  return { en: dottedIn(pick(en, "en"), "en"), ar: dottedIn(pick(ar, "ar"), "ar") };
}

/**
 * The page of the companies a trading company works with (/trade/partners), as its menu and its heading name it: an
 * importer's partners and its broker; a supplier's buyers; a line's, an agent's or a forwarder's customers (a shipping
 * line read "Buyers and partners" in its menu and "Partners and broker" on the page, 7 November).
 */
export function partnersName(org: { kind: string; profile?: string }): Bi {
  if (org.profile === "importer") return catalogued("roles.t14");
  if (org.kind === "carrier" || org.profile === "forwarder") return catalogued("roles.t15");
  return catalogued("roles.t16");
}

/**
 * The people a team card lists: the person's team, and for a head at a customs post also the officers at no post (those
 * who joined from a colleague's link, who may work at headquarters; Sila doesn't place them).
 */
export function teamShown(me: Pick<Me, "ws" | "admin" | "person" | "st" | "org">) {
  const unplaced = me.ws === "customs" && me.admin && me.person.post ? Object.values(me.st.people).filter((x) => x.org === me.org.id && !x.left && !x.post && !isAdmin(x)) : [];
  return [...teamOf(me.st, me.person), ...unplaced];
}
