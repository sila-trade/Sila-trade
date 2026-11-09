"use client";
import { CircleCheck } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { creditDetails } from "@/lib/sila/credit";
import { askedOfImporter, isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, CardHeader } from "../ui";
import { useTx, useSay } from "./bits";
import { askedByWords, askedOnWords, creditAskedByWords } from "@/lib/sila/bank-words";

const shortOf = (me: Me, id?: string) => (id ? me.st.orgs[id]?.short : undefined);

/**
 * The credit the importer asks its bank for, as the file states it: what the applicant writes on its bank's form and
 * the bank keys in. Until the credit is in.
 */
export function CreditTerms({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const lc = s.checklist.find((i) => i.type === "LC");
  if (s.payment !== "lc" || !lc || !isOpen(lc)) return null;
  const rows = creditDetails(me.st, s);
  if (!rows.length) return null;
  const bank = me.org.kind === "bank";
  return (
    <Card className="mt-6">
      <CardHeader title={bank ? say(creditAskedByWords(shortOf(me, s.importer) ?? { en: "the importer", ar: "المستورد" })) : tx("The credit you ask for", "الاعتماد الذي تطلبونه")}
        sub={bank ? tx("As the file states it, for your application.", "كما يذكره الملف، لطلب الاعتماد.") : tx("As the file states it, for your bank's application form.", "كما يذكره الملف، لنموذج طلب الاعتماد لدى بنككم.")} />
      <dl className="divide-y divide-line">
        {rows.map((r, i) => (
          <div key={i} className="grid gap-x-4 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[170px_1fr]">
            <dt className="text-[12.5px] text-muted">{L(r.k)}</dt>
            <dd className="text-[13.5px]">{L(r.v)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** The importer's side: the credit it asks for, and what its bank asked it for (each goes to the bank on upload). */
export function CreditRequest({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const asked = (s.bank ? askedOfImporter(s, s.bank) : []).sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)));
  return (
    <>
      <CreditTerms s={s} me={me} />
      {asked.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={say(askedByWords(shortOf(me, s.bank) ?? { en: "your bank", ar: "بنككم" }))} count={asked.filter(isOpen).length || undefined} />
          <ul className="divide-y divide-line">
            {asked.map((i) => {
              const d = i.doc ? me.st.docs[i.doc] : undefined;
              return (
                <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-3 text-[13.5px]">
                  <span className="min-w-0">
                    <span className="block font-medium">{L(docOn(s, i.type))}</span>
                    <span className="block text-[12px] text-muted">{isOpen(i) || !d
                      ? (i.askedAt ? say(askedOnWords(i.askedAt)) : tx("Asked", "مطلوب"))
                      : `${tx("Sent", "أُرسل")} ${fmtDate(d.at, lang)}${d.number ? ` · ${d.number}` : ""}`}</span>
                  </span>
                  {!isOpen(i) && <CircleCheck className="size-5 shrink-0 text-ok" />}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}
