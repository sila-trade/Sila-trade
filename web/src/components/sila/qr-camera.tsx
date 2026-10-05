"use client";
import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { useTx } from "./bits";

/**
 * The device's camera, reading a QR code: the back camera on a phone, the frame decoded on the device (nothing leaves
 * it), and the code's text handed over once. Fills its parent; remount it to scan again.
 */
export function QrCamera({ onRead }: { onRead: (text: string) => void }) {
  const tx = useTx();
  const video = useRef<HTMLVideoElement>(null);
  const read = useRef(onRead);
  useEffect(() => { read.current = onRead; });
  const [state, setState] = useState<"starting" | "on" | "denied" | "none">("starting");

  useEffect(() => {
    let stopped = false, frame = 0, stream: MediaStream | undefined;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const tick = () => {
      if (stopped) return;
      const v = video.current;
      if (v && ctx && v.readyState >= 2 && v.videoWidth) {
        // a frame at most 640 wide is plenty for a code held up to the camera
        const scale = Math.min(1, 640 / v.videoWidth);
        canvas.width = Math.round(v.videoWidth * scale); canvas.height = Math.round(v.videoHeight * scale);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
        if (code?.data) { stopped = true; stream?.getTracks().forEach((t) => t.stop()); read.current(code.data); return; }
      }
      frame = requestAnimationFrame(tick);
    };
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setState("none"); return; }
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); }
      catch (e) { setState((e as Error).name === "NotAllowedError" ? "denied" : "none"); return; }
      if (stopped || !video.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      video.current.srcObject = stream;
      await video.current.play().catch(() => {});
      setState("on");
      frame = requestAnimationFrame(tick);
    })();
    return () => { stopped = true; cancelAnimationFrame(frame); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  return (
    <>
      <video ref={video} muted playsInline aria-label={tx("Camera", "الكاميرا")} className="absolute inset-0 size-full object-cover" />
      {state === "denied" && <span role="alert" className="absolute inset-x-8 top-1/2 -translate-y-1/2 rounded-xl bg-surface-solid/95 px-3 py-2 text-center text-[12.5px] text-bad">{tx("Sila may not use the camera. Allow it for this site in the browser's settings.", "لا يُسمح لصلة باستخدام الكاميرا. اسمح بها لهذا الموقع في إعدادات المتصفح.")}</span>}
      {state === "none" && <span role="alert" className="absolute inset-x-8 top-1/2 -translate-y-1/2 rounded-xl bg-surface-solid/95 px-3 py-2 text-center text-[12.5px] text-bad">{tx("No camera found on this device.", "لم يُعثر على كاميرا في هذا الجهاز.")}</span>}
    </>
  );
}
