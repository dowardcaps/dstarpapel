"use client";

import { useState } from "react";
import { formatNumber } from "@/lib/units";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

/** Keeps what you type (e.g. "2.") until you leave the field. */
export default function NumberField({ label, value, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <label className="block text-xs font-medium text-slate-600">
      {label}
      <input
        className="field mt-1"
        inputMode="decimal"
        value={draft ?? formatNumber(value)}
        onChange={(event) => {
          const text = event.target.value.replace(",", ".");
          setDraft(text);
          const parsed = Number(text);
          if (text.trim() !== "" && Number.isFinite(parsed) && parsed >= 0) onChange(parsed);
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  );
}
