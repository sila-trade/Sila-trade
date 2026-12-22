import { shareWithBank, submitDocument } from "./sila/actions";
import type { State } from "./sila/types";
import type { Scene } from "./scenes";
import { rowDocId } from "./sila/rows";

// The example scenario as a product view on the site needs it (lib/scenes.ts): the actions a party takes in Sila, taken
// here in the frame only.
export const PREP: Record<NonNullable<Scene["prep"]>, (st: State) => void> = {
  // the supplier sends its invoice: it reaches the importer first, who decides whom it goes to
  release: (st) => {
    const s = st.shipments.find((x) => x.id === "SF-26-0412")!;
    s.demoFlaws = [];
    const it = s.checklist.find((i) => i.type === "INV")!;
    submitDocument(st, { org: "ningbo", person: "p-chen" }, s.id, it.key, undefined, "link");
  },
  // the importer shares a cash-against-documents file with its bank, as a documentary collection
  collection: (st) => {
    const s = st.shipments.find((x) => x.id === "SF-26-0405")!;
    // the supplier's documents, sent from its request link once the goods shipped
    // (each the file asks for: a scene of the page never breaks on a document the file no longer lists; audit FC-02, the
    // certificate of origin gone from the file, a blank page)
    for (const t of ["INV", "PL", "COO", "BL"]) { const it = s.checklist.find((i) => i.type === t); if (it) submitDocument(st, { org: "izmir", person: "p-emre" }, s.id, it.key, undefined, "link"); }
    const docs = s.checklist.filter((i) => rowDocId(i) && ["INV", "PL", "COO", "BL"].includes(i.type)).map((i) => rowDocId(i)!);
    const token = shareWithBank(st, { org: "sahara", person: "p-hamad" }, s.id, "qibla", docs, []);
    st.requests.find((r) => r.token === token)!.token = "show-0405-bank";
  },
};
