import type { ListId, Listed } from "./lists";

// Matching a name against the lists: a fixed rule on the names, with no model in it (research/21). Names are folded
// to plain letters (accents, Arabic letter forms, punctuation), legal forms and name particles are set aside, and the
// remaining words are compared one to one: the same word, the same transliteration skeleton (Mohammed, Muhammad), or
// a near spelling. A company matches when its distinctive words match; a person when every word of the shorter name
// matches and the two names are about the same length. A match is only ever a possible match: Sila's reviewer decides.

/** Legal forms, joining words and name particles: never what makes a name. */
const STOP = new Set(("co company companies corp corporation inc incorporated ltd limited llc llp lp plc wll spc sae saog saoc pjsc psc jsc ojsc cjsc ooo oao zao pao ao "
  + "sa sas sarl srl spa sl bv nv ag gmbh kg ohg as asa ab oy kk pte pvt private public est establishment fze fzco fzc fz fzllc "
  + "anonim sirketi sti sociedad sociedade anonima anonyme societe limitada ltda cia aie mbh gesellschaft beschrankter haftung aktiengesellschaft "
  + "youxian gongsi gufen kabushiki kaisha bhd berhad sdn tbk pt "
  + "and the of for de del la le les du des da van von der den et y e al el ul bin ibn bint ben "
  + "ش م ك م ذ ذم ذمم شركه مؤسسه و").split(" "));
/** Words many company names share: they count, but a match needs more than these. */
const COMMON = new Set(("trading trade general international global group holding holdings industries industrial industry enterprise enterprises "
  + "import export services service logistics shipping commercial company commerce investment investments development "
  + "manufacturing factory products systems solutions technology technologies engineering construction contracting "
  + "middle east gulf united national new sons brothers partners ticaret sanayi sanayii comercio comercial industria industrias").split(" "));

