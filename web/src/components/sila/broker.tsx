"use client";
import { type Bi, arDocsOf, arN } from "@/lib/i18n";
import { docOn } from "@/lib/sila/catalog";
import { isActionable, isOpen, stage } from "@/lib/sila/engine";
import { docsWithBank } from "@/lib/sila/bank";
import type { Shipment, State } from "@/lib/sila/types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The broker's next step on a file, in plain words (shown on the desk cards). */
export function nextStep(s: Shipment, st: State, me: string): { text: Bi; tone: "neutral" | "warn" | "bad" | "ok" | "mark" } {
  const k = stage(s);
  const d = s.declaration;
  if (k === "declared") return d.release ? { text: b("Released by customs", "أفرجت الجمارك عن البضاعة"), tone: "ok" }
    : d.tempNo ? { text: b(`Filed · ${d.tempNo} · mark it released once customs releases it`, `قُدّم · ${d.tempNo} · سجّلوا الإفراج حين تفرج الجمارك عنه`), tone: "mark" }
    : { text: b("Approved · file it in the customs system and record its number", "معتمد · قدّموه في النظام الجمركي وسجّلوا رقمه"), tone: "mark" };
  if (k === "ready") {
    // paid for through the banks: approved once the importer's bank releases the documents to it
    const bank = docsWithBank(st, s);
    const bn = bank?.bank ? st.orgs[bank.bank]?.short : undefined;
    if (d.state === "draft" && bank) return { text: b(`Approve once ${bn?.en ?? "the bank"} releases the documents`, `يُعتمد بعد أن يُفرج ${bn?.ar ?? "البنك"} عن المستندات`), tone: "neutral" };
    if (d.state === "draft") return { text: b("Approve the declaration", "اعتمدوا البيان"), tone: "ok" };
    if (d.state === "approved") return { text: b("Key into the customs system, record the number", "أدخلوه في النظام الجمركي وسجّلوا الرقم"), tone: "ok" };
    return { text: b("Approve and sign the declaration", "اعتمدوا البيان ووقّعوه"), tone: "ok" };
  }
  // (held by a body's ban: that body lifts it, nothing on the file to fix)
  if (k === "held") return { text: b("Held: a body's ban covers the goods", "موقوفة: يشمل حظرُ جهةٍ البضاعة"), tone: "bad" };
  if (k === "problems") {
    const it = s.checklist.find((i) => i.state === "needs_correction");
    const who = it ? st.orgs[it.owner]?.short : undefined;
    return { text: it ? b(`${docOn(s, it.type, "short").en} to fix · ${who?.en ?? ""}`, `${docOn(s, it.type, "short").ar} للتصحيح · ${who?.ar ?? ""}`) : b("A check failed", "فحص لم ينجح"), tone: "bad" };
  }
  const now = Date.now();
  const mine = s.checklist.filter((i) => i.owner === me && isActionable(i, s, now));
  const others = s.checklist.filter((i) => i.owner !== me && isOpen(i));
  if (mine.length && !others.length) return { text: b(`You owe: ${mine.map((i) => docOn(s, i.type, "short").en).join(", ")}`, `عليكم: ${mine.map((i) => docOn(s, i.type, "short").ar).join("، ")}`), tone: "warn" };
  const owners = [...new Set(others.map((i) => i.owner))];
  const first = st.orgs[owners[0]]?.short;
  const n = others.length, more = owners.length - 1;
  const docsAr = arDocsOf(n);
  const moreAr = more === 0 ? "" : ` و${arN(more, ["طرف آخر", "طرفين آخرين", "أطراف أخرى", "طرفاً آخر"])}`;
  return {
    text: b(`Waiting for ${n} document${n === 1 ? "" : "s"} from ${first?.en ?? ""}${more ? ` and ${more} other${more === 1 ? "" : "s"}` : ""}`, `بانتظار ${docsAr} من ${first?.ar ?? ""}${moreAr}`),
    tone: "neutral",
  };
}

/** The broker's client files (files where this brokerage is the broker). */
export const brokerFiles = (st: State, broker: string) => st.shipments.filter((s) => s.broker === broker);
