import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { RegChange, State } from "@core/types";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { execute, parseArgs, type Caller } from "../src/core/execute";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import type { Getter } from "../src/lib/get";
import { checkSources, contentOf, lineDiff, pageLines, regulationFrom, regulationState, type RegulationCtx } from "../src/regulation/watch";
import { SOURCES, type Source } from "../src/regulation/sources";
import { freshDb } from "./db";

// The regulation watcher (ADR 0016): a page read into lines, its content found between its markers, compared with the
// last read; a change goes to Sila's reviewer through the rules, who says what it means for Sila's rules, signed.

let pool: Pool, close: () => Promise<void>;
const config = loadConfig();

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

const page = (rows: string[][], counter = 448282) => `<!doctype html><html><head><title>t</title><script>var x = "<td>no</td>";</script></head><body>
  <nav><a href="/">Home</a><a href="/c">التعاميم والتعليمات الجمركية</a></nav>
  <form action="/CustomAnnouncement/Search"><select><option>2025</option></select><button>بحث</button>
  <table><tr><th>موضوع المستند الجمركي</th><th>النوع</th><th>التاريخ</th><th>الرقم</th></tr>
  ${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("\n")}
  </table></form><div>النظام الجمركي</div><p>زوار الموقع</p><p>${counter}</p><footer>© 2017</footer></body></html>`;

describe("reading a source", () => {
  it("reads a page's content into lines, a table row to a line, without its menus, scripts and counters", () => {
    const lines = pageLines(page([["بشأن حظر تصدير نفايات ورق الكرتون", "تعليمات", "14/5/2025", "19"]]));
    expect(lines).toContain("موضوع المستند الجمركي · النوع · التاريخ · الرقم");
    expect(lines).toContain("بشأن حظر تصدير نفايات ورق الكرتون · تعليمات · 14/5/2025 · 19");
    expect(lines.some((l) => /no|448282|Home|2025$/.test(l) && !l.includes("·"))).toBe(false);
    const kgac = SOURCES.find((s) => s.id === "kgac-circulars")!;
    expect(contentOf(lines, kgac)).toEqual(["بشأن حظر تصدير نفايات ورق الكرتون · تعليمات · 14/5/2025 · 19"]);
    // a page that no longer has its markers changed its layout
    expect(contentOf(["something else"], kgac)).toBeNull();
    expect(pageLines("<p>Kuwait Ports Authority&rsquo;s fees &amp; charges&nbsp;&#x2014; 2026</p>")).toEqual(["Kuwait Ports Authority’s fees & charges — 2026"]);
  });
  it("compares two reads line by line, each line once", () => {
    expect(lineDiff(["a", "b", "b", "c"], ["b", "c", "d", "b", "b"])).toEqual({ added: ["d", "b"], removed: ["a"] });
    expect(lineDiff(["x", "y"], ["y", "x"])).toEqual({ added: [], removed: [] });
  });
});

