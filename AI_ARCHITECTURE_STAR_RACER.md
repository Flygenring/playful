# Star Racer (`star-racer`) — Mini-Game Architecture Specification

## 1. Overview & Design Philosophy

**Star Racer** is a cheerful, sensory-friendly 2D side-scrolling driving mini-game designed for tablets and phones. The player guides a chunky red cartoon car over rolling green hills under a bright sky to collect floating golden stars.

* **No Fail States:** The car never crashes, flips upside down, or gets stuck. If it loses momentum on a steep climb, a gentle auto-assist nudge carries it over the crest.
* **Tactile Visual Style:** Thick dark outlines (`#0f172a` / `#1e293b`), bold primary fills (`#ef4444` car body, `#22c55e` hills, `#38bdf8` sky, `#facc15` stars and speed lines), and rounded cartoon geometry matching `star-racer.jpg` and
  `GameHud.vue`.
* **Offline & Zero-Asset:** All terrain, vehicles, stars, and particles are rendered procedurally via SVG and/or HTML5 2D `<canvas>` using `createSeededRandom`.

---

## 2. Directory Structure

Follows the standard `src/game/<game-id>/` layout used by `speed-tap` and `pop-it`:

```text
src/game/star-racer/
├── component/
│   ├── ConfettiCanvas.vue          # Celebration bursts on star milestones & level completion
│   ├── RacerCar.vue                # SVG red cartoon car with rotating wheels & yellow speed lines
│   ├── StarItem.vue                # Floating golden star collectible with gentle bobbing animation
│   └── StarRacerOptionsModal.vue   # Per-game settings modal (ModalBase + PillSwitch + Toggle)
├── composable/
│   ├── useStarRacerSession.ts      # Game loop, terrain physics, star collision, resume snapshot
│   └── useStarRacerSettings.ts     # LocalStorage-persisted game preferences
├── constant/
│   ├── palette.ts                  # Sky, hill, car, and star colour tokens
│   └── physics.ts                  # Gravity, acceleration, hop impulse, level star quotas
├── engine/
│   └── trackGenerator.ts           # Deterministic seeded hill heightmap & star arc placement
├── locale/
│   ├── da-DK.ts                    # Danish translations
│   ├── en-GB.ts                    # British English translations
│   ├── index.spec.ts               # Key & interpolation token parity test
│   ├── index.ts                    # useStarRacerLocale() helper
│   └── types.ts                    # StarRacerLocale interface extending GameLocaleEntry
├── StarRacer.spec.ts               # Component & gameplay unit tests
├── StarRacer.vue                   # Root stage component wrapped in <GameHud>
└── types.ts                        # Entity, physics, phase, and preference interfaces
```

---

## 3. Core Mechanics & Physics (`useStarRacerSession.ts`)

### Game Phases

* `'start'`: Displays the game tagline, high score badge, and **Start** button (or the teal **Resume** orb if a `useGameResume` snapshot under `GAME_RESUME_THRESHOLD_SECONDS` exists).
* `'playing'`: Active side-scrolling run. Calls `setGameplayActive(true)` so `GameHud.vue` counts down parental playtime.
* `'level-complete'`: Triggered when the level's star quota is collected (e.g., `15 * level` stars). Plays the `celebrate` Web Audio tone, bursts confetti, shows a personalised player shoutout (`settings.playerName`), and advances to
  `level + 1`.

### Terrain & Car Physics

* **Continuous Heightmap (`trackGenerator.ts`):** Uses `createSeededRandom` to generate smooth, multi-harmonic sine/cosine hill waves (`getTerrainHeightAt(worldX)` and `getTerrainSlopeAngleAt(worldX)`).
* **Grounded vs. Airborne States:**
    * When `car.y >= groundY`: The car hugs the terrain (`car.y = groundY`), smoothly interpolates its rotation to match the hill's tangent angle, and converts downward slope steepness into bonus forward speed.
    * When launching off a crest at high speed or triggering a hop: `car.velocityY` becomes negative (upward), applying gravity (`GRAVITY_PIXELS_PER_SECOND_SQ`) until `car.y` meets `groundY` again, triggering
      `playSynthesizedTone('gentle-bounce')` on landing.
* **Star Placement:** Stars spawn ahead of the camera in two patterns:
    1. **Hill-hugging trails** guiding the player up and over slopes.
    2. **High jump arcs** suspended above hill crests to reward well-timed hops or downhill launches.

---

## 4. Touch Controls & Interactions

Uses `usePointerInput` (single primary pointer tracking + resting-palm rejection + `unlockAudioEngine()`):

| Drive Mode (`preferences.driveMode`) | Pointer Down / Hold                                                                                                                                                                       | Quick Tap (Airborne or Grounded)                                                         |
|:-------------------------------------|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:-----------------------------------------------------------------------------------------|
| **`pedal` (Default)**                | Accelerates forward (`targetSpeed = MAX_SPEED`), displays animated yellow speed lines behind the car, and pitches up a soft engine hum. Releasing coasts smoothly down to `CRUISE_SPEED`. | Gives the car a playful **Hop** (`HOP_IMPULSE_Y`) to grab airborne stars or clear bumps. |
| **`auto` (Toddler Mode)**            | Car drives forward automatically at a steady pace; holding anywhere triggers a continuous floaty hop.                                                                                     | Tapping anywhere makes the car hop immediately (`gentle-bounce` sound).                  |

---

## 5. Per-Game Options (`StarRacerOptionsModal.vue`)

Persisted under `playful.starRacer.preferences.v1`:

1. **Drive Control (`PillSwitch`):** `'pedal'` (*Hold to Drive*) vs. `'auto'` (*Auto-Drive*).
2. **Gentle Speed (`Toggle`):** Scales horizontal speed and gravity by `0.65x` for younger players (`preferences.gentleSpeed`).
3. **Celebration Confetti (`Toggle`):** Enables/disables `ConfettiCanvas` bursts when collecting star clusters or completing a level (`preferences.showConfetti`).
4. **Reset Defaults (`ActionTrigger`):** Restores `DEFAULT_STAR_RACER_PREFERENCES`.

---

## 6. Shell & Registry Integration Checklist

1. **Asset:** Place the tile artwork at `src/assets/game/star-racer.jpg`.
2. **Registry (`src/game/registry.ts`):**
    * Import `starRacerTileImage` from `@/assets/game/star-racer.jpg`.
    * Register `STAR_RACER_LOCALES` via `registerGameLocale(STAR_RACER_GAME_ID, STAR_RACER_LOCALES)`.
    * Add entry to `REGISTERED_GAMES`:
      ```ts
      {
        id: STAR_RACER_GAME_ID, // 'star-racer'
        accentColor: '#38bdf8',
        borderColor: '#0369a1',
        imageUrl: starRacerTileImage,
        resetScores: resetStarRacerScores,
        component: () => import('@/game/star-racer/StarRacer.vue'),
      }
      ```
3. **Storage Keys:**
    * Preferences: `playful.starRacer.preferences.v1`
    * High Score: `playful.starRacer.highScore.v1` (automatically discovered by `collectStoredApplicationData()` and `clearAllPlayfulStorageKeys()` in `useParentalSession.ts` via the `playful.` prefix).
4. **Tests to Update / Add:**
    * Update `src/game/registry.spec.ts` and `src/router/index.spec.ts` expected game count from `2` to `3`.
    * Add `src/game/star-racer/locale/index.spec.ts` to verify `en-GB` and `da-DK` key/token parity.
    * Add `src/game/star-racer/StarRacer.spec.ts` covering start/resume flow, hold-to-accelerate/hop input, star collection, and level progression.
