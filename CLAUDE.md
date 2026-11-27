# Ridgeline

A clean, nature-inspired weightlifting tracker. Logging sets is the core job; the landscape is the quiet reward. See `PRODUCT.md` for users, principles and brand.

## Product spec

### Core: workout tracking (weightlifting only)
- Usable on both laptop and phone.
- Users **choose a preset split or create their own**, and **pick the exercises** for each day. Exercises missing from the library can be created with a name and muscle group.
- Log each exercise **set by set**: reps and weight for every set. Sets can be added and removed.
- Default split for the owner: **Push / Pull / Legs / Upper / Shoulders & Arms**, 5 sessions a week.

### The landscape
- **Today:** a layered scene (mountain silhouettes, treeline, mist) whose sky brightens from pre-dawn to first light as sets are logged.
- **This week (fourth tab):** the same landscape drawn in one layer per completed session; unearned layers show as faint outlines. Also lists the week's sessions, sets, volume and records, and is where the scene is chosen.
- **Finish:** a calm completion moment: the sun clears the ridge and the session's sets, volume and records are listed. No confetti, no points.
- **Scenes:** forest, alpine, coast. Generated as deterministic SVG in `src/scene/`.

### Look and feel
- Virunga Dawn palette: basalt ground `#121611`, moss surfaces `#1a2019`/`#243022`, lichen `#9fb58a` for done, mist text `#d9ded3`, one amber `#f0a63a` for the current set and primary actions. One typeface, Geist, self-hosted in `public/fonts`.
- No mascots, characters or game currency.
- Mobile-first layouts that also look intentional on a laptop.

## Tech stack
- React 19 + TypeScript + Vite, installable PWA (vite-plugin-pwa). Tailwind v4. Framer Motion for UI motion; SVG/CSS for the landscapes.
- Data: local-first (IndexedDB via Dexie) behind the `GymStore` interface in `src/data/store.ts`, so sync can be added later.
- Tests: Vitest for logic (`npm test`). `npm run lint` (oxlint), `npm run build`.

## Tools
- `tools/shot.py URL OUT_DIR`: screenshots at 390px and 1440px, downscaled to keep review cheap.
- `tools/make_icons.py`: regenerates `public/icon*` from the alpine scene via `tools/icon.html`.
- Deploy: `.github/workflows/deploy.yml` builds with `BASE_PATH=/ridgeline/` for GitHub Pages.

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
- Test-first for logic. Explain *why* in comments.
- Commit in small steps with clear messages ending with the Co-Authored-By line. No commits or pushes unless Ian asks. GitHub account: `i4ngrant`.
- Check every screen visually with `tools/shot.py` at both widths before calling it done.
- Keep landscape art in `src/scene/` so it's easy to swap out.
- Art standard: layered silhouettes with atmospheric depth and organic edges. No stacked primitive shapes, no gradient text, no labels above headings.
