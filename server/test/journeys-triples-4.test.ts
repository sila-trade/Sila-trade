// The triples' walks, share 4 of 4: every turn a file can take under every payment and carriage it can be taken with
// (journeys.test.ts holds the walker and the turns).
export {};

(globalThis as { journeys?: string }).journeys = "triples:4/4";
await import("./journeys.test");
