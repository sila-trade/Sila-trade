import { validityTone } from "./tones";
import { msg, renderBi } from "./msg";
import type { Bi } from "../i18n";

import { shipmentsUseWords } from "./account-words";
import { DOC, papersAsked } from "./catalog";
import { sinceWords } from "./count-words";
import { kwDays } from "../format";
import { isHome } from "./home";
import { turnedDown, verifyingWords } from "./kyb";
import { paperBasis, paperIssuer } from "./parties";
import { PERIODS } from "./periods";
import { awaitsVerification, papersMissing, papersWhy, registersPapers } from "./policy";
import type { DocType, Org, State } from "./types";
import { isCancelled } from "./stage";

// A company's papers (trade/papers, broker/papers), as data: those on its account and where each stands, those still
// to add with the rule that asks for them, how Sila verified the company, and who uses them. The page lays them out
// with their uploads and decides nothing.

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * The shell's banner on a company's own pages while Sila verifies it (shell.tsx): the one place its verification's status
 * is said there. Not while it is still giving its papers, which is what it is asked for then.
 */
export const verifyingBanner = (st: Pick<State, "orgs" | "papers" | "docs">, o: Org, ws: string | undefined) =>
  (ws === "trade" || ws === "broker") && awaitsVerification(st, o.id) && !(registersPapers(o) && papersMissing(st, o.id).length > 0);

