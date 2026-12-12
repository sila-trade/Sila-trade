import type { Shipment } from "./types";

// A fact function of its own (docs/build/FACTS-PLAN.md): whether a file's bill travels as paper originals. Kept apart,
// importing types only, so every rule on paper originals (the engine, the delivery order, the bank's page, the steps)
// reads this one answer without an import loop.

/**
 * Whether the file's bill travels as paper originals, a full set handed in to take delivery: a paper bill by sea (an eBL
 * switched to paper included), or one multimodal bill from origin by any mode; never released by telex. One answer
 * for where the originals are (bills.ts originalsAt) and whether they are on their way (billsOut): manual run 8, M128
 * and M130, each had its own sea-only test; audit 4 FD-01, the delivery order's hold on the bills at the bank, another).
 * Every rule on paper originals reads this, never the mode.
 */
export const paperBills = (s: Pick<Shipment, "mode"> & Partial<Pick<Shipment, "billKind" | "originals" | "multimodal">>) =>
  (s.mode === "sea" || !!s.multimodal) && (s.billKind ?? "paper") === "paper" && s.originals?.how !== "telex";
