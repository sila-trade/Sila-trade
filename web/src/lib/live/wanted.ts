// The files a page asked for by address or a desk looked up, which the state doesn't carry: the latest few, never every
// one of a sitting. The server takes at most 100 and refuses a query past 2,000 characters, then reads the desk with
// none of its filters (audit CR3-018). One dropped from the list is asked for again when its page opens again.

export const MAX_WANTED = 40;

/** A bounded, most-recent-last list of file ids; `dropped` hears each id that falls off its far end. */
export function wantedList(dropped: (id: string) => void = () => {}) {
  const ids = new Set<string>();
  return {
    has: (id: string) => ids.has(id),
    get size() { return ids.size; },
    ids: () => [...ids],
    clear: () => ids.clear(),
    add(id: string) {
      ids.delete(id); ids.add(id);
      for (const old of ids) { if (ids.size <= MAX_WANTED) break; ids.delete(old); dropped(old); }
    },
  };
}
