import { financingOf } from "../money";
import { throughBanks, type Shipment } from "../types";

/**
 * Where a party's lead and the file's step list come from: the act table (docs/build/PROCESS-MODEL.md, step 5), for
 * every file, its money through banks or not. `leadFrom("plan")` puts every file back on the hand-written lead, and
 * `leadFrom("outsideBanks")` only the files whose money goes through banks; both go with that lead (step 5).
 */
let source: "plan" | "acts" | "outsideBanks" = "acts";
export const leadFrom = (x: "plan" | "acts" | "outsideBanks") => { source = x; };
export const fromActs = (s?: Pick<Shipment, "payment" | "financing">) =>
  source === "acts" || (source === "outsideBanks" && !!s && !throughBanks(s) && !financingOf(s));
