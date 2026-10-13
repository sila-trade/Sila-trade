"use client";
import { useMemo } from "react";
import qrcode from "qrcode-generator";
import { cx } from "./ui";

/** A real, scannable QR code (error correction M), drawn as one SVG path. */
export function Qr({ text, className, label }: { text: string; className?: string; label?: string }) {
  const { n, d } = useMemo(() => {
    const q = qrcode(0, "M");
    q.addData(text);
    q.make();
    const n = q.getModuleCount();
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    return { n, d };
  }, [text]);
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} className={cx("text-navy-800", className)} shapeRendering="crispEdges" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect x={-2} y={-2} width={n + 4} height={n + 4} fill="#fff" />
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** Where a printed code leads: the public verify page for that fingerprint or reference. */
export const verifyUrl = (value: string) => `${typeof window !== "undefined" ? window.location.origin : ""}/verify/?q=${encodeURIComponent(value)}`;
/** Where this deployment verifies documents, as a reader types it: its own host. */
export const verifyHost = () => `${typeof window !== "undefined" ? window.location.host : ""}/verify`;
