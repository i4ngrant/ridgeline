# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Installable PWA; one codebase for phone and laptop.

## Users

Ian first, then friends, then maybe the public. Build for one experienced lifter now, but keep first-run and empty states working for a newcomer, since friends are the next audience.

The main usage scene: **on a phone, mid-workout, between sets.** One hand, often sweaty or chalky, under harsh or dim gym lighting, with a rest timer running in their head. The laptop is secondary: reviewing history and editing splits at a desk.

## Product Purpose

A weightlifting tracker built like a habit tracker. Logging every set (reps and weight) is the core job; the gorilla is what makes the user come back. A new user raises a skinny baby gorilla that grows stronger as they log workouts and earns bananas to customize it.

Success: logging a set is faster than a notes app, and the user wants to open the app on rest days to see the gorilla.

## Positioning

Serious set-by-set logging with a mascot whose growth mirrors the user's own consistency. Other lifting logs are spreadsheets; habit apps with pets don't log real training. This does both without the logging feeling like a game.

## Operating Context

- Weightlifting only (no cardio, no classes).
- The user picks a preset split or builds their own, then picks the exercises for each day.
- Ian's split: Push / Pull / Legs / Upper / Shoulders & Arms, 5 sessions a week.
- Local-first: works offline in the gym; data lives on the device (IndexedDB).

## Capabilities and Constraints

- Data layer exists (`src/data/`): splits, exercises, workouts, gorilla state, settings (weight unit, default lb).
- Gorilla growth stages: skinny baby → growing → strong adult (0, 1, 2).
- Undecided: the rules converting workouts into growth points and bananas; the shop catalogue and banana prices; whether a rest timer is in scope.
- Gorilla art: first attempt as hand-built detailed SVG in code (`src/gorilla/`). If it misses the art bar, source (LottieFiles, Rive) or commission it instead.

## Brand Commitments

- Name: Gorilla Gains.
- Gorilla theme. It replaced an earlier dinosaur theme: never use dinosaurs.
- Grown-up and clean, never childish. Playfulness comes from the gorilla and micro-interactions, not from cartoonish UI chrome. (Ian's standard in CLAUDE.md, "Improvement routine".)
- Gorilla art bar: real character design with considered proportions, expressive faces and soft shading. Never stacked primitive shapes. The three stages must read as the same character.

## Evidence on Hand

No art, logo, photography, users or testimonials exist yet. Do not invent any.

## Product Principles

1. Logging speed beats everything during a session: big targets, fewest taps, previous numbers prefilled.
2. The gorilla rewards consistency, not volume, so it never pushes unsafe training.
3. The gorilla is the emotional center; the rest of the UI stays quiet so it can be.
4. Offline and private by default; accounts and sync come later if friends need them.

## Accessibility & Inclusion

Gym conditions: high contrast, large tap targets (48px or more for logging controls), legible numbers at arm's length. Respect `prefers-reduced-motion`.