describe("watching the sources", () => {
  const pages: Record<string, { status: number; body: string }> = {};
  const get: Getter = async (url) => {
    const id = url.split("/").pop()!;
    const p = pages[id];
    if (!p) throw new Error(`nothing at ${url}`);
    return { status: p.status, body: Buffer.from(p.body), type: "text/html", url };
  };
  const src: Source = { ...SOURCES.find((s) => s.id === "kgac-circulars")! };
  const pdf: Source = { id: "kgac-guide", publisher: src.publisher, title: { en: "Unified guide for customs procedures", ar: "الدليل الموحد للإجراءات الجمركية" }, url: "https://example.gov.kw/guide.pdf", rules: ["M-AWB"], kind: "file" };
  const ctx: RegulationCtx = { everyHours: 168, sources: [src, pdf], get, urlOf: (s) => `http://mirror.test/${s.id}` };
  const quiet = { info: () => {}, warn: () => {} };
  const rows = [["بشأن حظر تصدير نفايات ورق الكرتون", "تعليمات", "14/5/2025", "19"], ["بشأن تحديد تعرفة أتعاب عمليات التخليص الجمركي", "تعليمات", "28/4/2025", "16"]];
  const admin: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "admin", actor: { org: "sila", person: "p-mariam" } };
  const changes = async () => (await pool.query<{ data: RegChange }>("select data from reg_changes order by at desc")).rows.map((r) => r.data);

  it("is off unless set, and reads each source a week apart unless told otherwise", () => {
    expect(regulationFrom(config)).toBeNull();
    const on = regulationFrom({ ...config, REGULATION_WATCH: "on", REGULATION_MIRROR: "http://mirror.test/" })!;
    expect(on.everyHours).toBe(168);
    expect(on.urlOf(SOURCES[0])).toBe(`http://mirror.test/${SOURCES[0].id}`);
    expect(regulationFrom({ ...config, REGULATION_WATCH: "on", REGULATION_WATCH_EVERY_HOURS: 24 })!.urlOf(SOURCES[0])).toBe(SOURCES[0].url);
    // KGAC's site answers only from Kuwait: from a server elsewhere it waits, rather than failing every week
    expect([...on.waiting!]).toEqual([]);
    expect([...regulationFrom({ ...config, REGULATION_WATCH: "on", REGULATION_MIRROR: undefined })!.waiting!]).toEqual(["kgac-circulars"]);
    expect([...regulationFrom({ ...config, REGULATION_WATCH: "on", REGULATION_MIRROR: undefined, HOST_COUNTRY: "KW" })!.waiting!]).toEqual([]);
  });

  it("leaves a source this server can't reach from where it runs, and says so instead of an error", async () => {
    const asked: string[] = [];
    const abroad: RegulationCtx = { everyHours: 168, sources: SOURCES, urlOf: (s) => s.url, waiting: new Set(["kgac-circulars"]), get: async (url) => { asked.push(url); return { status: 500, url, type: "text/html", body: Buffer.from("") }; } };
    await checkSources(pool, abroad, quiet, true);
    expect(asked.some((u) => u.includes("customs.gov.kw"))).toBe(false);
  });

  it("takes the first read as the baseline, and raises nothing while the content stays the same", async () => {
    pages["kgac-circulars"] = { status: 200, body: page(rows) };
    pages["kgac-guide"] = { status: 200, body: "%PDF-1.7 guide v1" };
    expect(await checkSources(pool, ctx, quiet)).toEqual({ changed: [], failed: [], first: ["kgac-circulars", "kgac-guide"] });
    // not due again for a week
    expect(await checkSources(pool, ctx, quiet)).toEqual({ changed: [], failed: [], first: [] });
    // a visitor counter or a menu changing is not a change
    pages["kgac-circulars"] = { status: 200, body: page(rows, 448300).replace("Home", "Start") };
    expect(await checkSources(pool, ctx, quiet, true)).toEqual({ changed: [], failed: [], first: [] });
    expect(await changes()).toEqual([]);
  });

  it("raises a change with what the page says now and no longer says, for Sila's reviewer", async () => {
    pages["kgac-circulars"] = { status: 200, body: page([["بشأن الربط الالكتروني مع الصندوق الوطني", "تعليمات", "2/10/2026", "33"], rows[1]]) };
    pages["kgac-guide"] = { status: 200, body: "%PDF-1.7 guide v2" };
    const r = await checkSources(pool, ctx, quiet, true);
    expect(r.changed.sort()).toEqual(["kgac-circulars", "kgac-guide"]);
    const [circ, guide] = [...(await changes())].sort((a, b) => a.source.localeCompare(b.source));
    expect(circ).toMatchObject({ source: "kgac-circulars", state: "open", rules: src.rules, url: src.url,
      added: ["بشأن الربط الالكتروني مع الصندوق الوطني · تعليمات · 2/10/2026 · 33"], removed: ["بشأن حظر تصدير نفايات ورق الكرتون · تعليمات · 14/5/2025 · 19"] });
    expect(guide).toMatchObject({ source: "kgac-guide", file: true, added: [], removed: [] });
    // Sila's admin hears of it; nobody else sees it
    const sila = await projection(pool, { kind: "seat", ws: "admin", org: "sila", person: "p-mariam" });
    expect(sila.notices.some((n) => /Customs circulars and instructions changed/.test(n.title.en))).toBe(true);
    expect(sila.regChanges?.length).toBe(2);
    expect(sila.regulation?.sources.find((s) => s.id === "kgac-circulars")?.changed).toBeTruthy();
    const trader = await projection(pool, { kind: "seat", ws: "trade", org: "gulf", person: "p-fatima" });
    expect([trader.regChanges, trader.regulation]).toEqual([undefined, undefined]);
  });

  it("keeps the last good read when a source fails, says why, and says when a page's layout changed", async () => {
    pages["kgac-circulars"] = { status: 503, body: "" };
    pages["kgac-guide"] = { status: 200, body: "%PDF-1.7 guide v2" };
    expect((await checkSources(pool, ctx, quiet, true)).failed).toEqual(["kgac-circulars"]);
    let st = await regulationState(pool, ctx.sources, 168);
    expect(st.sources.find((s) => s.id === "kgac-circulars")?.error).toMatch(/503/);
    pages["kgac-circulars"] = { status: 200, body: "<p>A new design</p>" };
    expect((await checkSources(pool, ctx, quiet, true)).failed).toEqual(["kgac-circulars"]);
    st = await regulationState(pool, ctx.sources, 168);
    expect(st.sources.find((s) => s.id === "kgac-circulars")?.error).toMatch(/layout changed/);
    // back as it was: no change raised, the error cleared
    pages["kgac-circulars"] = { status: 200, body: page([["بشأن الربط الالكتروني مع الصندوق الوطني", "تعليمات", "2/10/2026", "33"], rows[1]]) };
    expect(await checkSources(pool, ctx, quiet, true)).toEqual({ changed: [], failed: [], first: [] });
    expect((await regulationState(pool, ctx.sources, 168)).sources.every((s) => !s.error)).toBe(true);
    expect((await changes()).length).toBe(2);
  });

  it("is decided by Sila's reviewer, with a reason and the rules changed for it", async () => {
    const [c] = (await changes()).filter((x) => x.source === "kgac-circulars");
    // not by anyone else, not without a reason, not with rules that don't exist
    await expect(execute(pool, { ...admin, ws: "trade", actor: { org: "gulf", person: "p-fatima" } }, "decideRegChange", [c.id, "no_change", "not ours"], "r1")).rejects.toMatchObject({ status: 409, refused: "not_sila" });
    expect(() => parseArgs("decideRegChange", [c.id, "no_change", " "], admin)).toThrow();
    await expect(execute(pool, admin, "decideRegChange", [c.id, "no_change", " "], "r2")).rejects.toMatchObject({ status: 409, refused: "no_reason" });
    await expect(execute(pool, admin, "decideRegChange", [c.id, "rules_changed", "new circular", ["NOT-A-RULE"]], "r3")).rejects.toMatchObject({ status: 409, refused: "no_rules_named" });
    expect((await changes()).find((x) => x.id === c.id)?.state).toBe("open");
    await execute(pool, admin, "decideRegChange", [c.id, "rules_changed", "Circular 33 changes when the delivery order is due; the rule now names it", ["M-DO"]], "r4");
    const done = (await changes()).find((x) => x.id === c.id)!;
    expect(done).toMatchObject({ state: "rules_changed", decided: { by: "p-mariam", rules: ["M-DO"], note: expect.stringMatching(/Circular 33/) } });
    // once decided, it stays as decided
    await expect(execute(pool, admin, "decideRegChange", [c.id, "no_change", "changed my mind"], "r5")).rejects.toMatchObject({ status: 409, refused: "already_decided" });
    expect((await changes()).find((x) => x.id === c.id)?.state).toBe("rules_changed");
    // in the audit, and in the ledger
    const sila = await projection(pool, { kind: "seat", ws: "admin", org: "sila", person: "p-mariam" }) as State;
    expect(sila.audit.some((a) => /Reviewed the change to Customs circulars and instructions .*rules M-DO/.test(a.what.en))).toBe(true);
    expect((await pool.query("select 1 from ledger_events where cmd = 'decideRegChange'")).rowCount).toBe(1);
  });
});
