# Horizon-Scrape — Ambient Optical Smog Canvas

> Local simulation of horizon haze and visibility. No photo is uploaded, and no live sensor is read.

A photo-derived haze proxy is not a calibrated PM2.5 measurement. Humidity, lighting, distance, and camera processing can change visibility without changing particulate mass.

## Implemented

- Five seeded observations, all marked `simulated`. Visibility comes from `calculateVisibilityDistanceKm` using optical attenuation, not from PM2.5.
- Dual-stage comparison slider: simulated haze versus a simulated clear horizon. The split has a labelled range input.
- City observation map with a 24-hour scrubber, playback, and a toggle for simulated PM2.5 sensor markers.
- Observation detail card with humidity, sun angle, quality score, camera text, and methodology notes.
- Accessible observation table and a Methodology view.
- **+ Simulate Observation** opens a dialog. Brightness, sharpness, and horizon sliders create a local entry. There is no file input and no photo upload. Reloading clears added entries.
- The dialog traps Tab, closes on Escape, and returns focus to the opener.
- Keyboard shortcuts: `1-3` select observations, `M` map/table, `U` open the simulator.
- `createSimulatedObservation` accepts `now` and `random` for reproducible tests.
- `npm run test:demo` and source-level `npm run test:a11y`. The a11y script is not a browser test and not a screen-reader test.

Some fixtures include simulated PM2.5 examples, including a simulated BAM-1020 collocation. Those numbers are demo labels. They are not monitor readings.

Stack in this folder: React 19, TypeScript, and Vite. Runtime dependencies in `package.json` are `react`, `react-dom`, and `lucide-react`.

## Proposed, not implemented

These items remain from the earlier design brief:

- Real photo capture or upload, composition guidance tied to an image, and retake after a failed image check
- Dark-channel or other image-processing pipeline on a user photo
- Live official monitors, crowdsourced storage, or a backend
- Next.js, Tailwind CSS, FastAPI, OpenCV, Gemini, Supabase, or a licensed map service
- Multi-day history beyond the 24-hour scrubber
- Removing a submitted observation from a shared store

## Run

Local development port is **5175**. The suite hub is on **5180**.

```bash
npm ci
npm run dev
npm run test:demo
npm run test:a11y
npm run typecheck
npm run build
```

Open `http://localhost:5175/horizon-scrape/` after `npm run dev`.

## Two-minute demonstration

1. Open the observatory. The banner says observations, submissions, and PM2.5 values are simulated.
2. Move the comparison split and the 24-hour scrubber. Select another observation.
3. Open Methodology and read the PM2.5 boundary.
4. Open **+ Simulate Observation**, keep the default sliders, and add the Central Basin Outlook entry.
5. Reload the page. The added entry is gone.

Screen-reader checks: **NOT VERIFIED**.
