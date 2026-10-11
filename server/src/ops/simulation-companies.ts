// The workflow simulation's own companies (ops/simulation.ts): made up, so Sila verifies them as they come in
// (ops/papers.ts). Anyone else registering, in the simulation too, waits for Sila's review like a real company.
export const COMPANIES = [
  { kind: "trading", name: "Al-Sanabel Foodstuff Co.", cr: "CR 445120", city: "Shuwaikh Industrial", email: "info@alsanabel.example", licence: "IL-2026-310455", customsCode: "126604",
    person: { name: "Abdulaziz Al-Roumi", role: "General manager", email: "abdulaziz@alsanabel.example" } },
  { kind: "broker", name: "Ras Salmiya Customs Clearance", cr: "CR 512944", city: "Shuwaikh", email: "office@rassalmiya.example", licence: "CB-2026-0612",
    person: { name: "Hamad Al-Shatti", role: "Licensed broker", email: "hamad@rassalmiya.example" } },
] as const;
