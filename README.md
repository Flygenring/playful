# Playful
A framework for, and collection of kid friends web games.

Many popular mobile games for children are built around aggressive retention mechanics—timed rewards, flashing prompts, adverts, and in-app purchases.  
Rebuilding the core, joyful mechanics of these games as clean web apps to give children a calm, safe digital play space.

This is a collection of child-safe, offline-ready tactile mini-games built with open, modern technology and designed specifically for tablets and phones, with zero adverts, tracking, or external dependencies.

## Features

* **Child-Safe & Offline-First**: Precaches all application bundles, fonts, and game artwork for full-screen Home Screen play without internet access.
* **Tactile Multi-Touch & Palm Rejection**: Built for small hands with concurrent multi-touch support and primary-pointer isolation.
* **Grown-Up Controls & Playtime Limits**: Silent 5-second hold on the settings cog opens a maths verification gate for configuring playtime limits, cooldown breaks, player name greetings, lobby game visibility, and language.
* **Multilingual UI (British and Danish for now, as that's what I know)**: Automatic browser language detection with instant switching and live help previewing.
* **Zero-Dependency Web Audio**: Synthesises responsive sound effects.

## Included Mini-Games

1. **Speed Tap (`speed-tap`)**: Multi-touch rapid tapping challenge with timed or unlimited rounds, rising combo pops, milestone ranks, and geometric confetti.
2. **Pop It (`pop-it`)**: Level-based balloon and soap-bubble popping (`min(level + 3, (15 * level) - 1)` active targets, `15 * level` quota) with confetti-filled balloons, swipe-to-pop soap bubbles, and a giant finale target.
3. **Star Racer (`star-racer`)**: Side-scrolling hill-climb racer with selectable vehicles, wheelie and flip physics, obstacles, and golden star trails.
4. **ABC Snake (`abc-snake`)**: Locale-aware alphabet (`A–Z` / `A–Å`) and number (`1–30`) ordering snake with swallow-bulge animation and tail-drop spawning.

*Planned roadmap*: **Map Hunt** (`map-hunt`).

## Tech Stack

* **Framework**: Vue 3 (`<script setup lang="ts">`) + Vue Router 5 (Hash routing)
* **Build & Test**: Vite 8, TypeScript 6 (strict mode), Vitest 5 + `@vue/test-utils` + `happy-dom`
* **Runtime**: Node.js 26 LTS & `pnpm` 12.26+

## Getting Started

1. **Install dependencies**:
   `pnpm install --frozen-lockfile`
2. **Start local development server**:
   `pnpm dev`
3. **Type-check and run unit tests**:
   `pnpm test:typecheck && pnpm test:run`
4. **Build production bundle** (emits `dist/` and precached `dist/worker.js`):
   `pnpm build`

## Contributing

Want to add a new mini-game or translate Playful into another language? See **[CONTRIBUTING.md](./CONTRIBUTING.md)** for step-by-step guides and architecture conventions.

## Licence & Font Attributions

* **Fonts**: Bundled locally under the SIL Open Font License 1.1 (`DynaPuff` and `Atkinson Hyperlegible Next` in `src/assets/font/`).
