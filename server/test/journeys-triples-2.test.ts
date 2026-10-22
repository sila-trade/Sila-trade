// The triples' walks, share 2 of 4: every turn a file can take under every payment and carriage it can be taken with
// (journeys.test.ts holds the walker and the turns).
export {};

(globalThis as { journeys?: string }).journeys = "triples:2/4";
await import("./journeys.test");
