"use client";
import { Search } from "lucide-react";
import { TEXT_MAX } from "@/lib/sila/types";

/** A list's search box; its placeholder says what the list is searched by. */
export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (q: string) => void; placeholder: string }) {
  return (
    <div className="relative max-w-xl">
      <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
      <input maxLength={TEXT_MAX.search} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="w-full rounded-xl border border-line bg-surface py-2.5 pe-3 ps-10 text-[13px] outline-none placeholder:text-faint focus:border-sea-400" />
    </div>
  );
}

// (whether a row holds what was searched: compared as the goods search compares Arabic, lib/sila/search-text.ts; FC-109)
export { found } from "@/lib/sila/search-text";
