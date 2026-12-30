import type { LegalDoc } from "../legal";
import v20261005 from "./2026-10-05.json";

/**
 * Each earlier version of the GT&C and privacy policy as it was published, frozen by its day (sila/gtc.ts GTC_EARLIER;
 * audit 228 KBS-12): read by /terms/<day>/ and /privacy/<day>/. 5 October 2026: the text Production served under it.
 */
export const LEGAL_ARCHIVE: Record<string, { terms: LegalDoc; privacy: LegalDoc }> = {
  "2026-10-05": v20261005 as { terms: LegalDoc; privacy: LegalDoc },
};
