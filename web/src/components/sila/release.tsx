"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC, POSTS } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { releaseTargets } from "@/lib/sila/policy";
import { releaseDocuments } from "@/lib/sila/store";
import type { Bi } from "@/lib/i18n";
import type { DocType, Shipment, State } from "@/lib/sila/types";
import { CUSTOMS, currentDocs, releaseGroup, releasePlan, seesDoc, toRelease, usersOf } from "@/lib/sila/view";
import { govNeeds, isGov } from "@/lib/sila/gov";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Modal } from "../ui";
import { useTx } from "./bits";

/** A party's role on the file, as a release names it. */
export function roleOn(st: Pick<State, "orgs">, s: Shipment, org: string): Bi {
  if (org === CUSTOMS) return { en: "", ar: "" };
  if (org === s.importer) return { en: "Importer", ar: "المستورد" };
  if (org === s.broker) return { en: "Customs broker", ar: "المخلّص الجمركي" };
  if (org === s.exporter) return { en: "Supplier", ar: "المورد" };
  if (org === s.forwarder && org === s.agent) return { en: "Forwarder and agent at the port", ar: "وكيل الشحن والوكيل في الميناء" };
  if (org === s.forwarder) return { en: "Forwarder", ar: "وكيل الشحن" };
  if (org === s.agent) return { en: "Shipping agent", ar: "الوكيل الملاحي" };
  if (org === s.line) return { en: "Shipping line", ar: "الخط الملاحي" };
  if (st.orgs[org]?.kind === "agency") return { en: "Approves the goods", ar: "تُفرج عن البضاعة" };
  return { en: "", ar: "" };
}

/** A party by name: customs by its post. */
export const partyLabel = (st: Pick<State, "orgs">, s: Shipment, org: string): Bi =>
  org === CUSTOMS ? { en: `Customs (${POSTS[s.post]?.name.en ?? ""})`, ar: `الجمارك (${POSTS[s.post]?.name.ar ?? ""})` } : st.orgs[org]?.short ?? { en: org, ar: org };

/**
 * The importer's own document goes, as it signs it into the file, to the parties that use it: the signing panel says
 * who. Nothing for anyone else's (it waits for the importer's release).
 */
export function sharedWith(me: Me, s: Shipment, type: DocType, L: (b: Bi) => string, tx: (en: string, ar: string) => string): { label: string; value: string }[] {
  if (me.org.id !== s.importer) return [];
  const targets = releaseTargets(me.st, me.actor, s);
  const to = usersOf(me.st, s, type).filter((o) => targets.includes(o));
  return to.length ? [{ label: tx("Then seen by", "ثم يطّلع عليه"), value: to.map((o) => L(partyLabel(me.st, s, o))).join(tx(", ", "، ")) }] : [];
}

/** Who, besides the importer, sees a document on the file. */
export function seenBy(st: State, s: Shipment, docId: string, me: Me): string[] {
  return releaseTargets(st, me.actor, s).filter((o) => seesDoc(st, s, o, docId));
}

/**
 * Update parties (docs/adr/0014): the documents to release, the parties to release them to, then the signature. It
 * opens on the documents waiting for release, each with the parties that use it, signed once; the importer can choose
 * documents and parties itself instead.
 */
