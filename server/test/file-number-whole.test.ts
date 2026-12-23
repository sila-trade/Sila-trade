import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { linksFile, namesFile } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Notice, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { IDS, linking, naming, neighbours } from "./file-numbers";

// A file's number is matched whole wherever a text or a link names it, never as the start or end of a longer one
// (audit FB-120: past file 99,999 the numbers grow a digit, and deleting draft SF-26-10000 took Gulf Horizon's notices
// about SF-26-100003). Every number against its neighbours: itself with a digit or more after it or before it.

const AT = "2026-10-01T09:00:00.000Z";
describe("a file's number, whole", () => {
  it("is named and linked by its own number, never by a neighbour's", () => {
    for (const id of IDS) {
      for (const t of naming(id)) expect(namesFile(t, id), `${id} in ${t}`).toBe(true);
      for (const h of linking(id)) expect(linksFile(h, id), `${id} by ${h}`).toBe(true);
      for (const other of neighbours(id)) {
        for (const t of naming(other)) expect(namesFile(t, id), `${id} in ${t}`).toBe(false);
        for (const h of linking(other)) expect(linksFile(h, id), `${id} by ${h}`).toBe(false);
      }
    }
  });

  describe("a draft deleted", () => {
    let st: State, t = 0;
    beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
    beforeEach(() => { resetEnv(); t = Date.parse(AT); setEnv({ fabricate: false, now: () => (t += 60_000) }); st = seed(AT); });
    const notice = (id: string, about: string, how: "href" | "title" | "body"): Notice => ({ id, ws: "trade", org: "gulf", at: AT, read: false,
      title: { en: how === "title" ? `Invoice received · ${about}` : "Invoice received", ar: "" }, body: { en: how === "body" ? `On ${about}` : "", ar: "" },
      href: how === "href" ? `/trade/shipment/?id=${about}` : "/trade/" });

    it("takes its own notices and no neighbour's", () => {
      const id = COMMANDS.createShipment(st, { org: "dhow", person: "p-saud" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["940542000000"], share: true, payment: "open", billKind: "swb" }) as string;
      const hows = ["href", "title", "body"] as const;
      const mine = hows.map((h) => notice(`n-own-${h}`, id, h)), theirs = neighbours(id).flatMap((o, i) => hows.map((h) => notice(`n-${i}-${h}`, o, h)));
      st.notices.push(...mine, ...theirs);
      COMMANDS.deleteShipment(st, { org: "dhow", person: "p-saud" }, id);
      const left = new Set(st.notices.map((n) => n.id));
      expect(mine.filter((n) => left.has(n.id)).map((n) => n.id)).toEqual([]);
      expect(theirs.filter((n) => !left.has(n.id)).map((n) => `${n.id}: ${n.href} ${n.title.en} ${n.body.en}`)).toEqual([]);
    });
  });
});
