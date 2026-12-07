/**
 * Whether an act was done (audit CR3-003): a screen moves on only on success, and keeps what was typed otherwise. The
 * transport answers NOT_DONE for an act Sila didn't take (refused, or never reached it); anything else is its result.
 */
export const NOT_DONE: unique symbol = Symbol("not done");
export type Tried<T> = { ok: boolean; out?: T };
/** Not done, here: the rules refused it, or there is no way to Sila. */
export const notDone = <T,>(): Promise<Tried<T>> => Promise.resolve({ ok: false });
/** What the transport answered, as done or not. */
export const sent = <T,>(p: Promise<unknown>): Promise<Tried<T>> => p.then((r) => (r === NOT_DONE ? { ok: false } : { ok: true, out: r as T }));
