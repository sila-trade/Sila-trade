import type { State } from "./types";

// A screen's state brought up to date from what changed (docs/architecture/ARCHITECTURE.md §5): the server sends the
// files a change touched, as the viewer sees them, with everything that isn't one file's (notices, messages, the
// appointments, the papers); the rest of the state stays. A file the change took out of the viewer's sight comes back
// as none, and goes. The result is what the whole state read again would be (projection-delta, server tests).

/** `before` with the files `only` replaced by `part`'s (a projection of those files alone). */
export function mergeFiles(before: State, part: State, only: string[]): State {
  const ids = new Set(only);
  const shipments = [...before.shipments.filter((s) => !ids.has(s.id)), ...part.shipments].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  // the other files' documents stay; a document of no file (a company paper, an appointment) while a file points to it
  // (the papers, appointments and eBLs held come with the change, as the whole state has them)
  const pointed = new Set(shipments.flatMap((s) => [...s.docs, ...s.checklist.map((i) => i.doc)]));
  const docs = Object.fromEntries(Object.entries(before.docs).filter(([id, d]) => (d.shipment ? !ids.has(d.shipment) : pointed.has(id))));
  const onFile = <T extends { shipment?: string }>(xs: T[] | undefined, ys: T[] | undefined) => [...(xs ?? []).filter((x) => !x.shipment || !ids.has(x.shipment)), ...(ys ?? [])];
  return {
    ...part,
    shipments,
    docs: { ...docs, ...part.docs },
    requests: onFile(before.requests, part.requests),
    reviews: onFile(before.reviews, part.reviews),
    bankSets: onFile(before.bankSets, part.bankSets),
    // the companies and people the files name, as the viewer sees them; those named only on other files stay
    orgs: { ...before.orgs, ...part.orgs },
    people: { ...before.people, ...part.people },
    benchmarks: { ...before.benchmarks, ...part.benchmarks },
    ...(part.screening ? { screening: { lists: part.screening.lists, orgs: { ...before.screening?.orgs, ...part.screening.orgs } } } : {}),
  };
}
