// A11 (DT-01) after: the filing package of a file whose invoices are in two currencies (the audit's own case,
// server/test/two-currencies.test.ts), written to a PDF whose first page with the items is shown as a picture.
// Run from server/: npx tsx ../docs/audit/2/scripts/fixes/a11-pdf.mts <out.pdf>
import fs from "node:fs";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import { FORM } from "../../../../../server/test/form";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../../../server/src/core/env";
import { filingPdf } from "../../../../../server/src/pdf/filing";

const AT = "2026-10-01T09:00:00.000Z";
installServerEnv(); loadTariffFile(tariffPath()); resetEnv();
const st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); setRates({ USD: 0.307, EUR: 0.33 }, { date: "2026-10-01", source: "Central Bank of Kuwait" });
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" }, broker = { org: "mirqab", person: "p-khalid" };
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const fans = { hs: "841451100001", desc: { en: "Table fans", ar: "مراوح طاولة" }, unit: "PCE", origin: "CN" };
const inv = (n: string, currency: string, qty: number, unitPrice: number) => ({ number: n, currency, incoterm: "CIF Shuwaikh", total: qty * unitPrice, grossKg: qty * 2, packages: qty / 10,
  lines: [{ ...fans, qty, unitPrice, value: qty * unitPrice, netKg: qty * 1.8, grossKg: qty * 2, packages: qty / 10 }] });
const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb" } as never) as string;
COMMANDS.appointBroker(st, imp, "mirqab", true, id);
COMMANDS.acceptShipment(st, broker, id);
FORM.submitDocument(st, seller, id, file(id).checklist.find((i) => i.type === "INV" && !i.part && !i.question)!.key, pdf(`INV-${id}`), "link", undefined, inv(`NB-INV-${id}`, "USD", 1000, 10) as never);
COMMANDS.addInvoice(st, imp, id, { name: "Euro Fans GmbH", email: "sales@eurofans.example", country: "CN" });
const o = file(id).suppliers![0], it2 = file(id).checklist.find((i) => i.type === "INV" && i.part === 2)!;
FORM.submitDocument(st, { org: o, person: Object.values(st.people).find((p) => p.org === o)!.id }, id, it2.key, pdf(`EU-${id}`), "link", undefined, inv("EU-INV-2", "EUR", 500, 10) as never);
const made = await filingPdf(st, file(id), st.orgs.mirqab, async () => null, "https://sila.example");
fs.writeFileSync(process.argv[2], Buffer.from(made.bytes));
console.log(`${id}: ${made.pages} pages`);
