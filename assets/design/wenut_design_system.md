---
name: "Wenut Focus System"
description: "A calm, tactile dark-first design system for the Wenut Pomodoro and time-tracking mobile app, pairing deep slate surfaces with semantic session accents and tabular Inter typography."
---

## Overview

Wenut is a modern, minimal Pomodoro focus and time-tracking app for iOS and Android (React Native + Expo aesthetic, 390x844 viewport). The interface is designed to quiet distractions during deep work while making time logs and productivity patterns effortless to scan.

- **Brand Personality:** Calm, deliberate, uncluttered, and quietly motivating.
- **Design Style:** Dark-first **Minimalism** with crisp tonal layering (`#0F172A` canvas, `#1E293B` elevated cards, `#334155` subtle hairline dividers) and a clean light-mode counterpart. Generous whitespace, 16px rounded cards, and tabular numerals keep timers and tables steady and legible.

## Colors

The palette anchors on deep slate neutrals for zero-glare focus in dark mode, with three distinct semantic session accents:

- **Focus / Work (`#F59E0B`):** Warm amber/terracotta for active work timers, primary Play/Pause actions, and Work badges.
- **Rest / Break (`#14B8A6`):** Calm teal for rest intervals, recovery indicators, and Rest badges.
- **Study (`#6366F1`):** Focused indigo for study sessions, coding/learning tags, and breakdown bars.

Never use color alone to convey session type—always pair accent hues with clear text labels or icons.

```yaml
colors:
  focus-amber: "#F59E0B"
  focus-amber-soft: "#472A00"
  rest-teal: "#14B8A6"
  rest-teal-soft: "#003731"
  study-indigo: "#6366F1"
  study-indigo-soft: "#1E1B4B"
  coding-sky: "#38BDF8"
  coding-sky-soft: "#0C4A6E"
  reading-rose: "#FB7185"
  reading-rose-soft: "#4C0519"
  light:
    primary: "#B45309"
    on-primary: "#FFFFFF"
    secondary: "#0F766E"
    on-secondary: "#FFFFFF"
    tertiary: "#4F46E5"
    on-tertiary: "#FFFFFF"
    surface: "#F8FAFC"
    on-surface: "#0F172A"
    surface-container: "#FFFFFF"
    on-surface-container: "#0F172A"
    surface-elevated: "#F1F5F9"
    on-surface-muted: "#475569"
    outline: "#CBD5E1"
    error: "#DC2626"
    on-error: "#FFFFFF"
  dark:
    primary: "#F59E0B"
    on-primary: "#2A1700"
    secondary: "#14B8A6"
    on-secondary: "#00201C"
    tertiary: "#818CF8"
    on-tertiary: "#0F172A"
    surface: "#0F172A"
    on-surface: "#F8FAFC"
    surface-container: "#1E293B"
    on-surface-container: "#F8FAFC"
    surface-elevated: "#283044"
    on-surface-muted: "#94A3B8"
    outline: "#334155"
    error: "#F87171"
    on-error: "#410002"
```

## Typography

**Inter** serves as the single superfamily across display timers, section headings, table cells, and controls. All numeric readouts—countdown clocks, logged hours, KPI totals, and ratios—must apply `tabular-nums` so digits never jitter during countdowns or column scanning.

```yaml
typography:
  timer-display:
    fontFamily: "Inter"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 64px
    letterSpacing: -1.5px
  timer-display-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Wenut targets a mobile-first **390x844** viewport with a 4-tab bottom navigation bar (`Timer`, `Log`, `Stats`, `Settings`). An 8px base rhythm (with a 4px half-step) governs all padding, card gaps, and touch targets (minimum 44px height for interactive controls).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on **tonal surface stepping** paired with **1px low-contrast borders** (`#334155` in dark mode, `#CBD5E1` in light mode) rather than heavy drop shadows. Elevated sheets, floating action buttons, and active tab indicators use subtle tinted surface separation so the canvas feels crisp and native to React Native + Expo.

## Shapes

Cards, KPI tiles, and bottom sheets use a consistent **16px** (`rounded-lg`) corner radius. Segmented controls and filter pills use **9999px** (`rounded-full`) or **12px** (`rounded-md`) for nested inner elements so inner radii step down naturally from outer containers.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and tactile, echoing native iOS/Android spring responsiveness without decorative loops. State changes (pill selection, toggles, button presses) resolve in 120ms; bottom sheets and detail drawers enter smoothly over 240ms.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Concise, calm, and direct. No motivational clichés or filler copy.
- **Capitalisation:** Title Case for screen headers and tab labels (`Session Log`, `Work / Rest Ratio`); Sentence case for helper text, toggles, and notes.
- **Numbers & Dates:** Tabular numerals everywhere. Durations in `25:00` or `3h 20m` format; table hours in decimal `2.5h` format; dates as `Jan 01`.
- **Actions:** Clear verb-first labels (`Export CSV`, `Save Session`, `Reset Timer`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
