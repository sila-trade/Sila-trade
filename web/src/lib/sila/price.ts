/**
 * What a shipment file costs, as Sila publishes it (audit 228 KBS-03): its fee in fils (the owner, 10 December: KD 10)
 * and the files each company opens free (the owner, 24 December 2026: 5). The server charges by its own settings, whose
 * defaults are these (config.ts PAYMENT_FEE_FILS, PAYMENT_FREE); the site's price page, the FAQ and the Terms say these.
 */
export const PRICE = { feeFils: 10_000, free: 5 } as const;
