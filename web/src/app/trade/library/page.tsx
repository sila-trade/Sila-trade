"use client";
import { Suspense } from "react";
import { Library } from "@/components/sila/kb";
import { isHome } from "@/lib/sila/home";
import { useMe } from "@/lib/sila/me";
import { PageEmpty } from "@/components/ui";
import { useSay } from "@/components/sila/bits";
import { L_KB_UI } from "@/lib/sila/library-ui";

// for the importers who clear here, not their suppliers (the owner's decision, 29 October); another seat that opens it
// by its address reads the page's title, never a blank page (audit r2 FC-102)
function Inner() {
  const me = useMe();
  const say = useSay();
  if (!me) return null;
  if (me.org.profile !== "importer" || !isHome(me.org.country)) return <PageEmpty icon="documents" title={say(L_KB_UI.library)} sub={say(L_KB_UI.libraryForImporters)} />;
  return <Library />;
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
