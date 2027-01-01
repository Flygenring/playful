# Contributing to Playful

Thank you for helping expand **Playful**! Every contribution must preserve our core promises: **100% offline readiness**, **zero external network calls**, **strict TypeScript (no `any`)**, and **tactile, reading-free gameplay for young children**.

---

## Code & Naming Conventions

* **Code & Filenames**: American English (`color`, `initialize`, `behavior`), full descriptive names without unnecessary abbreviations, and no repeating parent folder names (e.g. `src/game/pop-it/constant/entity.ts`).
* **UI Copy & Documentation**: British English (`colour`, `initialise`, `behaviour`).
* **Zero Magic Numbers**: Extract all durations, speeds, dimensions, and thresholds into typed `constant/` files.
* **Architecture Map**: Whenever you add, rename, or remove files, update `ARCHITECTURE.md` in the same pull request.

---

## Adding a New Mini-Game

1. **Prepare Tile Artwork**:
   * Place a horizontal `3:2` `.jpg` tile image in `src/assets/game/<game-id>.jpg`.
2. **Create the Game Module (`src/game/<game-id>/`)**:
   ```text
   src/game/<game-id>/
   ├── component/       # Declarative Vue & SVG components (plus per-game Options.vue)
   ├── composable/      # Session state machine (use<Game>Session.ts) & settings (use<Game>Settings.ts)
   ├── constant/        # Palette, physics/gameplay constants & storage keys
   ├── engine/          # Pure TypeScript simulation/math helpers (zero Vue imports)
   ├── locale/          # types.ts, en-GB.ts, da-DK.ts, index.ts & index.spec.ts
   ├── <Game>.vue       # Stage orchestrator wrapped in <GameHud :game-id="gameId">
   ├── <Game>.spec.ts   # Vitest unit tests covering core gameplay
   └── types.ts         # Strongly typed entities, preferences & palette contracts
   ```
3. **Reuse Shared Core Hooks**:
   * Wrap your stage in `<GameHud :game-id="gameId">` and render round options inside `<template #controls>`.
   * Drive animations with `useGameLoop({ isExternallyPaused: isCooldownActive, onFrame })` so cooldown breaks and screen locks pause automatically.
   * Use `usePointerInput` for single-finger palm rejection or track `pointerId` sets for multi-touch.
   * Trigger audio via `useSoundEffects` (`playRisingPop`, `playSynthesizedTone`).
4. **Register Locales & Lobby Entry (`src/game/registry.ts`)**:
   * Call `registerGameLocale(GAME_ID, GAME_LOCALES)` at module load.
   * Add the `RegisteredGame` entry (including `resetScores`) to `REGISTERED_GAMES`.
5. **Verify**:
   * Run `pnpm test:typecheck`, `pnpm test:run`, and `pnpm build`.

---

## Adding a New Language

1. **Extend `SupportedLocale` (`src/type/locale.ts`)**:
   * Add the BCP-47 locale tag (e.g. `'sv-SE'` or `'de-DE'`) to `SupportedLocale`.
2. **Register the Locale Option (`src/constant/defaultSettings.ts`)**:
   * Add the locale code to `SUPPORTED_LOCALES` and update `detectBrowserLocale()` if desired.
3. **Create the Global Shell Dictionary (`src/locale/<locale-code>/`)**:
   * Copy `src/locale/en-GB/` (`index.ts`, `parental.ts`, `user.ts`, `views.ts`) and translate every string, keeping all `{placeholder}` tokens intact.
   * Register the dictionary in `SHELL_DICTIONARIES` inside `src/composable/state/useLocale.ts`, `src/component/help/Modal.vue`, and `src/locale/index.spec.ts`.
4. **Translate Every Mini-Game Bundle**:
   * Add `<locale-code>.ts` to every `src/game/*/locale/` folder, register it in each game's `GameLocaleBundle`, and add parity assertions in each `locale/index.spec.ts`.
5. **Verify Parity**:
   * Run `pnpm test:run`—the automated locale parity tests verify that every key and `{token}` matches `en-GB` across the shell and all mini-games.
