# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Dev server at localhost:5173 (?gallery shows every animal)
npm run check        # tsc -b + ESLint + Vitest — run before committing
npm run build        # Production build → dist/ (includes the service worker)
npm run preview      # Serve dist/ to test the PWA / offline mode
npm run cap:sync     # Build + sync web assets and plugins to android/
npm run cap:android  # Open Android Studio
```

Debug APK after `cap:sync`: `cd android && ./gradlew assembleDebug`.

## Architecture

React 19 + Vite 8 + TypeScript (strict), wrapped with **Capacitor 8** for Android and shipped as an installable PWA. The React Compiler (Babel preset in `vite.config.ts`) memoises components, so hand-written `useMemo`/`useCallback` is unnecessary.

### Layers
```
src/
  domain/     Pure logic, no React: types, catalog (animals, colours, default tasks),
              evening.ts (day keys, 04:00 rollover, weeks, streaks), routine.ts,
              legacy.ts (migration from the old v5 storage keys). Unit-tested.
  store/      Zustand store persisted to Capacitor Preferences (localStorage in the
              browser). preferencesStorage falls back to legacy data on first run.
              hooks.ts: useToday (clock-driven), useRoutine, useStars, useHydrated.
  platform/   Browser/native integration: navigation (history-based routing),
              layers (overlay stack for the back button), native (Android back
              button), sounds (Web Audio music box), feedback (sound + haptics).
  animals/    Animal.tsx renders the liquid-fill SVG character; art.tsx holds the
              artwork for each animal on a 120×120 grid.
  ui/         Shared components (Button, Screen, Sheet, HoldButton, Toggle,
              ProgressSegments, Confetti, NightSky, Moon) + CSS Modules.
  features/   Screens: home, routine (checklist + celebration), onboarding, parent.
```

### Routing and the back button
Hash routes via wouter (`/`, `/child/:id`, `/parent`, `/parent/tasks`, `/edit-child/:id`, `/welcome`, `/setup/*`). **The URL is the single source of truth** — never keep "current screen" in state.

- Navigate only with `push` / `replace` / `back` / `resetTo` from `src/platform/navigation.ts`, and call `push` synchronously inside a user gesture (Chrome skips history entries created without one, which made the old PWA close on back).
- On-screen back buttons call `back()` (= `history.back()`), so the history stack and the visible screen never drift apart.
- Each history entry stores `{ depth }`; a cold start always normalises to `#/` at depth 0.
- Overlays: native `<dialog>` (`ui/Sheet.tsx`) closes on the Android back gesture by itself in the PWA. Inside Capacitor, overlays register with `pushLayer` and `setupBackButton` closes the top one first.

### Data
`STORE_KEY` / `STORE_VERSION` live in `src/store/storeVersion.ts`; bump the version and add a `migrate` step when the persisted shape changes. Progress is stored per evening (`evening.day`); a day rolls over at `NEW_EVENING_HOUR` (04:00).

### Styling
CSS Modules + design tokens in `src/styles/global.css`. Child colours are OKLCH driven by `--hue` (and `--lift`), so one variable re-tints a component. Respect `prefers-reduced-motion` (Motion's `MotionConfig reducedMotion="user"` is set in `App.tsx`). UI text is Finnish.

### Capacitor
`capacitor.config.json` — app ID `fi.iltatoimet.app`, webDir `dist`. Icons and splash images in `android/app/src/main/res` and `public/` were generated from the same artwork. Run `npm run cap:sync` after any web change before building the APK.
