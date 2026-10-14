"use client";
import { useState } from "react";
import { CircleCheck, Plus } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { bankAsks, creditDetails, sellerInsures } from "@/lib/sila/credit";
import { isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { canAskImporter } from "@/lib/sila/policy";
import { askImporter } from "@/lib/sila/store";
import { seesDoc } from "@/lib/sila/view";
import type { DocType, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Modal } from "../ui";
import { useTx } from "./bits";
import { lowerFirst } from "@/lib/i18n";

const shortOf = (me: Me, id?: string) => (id ? me.st.orgs[id]?.short : undefined);

/**
 * The credit the importer asks its bank for, as the file states it: what the applicant writes on its bank's form and
 * the bank keys in. Until the credit is in.
 */
export function CreditTerms({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const lc = s.checklist.find((i) => i.type === "LC");
  if (s.payment !== "lc" || !lc || !isOpen(lc)) return null;
  const rows = creditDetails(me.st, s);
  if (!rows.length) return null;
  const bank = me.org.kind === "bank";
  const imp = L(shortOf(me, s.importer) ?? { en: "the importer", ar: "المستورد" });
  return (
    <Card className="mt-6">
      <CardHeader title={bank ? tx(`The credit ${imp} asks for`, `الاعتماد الذي تطلبه ${imp}`) : tx("The credit you ask for", "الاعتماد الذي تطلبونه")}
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

/**
 * The bank asks the importer for documents: only what fits the file (insurance where the buyer insures, the deal's own
 * papers), each with why; what the importer already sent, and who insures otherwise, said above the list.
 */
export function AskImporterButton({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<DocType[]>([]);
  if (!canAskImporter(me.st, s, me.actor)) return null;
  // already with the bank: asked and open, or a document of that kind it holds
  const holds = (t: DocType) => s.checklist.some((i) => i.askedBy === me.org.id && i.type === t && isOpen(i))
    || s.docs.some((id) => me.st.docs[id]?.type === t && seesDoc(me.st, s, me.org.id, id));
  const left = bankAsks(me.st, s).filter((x) => !holds(x.type));
  if (!left.length) return null;
  const imp = L(shortOf(me, s.importer) ?? { en: "the importer", ar: "المستورد" });
  // what the importer sent this bank so far, by kind
  const sent = [...new Set((s.releases ?? []).filter((r) => r.org === s.importer && r.to.includes(me.org.id)).flatMap((r) => r.docs)
    .map((id) => me.st.docs[id]?.type).filter((t): t is DocType => !!t))];
  const note = sellerInsures(me.st, s);
  const ask = () => { askImporter(me.actor, s.id, pick); setPick([]); setOpen(false); };
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Ask for documents", "اطلبوا مستندات")}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={tx(`Ask ${imp} for documents`, `اطلبوا مستندات من ${imp}`)}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!pick.length} onClick={ask} className={btn.primary}>{pick.length > 1 ? tx(`Ask for ${pick.length}`, `اطلبوا ${pick.length}`) : tx("Ask", "اطلبوا")}</button>
        </>}>
        <div className="mb-4 space-y-1.5 text-[13px] text-muted">
          {sent.length > 0 && <p>{tx(`Already with you: ${sent.map((t, i) => (i ? lowerFirst(docOn(s, t).en) : docOn(s, t).en)).join(", ")}.`, `لديكم بالفعل: ${sent.map((t) => docOn(s, t).ar).join("، ")}.`)}</p>}
          {note && <p>{L(note)}</p>}
          <p>{tx("None of these is required by law: ask only for what your bank's rules need. Each comes to you here as it is uploaded.", "لا يشترط القانون أياً منها: اطلبوا ما تحتاجه قواعد بنككم فقط. ويصلكم كل مستند هنا فور رفعه.")}</p>
        </div>
        <div className="space-y-3">
          {left.map((x) => (
            <label key={x.type} className="flex items-start gap-2.5">
              <input type="checkbox" className="mt-1" checked={pick.includes(x.type)} onChange={(e) => setPick(e.target.checked ? [...pick, x.type] : pick.filter((t) => t !== x.type))} />
              <span className="min-w-0">
                <span className="block text-[13.5px] font-medium">{L(docOn(s, x.type))}</span>
                <span className="block text-[12.5px] text-muted">{L(x.why)}</span>
              </span>
            </label>
          ))}
        </div>
      </Modal>
    </>
  );
}

/** The importer's side: the credit it asks for, and what its bank asked it for (each goes to the bank on upload). */
export function CreditRequest({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const asked = s.checklist.filter((i) => !!i.askedBy).sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)));
  const bank = L(shortOf(me, s.bank) ?? { en: "your bank", ar: "بنككم" });
  return (
    <>
      <CreditTerms s={s} me={me} />
      {asked.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={tx(`Asked by ${bank}`, `بطلب من ${bank}`)} count={asked.filter(isOpen).length || undefined} />
          <ul className="divide-y divide-line">
            {asked.map((i) => {
              const d = i.doc ? me.st.docs[i.doc] : undefined;
              return (
                <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-3 text-[13.5px]">
                  <span className="min-w-0">
                    <span className="block font-medium">{L(docOn(s, i.type))}</span>
                    <span className="block text-[12px] text-muted">{isOpen(i) || !d
                      ? (i.askedAt ? tx(`Asked ${fmtDate(i.askedAt, "en")}`, `طُلب ${fmtDate(i.askedAt, "ar")}`) : tx("Asked", "مطلوب"))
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
