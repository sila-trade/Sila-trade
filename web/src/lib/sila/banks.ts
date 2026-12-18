import type { Bi } from "../i18n";
import { inSandbox } from "./env";
import { catalogued } from "./catalogued";


/**
 * The banks licensed in Kuwait, as the Central Bank of Kuwait's chart of the banking sector lists them (30 Sep 2025):
 * the Kuwaiti conventional, Islamic and specialized banks, and the branches of foreign banks. An importer names its
 * bank on a file (the bank that issues its credit, or collects against documents) from this list, with the bank's
 * own e-mail: an address at one of the bank's domains, so that what Sila sends the bank reaches the bank.
 */
export const KW_BANKS: { id: string; name: Bi; domains: string[] }[] = [
  { id: "nbk", name: catalogued("banks.t1"), domains: ["nbk.com"] },
  { id: "cbk", name: catalogued("banks.t2"), domains: ["cbk.com"] },
  { id: "gulf", name: catalogued("banks.t3"), domains: ["gulfbank.com.kw", "e-gulfbank.com"] },
  { id: "abk", name: catalogued("banks.t4"), domains: ["abkuwait.com", "eahli.com"] },
  { id: "burgan", name: catalogued("banks.t5"), domains: ["burgan.com"] },
  { id: "kfh", name: catalogued("banks.t6"), domains: ["kfh.com"] },
  { id: "boubyan", name: catalogued("banks.t7"), domains: ["bankboubyan.com"] },
  { id: "kib", name: catalogued("banks.t8"), domains: ["kib.com.kw"] },
  { id: "warba", name: catalogued("banks.t9"), domains: ["warbabank.com"] },
  { id: "ibk", name: catalogued("banks.t10"), domains: ["ibkuwt.com"] },
  { id: "bbk", name: catalogued("banks.t11"), domains: ["bbkonline.com"] },
  { id: "bnpp", name: catalogued("banks.t12"), domains: ["bnpparibas.com"] },
  { id: "hsbc", name: catalogued("banks.t13"), domains: ["hsbc.com"] },
  { id: "fab", name: catalogued("banks.t14"), domains: ["bankfab.com"] },
  { id: "citi", name: catalogued("banks.t15"), domains: ["citi.com"] },
  { id: "qnb", name: catalogued("banks.t16"), domains: ["qnb.com"] },
  { id: "doha", name: catalogued("banks.t17"), domains: ["dohabank.com.kw", "dohabank.com.qa", "dohabank.com"] },
  { id: "mashreq", name: catalogued("banks.t18"), domains: ["mashreq.com", "mashreqbank.com"] },
  { id: "muscat", name: catalogued("banks.t19"), domains: ["bankmuscat.com"] },
  { id: "icbc", name: catalogued("banks.t20"), domains: ["icbc.com.cn"] },
  { id: "rajhi", name: catalogued("banks.t21"), domains: ["alrajhibank.com.kw", "alrajhibank.com.sa", "alrajhibank.com"] },
];

/** Sila's test bank: in a sandbox only, reached at any e-mail, so a bank's part can be played through in a test run. */
export const TEST_BANK = { id: "sila-test", name: catalogued("banks.t22"), domains: [] as string[] };
/** The banks an importer picks from here: the licensed ones, and in a sandbox Sila's test bank. */
export const banksHere = () => (inSandbox() ? [...KW_BANKS, TEST_BANK] : KW_BANKS);

const norm = (x: string) => x.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** The licensed bank a name refers to, in English or Arabic. */
export const kwBank = (name: string) => banksHere().find((x) => norm(x.name.en) === norm(name) || norm(x.name.ar) === norm(name) || x.id === name.trim());

/** Whether an e-mail address is at one of the bank's own domains (or a subdomain of one). */
export const atBank = (bank: { domains: string[] }, email: string) => {
  const host = email.trim().toLowerCase().split("@")[1] ?? "";
  return bank.domains.some((d) => host === d || host.endsWith(`.${d}`));
};

/**
 * The domain a new bank's contact e-mail must be at, while the address given isn't (the bank picked from the licensed
 * list): the form says it under the field and waits, and naming the bank refuses it (actions.ts licensedBank; manual run
 * M6 F3, 12 November: the form took a gmail address and only the toast said why). A bank already on Sila by that address,
 * the test bank and an address no mailbox can have need none.
 */
export function bankEmailDomain(orgs: Record<string, { kind: string; removed?: unknown; email: string }>, name: string, email: string): string | undefined {
  const e = email.trim().toLowerCase(), bank = kwBank(name);
  if (!bank || bank.id === TEST_BANK.id || reservedEmail(e) || atBank(bank, e)) return undefined;
  if (Object.values(orgs).some((o) => o.kind === "bank" && !o.removed && o.email.trim().toLowerCase() === e)) return undefined;
  return bank.domains[0];
}

/** An address no mailbox can have (RFC 2606, RFC 6761: example domains, .test, .invalid, localhost): Sila never sends there. */
export const reservedEmail = (email: string) => /@(?:[^@]*\.)?(?:example\.(?:com|net|org)|example|test|invalid|localhost)$/i.test(email.trim());
