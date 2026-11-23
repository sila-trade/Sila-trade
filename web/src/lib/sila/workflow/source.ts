import { financingOf } from "../money";
import { throughBanks, type Shipment } from "../types";

/**
 * Where a party's lead and the file's step list come from: the act table (docs/build/PROCESS-MODEL.md, step 5). A file
 * whose money goes through banks (a credit, a collection, a bank's financing) keeps the hand-written lead until the
 * banks' acts are worded on the engine; every other file reads the engine's. `leadFrom("plan")` or `leadFrom("acts")`
 * puts every file on one of them.
 */
let source: "plan" | "acts" | "outsideBanks" = "outsideBanks";
export const leadFrom = (x: "plan" | "acts" | "outsideBanks") => { source = x; };
export const fromActs = (s?: Pick<Shipment, "payment" | "financing">) =>
  source === "acts" || (source === "outsideBanks" && !!s && !throughBanks(s) && !financingOf(s));
