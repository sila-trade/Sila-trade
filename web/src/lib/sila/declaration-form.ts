import { dottedIn, msg, render, renderBi } from "./msg";
import type { Bi, Lang } from "../i18n";
import { FORM_PLACE_BOXES } from "./mode-words";

/**
 * Kuwait's customs declaration as customs prints it: the developed GCC form, applied to every declaration created in the
 * automated system from 14 April 2024 (Customs Instruction 19/2024; its specimens, pp. 3-6, read for the research of
 * 5 December 2026, T10). Boxes 1 to 59, with 12A, 37A, 37B and 48A to 48C, each labelled in Arabic and English. The
 * declaration sheet names the box each of its values goes in, by the form's own label, so the broker keys MicroClear
 * from it without guessing (audit DEC-05, DEC-07).
 *
 * Who fills each box is not published: the instruction gives no legend for the specimen's colours. Its coloured
 * specimen's margin reads "carrier's agent use" beside boxes 5 to 21, "importer or broker use" beside the items (22 to
 * 42) and "customs use" beside the duties and the payment (48 to 59). MicroClear's field guide and the code lists for
 * boxes 3, 30 and 42, and customs' office codes, are not published either (T10-068 to T10-072).
 */
/** the instrument the form's boxes are numbered by: Customs Instruction 19/2024, the developed GCC declaration form
 * applied from 14 April 2024 (law.ts) */
export const FORM_LAW = "kgac-instr-19-2024";
export const FORM_BOXES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "12A", "13", "14", "15", "16", "17", "18", "19", "20",
  "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "37A", "37B", "38", "39", "40", "41",
  "42", "43", "44", "45", "46", "47", "48", "48A", "48B", "48C", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59"] as const;
export type FormBox = (typeof FORM_BOXES)[number];

/**
 * Why the sheet has no value for a box:
 *   customs    customs' system or customs fills it, on or after the filing (the declaration's number and date, the
 *              charges, the payment, the agencies' releases keyed on the declaration, the QR code)
 *   unknown    its content or its code list is not published
 *   notHeld    Sila holds no value for it
 *   notImport  it is for an export or a transit, not for an import for home use
 *   notLevied  Kuwait levies no such tax today: Sila never computes it (VAT none; excise approved, not announced:
 *              the sheet says so, home.ts EXCISE)
 */
export type NotFilled = "customs" | "unknown" | "notHeld" | "notImport" | "notLevied";
export const NOT_ON_SHEET: Partial<Record<FormBox, NotFilled>> = {
  // MicroClear gives the temporary number on submission and the declaration number with customs' audit (research/24 §2)
  "1": "customs", "2": "customs",
  // ("intercessor company": what it holds for an import, and who enters it, is not published)
  "9": "unknown",
  // (no VAT in Kuwait, so no tax number: the importer's commercial registration is box 12)
  "12A": "notHeld",
  // (the goods' volume: no document Sila reads states it for the declaration)
  "13": "notHeld",
  "15": "notImport",
  // (for an import, whether the country or the place in it is meant is not published)
  "21": "unknown",
  // (income type: its code list is not published)
  "30": "unknown",
  // (each agency's release, keyed on the declaration number in its own system once the declaration is filed)
  "40": "customs", "41": "customs",
  // (the exemption's code: the list is not published; the exemption itself, with its body's reference, is on the sheet)
  "42": "unknown",
  // (the GCC authorised economic operator's certificate: empty unless the importer gives one on its account, when the
  // sheet states it, filing.ts; audit LKW-014)
  "44": "notHeld",
  "46": "notImport",
  "47": "customs",
  "48A": "notLevied", "48B": "notLevied",
  // (handling and other charges, the totals definite and insured, and the duty's payment: customs' and the importer's on
  // Customs eServices after the filing)
  "49": "customs", "50": "customs", "51": "customs", "52": "customs",
  "53": "customs", "54": "customs", "55": "customs", "56": "customs", "57": "customs", "58": "customs", "59": "customs",
};

/** The boxes the declaration sheet shows: every box but those it has no value for, and the two taxes it shows empty. */
/**
 * The boxes a mode's sheet leaves empty, and why (audit DT-11): box 8 (the carrier's master, captain or driver) by sea and
 * by air, which no document Sila holds names; box 11 (the carrier's name) by air or road where the transport document
 * doesn't name it; by road, boxes 5 and 14. The broker keys them from the carrier's own papers.
 */
export const NOT_ON_SHEET_BY_MODE: Record<"sea" | "air" | "land", Partial<Record<FormBox, NotFilled>>> = {
  // (by road there is no delivery order and no voyage number, boxes 5 and 14; the carrier, box 11, where the consignment
  // note doesn't name it)
  sea: { "8": "notHeld" }, air: { "8": "notHeld", "11": "notHeld" }, land: { "5": "notHeld", "11": "notHeld", "14": "notHeld" },
};
/** Why a box is empty on this mode's sheet, if it is one the sheet leaves empty. */
export const notOnSheet = (box: FormBox, mode: "sea" | "air" | "land"): NotFilled | undefined => NOT_ON_SHEET[box] ?? NOT_ON_SHEET_BY_MODE[mode][box];
export const SHEET_BOXES = FORM_BOXES.filter((x) => !NOT_ON_SHEET[x] || NOT_ON_SHEET[x] === "notLevied");

/** The form's own label for a box, in both languages (the place boxes' with the other place words: mode-words.ts). */
export const boxLabel = (box: FormBox): Bi =>
  box in FORM_PLACE_BOXES ? FORM_PLACE_BOXES[box as keyof typeof FORM_PLACE_BOXES]
    : box === "5" ? renderBi(msg("declForm.box5", { order: { docType: "DO" } })) : renderBi(msg("declForm.box", { box: { key: `b${box}` } }));

/**
 * Where a value goes on the form, as the sheet says it beside the value: "Box 4: Port type", or "Box 19" alone where
 * the field's own name is the form's; several boxes one after another ("Box 16: No. of packages · Box 10: …").
 */
export function boxesSaid(boxes: readonly FormBox[] | undefined, lang: Lang, field?: string): string | undefined {
  if (!boxes?.length) return undefined;
  const one = (box: FormBox) => {
    const label = boxLabel(box);
    return boxes.length === 1 && field && label[lang].toLowerCase() === field.toLowerCase()
      ? render(msg("declForm.boxNo", { box: { code: box } }), lang)
      : render(msg("declForm.boxIs", { box: { code: box }, label: { text: label } }), lang);
  };
  return dottedIn(boxes.map(one), lang);
}

/** A column's boxes by number alone ("Box 22", "Box 32 · Box 33"), for a table whose heading names the field. */
export const boxNumbers = (boxes: readonly FormBox[], lang: Lang): string => dottedIn(boxes.map((box) => render(msg("declForm.boxNo", { box: { code: box } }), lang)), lang);

/** The boxes of each item's values, as the sheet's items table and its filing package lay them out. */
export const ITEM_BOXES = {
  desc: ["23"], hs: ["22"], origin: ["24"], packages: ["32", "33"], tariffQty: ["34", "35"], netKg: ["36"], grossKg: ["37"],
  value: ["25"], cif: ["28"], rate: ["29"], duty: ["31"], bulletin: ["37A"], antiDumping: ["37B"],
} as const satisfies Record<string, readonly FormBox[]>;
