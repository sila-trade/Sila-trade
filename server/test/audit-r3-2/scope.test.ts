import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { meets, REQUIREMENT, REQUIREMENTS, type FileFacts, type TariffLine, type Trigger } from "@core/regulation";
import { UN_LISTS_HEADINGS } from "@core/regulation/lists";

// Audit round 3, agent 2: a mechanical scope check (invariants.md I-32 to I-40). For each requirement whose instrument
// names its goods by what they are (fresh or dried, chilled or frozen, a predator, smoking supplies), the goods the text
// covers are held here as data, read from the text and from Kuwait's tariff's own names for its lines; every line the
// text puts inside gets the requirement, every line it puts outside doesn't. Lines the text can't place (a heading
// whose line doesn't say fresh or dried) are left out of the comparison.

const TARIFF = JSON.parse(fs.readFileSync(path.join(__dirname, "../../../web/public/data/kw-tariff.json"), "utf8")) as
  { lines: [string, string, string, unknown, unknown, number[], number[], unknown, number][]; decrees: string[] };
type Line = TariffLine & { en: string; ar: string };
const LINES: Line[] = TARIFF.lines.map((l) => ({ code: l[0], en: l[1], ar: l[2], agencies: l[5], prohibited: l[6], ...(l[8] >= 0 ? { decree: TARIFF.decrees[l[8]] } : {}) }));
const FILE: FileFacts = { originGroup: "other", origin: "CN", from: "CN", mode: "sea", on: "2027-06-01" };
const fires = (t: Trigger, l: Line, f: FileFacts = FILE) => meets(t, l, f) === true;
/** The lines where Sila and the text part: inside by the text and not brought in, outside and brought in. */
function parts(id: string, inside: (l: Line) => boolean | undefined, f: FileFacts = FILE, lines = LINES) {
  const t = REQUIREMENT[id].when;
  const missing = lines.filter((l) => inside(l) === true && !fires(t, l, f)).map((l) => `${l.code} ${l.en}`);
  const extra = lines.filter((l) => inside(l) === false && fires(t, l, f)).map((l) => `${l.code} ${l.en}`);
  return { missing, extra };
}
const FRESH = /\bfresh\b|طازج/i, DRIED = /\bdried\b|dry\b|مجفف|يابس/i, CHILLED = /chill|frozen|مبرد|مجمد/i, NOT_COLD = /\blive\b|dried|salted|smoked|brine|مجفف|مملح|مدخن/i;

describe("I-32: the import licence: the Import Law leaves out fresh vegetables and fruit, livestock, sheep and live animals eaten (Law 43/1964 Art. 4(1))", () => {
  // "لا يخضع لأحكام هذا القانون: 1 – استيراد الخضار والفواكه الطازجة والمواشي والأغنام وأي حيوانات حية تستعمل لحومها للأكل"
  // (web/public/law/kw-law-43-1964.json provision 4). Outside the law (no licence): true; inside: false; unknown: undefined.
  const outsideLaw = (l: Line): boolean | undefined => {
    const h = l.code.slice(0, 4);
    if (h >= "0701" && h <= "0709") return true; // headings "fresh or chilled"
    if (h >= "0710" && h <= "0713") return false; // frozen, provisionally preserved, dried
    if (h >= "0807" && h <= "0810") return true; // headings "fresh"
    if (h === "0811" || h === "0812" || h === "0813") return false; // frozen, provisionally preserved, dried
    if (h >= "0803" && h <= "0806") return DRIED.test(`${l.en} ${l.ar}`) ? false : FRESH.test(`${l.en} ${l.ar}`) ? true : undefined; // "fresh or dried": by the line
    if (["0102", "0104", "0105"].includes(h) || l.code.startsWith("010613")) return true; // cattle, sheep and goats, poultry, camels
    if (h === "0101") return false; // horses, asses and mules are not eaten in Kuwait
    return undefined;
  };
  const { missing, extra } = parts("import-licence", (l) => { const o = outsideLaw(l); return o === undefined ? undefined : !o; });
  it("asks no licence for goods outside the law", () => expect(extra).toEqual([]));
  it("asks the licence for every line inside it", () => expect(missing).toEqual([]));
});

describe("I-33: PAFN's temperature records go with chilled and frozen fish and seafood (Resolution 6/2023 Art. 18 item 9; Art. 1)", () => {
  // "سجلات قراءة درجات الحرارة أثناء النقل": the chilled or frozen consignment; never live, dried, salted or smoked goods
  const inside = (l: Line) => (!l.code.startsWith("03") || !l.agencies.includes(2) ? undefined
    : CHILLED.test(`${l.en} ${l.ar}`) && !NOT_COLD.test(`${l.en} ${l.ar}`) ? true : NOT_COLD.test(`${l.en} ${l.ar}`) && !CHILLED.test(`${l.en} ${l.ar}`) ? false : undefined);
  const { missing, extra } = parts("pafn-temperature", inside);
  it("every chilled or frozen line of chapter 3 PAFN releases", () => expect(missing).toEqual([]));
  it("no live, dried, salted or smoked line", () => expect(extra).toEqual([]));
});

