import type { Pool } from "pg";
import { execute, systemCaller } from "../core/execute";

// Appointments named on a file before 29 October didn't record the file (Mandate.file), so an unsigned one stayed after
// its file was deleted or cancelled, asking the importer to sign for a broker it had no file with. The record of its
// naming gives the file: the importer named the broker as it opened the file, in the same moment. Each such appointment
// takes its file, and goes if the file has (actions.ts fileUnsigned), as an unsigned appointment goes with its file now.

const SYSTEM = systemCaller();

/** Unsigned appointments the importer named on a file, with no file recorded: each takes its file. Returns how many went. */
export async function fileOldUnsigned(pool: Pool): Promise<number> {
  const { rows } = await pool.query<{ id: string; importer: string; file: string | null }>(`
    select m.id, m.importer, (
      select substring(o.data->'what'->>'en' from '^Opened (SF-[0-9]+-[0-9]+)$')
      from audit a join audit o on o.org = a.org and o.data->'what'->>'en' like 'Opened SF-%' and abs(extract(epoch from o.at - a.at)) < 5
      where a.org = m.importer and a.data->'what'->>'en' like 'Added % as customs broker to appoint'
        and abs(extract(epoch from a.at - (m.data->>'from')::timestamptz)) < 5
      order by abs(extract(epoch from o.at - a.at)) limit 1) as file
    from mandates m where m.state = 'pending' and m.data->>'file' is null and m.data->>'invitedBy' is null`);
  let n = 0;
  for (const r of rows) if (r.file) n += Number((await execute(pool, SYSTEM, "fileUnsigned", [r.id, r.file, r.importer], `file-unsigned:${r.id}`)).result ?? 0);
  return n;
}
