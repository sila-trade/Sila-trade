// The turns' walks, share 6 of 8: every turn a file can take (a party declining, returning, asking, a measure, a
// cancellation, ...) paired with every other choice it can be taken with (journeys.test.ts holds the walker and the turns).
export {};

(globalThis as { journeys?: string }).journeys = "turns:6/8";
await import("./journeys.test");