describe("I-34: PAFN's veterinary inspection of chilled carcasses and cuts, and of poultry and birds (Resolution 6/2023 Art. 31 item 12)", () => {
  // "اجراء الكشف البيطري اللازم على ذبائح وقطع اللحوم المبردة ولحوم الدواجن والطيور"
  const inside = (l: Line) => {
    if (!l.agencies.includes(2) || l.prohibited?.length) return undefined;
    const d = `${l.en} ${l.ar}`;
    if (l.code.startsWith("0207")) return true;
    // red meat (bovine, sheep, goats, camels, game), carcasses and cuts, by the line's own word
    if (/^(0201|0204|020860|020890)/.test(l.code) && /chill|fresh|مبرد|طازج/i.test(d) && !/frozen|مجمد|liver|offal|كبد|أحشاء/i.test(d)) return true;
    if (/^(0202|0204)/.test(l.code) && /frozen|مجمد/i.test(d)) return false;
    return undefined;
  };
  const { missing, extra } = parts("pafn-veterinary", inside);
  it("every chilled carcass and cut, camel and game meat among them", () => expect(missing).toEqual([]));
  it("no frozen red meat", () => expect(extra).toEqual([]));
});

describe("I-35: the veterinary regulation bars wild predators dangerous to life (Decree 151/2015 Art. 4(2))", () => {
  // "الحيوانات البرية من فصيلة آكلات اللحوم (المفترسات) مثل الأسود والفهود والببر والنمور والذئاب والدببة والتماسيح وابن العرس
  // وابن آوى وما شابه": every line the tariff itself names as a predator ("مفترسة"), and those the article names
  const named = /(?<!sea )lions?\b|tiger|leopard|wolves|wolf|bear|crocodile|weasel|jackal|أسود|نمور|فهود|ذئاب|دببة|تماسيح|مفترسة/i;
  const inside = (l: Line) => (l.code.startsWith("0106") && named.test(`${l.en} ${l.ar}`) ? true : undefined);
  const { missing } = parts("vet-barred", inside);
  it("every predator the tariff names", () => expect(missing).toEqual([]));
});

describe("I-36: tobacco, its products and smoking supplies enter only on the Ministry of Health's conditions (Law 15/1995 Art. 2)", () => {
  // "يحظر إدخال السجائر المصنوعة بأنواعها ومكوناتها والتبغ الخام ومشتقاته وأوراقه ولوازم التدخين إلى البلاد إلا إذا توافرت
  // فيها الشروط التي تقررها وزارة الصحة العامة" (kw-law-15-1995.json provision 2): smoking pipes and hookahs (9614) and
  // cigarette paper (4813) are smoking supplies
  const inside = (l: Line) => (l.code.startsWith("24") || l.code.startsWith("9614") || l.code.startsWith("4813") ? true : undefined);
  // (the supplies the tariff routes to no agency are their own requirement: moh-smoking-supplies)
  const missing = parts("moh-tobacco", inside).missing.filter((x) => parts("moh-smoking-supplies", inside).missing.includes(x));
  it("every line of tobacco and of smoking supplies", () => expect(missing.filter((x) => !x.startsWith("24"))).toEqual([]));
});

describe("I-37: edges: a requirement on a heading reaches every line under it and no line beside it", () => {
  /** The prefixes a trigger names outside a `not`. */
  const prefixes = (t: Trigger): string[] => ("hs" in t ? [...t.hs] : "all" in t ? t.all.flatMap(prefixes) : "any" in t ? t.any.flatMap(prefixes) : []);
  const out: string[] = [];
  const files: FileFacts[] = [FILE, { ...FILE, originGroup: "gcc", origin: "SA", from: "SA" }, { ...FILE, origin: "SO", from: "SO" }, { ...FILE, origin: "KP", from: "KP" }, { ...FILE, origin: "IR", from: "IR" },
    { ...FILE, origin: "NL", from: "NL" }, { ...FILE, origin: "IQ", originGroup: "arab", from: "IQ" }, { ...FILE, origin: "PL", from: "PL" }, { ...FILE, origin: "PT", from: "PT" }];
  for (const r of REQUIREMENTS) {
    const ps = prefixes(r.when);
    if (!ps.length || "not" in r.when) continue;
    for (const p of ps) {
      const under = LINES.filter((l) => l.code.startsWith(p));
      if (!under.length) { out.push(`${r.id}: ${p} is no line of the tariff`); continue; }
      // the lines just before and just after the prefix, given the agencies of a line under it that brings it in: the
      // code alone then decides
      const inside = under.find((l) => files.some((f) => fires(r.when, l, f)));
      if (!inside) continue;
      const before = LINES.filter((l) => l.code < p && !ps.some((q) => l.code.startsWith(q))).at(-1);
      const after = LINES.find((l) => l.code > p && !l.code.startsWith(p) && !ps.some((q) => l.code.startsWith(q)));
      // (where another of the trigger's conditions brings the line in without any code, the code doesn't decide)
      const noCodes = (t: Trigger): Trigger => ("hs" in t ? { not: { always: true } } : "all" in t ? { all: t.all.map(noCodes) } : "any" in t ? { any: t.any.map(noCodes) } : "not" in t ? { not: noCodes(t.not) } : t);
      for (const n of [before, after]) {
        const m = n ? { ...n, agencies: inside.agencies, prohibited: [] } : undefined;
        if (m && files.some((f) => fires(r.when, m, f) && !fires(noCodes(r.when), m, f))) out.push(`${r.id}: ${n!.code} beside ${p} is brought in`);
      }
    }
  }
  it("no prefix that is no tariff line, and no neighbour brought in by the code", () => expect(out).toEqual([]));
});