export function papersPage(st: State, o: Org, ws: string | undefined, now: number) {
  const papers = st.papers.filter((p) => p.org === o.id);
  const missing = papersAsked(o).filter((t) => !papers.some((p) => p.type === t));
  // a carrier, a ship agent or a forwarder: its papers verify it for the eBLs it issues, holds or delivers against (a
  // bank's account is opened, verified, by Sila's team: it keeps its papers here)
  const titles = o.kind === "carrier" || o.kind === "bank" || o.profile === "forwarder", why = papersWhy(st, o.id), broker = ws === "broker";
  const verified = o.verified === "verified";
  // what Sila's reviewer did, as the record shows it: each paper checked with its issuer, or the papers read
  const decided = st.verifications.find((v) => v.org === o.id && !v.person && v.state === "verified");
  const turned = verified ? undefined : verifyingWords(st, o), bannered = verifyingBanner(st, o, ws);
  const how: Bi = o.kind === "bank" && verified ? b("Verified by Sila's team, which opened your bank's account.", "وثّقها فريق صلة عند فتح حساب بنككم.")
    : !isHome(o.country) && o.kind !== "bank" ? (verified ? b("Your documents show as coming from a verified company.", "تظهر مستنداتكم صادرة عن شركة موثّقة.") : b("Sila's reviewer checks what you gave before verifying the company.", "يراجع مراجع صلة ما قدّمتموه قبل توثيق الشركة."))
      // turned down: the reviewer's reason, and what to do (the same words as the banner: kyb.ts verifyingWords); under the
      // shell's banner, which says the status and what to do, the reasons alone (a status once per screen; audit t1-08)
      : turned?.why ? ((xs: Bi[]) => b(xs.map((x) => x.en).join(" "), xs.map((x) => x.ar).join(" ")))(bannered ? turned.why : [...turned.why, turned.banner])
        : !verified ? b("Sila's reviewer checks each paper with its issuer before verifying the company.", "يتحقق مراجع صلة من كل ورقة لدى الجهة المصدرة لها قبل توثيق الشركة.")
          : decided?.handChecked && Object.keys(decided.handChecked).length ? b("Sila's reviewer checked each paper with its issuer.", "تحقّق مراجع صلة من كل ورقة لدى الجهة المصدرة لها.") : b("Verified by Sila's reviewer from these papers.", "وثّقها مراجع صلة من هذه الأوراق.");
  const used = st.shipments.filter((s) => s.importer === o.id && !isCancelled(s)).length;
  return {
    title: broker ? b("Office papers", "أوراق المكتب") : b("Company papers", "أوراق الشركة"),
    // (the importer's words for an importer only: a supplier that took an account has no broker using its papers on every
    // shipment, so it reads the words of the other companies that keep papers here; audit t1-33)
    sub: titles || (o.kind === "trading" && o.profile !== "importer") ? (why === "ebl" ? b("Sila verifies your company from them: an eBL passes only between verified companies.", "توثّق صلة شركتكم منها: لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة.")
      : b("Kept on your account, given when a file needs them.", "تُحفظ في حسابكم، وتُقدَّم حين يحتاجها ملف.")) : broker ? b("Given when you registered. Sila checks them to verify your office, and tells you before anything expires.", "قُدّمت عند تسجيلكم. تتحقق منها صلة لتوثيق مكتبكم، وتنبّهكم قبل انتهاء أي منها.")
      : b("Given when you registered. Every shipment, your broker and customs use them from here. You're told before anything expires.", "قُدّمت عند تسجيلكم. تستخدمها كل شحنة ومخلّصكم والجمارك من هنا، وتُنبَّهون قبل انتهاء أي منها."),
    papers: papers.map((p) => {
      // (by Kuwait's days: a paper is valid through its last day, expired from the next, audit CR6-002)
      const left = p.validUntil ? kwDays(p.validUntil, now) : Infinity, soon = left < PERIODS.paperExpiryWarnDays;
      // a paper registered by its number only, waiting for the paper itself
      const fileless = !st.docs[p.doc]?.file;
      return {
        data: { doc: p.doc, type: p.type, fileless, tone: validityTone(left < 0, soon), soon: !!p.validUntil && soon, until: p.validUntil },
        // (a Kuwaiti company's paper by its issuer's own name in each language, from Sila's one table; another's as typed:
        // audit t1-10)
        name: DOC[p.type].name, issuer: (isHome(o.country) ? paperIssuer(p.type) : undefined) ?? (p.issuedBy.en ? p.issuedBy : undefined),
        upload: fileless ? b("Upload the paper itself so Sila can verify it.", "ارفعوا الورقة نفسها لتتحقق منها صلة.") : undefined,
        // (the row's one act as the page asks it: a corrected copy after the reviewer turned the company down, else the
        // renewed paper; the page asked "Upload the corrected paper on its row" over a button reading "Upload renewed",
        // simulation SIM-S1-006)
        act: fileless ? b("Upload", "ارفعوا") : turnedDown(st, o) ? b("Upload a corrected copy", "ارفعوا النسخة المصحّحة") : b("Upload renewed", "ارفعوا النسخة المجدّدة"),
        status: fileless ? undefined : !p.validUntil ? b("No expiry", "دون انتهاء") : left < 0 ? renderBi(msg("papersPage.expired", { paper: { docType: p.type } }))
          // (each in its paper's gender: السجل التجاري ساري، الرخصة سارية; audit t1-09)
          : renderBi(msg("papersPage.papersPage.1", { paper: { docType: p.type }, validUntil: { date: p.validUntil } })),
      };
    }),
    missing: missing.map((t: DocType) => ({ data: { type: t, basis: paperBasis(t, o) }, name: DOC[t].name })),
    empty: b("No company papers", "لا أوراق للشركة"),
    // (under the shell's banner the card is the review's, its status said by the banner alone: audit t1-08)
    verified: verified || registersPapers(o) || !!why ? { ok: verified, title: verified ? b("Verified by Sila", "موثّقة لدى صلة") : bannered ? b("Sila's review", "مراجعة صلة") : verifyingWords(st, o).title, line: how } : undefined,
    brokers: st.mandates.filter((m) => m.importer === o.id && m.state === "active").map((m) => ({ data: { org: m.broker }, since: sinceWords(m.from) })),
    used: ws === "trade" && used > 0 ? shipmentsUseWords(used) : undefined,
  };
}
export type PapersPage = ReturnType<typeof papersPage>;
