import type { Bi } from "../i18n";
import { PERIODS } from "./periods";

// What the form for a document's fields says (components/sila/entry.tsx): a bill made out to the shipper's order, the
// producer a certificate names, the credit's presentation period and the documents it calls for, and a line's code
// against the file's, as functions of the file (the owner, 5 November: every sentence a screen shows from data is a
// function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** A transport document made out to the order of the shipper (its name). */
export const toShipperOrderWords = (shipper: Bi): Bi => b(`To order of the shipper, ${shipper.en}`, `لأمر الشاحن، ${shipper.ar}`);
/** A certificate of origin naming the supplier as the producer. */
export const namesProducerWords = (supplier?: Bi): Bi => b(`It names ${supplier?.en ?? "the supplier"} as the producer`, `تذكر ${supplier?.ar ?? "المورد"} منتِجاً`);
/** The days a credit gives to present the documents, and UCP 600's when it doesn't say (Art. 14(c)). */
export const presentationDaysWords = (): Bi => b(`Days after shipment to present the documents (${PERIODS.presentationDays} if it doesn't say)`, `أيام تقديم المستندات بعد الشحن (${PERIODS.presentationDays} إن لم يذكرها)`);
/** A line of the document, by its place, and removing it. */
export const lineNoWords = (n: number): Bi => b(`Line ${n}`, `البند ${n}`);
export const removeLineWords = (n: number): Bi => b(`Remove line ${n}`, `احذفوا البند ${n}`);
/** The code the file declares for a line, before its sender signs another: a different one is flagged on the file. */
export const fileDeclaresWords = (code: string, name?: Bi): Bi => b(`The file declares ${code}${name ? `, ${name.en}` : ""}. A different code here is flagged on the file.`, `يصرّح الملف بالرمز ${code}${name ? `، ${name.ar}` : ""}. ويُنبَّه في الملف إلى أي رمز مختلف هنا.`);
/** The documents a credit calls for: what the beneficiary presents after shipment, asked of it once the credit is in. */
export const callsForWords = (seller?: Bi): Bi => b(`What ${seller?.en ?? "the beneficiary"} presents to you after shipment. Sila asks ${seller?.en ?? "it"} for them once the credit is in.`, `ما يقدّمه ${seller?.ar ?? "المستفيد"} إليكم بعد الشحن. وتطلبها صلة منه بعد ورود الاعتماد.`);