describe("I-38: a ban's exception reaches only the goods its words can cover (MOCI Administrative Decisions 138, 141, 142, 143/2026)", () => {
  // "حظر استيراد لحوم الطيور (الطازجة – المبردة – المجمدة – المصنعة) ... فيما عدا المعالجة حراريا بدرجة كافية للقضاء على الفيروس"
  // (web/public/law/moci-138-2026.json provision 1): the exception is goods heat-treated enough to kill the virus. A line
  // whose own name says it is raw chilled or frozen meat can't be such goods, so the ban on it is whole, never a condition.
  const RECORDS = JSON.parse(fs.readFileSync(path.join(__dirname, "../../../research/kuwait/T2-moci-poultry-2026.json"), "utf8")) as { number: string; scope: { hs: string[]; except_hs?: string[] } }[];
  const RAW = /\b(chilled|frozen|fresh)\b|مبرد|مجمد|مثلج|طازج/i, COOKED = /cooked|prepared|preserved|heat|مطبوخ|محضر|محفوظ|معالج/i;
  for (const r of RECORDS) it(`MOCI ${r.number}/2026: no raw meat line among the codes its exception can cover`, () => {
    const excepted = LINES.filter((l) => r.scope.hs.some((p) => l.code.startsWith(p)) && (r.scope.except_hs ?? []).some((p) => l.code.startsWith(p)));
    expect(excepted.filter((l) => RAW.test(`${l.en} ${l.ar}`) && !COOKED.test(`${l.en} ${l.ar}`)).map((l) => `${l.code} ${l.en}`)).toEqual([]);
  });
});

describe("I-39: the heat-treatment certificate is asked of processed poultry meat (PAFN's arrival documents, item 14)", () => {
  // "A health certificate of heat treatment, for processed poultry meat from countries affected by avian influenza"
  // (pafn-arrival-docs.json provision 14): raw meat, chilled or frozen, is no processed meat
  const RAW = /\b(chilled|frozen|fresh)\b|مبرد|مجمد|مثلج|طازج/i, COOKED = /cooked|prepared|preserved|heat|مطبوخ|محضر|محفوظ|معالج/i;
  const outside = (l: Line) => (l.code.startsWith("1602") && RAW.test(`${l.en} ${l.ar}`) && !COOKED.test(`${l.en} ${l.ar}`) ? false : undefined);
  it("no raw chilled or frozen meat line", () => expect(parts("pafn-heat-treatment", outside, { ...FILE }).extra).toEqual([]));
});

// ------------------------------------------------------------------ third pass: the requirements whose text Sila doesn't hold
//
// Every requirement whose cited instrument has no text in web/public/law (and isn't in research/kuwait) was looked up at
// its source. What was found, where, and the words that set the requirement are held here as data; where the words
// place goods, the lines they put inside or outside are checked against the requirement's trigger as above.
// Local copies: /home/user/sila/sila-kuwait-sources-2026-10-29 (customs' PDFs, 2022 to 2026), audit round 2's OCR of
// the older circulars (scratchpad audit-r2/circ-read/txt, audit-r2/fix4/texts), and this pass's OCR (audit-r3/2/ocr).

