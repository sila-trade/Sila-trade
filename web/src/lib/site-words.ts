import type { Tri } from "./i18n";

// What the public site's own pages say from data (app/page.tsx, app/contact): in Russian too where the site is (the
// owner, 2 November). The site's words, outside the platform's core and its catalogue (en and ar only).

const b = (en: string, ar: string, ru: string): Tri => ({ en, ar, ru });

export const learnMoreWords = (title: string): Tri => b(`Learn more: ${title}`, `اعرفوا المزيد: ${title}`, `Подробнее: ${title}`);
export const mailAppWords = (email: string): Tri => b(`Your e-mail app should now be open with the message. If it didn't open, write to ${email}.`, `يُفترض أن يكون تطبيق البريد قد فُتح بالرسالة. وإن لم يُفتح فراسلنا على ${email}.`, `Сейчас должна открыться ваша почтовая программа с сообщением. Если она не открылась, напишите на ${email}.`);
