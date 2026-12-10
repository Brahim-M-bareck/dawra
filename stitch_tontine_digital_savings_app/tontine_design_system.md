---
name: "Tontine — Supabase Dark"
description: "Minimalist, flat, developer-dashboard dark theme inspired by Supabase for the Tontine digital savings circle web app."
---

## Overview

Tontine is a mobile-first digital savings circle web app for friends and family, built with the crisp, technical clarity of a Supabase developer dashboard. The interface feels trustworthy, transparent, and effortless—stripping away financial clutter in favor of high-contrast dark surfaces, 1px hairline borders, tabular numerals, and vibrant emerald accents that signal active states and completed contributions.

- **Style:** Minimalist flat dark UI with 1px structural borders and zero heavy shadows.
- **Audience:** Friends and family groups managing monthly savings circles (*tontines*) in French, from mobile phones and shared projector screens during live draws.

## Colors

The palette is strictly dark-first, anchored by Supabase's signature deep charcoal canvas (`#1C1C1C`), elevated card panels (`#232323`), and 1px hairline borders (`#2E2E2E`), punctuated by Supabase Green (`#3ECF8E`) for primary actions, live indicators, and paid statuses.

- **Primary (`#3ECF8E`):** Used for primary CTA buttons ("Recevoir le lien magique", "Créer un groupe", "Tirer au sort"), active states, focus rings, and the live pulsing indicator. Paired with deep forest text (`#002112`) for crisp legibility.
- **Surfaces (`#1C1C1C` / `#232323` / `#282828`):** Deep neutral charcoal layers create subtle hierarchy without drop shadows.
- **Typography (`#EDEDED` / `#A0A0A0`):** Crisp off-white for headings and member names; muted neutral gray for secondary metadata, subtitles, and footer notes.
- **Status Badges:** "Payé" uses a dark emerald container (`#003822`) with `#3ECF8E` text and border; "En attente" uses a neutral container (`#282828`) with `#A0A0A0` text.

```yaml
colors:
  primary: "#3ECF8E"
  on-primary: "#002112"
  primary-hover: "#2BC282"
  primary-container: "#003822"
  on-primary-container: "#3ECF8E"
  surface: "#1C1C1C"
  on-surface: "#EDEDED"
  surface-container: "#232323"
  on-surface-container: "#EDEDED"
  surface-container-high: "#282828"
  on-surface-container-high: "#EDEDED"
  surface-container-lowest: "#161616"
  on-surface-variant: "#A0A0A0"
  outline: "#2E2E2E"
  outline-variant: "#3E3E3E"
  success: "#3ECF8E"
  on-success: "#002112"
  success-container: "#003822"
  on-success-container: "#3ECF8E"
  pending: "#282828"
  on-pending: "#A0A0A0"
  error: "#FF5449"
  on-error: "#410002"
```

## Typography

**Inter** serves as the sole sans-serif typeface for all UI headings, body copy, table cells, and buttons—delivering a compact, tidy, developer-dashboard feel. **JetBrains Mono** is used exclusively for invitation codes (`#A4F8D1` / `#EDEDED` in mono boxes) and tabular numeric alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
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
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.5px
```

## Layout & Spacing

A mobile-first single-column fluid layout (`max-w-md` centered container on larger viewports, full-bleed on 390px mobile) with generous 16px page gutters and a strict 4px/8px spacing rhythm. The Draw screen uses a centered fullscreen layout suitable for both mobile and projector viewing.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

**Low-contrast outlines:** Minimal and flat with zero heavy drop shadows. Hierarchy is achieved exclusively through surface stepping (`#1C1C1C` canvas → `#232323` cards/panels → `#282828` interactive hover/inputs) and crisp `1px solid #2E2E2E` borders. The sole exception is the fullscreen Draw screen reveal, where a subtle emerald glow highlights the drawn order numbers.

## Shapes

Consistent `8px` (`DEFAULT`) rounded corners across cards, buttons, inputs, and modals, with `4px` for compact checkboxes/code tags and `9999px` (`full`) for status badge pills, avatars, and toggles.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, understated developer-tool transitions. Button hover and active states (`scale-[0.98]` on active, smooth color shift) respond within 120ms. The live indicator uses a gentle pulse animation on the green dot. On the Draw screen, names shuffle briskly before settling into their final numbered positions with an emerald reveal glow.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language:** All UI text, labels, placeholders, and statuses are written in natural, concise French.
- **Tone:** Friendly, clear, and transparent—never bureaucratic or overly formal.
- **Capitalisation:** Sentence case throughout (`Mes groupes`, `Créer un groupe`, `En attente`, `Tirer au sort`).
- **Numbers & Currency:** Use space as thousands separator and `MRU` currency unit (`5 000 MRU / mois`, `10 000 MRU / mois`) with `tabular-nums`.
- **Footer Disclaimer:** Always include the exact transparency note on the group page: *"Cette app suit les cotisations, elle ne déplace pas d'argent."*

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