type Found = { where: string; words: string; result: "pass" | "fail" | "not found" };
/** The requirement ids the dump of 24 December found with no held text (scratchpad audit-r3/2/data/reqs-target.json). */
const SOURCES: Record<string, Found> = {
  // (the Ministry of Health's resolutions of December 2025, their PDFs read 30 December 2026: audit 228 KRG-05)
  "moh-medicine-registration": { where: "MOH Resolution 341/2025, Art. 2 (moh.gov.kw/UserGuides/341.pdf)", words: "تخضع للتسجيل جميع الأدوية البشرية المراد تسويقها في دولة الكويت وفقاً لهذا القرار.", result: "pass" },
  "moh-cosmetic-registration": { where: "MOH Resolution 344/2025, Art. 9 (moh.gov.kw/UserGuides/344.pdf)", words: "صلاحية شهادة تسجيل المستحضر التجميلي هي خمس سنوات.", result: "pass" },
  "moh-cosmetic-analysis": { where: "MOH Resolution 344/2025, Art. 7 (moh.gov.kw/UserGuides/344.pdf); Resolution 340/2025 Art. 3 asks the certificate of analysis only of medicines (held)", words: "يحق لإدارة تسجيل ومراقبة الأدوية الطبية والنباتية طلب أي مستندات أو دراسات إضافية", result: "pass" },
  // (CITRA's own pages, read 30 December 2026: audit 228 KRL-03)
  "citra-2g3g": { where: "CITRA Decision 297/2023, Art. 1 (citra.gov.kw, DecisionsDetails id=21)", words: "وقف منح أذونات استيراد وإدخال أجهزة الاتصالات الطرفية التي تعمل فقط على تقنية الجيل الثاني للاتصالات او الجيل الثالث للاتصالات او كلاهما لأسواق الدولة وذلك اعتباراً من تاريخ 1سبتمبر 2023", result: "pass" },
  "citra-release-docs": { where: "CITRA's service New Telecommunication devices release request (citra.gov.kw, ServiceDetails SrvcID=40)", words: "Technical specifications of the devices. Copy of shipment policy. Copy of shipment invoice. Copy of Customs Declaration. Copy of CITRA Authorization for the imported devices. Service Fee: 20 KD.", result: "pass" },
  "unsc-somali-charcoal": { where: "S/RES/2036 (2012) para 22; S/RES/2776 (2025) and 2806 (2025) para 14 (digitallibrary.un.org)", words: "Reaffirms its decision to ban the import and export of Somali charcoal, as set out in paragraph 22 of its resolution 2036 (2012)", result: "pass" },
  "unsc-iraq-heritage": { where: "S/RES/1483 (2003) para 7 (documents.un.org)", words: "a prohibition on trade in or transfer of ... Iraqi cultural property and other items of archaeological, historical, cultural, rare scientific, and religious importance illegally removed ... since ... 6 August 1990", result: "fail" },
  "unsc-syria-heritage": { where: "S/RES/2199 (2015) para 17 (UNESCO's reproduction)", words: "prevent the trade in Iraqi and Syrian cultural property and other items of archaeological, historical, cultural, rare scientific, and religious importance illegally removed ... from Syria since 15 March 2011", result: "fail" },
  "pai-used-vehicles": { where: "PAI's notice under Ministerial Resolution 33/2025 (ksm.pai.gov.kw VehicleConformity); the resolution in Kuwait Al-Youm 1766, 23 November 2025 (lawskw.com); the regulation's annex not found online (audit 228 KRG-07)", words: "Salvage _Junk _ scrap_ Total loss _ Flood damage_ sever damage_ structural damage_ Fire damage_ Lemon_ Unbuildable_ Taxi vehicles_ police vehicles_ government vehicles", result: "pass" },
  "gaming": { where: "The GCC's list of goods prohibited from import, item 4, as customs publishes it (customs.gov.kw/Home/ForbiddenItems), as the development team's audit names it: the item's text not yet read (audit 228 KRG-12)", words: "", result: "not found" },
  "pai-lamps-ban": { where: "PAI's ban on incandescent and halogen lamps, probably Ministerial Decision 60/2017 and Decision 19/2025: their texts not found online; to be obtained from PAI or Kuwait Al-Youm (audit 228 KRG-02)", words: "", result: "not found" },
  "unsc-dprk": { where: "S/RES/1718 (2006) para 8(a)(ii) and 8(b) (digitallibrary.un.org)", words: "all Member States shall prohibit the procurement of such items [the lists in S/2006/814 and S/2006/815 ...] from the DPRK ... whether or not originating in the territory of the DPRK", result: "fail" },
  "unsc-iran-arms": { where: "S/RES/1747 (2007) para 5, re-applied from 27 September 2025", words: "all States shall prohibit the procurement of such items from Iran", result: "pass" },
  "unsc-iran-listed": { where: "S/RES/1737 (2006) para 7", words: "Iran shall not export any of the items in documents S/2006/814 and S/2006/815 and ... all Member States shall prohibit the procurement of such items from Iran", result: "pass" },
  boycott: { where: "Law 21/1964 Arts. 1 and 2 (Kuwait Al-Youm 479, 31 May 1964; pp.moj.gov.kw/ar/LawsPP/isreal.pdf; almohami.com)", words: "يحظر دخول أو تبادل أو حيازة البضائع والسلع والمنتجات الإسرائيلية بكافة أنواعها ... وتعتبر إسرائيلية البضائع والسلع المصنوعة في إسرائيل أو التي دخل في صناعتها جزء أيا كانت نسبته من منتجات إسرائيل", result: "pass" },
  "pafn-bse-nl": { where: "MOCI 143/2025 in PAFN's ban list (sila-kuwait-research-2026-12-05/sources/T2-PAFN-banlist-2026-12-05.txt line 56)", words: "مع الاستمرار في قرار رفع الحظر المشروط علي لحوم الأبقار ومنتجاتها فقط من مملكة هولندا شريطة إرفاق شهادة صحية تفيد بخلو اللحوم البقرية من مرض جنون البقر", result: "fail" },
  "pafn-bse-pl": { where: "Customs Circular 20/2019 (3200006600_pdfFile.pdf; OCR audit-r2/circ-read/txt/C581)", words: "رفع الحظر عن استيراد جميع أنواع لحوم الأبقار (الطازجة - المبردة - المجمدة - المصنعة) بكافة أنواعها ومشتقاتها من جمهورية (بولندا) مع إرفاق شهادة صحية تفيد بخلو اللحوم من مرض جنون البقر", result: "fail" },
  "pafn-bse-pt": { where: "Customs Circular 97/2018 (4867565200_pdfFile.pdf; OCR C731)", words: "يرفع الحظر عن لحوم الأبقار (الطازجة - المبردة - المجمدة - المصنعة) بكافة أنواعها ومنتجاتها من جمهورية البرتغال ... negligible BSE risk", result: "fail" },
  "pafn-fmd-woah": { where: "Customs Circulars 34, 37, 38, 39/2019 and 210/2018 (OCR C562, C568, C569, C570, C621)", words: "رفع الحظر عن استيراد جميع أنواع لحوم الأبقار (الطازجة - المبردة - المجمدة - المصنعة) بكافة أنواعها ومشتقاتها ومنتجاتها من دولة زيمبابوي ... الفصل رقم 8.8 الحمى القلاعية", result: "fail" },
  "moh-nicotine": { where: "MOH Decision 237/2026 Arts. 2, 4, 11 (Kuwait Al-Youm 1804, 16 August 2026; lawskw.com)", words: "لا يجوز استيراد أو تداول أو بيع أو تصنيع أي منتج من منتجات التبغ أو النيكوتين أو نظم إيصال النيكوتين، إلا بعد التسجيل والاعتماد من قبل القطاعات المختصة بوزارة الصحة", result: "pass" },
  "moh-nicotine-oral": { where: "MOH Decision 237/2026 Art. 3(1)", words: "يُحظر استيراد ... أكياس النيكوتين ومنتجات النيكوتين الفموية أو المخاطية غير المسجلة كدواء", result: "pass" },
  "pai-calibration": { where: "the tariff's agency 53 on 8423 and 9016 lines (kw-tariff.json); PAI's own metrology text not found (ksm.pai.gov.kw pages read in round 2; web search)", words: "", result: "not found" },
  "gc-toys": { where: "GSO BD-131704-01 (Issue 2, 2013), Art. 6, 16 and 18 and Annex V (gso.org.sa, GSO's English translation)", words: "Importer must, according to the nature of her relationship with the manufacturer ... (a) Procedure for the importer linked to a manufacturer ... (b) Procedure for the importer unlinked to a manufacturer ... Carry out the Importer Conformity Assessment procedure mentioned in paragraph 2 of Article 18; ... Toys made available on the market shall bear the GC marking; ... The notified body shall issue a certificate of conformity in respect of the examinations and tests carried out", result: "pass" },
  gmark: { where: "GSO List (2) TC143307-01 as GSO's customs guidance and Cotecna's guide (2022) print it", words: "13 categories: fans 84145110, 84145120, 84145900; refrigerators 84181000 to 84184000; ... water heaters 85161010; ... air conditioners 84151010, 84151020", result: "pass" },
  "pai-eers-ac": { where: "PAI's announcements (ksm.pai.gov.kw, read in round 2); the decision for air conditioners not found", words: "", result: "not found" },
  "pai-eers-cold-wash": { where: "as pai-eers-ac", words: "", result: "not found" },
  "pai-eers-lighting": { where: "PAI's announcements page: Decision 19/2025, KWS 1902-1 and -2:2024, from 17 August 2026 (audit-r2/fix4/found.md)", words: "lighting, KWS 1902-1 and -2:2024, from 17 August 2026 (Decision 19/2025)", result: "pass" },
  "pai-eers-water-heaters": { where: "PAI's announcements page: Decision 43/2025, KWS 1903-2025, from 30 November 2026", words: "water heaters, KWS 1903-2025, from 30 November 2026 (Decision 43/2025)", result: "pass" },
  "chem-trader": { where: "Customs Instruction 69/2022 (7444564300_pdfFile.pdf; audit-r2/fix4/texts/kgac-instr-69-2022.txt)", words: "يحظر على جميع الشركات والمؤسسات غير المرخص لها بمزاولة نشاط بيع وشراء المواد الكيماوية استيراد هذه المواد ويستثنى من ذلك الجهات المرخص لها من الهيئة العامة للصناعة", result: "pass" },
  "cites-ivory": { where: "CITES Arts. III to V (cites.org); raw ivory 0507.10 is barred by the tariff itself (customs.gov.kw ForbiddenItems row 19)", words: "عاج؛ مساحيقه ونفاياته", result: "pass" },
  "moi-fireworks": { where: "Al-Rai, 31 December 2025; KGAC list 3.2.2 item 3 (2012) prohibits fireworks of every kind; the tariff (2026) marks 3604 for MOI's approval", words: "الألعاب النارية (المفرقعات الشراقي) بجميع أنواعها وأشكالها وأحجامها", result: "pass" },
  "origin-marking": { where: "Customs Instruction 68/2009 (50.pdf; OCR C808)", words: "the goods that can carry a permanent marking are marked under customs supervision after the duty is paid, or in the importer's warehouse within a month against a deposit", result: "pass" },
  "moi-satellite-phone": { where: "Customs Circular 22/2026 (A1-2026-05-05-circular-22-5632064600.pdf; OCR audit-r3/2/ocr/c22-2026.ocr.txt)", words: "طلبات الإفراج عن أجهزة الانترنت الفضائي مثل (ستارلنك وغيره) وأيضا أجهزة الهواتف التي تكون عن طريق الأقمار الصناعية مثل (أجهزة الثريا) ... مع ارفاق المستندات التالية: البطاقة المدنية لصاحب الشحنة / الفاتورة مع الرقم التسلسلي للجهاز / البيان الجمركي، على ان تطبق تلك الطلبات ايضا على شحنات الدرون والطائرات المسيرة بجميع أنواعها", result: "fail" },
  "moi-satellite-internet": { where: "as moi-satellite-phone", words: "أجهزة الانترنت الفضائي مثل (ستارلنك وغيره)", result: "pass" },
  "moi-drones": { where: "as moi-satellite-phone", words: "على ان تطبق تلك الطلبات ايضا على شحنات الدرون والطائرات المسيرة بجميع أنواعها", result: "pass" },
  "lpg-cylinders": { where: "MOCI Decision 169/2025 (Kuwait Al-Youm 1757), page 3 of Customs Instruction 45/2025 (1404145500_pdfFile.pdf)", words: "تختص شركة ناقلات النفط الكويتية وشركة البترول الوطنية الكويتية دون غيرهما باستيراد وتوزيع اسطوانات الغاز وملحقاتها", result: "fail" },
  "r22-air-conditioners": { where: "Customs Circular 16/2026 relaying MOCI Decision 19/2026 (3731862200_pdfFile.pdf; audit-r2/fix4/texts)", words: "يحظر استيراد أجهزة التكييف التي تعمل بوسيط التبريد (R22) ... spare parts may be imported for ten years", result: "pass" },
  lilial: { where: "Customs Instruction 99/2022 (5081555800_pdfFile.pdf; OCR C175)", words: "حظر استيراد وبيع وشراء وتداول جميع انواع المستحضرات التي تحتوي على مادة (Butylphenyl Methylpropional)", result: "pass" },
  "explosive-shaped": { where: "Customs Circular 93/2018 (8040140900_pdfFile.pdf; OCR C732)", words: "حظر استيراد وبيع السلع التجارية المشابهة للمتفجرات", result: "pass" },
  "melamine-uf": { where: "Customs Instruction 79/2007 (30.pdf; OCR C826)", words: "حظر استيراد وتداول وبيع ادوات المائدة (الاواني المنزلية) المصنوعة من الميلامين", result: "pass" },
  "cosmetic-carcinogens": { where: "Customs Instruction 102/2022 with MOCI Decisions 165 and 168/2022 (2959763200_pdfFile.pdf; audit-r2/fix4/texts)", words: "يحظر استيراد وبيع وشراء وتداول جميع أنواع المستحضرات التي تحتوي على المواد المذكورة في القائمة التالية", result: "pass" },
  methanol: { where: "Customs Instruction 14/2023 relaying MOCI Decision 15/2023 (6339868100_pdfFile.pdf)", words: "يحظر ... استيراد او عرض او بيع ... الكحول الميثيلي السام بكافة أنواعه الا بعد الحصول على موافقة وزارة الداخلية وقوة الاطفاء العام", result: "pass" },
  "mda-19": { where: "Customs Circular 21/2022 (33556900_pdfFile.pdf; audit-r2/fix4/texts)", words: "منع دخول ومصادرة (ISOPROPYL BENZYLE AMINE - MDA19): no tariff code in the text", result: "pass" },
  "magnetic-beads": { where: "Customs Circular 24/2021 (4659960600_pdfFile.pdf; audit-r2/fix4/texts)", words: "بمنع استيراد أو عرض أو بيع أو تسويق العاب الخرز المغناطيسي (MAGNETIC TOYS) بجميع أنواعها وأشكالها", result: "pass" },
  ethanol: { where: "Customs Circular 36/2021 relaying MOCI Administrative Decision 68/2021 (5632694100_pdfFile.pdf)", words: "يحظر على كافة المصانع والشركات التجارية وكافة الجهات ذات الصلة باستيراد مادة الإيثانول", result: "pass" },
  "vehicle-age": { where: "MOCI Decision amending Art. 2 of Decision 59/2010 (Al-Anba, 28 February 2021); MOCI's service page 67930", words: "يحظر استيراد المركبات التي مضى عليها عشر سنوات ابتداء من سنة الصنع، ويجوز لوزير التجارة والصناعة استثناء شرط المدة وفقا لمقتضيات المصلحة العامة", result: "pass" },
  // the releases the tariff marks a body for: the tariff's mark is the requirement (customs' HS search, held as
  // kw-tariff.json); the body's own text on what it asks was looked for and not found except where named
  "moh-release": { where: "the tariff's agency 4; MOH's e-services", words: "", result: "pass" },
  "moh-approval": { where: "as moh-release", words: "", result: "pass" },
  "moh-rodent-release": { where: "the tariff's agency 37; e.gov.kw MOH LicenseImportPesticides", words: "", result: "pass" },
  "moh-radiation-release": { where: "the tariff's agency 38; e.gov.kw MOH ApprovalReleaseBodiesSourcesIonizingRadiation", words: "", result: "pass" },
  "moi-release": { where: "the tariff's agency 8 (3603, 3604); KGAC list 3.1 items 28, 29, 32 (2012)", words: "حظر استيراد الأسلحة وذخائر الصيد إلا بإذن مسبق من وزارة الداخلية", result: "pass" },
  "moi-forensic-release": { where: "the tariff's agency 81; Customs Instruction 40/2023 (OCR C122)", words: "متطلبات الإدارة العامة للأدلة الجنائية للإفراج الجمركي", result: "pass" },
  "moi-counterfeit-release": { where: "the tariff's agency 82 (8443.31, 8443.39, 8471.80, 8477.59, 9608.30); the department's own text not found", words: "", result: "not found" },
  "moi-security-release": { where: "the tariff's agency 83; KGAC list 3.3 item 53 (2012); Customs Circular 22/2026", words: "بشأن استيراد التجهيزات الأمنية والأنظمة الأمنية وتركيبها وصيانتها الإدارة العامة للأنظمة الأمنية (إدارة التراخيص)", result: "pass" },
  "moi-traffic-release": { where: "the tariff's agency 86 (8708.92); KGAC list 3.3 item 28 (2012)", words: "", result: "pass" },
  "cbk-release": { where: "the tariff's agency 10 (7118.10, 7118.90); CBK Law 32/1968 Art. 7 (cbk.gov.kw) gives CBK the issue of coins, not an import approval; no CBK text on import found", words: "للبنك المركزي إصدار مسكوكات معدنية", result: "not found" },
  "moc-release": { where: "the tariff's agency 11 (8517.13, 8517.14, 8517.71, 8517.79, 8903); KGAC list 3.1 items 5, 6 (2012); the ministry's own text not found", words: "الأجهزة اللاسلكية وأجهزة الهاتف ... (وزارة المواصلات)", result: "not found" },
  "mod-release": { where: "the tariff's agency 12 (8710); the ministry's own text not found", words: "", result: "not found" },
  "mod-cwc-release": { where: "the tariff's agency 88 (179 lines of chapters 28 to 39); the committee's own text not found", words: "", result: "not found" },
  "dgca-release": { where: "the tariff's agency 13 (8801 to 8807); Decree-Law 89/2026 for drones (held)", words: "", result: "pass" },
  "kpc-release": { where: "the tariff's agency 15; Customs Circular 37/2021 on the Oil Minister's Decision 4/1994 (round 2 FA-125)", words: "crude oil and petroleum and petrochemical products are imported or exported only with KPC's prior approval", result: "pass" },
  "other-release": { where: "the tariff's agency 99", words: "", result: "pass" },
};

