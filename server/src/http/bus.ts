import type { Viewer } from "../core/projection";

// Who hears that something changed (server-sent events). In-process for one instance; with more than one, the same
// interface sits on Postgres LISTEN/NOTIFY (docs/architecture/ARCHITECTURE.md §12).

export type Change = { orgs: string[]; shipments: string[] };
type Sub = { viewer: Viewer; send: (e: Change) => void };

export class Bus {
  private subs = new Set<Sub>();
  private mailer: (() => void) | null = null;

  subscribe(viewer: Viewer, send: (e: Change) => void) {
    const s = { viewer, send };
    this.subs.add(s);
    return () => { this.subs.delete(s); };
  }

  publish(e: Change) {
    for (const s of this.subs) if (hears(s.viewer, e)) { try { s.send(e); } catch { this.subs.delete(s); } }
  }

  onMail(f: () => void) { this.mailer = f; }
  wakeMailer() { this.mailer?.(); }
  get size() { return this.subs.size; }
}

function hears(v: Viewer, e: Change) {
  if (v.kind === "link") return e.shipments.includes(v.shipment);
  if (v.ws === "admin" || e.orgs.includes("*") || e.orgs.includes(v.org)) return true;
  // customs and the agencies see shared files: a shared file's change names customs
  return (v.ws === "customs" || v.ws === "agency") && e.orgs.includes("kgac");
}
