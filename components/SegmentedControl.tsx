"use client";

import { useLayoutEffect, useRef, useState } from "react";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

export type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: SegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    const el = buttonRefs.current.get(value);
    const container = containerRef.current;
    if (!el || !container) return;
    const containerRect = container.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    setIndicator({ x: rect.left - containerRect.left, w: rect.width });
  }, [value, options]);

  const handleSelect = (v: T) => {
    if (v === value) return;
    onChange(v);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(8);
      } catch {}
    }
  };

  return (
    <div className="w-full">
      {label ? (
        <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[color:var(--text-tertiary)] mb-2">
          {label}
        </div>
      ) : null}
      <div
        ref={containerRef}
        className="relative flex w-full rounded-2xl bg-[color:var(--bg-control)] p-1"
      >
        {indicator ? (
          <div
            className="absolute top-1 bottom-1 rounded-xl bg-[color:var(--bg-elevated)] shadow-[0_1px_0_0_rgba(255,255,255,0.04),_0_4px_12px_rgba(0,0,0,0.4)] transition-[transform,width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{
              transform: `translateX(${indicator.x - 4}px)`,
              width: indicator.w,
            }}
          />
        ) : null}
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              ref={(el) => {
                if (el) buttonRefs.current.set(opt.value, el);
              }}
              type="button"
              onClick={() => handleSelect(opt.value)}
              className={`relative z-10 flex-1 rounded-xl px-3 py-2 text-[13px] font-semibold tracking-tight transition-colors duration-200 ${
                active
                  ? "text-[color:var(--text-primary)]"
                  : "text-[color:var(--text-secondary)]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
