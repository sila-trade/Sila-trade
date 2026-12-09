// The turns' walks, share 8 of 8: every turn a file can take (a party declining, returning, asking, a measure, a
// cancellation, ...) paired with every other choice it can be taken with (journeys.test.ts holds the walker and the turns).
export {};

(globalThis as { journeys?: string }).journeys = "turns:8/8";
await import("./journeys.test");
