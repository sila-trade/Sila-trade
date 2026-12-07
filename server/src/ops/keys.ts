import type { Pool } from "pg";
import { opensFileKey } from "../core/blobs";
import { tokensHeld } from "../core/sealed";
import { yearKeysHeld } from "../auth/yearly";

// Before Sila reads its rows at start: do the keys it was given open what it keeps? A new APP_SECRET (a service made
// again from its blueprint, a move to another host, a rotation after an incident) without the earlier one beside it
// leaves every request link, and every file whose key was derived from it, unreadable: the first row read used to stop
// the server, again at every restart, with nothing saying why (audit ARC-01). Now it is said once, plainly, and nothing
// is changed. docs/build/MOVING-SERVERS.md says what to keep when the service moves.

export type KeysReport = { files: { sample: number; lost: number }; links: { sample: number; lost: number; previousOnly: number }; years: { sample: number; lost: number; previousOnly: number }; wrongKey: boolean };

export async function keysHold(pool: Pool): Promise<KeysReport> {
  const rows = (await pool.query<{ key: string }>("select key from blobs where storage = 'pg-aes' and key is not null order by created_at desc limit 200")).rows;
  const files = { sample: rows.length, lost: rows.filter((r) => !opensFileKey(r.key)).length };
  const t = await tokensHeld(pool);
  const links = { sample: t.sample, lost: t.lost, previousOnly: t.previousOnly };
  // the year keys the command log and the signatures are sealed under (auth/yearly.ts; audit SC-01)
  const years = await yearKeysHeld(pool);
  // a wrong key opens none of what it is asked to: every file sampled, every link sampled, or every year key, refused
  const wrongKey = (files.sample > 0 && files.lost === files.sample) || (links.sample > 0 && links.lost === links.sample) || (years.sample > 0 && years.lost === years.sample);
  return { files, links, years, wrongKey };
}

/** What the start log says, in plain words, when the keys don't open what Sila keeps. */
export function keysMessage(r: KeysReport): string {
  const what = [r.files.lost && `${r.files.lost} of ${r.files.sample} documents checked`, r.links.lost && `${r.links.lost} of ${r.links.sample} request links checked`, r.years.lost && `${r.years.lost} of ${r.years.sample} year keys`].filter(Boolean).join(" and ");
  return [
    `Sila can't open ${what} with the keys it was given: APP_SECRET (or FILES_KEY) is not the one they were locked with.`,
    "Nothing was changed. Put the earlier value back, or give it as APP_SECRET_PREVIOUS (FILES_KEY_PREVIOUS for FILES_KEY), and start again.",
    "See docs/build/MOVING-SERVERS.md.",
  ].join("\n");
}
