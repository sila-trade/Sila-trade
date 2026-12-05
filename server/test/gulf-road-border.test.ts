import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { POSTS, postTakes } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Goods trucked from the UAE, Qatar, Oman or Bahrain (audit ASG-08): the truck reaches Kuwait through Saudi Arabia, so
// it comes in at Nuwaiseeb or Salmi, where the declaration of the GCC first point of entry is asked; never at Abdali,
// the Iraqi border, which Sila used to take for them, dropping that declaration from the checklist.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

const open = (post: string, country: string, from?: string) => COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country, ...(from ? { from } : {}), post,
  exporter: "ningbo", currency: "USD", incoterm: `DAP ${POSTS[post].name.en.split(" ")[0]}`, codes: ["940330100000"], payment: "open", share: false } as never) as string;

describe("goods by road from another GCC State", () => {
  it("of Emirati or Omani origin, or shipped from the UAE: refused at Abdali", () => {
    expect(() => open("abdali", "OM")).toThrow(expect.objectContaining({ code: "post_border" }));
    expect(() => open("abdali", "CN", "AE")).toThrow(expect.objectContaining({ code: "post_border" }));
    expect(() => open("abdali", "QA")).toThrow(expect.objectContaining({ code: "post_border" }));
    expect(() => open("abdali", "BH")).toThrow(expect.objectContaining({ code: "post_border" }));
  });

  it("at Nuwaiseeb: opens, asking the declaration of the first point of entry", () => {
    const id = open("nuwaiseeb", "CN", "AE");
    expect(st.shipments.find((s) => s.id === id)!.checklist.map((i) => i.type)).toContain("ENTRYDECL");
  });

  it("from Iraq, still at Abdali only; from a country Kuwait has no border with, any land post", () => {
    expect(postTakes(POSTS.abdali, "IQ")).toBe(true);
    expect(postTakes(POSTS.salmi, "IQ")).toBe(false);
    expect(postTakes(POSTS.abdali, "TR")).toBe(true);
    expect(postTakes(POSTS.salmi, "AE")).toBe(true);
  });

  it("moving a file from the UAE to Abdali afterwards: refused too", () => {
    const id = open("nuwaiseeb", "CN", "AE");
    expect(() => COMMANDS.setCarriage(st, { org: "gulf", person: "p-fatima" }, id, { post: "abdali" } as never)).toThrow(expect.objectContaining({ code: "post_border" }));
  });
});
