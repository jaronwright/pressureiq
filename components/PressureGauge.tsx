"use client";

import { useId, useMemo } from "react";
import type { PressureUnit } from "@/lib/calculations";
import {
  barFromPsi,
  formatPressure,
  pressureUnitLabel,
} from "@/lib/calculations";

const R = 80;
const CX = 100;
const CY = 100;
const STROKE_WIDTH = 14;
const START_DEG = 135;
const END_DEG = 45;
const SWEEP_DEG = 270;
const ARC_LENGTH = (2 * Math.PI * R * SWEEP_DEG) / 360;

function polar(radiusFromCenter: number, degFromSvgX: number) {
  const rad = (degFromSvgX * Math.PI) / 180;
  return {
    x: CX + radiusFromCenter * Math.cos(rad),
    y: CY + radiusFromCenter * Math.sin(rad),
  };
}

const START = polar(R, START_DEG);
const END = polar(R, END_DEG);
const ARC_PATH = `M ${START.x.toFixed(2)} ${START.y.toFixed(2)} A ${R} ${R} 0 1 1 ${END.x.toFixed(2)} ${END.y.toFixed(2)}`;

export type PressureGaugeProps = {
  label: string;
  psi: number;
  min: number;
  max: number;
  unit: PressureUnit;
};

export function PressureGauge({
  label,
  psi,
  min,
  max,
  unit,
}: PressureGaugeProps) {
  const gradientId = useId();
  const glowId = useId();

  const clamped = Math.max(min, Math.min(max, psi));
  const pct = (clamped - min) / (max - min);

  const displayValue = unit === "psi" ? psi : barFromPsi(psi);
  const altValue =
    unit === "psi" ? `${barFromPsi(psi).toFixed(2)} bar` : `${psi.toFixed(1)} psi`;

  const tickAngles = useMemo(() => {
    const count = 7;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const deg = START_DEG + SWEEP_DEG * t;
      return deg;
    });
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 200 200"
        className="block w-full max-w-[220px] drop-shadow-[0_8px_24px_rgba(255,107,0,0.08)]"
        aria-label={`${label} pressure gauge`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#ff4d00" />
            <stop offset="55%" stopColor="#ff8a30" />
            <stop offset="100%" stopColor="#ffb347" />
          </linearGradient>
          <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* tick marks */}
        {tickAngles.map((deg, i) => {
          const outer = polar(R + 8, deg);
          const inner = polar(R + 2, deg);
          return (
            <line
              key={i}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          );
        })}

        {/* track */}
        <path
          d={ARC_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
        />

        {/* fill */}
        <path
          d={ARC_PATH}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={ARC_LENGTH}
          strokeDashoffset={ARC_LENGTH * (1 - pct)}
          filter={`url(#${glowId})`}
          style={{
            transition:
              "stroke-dashoffset 0.7s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
        />

        {/* centered text */}
        <text
          x={CX}
          y={70}
          textAnchor="middle"
          fill="rgba(245,245,247,0.5)"
          fontSize="10"
          fontWeight="600"
          letterSpacing="2"
        >
          {label.toUpperCase()}
        </text>
        <text
          x={CX}
          y={118}
          textAnchor="middle"
          fill="#f5f5f7"
          fontSize="40"
          fontWeight="700"
          style={{ fontVariantNumeric: "tabular-nums", letterSpacing: "-1.5px" }}
        >
          {formatPressure(displayValue, unit)}
        </text>
        <text
          x={CX}
          y={140}
          textAnchor="middle"
          fill="rgba(245,245,247,0.45)"
          fontSize="11"
          fontWeight="600"
          letterSpacing="1.5"
        >
          {pressureUnitLabel(unit)}
        </text>
      </svg>
      <div className="mt-1 text-[11px] font-medium text-[color:var(--text-tertiary)]">
        {altValue}
      </div>
    </div>
  );
}
