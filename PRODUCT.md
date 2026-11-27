# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Installable PWA; one codebase for phone and laptop.

## Users

Ian first, then friends, then maybe the public. Build for one experienced lifter now, but keep first-run and empty states working for a newcomer.

The main usage scene: **on a phone, mid-workout, between sets.** One hand, often sweaty or chalky, under harsh or dim gym lighting. The laptop is secondary: reviewing history and editing splits at a desk.

## Product Purpose

A clean, nature-inspired weightlifting tracker. Logging every set (reps and weight) is the core job. The landscape is the quiet reward: the sky over Today brightens as sets are logged, and the This week landscape draws in one more layer for every session completed.

Success: logging a set is faster than a notes app, and the week view makes consistency visible without turning training into a game.

## Positioning

Serious set-by-set logging in a calm visual world. No points, currency, streak pressure or mascots.

## Operating Context

- Weightlifting only (no cardio, no classes).
- The user picks a preset split or builds their own, then picks the exercises for each day.
- Ian's split: Push / Pull / Legs / Upper / Shoulders & Arms, 5 sessions a week.
- Local-first: works offline in the gym; data lives on the device (IndexedDB).

## Capabilities and Constraints

- Data layer (`src/data/`): splits, exercises, workouts, settings (weight unit, default lb; scene, default forest).
- Session logic (`src/workout/`): day rotation, prefill from last time, undo, draft that survives reloads.
- Landscapes (`src/scene/`): forest, alpine and coast, generated as deterministic SVG silhouettes. Chosen on the This week tab.
- Undecided: whether a rest timer is in scope.

## Brand Commitments

- Name: Ridgeline.
- Grown-up and clean. Nature supplies the atmosphere; the UI chrome stays quiet.
- Landscape art bar: layered silhouettes with atmospheric depth (far ranges sky-tinted, near ones basalt), organic edges, soft mist. Never stacked primitive shapes.

## Evidence on Hand

No photography, users or testimonials exist. Do not invent any.

## Product Principles

1. Logging speed beats everything during a session: big targets, fewest taps, previous numbers prefilled.
2. Reward consistency, never volume, so nothing pushes unsafe training.
3. Calm over celebration: a finished session is acknowledged, not applauded.
4. Offline and private by default; accounts and sync come later if friends need them.

## Accessibility & Inclusion

Gym conditions: high contrast, large tap targets (48px or more for logging controls), legible numbers at arm's length. Respect `prefers-reduced-motion`.
