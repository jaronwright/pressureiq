"use client";

import type { WeightUnit } from "@/lib/calculations";
import { SegmentedControl } from "./SegmentedControl";

export type WeightInputProps = {
  label: string;
  value: number;
  unit: WeightUnit;
  onValueChange: (value: number) => void;
  onUnitChange: (unit: WeightUnit) => void;
  min?: number;
  max?: number;
};

export function WeightInput({
  label,
  value,
  unit,
  onValueChange,
  onUnitChange,
  min = 1,
  max = 500,
}: WeightInputProps) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[color:var(--text-tertiary)] mb-2">
        {label}
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="number"
            inputMode="decimal"
            value={Number.isFinite(value) ? value : ""}
            min={min}
            max={max}
            onChange={(e) => {
              const n = e.target.value === "" ? NaN : Number(e.target.value);
              onValueChange(n);
            }}
            onBlur={() => {
              if (!Number.isFinite(value)) onValueChange(min);
            }}
            className="w-full rounded-2xl bg-[color:var(--bg-control)] px-4 py-3 text-[17px] font-semibold tracking-tight text-[color:var(--text-primary)] placeholder:text-[color:var(--text-tertiary)] focus:ring-2 focus:ring-[color:var(--accent)]/40"
          />
        </div>
        <div className="w-[112px] shrink-0">
          <SegmentedControl<WeightUnit>
            options={[
              { value: "lbs", label: "lbs" },
              { value: "kg", label: "kg" },
            ]}
            value={unit}
            onChange={onUnitChange}
          />
        </div>
      </div>
    </div>
  );
}
