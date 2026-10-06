import type { Pool } from "pg";
import type { Config } from "../config";
import { execute, parseArgs, type Caller } from "../core/execute";
import { furnishSimulation } from "./papers";
import { saveStartingPoint, SIMULATION } from "./starting-points";

// The workflow simulation, in a sandbox (docs/adr/0017): the imaginary parties that work in a workspace of their own,
// one person each, with the papers they registered with, and nothing else. No files or documents: Sila's admin opens each party's seat and works the
// files through. Suppliers, forwarders, lines, agents and banks come in through the files' request links, as they do
// in production. The parties are made through the commands production uses (a company registering, Sila adding the
// heads at customs and the agencies), marked as the simulation's (core/world.ts); once they are in, the state is saved
// as the simulation's start.

const COMPANIES = [
  { kind: "trading", name: "Al-Sanabel Foodstuff Co.", cr: "CR 445120", city: "Shuwaikh Industrial", email: "info@alsanabel.example", licence: "IL-2026-310455",
    person: { name: "Abdulaziz Al-Roumi", role: "General manager", email: "abdulaziz@alsanabel.example" } },
  { kind: "broker", name: "Ras Salmiya Customs Clearance", cr: "CR 512944", city: "Shuwaikh", email: "office@rassalmiya.example", licence: "CB-2026-0612",
    person: { name: "Hamad Al-Shatti", role: "Licensed broker", email: "hamad@rassalmiya.example" } },
] as const;

const HEADS = [
  { org: "kgac", name: "Saad Al-Azmi", email: "s.alazmi@customs.example", title: "Head of Shuwaikh Port customs", post: "shuwaikh" },
  { org: "kgac", name: "Khaled Al-Dosari", email: "k.aldosari@customs.example", title: "Head of Shuaiba Port customs", post: "shuaiba" },
  { org: "kgac", name: "Mishari Al-Kandari", email: "m.alkandari@customs.example", title: "Head of airport cargo customs", post: "airport" },
  { org: "kgac", name: "Nasser Al-Ajmi", email: "n.alajmi@customs.example", title: "Head of Nuwaiseeb border customs", post: "nuwaiseeb" },
  { org: "kgac", name: "Noura Al-Mutairi", email: "n.almutairi@customs.example", title: "Risk analyst, pre-arrival desk" },
  { org: "pafn", name: "Yousef Al-Hajri", email: "y.alhajri@pafn.example", title: "Imported food control" },
  { org: "pai", name: "Hessa Al-Rashidi", email: "h.alrashidi@pai.example", title: "KUCAS conformity" },
] as const;

/** The parties in, where they aren't yet (by e-mail), then the state saved as the simulation's start. */
export async function startSimulation(pool: Pool, config: Config) {
  const admin = (await pool.query<{ id: string }>(
    `select p.id from people p join orgs o on o.id = p.org where o.data->>'kind' = 'operator' and (p.data->>'admin')::boolean is true and p.user_id is not null and not p."left" order by p.id limit 1`)).rows[0];
  if (!admin) throw new Error("no Sila admin yet: create one first (npm run admin:create)");
  const here = new Set((await pool.query<{ email: string }>("select lower(data->>'email') as email from people where not \"left\"")).rows.map((r) => r.email));
  const run = async (caller: Caller, name: string, args: unknown[], key: string) => {
    const parsed = parseArgs(name, args, caller);
    return (await execute(pool, caller, parsed.name, parsed.args, `simulation:${key}`, { publicUrl: config.PUBLIC_URL })).result;
  };
  const added: string[] = [];
  const system: Caller = { kind: "system", actor: { org: "sila", person: "system" } };
  for (const c of COMPANIES) {
    if (here.has(c.person.email)) continue;
    await run(system, "registerCompany", [{ kind: c.kind, name: c.name, cr: c.cr, city: c.city, email: c.email, licence: c.licence, person: { ...c.person } }, undefined, true], c.person.email);
    added.push(`${c.person.name} (${c.name})`);
  }
  // Sila adds the heads at customs and the agencies, as its admin does from Organisations
  const sila: Caller = { kind: "system", actor: { org: "sila", person: admin.id } };
  for (const h of HEADS) {
    if (here.has(h.email)) continue;
    await run(sila, "addPersonAt", [h.org, { name: h.name, email: h.email, title: h.title, ...("post" in h ? { post: h.post } : {}) }, true], h.email);
    added.push(`${h.name} (${h.org})`);
  }
  // the papers each gave registering: made up for the simulation, and on their accounts from the start
  added.push(...await furnishSimulation(pool));
  // their invitations go nowhere: the imaginary parties have no mailbox, and Sila's admin opens their seats instead
  const emails = [...COMPANIES.map((c) => c.person.email), ...HEADS.map((h) => h.email)];
  await pool.query("delete from outbox where kind = 'account' and lower(payload->>'to') = any($1)", [emails]);
  await pool.query("delete from auth_tokens where purpose = 'invite' and email = any($1)", [emails]);
  const start = await saveStartingPoint(pool, SIMULATION, "Sila");
  return { added, start };
}