export function ReleaseModal({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  return open ? <Picker s={s} me={me} onClose={onClose} /> : null;
}

function Picker({ s, me, onClose }: { s: Shipment; me: Me; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const st = me.st;
  const targets = releaseTargets(st, me.actor, s);
  // it opens on everything waiting, each document to the parties that use it; or, chosen by hand, on the next group
  const plan = releasePlan(st, s);
  const [byHand, setByHand] = useState(!plan);
  const group = releaseGroup(st, s);
  const docs = currentDocs(st, s).map((id) => st.docs[id]).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
  const [picked, setPicked] = useState<string[]>(() => (group?.docs ?? []).filter((id) => docs.some((d) => d.id === id)));
  const [to, setTo] = useState<string[]>(() => (group?.to ?? []).filter((o) => targets.includes(o)));
  const [signing, setSigning] = useState(false);
  const routed = !byHand && plan ? new Map(plan.plan.map((x) => [x.doc, x.to.filter((o) => targets.includes(o))] as const).filter(([, xs]) => xs.length)) : undefined;
  const route = routed?.size ? routed : undefined;
  const toggle = (xs: string[], set: (v: string[]) => void, x: string) => set(xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
  const name = (org: string) => L(partyLabel(st, s, org));
  const join = (xs: string[]) => (lang === "ar" ? xs.join("، ") : xs.join(", "));
  // customs and the agencies get only the documents they use: each party's share of the picked documents
  const gets = (o: string) => (route ? [...route.keys()].filter((d) => route.get(d)!.includes(o)) : picked.filter((d) => govNeeds(st, s, o, d)));
  // the plan's parties, in the order the file names them
  const planTo = route ? targets.filter((o) => [...route.values()].some((xs) => xs.includes(o))) : [];
  const idle = to.filter((o) => !gets(o).length);
  // only what reaches someone new
  const reaches = to.some((o) => gets(o).some((d) => !seesDoc(st, s, o, d)));
  const label = (d: string) => `${L(DOC[st.docs[d].type].name)} ${st.docs[d].number}${st.docs[d].version > 1 ? ` v${st.docs[d].version}` : ""}`;
  const uneven = to.some((o) => gets(o).length !== picked.length);
  if (signing && route) return (
    <SignDrawer open onClose={() => setSigning(false)} tone={me.ws === "broker" ? "broker" : "company"}
      title={tx(`Release documents on ${s.id}`, `الإفراج عن مستندات في ${s.id}`)}
      fields={[
        { label: tx("File", "الملف"), value: s.id, mono: true },
        ...planTo.map((o) => ({ label: name(o), value: join(gets(o).map(label)) })),
        { label: tx("Meaning", "المعنى"), value: tx("These parties see these documents on the file from now on", "تطّلع هذه الأطراف على هذه المستندات في الملف من الآن") },
      ]}
      confirmLabel={tx("Sign and release", "وقّع وأفرج")}
      onSigned={() => { releaseDocuments(me.actor, s.id, planTo, [...route.keys()], [...route].map(([doc, xs]) => ({ doc, to: xs }))); onClose(); }} />
  );
  if (signing) return (
    <SignDrawer open onClose={() => setSigning(false)} tone={me.ws === "broker" ? "broker" : "company"}
      title={tx(`Release documents on ${s.id}`, `الإفراج عن مستندات في ${s.id}`)}
      fields={[
        { label: tx("File", "الملف"), value: s.id, mono: true },
        // the statement signed is what each party gets
        ...(uneven ? to.map((o) => ({ label: name(o), value: join(gets(o).map(label)) }))
          : [{ label: tx("Documents", "المستندات"), value: join(picked.map(label)) }, { label: tx("Released to", "إلى"), value: join(to.map(name)) }]),
        { label: tx("Meaning", "المعنى"), value: tx("These parties see these documents on the file from now on", "تطّلع هذه الأطراف على هذه المستندات في الملف من الآن") },
      ]}
      confirmLabel={tx("Sign and release", "وقّع وأفرج")}
      onSigned={() => { releaseDocuments(me.actor, s.id, to, picked); onClose(); }} />
  );
  if (route) return (
    <Modal open wide onClose={onClose} title={tx("Update parties", "تحديث الأطراف")}
      footer={<>
        <button onClick={() => setByHand(true)} className={cx(btn.ghost, "me-auto")}>{tx("Choose yourself", "اختر بنفسك")}</button>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
      </>}>
      <p className="mb-3 text-[13px] text-muted">{tx("Each document goes only to the parties that use it.", "يذهب كل مستند إلى الأطراف التي تستخدمه فقط.")}</p>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {[...route].map(([id, xs]) => {
          const d = st.docs[id];
          return (
            <li key={id} className="px-3.5 py-2.5">
              <span className="block text-[13px] font-medium">{L(DOC[d.type].name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
              <span className="block text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })}</span>
              <span className="mt-0.5 block text-[12.5px] text-fg">{tx(`To ${join(xs.map(name))}`, `إلى ${join(xs.map(name))}`)}</span>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
  return (
    <Modal open wide onClose={onClose} title={tx("Update parties", "تحديث الأطراف")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!picked.length || !to.length || !reaches || !!idle.length} onClick={() => setSigning(true)} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
      </>}>
      {idle.length > 0 && picked.length > 0 && <p className="mb-3 rounded-lg bg-warn-soft px-3 py-2 text-[12.5px] text-warn">{tx(`${join(idle.map(name))} ${idle.length > 1 ? "don't" : "doesn't"} use the documents picked.`, `لا تستخدم ${join(idle.map(name))} المستندات المختارة.`)}</p>}
      <div className="space-y-5">
        <section>
          <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("Documents", "المستندات")}</h3>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {docs.map((d) => {
              const has = seenBy(st, s, d.id, me);
              return (
                <li key={d.id}>
                  <label className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 hover:bg-surface-2">
                    <input type="checkbox" checked={picked.includes(d.id)} onChange={() => toggle(picked, setPicked, d.id)} aria-label={L(DOC[d.type].name)} className="mt-0.5 size-4 shrink-0 accent-sea-500" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{L(DOC[d.type].name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                      <span className="block text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })} · {fmtDate(d.at, lang)}</span>
                      <span className="block text-[12px] text-faint">{has.length ? tx(`Seen by ${join(has.map(name))}`, `يطّلع عليه ${join(has.map(name))}`) : tx("Not released yet", "لم يُفرج عنه بعد")}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <h3 className="mb-1.5 text-[13px] font-semibold text-fg">{tx("Release to", "الإفراج إلى")}</h3>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {targets.map((o) => (
              <li key={o}>
                <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 hover:bg-surface-2">
                  <input type="checkbox" checked={to.includes(o)} onChange={() => toggle(to, setTo, o)} aria-label={name(o)} className="size-4 shrink-0 accent-sea-500" />
                  <span className="min-w-0 flex-1 text-[13px] font-medium">{name(o)}{isGov(st, o) && to.includes(o) && picked.length > 0 && gets(o).length < picked.length && gets(o).length > 0 && <span className="block text-[12px] font-normal text-muted">{tx(`Gets ${gets(o).length} of the ${picked.length}: the ones it uses`, `تتسلّم ${gets(o).length} من ${picked.length}: ما تستخدمه منها`)}</span>}</span>
                  <span className="shrink-0 text-[12px] text-muted">{L(roleOn(st, s, o))}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  );
}

/** The importer's view of who sees what on the file, and the way to update them. */
export function ReleaseCard({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const st = me.st;
  const targets = releaseTargets(st, me.actor, s);
  if (!targets.length) return null;
  const docs = currentDocs(st, s);
  const waiting = toRelease(st, s).length;
  // each party: the documents it sees, out of those it sees or uses (a party that uses none shows no count)
  const uses = (o: string, d: string) => !!st.docs[d] && usersOf(st, s, st.docs[d].type, d).includes(o);
  const parties = targets.filter((o) => o !== CUSTOMS || s.customs.shared).map((o) => ({ o, n: docs.filter((d) => seesDoc(st, s, o, d)).length, of: docs.filter((d) => seesDoc(st, s, o, d) || uses(o, d)).length }));
  return (
    <Card>
      <CardHeader title={tx("Parties", "الأطراف")} count={waiting || undefined} sub={waiting ? tx(`${waiting} document${waiting > 1 ? "s" : ""} not released yet`, `${waiting} لم يُفرج عنها بعد`) : undefined}
        action={<button onClick={() => setOpen(true)} className={cx(waiting ? btn.primary : btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Share2 className="size-4" />{tx("Update parties", "تحديث الأطراف")}</button>} />
      <ul className="divide-y divide-line text-[12.5px]">
        {parties.map(({ o, n, of }) => (
          <li key={o} className="flex items-center justify-between gap-3 px-5 py-2.5">
            <span className="min-w-0 truncate font-medium">{L(partyLabel(st, s, o))}</span>
            {of > 0 && <span className="shrink-0 text-muted">{tx(`${n} of ${of}`, `${n} من ${of}`)}</span>}
          </li>
        ))}
      </ul>
      <ReleaseModal s={s} me={me} open={open} onClose={() => setOpen(false)} />
    </Card>
  );
}
