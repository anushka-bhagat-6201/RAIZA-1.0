# RAIZA — MAX30100 Optical Hemoglobin Screening Interface

Browser-based screening console for a MAX30100 optical hemoglobin sensor, built with
React 19, Vite and Tailwind CSS v4. Connects to the sensor over Web Serial (9600 baud,
Chrome/Edge) and runs a 10-second, 3-stage scan with patient profile caching (2.5 h),
CSV record export and a browser-only demo mode.

## Requirements

- Node.js 20+
- Chrome or Microsoft Edge for Web Serial device access

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the Vite dev server on port 3000   |
| `npm run build`     | Type-check and build to `dist/`          |
| `npm run preview`   | Preview the production build             |
| `npm run typecheck` | Run TypeScript without emitting          |

## Serial protocol

The firmware sends newline-terminated messages over serial:

- `READY`, `FINGER_START`, `FINGER_REMOVED`, `FINGER_RESUMED`, `COMPLETE`, `STOP`, `NO_FINGER_ON_START`
- `DIST:<mm>` (ignored by the UI)

The app writes single-character commands back: `R` (reset), `W` (arm re-evaluation).

## Project structure

- `src/App.tsx` — landing page layout wrapping the screening console
- `src/components/ScreeningConsole.tsx` — serial I/O, scan state machine, UI
- `src/components/*Section.tsx` — marketing/explainer sections
- `src/utils/raizaStorage.ts` — profile cache (2.5 h TTL) and CSV export
- `src/types/raiza.ts` — shared types, categories and Web Serial typings
