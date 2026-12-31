import type {PointCoordinates} from '@/type/common'

export type AbcSnakeMode = 'letters' | 'numbers' | 'free-play'

export type AbcSnakePhase = 'start' | 'playing' | 'level-complete'

export interface BlockColorSwatch {
	readonly fill: string
	readonly highlight: string
	readonly border: string
	readonly text: string
}

export interface TargetBlock {
	readonly id: number
	readonly symbol: string
	readonly sequenceIndex: number
	readonly color: BlockColorSwatch
	x: number
	y: number
	velocityX: number
	velocityY: number
	bobPhase: number
	tiltDegrees: number
}

export interface SwallowedBlock {
	readonly id: number
	readonly symbol: string
	readonly color: BlockColorSwatch
	readonly startX: number
	readonly startY: number
	progress: number
	remainingDropDelaySeconds: number
}

export interface SnakePathPoint extends PointCoordinates {
	readonly wrappedFromPrevious: boolean
}

export interface SnakeBodySegment extends PointCoordinates {
	readonly radius: number
	readonly hasSpot: boolean
	readonly isWrappedBreak: boolean
}

export interface SnakeState {
	headX: number
	headY: number
	headingRadians: number
	segmentCount: number
	slitherPhase: number
	mouthOpenRatio: number
	chompTimer: number
	secondsSinceLastChomp: number
	pathHistory: Array<SnakePathPoint>
	segments: Array<SnakeBodySegment>
	swallowedBlocks: Array<SwallowedBlock>
}

export interface AbcSnakePreferences {
	gameMode: AbcSnakeMode
	gentleSpeed: boolean
	showConfetti: boolean
	highlightNextTarget: boolean
	spawnBehindSnake: boolean
}

export interface AbcSnakePalette {
	backdropTop: string
	backdropBottom: string
	accentPrimary: string
	accentBorder: string
	surface: string
	surfaceText: string
	cardOverlay: string
	snakeBodyFill: string
	snakeBodyHighlight: string
	snakeBodyBorder: string
	snakeSpotFill: string
	snakeMouthInterior: string
	snakeTongueFill: string
	targetHaloColor: string
}
