// Fawaz's Kuwait research of 5 December 2026 (research/kuwait/source-2026-12-05, copied unchanged from the research
// repository's sila-kuwait-research-2026-12-05) made into the files Sila's reviewer loads (research/kuwait/*.json, the
// format of regulation/research.ts with Sila's additions): the decisions on goods by origin only, each with the codes,
// the Arabic of its goods and hazard, and, for a ban known only from customs' 2012 list or a circular before 2018, the
// condition that says so (a measure with a condition shows on a file as a condition, never as a ban: the owner's rule
// that only a full ban read from its source blocks, 6 December 2026). Run: node scripts/research/kuwait-curate.mjs
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname), dir = path.resolve(here, "../../research/kuwait");
const src = (f) => JSON.parse(fs.readFileSync(path.join(dir, "source-2026-12-05", f), "utf8"));

// the goods as the records name them, their codes, and their Arabic (customs' own words in its lists). "All kinds of live
// birds" (جميع أنواع الطيور الحية, every bird decision's subject line) is poultry (0105) and the other birds (0106.31 birds
// of prey, .32 parrots, .33 ostriches, .39 the rest, pigeons among them): audit W1-004
const BIRDS = ["0105", "010631", "010632", "010633", "010639"];
const GOODS = [
  [/^live birds, hatching eggs, day-old chicks|^live birds\/hatching eggs\/chicks|^live birds, chicks, hatching eggs|^live birds, their waste/i,
    [...BIRDS, "040711", "040719"], "live birds, hatching eggs and day-old chicks", "الطيور الحية وبيض التفقيس والصيصان عمر يوم"],
  [/^live birds$/i, BIRDS, "live birds", "الطيور الحية"],
  [/^live ruminants and camels/i, ["0102", "0104", "010613"], "live ruminants and camels", "الحيوانات المجترة الحية والإبل"],
  [/^live ruminants/i, ["0102", "0104"], "live ruminants (cattle, sheep and goats)", "الحيوانات المجترة الحية (الأبقار والأغنام والماعز)"],
  [/^live cattle$/i, ["0102"], "live cattle", "الأبقار الحية"],
  [/^live camels$/i, ["010613"], "live camels", "الإبل الحية"],
  [/^equines$/i, ["0101"], "horses, asses, mules and hinnies", "الخيول والحمير والبغال"],
  [/^all live animals$/i, ["01"], "all live animals", "جميع الحيوانات الحية"],
];
// the disease, as customs' subject line names it in Arabic (or the record's English where Fawaz read the decision)
const HAZARD = [
  [/[اأإ]نفلونزا الطيور|HPAI|avian influenza/i, "highly pathogenic avian influenza", "إنفلونزا الطيور شديدة الضراوة"],
  [/النيل الغربي|West Nile|wnf/i, "West Nile fever", "حمى غرب النيل"],
  [/اللسان ال[اأ]زرق|bluetongue/i, "bluetongue", "مرض اللسان الأزرق"],
  [/الوادي المتصدع|Rift Valley|RVF/i, "Rift Valley fever", "حمى الوادي المتصدع"],
  [/الحمى القلاعية|FMD|foot-and-mouth/i, "foot-and-mouth disease", "الحمى القلاعية"],
];
// what a subject line or Fawaz's notes say that the English summary leaves out (the ids are his records'): the area a
// ban covers, a producer it excepts, the camels it names or leaves out, the eggs it doesn't name; and, for the rows of
// customs' 2012 list, the countries a later decision lifted (left out here) and the ones still banned under a row he
// marked amended because one of its countries was lifted (made a record of their own)
const BIRDS_ONLY = BIRDS, RUMINANTS = ["0102", "0104"], WITH_CAMELS = ["0102", "0104", "010613"];
const FIX = {
  "T1-023": { hs: BIRDS_ONLY, goods: "live birds", goods_ar: "الطيور الحية" },
  "T1-056": { hs: BIRDS_ONLY, goods: "live birds", goods_ar: "الطيور الحية" },
  "T1-024": { hs: WITH_CAMELS, goods: "live ruminants and camels", goods_ar: "الحيوانات المجترة الحية والإبل" },
  "T1-059": { hs: WITH_CAMELS, goods: "live ruminants and camels", goods_ar: "الحيوانات المجترة الحية والإبل" },
  "T1-067": { hs: WITH_CAMELS, goods: "live ruminants and camels", goods_ar: "الحيوانات المجترة الحية والإبل" },
  "T1-045": { exceptions: "camels", exceptions_ar: "ما عدا الإبل" },
  "T1-046": { exceptions: "camels", exceptions_ar: "ما عدا الإبل" },
  "T1-071": { regions: ["California"], regions_ar: ["كاليفورنيا"] },
  "T1-041": { exceptions: "Venky's, in Pune", exceptions_ar: "باستثناء فينكيز في مدينة بونا" },
  "T1-074": { countries: ["DJ"] },               // Denmark lifted by circular 87 of 29/6/2020
  "T1-081": { countries: ["IQ", "NG", "IT"] },   // Slovenia lifted 2018 (circular 78); Bulgaria under PAAF 2121/2021
  "T1-083": { countries: ["TR"] },               // Romania lifted 2009, banned again by circular 189/2018
};
const STILL = [
  { from: "T1-079", id: "T1-079-AF", countries: ["AF"] },                                   // Jordan lifted (PAAF 880/2006)
  { from: "T1-080", id: "T1-080-IQ", countries: ["IQ"], hs: RUMINANTS, goods: "live ruminants (cattle, sheep and goats)",
    goods_ar: "الحيوانات المجترة الحية (الأبقار والأغنام والماعز)" },                       // camels lifted (PAAF 1087/2022)
  { from: "T1-072", id: "T1-072-KEERTZ", countries: ["KE", "ER", "TZ"] },                   // Ethiopia, Sudan, Uganda lifted 2007; Somalia's conditional lift 2008
];
const OLD = {
  en: "Known from customs' 2012 list of prohibited imports, and no later circular lifts it. Customs' list of circulars is incomplete before 2018: check with PAAF before shipping",
  ar: "مذكور في قائمة الجمارك للبضائع الممنوع استيرادها لعام 2012، ولا يرفعه تعميم لاحق. قائمة التعاميم غير مكتملة قبل 2018: راجعوا الهيئة العامة لشؤون الزراعة والثروة السمكية قبل الشحن",
};

