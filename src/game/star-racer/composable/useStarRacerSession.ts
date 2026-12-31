import {computed, reactive, ref, watch, type Ref} from 'vue'
import {useGameLoop} from '@/composable/state/useGameLoop'
import {useGameResume} from '@/composable/state/useGameResume'
import {useHighScore} from '@/composable/state/useHighScore'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {useSoundEffects} from '@/composable/media/useSoundEffects'
import {removeStoredKey} from '@/engine/storage'
import {
	CAR_SCREEN_ANCHOR_RATIO,
	INITIAL_LEVEL,
	LEVEL_CELEBRATION_DURATION_SECONDS,
	STORAGE_KEY_STAR_RACER_HIGH_SCORE,
	TRACK_VIEWBOX_HEIGHT,
	TRACK_VIEWBOX_WIDTH,
} from '../constant/physics'
import {
	createVehiclePreviewState,
	resetVehicleOnTrack,
	resolveVehicleDefinition,
} from '../constant/vehicles'
import {stepStarCollectibles} from '../engine/collectibles'
import {stepExhaustSmokeEffects} from '../engine/effects'
import {stepTrackObstacles} from '../engine/obstacle'
import {
	createInitialSpawnCursor,
	populateAheadTrackEntities,
	type TrackSpawnCursor,
} from '../engine/spawner'
import {
	buildVisibleTerrainPath,
	computeLevelStarQuota,
	createTrackHarmonics,
	evaluateTerrainHeight,
	evaluateTerrainSlopeAngle,
	type TrackHarmonic,
} from '../engine/track'
import {
	isVehicleUpsideDown,
	launchRightingFlip,
	launchVehicleHop,
	stepVehiclePhysics,
} from '../engine/vehicle'
import {STAR_RACER_GAME_ID} from '../locale'
import type {
	ExhaustSmokePuff,
	StarCollectible,
	StarRacerPhase,
	TrackObstacle,
	VehicleState,
} from '../types'
import {useStarRacerSettings} from './useStarRacerSettings'

export function resetStarRacerScores(): void {
	removeStoredKey(STORAGE_KEY_STAR_RACER_HIGH_SCORE)
}

interface StarRacerResumeSnapshot {
	readonly level: number
	readonly starsInLevel: number
	readonly score: number
	readonly worldX: number
}

const BASE_TRACK_SEED = 507

