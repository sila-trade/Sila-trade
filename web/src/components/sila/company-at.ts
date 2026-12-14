"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { companyAt, foundOf, type CompanyFound, type CompanyRole } from "@/lib/sila/actions";
import type { State } from "@/lib/sila/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/**
 * The company on Sila at the e-mail a form is given, before anything is named or signed (core actions.ts companyAt, the
 * rule the act itself follows): a viewer's browser holds only the companies it deals with, so the server is asked (run
 * C2, N21 and N28: a registered supplier and brokerage named by e-mail read as strangers). Undefined while none is, or
 * while the address isn't whole yet.
 */
export function useCompanyAt(st: Pick<State, "orgs" | "people"> | undefined, email: string, role: CompanyRole): CompanyFound | undefined {
  const e = email.trim().toLowerCase(), ok = EMAIL.test(e);
  const [found, setFound] = useState<{ e: string; c?: CompanyFound }>();
  useEffect(() => {
    if (!ok || !LIVE) return;
    let gone = false;
    // (asked once the typing stops)
    const t = setTimeout(() => {
      api<{ company: CompanyFound | null }>("GET", `/api/companies/at?email=${encodeURIComponent(e)}&role=${role}`)
        .then((r) => { if (!gone) setFound({ e, c: r.company ?? undefined }); }, () => { if (!gone) setFound({ e }); });
    }, 350);
    return () => { gone = true; clearTimeout(t); };
  }, [e, ok, role]);
  if (!ok) return undefined;
  // (the demo holds every company: the same rule on its own state)
  if (!LIVE) return foundOf(st && companyAt(st, e, role));
  return found?.e === e ? found.c : undefined;
}
