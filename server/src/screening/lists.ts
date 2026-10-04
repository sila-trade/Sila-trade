import { XMLParser } from "fast-xml-parser";

// The sanctions lists Sila screens against, as each body publishes them: the UN Security Council's consolidated list,
// the EU's consolidated financial sanctions list and the US Treasury's SDN list. Each is parsed into the same shape:
// who is listed, every name they are listed under, and where they are from. Weak and low-quality aliases are left
// out, as the lists themselves advise (they are too broad to screen on).

export type ListId = "un" | "eu" | "ofac";
export type Listed = {
  ref: string;
  kind: "person" | "entity" | "vessel" | "aircraft";
  /** the listed name first, then every strong alias and the name in its original script */
  names: string[];
  countries: string[];
  programs: string[];
  listedOn?: string;
};
export type Parsed = { published: string; entries: Listed[] };

export const LISTS: Record<ListId, { name: { en: string; ar: string }; url: string }> = {
  un: { name: { en: "UN Security Council consolidated list", ar: "القائمة الموحدة لمجلس الأمن" }, url: "https://scsanctions.un.org/resources/xml/en/consolidated.xml" },
  eu: { name: { en: "EU consolidated financial sanctions list", ar: "القائمة الموحدة للعقوبات المالية للاتحاد الأوروبي" }, url: "https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw" },
  ofac: { name: { en: "US Treasury SDN list", ar: "قائمة وزارة الخزانة الأمريكية للمحظورين" }, url: "https://sanctionslistservice.ofac.treas.gov/api/PublicationPreview/exports/SDN.XML" },
};

const arr = <T>(x: T | T[] | undefined | null): T[] => (x === undefined || x === null || x === "" ? [] : Array.isArray(x) ? x : [x]);
const str = (x: unknown) => (x === undefined || x === null ? "" : String(typeof x === "object" && "#text" in (x as object) ? (x as { "#text": unknown })["#text"] : x)).replace(/\s+/g, " ").trim();
const uniq = (xs: string[]) => [...new Set(xs.map((x) => x.trim()).filter(Boolean))];
const parser = (arrays: string[]) => new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "", parseTagValue: false, parseAttributeValue: false, trimValues: true, isArray: (name) => arrays.includes(name) });

/**
 * Each `<tag>` element of a large list, parsed one at a time: the whole document is never held as objects at once, so a
 * 30 MB list parses in a few MB beyond its text.
 */
function* each(xml: string, tag: string, arrays: string[]): Generator<Record<string, any>> {
  const p = parser(arrays), open = new RegExp(`<${tag}[\\s>]`, "g"), close = `</${tag}>`;
  for (let m = open.exec(xml); m; m = open.exec(xml)) {
    const end = xml.indexOf(close, m.index);
    if (end < 0) break;
    yield p.parse(xml.slice(m.index, end + close.length))[tag];
    open.lastIndex = end + close.length;
  }
}
const attr = (xml: string, re: RegExp) => re.exec(xml.slice(0, 4000))?.[1] ?? "";

/** The UN Security Council's consolidated list (individuals and entities, with their aliases and original-script names). */
export function parseUN(xml: string): Parsed {
  if (!/<CONSOLIDATED_LIST[\s>]/.test(xml.slice(0, 4000))) throw new Error("not the UN consolidated list");
  const ARR = ["INDIVIDUAL_ALIAS", "ENTITY_ALIAS", "NATIONALITY", "INDIVIDUAL_ADDRESS", "ENTITY_ADDRESS", "VALUE"];
  const strong = (q: unknown) => str(q).toLowerCase() !== "low";
  const entries: Listed[] = [];
  for (const x of each(xml, "INDIVIDUAL", ARR)) {
    const full = [x.FIRST_NAME, x.SECOND_NAME, x.THIRD_NAME, x.FOURTH_NAME].map(str).filter(Boolean).join(" ");
    entries.push({
      ref: str(x.REFERENCE_NUMBER), kind: "person", listedOn: str(x.LISTED_ON) || undefined, programs: uniq([str(x.UN_LIST_TYPE)]),
      names: uniq([full, ...arr(x.INDIVIDUAL_ALIAS).filter((a: any) => strong(a.QUALITY)).map((a: any) => str(a.ALIAS_NAME)), str(x.NAME_ORIGINAL_SCRIPT)]),
      countries: uniq([...arr(x.NATIONALITY).flatMap((n: any) => arr(n.VALUE).map(str)), ...arr(x.INDIVIDUAL_ADDRESS).map((a: any) => str(a.COUNTRY))]),
    });
  }
  for (const x of each(xml, "ENTITY", ARR)) {
    entries.push({
      ref: str(x.REFERENCE_NUMBER), kind: "entity", listedOn: str(x.LISTED_ON) || undefined, programs: uniq([str(x.UN_LIST_TYPE)]),
      names: uniq([str(x.FIRST_NAME), ...arr(x.ENTITY_ALIAS).filter((a: any) => strong(a.QUALITY)).map((a: any) => str(a.ALIAS_NAME)), str(x.NAME_ORIGINAL_SCRIPT)]),
      countries: uniq(arr(x.ENTITY_ADDRESS).map((a: any) => str(a.COUNTRY))),
    });
  }
  return { published: attr(xml, /dateGenerated="([^"]+)"/), entries: entries.filter((e) => e.ref && e.names.length) };
}

