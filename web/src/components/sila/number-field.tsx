"use client";

import { useState } from "react";
import { amountText, numberTyped, parseAmount } from "@/lib/format";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * An amount or count field that takes what an Arabic keyboard types (audit DAT-12): Arabic-Indic and Persian digits,
 * the Arabic decimal and thousands separators. A browser's number field leaves those empty. It keeps the text as typed
 * while it is being typed ("12." on the way to "12.5"), and gives the amount, or none while empty or not yet a number.
 * `onValue` also gets the text in Western digits, for a form that keeps its own text.
 */
export function NumberField({ value, onValue, integer, ...rest }: { value: number | string | null | undefined; onValue: (n: number | undefined, text: string) => void; integer?: boolean }
  & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  const shown = value === undefined || value === null ? "" : String(value);
  const [text, setText] = useState(shown);
  // (a value set from outside, a form reset or a figure read off the document, replaces what was typed: adjusted as it
  // renders, React's way for state that follows a prop)
  const [was, setWas] = useState(shown);
  if (shown !== was) { setWas(shown); if (parseAmount(text) !== parseAmount(shown)) setText(shown); }
  return <input maxLength={TEXT_MAX.amount} {...rest} type="text" inputMode={integer ? "numeric" : "decimal"} dir="ltr" value={text}
    onChange={(e) => { const t = numberTyped(e.target.value); setText(t); onValue(parseAmount(t), amountText(t)); }} />;
}
