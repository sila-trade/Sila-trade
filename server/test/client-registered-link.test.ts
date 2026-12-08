import { describe, expect, it } from "vitest";
import { EVENTS } from "@core/workflow/events";

// UI audit: when an importer a brokerage invited registers on Sila, the brokerage is told (notice and e-mail
// "registered", workflow/events.ts "company.registered") with the link "/broker/clients/" and no client named. The
// client page (app/broker/clients/page.tsx) with no ?id= sends the reader back to the desk: the e-mail's "Open Sila"
// lands on the desk, not on the client whose appointment now waits (seen on the stand: /broker/clients/ → /broker/).

describe("the brokerage told its invited client registered", () => {
  it("is linked to that client's page", () => {
    const st = { mandates: [{ id: "MD-1", importer: "newco", broker: "mirqab", state: "pending" }] } as never;
    const out = EVENTS["company.registered"](st, { org: "newco", name: "New Co Trading" });
    expect(out).toHaveLength(1);
    expect(out[0].href).toBe("/broker/clients/?id=newco");
  });
});
