export interface NormalizedPointerState {
	isActive: boolean
	x: number
	y: number
	normalizedX: number
	normalizedY: number
}

export interface PointerInputHandlers {
	onPointerStart?: (state: NormalizedPointerState) => void
	onPointerMove?: (state: NormalizedPointerState) => void
	onPointerEnd?: (state: NormalizedPointerState) => void
	shouldCapturePointer?: () => boolean
}