// the decision a record is recorded under is the instrument read (audit W1-003): PAAF's decision where the record gives
// its number, else customs' circular (تعاميم) or instruction (تعليمات), never the row of customs' 2012 list, which stays
// in the notes with the instrument as the research wrote it
function reference(r) {
  const i = (r.instrument ?? "").trim();
  const paaf = i.match(/PAAF decisions? (\d+)(?:\/(\d{4})| of (\d{1,2})\/(\d{1,2})\/(\d{4})| \((?:registered \d{1,2}\/\d{1,2}\/)?(\d{4})\))?/i);
  if (paaf) {
    const y = paaf[2] ?? paaf[5] ?? paaf[6], day = paaf[5] ? `${paaf[5]}-${paaf[4].padStart(2, "0")}-${paaf[3].padStart(2, "0")}` : undefined;
    return { issuer: "PAAF", instrument: "Decision", number: y ? `${paaf[1]}/${y}` : paaf[1], ...(day && !r.date_issued ? { date_issued: day } : {}) };
  }
  const circular = i.match(/^Customs (تعاميم|تعليمات) (\d+)$/);
  if (circular) return { issuer: "KGAC", instrument: circular[1] === "تعاميم" ? "Circular" : "Instruction", number: circular[2] };
  const instruction = i.match(/customs instructions? (\d+)\/(\d{4})/i);
  if (instruction) return { issuer: "KGAC", instrument: "Instruction", number: `${instruction[1]}/${instruction[2]}` };
  throw new Error(`T1: no reference read from ${r.id}: ${i}`);
}

