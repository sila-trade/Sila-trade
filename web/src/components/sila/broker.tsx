"use client";
import type { Bi } from "@/lib/i18n";
import { DOC } from "@/lib/sila/catalog";
import { isActionable, isOpen, stage } from "@/lib/sila/engine";
import type { Shipment, State } from "@/lib/sila/types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The broker's next step on a file, in plain words (shown on the desk cards). */
export function nextStep(s: Shipment, st: State, me: string): { text: Bi; tone: "neutral" | "warn" | "bad" | "ok" | "mark" } {
  const k = stage(s);
  const d = s.declaration;
  if (k === "released") return { text: b("Released · closed", "أُفرج عنه · مغلق"), tone: "neutral" };
  if (k === "declared") return d.state === "audited" ? { text: b("Record the release", "سجّل الإفراج"), tone: "mark" } : { text: b(`Filed ${d.tempNo ?? ""} · waiting for the audit`, `مقدّم ${d.tempNo ?? ""} · بانتظار التدقيق`), tone: "mark" };
  if (k === "ready") {
    if (d.state === "draft") return { text: b("Approve the declaration", "اعتمد البيان"), tone: "ok" };
    if (d.state === "approved") return { text: b("Key into MicroClear, record the number", "أدخله في مايكروكلير وسجّل الرقم"), tone: "ok" };
    return { text: b("Prepare the declaration", "أعدّ البيان"), tone: "ok" };
  }
  if (k === "problems") {
    const it = s.checklist.find((i) => i.state === "needs_correction");
    const who = it ? st.orgs[it.owner]?.short : undefined;
    return { text: it ? b(`${DOC[it.type].short.en} to fix · ${who?.en ?? ""}`, `${DOC[it.type].short.ar} للتصحيح · ${who?.ar ?? ""}`) : b("A check failed", "تحقق غير ناجح"), tone: "bad" };
  }
  const now = Date.now();
  const mine = s.checklist.filter((i) => i.owner === me && isActionable(i, s, now));
  const others = s.checklist.filter((i) => i.owner !== me && isOpen(i));
  if (mine.length && !others.length) return { text: b(`You owe: ${mine.map((i) => DOC[i.type].short.en).join(", ")}`, `عليك: ${mine.map((i) => DOC[i.type].short.ar).join("، ")}`), tone: "warn" };
  const owners = [...new Set(others.map((i) => i.owner))];
  const first = st.orgs[owners[0]]?.short;
  const n = others.length, more = owners.length - 1;
  const docsAr = n === 1 ? "مستند واحد" : n === 2 ? "مستندين" : n <= 10 ? `${n} مستندات` : `${n} مستنداً`;
  const moreAr = more === 0 ? "" : more === 1 ? " وطرف آخر" : more === 2 ? " وطرفين آخرين" : ` و${more} أطراف أخرى`;
  return {
    text: b(`Waiting for ${n} document${n === 1 ? "" : "s"} from ${first?.en ?? ""}${more ? ` and ${more} other${more === 1 ? "" : "s"}` : ""}`, `بانتظار ${docsAr} من ${first?.ar ?? ""}${moreAr}`),
    tone: "neutral",
  };
}

/** The broker's client files (files where this brokerage is the broker). */
export const brokerFiles = (st: State, broker: string) => st.shipments.filter((s) => s.broker === broker);
