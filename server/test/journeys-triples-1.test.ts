// The triples' walks, share 1 of 4: every payment with every transport document and whoever opens the file, and every
// turn with the broker opening it (journeys.test.ts holds the walker and the choices).
export {};

(globalThis as { journeys?: string }).journeys = "triples:1/4";
await import("./journeys.test");
