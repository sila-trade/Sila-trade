"use client";
import Link from "next/link";
import { btn, Card, Empty } from "../ui";
import { useTx } from "./bits";

/** A shipment a client asked this brokerage to take on: in its requests until it answers (the file and its sheet alike). */
export function AskedOfYou({ id }: { id: string }) {
  const tx = useTx();
  return <Card><Empty icon="queue" title={tx(`Shipment ${id} waits for your answer`, `الشحنة ${id} بانتظار ردّكم`)} sub={tx("Your client asked you to take it on. Accept it in your requests to open its file.", "طلب منكم عميلكم تولّيها. اقبلوها في طلباتكم لتفتحوا ملفها.")} action={<Link href="/broker/requests/" className={btn.secondary}>{tx("Open your requests", "افتحوا طلباتكم")}</Link>} /></Card>;
}
