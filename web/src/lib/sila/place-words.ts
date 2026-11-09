import type { Bi } from "../i18n";

// What the place picker says (place-picker.tsx): the places in a country, and none found (the owner, 5 November: every
// sentence a screen shows from data is a function in the core). The country comes in as the reader's language shows it.

const b = (en: string, ar: string): Bi => ({ en, ar });

export const placesInWords = (where: string): Bi => b(`Places in ${where}`, `أماكن في ${where}`);
export const placeInWords = (where: string): Bi => b(`A place in ${where}, by name or code`, `مكان في ${where}، بالاسم أو الرمز`);
export const noPlaceWords = (where: string): Bi => b(`No place in ${where} by that name or code.`, `لا يوجد مكان في ${where} بهذا الاسم أو الرمز.`);
export const countryOfWords = (label: string): Bi => b(`Country: ${label}`, `البلد: ${label}`);
