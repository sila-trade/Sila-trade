"use client";

import { barredOrigin } from "@/lib/sila/engine";
import { useEffect, useRef } from "react";
import type { CompanyRole, NewParty } from "@/lib/sila/actions";
import { COUNTRY, countriesBy } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { useCompanyAt } from "./company-at";
import { UI } from "@/lib/sila/ui-words";
import { useT } from "../i18n-provider";
import { cx, field, label, Select } from "../ui";
import { useSay } from "./bits";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * A company named by its name and e-mail, not on Sila yet: every form that names one draws its fields from here, its
 * country stated on screen with them. Nothing assumes it from the file (manual run 10, M140: a shipping line a Thai
 * supplier named was made a Thai company, with no field to say otherwise; its registry extract was Singapore's).
 */
// (none chosen: the one who names it says where it is; only an agent at the port of arrival is known to be in Kuwait)
export const newCompany = (country = ""): NewParty => ({ name: "", email: "", country });
export const newCompanyOk = (x: NewParty | undefined) => !!x && !!x.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email.trim()) && !!x.country;

/** Its name, its e-mail and its country, each labelled: `${id}-name`, `${id}-email`, `${id}-country` (less the countries
 * `except` names: a supplier abroad is never in Kuwait). */
export function NewCompanyFields({ id, value, onChange, nameLabel, emailLabel, except = [], className, role }: {
  id: string; value: NewParty; onChange: (v: NewParty) => void; nameLabel: string; emailLabel?: string; except?: string[]; className?: string;
  /** what the company is to the one naming it: its e-mail is looked up on Sila (company-at.ts), and a company there is
   * named by its own name and country, never asked again (run C2, N21) */
  role?: CompanyRole;
}) {
  const { L } = useT();
  const say = useSay();
  const me = useMe();
  const found = useCompanyAt(role ? me?.st : undefined, role ? value.email : "", role ?? "contact");
  // (the company on Sila at that address: its own name and country, as the act names it)
  const own = found && { name: found.name.en, country: found.country };
  // (what it filled from the company found, taken out again once the address names no company on Sila: another typed
  // after it must never sign under the first one's name; run C3)
  const filled = useRef<{ name: string; country: string } | undefined>(undefined);
  useEffect(() => {
    if (own && (value.name !== own.name || value.country !== own.country)) { filled.current = own; onChange({ ...value, name: own.name, country: own.country }); }
    else if (!own && filled.current) {
      const was = filled.current;
      filled.current = undefined;
      if (value.name === was.name && value.country === was.country) onChange({ ...value, name: "", country: "" });
    }
  }, [own?.name, own?.country]); // eslint-disable-line react-hooks/exhaustive-deps
  const email = <div className={found ? "sm:col-span-2" : undefined}><label className={label} htmlFor={`${id}-email`}>{emailLabel ?? say(UI.itsEmail)}</label><input maxLength={TEXT_MAX.email} id={`${id}-email`} type="email" value={value.email} onChange={(e) => onChange({ ...value, email: e.target.value })} className={cx(field, "ltr")} /></div>;
  if (found) return (
    <div className={cx("grid gap-2 sm:grid-cols-2", className)}>
      {email}
      <p className="text-[12.5px] text-muted sm:col-span-2"><span className="font-medium text-fg">{say(UI.onSilaAs)}:</span> {L(found.name)} · {L(COUNTRY[found.country] ?? { en: found.country, ar: found.country })}</p>
    </div>
  );
  return (
    <div className={cx("grid gap-2 sm:grid-cols-2", className)}>
      <div className="sm:col-span-2"><label className={label} htmlFor={`${id}-name`}>{nameLabel}</label><input id={`${id}-name`} value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} maxLength={TEXT_MAX.name} className={field} /></div>
      {email}
      <div><label className={label} htmlFor={`${id}-country`}>{say(UI.country)}</label>
        <Select id={`${id}-country`} value={value.country} onChange={(e) => onChange({ ...value, country: e.target.value })} className={field}>
          <option value="" disabled>{say(UI.choose)}</option>
          {countriesBy(L, except).filter(([k]) => !barredOrigin(k)).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}
        </Select>
      </div>
    </div>
  );
}
