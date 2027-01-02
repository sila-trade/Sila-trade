import type { Bi } from "./i18n";
import type { Ws } from "./sila/types";

/**
 * The product views the public site shows (components/site/product-shot.tsx): real screens of Sila, opened at `/show/`
 * as the person they belong to, on the platform's example scenario, in the frame only. Nothing on the site is drawn by
 * hand, so nothing on it can show the product other than as it is.
 */
export type Scene = {
  /** what the frame says it is */
  title: Bi;
  /** the product page, and what it is opened with (its query, the tab in its hash) */
  page: ShowPage;
  params?: Record<string, string>;
  hash?: string;
  /** whose screen it is: a workspace seat, or none for a request link (the link is the access) */
  as?: { ws: Ws; org: string; person: string };
  /** how tall the frame is on a wide screen and on a phone, and the part of the page it opens at (a `data-show` mark) */
  height?: number;
  phoneHeight?: number;
  focus?: string;
  /** a part shown opened: the `data-show-open` control of that name, pressed once the page has drawn */
  open?: string;
  /** the part of the page the site shows (the owner, 21 December: "a screen which shows value, not generic"): its left,
   * top, width and height in the page's pixels at 1280 wide (the height, if not given, following the window's usual
   * shape, 764:440), so the window holds what proves its line and no empty page; mirrored on an Arabic page.
   * scripts/screens.cjs takes exactly this part, at twice its pixels. */
  crop?: [number, number, number] | [number, number, number, number];
  /** the part a phone shows, where the crop is too wide to read on one (the owner, 22 December: "shit screen format"):
   * the same screen, its main column only, so its text stays legible; left, top, width and height as `crop` */
  pcrop?: [number, number, number, number];
  /** two or more parts of the page stacked into one still, in place of `crop` (each left, top, width, height; one
   * width): where a card between them says nothing to the reader */
  parts?: [number, number, number, number][];
  /** the screen runs on past its window: its foot fades out instead of cutting through a row (the owner, 22 December:
   * "why is this cut off") */
  fade?: true;
  /** the example scenario as this view needs it (lib/scene-prep.ts) */
  prep?: "release" | "collection";
};

export type ShowPage =
  | "trade/shipment" | "trade/shipments" | "trade/home" | "trade/new" | "trade/bank-set" | "broker/home" | "broker/declaration" | "broker/package" | "customs/home"
  | "customs/arrivals" | "customs/pack" | "customs/brief" | "agency/home" | "agency/file" | "request" | "request/bank-set";

const IMPORTER = { ws: "trade", org: "gulf", person: "p-fatima" } as const;
const BROKER = { ws: "broker", org: "mirqab", person: "p-khalid" } as const;
const FORWARDER = { ws: "trade", org: "wafra", person: "p-bader" } as const;
const CUSTOMS = { ws: "customs", org: "kgac", person: "p-noura" } as const;
const HEAD = { ws: "customs", org: "kgac", person: "p-fahad" } as const;
const PAI = { ws: "agency", org: "pai", person: "p-sara" } as const;
const DHOW = { ws: "trade", org: "dhow", person: "p-saud" } as const;

