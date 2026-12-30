import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered } from "@core/actions";
import { FORM } from "./form";
import { runChecks, TITLE_BAN_FROM } from "@core/engine";
import { canAnswerVehicleException } from "@core/policy";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { TITLE_BRANDS, VEHICLE_EXCEPTION_ANSWERS, type State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A used vehicle's certificate of title or registration (audit 228 KRG-07): any brand on its status, or the vehicle
// modified, bars it from 22 May 2026 (Ministerial Resolution 33/2025); right-hand drive bars it save an exception of
// Article 41 of Decision 76/1981 the broker confirms. Both are full bans; a clean, left-hand drive title passes.

const importer = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" }, broker = { org: "mirqab", person: "p-khalid" };
let st: State;
const fileOf = (eta: string, brand: (typeof TITLE_BRANDS)[number], drive: "left" | "right", answer?: (typeof VEHICLE_EXCEPTION_ANSWERS)[number]) => {
  const id = COMMANDS.createShipment(st, importer, { mode: "sea", country: "JP", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, broker: "mirqab", codes: ["870322120000"] } as never) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  // (the broker on the file, as once it accepted the file)
  s.eta = eta; s.broker = "mirqab";
  FORM.addDocument(st, supplier, id, "VTITLE", { name: "title.pdf", size: 1000 }, { number: `T-${id}`, vin: "JTDBR32E720123456", firstReg: "2018-03-01", titleBrand: brand, drive } as Partial<Entered>);
  if (answer) COMMANDS.answerVehicleException(st, broker, id, answer);
  return s;
};

describe("a used vehicle's title and steering, over every case", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ now: () => Date.parse("2026-04-01T09:00:00.000Z") }); st = seed("2026-04-01T09:00:00.000Z"); });

  it("bars a brand from the day the ban applies, right-hand drive unless excepted, and nothing else", () => {
    for (const eta of ["2026-05-21T10:00:00.000Z", `${TITLE_BAN_FROM}T10:00:00.000Z`])
      for (const brand of TITLE_BRANDS)
        for (const drive of ["left", "right"] as const)
          for (const answer of [undefined, ...VEHICLE_EXCEPTION_ANSWERS]) {
            if (answer && drive === "left") continue;
            const s = fileOf(eta, brand, drive, answer);
            const c = runChecks(st, s).find((x) => x.key === "vehicle-title")!;
            const barred = (brand !== "clean" && eta.slice(0, 10) >= TITLE_BAN_FROM) || (drive === "right" && answer !== "excepted");
            const at = `${eta.slice(0, 10)} ${brand} ${drive} ${answer ?? "-"}`;
            expect(c.state, at).toBe(barred ? "fail" : "pass");
            expect(!!c.ban, at).toBe(barred);
          }
  });

  it("only the file's broker confirms the exception, and only for a right-hand drive vehicle", () => {
    for (const drive of ["left", "right"] as const) {
      const s = fileOf("2026-06-01T10:00:00.000Z", "clean", drive);
      for (const a of [importer, supplier, broker]) expect(canAnswerVehicleException(st, s, a), `${drive} ${a.org}`).toBe(drive === "right" && a.org === "mirqab");
    }
  });
});
