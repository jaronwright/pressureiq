# PressureIQ — Tire Pressure Calculator

A modern, mobile-first tire pressure calculator PWA inspired by SILCA, Wolf Tooth, and SRAM pressure tools. Built with Next.js 16, TypeScript, and Tailwind CSS.

## Features

- **Smart Pressure Calculation** — based on the SILCA methodology (Frank Berto formula), accounting for rider weight, bike weight, tire width, surface type, and setup
- **Dual Unit Support** — toggle between lbs/kg and PSI/Bar
- **Three Surface Modes** — Road, Gravel, MTB with contextual riding style options
- **Tubed / Tubeless** — automatic pressure adjustment (~12% reduction for tubeless)
- **Animated Arc Gauges** — smooth SVG speedometer-style gauges for front and rear
- **Real-time Updates** — results recalculate instantly as you change inputs
- **PWA Ready** — installable on iOS and Android, works offline

## Screenshots

| Input Form | Road Results | Gravel Mode | MTB Mode |
|:-----------:|:------------:|:-----------:|:--------:|
| ![Initial](./pressureiq-initial.png) | ![Road](./pressureiq-v2.png) | ![Gravel](./pressureiq-gravel.png) | ![MTB](./pressureiq-mtb.png) |

### Bar (Metric) View
![Bar view](./pressureiq-road-bar.png)

## Calculation Algorithm

Based on the Frank Berto / SILCA methodology:

```
frontLoad = (riderWeight + bikeWeight) × 0.40
rearLoad  = (riderWeight + bikeWeight) × 0.60

baseFront = (frontLoad × 153) / (tireWidthMM_front²)
baseRear  = (rearLoad  × 153) / (tireWidthMM_rear²)

Multipliers:
  surface: road=1.0, gravel=0.85, mtb=0.70
  setup:   tubed=1.0, tubeless=0.88
  style:   race/fast/xc=1.05, endurance/mixed/trail=1.0, comfort/adventure/enduro=0.93

frontPSI = baseFront × surfaceMultiplier × setupMultiplier × styleMultiplier
rearPSI  = baseRear  × surfaceMultiplier × setupMultiplier × styleMultiplier
```

Pressure is clamped to realistic ranges: Road 50-130 PSI, Gravel 18-75 PSI, MTB 12-45 PSI.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **PWA:** Web manifest + iOS meta tags
- **Gauges:** Custom SVG arc animations (zero dependencies)

## Getting Started

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

Inspired by [SILCA](https://silca.cc/pages/tire-pressure-calculator), [Wolf Tooth](https://www.wolftoothcomponents.com/pages/tire-pressure-calculator), and [SRAM AXS](https://axs.sram.com/tire-pressure).