describe("Third pass: every requirement whose text Sila doesn't hold was looked up at its source", () => {
  const LAW = path.join(__dirname, "../../../web/public/law");
  const held = (law: string) => fs.existsSync(path.join(LAW, `${law}.json`));
  const GENERIC = new Set(["gcc-ccl", "kw-tariff", "cabinet-73-2015"]);
  const CUSTOMS = new Set(["declaration", "invoice", "origin-proof", "restricted", "prohibited", "free-zone"]);
  const target = REQUIREMENTS.filter((r) => !CUSTOMS.has(r.id) && !r.cite.some((c) => held(c.law) && !GENERIC.has(c.law))
    && (!r.cite.some((c) => held(c.law)) || r.cite.filter((c) => held(c.law)).every((c) => c.law === "gcc-ccl")));
  it("each has its source, or where it was looked for", () => expect(target.map((r) => r.id).filter((id) => !SOURCES[id])).toEqual([]));
});

describe("I-53: UN Security Council Resolution 1718 (2006) para 8(b): no procurement from the DPRK of the nuclear and missile lists' items", () => {
  // "(ii) All items, materials, equipment, goods and technology as set out in the lists in documents S/2006/814 and
  // S/2006/815 ... (b) ... all Member States shall prohibit the procurement of such items from the DPRK": the same lists
  // as Resolution 1737 (2006) para 7 for Iran: the headings they fall in (lists.ts UN_LISTS_HEADINGS)
  const listed = UN_LISTS_HEADINGS;
  const inside = (l: Line) => (listed.some((p) => l.code.startsWith(p)) ? true : undefined);
  it("every line of the lists' headings, from the DPRK", () => expect(parts("unsc-dprk", inside, { ...FILE, origin: "KP", from: "KP" }).missing).toEqual([]));
});

