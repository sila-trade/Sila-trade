import type { Pool } from "pg";
import { destroyOldKeys } from "../auth/yearly";

// How long Sila keeps what (OD-73, the owner's answer of 6 December; counsel to confirm the periods against the
// Commercial Law, Decree-Law 68/1980 Art. 32, and the AML Law 106/2013 Art. 11): trade records 10 years after the file
// closes; personal data in the command log and signature metadata 5 years, then erased by destroying its key; the
// e-mails Sila wrote 12 months; suggestions sent from Sila's screens 5 years. The privacy notice says the same
// (docs/compliance/isms/privacy.md). Run with the other sweeps.

export const KEPT = { mailMonths: 12, personalYears: 5, tradeYears: 10, suggestionYears: 5 } as const;

/** What is past its period, gone: the e-mails Sila wrote, the suggestions, and the years' keys. */
export async function sweepRetention(pool: Pool): Promise<{ mails: number; suggestions: number; keys: string[] }> {
  const mails = (await pool.query("delete from mails where at < now() - make_interval(months => $1)", [KEPT.mailMonths])).rowCount ?? 0;
  const suggestions = (await pool.query("delete from suggestions where at < now() - make_interval(years => $1)", [KEPT.suggestionYears])).rowCount ?? 0;
  // personal data in the command log and signatures: each year's key destroyed once it is past its five years
  const keys = await destroyOldKeys(pool);
  return { mails, suggestions, keys };
}