// the codes a record gives, else its goods'; a decision on all kinds of live birds that gives poultry's (0105) covers the
// other birds too
const ALL_BIRDS = /جميع\s+([اأ]نواع\s+)?الطيور/;
function hsOf(r, mapped) {
  const own = r.scope?.hs ?? [];
  if (!own.length) return mapped;
  return own.includes("0105") && ALL_BIRDS.test(r.text_ar ?? "") ? [...new Set(own.flatMap((c) => (c === "0105" ? BIRDS : [c])))] : own;
}

function curateT1(records) {
  const out = [];
  const one = (r) => {
    const f = FIX[r.id] ?? {};
    const g = GOODS.find(([re]) => re.test((r.scope?.goods ?? "").trim()));
    if (!g) throw new Error(`T1: no goods mapping for ${r.id}: ${r.scope?.goods}`);
    const h = HAZARD.find(([re]) => re.test(`${r.text_ar} ${r.summary_en}`));
    const year = +(r.date_issued ?? "").slice(0, 4) || 0;
    const listed = /list 3\.2/i.test(r.instrument ?? "") || /prohibited-imports list/i.test(r.issuer ?? "");
    const old = /\bban\b/i.test(r.topic) && (listed || (year > 0 && year < 2018));
    const ref = reference(r);
    return {
      ...r, ...ref, notes: [r.notes, `Sila: recorded under ${ref.issuer} ${ref.instrument.toLowerCase()} ${ref.number}, read from "${r.instrument}".`].filter(Boolean).join(" "),
      ...(f.exceptions ? { exceptions: f.exceptions, exceptions_ar: f.exceptions_ar } : {}),
      scope: { ...r.scope, countries: f.countries ?? r.scope?.countries, hs: f.hs ?? hsOf(r, g[1]),
        goods: f.goods ?? g[2], goods_ar: f.goods_ar ?? g[3], ...(f.regions ? { regions: f.regions, regions_ar: f.regions_ar } : {}) },
      ...(h ? { hazard: h[1], hazard_ar: h[2] } : {}),
      ...(old ? { conditions: OLD.en, conditions_ar: OLD.ar } : {}),
    };
  };
  for (const r of records) {
    if (!/\b(ban|lift)\s*$/i.test(r.topic ?? "") || !["in force", "lifted"].includes(r.status) || !(r.number ?? "").trim()) continue;
    out.push(one(r));
  }
  for (const x of STILL) {
    const r = records.find((y) => y.id === x.from);
    const made = one({ ...r, id: x.id, status: "in force", lifted_or_amended_by: "" });
    out.push({ ...made, scope: { ...made.scope, countries: x.countries, ...(x.hs ? { hs: x.hs, goods: x.goods, goods_ar: x.goods_ar } : {}) },
      notes: `${made.notes} Sila: made from ${x.from} for the countries its later decisions didn't lift.` });
  }
  return out;
}

// MOCI's March 2026 poultry decisions, as its February ones are kept (T2-moci-poultry-2026.json): the same codes,
// goods, hazard and exception; one record per area, as the decision's table names them
function curateT2(records, feb) {
  const like = feb[0], out = [];
  for (const r of records) {
    const n = (r.number ?? "").split("/")[0];
    if (!["216", "217", "139", "140"].includes(n) || /;/.test(r.number)) continue;
    const lift = /lift/i.test(r.topic);
    out.push({
      ...r, issuer: "MOCI", instrument: "Administrative Decision", number: n,
      ...(lift ? {} : { exceptions: like.exceptions, exceptions_ar: like.exceptions_ar, hazard: like.hazard, hazard_ar: like.hazard_ar }),
      scope: lift ? r.scope : { ...r.scope, hs: like.scope.hs, goods: like.scope.goods, goods_ar: like.scope.goods_ar, except_hs: like.scope.except_hs },
    });
  }
  return out;
}

const feb = JSON.parse(fs.readFileSync(path.join(dir, "T2-moci-poultry-2026.json"), "utf8"));
const write = (f, x) => fs.writeFileSync(path.join(dir, f), JSON.stringify(x, null, 2) + "\n");
write("T1-paaf-live-animals.json", curateT1(src("T1-paaf-bans.json")));
write("T2-moci-poultry-2026-march.json", curateT2(src("T2-food-bans.json"), feb));
console.log("curated");
