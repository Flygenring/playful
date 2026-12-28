import {computed, onUnmounted, reactive, ref, watch, type Ref} from 'vue'
import {useGameLoop} from '@/composable/useGameLoop'
import {useGameResume} from '@/composable/useGameResume'
import {useHighScore} from '@/composable/useHighScore'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {removeStoredKey} from '@/engine/storage'
import {
	CAR_COLLISION_CENTER_OFFSET_Y,
	CAR_COLLISION_RADIUS_PIXELS,
	CAR_SCREEN_ANCHOR_RATIO,
	INITIAL_LEVEL,
	LEVEL_CELEBRATION_DURATION_SECONDS,
	OBSTACLE_BIG_ARC_INTERVAL,
	OBSTACLE_DESPAWN_BEHIND_PIXELS,
	OBSTACLE_SMALL_MAX_ACTIVE,
	OBSTACLE_SPAWN_SPACING_PIXELS,
	STAR_CLUSTER_SPACING_PIXELS,
	STAR_DESPAWN_BEHIND_PIXELS,
	STAR_SPAWN_AHEAD_PIXELS,
	STAR_TRAIL_COUNT,
	STAR_TRAIL_STEP_PIXELS,
	STORAGE_KEY_STAR_RACER_HIGH_SCORE,
	TRACK_VIEWBOX_HEIGHT,
	TRACK_VIEWBOX_WIDTH,
} from '../constant/physics'
import {resolveVehicleDefinition} from '../constant/vehicles'
import {stepExhaustSmokeEffects} from '../engine/effects'
import {
	createClusterObstacle,
	resolveObstacleClearedStarY,
	stepTrackObstacles,
} from '../engine/obstacle'
import {
	buildVisibleTerrainPath,
	computeLevelStarQuota,
	createStarCluster,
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
	VehicleState,
	StarCollectible,
	StarRacerPhase,
	TrackObstacle,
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
	const {settings, isGamePaused, setGameplayActive} = useParentalSession()
	const {saveGameSnapshot, peekGameSnapshot, clearGameSnapshot} = useGameResume()
	const {playRisingPop, playSynthesizedTone, unlockAudioEngine} = useSoundEffects()
	const {highScore, recordScore} = useHighScore(STORAGE_KEY_STAR_RACER_HIGH_SCORE)

	const initialSavedSnapshot = peekGameSnapshot<StarRacerResumeSnapshot>(STAR_RACER_GAME_ID)
	const resumableSnapshot = ref<StarRacerResumeSnapshot | null>(initialSavedSnapshot)
	const hasResumableGame = computed(() => resumableSnapshot.value !== null)

	const phase = ref<StarRacerPhase>('start')
	const level = ref(INITIAL_LEVEL)
	const starsInLevel = ref(0)
	const score = ref(0)

	const isReverseHeld = ref(false)
	const isForwardHeld = ref(false)

	let harmonics: ReadonlyArray<TrackHarmonic> = createTrackHarmonics(BASE_TRACK_SEED + INITIAL_LEVEL)
	let nextStarId = 1
	let nextObstacleId = 1
	let nextObstacleIndex = 0
	let nextObstacleWorldX = 640
	let spawnedBigObstacleCount = 0
	let nextClusterIndex = 0
	let nextClusterWorldX = 480
	let nextSmokePuffId = 1
	let smokeSpawnTimer = 0
	let levelCompleteTimer = ref(0)
	let wasForwardHeld = false

	const vehicle = reactive<VehicleState>({
		worldX: 0,
		worldY: evaluateTerrainHeight(harmonics, 0),
		velocityX: 0,
		velocityY: 0,
		launchSurgeTimer: 0,
		wheelRotationRadians: 0,
		tiltRadians: 0,
		wheeliePitchRadians: 0,
		wheeliePitchVelocity: 0,
		isGrounded: true,
		isBoosting: false,
		isRightingFlip: false,
		rightingFlipAngularSpeed: 0,
		rightingFlipRemainingRadians: 0,
	})

	const stars = ref<Array<StarCollectible>>(new Array<StarCollectible>())
	const obstacles = ref<Array<TrackObstacle>>(new Array<TrackObstacle>())
	const smokePuffs = ref<Array<ExhaustSmokePuff>>(new Array<ExhaustSmokePuff>())

	const levelStarQuota = computed(() => computeLevelStarQuota(level.value))
	const levelCompleteRemainingSeconds = computed(() =>
		Math.max(1, Math.ceil(LEVEL_CELEBRATION_DURATION_SECONDS - levelCompleteTimer.value)),
	)
	const isUpsideDown = computed(() => isVehicleUpsideDown(vehicle))
	const cameraWorldX = computed(() => vehicle.worldX - trackViewBoxWidth.value * screenAnchorRatio.value,)
	const terrainPath = computed(() =>
		buildVisibleTerrainPath(
			harmonics,
			cameraWorldX.value,
			trackViewBoxWidth.value,
			trackViewBoxHeight.value,
		),
	)

	watch(
		phase,
		(currentPhase) => {
			setGameplayActive(currentPhase === 'playing')
		},
		{immediate: true},
	)

	watch(
		() => [preferences.vehicle, preferences.showObstacles],
		() => {
			if(phase.value === 'playing') {
				configureStageTrack(level.value, vehicle.worldX)
			}
		},
	)

	onUnmounted(() => {
		setGameplayActive(false)
		if(
			phase.value === 'playing' &&
			(level.value > INITIAL_LEVEL || starsInLevel.value > 0 || score.value > 0)
		) {
			saveGameSnapshot<StarRacerResumeSnapshot>(STAR_RACER_GAME_ID, {
				level: level.value,
				starsInLevel: starsInLevel.value,
				score: score.value,
				worldX: vehicle.worldX,
			})
		}
	})

	function clearPedalInputs(): void {
		isReverseHeld.value = false
		isForwardHeld.value = false
		wasForwardHeld = false
	}

	function populateAheadStars(): void {
		if(preferences.showObstacles) {
			while(nextObstacleWorldX < vehicle.worldX + STAR_SPAWN_AHEAD_PIXELS) {
				const obstacleIndex = nextObstacleIndex++
				const obstacleResult = createClusterObstacle(
					harmonics,
					nextObstacleWorldX,
					obstacleIndex,
					preferences.vehicle,
					nextObstacleId,
				)
				nextObstacleId = obstacleResult.nextId
				if(obstacleResult.obstacle) {
					const activeSmallCount = obstacles.value.filter(
						(item) => item.size === 'small',
					).length
					if(
						obstacleResult.obstacle.size === 'big' ||
						activeSmallCount < OBSTACLE_SMALL_MAX_ACTIVE
					) {
						obstacles.value.push(obstacleResult.obstacle)
					}
					if(obstacleResult.shouldElevateStars) {
						spawnedBigObstacleCount += 1
						const shouldSpawnArcOverMound =
							spawnedBigObstacleCount % OBSTACLE_BIG_ARC_INTERVAL === 1
						if(shouldSpawnArcOverMound) {
							const arcSpan = (STAR_TRAIL_COUNT - 1) * STAR_TRAIL_STEP_PIXELS
							const arcStartX = obstacleResult.obstacle.worldX - arcSpan * 0.5
							const arcSpawned = createStarCluster(
								harmonics,
								arcStartX,
								obstacleIndex,
								nextStarId,
								true,
							)
							const clearedArcStars = arcSpawned.stars.map((star) => ({
								...star,
								worldY: resolveObstacleClearedStarY(obstacles.value, star.worldX, star.worldY),
							}))
							stars.value.push(...clearedArcStars)
							nextStarId = arcSpawned.nextId
						}
					}
				}
				nextObstacleWorldX += OBSTACLE_SPAWN_SPACING_PIXELS
			}
		}

		while(nextClusterWorldX < vehicle.worldX + STAR_SPAWN_AHEAD_PIXELS) {
			const clusterIndex = nextClusterIndex++
			const overlapsBigObstacleArc = obstacles.value.some(
				(obstacle) =>
					obstacle.size === 'big' &&
					Math.abs(obstacle.worldX - nextClusterWorldX) < STAR_CLUSTER_SPACING_PIXELS * 0.85,
			)
			if(overlapsBigObstacleArc) {
				nextClusterWorldX += STAR_CLUSTER_SPACING_PIXELS
				continue
			}

			const spawned = createStarCluster(
				harmonics,
				nextClusterWorldX,
				clusterIndex,
				nextStarId,
			)
			const clearedStars = spawned.stars.map((star) => ({
				...star,
				worldY: resolveObstacleClearedStarY(obstacles.value, star.worldX, star.worldY),
			}))
			stars.value.push(...clearedStars)
			nextClusterWorldX = spawned.nextWorldX
			nextStarId = spawned.nextId
		}

		const minimumRetainedStarX = vehicle.worldX - STAR_DESPAWN_BEHIND_PIXELS
		for(let index = stars.value.length - 1; index >= 0; index -= 1) {
			const item = stars.value.at(index)
			if(!item || item.collected || item.worldX < minimumRetainedStarX) {
				stars.value.splice(index, 1)
			}
		}

		const minimumRetainedObstacleX = vehicle.worldX - OBSTACLE_DESPAWN_BEHIND_PIXELS
		for(let index = obstacles.value.length - 1; index >= 0; index -= 1) {
			const obstacle = obstacles.value.at(index)
			if(!obstacle || obstacle.worldX < minimumRetainedObstacleX) {
				obstacles.value.splice(index, 1)
			}
		}
	}

	function configureStageTrack(targetLevel: number, startWorldX: number): void {
		const vehicleConfig = resolveVehicleDefinition(preferences.vehicle)
		harmonics = createTrackHarmonics(BASE_TRACK_SEED + targetLevel, vehicleConfig.terrainAmplitudeMultiplier,)
		stars.value = new Array<StarCollectible>()
		obstacles.value = new Array<TrackObstacle>()
		smokePuffs.value = new Array<ExhaustSmokePuff>()
		smokeSpawnTimer = 0
		nextObstacleIndex = 0
		nextObstacleWorldX = startWorldX + 640
		spawnedBigObstacleCount = 0
		nextClusterIndex = 0
		nextClusterWorldX = startWorldX + 420

		vehicle.worldX = startWorldX
		vehicle.worldY = evaluateTerrainHeight(harmonics, startWorldX)
		vehicle.velocityX = 0
		vehicle.velocityY = 0
		vehicle.launchSurgeTimer = 0
		vehicle.wheelRotationRadians = 0
		vehicle.tiltRadians = evaluateTerrainSlopeAngle(harmonics, startWorldX)
		vehicle.wheeliePitchRadians = 0
		vehicle.wheeliePitchVelocity = 0
		vehicle.isGrounded = true
		vehicle.isBoosting = false
		vehicle.isRightingFlip = false
		vehicle.rightingFlipAngularSpeed = 0
		vehicle.rightingFlipRemainingRadians = 0

		populateAheadStars()
	}

	function advanceSimulationFrame(deltaSeconds: number): void {
		const isNewForwardPress = isForwardHeld.value && !wasForwardHeld
		wasForwardHeld = isForwardHeld.value

		stepVehiclePhysics({
			vehicle: vehicle,
			harmonics,
			vehicleType: preferences.vehicle,
			gentleSpeed: preferences.gentleSpeed,
			isForwardHeld: isForwardHeld.value,
			isNewForwardPress,
			isReverseHeld: isReverseHeld.value,
			deltaSeconds,
			onLanded: () => {
				playSynthesizedTone('gentle-bounce')
			},
		})

		if(preferences.showObstacles) {
			stepTrackObstacles({
				obstacles: obstacles.value,
				vehicle: vehicle,
				harmonics,
				gentleSpeed: preferences.gentleSpeed,
				deltaSeconds,
				onObstaclePushed: () => {
					playRisingPop(1)
				},
				onMoundBumped: () => {
					playSynthesizedTone('gentle-bounce')
				},
			})
		}

		const smokeResult = stepExhaustSmokeEffects({
			smokePuffs: smokePuffs.value,
			vehicle: vehicle,
			vehicleType: preferences.vehicle,
			reducedMotion: settings.reducedMotion,
			deltaSeconds,
			spawnTimer: smokeSpawnTimer,
			nextPuffId: nextSmokePuffId,
		})
		smokeSpawnTimer = smokeResult.spawnTimer
		nextSmokePuffId = smokeResult.nextPuffId
	}

	function checkStarCollisions(deltaSeconds: number): void {
		const carCenterY = vehicle.worldY - CAR_COLLISION_CENTER_OFFSET_Y

		for(const star of stars.value) {
			if(star.collected) {
				continue
			}
			star.bobPhase += deltaSeconds * 3.4
			const distance = Math.hypot(vehicle.worldX - star.worldX, carCenterY - star.worldY)
			if(distance <= CAR_COLLISION_RADIUS_PIXELS + star.radius) {
				star.collected = true
				starsInLevel.value += 1
				score.value += 1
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
		}
	}

	const {startLoop} = useGameLoop({
		isExternallyPaused: isGamePaused,
		onFrame: (deltaSeconds) => {
			if(phase.value === 'level-complete') {
				advanceSimulationFrame(deltaSeconds)
				levelCompleteTimer.value += deltaSeconds
				if(levelCompleteTimer.value >= LEVEL_CELEBRATION_DURATION_SECONDS) {
					advanceToNextLevel()
				}
				return
			}

			if(phase.value !== 'playing') {
				return
			}

			advanceSimulationFrame(deltaSeconds)
			checkStarCollisions(deltaSeconds)
			if(phase.value === 'playing') {
				populateAheadStars()
			}
		},
	})

	function startGame(): void {
		void unlockAudioEngine()
		resumableSnapshot.value = null
		clearGameSnapshot(STAR_RACER_GAME_ID)
		clearPedalInputs()
		level.value = INITIAL_LEVEL
		starsInLevel.value = 0
		score.value = 0
		levelCompleteTimer.value = 0
		configureStageTrack(INITIAL_LEVEL, 0)
		phase.value = 'playing'
		startLoop()
	}

	function resumeGame(): void {
		const snapshot = resumableSnapshot.value
		if(!snapshot) {
			startGame()
			return
		}
		void unlockAudioEngine()
		clearPedalInputs()
		level.value = snapshot.level
		starsInLevel.value = snapshot.starsInLevel
		score.value = snapshot.score
		levelCompleteTimer.value = 0
		resumableSnapshot.value = null
		clearGameSnapshot(STAR_RACER_GAME_ID)
		configureStageTrack(snapshot.level, snapshot.worldX)
		phase.value = 'playing'
		startLoop()
	}

	function advanceToNextLevel(): void {
		level.value += 1
		starsInLevel.value = 0
		levelCompleteTimer.value = 0
		clearPedalInputs()
		configureStageTrack(level.value, 0)
		phase.value = 'playing'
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
		if(phase.value !== 'playing') {
			return
		}
		void unlockAudioEngine()
		if(launchVehicleHop(vehicle, harmonics, preferences.gentleSpeed)) {
			playSynthesizedTone('gentle-bounce')
		}
	}

	function triggerRightingFlip(): void {
		if(phase.value !== 'playing') {
			return
		}
		void unlockAudioEngine()
		if(launchRightingFlip(vehicle, harmonics, preferences.gentleSpeed)) {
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
