import type { Ref } from 'vue'

export interface GameLoopOptions {
	onFrame: (deltaSeconds: number, elapsedSeconds: number) => void
	isExternallyPaused?: Ref<boolean>
	enableWakeLock?: boolean
}
