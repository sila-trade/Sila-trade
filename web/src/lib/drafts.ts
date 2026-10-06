"use client";

// A new shipment being opened is kept in this browser, per company, until it is opened or started over: leaving the
// form (to invite the broker, say) and coming back carries on where it was.

const key = (org: string) => `sila.new-shipment.${org}`;

export function loadDraft<T>(org: string): { f: T; step: number } | null {
  try {
    const v = localStorage.getItem(key(org));
    return v ? (JSON.parse(v) as { f: T; step: number }) : null;
  } catch { return null; }
}
export function saveDraft<T>(org: string, d: { f: T; step: number }) {
  try { localStorage.setItem(key(org), JSON.stringify(d)); } catch { /* private window: the form still works */ }
}
export function clearDraft(org: string) {
  try { localStorage.removeItem(key(org)); } catch { /* nothing kept */ }
}
export const hasDraft = (org: string) => loadDraft(org) !== null;
