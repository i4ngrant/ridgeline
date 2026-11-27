# Gorilla Gains

A weightlifting tracker built like a habit tracker. The user raises a skinny baby gorilla that grows stronger as they log workouts, earning bananas to customize it.

This folder is empty to start. Your first job is to scaffold the app (see "Getting started").

## Product spec

### Core: workout tracking (weightlifting only)
- Usable on both laptop and phone.
- Users **choose a preset split or create their own**.
- For each day of the split, users **pick the exercises** for that day.
- Log each exercise **set by set**: reps and weight for every set.
- Default split for the owner: **Push / Pull / Legs / Upper / Shoulders & Arms**, 5 sessions a week.

### Habit layer: the gorilla
- A new user starts with a **skinny baby gorilla**.
- Logging workouts makes the gorilla **grow** (visible growth stages).
- Workouts earn **bananas**, which are spent to **customize the gorilla** (outfits, accessories, backgrounds and so on).
- The gorilla is the emotional center of the app. Growth and rewards should feel satisfying.

### Look and feel
- Gorilla theme (it replaces an earlier dinosaur theme, so don't use dinosaurs).
- **Polished, well-crafted animations** (charming, never childish): the gorilla reacting, growing and celebrating a finished workout; banana rewards popping in. See "Improvement routine" for the art standard.
- Mobile-first layouts that also look intentional on a laptop.

## Tech stack (default — change it if Ian asks)
- **React + TypeScript + Vite**, built as an installable **PWA** so one codebase works on laptop and phone.
- Styling: Tailwind CSS. Animation: Framer Motion (UI) and Lottie or SVG/CSS for the gorilla.
- Data: local-first (IndexedDB via Dexie), so it works offline. Keep the data layer behind a small interface so sync or accounts can be added later.
- Tests: Vitest for logic. Playwright CLI for visual and flow checks.

### Data model sketch
- `Split` { id, name, days: SplitDay[] }
- `SplitDay` { id, name, exerciseIds[] }
- `Exercise` { id, name, muscleGroup }
- `Workout` { id, date, splitDayId, entries: { exerciseId, sets: { reps, weight }[] }[] }
- `Gorilla` { stage, growthPoints, bananas, equippedItems[], ownedItems[] }

## Design workflow (installed skills — use them)
These are installed globally in `~/.claude/skills`:
- **taste-skill**: use it for any new screen or redesign. It is the main design skill.
- **impeccable**: use it to polish and critique UI.
- **web-design-guidelines**: review UI code against it before calling a screen done.
- **image-to-code**: when Ian gives a screenshot or mockup, use it to build the screen to match.
- **playwright-cli**: open the running app in a real browser, screenshot it at phone (390px) and laptop (1440px) widths, and fix what looks off before saying it's finished.
- **21st Magic plugin** (`/plugin` → 21st): generates UI components. It needs the `API_KEY_21ST` environment variable. If the key is missing, tell Ian rather than working around it.
- **Design references**: `~/codingprojects/awesome-design-md/design-md/` has DESIGN.md files based on real brands. If Ian picks one, copy it here as `DESIGN.md` and follow it.

## Working rules
- Commit in small steps with clear messages. GitHub account: `i4ngrant`.
- Check every screen visually with playwright-cli at both widths before calling it done.
- Keep the gorilla art and animations in `src/gorilla/` so they're easy to swap out.

## Getting started (first session)
1. Scaffold Vite + React + TS, Tailwind, the PWA plugin, Dexie, Framer Motion and Vitest. Run `git init`.
2. Build the data layer and seed the default split.
3. Screens: Today's workout (log sets) → Split builder → History → Gorilla home (growth, bananas, shop).
4. Use taste-skill to set the visual direction before building UI. Confirm it with Ian.

## Improvement routine (run this for each part of the app)

### Current problem — read this first
The app currently looks **too simple and childish**. The gorillas especially look like they were **built from basic geometry** (circles, ovals and flat shapes stacked together). That isn't acceptable. The target is **clean, premium and well crafted**: think a polished App Store fitness app with a charming mascot, not a kids' game.

**Gorilla art standard:**
- Real character design: considered proportions, expressive faces, consistent line weight, and shading or soft gradients that give form and depth. No stacked primitive shapes.
- Use professionally made vector art (hand-built detailed SVG paths, or Lottie/Rive files) for each growth stage: skinny baby → growing → strong adult. Each stage should be clearly recognizable as the same character.
- Animations should feel alive: easing, squash and stretch, idle breathing or blinking, celebration moments. No jerky linear tweens.
- Customization items (outfits, accessories) must fit the art style and sit correctly on every growth stage.
- If you can't produce art at this level in code, say so, and suggest sourcing or commissioning assets (LottieFiles, Rive community, or a designer). Don't fall back to simple shapes.

**Overall UI standard:** grown-up and clean. Restrained palette, strong typography and spacing, subtle depth. Playfulness comes from the gorilla and the micro-interactions, not from cartoonish UI chrome (no rainbow colors, bubbly fonts or oversized rounded everything).

### Order of parts
Improve one part at a time, in this order:
1. Gorilla character and growth stages (the biggest gap)
2. Gorilla home (growth display, bananas, shop and customization)
3. Today's workout (logging sets, reps and weight)
4. Split builder (choose or create a split, pick exercises per day)
5. History and progress
6. Navigation, onboarding and app-wide polish (empty states, loading, transitions)

### Steps for each part
1. **Screenshot the current state.** Use playwright-cli to capture the part at 390px (phone) and 1440px (laptop). Save to `design-review/<part>/before/`.
2. **Critique.** Use impeccable and web-design-guidelines to list concrete problems: hierarchy, spacing, typography, color, contrast, accessibility, anything that reads childish or "made of simple shapes". Write the list to `design-review/<part>/critique.md`.
3. **Set direction.** Use taste-skill to propose the redesign. If Ian has picked a DESIGN.md from `~/codingprojects/awesome-design-md`, follow it. Show Ian the direction (a short description plus a mockup or reference if possible) and get a yes before building big changes.
4. **Build.** Implement the redesign. Use 21st Magic for polished base components where it helps, restyled to match. If Ian gives a mockup or screenshot, use image-to-code to match it.
5. **Animate.** Add or refine motion with Framer Motion and Lottie/Rive. Respect `prefers-reduced-motion`.
6. **Verify.** Screenshot again with playwright-cli at both widths into `design-review/<part>/after/`. Compare before and after, re-run the web-design-guidelines review, and fix what's left. Click through the part's main flow to make sure nothing broke.
7. **Commit** with a message like `design(<part>): <what changed>`, then move to the next part.

A part is done only when it meets the standards above at both widths and Ian has seen the after screenshots.
