import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { batchMail, queueWorkflowMails } from "../../../src/mail/burst";
import { freshDb } from "../../db";

// UI audit: mail/burst.ts holds an e-mail whose subject went to the same address in the last 30 minutes ("same"),
// before it looks whether that address has an e-mail about the file still waiting to go (`joins`). A file's dates
// moved, then moved back a minute later: the first ("shipped 4 Dec, not 8 Dec") goes; the one that puts it right
// ("ships 8 Dec, not 4 Dec") has the same subject, "New dates · SF-26-0409", and is held for good, though the first
// was still waiting in its batch. Seen on the stand for the broker and the supplier (outbox rows 17, 19 sent; 23, 25,
// 34, 36 held "same").

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); batchMail({ quiet: 5, max: 15 }); });
afterAll(async () => { batchMail({ quiet: 0, max: 15 }); await close(); });

const mail = async (id: string, body: string) => {
  const data = { at: new Date().toISOString(), id, to: "mirqab", kind: "update", email: "broker@example.com", person: "p-khalid", shipment: "SF-26-0409",
    href: "/broker/file/?id=SF-26-0409", subject: { en: "New dates · SF-26-0409", ar: "مواعيد جديدة · SF-26-0409" }, body: { en: body, ar: body } };
  await pool.query("insert into mails (id, data, to_org, shipment, at) values ($1, $2, 'mirqab', 'SF-26-0409', now())", [id, data]);
  await queueWorkflowMails(pool as never, [id], "org:sahara");
};

describe("a date moved and moved back within minutes", () => {
  it("leaves the correction on its way to the broker, not held", async () => {
    await mail("ML-AUDIT-1", "By Sahara Building Materials: shipped 4 Dec, not 8 Dec");
    await mail("ML-AUDIT-2", "By Sahara Building Materials: ships 8 Dec, not 4 Dec");
    const rows = (await pool.query<{ ref: string; status: string; held: string | null }>("select ref, status, payload->>'held' as held from outbox where kind = 'mail' order by id")).rows;
    expect(rows.find((r) => r.ref === "ML-AUDIT-1")?.status).toBe("pending");
    // the correction joins the e-mail still waiting (or replaces it): it is not held
    expect(rows.find((r) => r.ref === "ML-AUDIT-2"), JSON.stringify(rows)).toMatchObject({ status: "pending" });
  });
});
