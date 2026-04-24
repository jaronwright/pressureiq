"use client";

import { TIRE_WIDTHS } from "@/lib/calculations";

export type TireWidthSelectProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

export function TireWidthSelect({
  label,
  value,
  onChange,
}: TireWidthSelectProps) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[color:var(--text-tertiary)] mb-2">
        {label}
      </div>
      <div className="relative">
        <select
          value={String(value)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full appearance-none rounded-2xl bg-[color:var(--bg-control)] px-4 py-3 pr-10 text-[17px] font-semibold tracking-tight text-[color:var(--text-primary)] focus:ring-2 focus:ring-[color:var(--accent)]/40"
        >
          <optgroup label="Road / Gravel (mm)">
            {TIRE_WIDTHS.filter((w) => w.group === "mm").map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="MTB (inches)">
            {TIRE_WIDTHS.filter((w) => w.group === "in").map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </optgroup>
        </select>
        <svg
          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--text-tertiary)]"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden
        >
          <path
            d="M5 8l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
