import { msg, renderBi, fragment } from "../msg";
import type { Bi } from "../../i18n";
import { COUNTRY } from "../catalog";

import { BODY_BY_KGAC, bodyShort, INSTRUMENT } from "../law";
import type { Trigger } from "./trigger";
import type { AntiDumping } from "./antidumping";

const b = (en: string, ar: string): Bi => ({ en, ar });
const join = (xs: Bi[], en: string, ar: string): Bi => b(xs.map((x) => x.en).join(en), xs.map((x) => x.ar).join(ar));
const MODE: Record<string, Bi> = { sea: b("sea", "البحر"), air: b("air", "الجو"), land: b("land", "البر") };

/** The agencies a list of KGAC numbers names, by their short names. */
const agencies = (ns: number[]): Bi => join([...new Map(ns.map((n) => { const id = BODY_BY_KGAC[n]; return [id ?? `${n}`, id ? bodyShort(id) : fragment(msg("regulation.agencies.1", { n: { n: n } }))] as const; })).values()], ", ", "، ");
const codes = (hs: readonly string[]): Bi => fragment(msg("regulation.codes", { codes: { list: hs.slice(0, 6).map((h) => ({ code: h })), join: "bare" }, more: { key: hs.length > 6 ? "yes" : "no" } }));

/** A trigger in words: what on a file brings the requirement in. */
export function triggerText(t: Trigger): Bi {
  if ("always" in t) return b("Every import", "كل استيراد");
  if ("kgac" in t) return renderBi(msg("regulation.triggerText.1", { kgac: { text: agencies(t.kgac) } }));
  if ("prohibited" in t) return b("Lines the tariff marks prohibited", "بنود التعرفة المحظورة");
  if ("decree" in t) return b("Lines on PAI's conformity list", "بنود في قائمة المطابقة لدى هيئة الصناعة");
  if ("hs" in t) return codes(t.hs);
  if ("origin" in t) return t.origin === "gcc" ? b("goods of a GCC State", "بضائع منشؤها دولة خليجية") : t.origin === "non_gcc" ? b("goods from outside the GCC", "بضائع من خارج دول المجلس")
    : t.origin === "arab" ? b("goods of an Arab State", "بضائع منشؤها دولة عربية") : b("goods of neither a GCC nor an Arab State", "بضائع من غير دول المجلس والدول العربية");
  if ("country" in t) { const n = t.country.map((c) => COUNTRY[c] ?? b(c, c)); return fragment(msg("regulation.goodsOf", { countries: { list: n.map((x) => ({ text: x })), join: "bare" } })); }
  if ("shippedFrom" in t) { const n = t.shippedFrom.map((c) => COUNTRY[c] ?? b(c, c)); return fragment(msg("regulation.shippedFrom", { countries: { list: n.map((x) => ({ text: x })), join: "or" } })); }
  if ("party" in t) { const n = t.party.map((c) => COUNTRY[c] ?? b(c, c)); return fragment(msg("regulation.boughtFrom", { countries: { list: n.map((x) => ({ text: x })), join: "or" } })); }
  if ("from" in t) return fragment(msg("regulation.triggerText.2", { from: { date: t.from } }));
  if ("mode" in t) return fragment(msg("regulation.byMode", { modes: { list: t.mode.map((m) => ({ text: MODE[m] })), join: "or" } }));
  if ("firstImport" in t) return b("the product's first import", "أول استيراد للمنتج");
  if ("not" in t) return fragment(msg("regulation.triggerText.3", { not: { text: triggerText(t.not) } }));
  const parts = ("all" in t ? t.all : t.any).map(triggerText);
  return "all" in t ? join(parts, ", ", "، ") : join(parts.map((p) => fragment(msg("regulation.triggerText.4", { p: { text: p } }))), " or ", " أو ");
}

// (the anti-dumping duty in words: here, beside the catalogue, never in the measures table, which the catalog reads as it
// loads)
/** A measure's goods and period, in words: from its start to its end, or until the GCC's expiry review of it ends. */
export function measureSaid(m: AntiDumping): Bi {
  return fragment(msg("ad.measure", { goods: { text: m.goods }, from: { date: m.from }, until: { date: m.until } }));
}

/** The anti-dumping duty on a line, in words: its rate, whose rate it is, what it is limited to, and the instruction. */
export function antiDumpingSaid(ad: { law: string; rate: number; named?: string; annex?: number; only?: Bi; one?: boolean; exportedFrom?: string; noInstruction?: true }): Bi {
  const by = INSTRUMENT[ad.law]?.short ?? { en: ad.law, ar: ad.law };
  return renderBi(msg("ad.rate", { rate: { code: String(ad.rate) }, whose: { key: ad.named ? "named" : ad.one ? "one" : ad.annex !== undefined ? "annex" : "other" }, named: { code: ad.named ?? "" },
    annex: { code: ad.annex !== undefined ? String(ad.annex) : "" }, limited: { key: ad.only ? "yes" : "no" }, only: { text: ad.only ?? b("", "") },
    via: { key: ad.exportedFrom ? "yes" : "no" }, land: { text: ad.exportedFrom ? fragment(msg("word.landIn", { land: { text: COUNTRY[ad.exportedFrom] ?? b(ad.exportedFrom, ad.exportedFrom) }, the: { key: ["AE", "GB", "US"].includes(ad.exportedFrom) ? "yes" : "no" } })) : b("", "") }, by: { text: by },
    kuwait: { key: ad.noInstruction ? "no" : "yes" } }));
}