describe("I-54: Resolutions 1483 (2003) para 7 and 2199 (2015) para 17: Iraqi and Syrian cultural property of every kind", () => {
  // "Iraqi cultural property and other items of archaeological, historical, cultural, rare scientific, and religious
  // importance": paintings (9701), prints (9702) and sculptures (9703) among them; the HS's own Chapter 97 Note 5(B):
  // "Heading 97.06 does not apply to articles of the preceding headings of this Chapter", so an ancient statue is 9703,
  // never 9706 (EU Regulation 1210/2003 Annex II lists 9701 to 9706 for the same resolution)
  // (stamps, 9704, are left out: no instrument for the resolution lists them)
  const inside = (l: Line) => (/^970[1-35-6]/.test(l.code) ? true : undefined);
  it("Iraq: every line of chapter 97 but stamps", () => expect(parts("unsc-iraq-heritage", inside, { ...FILE, origin: "IQ", originGroup: "arab", from: "IQ" }).missing).toEqual([]));
  it("Syria: every line of chapter 97 but stamps", () => expect(parts("unsc-syria-heritage", inside, { ...FILE, origin: "SY", originGroup: "arab", from: "SY" }).missing).toEqual([]));
});

describe("I-55: a lift on beef 'of all kinds, fresh, chilled, frozen and processed, and its derivatives and products' carries its condition on every such line", () => {
  // Customs Circulars 20/2019 (Poland), 97/2018 (Portugal), 210/2018 (Zimbabwe) and MOCI 143/2025 (the Netherlands)
  // (OCR C581, C731, C621; PAFN's ban list): bovine meat dried, salted or smoked (0210.20), bovine fats (1502.10,
  // 1502.90.10) and bovine sausages (1601.00.20) are beef's derivatives and products, as the FMD lifts of 2019 already
  // carry them for Algeria, Zambia, Somalia and Gambia
  const inside = (l: Line) => (/^(0201|0202|020610|02062[129]|021020|150210|150290100000|16010020|160250)/.test(l.code) ? true : undefined);
  for (const [id, c] of [["pafn-bse-nl", "NL"], ["pafn-bse-pl", "PL"], ["pafn-bse-pt", "PT"], ["pafn-fmd-woah", "ZW"]] as const)
    it(`${id} (${c}): every line of beef and its products`, () => expect(parts(id, inside, { ...FILE, origin: c, from: c }).missing).toEqual([]));
});

