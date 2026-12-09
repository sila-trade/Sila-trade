// PS strain probe on the PS stand only: two people (Fatima, Yousef at Gulf Horizon) moving one file's dates at once,
// 20 commands in parallel; then the database connections killed in the middle of a burst. Reports what each answered,
// the file's final dates and its history, and whether the server answers afterwards.
const { B, sql } = require("./ps-lib.cjs");
const PW = process.env.STAND_PASSWORD;
const sign = async (email) => {
  await sql("delete from rate_limits where key like 'testsignin:%'");
  const r = await fetch(`${B}/api/auth/test-sign-in`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: PW }) });
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
  const me = await (await fetch(`${B}/api/auth/me`, { headers: { cookie } })).json();
  return { cookie, csrf: me.csrf };
};
const cmd = (s, name, args, key) => fetch(`${B}/api/commands/${name}`, { method: "POST", headers: { "content-type": "application/json", cookie: s.cookie, "x-sila-csrf": s.csrf }, body: JSON.stringify({ args, key }) })
  .then(async (r) => [r.status, (await r.text()).slice(0, 160)]).catch((e) => ["ERR", String(e).slice(0, 120)]);
(async () => {
  const f = await sign("fatima@gulfhorizon.example.com"), y = await sign("yousef@gulfhorizon.example.com");
  const file = "SF-26-0412";
  const before = (await sql("select data->>'eta' eta, jsonb_array_length(coalesce(data->'events','[]'::jsonb)) ev from shipments where id=$1", [file]))[0];
  const days = Array.from({ length: 20 }, (_, i) => `2026-12-${String(10 + i).padStart(2, "0")}`);
  const t0 = Date.now();
  const res = await Promise.all(days.map((d, i) => cmd(i % 2 ? y : f, "updateDates", [file, undefined, d], `ps-strain-${Date.now()}-${i}`)));
  const after = (await sql("select data->>'eta' eta, jsonb_array_length(coalesce(data->'events','[]'::jsonb)) ev from shipments where id=$1", [file]))[0];
  const tally = {}; for (const [s, b] of res) tally[s + " " + (s === 200 ? "" : b.slice(0, 60))] = (tally[s + " " + (s === 200 ? "" : b.slice(0, 60))] ?? 0) + 1;
  console.log(JSON.stringify({ before, after, tally, ms: Date.now() - t0 }));
  // the database connections killed mid-burst
  const burst = Array.from({ length: 20 }, (_, i) => cmd(i % 2 ? y : f, "updateDates", [file, undefined, days[i]], `ps-kill-${Date.now()}-${i}`));
  await new Promise((r) => setTimeout(r, 30));
  const killed = await sql("select count(pg_terminate_backend(pid))::int n from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid() and usename = current_user");
  const res2 = await Promise.all(burst);
  const tally2 = {}; for (const [s, b] of res2) tally2[s + " " + (s === 200 ? "" : b.slice(0, 70))] = (tally2[s + " " + (s === 200 ? "" : b.slice(0, 70))] ?? 0) + 1;
  await new Promise((r) => setTimeout(r, 1500));
  const health = await fetch(`${B}/api/health`).then((r) => r.status).catch((e) => String(e));
  const again = await cmd(f, "updateDates", [file, undefined, "2026-12-31"], `ps-after-${Date.now()}`);
  const fin = (await sql("select data->>'eta' eta from shipments where id=$1", [file]))[0];
  console.log(JSON.stringify({ killed, tally2, health, again, fin }));
})().catch((e) => { console.error(e); process.exit(1); });
