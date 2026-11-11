"use client";
import { BlockHeader, wordsOf } from "./page-block";
import type { PageBlock } from "@/lib/sila/page";
import { CircleCheck } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { askedOfImporter, isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, CardHeader } from "../ui";
import { useTx, useSay } from "./bits";
import { askedByWords, askedOnWords } from "@/lib/sila/bank-words";
import { creditTermsCard } from "@/lib/sila/file-page";

const shortOf = (me: Me, id?: string) => (id ? me.st.orgs[id]?.short : undefined);

/**
 * The credit the importer asks its bank for, as the file states it: what the applicant writes on its bank's form and
 * the bank keys in. Until the credit is in.
 */
export function CreditTerms({ s, me, block }: { s: Shipment; me: Me; block?: PageBlock }) {
  const { L } = useT();
  // (the card as the page model has it: file-page.ts creditTermsCard)
  const c = creditTermsCard(me.st, s, me.org.id);
  if (!c) return null;
  const rows = c.rows;
  return (
    <Card className="mt-6">
      {(() => { const w = wordsOf(block, { title: c.title, line: c.sub }); return <BlockHeader title={w.title} sub={w.line} />; })()}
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
