import type { Accepted } from "./types";

/**
 * The version of Sila's general terms and conditions and privacy policy in force, named by the day it took effect, and
 * the versions before it, each kept at /terms/<day>/ and /privacy/<day>/ (audit 228 KBS-12). A new version is the day
 * it takes effect set here, the one before it moving to GTC_EARLIER with its text frozen in legal-archive.
 */
export const GTC_VERSION = "2026-12-30";
/** The last version that changed what a party agrees to: whoever accepted one before it is asked to accept again. */
export const GTC_MATERIAL = "2026-12-30";
/** The versions before the one in force, newest first. */
export const GTC_EARLIER = ["2026-10-05"] as const;

/** Whether a person or company has accepted the version in force, or one with no material change before it. */
export const acceptedGtc = (x: { accepted?: Accepted } | undefined) => !!x?.accepted && x.accepted.version >= GTC_MATERIAL;
