import type { Bi } from "../i18n";

// What a conversation about a file says (components/sila/messages.tsx): whom it is with, as functions of the people on
// it (the owner, 5 November: every sentence a screen shows from data is a function in the core). Names come in as the
// reader's language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The people at a company the reader can write to. */
export const peopleAtWords = (org: string): Bi => b(`People at ${org}`, `الأشخاص في ${org}`);
/** A conversation closed to new messages, or not started yet; and the box to write in. */
export const noMessagesWords = (to: string): Bi => b(`No messages with ${to} about this file`, `لا رسائل مع ${to} عن هذا الملف`);
export const startWithWords = (to: string): Bi => b(`Start a conversation with ${to}`, `ابدأوا محادثة مع ${to}`);
export const messageToWords = (to: string): Bi => b(`Message ${to}`, `رسالة إلى ${to}`);
/** A question to Sila asked from a file names it first. */
export const aboutFileWords = (id: string): Bi => b(`About ${id}: `, `بخصوص ${id}: `);
