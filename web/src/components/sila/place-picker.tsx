"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { MapPin, Search } from "lucide-react";
import { useT } from "../i18n-provider";
import { cx, field, label as labelCls } from "../ui";
import { useTx } from "./bits";
import { COUNTRY, countriesBy } from "@/lib/sila/catalog";
import { loadPlaces, placesOf, placesVersion, searchPlaces, subscribePlaces, type Place } from "@/lib/sila/places";
import type { Mode } from "@/lib/sila/types";

export type PickedPlace = { code: string; name: string };

/** What a place serves, in words. */
function useServes() {
  const tx = useTx();
  return (fn: string) => [fn.includes("s") && tx("seaport", "ميناء بحري"), fn.includes("a") && tx("airport", "مطار"), fn.includes("r") && tx("road terminal", "محطة برية")].filter(Boolean).join(tx(", ", "، "));
}

/**
 * A place goods leave from, picked from UN/LOCODE for the country they leave: found by name or code, the places that
 * serve the mode of transport first. What is kept is its UN/LOCODE and its name.
 */
export function PlacePicker({ id, country, mode, value, onChange, label, seed, onType }: { id: string; country: string; mode: Mode; value: PickedPlace | null; onChange: (p: PickedPlace | null) => void; label: string; seed?: string; onType?: (q: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  const serves = useServes();
  // a name already read off the document starts the search, for the sender to pick its place
  const [q, setQ] = useState(seed ?? "");
  // and one Autofill reads after the form opened starts it too
  const [seeded, setSeeded] = useState(seed);
  if (seed !== seeded) { setSeeded(seed); if (seed) setQ(seed); }
  useEffect(() => { loadPlaces(country); }, [country]);
  useSyncExternalStore(subscribePlaces, placesVersion, () => 0);
  const list = placesOf(country);
  // focused with nothing typed: the country's places that serve the mode, to pick from without knowing a name
  const [focused, setFocused] = useState(false);
  const fn = mode === "sea" ? "s" : mode === "air" ? "a" : "r";
  const found: Place[] = !list ? [] : q.trim().length > 1 ? searchPlaces(list, q, mode)
    : focused ? [...list].filter((p) => p.fn.includes(fn)).sort((a, b) => a.name.localeCompare(b.name)).slice(0, 40) : [];
  const where = L(COUNTRY[country] ?? { en: country, ar: country });
  if (value) return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="flex items-center gap-2 rounded-lg border border-line-strong bg-surface-solid px-3 py-2 text-[13.5px]">
        <MapPin className="size-4 shrink-0 text-sea-600" />
        <span className="min-w-0 flex-1 truncate">{value.name} <span className="ltr font-mono text-[12px] text-muted">{value.code}</span></span>
        <button type="button" onClick={() => { onChange(null); setQ(""); }} className="text-[12.5px] font-medium text-accent-text">{tx("Change", "تغيير")}</button>
      </div>
    </div>
  );
  return (
    <div className="min-w-0">
      <label className={labelCls} htmlFor={id}>{label}</label>
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
        <input id={id} value={q} onChange={(e) => { setQ(e.target.value); onType?.(e.target.value); }} disabled={!list} autoComplete="off" className={cx(field, "ps-9")}
          onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 200)}
          placeholder={list ? tx(`A place in ${where}, by name or code`, `مكان في ${where}، بالاسم أو الرمز`) : tx("Loading places…", "جارٍ تحميل الأماكن…")} />
      </div>
      {found.length > 0 && (
        <ul className="mt-1 max-h-64 divide-y divide-line overflow-y-auto rounded-xl border border-line bg-white text-[13px]" aria-label={tx(`Places in ${where}`, `أماكن في ${where}`)}>
          {found.map((p) => (
            <li key={p.code}>
              <button type="button" onClick={() => { onChange({ code: p.code, name: p.name }); setQ(""); }} className="flex w-full items-baseline gap-2 px-3 py-2 text-start hover:bg-ice-100/60">
                <span className="min-w-0 flex-1">{p.name} <span className="ltr font-mono text-[12px] text-muted">{p.code}</span>{p.aliases?.length ? <span className="block text-[12px] text-faint">{p.aliases.join(" · ")}</span> : null}</span>
                <span className="shrink-0 text-[12px] text-muted">{serves(p.fn)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {list && q.trim().length > 1 && !found.length && <p className="mt-1 text-[12px] text-faint">{tx(`No place in ${where} by that name or code.`, `لا يوجد مكان في ${where} بهذا الاسم أو الرمز.`)}</p>}
    </div>
  );
}

/**
 * A port or place a transport document names: a place of UN/LOCODE's, in the country picked (the one given, to start).
 * A name already read off the document starts the search.
 */
/** `onType`: what is typed before a place is picked, so a form can ask for the pick instead of losing it. */
export function PortPicker({ id, label, mode, from, also, code, name, onChange, onType }: { id: string; label: string; mode: Mode; from: string; also?: string; code?: string; name?: string; onChange: (p: PickedPlace | null) => void; onType?: (q: string) => void }) {
  const tx = useTx();
  const [country, setCountry] = useState(code?.slice(0, 2) ?? from);
  // `also`: the country the goods are made in, where they may leave from instead (flown straight from the factory): a
  // place read off the document that isn't in the first country but is there is looked for there
  useEffect(() => {
    if (code || !name?.trim() || !also || also === country) return;
    let on = true;
    void Promise.all([loadPlaces(country), loadPlaces(also)]).then(([here, there]) => {
      if (on && !searchPlaces(here, name, mode).length && searchPlaces(there, name, mode).length) setCountry(also);
    });
    return () => { on = false; };
  }, [code, name, also, country, mode]);
  return (
    <div className="min-w-0">
      <PlacePicker id={id} country={country} mode={mode} label={label} seed={code ? undefined : name} value={code ? { code, name: name || code } : null} onChange={onChange} onType={onType} />
      {!code && (
        <select aria-label={tx(`Country: ${label}`, `البلد: ${label}`)} value={country} onChange={(e) => setCountry(e.target.value)} className={cx(field, "mt-1.5")}>
          {countriesBy((n) => tx(n.en, n.ar)).map(([c, n]) => <option key={c} value={c}>{tx(n.en, n.ar)}</option>)}
        </select>
      )}
    </div>
  );
}
