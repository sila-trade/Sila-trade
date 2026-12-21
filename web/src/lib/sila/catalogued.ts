import type { Bi } from "../i18n";
import { MESSAGES, type MsgId } from "./msg-catalogue";
import { formatMessage } from "./msg-format";

/**
 * Words the catalogue holds that take no value, as the module that uses them said them ("Released", a check's hint): the
 * catalogue's checks hold them as every other message (one entry for the same words, no Latin in the Arabic, a
 * document's name as a value). Read straight from the catalogue and its formatter, which import nothing of the rules
 * core, so a table built while the modules load can hold them; a message with values is said through msg.ts.
 */
export const catalogued = (id: MsgId): Bi => {
  const e = MESSAGES[id] as { en: string; ar: string };
  return { en: formatMessage(e.en, "en", {}, false), ar: formatMessage(e.ar, "ar", {}, false) };
};