export function useStarRacerSession(
	screenAnchorRatio: Ref<number> = ref(CAR_SCREEN_ANCHOR_RATIO),
	trackViewBoxWidth: Ref<number> = ref(TRACK_VIEWBOX_WIDTH),
	trackViewBoxHeight: Ref<number> = ref(TRACK_VIEWBOX_HEIGHT),
) {
	const {preferences} = useStarRacerSettings()
	const {settings, isGamePaused} = useParentalSession()
	const {bindRoundLifecycle, useResumableSnapshot} = useGameResume()
	const {playRisingPop, playSynthesizedTone, unlockAudioEngine} = useSoundEffects()
	const {highScore, recordScore} = useHighScore(STORAGE_KEY_STAR_RACER_HIGH_SCORE)

	const {
		hasSnapshot: hasResumableGame,
		consumeSnapshot,
		discardSnapshot,
	} = useResumableSnapshot<StarRacerResumeSnapshot>(STAR_RACER_GAME_ID)

	const phase = ref<StarRacerPhase>('start')
	const level = ref(INITIAL_LEVEL)
	const starsInLevel = ref(0)
	const score = ref(0)
	const isReverseHeld = ref(false)
	const isForwardHeld = ref(false)
	const levelCompleteTimer = ref(0)

	let harmonics: ReadonlyArray<TrackHarmonic> = createTrackHarmonics(BASE_TRACK_SEED + INITIAL_LEVEL)
	let spawnCursor: TrackSpawnCursor = createInitialSpawnCursor(0)
	let nextSmokePuffId = 1
	let smokeSpawnTimer = 0
	let wasForwardHeld = false

	const vehicle = reactive<VehicleState>(createVehiclePreviewState())
	vehicle.worldY = evaluateTerrainHeight(harmonics, 0)

	const stars = ref<Array<StarCollectible>>(new Array<StarCollectible>())
	const obstacles = ref<Array<TrackObstacle>>(new Array<TrackObstacle>())
	const smokePuffs = ref<Array<ExhaustSmokePuff>>(new Array<ExhaustSmokePuff>())

	const levelStarQuota = computed(() => computeLevelStarQuota(level.value))
	const levelCompleteRemainingSeconds = computed(() =>
		Math.max(1, Math.ceil(LEVEL_CELEBRATION_DURATION_SECONDS - levelCompleteTimer.value)),
	)
	const isUpsideDown = computed(() => isVehicleUpsideDown(vehicle))
	const cameraWorldX = computed(() => vehicle.worldX - trackViewBoxWidth.value * screenAnchorRatio.value)
	const terrainPath = computed(() =>
		buildVisibleTerrainPath(
			harmonics,
			cameraWorldX.value,
			trackViewBoxWidth.value,
			trackViewBoxHeight.value,
		),
	)

	bindRoundLifecycle<StarRacerPhase, StarRacerResumeSnapshot>({
		gameId: STAR_RACER_GAME_ID,
		phase,
		isPlayingPhase: (currentPhase) => currentPhase === 'playing',
		canSaveSnapshot: () =>
			phase.value === 'playing' &&
			(level.value > INITIAL_LEVEL || starsInLevel.value > 0 || score.value > 0),
		createSnapshot: () => ({
			level: level.value,
			starsInLevel: starsInLevel.value,
			score: score.value,
			worldX: vehicle.worldX,
		}),
	})

	watch(
		() => [preferences.vehicle, preferences.showObstacles],
		() => {
			if(phase.value === 'playing') {
				configureStageTrack(level.value, vehicle.worldX)
			}
		},
	)

	function clearPedalInputs(): void {
		isReverseHeld.value = false
		isForwardHeld.value = false
		wasForwardHeld = false
	}

	function syncTrackEntities(): void {
		populateAheadTrackEntities({
			cursor: spawnCursor,
			harmonics,
			stars: stars.value,
			obstacles: obstacles.value,
			vehicleWorldX: vehicle.worldX,
			vehicleType: preferences.vehicle,
			showObstacles: preferences.showObstacles,
		})
	}

	function configureStageTrack(targetLevel: number, startWorldX: number): void {
		const vehicleConfig = resolveVehicleDefinition(preferences.vehicle)
		harmonics = createTrackHarmonics(
			BASE_TRACK_SEED + targetLevel,
			vehicleConfig.terrainAmplitudeMultiplier,
		)
		stars.value = new Array<StarCollectible>()
		obstacles.value = new Array<TrackObstacle>()
		smokePuffs.value = new Array<ExhaustSmokePuff>()
		smokeSpawnTimer = 0
		spawnCursor = createInitialSpawnCursor(startWorldX)
		resetVehicleOnTrack(
			vehicle,
			startWorldX,
			evaluateTerrainHeight(harmonics, startWorldX),
			evaluateTerrainSlopeAngle(harmonics, startWorldX),
		)
		syncTrackEntities()
	}

	function advanceSimulationFrame(deltaSeconds: number): void {
		const isNewForwardPress = isForwardHeld.value && !wasForwardHeld
		wasForwardHeld = isForwardHeld.value

		stepVehiclePhysics({
			vehicle,
			harmonics,
			vehicleType: preferences.vehicle,
			gentleSpeed: preferences.gentleSpeed,
			isForwardHeld: isForwardHeld.value,
			isNewForwardPress,
			isReverseHeld: isReverseHeld.value,
			deltaSeconds,
			onLanded: () => playSynthesizedTone('gentle-bounce'),
		})

		if(preferences.showObstacles) {
			stepTrackObstacles({
				obstacles: obstacles.value,
				vehicle,
				harmonics,
				gentleSpeed: preferences.gentleSpeed,
				deltaSeconds,
				onObstaclePushed: () => playRisingPop(1),
				onMoundBumped: () => playSynthesizedTone('gentle-bounce'),
			})
		}

		const smokeResult = stepExhaustSmokeEffects({
			smokePuffs: smokePuffs.value,
			vehicle,
			vehicleType: preferences.vehicle,
			reducedMotion: settings.reducedMotion,
			deltaSeconds,
			spawnTimer: smokeSpawnTimer,
			nextPuffId: nextSmokePuffId,
		})
		smokeSpawnTimer = smokeResult.spawnTimer
		nextSmokePuffId = smokeResult.nextPuffId
	}

	const {startLoop} = useGameLoop({
		isExternallyPaused: isGamePaused,
		onFrame: (deltaSeconds) => {
			if(phase.value === 'level-complete') {
				advanceSimulationFrame(deltaSeconds)
				levelCompleteTimer.value += deltaSeconds
				if(levelCompleteTimer.value >= LEVEL_CELEBRATION_DURATION_SECONDS) {
					level.value += 1
					starsInLevel.value = 0
					levelCompleteTimer.value = 0
					clearPedalInputs()
					configureStageTrack(level.value, 0)
					phase.value = 'playing'
				}
				return
			}

			if(phase.value !== 'playing') {
				return
			}

			advanceSimulationFrame(deltaSeconds)
			const collectedCount = stepStarCollectibles(stars.value, vehicle, deltaSeconds)
			if(collectedCount > 0) {
				starsInLevel.value += collectedCount
				score.value += collectedCount
				recordScore(score.value)
				playRisingPop(starsInLevel.value)

				if(starsInLevel.value >= levelStarQuota.value) {
					clearPedalInputs()
					playSynthesizedTone('celebrate')
					phase.value = 'level-complete'
					levelCompleteTimer.value = 0
					return
				}
			}

			syncTrackEntities()
		},
	})

	function beginSession(targetLevel: number, startWorldX: number): void {
		void unlockAudioEngine()
		clearPedalInputs()
		levelCompleteTimer.value = 0
		configureStageTrack(targetLevel, startWorldX)
		phase.value = 'playing'
		startLoop()
	}

	function startGame(): void {
		discardSnapshot()
		level.value = INITIAL_LEVEL
		starsInLevel.value = 0
		score.value = 0
		beginSession(INITIAL_LEVEL, 0)
	}

	function resumeGame(): void {
		const snapshot = consumeSnapshot()
		if(!snapshot) {
			startGame()
			return
		}
		level.value = snapshot.level
		starsInLevel.value = snapshot.starsInLevel
		score.value = snapshot.score
		beginSession(snapshot.level, snapshot.worldX)
	}

	function setReverseActive(active: boolean): void {
		if(active) {
			void unlockAudioEngine()
		}
		isReverseHeld.value = phase.value === 'playing' && active
	}

	function setForwardActive(active: boolean): void {
		if(active) {
			void unlockAudioEngine()
		}
		isForwardHeld.value = phase.value === 'playing' && active
	}

	function triggerHop(): void {
		if(phase.value === 'playing' && launchVehicleHop(vehicle, harmonics, preferences.gentleSpeed)) {
			void unlockAudioEngine()
			playSynthesizedTone('gentle-bounce')
		}
	}

	function triggerRightingFlip(): void {
		if(phase.value === 'playing' && launchRightingFlip(vehicle, harmonics, preferences.gentleSpeed)) {
			void unlockAudioEngine()
			playSynthesizedTone('celebrate')
		}
	}

	return {
		phase,
		level,
		starsInLevel,
		levelStarQuota,
		levelCompleteRemainingSeconds,
		score,
		highScore,
		hasResumableGame,
		isReverseHeld,
		isForwardHeld,
		isUpsideDown,
		vehicle,
		stars,
		obstacles,
		smokePuffs,
		cameraWorldX,
		terrainPath,
		startGame,
		resumeGame,
		clearPedalInputs,
		setReverseActive,
		setForwardActive,
		triggerHop,
		triggerRightingFlip,
	}
}
