/**
 * Which build this is: the demo (the whole scenario in this browser, no server) or live (accounts, data and every change
 * on Sila's server). Set at build time with NEXT_PUBLIC_SILA_MODE=live (docs/adr/0005).
 */
export const LIVE = process.env.NEXT_PUBLIC_SILA_MODE === "live";
