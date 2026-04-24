export type Surface = "road" | "gravel" | "mtb";
export type Setup = "tubed" | "tubeless";
export type StyleOption = "a" | "b" | "c";
export type WeightUnit = "lbs" | "kg";
export type PressureUnit = "psi" | "bar";

export const LBS_PER_KG = 2.20462;
export const PSI_PER_BAR = 14.5038;

export function toLbs(value: number, unit: WeightUnit): number {
  return unit === "kg" ? value * LBS_PER_KG : value;
}

export function barFromPsi(psi: number): number {
  return psi / PSI_PER_BAR;
}

export type TireWidthOption = {
  value: number;
  label: string;
  group: "mm" | "in";
};

export const TIRE_WIDTHS: TireWidthOption[] = [
  { value: 23, label: "23 mm", group: "mm" },
  { value: 25, label: "25 mm", group: "mm" },
  { value: 28, label: "28 mm", group: "mm" },
  { value: 30, label: "30 mm", group: "mm" },
  { value: 32, label: "32 mm", group: "mm" },
  { value: 35, label: "35 mm", group: "mm" },
  { value: 38, label: "38 mm", group: "mm" },
  { value: 40, label: "40 mm", group: "mm" },
  { value: 42, label: "42 mm", group: "mm" },
  { value: 45, label: "45 mm", group: "mm" },
  { value: 50, label: "50 mm", group: "mm" },
  { value: 50.8, label: '2.0"', group: "in" },
  { value: 53.34, label: '2.1"', group: "in" },
  { value: 55.88, label: '2.2"', group: "in" },
  { value: 58.42, label: '2.3"', group: "in" },
  { value: 60.96, label: '2.4"', group: "in" },
  { value: 63.5, label: '2.5"', group: "in" },
  { value: 66.04, label: '2.6"', group: "in" },
];

export function defaultWidthFor(surface: Surface): number {
  if (surface === "road") return 28;
  if (surface === "gravel") return 40;
  return 58.42; // 2.3" for MTB
}

export const STYLE_LABELS: Record<Surface, Record<StyleOption, string>> = {
  road: { a: "Race", b: "Endurance", c: "Comfort" },
  gravel: { a: "Fast", b: "Mixed", c: "Adventure" },
  mtb: { a: "XC", b: "Trail", c: "Enduro" },
};

// Surface compensation. Road is the baseline. Gravel runs lower for compliance.
// MTB boosts above baseline because the load/width^2 curve drops too fast on
// wide tires — fat tires still need enough pressure to resist casing collapse.
const SURFACE_MULTIPLIER: Record<Surface, number> = {
  road: 1.0,
  gravel: 0.85,
  mtb: 1.15,
};

const SETUP_MULTIPLIER: Record<Setup, number> = {
  tubed: 1.0,
  tubeless: 0.88,
};

const STYLE_MULTIPLIER: Record<StyleOption, number> = {
  a: 1.05,
  b: 1.0,
  c: 0.93,
};

const PRESSURE_RANGE: Record<Surface, { min: number; max: number }> = {
  road: { min: 60, max: 130 },
  gravel: { min: 20, max: 75 },
  mtb: { min: 15, max: 45 },
};

// Calibrated against SILCA-style recommendations. A 75 kg rider on 28 mm
// tubeless road endurance tires lands around 65 front / 80 rear PSI.
// Base follows a Frank-Berto load/width^2 relationship.
const BASE_K = 700;
// Real front/rear pressure differential is smaller than the 40/60 load split,
// because tire flex redistributes load at the contact patch.
const FRONT_SHARE = 0.45;
const REAR_SHARE = 0.55;

export type CalcInput = {
  riderWeight: number;
  riderWeightUnit: WeightUnit;
  bikeWeight: number;
  bikeWeightUnit: WeightUnit;
  frontWidthMm: number;
  rearWidthMm: number;
  surface: Surface;
  setup: Setup;
  style: StyleOption;
};

export type CalcResult = {
  frontPsi: number;
  rearPsi: number;
  frontBar: number;
  rearBar: number;
  range: { min: number; max: number };
};

function computeSide(
  loadLbs: number,
  widthMm: number,
  surface: Surface,
  setup: Setup,
  style: StyleOption,
): number {
  const base = (loadLbs * BASE_K) / (widthMm * widthMm);
  const adjusted =
    base *
    SURFACE_MULTIPLIER[surface] *
    SETUP_MULTIPLIER[setup] *
    STYLE_MULTIPLIER[style];
  const { min, max } = PRESSURE_RANGE[surface];
  return Math.max(min, Math.min(max, adjusted));
}

export function calculatePressure(input: CalcInput): CalcResult {
  const riderLbs = toLbs(input.riderWeight, input.riderWeightUnit);
  const bikeLbs = toLbs(input.bikeWeight, input.bikeWeightUnit);
  const totalLbs = riderLbs + bikeLbs;
  const frontLoad = totalLbs * FRONT_SHARE;
  const rearLoad = totalLbs * REAR_SHARE;

  const frontPsi = computeSide(
    frontLoad,
    input.frontWidthMm,
    input.surface,
    input.setup,
    input.style,
  );
  const rearPsi = computeSide(
    rearLoad,
    input.rearWidthMm,
    input.surface,
    input.setup,
    input.style,
  );

  return {
    frontPsi,
    rearPsi,
    frontBar: barFromPsi(frontPsi),
    rearBar: barFromPsi(rearPsi),
    range: PRESSURE_RANGE[input.surface],
  };
}

export function formatPressure(value: number, unit: PressureUnit): string {
  if (unit === "psi") return value.toFixed(1);
  return value.toFixed(2);
}

export function pressureUnitLabel(unit: PressureUnit): string {
  return unit === "psi" ? "PSI" : "BAR";
}

export function generateTip(
  input: CalcInput,
  result: CalcResult,
): string {
  const { surface, setup, style } = input;
  const { rearPsi } = result;

  if (surface === "road") {
    if (style === "a")
      return `Race day: stiffer casing rolls faster on smooth tarmac at ${rearPsi.toFixed(0)} PSI.`;
    if (style === "c")
      return "Prioritizing comfort — lower pressure absorbs road chatter and improves grip on rough chipseal.";
    return setup === "tubeless"
      ? "Tubeless setup lets you safely run 10–15% lower than tubed for better rolling resistance and grip."
      : "For wet or rough roads, drop 3–5 PSI from these values for extra traction.";
  }

  if (surface === "gravel") {
    if (style === "a")
      return "Fast gravel: keep pressure on the higher end to minimize drag on packed surfaces.";
    if (style === "c")
      return `Adventure riding favors lower pressure — run ${rearPsi.toFixed(0)} PSI for chunky terrain and loaded bikes.`;
    return "For mixed terrain, start with these values and drop 1–2 PSI if you feel tire bounce on descents.";
  }

  if (style === "a")
    return "XC racing: higher pressure reduces rolling resistance on hardpack and firm singletrack.";
  if (style === "c")
    return `Enduro grip: ${rearPsi.toFixed(0)} PSI maximizes traction on steep, rocky descents — consider inserts.`;
  return "Trail riding: trust the rear tire for braking traction and let the front tire carve corners.";
}
