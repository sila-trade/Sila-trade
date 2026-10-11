"use client";

// A page opened before a deploy keeps the old screens until it loads again (a phone keeps a tab for days). The server
// names the web build it serves (/api/health); once that changes, the page loads again as soon as nothing is open on
// it (no form, no dialog), and a link opens as a full load, so no one works on screens Sila no longer serves.

const EVERY = 2 * 60_000;
let mine: string | undefined;
let newer = false;
let started = false;

const busy = () => {
  const a = document.activeElement;
  return !!document.querySelector('[role="dialog"]') || (a instanceof HTMLElement && (a.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(a.tagName)));
};

async function check() {
  if (document.visibilityState !== "visible") return;
  if (!newer) {
    try {
      const web = ((await (await fetch("/api/health", { cache: "no-store" })).json()) as { web?: string }).web;
      if (!web) return;
      if (mine === undefined) mine = web;
      else if (web !== mine) newer = true;
    } catch {
      // asleep or offline: the next check asks again
      return;
    }
  }
  if (newer && !busy()) location.reload();
}

export function reloadOnNewBuild() {
  if (started || typeof window === "undefined") return;
  started = true;
  void check();
  setInterval(() => void check(), EVERY);
  document.addEventListener("visibilitychange", () => void check());
  document.addEventListener("click", (e) => {
    if (!newer || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
    e.preventDefault();
    location.assign(a.href);
  }, true);
}
