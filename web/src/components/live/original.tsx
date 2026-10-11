"use client";
import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { linkToken } from "@/lib/live/api";

type Shown = { kind: "pages"; urls: string[] } | { kind: "none" };

/**
 * A document as its sender uploaded it, page by page: the same pages the filing package's PDF carries (a PDF's own
 * pages, or the photo), fetched with the session or the link. A file that can't be shown leaves `fallback` in its place.
 */
export function Original({ sha256, fallback }: { sha256: string; fallback: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<Shown | null>(null);

  useEffect(() => {
    let gone = false;
    const urls: string[] = [];
    (async () => {
      const link = linkToken();
      const res = await fetch(`/api/blobs/${sha256}`, { credentials: "same-origin", headers: link ? { "x-sila-link": link } : {} });
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      if (blob.type.startsWith("image/")) { urls.push(URL.createObjectURL(blob)); if (!gone) setShown({ kind: "pages", urls: [...urls] }); return; }
      if (blob.type !== "application/pdf") throw new Error(blob.type);
      // the build for browsers of the last few years (the current one needs features only the newest have)
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
      // no WebAssembly: the app's content policy runs none (pdf.js decodes in script instead)
      const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), useWasm: false });
      const pdf = await task.promise;
      // drawn at the width it is shown at, sharp on the screen's own pixels
      const width = Math.max(320, box.current?.clientWidth ?? 794) * Math.min(window.devicePixelRatio || 1, 2);
      for (let n = 1; n <= pdf.numPages && !gone; n++) {
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const png = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/png"));
        if (png) urls.push(URL.createObjectURL(png));
      }
      void task.destroy();
      if (!gone) setShown({ kind: "pages", urls: [...urls] });
    })().catch(() => { if (!gone) setShown({ kind: "none" }); });
    return () => { gone = true; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [sha256]);

  if (shown?.kind === "none") return <>{fallback}</>;
  return (
    <div ref={box} className="space-y-3">
      {!shown && <div className="grid h-64 place-items-center bg-white shadow-[0_20px_60px_-30px_rgb(6_18_42/0.4)]"><LoaderCircle className="size-5 animate-spin text-faint" /></div>}
      {shown?.kind === "pages" && shown.urls.map((u, i) => <img key={i} src={u} alt="" className="block w-full bg-white shadow-[0_20px_60px_-30px_rgb(6_18_42/0.4)]" />)}
    </div>
  );
}