export function fold(s: string): string {
  return s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[ßẞ]/g, "ss").replace(/[øǿ]/g, "o").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/[łľ]/g, "l").replace(/[đð]/g, "d").replace(/ı/g, "i").replace(/þ/g, "th")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ـ/g, "")
    .replace(/&/g, " and ").replace(/['’‘`´]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** A name's words, without legal forms or particles (and Arabic's definite article). */
export function words(s: string): string[] {
  return fold(s).split(" ").map((w) => (/^ال\p{L}{2,}/u.test(w) ? w.slice(2) : w)).filter((w) => w && !STOP.has(w) && (w.length > 1 || /\d/.test(w)));
}

/**
 * A word's transliteration skeleton: its consonants, doubled letters once, a leading vowel as "a" (Usama, Osama), a
 * diphthong with i or y as "y" (Hussein, Husayn, but not Hassan), and h and w dropped (Mohammed, Muhammad).
 */
export function skeleton(w: string): string {
  if (!/^[a-z]+$/.test(w)) return w;
  const x = w.replace(/ph/g, "f").replace(/(.)\1+/g, "$1");
  const lead = /^[aeiouy]/.test(x);
  const rest = (lead ? x.replace(/^[aeiouy]+/, "") : x.slice(1)).replace(/[aeiouy]+/g, (c) => (c.length > 1 && /[iy]/.test(c) ? "y" : "")).replace(/[hw]/g, "");
  return (lead ? "a" : x[0]) + rest;
}

export function jaroWinkler(a: string, b: string): number {
  if (a === b) return 1;
  const la = a.length, lb = b.length;
  if (!la || !lb) return 0;
  const range = Math.max(0, Math.floor(Math.max(la, lb) / 2) - 1);
  const ma = new Array<boolean>(la).fill(false), mb = new Array<boolean>(lb).fill(false);
  let m = 0;
  for (let i = 0; i < la; i++) {
    for (let j = Math.max(0, i - range); j < Math.min(lb, i + range + 1); j++) {
      if (mb[j] || a[i] !== b[j]) continue;
      ma[i] = mb[j] = true; m++; break;
    }
  }
  if (!m) return 0;
  let t = 0, k = 0;
  for (let i = 0; i < la; i++) {
    if (!ma[i]) continue;
    while (!mb[k]) k++;
    if (a[i] !== b[k]) t++;
    k++;
  }
  const jaro = (m / la + m / lb + (m - t / 2) / m) / 3;
  let p = 0;
  while (p < Math.min(4, la, lb) && a[p] === b[p]) p++;
  return jaro + p * 0.1 * (1 - jaro);
}

// a near spelling (a typo, a dropped letter) only between long words: in a short name one letter is another name
// (Khalid, Khalil), which only the transliteration skeleton may bridge
const sameWord = (a: string, b: string) => a === b
  || (a.length >= 4 && b.length >= 4 && ((skeleton(a).length >= 3 && skeleton(a) === skeleton(b)) || (a.length >= 7 && b.length >= 7 && jaroWinkler(a, b) >= 0.93)));
const weight = (w: string) => (COMMON.has(w) ? 0.3 : 1);

export type Subject = { kind: "company" | "person"; name: string };
export type Hit = { list: ListId; ref: string; kind: Listed["kind"]; listed: string; score: number; programs: string[]; countries: string[] };

/**
 * How well two names match, 0 to 1: the share of their words (weighted, common company words count less) matched one
 * to one. Null when the rule for the subject's kind isn't met.
 */
export function score(kind: Subject["kind"], s: string[], l: string[]): number | null {
  if (!s.length || !l.length) return null;
  const used = new Array<boolean>(l.length).fill(false);
  let wm = 0, m = 0, distinct = 0;
  const matched = new Array<boolean>(s.length).fill(false);
  // exact words first, then near ones, so a near spelling never takes a word an exact one needed
  for (const pass of [true, false]) {
    s.forEach((w, i) => {
      if (matched[i]) return;
      const j = l.findIndex((x, k) => !used[k] && (pass ? x === w : sameWord(w, x)));
      if (j < 0) return;
      used[j] = matched[i] = true; m++; wm += weight(w);
      if (!COMMON.has(w)) distinct++;
    });
  }
  const ws = s.reduce((n, w) => n + weight(w), 0), wl = l.reduce((n, w) => n + weight(w), 0);
  const dice = (2 * wm) / (ws + wl);
  if (kind === "person") {
    // two words at least on both sides, every word of the shorter name matched, and about the same length
    if (s.length < 2 || l.length < 2 || m < Math.min(s.length, l.length) || dice < 0.75) return null;
    return dice;
  }
  // a company: some distinctive word matched, every distinctive word of the shorter name matched
  const ds = s.filter((w) => !COMMON.has(w)), dl = l.filter((w) => !COMMON.has(w));
  if (!distinct || distinct < Math.min(ds.length, dl.length) || dice < 0.8) return null;
  // one distinctive word on each side: only the same word, and a long enough one to mean something
  if (ds.length === 1 && dl.length === 1 && (ds[0] !== dl[0] || ds[0].length < 4)) return null;
  return dice;
}

/** The lists, indexed by word, skeleton and prefix for screening many names quickly. */
export class Index {
  private entries: { list: ListId; e: Listed }[] = [];
  /** per indexed name: its entry, which of the entry's names it is, and its words */
  private entryOf: number[] = [];
  private nameOf: number[] = [];
  private words: string[][] = [];
  private by = new Map<string, Int32Array>();
  readonly size: number;
  constructor(lists: { list: ListId; entries: Listed[] }[]) {
    const by = new Map<string, number[]>();
    for (const { list, entries } of lists) for (const e of entries) {
      if (e.kind !== "person" && e.kind !== "entity") continue;
      const ei = this.entries.push({ list, e }) - 1;
      const had = new Set<string>();
      e.names.forEach((text, k) => {
        const w = words(text);
        // the same words under another spelling of the punctuation or case: once
        if (!w.length || had.has(w.join(" "))) return;
        had.add(w.join(" "));
        const ni = this.words.push(w) - 1;
        this.entryOf.push(ei); this.nameOf.push(k);
        for (const key of new Set(w.flatMap(keys))) {
          const xs = by.get(key);
          if (xs) xs.push(ni); else by.set(key, [ni]);
        }
      });
    }
    for (const [k, xs] of by) this.by.set(k, Int32Array.from(xs));
    this.size = this.entries.length;
  }

  /** Possible matches for a company (against listed entities) or a person (against listed people), best first. */
  screen(subject: Subject): Hit[] {
    const w = words(subject.name);
    if (!w.length) return [];
    const kind = subject.kind === "person" ? "person" : "entity";
    const seen = new Set<number>(), best = new Map<number, { score: number; name: number }>();
    for (const k of new Set(w.flatMap(keys))) for (const ni of this.by.get(k) ?? []) {
      if (seen.has(ni)) continue;
      seen.add(ni);
      const ei = this.entryOf[ni];
      if (this.entries[ei].e.kind !== kind) continue;
      const sc = score(subject.kind, w, this.words[ni]);
      if (sc === null) continue;
      const was = best.get(ei);
      if (!was || sc > was.score) best.set(ei, { score: sc, name: this.nameOf[ni] });
    }
    return [...best].map(([ei, b]) => {
      const { list, e } = this.entries[ei];
      return { list, ref: e.ref, kind: e.kind, listed: e.names[b.name], score: Math.round(b.score * 100) / 100, programs: e.programs, countries: e.countries };
    }).sort((a, b) => b.score - a.score);
  }
}

/** The keys a word is found under: itself, its skeleton and its first three letters. */
function keys(w: string): string[] {
  const out = [`w:${w}`];
  if (w.length >= 4) { out.push(`s:${skeleton(w)}`); if (w.length >= 5) out.push(`p:${w.slice(0, 3)}`); }
  return out;
}
