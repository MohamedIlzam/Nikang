---
name: "Saviya Design System"
description: "Warm, trustworthy Sri Lankan zero-cost community sharing marketplace built on Jaffna Ocean Teal, Turmeric Amber, and Tactile Rounded surfaces."
---

## Overview

Saviya is a community-driven, zero-cost sharing marketplace across Sri Lanka where everyday people, university students, and families give away items they no longer need, discover useful free items nearby, and post public wanted requests. The visual language is calm, sincere, and immediately approachable—never transactional or commercial. Crisp off-white surfaces evoke clean daylight, deep ocean teal anchors primary actions and trust, and warm turmeric amber highlights community requests and urgent pickups.

## Colors

The palette pairs a deep **Jaffna Ocean Teal** primary (`#00444C` / `#135D66`) with a warm **Turmeric Amber** secondary (`#8C5000` / `#FFA038`) on crisp, neutral-tinted off-white surfaces (`#F8FAFA`). Status tokens clearly distinguish **Available / Free** items from **Urgent Pickups** and **Wanted Requests** without using price tags or commercial badges.

- **Primary:** Anchors navigation, primary CTAs ("Give Away an Item", "Request Item"), and active filters.
- **Secondary:** Highlights "Wanted Requests", community fulfilment prompts, and saved-search alerts.
- **Semantic Status:** `success` marks Available / Free items; `urgent` marks items with an imminent collection deadline; `error` is reserved for destructive actions, form validation, and reporting.

```yaml
colors:
  success: "#166534"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  urgent: "#B45309"
  on-urgent: "#FFFFFF"
  urgent-container: "#FEF3C7"
  on-urgent-container: "#78350F"
  light:
    primary: "#00444C"
    on-primary: "#FFFFFF"
    primary-container: "#135D66"
    on-primary-container: "#93D4DE"
    secondary: "#8C5000"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFA038"
    on-secondary-container: "#6B3C00"
    tertiary: "#5D330E"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#794923"
    on-tertiary-container: "#FEBB8C"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8FAFA"
    on-background: "#191C1D"
    surface: "#F8FAFA"
    surface-dim: "#D8DADB"
    surface-bright: "#F8FAFA"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F4F4"
    surface-container: "#ECEEEE"
    surface-container-high: "#E6E8E9"
    surface-container-highest: "#E1E3E3"
    on-surface: "#191C1D"
    surface-variant: "#DBE4E6"
    on-surface-variant: "#3F484A"
    outline: "#6F797A"
    outline-variant: "#BFC8CA"
    inverse-surface: "#2E3131"
    inverse-on-surface: "#EFF1F1"
    inverse-primary: "#91D1DB"
  dark:
    primary: "#91D1DB"
    on-primary: "#00363C"
    primary-container: "#135D66"
    on-primary-container: "#93D4DE"
    secondary: "#FFB873"
    on-secondary: "#4A2800"
    secondary-container: "#D27C10"
    on-secondary-container: "#321900"
    tertiary: "#FBB889"
    on-tertiary: "#4E2603"
    tertiary-container: "#794923"
    on-tertiary-container: "#FEBB8C"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111414"
    on-background: "#E1E3E3"
    surface: "#111414"
    surface-dim: "#111414"
    surface-bright: "#363A3A"
    surface-container-lowest: "#0B0F0F"
    surface-container-low: "#191C1D"
    surface-container: "#1D2021"
    surface-container-high: "#272A2B"
    surface-container-highest: "#323536"
    on-surface: "#E1E3E3"
    surface-variant: "#3F484A"
    on-surface-variant: "#BFC8CA"
    outline: "#899294"
    outline-variant: "#3F484A"
    inverse-surface: "#E1E3E3"
    inverse-on-surface: "#2E3131"
    inverse-primary: "#226770"
```

## Typography

**Radio Canada Big** brings friendly, contemporary clarity to headlines and section titles, **Plus Jakarta Sans** provides warm, highly legible body copy and UI labels across English, Sinhala, and Tamil contexts, and **Spline Sans Mono** handles distances (`2.4 km`), timestamps, and item counts with crisp `tabular-nums` alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Radio Canada Big"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Radio Canada Big"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Responsive Fixed-Max-Width Grid** on desktop (`max-w-7xl`, 1280px container, 24px page margins, 16px–24px card grid gutters) and a **Fluid Single-to-Two-Column Grid** on tablet and mobile (`16px` page margins, `12px–16px` gutters). Every spacing value is built on an `8px` base grid with a `4px` half-step for tight icon-to-label alignment.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **Tonal Layers** paired with **Low-Contrast Outlines** (`outline-variant` at subtle opacity) and **Soft Ambient Shadows** on interactive cards at hover. Base page backgrounds sit on `surface`, cards rest on `surface-container-lowest` (`#FFFFFF`), and secondary bands (such as Wanted Requests or Urgent Pickups) use `surface-container-low` (`#F2F4F4`) to create calm separation without heavy borders.

## Shapes

**Tactile Rounded** geometry makes the marketplace feel welcoming and everyday: `16px` (`rounded-lg`) for product and request cards, `12px` (`rounded-md`) for inputs, search bars, and dropdowns, and `9999px` (`rounded-full`) for category filter chips, status pills, and primary action buttons.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and reassuring. Hover transitions, bookmark toggles, and filter chip selections settle in `120ms`, while drawers and modals enter in `240ms` with a decelerating curve. Only `transform`, `opacity`, and color properties animate.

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
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, neighbourly, practical, and clear. Avoids commercial sales language ("Buy", "Price", "Deal", "Checkout") and uses sharing terminology ("Free to collect", "Give away", "Request item", "Offer to fulfil").
- **Capitalisation:** Sentence case for headings, labels, buttons, and category names; Title Case only for proper nouns and Sri Lankan city/town names.
- **Button & action labels:** Verb-first phrases naming the outcome (`Give Away an Item`, `Request This Item`, `Post Wanted Request`, `Save Search`).
- **Units & locale:** Distances always in kilometres (`2.4 km away`), dates in readable relative or short local format (`Posted 2h ago`, `Collect by Dec 24`). Language switcher in the header supports `EN`, `සිං` (Sinhala), and `தமிழ்` (Tamil), defaulting to English.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
