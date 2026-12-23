// Server tests never draw a screen. The browser's modules they load (its store, its live state, its sign-in) take React's
// hooks only to export their own, so "react" here is these stand-ins, whether the web's packages are installed or not:
// CI's server jobs install the server's alone, and release run 493's coverage job stopped at "Cannot find package
// 'react'" (act-not-kept.test.ts and client-timeout.test.ts load web/src/lib/sila/store.ts and live/state.ts).
export const useSyncExternalStore = <T>(_subscribe: unknown, get: () => T): T => get();
export const useMemo = <T>(make: () => T): T => make();
export const useEffect = (): void => {};
export default { useSyncExternalStore, useMemo, useEffect };