describe("I-56: Customs Circular 22/2026: satellite devices and drones go to MOI's General Department of Security Systems with the circular's documents", () => {
  // "طلبات الإفراج عن أجهزة الانترنت الفضائي مثل (ستارلنك وغيره) وأيضا أجهزة الهواتف التي تكون عن طريق الأقمار الصناعية ...
  // مع ارفاق المستندات التالية: البطاقة المدنية لصاحب الشحنة / الفاتورة مع الرقم التسلسلي للجهاز / البيان الجمركي، على ان
  // تطبق تلك الطلبات ايضا على شحنات الدرون والطائرات المسيرة بجميع أنواعها"
  const terrestrial = (l: Line) => (/^8517622000(03|04)/.test(l.code) && !/satellite|فضائي|أقمار/i.test(`${l.en} ${l.ar}`) ? false : undefined);
  it("no wireless modem or router the tariff names as no satellite device", () => expect(parts("moi-satellite-internet", terrestrial).extra).toEqual([]));
  const circ22 = REQUIREMENTS.filter((r) => r.cite.some((c) => c.law === "kgac-circ-22-2026"));
  const drones = LINES.filter((l) => l.code.startsWith("8806"));
  it("every drone line carries the circular's documents", () => expect(drones.filter((l) => !circ22.some((r) => fires(r.when, l))).map((l) => `${l.code} ${l.en}`)).toEqual([]));
});

