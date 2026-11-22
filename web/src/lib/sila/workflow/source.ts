/**
 * Where a party's lead and the file's step list come from while the act table is proved against the hand-written ones
 * (docs/build/PROCESS-MODEL.md, step 4): the walks run every check of every page on either.
 */
let source: "plan" | "acts" = "plan";
export const leadFrom = (x: "plan" | "acts") => { source = x; };
export const fromActs = () => source === "acts";
