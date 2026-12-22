"use client";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { btn, Card, cx, Btn } from "@/components/ui";
import { useSay } from "@/components/sila/bits";
import { api } from "@/lib/live/api";
import { currentMe, ensureMe, subscribeMe } from "@/lib/live/session";
import { fmtFils } from "@/lib/format";
import { A_BILLING_UI } from "@/lib/sila/billing-ui";

/**
 * The payment simulation's page (server pay/sim.ts), in place of the gateway's on Test: the payment its payer started,
 * and how it ends, paid or failed; then back to Sila through the gateway's return. No money moves.
 */
function Simulated() {
  const id = useSearchParams().get("id") ?? "";
  const { lang } = useT();
  const say = useSay();
  const me = useSyncExternalStore(subscribeMe, currentMe, () => undefined);
  const [got, setPay] = useState<{ amount: number; method: "knet" | "card" } | null | undefined>(undefined);
  // signed out: the payment isn't theirs to answer
  const pay = me === null ? null : got;
  const [busy, setBusy] = useState(false);
  useEffect(() => { ensureMe(); }, []);
  useEffect(() => {
    if (!me) return;
    api<{ amount: number; method: "knet" | "card" }>("GET", `/api/pay/simulated/${encodeURIComponent(id)}`).then(setPay, () => setPay(null));
  }, [me, id]);
  const end = async (paid: boolean) => {
    setBusy(true);
    try { const r = await api<{ url: string }>("POST", `/api/pay/simulated/${encodeURIComponent(id)}`, { paid }); window.location.assign(r.url); }
    catch { setPay(null); setBusy(false); }
  };
  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <div className="ms-auto"><LangToggle className="rounded-lg text-muted hover:bg-surface-2" /></div>
        </div>
      </header>
      <div className="mx-auto max-w-md px-4 pt-12">
        <Card>
          <div className="space-y-4 p-6 text-[13.5px]">
            <h1 className="flex items-center gap-2 text-[18px] font-semibold"><FlaskConical className="size-5 text-sea-600" />{say(A_BILLING_UI.simTitle)}</h1>
            {pay === null ? <p className="text-muted">{say(A_BILLING_UI.simGone)}</p> : <>
              <p className="text-muted">{say(A_BILLING_UI.simLine)}</p>
              {pay && <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-y-1.5">
                <dt className="text-muted">{say(A_BILLING_UI.simAmount)}</dt><dd className="font-medium tabular-nums"><bdi>{fmtFils(pay.amount / 1000, lang)}</bdi></dd>
                <dt className="text-muted">{say(A_BILLING_UI.payBy)}</dt><dd>{say(pay.method === "knet" ? A_BILLING_UI.knet : A_BILLING_UI.card)}</dd>
              </dl>}
              <div className="flex flex-wrap gap-2 pt-1">
                <Btn wait={null} busy={!pay || busy} onClick={() => void end(true)} className={btn.primary}>{say(A_BILLING_UI.simPaid)}</Btn>
                <Btn wait={null} busy={!pay || busy} onClick={() => void end(false)} className={cx(btn.secondary)}>{say(A_BILLING_UI.simFailed)}</Btn>
              </div>
            </>}
          </div>
        </Card>
      </div>
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Simulated /></Suspense>;
}
