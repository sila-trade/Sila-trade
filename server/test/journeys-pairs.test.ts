// The generated walks: every pair of the choices a file is opened with, met by some walk (journeys.test.ts holds the
// walker and the choices). In a file of their own so they run beside the picked walks.
export {};

(globalThis as { journeys?: string }).journeys = "pairs";
await import("./journeys.test");
