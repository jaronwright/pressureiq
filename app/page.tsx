"use client";

import { useMemo, useState } from "react";
import {
  calculatePressure,
  defaultWidthFor,
  generateTip,
  STYLE_LABELS,
  type PressureUnit,
  type Setup,
  type StyleOption,
  type Surface,
  type WeightUnit,
} from "@/lib/calculations";
import { PressureGauge } from "@/components/PressureGauge";
import { SegmentedControl } from "@/components/SegmentedControl";
import { TireWidthSelect } from "@/components/TireWidthSelect";
import { WeightInput } from "@/components/WeightInput";

export default function Page() {
  const [riderWeight, setRiderWeight] = useState(165);
  const [riderUnit, setRiderUnit] = useState<WeightUnit>("lbs");
  const [bikeWeight, setBikeWeight] = useState(20);
  const [bikeUnit, setBikeUnit] = useState<WeightUnit>("lbs");

  const [surface, setSurface] = useState<Surface>("road");
  const [setup, setSetup] = useState<Setup>("tubeless");
  const [style, setStyle] = useState<StyleOption>("b");

  const [frontWidth, setFrontWidth] = useState<number>(28);
  const [rearWidth, setRearWidth] = useState<number>(28);
  const [displayUnit, setDisplayUnit] = useState<PressureUnit>("psi");

  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");

  const handleSurfaceChange = (next: Surface) => {
    setSurface(next);
    const defaultWidth = defaultWidthFor(next);
    setFrontWidth(defaultWidth);
    setRearWidth(defaultWidth);
    setStyle("b");
  };

  const safeRider = Number.isFinite(riderWeight) ? riderWeight : 0;
  const safeBike = Number.isFinite(bikeWeight) ? bikeWeight : 0;

  const input = useMemo(
    () => ({
      riderWeight: safeRider,
      riderWeightUnit: riderUnit,
      bikeWeight: safeBike,
      bikeWeightUnit: bikeUnit,
      frontWidthMm: frontWidth,
      rearWidthMm: rearWidth,
      surface,
      setup,
      style,
    }),
    [
      safeRider,
      riderUnit,
      safeBike,
      bikeUnit,
      frontWidth,
      rearWidth,
      surface,
      setup,
      style,
    ],
  );

  const result = useMemo(() => calculatePressure(input), [input]);
  const tip = useMemo(() => generateTip(input, result), [input, result]);

  const styleOptions = [
    { value: "a" as StyleOption, label: STYLE_LABELS[surface].a },
    { value: "b" as StyleOption, label: STYLE_LABELS[surface].b },
    { value: "c" as StyleOption, label: STYLE_LABELS[surface].c },
  ];

  const handleCopy = async () => {
    const text =
      `PressureIQ recommendation\n` +
      `Rider: ${riderWeight} ${riderUnit} · Bike: ${bikeWeight} ${bikeUnit}\n` +
      `Setup: ${surface} / ${setup} / ${STYLE_LABELS[surface][style]}\n` +
      `Front: ${result.frontPsi.toFixed(1)} PSI (${result.frontBar.toFixed(2)} bar) — ${frontWidth < 50 ? `${frontWidth} mm` : `${(frontWidth / 25.4).toFixed(1)}"`}\n` +
      `Rear:  ${result.rearPsi.toFixed(1)} PSI (${result.rearBar.toFixed(2)} bar) — ${rearWidth < 50 ? `${rearWidth} mm` : `${(rearWidth / 25.4).toFixed(1)}"`}\n`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 1600);
    } catch {
      // noop
    }
  };

  return (
    <div className="min-h-[100dvh] flex justify-center safe-top safe-bottom">
      <main className="w-full max-w-[430px] px-4 pb-8">
        <header className="flex items-center justify-between pt-4 pb-6">
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <div>
              <div className="text-[17px] font-bold tracking-tight leading-none">
                PressureIQ
              </div>
              <div className="text-[11px] text-[color:var(--text-tertiary)] mt-0.5">
                Tire pressure calculator
              </div>
            </div>
          </div>
          <div className="w-[96px]">
            <SegmentedControl<PressureUnit>
              options={[
                { value: "psi", label: "PSI" },
                { value: "bar", label: "BAR" },
              ]}
              value={displayUnit}
              onChange={setDisplayUnit}
            />
          </div>
        </header>

        {/* Results card */}
        <section className="relative overflow-hidden rounded-[28px] border border-white/5 bg-gradient-to-b from-[#1a1a1c] to-[#131315] p-5 animate-fade-in-up">
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(255,107,0,0.12), transparent 70%)",
            }}
          />
          <div className="relative grid grid-cols-2 gap-2">
            <PressureGauge
              label="Front"
              psi={result.frontPsi}
              min={result.range.min}
              max={result.range.max}
              unit={displayUnit}
            />
            <PressureGauge
              label="Rear"
              psi={result.rearPsi}
              min={result.range.min}
              max={result.range.max}
              unit={displayUnit}
            />
          </div>

          <div className="relative mt-4 rounded-2xl bg-white/[0.02] border border-white/5 px-4 py-3 flex gap-3 items-start">
            <div className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-[color:var(--accent)]/10 flex items-center justify-center">
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none">
                <path
                  d="M10 2.5v2.5M10 15v2.5M2.5 10h2.5M15 10h2.5M4.64 4.64l1.77 1.77M13.59 13.59l1.77 1.77M4.64 15.36l1.77-1.77M13.59 6.41l1.77-1.77"
                  stroke="#ff9040"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="10" r="2.75" fill="#ff6b00" />
              </svg>
            </div>
            <p className="text-[13px] leading-[1.5] text-[color:var(--text-secondary)]">
              {tip}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="relative mt-4 w-full rounded-2xl bg-[color:var(--accent)] px-4 py-3.5 text-[15px] font-semibold text-white shadow-[0_6px_20px_-4px_rgba(255,107,0,0.5)] transition-transform active:scale-[0.98]"
          >
            {copyState === "copied" ? "Copied ✓" : "Copy results"}
          </button>
        </section>

        {/* Form card */}
        <section className="mt-4 rounded-[28px] border border-white/5 bg-[color:var(--bg-surface)] p-5 space-y-5">
          <div className="space-y-4">
            <WeightInput
              label="Rider weight"
              value={riderWeight}
              unit={riderUnit}
              onValueChange={setRiderWeight}
              onUnitChange={setRiderUnit}
            />
            <WeightInput
              label="Bike weight"
              value={bikeWeight}
              unit={bikeUnit}
              onValueChange={setBikeWeight}
              onUnitChange={setBikeUnit}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <TireWidthSelect
              label="Front tire"
              value={frontWidth}
              onChange={setFrontWidth}
            />
            <TireWidthSelect
              label="Rear tire"
              value={rearWidth}
              onChange={setRearWidth}
            />
          </div>

          <SegmentedControl<Surface>
            label="Riding surface"
            options={[
              { value: "road", label: "Road" },
              { value: "gravel", label: "Gravel" },
              { value: "mtb", label: "MTB" },
            ]}
            value={surface}
            onChange={handleSurfaceChange}
          />

          <SegmentedControl<Setup>
            label="Setup type"
            options={[
              { value: "tubed", label: "Tubed" },
              { value: "tubeless", label: "Tubeless" },
            ]}
            value={setup}
            onChange={setSetup}
          />

          <SegmentedControl<StyleOption>
            label="Riding style"
            options={styleOptions}
            value={style}
            onChange={setStyle}
          />
        </section>

        <footer className="pt-6 pb-2 text-center">
          <p className="text-[11px] text-[color:var(--text-tertiary)]">
            Typical {surface} range · {result.range.min}–{result.range.max} PSI
          </p>
          <p className="mt-1 text-[11px] text-[color:var(--text-tertiary)]">
            Always verify with your tire manufacturer's recommended range.
          </p>
        </footer>
      </main>
    </div>
  );
}

function LogoMark() {
  return (
    <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-[#1f1f21] to-[#0f0f11] border border-white/5 flex items-center justify-center">
      <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden>
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ff4d00" />
            <stop offset="1" stopColor="#ffb347" />
          </linearGradient>
        </defs>
        <circle
          cx="16"
          cy="16"
          r="10"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="2.5"
        />
        <path
          d="M 8.93 22 A 10 10 0 1 1 23.07 22"
          fill="none"
          stroke="url(#logoGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="1.6" fill="#ff6b00" />
      </svg>
    </div>
  );
}
