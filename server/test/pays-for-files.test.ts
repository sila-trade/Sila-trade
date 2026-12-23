import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { isHome } from "@core/home";
import { canTopUp, paysForFiles, setsCustomsDetails } from "@core/policy";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Who is offered a balance to pay for files (policy.ts paysForFiles: the billing card, the top-up the server starts,
// pay.ts) is who opens files (actions.ts createShipment: an importer, or a brokerage for a client). FD-118: a supplier
// abroad and a forwarder were offered "Pay KWD 10.000", and a supplier's top-up was taken, for files it can't open. And a
// company's customs details (code, AEO, exemption) are a Kuwaiti company's, as its page offers them: the server took them
// from a supplier abroad. Held over every person of every company of the example scenario.

const AT = "2026-10-01T09:00:00.000Z";
const refusal = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return e.code; throw e; } return null; };

describe("a balance only for those who open files; customs details only a Kuwaiti company's (FD-118)", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) });
  const st = seed(AT);
  const people = Object.values(st.people).filter((p) => !p.left && st.orgs[p.org]?.member);
  const file = { mode: "sea" as const, country: "CN", post: "shuwaikh", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], payment: "open" as const, billKind: "swb" as const, share: false };

  it(`${people.length} people: paying for files is opening them`, () => {
    const off: string[] = [];
    for (const p of people) {
      const a = { org: p.org, person: p.id };
      // (a file of its own, as an importer opens one; a brokerage's own is refused as its importer, and opens for clients)
      // (refused as no importer, or as no client's broker: it opens no file; refused for anything else, it may)
      const code = refusal(() => COMMANDS.createShipment(structuredClone(st), a, file));
      const opens = st.orgs[p.org].kind === "broker" || (code !== "not_importer" && code !== "client_opens");
      if (paysForFiles(st, a) !== opens) off.push(`${p.id} (${st.orgs[p.org].kind}/${st.orgs[p.org].profile ?? "-"}): pays ${paysForFiles(st, a)}, opens ${opens}`);
      if (canTopUp(st, a) && !opens) off.push(`${p.id} may top up and opens no file`);
      if (setsCustomsDetails(st, a) && !isHome(st.orgs[p.org].country)) off.push(`${p.id} sets customs details from ${st.orgs[p.org].country}`);
    }
    expect(off).toEqual([]);
  });
});