/** The EU's consolidated financial sanctions list (persons and enterprises; every strong name alias). */
export function parseEU(xml: string): Parsed {
  if (!/<export[\s>]/.test(xml.slice(0, 4000))) throw new Error("not the EU consolidated list");
  const entries: Listed[] = [];
  for (const x of each(xml, "sanctionEntity", ["nameAlias", "citizenship", "address", "regulation"])) {
    const code = str(x.subjectType?.code);
    const kind = code === "person" ? "person" : "entity";
    const names = uniq(arr(x.nameAlias).filter((a: any) => str(a.strong) !== "false").map((a: any) => str(a.wholeName)));
    const regs = arr(x.regulation) as any[];
    const first = regs.map((r) => str(r.publicationDate)).filter(Boolean).sort()[0];
    entries.push({
      ref: str(x.euReferenceNumber) || `EU-${str(x.logicalId)}`, kind, names, listedOn: first || undefined, programs: uniq(regs.map((r) => str(r.programme))),
      countries: uniq([...arr(x.citizenship).map((c: any) => str(c.countryIso2Code)), ...arr(x.address).map((a: any) => str(a.countryIso2Code))].filter((c) => c && c !== "00")),
    });
  }
  return { published: attr(xml, /generationDate="([^"]+)"/), entries: entries.filter((e) => e.names.length) };
}

/** The US Treasury's Specially Designated Nationals list (individuals, entities, vessels and aircraft; strong a.k.a.s). */
export function parseOFAC(xml: string): Parsed {
  if (!/<sdnList[\s>]/.test(xml.slice(0, 4000))) throw new Error("not the SDN list");
  const name = (x: any) => [str(x.firstName), str(x.lastName)].filter(Boolean).join(" ");
  const KIND: Record<string, Listed["kind"]> = { Individual: "person", Entity: "entity", Vessel: "vessel", Aircraft: "aircraft" };
  const entries: Listed[] = [];
  for (const x of each(xml, "sdnEntry", ["aka", "program", "address", "nationality", "citizenship"])) {
    entries.push({
      ref: `SDN-${str(x.uid)}`, kind: KIND[str(x.sdnType)] ?? "entity", programs: uniq(arr(x.programList?.program).map(str)),
      names: uniq([name(x), ...arr(x.akaList?.aka).filter((a: any) => str(a.category) !== "weak").map(name)]),
      countries: uniq([...arr(x.addressList?.address).map((a: any) => str(a.country)), ...arr(x.nationalityList?.nationality).map((n: any) => str(n.country)), ...arr(x.citizenshipList?.citizenship).map((n: any) => str(n.country))]),
    });
  }
  // published as MM/DD/YYYY
  const p = /<Publish_Date>(\d{2})\/(\d{2})\/(\d{4})<\/Publish_Date>/.exec(xml.slice(0, 4000));
  return { published: p ? `${p[3]}-${p[1]}-${p[2]}` : "", entries: entries.filter((e) => e.names.length) };
}

export const PARSE: Record<ListId, (xml: string) => Parsed> = { un: parseUN, eu: parseEU, ofac: parseOFAC };
