"use client";
import { useState } from "react";
import { FileText, LoaderCircle } from "lucide-react";
import { linkToken } from "@/lib/live/api";
import { btn } from "../ui";

/** Open the file a document came in as (live mode): fetched with the session or the link, shown in a new tab. */
export function OpenFile({ sha256, label }: { sha256: string; label: string }) {
  const [busy, setBusy] = useState(false);
  const open = async () => {
    setBusy(true);
    const tab = window.open("", "_blank");
    try {
      const link = linkToken();
      const res = await fetch(`/api/blobs/${sha256}`, { credentials: "same-origin", headers: link ? { "x-sila-link": link } : {} });
      if (!res.ok) throw new Error(String(res.status));
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url; else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch { tab?.close(); }
    setBusy(false);
  };
  return <button onClick={() => void open()} disabled={busy} className={btn.secondary}>{busy ? <LoaderCircle className="size-4 animate-spin" /> : <FileText className="size-4" />}{label}</button>;
}
