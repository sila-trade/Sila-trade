import type { State } from "@core/types";

/** The requests as a company sees them: a link's code is its addressee's alone, sent to it by Sila's e-mail, so its
 * sender never holds it and can't act through the link as the party it went to (audit KSEC-06); the sender sees the
 * request, its state and its e-mail's. A bank's link stays with its sender too: a bank that hasn't joined the file hears
 * of it only from its customer, who sends it the link, never from Sila (actions.ts tell). */
export const linksFor = (st: Pick<State, "requests" | "orgs">, org: string): State["requests"] =>
  st.requests.map((r) => (r.to === org || (r.from === org && st.orgs[r.to]?.kind === "bank") ? r : { ...r, token: "", replaced: undefined }));
