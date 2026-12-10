import type { Shipment } from "./types";
import { namedParties } from "./engine";
import { brokerAwaited } from "./stage";
import { guaranteeBank } from "./bills";

/**
 * Every company a file names, in any part it plays: its parties (engine.ts namedParties, who may open the file), and
 * those it names without making them a party yet: the brokerage it waits on to accept, and the bank that gave the
 * shipping guarantee. The one list every reader of "the companies on the file" takes, built on namedParties: until 11
 * December the view's acts, the notices' check and the routing matrix's leak check each kept a copy of their own, and
 * each missed some (the view's acts missed the brokerage awaited, so the importer read "The customs broker · By you",
 * demo run 2 on Test; the leak check missed the forwarder, the other suppliers, a company sending for one, the bill's
 * issuer, the bank the goods are consigned to and who arranges the clearance).
 */
export const fileCompanies = (s: Shipment): string[] =>
  [...new Set([...namedParties(s), brokerAwaited(s), guaranteeBank(s)].filter((x): x is string => !!x))];
