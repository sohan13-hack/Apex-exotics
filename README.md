# APEX EXOTICS

An interactive hypercar showcase featuring 11 flagship supercars and hypercars with verified photography, interactive 2D and 3D engineering hotspots, real-time exhaust audio synthesis, and side-by-side performance comparisons.

**Live Site:** [https://apex-exotics.sohanjana2013.workers.dev](https://apex-exotics.sohanjana2013.workers.dev)

---

## Featured Collection (11 Hypercars)

| # | Model | Year | Power | Top Speed |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Ferrari SF90 Stradale | 2022 | 1,000 PS (986 hp) | 340 km/h (211 mph) |
| 2 | Ferrari 296 GTB | 2022 | 830 PS (819 hp) | 330 km/h (205 mph) |
| 3 | Lamborghini Revuelto | 2024 | 1,015 PS (1,001 hp) | 350 km/h (217 mph) |
| 4 | Lamborghini Temerario | 2025 | 920 PS (907 hp) | 343 km/h (213 mph) |
| 5 | McLaren 750S | 2023 | 750 PS (740 hp) | 332 km/h (206 mph) |
| 6 | Porsche 911 GT3 RS | 2023 | 525 PS (518 hp) | 296 km/h (184 mph) |
| 7 | Bugatti Chiron | 2018 | 1,500 PS (1,479 hp) | 420 km/h (261 mph) |
| 8 | Bugatti Tourbillon | 2024 | 1,800 PS (1,775 hp) | 445 km/h (276 mph) |
| 9 | Koenigsegg Jesko | 2021 | 1,600 PS (1,578 hp) | 483 km/h (300+ mph est.) |
| 10 | Pagani Utopia | 2023 | 864 PS (852 hp) | 350 km/h (217 mph) |
| 11 | Aston Martin Valhalla | 2025 | 1,012 PS (998 hp) | 350 km/h (217 mph) |

---

## Core Features

- **Interactive 2D Engineering Hotspots**: Color-coded, accessible markers positioned accurately on visible headlights, bonnets, engines, doors, wheels, and cockpits, with non-visible components presented as action buttons below each photo.
- **Interactive 3D Showroom**: Official Sketchfab 3D viewer embeds with 360° orbit rotation, zoom controls, directional keyboard navigation, reduced-motion awareness, and world-space pins synchronized to the camera.
- **Compare & Specs Archives**: Side-by-side comparison selector across all 11 hypercars and a searchable specifications directory with heritage notes and credits.
- **Exhaust Audio Synthesizer**: Web Audio engine profile tailored to V6, V8, V12, W16, and Flat-6 powertrains with one-click revving.
- **Coordinate Calibration Mode (`?calibrate=1`)**: Interactive editor for repositioning 2D hotspot coordinates and 3D world-space anchors, complete with JSON export.
- **In-App Readme Page**: Accessible directly from the main navigation bar with documentation, controls, attributions, and the live deployment link.

---

## Local Development

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start the Vite development server on port `3000`.
- `npm run build` — Build the production bundle into `dist/`.
- `npm run lint` — Run TypeScript typechecking (`tsc --noEmit`).
- `npx tsx --test src/utils/hotspot3d.test.ts` — Run unit tests for 3D hotspot visibility, camera math, and dataset integrity.

---

## Attributions

All photography is sourced from Wikimedia Commons under Creative Commons licenses, and 3D models are embedded via the official Sketchfab Viewer API with creator and license attributions displayed inside the app.
