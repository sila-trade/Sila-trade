"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FileSignature } from "lucide-react";
import { useSay } from "@/components/sila/bits";
import { shipmentsAskedOf } from "@/components/sila/appoint";
import { AskedOfYou } from "@/components/sila/asked-of-you";
import { FileView } from "@/components/sila/file-view";
import { btn, Card, Empty } from "@/components/ui";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useFileById } from "@/lib/live/state";
import { BROKER_FILE_UI } from "@/lib/sila/broker-ui";
import { deletedNotice } from "@/lib/sila/rows";

// /broker/file/?id=SF-… : the shared file with the broker's tools (return, remind, answer customs, share).
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  const me = useMe();
  const say = useSay();
  if (!me) return null;
  const s = me.st.shipments.find((x) => x.id === id && x.broker === me.org.id);
  // (a shipment a client asked this brokerage to take on is in its requests until it answers)
  if (!s && shipmentsAskedOf(me.st, me.org.id).some((x) => x.id === id)) return <AskedOfYou id={id} />;
  // (a file deleted after it was asked of this brokerage: the page says so, with who deleted it; audit t2-09)
  const gone = !s ? deletedNotice(me.st, me.org.id, id) : undefined;
  if (!s) return waiting ? null : <Card><Empty icon="queue" title={say(gone?.title ?? BROKER_FILE_UI.fileNotFound)} sub={say(gone?.body ?? BROKER_FILE_UI.itMayBelongToAnother)} action={<Link href="/broker/" className={btn.secondary}>{say(BROKER_FILE_UI.backToTheDesk)}</Link>} /></Card>;
  const k = stage(s);
  // (keyed by the file: what its page holds open, its dialogs and folds, is its own; audit t3-19)
  return <FileView key={s.id} s={s} me={me} back={{ href: "/broker/", label: say(BROKER_FILE_UI.clientFiles) }}
    // until it is declared the next step leads to the sheet; after, the sheet stays a tap away, outlined: the lead holds
    // the screen's one filled act (audit SCR-009)
    actions={k === "declared" && <Link href={`/broker/declaration/?id=${s.id}`} className={btn.secondary}><FileSignature className="size-4" />{say(BROKER_FILE_UI.declarationSheet)}</Link>} />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
