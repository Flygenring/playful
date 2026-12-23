import {computed, onUnmounted, reactive, ref, watch, type Ref} from 'vue'
import {useGameLoop} from '@/composable/useGameLoop'
import {useGameResume} from '@/composable/useGameResume'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {
	ACCELERATION_PIXELS_PER_SECOND_SQ,
	CAR_COLLISION_CENTER_OFFSET_Y,
	CAR_COLLISION_RADIUS_PIXELS,
	CAR_SCALE,
	CAR_SCREEN_ANCHOR_RATIO,
	COAST_DECELERATION_PIXELS_PER_SECOND_SQ,
	CREST_LAUNCH_THRESHOLD_PIXELS_PER_SECOND,
	EXHAUST_LOCAL_X,
	EXHAUST_LOCAL_Y,
	FORWARD_MAX_SPEED_PIXELS_PER_SECOND,
	GENTLE_SPEED_SCALE,
	GRAVITY_PIXELS_PER_SECOND_SQ,
	HOP_IMPULSE_PIXELS_PER_SECOND,
	INITIAL_LEVEL,
	LEVEL_CELEBRATION_DURATION_SECONDS,
	REVERSE_MAX_SPEED_PIXELS_PER_SECOND,
	SLOPE_GRAVITY_INFLUENCE,
	SMOKE_FADE_RATE_PER_SECOND,
	SMOKE_INITIAL_RADIUS_PIXELS,
	SMOKE_INITIAL_RISE_SPEED_PIXELS_PER_SECOND,
	SMOKE_LINGER_RISE_SPEED_PIXELS_PER_SECOND,
	SMOKE_RISE_DECELERATION_RATE,
	SMOKE_SPAWN_INTERVAL_SECONDS,
	STAR_DESPAWN_BEHIND_PIXELS,
	STAR_SPAWN_AHEAD_PIXELS,
	STORAGE_KEY_STAR_RACER_HIGH_SCORE,
	TRACK_VIEWBOX_WIDTH,
	UPHILL_MINIMUM_ASSIST_SPEED,
} from '../constant/physics'
import {resolveVehicleDefinition} from '../constant/vehicles'
import {buildVisibleTerrainPath, computeLevelStarQuota, createStarCluster, createTrackHarmonics, evaluateTerrainHeight, evaluateTerrainSlopeAngle, type TrackHarmonic,} from '../engine/trackGenerator'
import {STAR_RACER_GAME_ID} from '../locale'
import type {ExhaustSmokePuff, RacerCarState, StarCollectible, StarRacerPhase} from '../types'
import {useStarRacerSettings} from './useStarRacerSettings'

export function resetStarRacerScores(): void {
	try {
		localStorage.removeItem(STORAGE_KEY_STAR_RACER_HIGH_SCORE)
	} catch {
		// Ignore storage access errors in restricted browsing modes
	}
}

export interface StarRacerSessionCallbacks {
	onStarCollected: (worldX: number, worldY: number) => void
	onStageCelebration: () => void
}

interface StarRacerResumeSnapshot {
	readonly level: number
	readonly starsInLevel: number
	readonly score: number
	readonly worldX: number
}

const BASE_TRACK_SEED = 507

