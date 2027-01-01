# Agent Guidance

This repository is a mobile-first Expo application named **Wenut**. React Native and Expo/Expo Router conventions take priority over web assumptions.

## Current implementation

- Expo SDK 57, React 19, React Native 0.86
- Expo Router with the entry point in `src/app`
- NativeWind 4 and Tailwind CSS 3 for utility styling
- TypeScript with strict mode
- `lucide-react-native` for icons
- `react-native-gifted-charts` for chart primitives
- Four tab screens: Timer, Log, Statistics, and Settings
- The Timer screen currently owns session selection, countdown state, custom session creation, and the progress chart
- Sessions and custom session durations are currently in React state and are not persisted
- `src/lib/time.ts` contains date/time formatting helpers

Do not claim that SQLite, Zustand, notifications, persistent timers, or other persistence libraries exist until they are present in `package.json` and implemented.

## Before changing Expo or React Native code

1. Read `package.json` and use the installed Expo SDK major version.
2. For installed Expo APIs, follow the versioned documentation for that SDK:
   `https://docs.expo.dev/versions/v57.0.0/`
3. For general Expo corrections or new APIs, use `https://docs.expo.dev/llms.txt`.
4. Use `npx expo install <package>` for Expo-compatible dependencies.
5. Use `npx expo lint` and `npx tsc --noEmit` after application changes.

If Bun and `bun.lock` are present, use `bunx` for package CLI operations. Otherwise, use `npx`.

## Project structure

```text
src/
  app/                  Expo Router routes and layouts
    _layout.tsx         Root navigator and global setup
    index.tsx           Redirect into the tab navigator
    (tabs)/             Bottom-tab routes
      _layout.tsx
      timer.tsx
      log.tsx
      statistics.tsx
      settings.tsx
  components/           Reusable UI; create feature folders when components grow
    timer/              Timer-specific reusable components
    statistics/         Statistics cards and charts
    log/                Session-log table components
    settings/           Duration and preference controls
    ui/                 Shared buttons, cards, controls, sheets, and headers
  lib/                  Pure helpers and integrations without route ownership
  global.css            Tailwind/NativeWind directives
assets/
  design/               Design references and screenshots
  images/               Expo and app imagery
```

Rules for structure:

- Every file in `src/app` is a route or layout. Put reusable UI, state, utilities, and data access outside the route tree.
- Keep route files as composition/orchestration screens. Extract meaningful UI and logic as the files grow.
- Group feature code by domain (`timer`, `statistics`, `settings`) instead of by implementation type.
- If a route is renamed or moved, update `src/app/(tabs)/_layout.tsx`, redirect targets, links, and typed-route references together.
- Do not create `ios/` or `android/` directories manually. Configure native behavior in `app.json` or a config plugin.

## Routing

- Use Expo Router from `expo-router`; do not introduce React Navigation directly.
- Route files belong under `src/app`.
- Use `Link`, `router`, and `useLocalSearchParams` from `expo-router` for navigation.
- Preserve safe-area, status-bar, keyboard, and tab behavior across iOS, Android, and web.

## Styling

- Use NativeWind `className` utilities for layout and visual styling.
- Use inline `style` only for dynamic values or APIs that require it.
- Read `tailwind.config.js` before adding or using theme colors.
- Keep the same utility and theme conventions across all three platforms.
- Use a calm, dark-first visual direction with clear text labels and sufficient contrast.
- Never rely on color alone to communicate state or session type.
- Keep interactive targets at least 44px tall and respect the 8px spacing rhythm.
- Use tabular numerals for countdowns and numeric readouts with `fontVariant: ['tabular-nums']`.

## Engineering rules

- Keep TypeScript strict: no `any`, implicit fallbacks, or unchecked casts.
- Prefer derived state over duplicate state.
- Pure calculations belong in `src/lib` and must be testable.
- Feature components should receive explicit props and avoid route-specific coupling.
- Use stable keys, memoize only when it provides measurable benefit, and avoid unnecessary re-renders.
- Clean up intervals, subscriptions, animations, and event listeners.
- Handle empty, loading, error, and invalid-duration states explicitly.
- Preserve user input and timer state when only the presentation changes.
- Run lint and type-checking for every code change; run targeted platform checks when behavior is platform-specific.

## Timer correctness

Before implementing persistence or background behavior, choose and document the timer architecture. A countdown must not rely on interval callbacks as the source of truth.

- Store a deadline/`endTimestamp` for a running timer.
- Recompute the remaining duration from `endTimestamp - Date.now()`.
- Account for pause/resume accurately instead of counting paused wall-clock time.
- Cleanly handle app backgrounding and the `AppState` active transition.
- Validate custom durations and make bounds explicit.
- Preserve existing timer behavior unless a request intentionally changes it.

If notifications are added, use `expo-notifications` with SDK-compatible APIs, cancel stale schedules on pause/reset/skip, and reschedule from the authoritative deadline.

## Data and persistence

Do not add SQLite, Zustand, AsyncStorage, or a repository layer unless the feature requires persistence and the change includes a migration/design decision.

For persisted sessions:

- Keep SQL and database lifecycle code isolated from React components.
- Store raw session records rather than stale aggregate-only values.
- Use local date keys for grouping and Unix timestamps for duration calculations.
- Keep totals, ratios, and chart transformations as pure functions.
- Add focused tests for date boundaries and paused-duration calculations.

## Design assets

The primary design reference is `assets/design/wenut_design_system.md`. Existing HTML and PNG references under `assets/design` are visual references, not runtime components.

Use the reference as guidance for:

- Colors and semantic session accents
- Inter-style typography hierarchy
- Spacing, radii, and touch targets
- Cards and tonal surfaces
- Calm, concise interface copy

The app currently uses a smaller Tailwind theme in `tailwind.config.js`. Use that theme for implementation until an application-wide design token system is introduced and configured.

## Validation

Before finishing:

1. Inspect the final diff for unrelated changes.
2. Run `npx expo lint`.
3. Run `npx tsc --noEmit`.
4. Check platform-sensitive behavior on web and at least one mobile target when available.