export const SCENES = {
  hero: { title: { en: "A shipment file in Sila: the documents the shipment needs, who owes each one and by when", ar: "ملف شحنة في صلة: المستندات التي تحتاجها الشحنة، ومن عليه كل مستند ومتى" }, page: "trade/shipment", params: { id: "SF-26-0412" }, hash: "documents", as: IMPORTER, height: 680, phoneHeight: 600 },
  file: { title: { en: "A shipment file", ar: "ملف شحنة" }, page: "trade/shipment", params: { id: "SF-26-0377" }, as: IMPORTER, height: 600, crop: [12, 470, 1256, 650], pcrop: [12, 726, 860, 290] },
  open: { title: { en: "Opening a shipment file", ar: "فتح ملف شحنة" }, page: "trade/new", as: IMPORTER, height: 680, crop: [12, 0, 1256], pcrop: [848, 176, 412, 430], fade: true },
  duty: { title: { en: "The goods, their duty and approvals, by the tariff code", ar: "البضائع ورسومها وموافقاتها بحسب البند الجمركي" }, page: "trade/shipment", params: { id: "SF-26-0377" }, hash: "customs", as: IMPORTER, height: 640 },
  documents: { title: { en: "The file's documents", ar: "مستندات الملف" }, page: "trade/shipment", params: { id: "SF-26-0377" }, hash: "documents", as: IMPORTER, height: 620, crop: [12, 285, 1264, 706], pcrop: [12, 285, 860, 500], fade: true },
  checks: { title: { en: "Checks on a file", ar: "فحوصات ملف" }, page: "trade/shipment", params: { id: "SF-26-0418" }, hash: "checks", as: IMPORTER, height: 620 },
  shipments: { title: { en: "An importer's shipments", ar: "شحنات مستورد" }, page: "trade/shipments", as: IMPORTER, height: 520, crop: [12, 0, 1256] },
  "shipments-forwarder": { title: { en: "A forwarder's shipments", ar: "شحنات وكيل شحن" }, page: "trade/shipments", as: FORWARDER, height: 460, crop: [12, 0, 1256, 400], pcrop: [12, 0, 700, 400] },
  request: { title: { en: "A supplier's request link", ar: "رابط طلب لمورد" }, page: "request", params: { t: "t-0412" }, height: 620, crop: [170, 110, 960], pcrop: [170, 110, 740, 450], fade: true },
  desk: { title: { en: "A broker's client files", ar: "ملفات عملاء مخلّص" }, page: "broker/home", as: BROKER, height: 600, crop: [12, 0, 1256], pcrop: [12, 0, 860, 560], fade: true },
  declaration: { title: { en: "A declaration sheet", ar: "ورقة بيان جمركي" }, page: "broker/declaration", params: { id: "SF-26-0398" }, as: BROKER, height: 640, crop: [12, 170, 1256], pcrop: [12, 170, 860, 540], fade: true },
  package: { title: { en: "A filing package: the checks across its documents", ar: "ملف تقديم: المطابقة بين مستنداته" }, page: "broker/package", params: { id: "SF-26-0398" }, as: BROKER, height: 600, crop: [240, 500, 800], fade: true },
  customs: { title: { en: "Customs before arrival", ar: "الجمارك قبل الوصول" }, page: "customs/home", as: CUSTOMS, height: 600, crop: [12, 0, 1256] },
  arrivals: { title: { en: "Arrivals at a customs post", ar: "الوصول إلى مركز جمركي" }, page: "customs/arrivals", as: CUSTOMS, height: 560 },
  pack: { title: { en: "A file at customs: its signals", ar: "ملف لدى الجمارك: مؤشراته" }, page: "customs/pack", params: { id: "SF-26-0416" }, as: CUSTOMS, height: 620, crop: [12, 272, 850], fade: true },
  brief: { title: { en: "A post's integrity brief", ar: "تقرير النزاهة لمركز جمركي" }, page: "customs/brief", as: HEAD, height: 600, crop: [12, 170, 880, 430] },
  agency: { title: { en: "An agency before arrival", ar: "جهة حكومية قبل الوصول" }, page: "agency/home", as: PAI, height: 600, crop: [12, 170, 760] },
  "agency-file": { title: { en: "A regulated shipment at an agency", ar: "شحنة خاضعة للرقابة لدى جهة حكومية" }, page: "agency/file", params: { id: "SF-26-0416" }, as: PAI, height: 620, crop: [12, 440, 640, 250] },
  "agency-tests": { title: { en: "The tests KUCAS requires for a shipment's goods, before arrival", ar: "الاختبارات التي يشترطها نظام KUCAS لبضائع شحنة، قبل الوصول" }, page: "agency/file", params: { id: "SF-26-0415" }, hash: "review", as: PAI, height: 620, crop: [12, 452, 860, 222] },
  "agency-plan": { title: { en: "A regulated shipment before arrival, and the tests its goods need", ar: "شحنة خاضعة للرقابة قبل وصولها والاختبارات التي تحتاجها بضاعتها" }, page: "agency/file", params: { id: "SF-26-0415" }, hash: "review", as: PAI, height: 620, crop: [12, 0, 860, 492], parts: [[12, 0, 860, 262], [12, 444, 860, 230]] },
  "agency-goods": { title: { en: "The goods an agency releases, and the route the law sets for each", ar: "البضائع التي تفرج عنها جهة رقابية والمسار الذي يحدده القانون لكل منها" }, page: "agency/file", params: { id: "SF-26-0416" }, hash: "goods", as: PAI, height: 620, crop: [12, 0, 800, 432] },
  "pack-reuse": { title: { en: "A file at customs: documents also on another file", ar: "ملف لدى الجمارك: مستندات في ملف آخر" }, page: "customs/pack", params: { id: "SF-26-0416" }, hash: "checks", as: CUSTOMS, height: 620, crop: [24, 284, 1212, 580] },
  "pack-duty": { title: { en: "A file at customs: its value and the duty at stake", ar: "ملف لدى الجمارك: قيمته والرسوم المعرّضة للخطر" }, page: "customs/pack", params: { id: "SF-26-0416" }, hash: "goods", as: CUSTOMS, height: 620, crop: [24, 284, 760, 428] },
  "docs-due": { title: { en: "The documents a shipment still needs, who owes each and by when", ar: "المستندات التي لا تزال الشحنة تحتاجها، ومن عليه كل منها ومتى" }, page: "trade/shipment", params: { id: "SF-26-0412" }, hash: "documents", as: IMPORTER, height: 620, crop: [12, 285, 1264], pcrop: [12, 285, 860, 500], fade: true },
  "dates-fix": { title: { en: "A document returned for correction before arrival", ar: "مستند أُعيد للتصحيح قبل الوصول" }, page: "trade/shipment", params: { id: "SF-26-0389" }, hash: "documents", as: DHOW, height: 620, crop: [24, 290, 848, 462] },
  "dates-checks": { title: { en: "A failed check, with its rule, before arrival", ar: "فحص لم يجتز، مع قاعدته، قبل الوصول" }, page: "trade/shipment", params: { id: "SF-26-0389" }, hash: "documents", as: DHOW, height: 620, crop: [24, 735, 848] },
  "pack-origin": { title: { en: "A file at customs: a duty-free claim not met", ar: "ملف لدى الجمارك: مطالبة بالإعفاء غير مستوفاة" }, page: "customs/pack", params: { id: "SF-26-0418" }, as: CUSTOMS, height: 620, crop: [12, 286, 860, 404] },
  credit: { title: { en: "A bank's link to a letter of credit file", ar: "رابط بنك لملف اعتماد مستندي" }, page: "request", params: { t: "t-0415-bank" }, height: 640, crop: [170, 110, 960], fade: true },
  release: { title: { en: "Documents waiting for the importer", ar: "مستندات بانتظار المستورد" }, page: "trade/shipment", params: { id: "SF-26-0412" }, as: IMPORTER, height: 560, prep: "release", crop: [12, 280, 1264], pcrop: [24, 280, 848, 500], fade: true },
  history: { title: { en: "A file's history", ar: "سجل ملف" }, page: "trade/shipment", params: { id: "SF-26-0377" }, hash: "history", as: IMPORTER, height: 600, crop: [196, 90, 888, 520], pcrop: [196, 90, 600, 440], fade: true },
  "customs-log": { title: { en: "Customs on a file", ar: "الجمارك في ملف" }, page: "trade/shipment", params: { id: "SF-26-0412" }, hash: "customs", as: IMPORTER, height: 600 },
  ebl: { title: { en: "An electronic bill of lading", ar: "سند شحن إلكتروني" }, page: "trade/shipment", params: { id: "SF-26-0377", doc: "EBL" }, as: IMPORTER, height: 600, crop: [104, 0, 1176, 690], pcrop: [104, 0, 816, 600], fade: true },
  collection: { title: { en: "A bank's link to a documentary collection", ar: "رابط بنك لتحصيل مستندي" }, page: "request", params: { t: "show-0405-bank" }, height: 640, prep: "collection" },
  bankset: { title: { en: "A document set for a bank", ar: "مجموعة مستندات لبنك" }, page: "trade/bank-set", params: { id: "SF-26-0415" }, as: { ws: "trade", org: "siam", person: "p-somchai" }, height: 640, crop: [12, 0, 1256, 500], pcrop: [12, 0, 900, 470] },
  "home-importer": { title: { en: "Importer home", ar: "الرئيسية للمستورد" }, page: "trade/home", as: IMPORTER, height: 700, crop: [12, 0, 1256], pcrop: [12, 0, 840, 560], fade: true },
  "home-forwarder": { title: { en: "Forwarder home", ar: "الرئيسية لوكيل الشحن" }, page: "trade/home", as: FORWARDER, height: 700, crop: [12, 0, 1100, 360], pcrop: [12, 0, 830, 360] },
  "home-exporter": { title: { en: "Exporter home", ar: "الرئيسية للمصدّر" }, page: "trade/home", as: { ws: "trade", org: "ningbo", person: "p-chen" }, height: 700, crop: [12, 0, 852, 382] },
  "home-pafn": { title: { en: "Food authority home", ar: "الرئيسية لهيئة الغذاء" }, page: "agency/home", as: { ws: "agency", org: "pafn", person: "p-dana" }, height: 700 },
} satisfies Record<string, Scene>;

export type SceneId = keyof typeof SCENES;
export const sceneOf = (id: string): Scene | undefined => (SCENES as Record<string, Scene>)[id];

/** The frame's address: the view and what its page is opened with. */
export function sceneSrc(id: SceneId): string {
  const s: Scene = SCENES[id];
  const q = new URLSearchParams({ scene: id, ...(s.params ?? {}) });
  return `/show/?${q}${s.hash ? `#${s.hash}` : ""}`;
}
