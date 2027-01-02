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

// the goods as the records name them, their codes, and their Arabic (customs' own words in its lists: "بيض التفريخ",
// audit W1-005). "All kinds of live
// birds" (جميع أنواع الطيور الحية, every bird decision's subject line) is poultry (0105) and the other birds (0106.31 birds
// of prey, .32 parrots, .33 ostriches, .39 the rest, pigeons among them): audit W1-004
const BIRDS = ["0105", "010631", "010632", "010633", "010639"];
const GOODS = [
  [/^live birds, hatching eggs, day-old chicks|^live birds\/hatching eggs\/chicks|^live birds, chicks, hatching eggs|^live birds, their waste/i,
    [...BIRDS, "040711", "040719"], "live birds, hatching eggs and day-old chicks", "الطيور الحية وبيض التفريخ والصيصان عمر يوم"],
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
  // (highly pathogenic only where the subject line says so; customs' lines say "انفلونزا الطيور": audit W1-005)
  [/(?:شديد|عالي)[ةه]? (?:الضراوة|الإمراض)/, "highly pathogenic avian influenza", "إنفلونزا الطيور شديدة الضراوة"],
  [/[اأإ]نفلونزا الطيور|HPAI|avian influenza/i, "avian influenza", "إنفلونزا الطيور"],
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
  "T1-045": { exceptions: "camels", exceptions_ar: "الإبل" },
  "T1-046": { exceptions: "camels", exceptions_ar: "الإبل" },
  "T1-071": { regions: ["California"], regions_ar: ["كاليفورنيا"] },
  "T1-041": { exceptions: "Venky's, in Pune", exceptions_ar: "فينكيز في مدينة بونا" },
  // (an exception is what it excepts, the sentence says "except" itself: audit run 2 t5-15; the circular's "يسمح باستيراد
  // الطيور للغرض الشخصي…" as the goods it leaves out, as the English has it)
  "T1-070": { exceptions_ar: "الطيور المستوردة للغرض الشخصي، على أن تخضع جميع الإرساليات للإجراءات الصحية البيطرية التي تحددها إدارة الصحة الحيوانية بالهيئة العامة لشئون الزراعة والثروة السمكية" },
  "T1-085": { exceptions_ar: "الطيور المستوردة للغرض الشخصي، على أن تخضع جميع الإرساليات للإجراءات الصحية البيطرية التي تحددها إدارة الصحة الحيوانية" },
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
// The areas' names in Arabic: MOCI 216 and 217/2026 print their tables in Latin letters only ("المنطقة المصابة (The
// County)"), and MOCI 139/2026 its US areas likewise, so each takes the name Arabic writes it by (audit W1-006; Practice)
const AREA_AR = {
  "Breckland": "بريكلاند", "West Lindsey": "ويست ليندسي", "East Cambridgeshire": "شرق كامبريدجشير", "Folkestone and Hythe": "فولكستون وهايث",
  "Westmorland and Furness Council": "مجلس ويستمورلاند وفرنيس", "East Suffolk": "شرق سافولك", "Malvern Hills": "مالفرن هيلز", "Mid Suffolk": "وسط سافولك",
  "York": "يورك", "Newark and Sherwood": "نيوارك وشيروود", "Swale": "سويل", "West Suffolk": "غرب سافولك", "Scottish Borders": "الحدود الإسكتلندية",
  "Pas-de-Calais": "با دو كاليه", "Vendée": "فانديه", "Lot-et-Garonne": "لوت وغارون", "Allier": "آلييه", "Loire-Atlantique": "لوار الأطلسي",
  "Deux-Sèvres": "دو سيفر", "Dunkerque": "دونكيرك", "La Roche-sur-Yon": "لا روش سور يون", "Fontenay-le-Comte": "فونتوني لو كونت",
  "Saint-Nazaire": "سان نازير", "Les Sables-d'Olonne": "لي سابل دولون", "Nantes": "نانت",
  "Mcpherson-Jerauld, South Dakota": "ماكفرسون-جيرولد، داكوتا الجنوبية", "Los Angeles, California": "لوس أنجلوس، كاليفورنيا",
  "Kidder, North Dakota": "كيدر، داكوتا الشمالية", "Maricopa, Arizona": "ماريكوبا، أريزونا", "Sheboygan, Wisconsin": "شيبويغان، ويسكونسن",
  "Douglas, Illinois": "دوغلاس، إلينوي", "Lancaster, Pennsylvania": "لانكستر، بنسلفانيا", "Curry, New Mexico": "كاري، نيو مكسيكو",
};
const areasAr = (scope) => (scope.regions?.length && !scope.regions_ar?.length ? { regions_ar: scope.regions.map((r) => { if (!AREA_AR[r]) throw new Error(`no Arabic for ${r}`); return AREA_AR[r]; }) } : {});

function curateT2(records, feb) {
  const like = feb[0], out = [];
  for (const r of records) {
    const n = (r.number ?? "").split("/")[0];
    if (!["216", "217", "139", "140"].includes(n) || /;/.test(r.number)) continue;
    const lift = /lift/i.test(r.topic);
    out.push({
      ...r, issuer: "MOCI", instrument: "Administrative Decision", number: n,
      ...(lift ? {} : { exceptions: like.exceptions, exceptions_ar: like.exceptions_ar, hazard: like.hazard, hazard_ar: like.hazard_ar }),
      scope: lift ? { ...r.scope, ...areasAr(r.scope) } : { ...r.scope, ...areasAr(r.scope), hs: like.scope.hs, goods: like.scope.goods, goods_ar: like.scope.goods_ar, except_hs: like.scope.except_hs },
    });
  }
  return out;
}

// The November research's PAFN food-ban chains in force (the PAFN answer sheet's Appendix A, built from customs' list
// of 841 circulars, research-border-agencies-2026-11 at 0708a1b; both copied unchanged to source-2026-11-13): one
// record per ban whose chain no later circular lifts, read from customs' circular as its subject line gives it (audit
// LKW-006, PST-010, W1-007). All are customs' circulars of 2018 to 2026, which block once approved (the owner's rule, 6
// December 2026); PAFN applies them. Left out, with the reason: Portugal's Santarém ban (MOCI 2167/2025, circular
// 56/2026), which MOCI 138/2026 replaced with the whole country; the US counties of instructions 41 and 42/2025 and
// Denmark's instruction's US regions, whose tables must be read from the PDFs; the UK's and France's 2026 areas (MOCI
// 216 and 217/2026, in T2 already); and the lifts of 2025 (MOCI 2161, 2162, 2164: China, Turkey, Bangladesh), which end
// bans Sila doesn't hold.
// (a ban on the meat "and its derivatives and products", processed included, reaches the sausages made of it (1601) and
// its fats (0209, 1501, 1502), not only the meat and its preparations: audit LW-03)
const POULTRY = ["0207", "020990", "150190", "16010030", "160231", "160232", "160239"], EGGS = ["040721"];
const RUMINANT = ["0201", "0202", "0204", "020610", "020621", "020622", "020629", "020680", "020690", "021020", "1502", "16010020", "160250", "160290"];
const BEEF = ["0201", "0202", "020610", "020621", "020622", "020629", "021020", "150210", "15029010", "16010020", "160250"];
// (the heat-treated poultry products the exception may cover: the processed meat, its sausages, its rendered fat)
const HEATED_HS = ["1501", "1601", "160210", "160220", "160231", "160232", "160239009999", "16024", "16025", "16029"]; // not the raw chilled 1602.39 lines (audit R3-2)
const MEAT = {
  poultry: ["poultry meat (fresh, chilled, frozen and processed) of all kinds, its derivatives and products", "لحوم الطيور (الطازجة والمبردة والمجمدة والمصنعة) بكافة أنواعها ومشتقاتها ومنتجاتها"],
  eggs: ["poultry meat (fresh, chilled, frozen and processed) of all kinds, its derivatives and products, and table eggs", "لحوم الطيور (الطازجة والمبردة والمجمدة والمصنعة) بكافة أنواعها ومشتقاتها ومنتجاتها وبيض المائدة"],
  ruminant: ["meat of ruminants (cattle, sheep and goats; fresh, chilled, frozen and processed), its products and derivatives", "لحوم المجترات (الأبقار والأغنام والماعز؛ الطازجة والمبردة والمجمدة والمصنعة) ومنتجاتها ومشتقاتها"],
  beef: ["beef and its products (fresh, chilled and processed)", "لحوم الأبقار ومنتجاتها (الطازجة والمبردة والمصنعة)"],
};
const DISEASE = {
  hpai: ["highly pathogenic avian influenza", "إنفلونزا الطيور شديدة الضراوة"], rvf: ["Rift Valley fever", "حمى الوادي المتصدع"],
  anthrax: ["anthrax", "الجمرة الخبيثة"], fmd: ["foot-and-mouth disease", "الحمى القلاعية"],
};
// the exception as the subject line words it: at 70 °C, or heat-treated enough to kill the virus (as MOCI's 2026 decisions)
const HEATED = { en: "products heat-treated at 70 °C", ar: "المنتجات المعالجة حرارياً على درجة حرارة 70 درجة مئوية" };
const KILLED = { en: "poultry products heat-treated enough to kill the virus that causes the disease", ar: "منتجات الدواجن المعالجة حرارياً بدرجة كافية للقضاء على الفيروس المسبب للمرض" };
const NAME = { ES: "Spain", AR: "Argentina", CZ: "the Czech Republic", DZ: "Algeria", DK: "Denmark", MX: "Mexico", GB: "the United Kingdom", CA: "Canada",
  NL: "the Netherlands", SE: "Sweden", SN: "Senegal", BE: "Belgium", NE: "Niger", RO: "Romania", SK: "Slovakia", LS: "Lesotho", PL: "Poland", HU: "Hungary",
  IN: "India", LA: "Laos", TG: "Togo", BI: "Burundi", MG: "Madagascar", KE: "Kenya", BW: "Botswana", NA: "Namibia", KR: "South Korea", RU: "Russia" };
// [id, country, regions (English, Arabic), goods, disease, customs' series, its date, its number, MOCI's decision where its list or text gives it, condition]
const CHAINS = [
  ["T3-ES", "ES", null, "eggs", "hpai", "تعليمات", "5/10/2025", "44"],
  ["T3-AR", "AR", null, "eggs", "hpai", "تعليمات", "5/10/2025", "47"],
  ["T3-CZ", "CZ", null, "eggs", "hpai", "تعليمات", "11/6/2025", "27"],
  ["T3-DZ", "DZ", null, "eggs", "hpai", "تعليمات", "28/11/2022", "97"],
  ["T3-DK", "DK", null, "eggs", "hpai", "تعليمات", "13/11/2023", "42"],
  ["T3-MX", "MX", null, "eggs", "hpai", "تعاميم", "4/1/2026", "57", { number: "2166/2025", date: "2025-11-27" }],
  // (Art. 1 bans the areas Nr Hawes – Richmond in England only, as the text writes them: round 2 FA-128)
  ["T3-GB-ENG", "GB", [["Nr Hawes – Richmond, England", "(Nr Hawes – Richmond) بإنجلترا"]], "poultry", "hpai", "تعاميم", "10/2/2021", "13"],
  ["T3-GB-SCT", "GB", [["Scotland", "اسكتلندا"]], "poultry", "hpai", "تعليمات", "6/4/2021", "38"],
  ["T3-CA", "CA", null, "poultry", "hpai", "تعليمات", "5/9/2022", "83"],
  ["T3-NL", "NL", null, "poultry", "hpai", "تعاميم", "10/2/2021", "15"],
  ["T3-SE", "SE", null, "poultry", "hpai", "تعاميم", "10/2/2021", "11"],
  ["T3-SN", "SN", null, "poultry", "hpai", "تعاميم", "10/2/2021", "12"],
  ["T3-BE", "BE", null, "poultry", "hpai", "تعليمات", "6/4/2021", "36"],
  ["T3-NE", "NE", null, "poultry", "hpai", "تعليمات", "6/4/2021", "37"],
  ["T3-RO", "RO", null, "poultry", "hpai", "تعليمات", "6/4/2021", "40"],
  ["T3-SK", "SK", null, "poultry", "hpai", "تعليمات", "6/4/2021", "41"],
  ["T3-LS", "LS", null, "poultry", "hpai", "تعاميم", "23/6/2021", "67"],
  ["T3-PL", "PL", null, "eggs", "hpai", "تعاميم", "16/2/2020", "18"],
  ["T3-HU", "HU", null, "eggs", "hpai", "تعاميم", "16/2/2020", "14"],
  ["T3-IN", "IN", null, "eggs", "hpai", "تعاميم", "16/2/2020", "17"],
  ["T3-LA", "LA", null, "poultry", "hpai", "تعاميم", "14/12/2020", "130", null, {
    en: "Customs' subject line bans heat-treated poultry meat from Laos, the opposite of every other avian influenza ban, and its text isn't held: check its scope with PAFN before shipping",
    ar: "يحظر عنوان التعميم لحوم الطيور المعالجة حرارياً من لاوس، خلافاً لسائر قرارات حظر إنفلونزا الطيور، ونصه غير متوفر: راجعوا الهيئة العامة للغذاء والتغذية بشأن نطاقه قبل الشحن" }],
  ["T3-TG", "TG", null, "eggs", "hpai", "تعاميم", "15/7/2018", "127"],
  ["T3-BI", "BI", null, "ruminant", "rvf", "تعاميم", "25/7/2022", "58"],
  ["T3-MG", "MG", null, "ruminant", null, "تعاميم", "7/6/2021", "57"],
  ["T3-KE", "KE", null, "ruminant", "rvf", "تعاميم", "10/2/2021", "14", null, {
    en: "Customs' subject line concerns importing ruminant meat from Kenya for Rift Valley fever without saying ban, and its text isn't held: check with PAFN before shipping",
    ar: "يتعلق عنوان التعميم باستيراد لحوم المجترات من كينيا بسبب حمى الوادي المتصدع دون أن يذكر الحظر، ونصه غير متوفر: راجعوا الهيئة العامة للغذاء والتغذية قبل الشحن" }],
  ["T3-HU-MEAT", "HU", null, "ruminant", "anthrax", "تعاميم", "26/5/2019", "72"],
  ["T3-BW", "BW", null, "ruminant", "anthrax", "تعاميم", "26/1/2020", "5"],
  ["T3-NA", "NA", null, "ruminant", "anthrax", "تعليمات", "30/12/2018", "222"],
  // (lifted in the same year: customs' list cuts the lifts' subject lines off before the country, so the answer sheet's
  // Appendix A missed them; read from the lifting circulars' own text, 23 December 2026, round 2 C628 and C631)
  ["T3-KR", "KR", null, "beef", "fmd", "تعاميم", "13/6/2018", "102", null, null, { by: "تعاميم 201 of 4/11/2018", decision: "812/2018" }],
  ["T3-RU", "RU", null, "ruminant", "fmd", "تعاميم", "24/4/2018", "70", null, null, { by: "تعاميم 199 of 4/11/2018", decision: "811/2018" }],
];

function curateT3(tsv) {
  const rows = tsv.split("\n").slice(1).map((l) => l.split("\t")).filter((x) => x.length >= 7);
  const iso = (d) => { const [dd, mm, yy] = d.split("/"); return `${yy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`; };
  return CHAINS.map(([id, country, regions, goods, disease, series, date, num, moci, condition, lifted]) => {
    const row = rows.find((x) => x[2] === series && x[3] === date && x[4] === num);
    if (!row) throw new Error(`T3: no circular ${series} ${num} of ${date} in customs' list`);
    const subject = row[6].trim(), pdf = (row[7] ?? "").trim();
    const meat = goods === "eggs" || goods === "poultry", excepted = /فيما عدا|المعالج/.test(subject);
    const circular = `${series === "تعاميم" ? "Circular" : "Instruction"} ${num}/${date.split("/")[2]}`;
    const read = `customs' ${circular.toLowerCase()} (${series} ${num} of ${date})`;
    return {
      id, topic: "food import ban", ...(moci
        ? { issuer: "MOCI", instrument: "Administrative Decision", number: moci.number, date_issued: moci.date }
        : { issuer: "KGAC", instrument: series === "تعاميم" ? "Circular" : "Instruction", number: num, date_issued: iso(date) }),
      applied_by: "pafn", status: lifted ? "lifted" : "in force", lifted_or_amended_by: lifted ? lifted.by : "",
      // (the heat-treated exception only where the circular's subject states one: a text that states none bans the
      // goods in all their forms, audit LW-04)
      ...(meat && !condition && excepted ? (/للقضاء على الفيروس/.test(subject) ? { exceptions: KILLED.en, exceptions_ar: KILLED.ar } : { exceptions: HEATED.en, exceptions_ar: HEATED.ar }) : {}),
      ...(condition ? { conditions: condition.en, conditions_ar: condition.ar } : {}),
      source_url: "https://www.customs.gov.kw", grade: pdf ? "Text" : "Body", checked_on: "2026-11-13",
      scope: {
        countries: [country], regions: (regions ?? []).map((r) => r[0]), regions_ar: (regions ?? []).map((r) => r[1]),
        hs: goods === "eggs" ? [...POULTRY, ...EGGS] : goods === "poultry" ? POULTRY : goods === "beef" ? BEEF : RUMINANT,
        goods: MEAT[goods][0], goods_ar: MEAT[goods][1], ...(meat && excepted ? { except_hs: HEATED_HS } : {}),
      },
      text_ar: subject,
      summary_en: `${moci ? `MOCI Administrative Decision ${moci.number}, relayed by ${read}` : `${circular[0].toUpperCase()}${circular.slice(1)} of the General Administration of Customs (${series} ${num} of ${date})`}: a ban on ${MEAT[goods][0]} from ${NAME[country]}${regions ? ` (${regions.map((r) => r[0]).join(", ")})` : ""}${disease ? ` for ${DISEASE[disease][0]}` : ""}.`,
      // (highly pathogenic only where the subject line says so: audit W1-005)
      ...(disease ? (([en, ar]) => ({ hazard: en, hazard_ar: ar }))(disease === "hpai" && !/الضراوة|الإمراض/.test(subject) ? ["avian influenza", "إنفلونزا الطيور"] : DISEASE[disease]) : {}),
      file: pdf,
      notes: [`Read from customs' list of circulars (subject line)${pdf ? ` and its PDF (${pdf}, OCR)` : ""}; ${lifted ? `lifted by ${lifted.by} (MOCI Administrative Decision ${lifted.decision}, foot-and-mouth disease over), read from that circular's text.` : "no later circular in the list lifts it (PAFN answer sheet, Appendix A)."}`,
        meat && !excepted ? "The subject line states no exception: read the circular before approving." : "",
        goods === "ruminant" && !disease ? "The subject line names no disease: the reviewer gives it." : "",
        id === "T3-DK" ? "The same instruction bans US regions, whose table must be read from the PDF: Denmark only here." : ""].filter(Boolean).join(" "),
    };
  });
}

const feb = JSON.parse(fs.readFileSync(path.join(dir, "T2-moci-poultry-2026.json"), "utf8"));
const write = (f, x) => fs.writeFileSync(path.join(dir, f), JSON.stringify(x, null, 2) + "\n");
write("T1-paaf-live-animals.json", curateT1(src("T1-paaf-bans.json")));
write("T2-moci-poultry-2026-march.json", curateT2(src("T2-food-bans.json"), feb));
write("T3-pafn-food-bans-2018-2026.json", curateT3(fs.readFileSync(path.join(dir, "source-2026-11-13", "customs-circulars-list-841.tsv"), "utf8")));
console.log("curated");