export function useStarRacerSession(callbacks: StarRacerSessionCallbacks, screenAnchorRatio: Ref<number> = ref(CAR_SCREEN_ANCHOR_RATIO),
) {
	const {preferences} = useStarRacerSettings()
	const {settings, isGamePaused, setGameplayActive} = useParentalSession()
	const {saveGameSnapshot, peekGameSnapshot, clearGameSnapshot} = useGameResume()
	const {playRisingPop, playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

	const initialSavedSnapshot = peekGameSnapshot<StarRacerResumeSnapshot>(STAR_RACER_GAME_ID)
	const resumableSnapshot = ref<StarRacerResumeSnapshot | null>(initialSavedSnapshot)
	const hasResumableGame = computed(() => resumableSnapshot.value !== null)

	const phase = ref<StarRacerPhase>('start')
	const level = ref(INITIAL_LEVEL)
	const starsInLevel = ref(0)
	const score = ref(0)
	const highScore = ref(loadHighScore())

	const isReverseHeld = ref(false)
	const isForwardHeld = ref(false)

	let harmonics: ReadonlyArray<TrackHarmonic> = createTrackHarmonics(BASE_TRACK_SEED + INITIAL_LEVEL)
	let nextStarId = 1
	let nextClusterIndex = 0
	let nextClusterWorldX = 480
	let nextSmokePuffId = 1
	let smokeSpawnTimer = 0
	let levelCompleteTimer = 0

	const car = reactive<RacerCarState>({
		worldX: 0,
		worldY: evaluateTerrainHeight(harmonics, 0),
		velocityX: 0,
		velocityY: 0,
		wheelRotationRadians: 0,
		tiltRadians: 0,
		wheeliePitchRadians: 0,
		wheeliePitchVelocity: 0,
		isGrounded: true,
		isBoosting: false,
	})

	const stars = ref<Array<StarCollectible>>(new Array<StarCollectible>())
	const smokePuffs = ref<Array<ExhaustSmokePuff>>(new Array<ExhaustSmokePuff>())

	const levelStarQuota = computed(() => computeLevelStarQuota(level.value))
	const cameraWorldX = computed(() => car.worldX - TRACK_VIEWBOX_WIDTH * screenAnchorRatio.value)
	const terrainPath = computed(() => buildVisibleTerrainPath(harmonics, cameraWorldX.value))

	watch(
		phase,
		(currentPhase) => {
			setGameplayActive(currentPhase === 'playing')
		},
		{immediate: true},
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
				worldX: car.worldX,
			})
		}
	})

	function loadHighScore(): number {
		try {
			return Number(localStorage.getItem(STORAGE_KEY_STAR_RACER_HIGH_SCORE)) || 0
		} catch {
			return 0
		}
	}

	function saveHighScoreIfBeaten(candidateScore: number): void {
		if(candidateScore <= highScore.value) {
			return
		}
		highScore.value = candidateScore
		try {
			localStorage.setItem(STORAGE_KEY_STAR_RACER_HIGH_SCORE, String(candidateScore))
		} catch {
			// Ignore storage quota errors
		}
	}

	function clearPedalInputs(): void {
		isReverseHeld.value = false
		isForwardHeld.value = false
	}

	function populateAheadStars(): void {
		while(nextClusterWorldX < car.worldX + STAR_SPAWN_AHEAD_PIXELS) {
			const spawned = createStarCluster(
				harmonics,
				nextClusterWorldX,
				nextClusterIndex++,
				nextStarId,
			)
			stars.value.push(...spawned.stars)
			nextClusterWorldX = spawned.nextWorldX
			nextStarId = spawned.nextId
		}

		const minimumRetainedX = car.worldX - STAR_DESPAWN_BEHIND_PIXELS
		for(let index = stars.value.length - 1; index >= 0; index -= 1) {
			const item = stars.value.at(index)
			if(!item || item.collected || item.worldX < minimumRetainedX) {
				stars.value.splice(index, 1)
			}
		}
	}

	function configureStageTrack(targetLevel: number, startWorldX: number): void {
		harmonics = createTrackHarmonics(BASE_TRACK_SEED + targetLevel)
		stars.value = new Array<StarCollectible>()
		smokePuffs.value = new Array<ExhaustSmokePuff>()
		smokeSpawnTimer = 0
		nextClusterIndex = 0
		nextClusterWorldX = startWorldX + 420

		car.worldX = startWorldX
		car.worldY = evaluateTerrainHeight(harmonics, startWorldX)
		car.velocityX = 0
		car.velocityY = 0
		car.wheelRotationRadians = 0
		car.tiltRadians = evaluateTerrainSlopeAngle(harmonics, startWorldX)
		car.wheeliePitchRadians = 0
		car.wheeliePitchVelocity = 0
		car.isGrounded = true
		car.isBoosting = false

		populateAheadStars()
	}

	function stepCarPhysics(deltaSeconds: number): void {
		const vehicleConfig = resolveVehicleDefinition(preferences.vehicle)
		const speedScale = preferences.gentleSpeed ? GENTLE_SPEED_SCALE : 1
		const maxForwardSpeed = FORWARD_MAX_SPEED_PIXELS_PER_SECOND * speedScale * vehicleConfig.maxSpeedMultiplier
		const previousGroundY = car.worldY
		const maxReverseSpeed = REVERSE_MAX_SPEED_PIXELS_PER_SECOND * speedScale
		const acceleration = ACCELERATION_PIXELS_PER_SECOND_SQ * speedScale * vehicleConfig.accelerationMultiplier
		const deceleration = COAST_DECELERATION_PIXELS_PER_SECOND_SQ * speedScale

		const slopeAngle = evaluateTerrainSlopeAngle(harmonics, car.worldX)
		const slopePull = Math.sin(slopeAngle) * SLOPE_GRAVITY_INFLUENCE * speedScale

		if(isForwardHeld.value && !isReverseHeld.value) {
			car.velocityX = Math.min(maxForwardSpeed, car.velocityX + (acceleration + slopePull) * deltaSeconds)
			if(car.velocityX < UPHILL_MINIMUM_ASSIST_SPEED * speedScale) {
				car.velocityX = UPHILL_MINIMUM_ASSIST_SPEED * speedScale
			}
			car.isBoosting = car.velocityX > maxForwardSpeed * 0.72
		} else if(isReverseHeld.value && !isForwardHeld.value) {
			car.velocityX = Math.max(maxReverseSpeed, car.velocityX - acceleration * deltaSeconds)
			car.isBoosting = false
		} else {
			car.isBoosting = false
			if(Math.abs(car.velocityX) <= deceleration * deltaSeconds) {
				car.velocityX = 0
			} else {
				const dragDirection = car.velocityX > 0 ? -1 : 1
				car.velocityX += dragDirection * deceleration * deltaSeconds
			}
		}

		car.worldX = Math.max(0, car.worldX + car.velocityX * deltaSeconds)
		car.wheelRotationRadians += (car.velocityX * deltaSeconds) / vehicleConfig.wheelRadiusPixels

		const groundY = evaluateTerrainHeight(harmonics, car.worldX)
		const nextSlopeAngle = evaluateTerrainSlopeAngle(harmonics, car.worldX)

		const wheeliePhysics = vehicleConfig.wheelie
		if(!wheeliePhysics) {
			car.wheeliePitchRadians = 0
			car.wheeliePitchVelocity = 0
		} else {
			const isHardUphillDrive =
				car.isGrounded &&
				isForwardHeld.value &&
				!isReverseHeld.value &&
				slopeAngle < -wheeliePhysics.steepSlopeRadians &&
				car.velocityX < maxForwardSpeed * 0.92

			if(isHardUphillDrive) {
				const steepnessFactor = Math.min(2.2, (-slopeAngle - wheeliePhysics.steepSlopeRadians) * 4.5)
				car.wheeliePitchVelocity += wheeliePhysics.torqueRate * steepnessFactor * deltaSeconds
			} else if(car.wheeliePitchRadians > Math.PI * 0.52) {
				car.wheeliePitchVelocity += (wheeliePhysics.tippedBackRestRadians - car.wheeliePitchRadians) * 10 * deltaSeconds
			} else {
				car.wheeliePitchVelocity -= car.wheeliePitchRadians * wheeliePhysics.restoreStiffness * deltaSeconds
			}
			car.wheeliePitchVelocity *= Math.max(0, 1 - deltaSeconds * 5.5)
			car.wheeliePitchRadians = Math.max(0, Math.min(Math.PI * 0.92, car.wheeliePitchRadians + car.wheeliePitchVelocity * deltaSeconds))
		}

		if(car.isGrounded) {
			const terrainVelocityY = deltaSeconds > 0 ? (groundY - previousGroundY) / deltaSeconds : 0
			if(terrainVelocityY - car.velocityY > CREST_LAUNCH_THRESHOLD_PIXELS_PER_SECOND * speedScale) {
				car.isGrounded = false
				car.worldY = previousGroundY + car.velocityY * deltaSeconds
				car.tiltRadians += (nextSlopeAngle * 0.45 - car.tiltRadians) * Math.min(1, deltaSeconds * 8)
			} else {
				car.worldY = groundY
				car.velocityY = terrainVelocityY
				car.tiltRadians += (nextSlopeAngle - car.tiltRadians) * Math.min(1, deltaSeconds * 14)
			}

		} else {
			car.velocityY += GRAVITY_PIXELS_PER_SECOND_SQ * speedScale * deltaSeconds
			car.worldY += car.velocityY * deltaSeconds
			car.tiltRadians += (nextSlopeAngle * 0.45 - car.tiltRadians) * Math.min(1, deltaSeconds * 8)

			if(car.worldY >= groundY) {
				car.worldY = groundY
				car.velocityY = 0
				car.isGrounded = true
				playSynthesizedTone('gentle-bounce')
			}
		}
	}

	function stepExhaustSmoke(deltaSeconds: number): void {
		for(let index = smokePuffs.value.length - 1; index >= 0; index -= 1) {
			const puff = smokePuffs.value.at(index)
			if(!puff) {
				continue
			}
			puff.worldY -= puff.riseSpeedPixelsPerSecond * deltaSeconds
			puff.riseSpeedPixelsPerSecond = SMOKE_LINGER_RISE_SPEED_PIXELS_PER_SECOND + (puff.riseSpeedPixelsPerSecond - SMOKE_LINGER_RISE_SPEED_PIXELS_PER_SECOND) * Math.max(0, 1 - SMOKE_RISE_DECELERATION_RATE * deltaSeconds)
			puff.radius += 10 * deltaSeconds
			puff.opacity -= SMOKE_FADE_RATE_PER_SECOND * deltaSeconds
			if(puff.opacity <= 0) {
				smokePuffs.value.splice(index, 1)
			}
		}

		if(preferences.vehicle !== 'tractor' || settings.reducedMotion) {
			return
		}

		const isEnginePuffing = car.isBoosting || Math.abs(car.velocityX) > 35
		if(!isEnginePuffing) {
			return
		}

		smokeSpawnTimer += deltaSeconds
		const interval = car.isBoosting
			? SMOKE_SPAWN_INTERVAL_SECONDS * 0.72
			: SMOKE_SPAWN_INTERVAL_SECONDS
		if(smokeSpawnTimer < interval) {
			return
		}
		smokeSpawnTimer = 0

		const totalAngle = car.tiltRadians - car.wheeliePitchRadians
		const cosAngle = Math.cos(totalAngle)
		const sinAngle = Math.sin(totalAngle)
		const scaledLocalX = EXHAUST_LOCAL_X * CAR_SCALE
		const scaledLocalY = EXHAUST_LOCAL_Y * CAR_SCALE
		const worldX = car.worldX + scaledLocalX * cosAngle - scaledLocalY * sinAngle
		const worldY = car.worldY + scaledLocalX * sinAngle + scaledLocalY * cosAngle

		smokePuffs.value.push({
			id: nextSmokePuffId++,
			worldX,
			worldY,
			radius: SMOKE_INITIAL_RADIUS_PIXELS,
			opacity: 0.95,
			riseSpeedPixelsPerSecond: SMOKE_INITIAL_RISE_SPEED_PIXELS_PER_SECOND,
		})
	}

	function checkStarCollisions(deltaSeconds: number): void {
		const carCenterY = car.worldY - CAR_COLLISION_CENTER_OFFSET_Y

		for(const star of stars.value) {
			if(star.collected) {
				continue
			}
			star.bobPhase += deltaSeconds * 3.4
			const distance = Math.hypot(car.worldX - star.worldX, carCenterY - star.worldY)
			if(distance <= CAR_COLLISION_RADIUS_PIXELS + star.radius) {
				star.collected = true
				starsInLevel.value += 1
				score.value += 1
				saveHighScoreIfBeaten(score.value)
				playRisingPop(starsInLevel.value)
				callbacks.onStarCollected(star.worldX, star.worldY)

				if(starsInLevel.value >= levelStarQuota.value) {
					clearPedalInputs()
					playSynthesizedTone('celebrate')
					phase.value = 'level-complete'
					levelCompleteTimer = 0
					callbacks.onStageCelebration()
					return
				}
			}
		}
	}

	const {startLoop} = useGameLoop({
		isExternallyPaused: isGamePaused,
		onFrame: (deltaSeconds) => {
			if(phase.value === 'level-complete') {
				stepCarPhysics(deltaSeconds)
				stepExhaustSmoke(deltaSeconds)
				levelCompleteTimer += deltaSeconds
				if(levelCompleteTimer >= LEVEL_CELEBRATION_DURATION_SECONDS) {
					advanceToNextLevel()
				}
				return
			}

			if(phase.value !== 'playing') {
				return
			}

			stepCarPhysics(deltaSeconds)
			stepExhaustSmoke(deltaSeconds)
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
		levelCompleteTimer = 0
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
		levelCompleteTimer = 0
		resumableSnapshot.value = null
		clearGameSnapshot(STAR_RACER_GAME_ID)
		configureStageTrack(snapshot.level, snapshot.worldX)
		phase.value = 'playing'
		startLoop()
	}

	function advanceToNextLevel(): void {
		level.value += 1
		starsInLevel.value = 0
		levelCompleteTimer = 0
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
		if(phase.value !== 'playing' || !car.isGrounded) {
			return
		}
		void unlockAudioEngine()
		const speedScale = preferences.gentleSpeed ? GENTLE_SPEED_SCALE : 1
		const slopeAngle = evaluateTerrainSlopeAngle(harmonics, car.worldX)
		const terrainVelocityY = Math.min(0, car.velocityX * Math.tan(slopeAngle))
		car.isGrounded = false
		car.velocityY = terrainVelocityY + HOP_IMPULSE_PIXELS_PER_SECOND * speedScale
		car.wheeliePitchRadians = 0
		car.wheeliePitchVelocity = 0
		playSynthesizedTone('gentle-bounce')
	}

	return {
		phase,
		level,
		starsInLevel,
		levelStarQuota,
		score,
		highScore,
		hasResumableGame,
		isReverseHeld,
		isForwardHeld,
		car,
		stars,
		smokePuffs,
		cameraWorldX,
		terrainPath,
		startGame,
		resumeGame,
		clearPedalInputs,
		setReverseActive,
		setForwardActive,
		triggerHop,
	}
}
