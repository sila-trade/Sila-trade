"use client";
import { Suspense } from "react";
import { NewShipment } from "@/components/sila/new-shipment";

/** A shipment the broker opens for the client it clears for (?for=<client>): the importer's wizard, with no broker step. */
export default function Page() {
  return <Suspense fallback={null}><NewShipment /></Suspense>;
}