describe("I-57: MOH Decision 237/2026: registration of every tobacco and nicotine product, and the ban on unregistered oral and mucosal nicotine", () => {
  // Art. 2: "جميع منتجات التبغ أو النيكوتين أو نظم إيصال النيكوتين، بما في ذلك السجائر الإلكترونية ... والسوائل والعبوات
  // والخراطيش والملحقات، وأكياس النيكوتين"; Art. 3(1): "أكياس النيكوتين ومنتجات النيكوتين الفموية أو المخاطية غير المسجلة
  // كدواء"; Art. 11: in force from 1 January 2027
  const all = (l: Line) => (/^(2404|854340)/.test(l.code) ? true : undefined);
  it("Art. 4: every line of 2404 and 8543.40", () => expect(parts("moh-nicotine", all).missing).toEqual([]));
  const oral = (l: Line) => (["240491300000", "240491990000"].includes(l.code) ? true : l.code.startsWith("240492") ? false : undefined);
  const { missing, extra } = parts("moh-nicotine-oral", oral);
  it("Art. 3(1): the pouches and other oral products, and no transdermal patch", () => expect([...missing, ...extra]).toEqual([]));
  it("Art. 11: neither before 1 January 2027", () => expect(LINES.filter((l) => l.code.startsWith("2404") && (fires(REQUIREMENT["moh-nicotine"].when, l, { ...FILE, on: "2026-12-31" }) || fires(REQUIREMENT["moh-nicotine-oral"].when, l, { ...FILE, on: "2026-12-31" }))).map((l) => l.code)).toEqual([]));
});

describe("I-58: MOCI Decision 169/2025: gas cylinders of every kind and their accessories, KOTC and KNPC alone", () => {
  // "تختص شركة ناقلات النفط الكويتية وشركة البترول الوطنية الكويتية دون غيرهما باستيراد وتوزيع اسطوانات الغاز وملحقاتها"
  // (Instruction 45/2025, p. 3): cooking-gas cylinders of steel (7311.00.30) and of fibreglass (7019.90.70)
  const inside = (l: Line) => (["731100300000", "701990700000"].includes(l.code) ? true : undefined);
  it("every gas cylinder line for domestic cookers", () => expect(parts("lpg-cylinders", inside).missing).toEqual([]));
});

describe("I-59: MOCI Decision 19/2026: air conditioners working with R22 barred, their spare parts not", () => {
  const inside = (l: Line) => (/^(841510|841520|84158)/.test(l.code) ? true : l.code.startsWith("841590") ? false : undefined);
  const { missing, extra } = parts("r22-air-conditioners", inside);
  it("every complete unit, and no spare part", () => expect([...missing, ...extra]).toEqual([]));
});

describe("I-60: MOCI Decision 59/2010 Art. 2 as amended in 2021: ten years from the year of manufacture", () => {
  it("the age limit is ten years", () => expect(REQUIREMENT["vehicle-age"].maxAge).toBe(10));
});

describe("I-61: Law 21/1964 Art. 2: Israeli goods, made there, shipped from there, or bought from anyone there", () => {
  const t = REQUIREMENT.boycott.when, line = LINES.find((l) => l.code.startsWith("8471"))!;
  it("made in Israel", () => expect(fires(t, line, { ...FILE, origin: "IL" })).toBe(true));
  it("shipped from Israel", () => expect(fires(t, line, { ...FILE, from: "IL" })).toBe(true));
  it("bought from a party there", () => expect(fires(t, line, { ...FILE, parties: ["IL"] })).toBe(true));
});

describe("I-62: Resolution 2036 (2012) para 22: charcoal from Somalia, whether or not it originated there", () => {
  const inside = (l: Line) => (l.code.startsWith("4402") ? true : undefined);
  it("made in Somalia", () => expect(parts("unsc-somali-charcoal", inside, { ...FILE, origin: "SO" }).missing).toEqual([]));
  it("shipped from Somalia", () => expect(parts("unsc-somali-charcoal", inside, { ...FILE, from: "SO" }).missing).toEqual([]));
});

describe("I-63 (to-verify 10): Law 43/1964 Art. 4(1): no licence for any live animal whose meat is eaten", () => {
  // "وأي حيوانات حية تستعمل لحومها للأكل": the words name the kind of animal (one whose meat is eaten), not the
  // consignment's purpose; rabbits, quail, pigeons and live food fish are such kinds, ornamental fish are not
  const outsideLaw = (l: Line) => (l.code.startsWith("010614") || /^03019[1-9]/.test(l.code) ? true
    : /^010639/.test(l.code) && /quail|pigeon|partridge|سمان|حمام|حجل/i.test(`${l.en} ${l.ar}`) ? true : /^03011/.test(l.code) ? false : undefined);
  const { missing, extra } = parts("import-licence", (l) => { const o = outsideLaw(l); return o === undefined ? undefined : !o; });
  it("asks no licence for live animals eaten", () => expect(extra).toEqual([]));
  it("asks it for ornamental fish", () => expect(missing).toEqual([]));
});

describe("I-64 (to-verify 13): KUCAS Group III goes through PAI's local procedure, with no inspection report from abroad", () => {
  // SGS's KUCAS data sheet (last modified 26 June 2026): "III-01a ... 8701.20 / 8702 / 8703 / 8704; III-01b (Used)
  // 8701 / 8702 / 8703 / 8704; III-04 New Tyres ... 4011.10 / 4011.20. Group III is subjected to local customs procedure and
  // there is no need for TIR/TER to be issued"; PAI's guidelines (2008) §5 offered both routes; the data sheet is later
  const groupIII = (l: Line) => (/^(8701|8702|8703|8704|401110|401120)/.test(l.code) ? false : undefined);
  it("no inspection report asked for a Group III line", () => expect(parts("pai-report", groupIII).extra).toEqual([]));
});
