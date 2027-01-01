import {onMounted, onUnmounted, ref, watch, type Ref, type WatchSource} from 'vue'

export interface KeyboardStateOptions {
	readonly keys: ReadonlyArray<string>
	readonly isEnabled: Ref<boolean>
	readonly resetSources?: ReadonlyArray<WatchSource<unknown>>
	readonly onKeyDown?: (event: KeyboardEvent) => boolean | void
	readonly onKeyUp?: (event: KeyboardEvent) => void
}

/**
 * Tracks active keyboard keys (`event.code` or `event.key`), filters repeats,
 * and clears pressed keys automatically on window blur or pause state changes.
 */
export function useKeyboardState(options: KeyboardStateOptions) {
	const pressedKeys = ref<Set<string>>(new Set())
	const allowedKeys = new Set(options.keys)

	function resolveMatchingToken(event: KeyboardEvent): string | null {
		if(allowedKeys.has(event.code)) {
			return event.code
		}
		if(allowedKeys.has(event.key)) {
			return event.key
		}
		return null
	}

	function clearPressedKeys(): void {
		pressedKeys.value.clear()
	}

	function isKeyPressed(keyOrCode: string): boolean {
		return pressedKeys.value.has(keyOrCode)
	}

	function handleWindowKeyDown(event: KeyboardEvent): void {
		if(!options.isEnabled.value) {
			return
		}
		const token = resolveMatchingToken(event)
		if(!token) {
			return
		}
		event.preventDefault()
		if(event.repeat || pressedKeys.value.has(token)) {
			return
		}
		if(options.onKeyDown?.(event) === true) {
			return
		}
		pressedKeys.value.add(token)
	}

	function handleWindowKeyUp(event: KeyboardEvent): void {
		const token = resolveMatchingToken(event)
		if(!token || !pressedKeys.value.has(token)) {
			return
		}
		pressedKeys.value.delete(token)
		options.onKeyUp?.(event)
	}

	watch(options.isEnabled, (enabled) => {
		if(!enabled) {
			clearPressedKeys()
		}
	})

	if(options.resetSources && options.resetSources.length > 0) {
		watch(options.resetSources, clearPressedKeys)
	}

	onMounted(() => {
		window.addEventListener('keydown', handleWindowKeyDown)
		window.addEventListener('keyup', handleWindowKeyUp)
		window.addEventListener('blur', clearPressedKeys)
	})

	onUnmounted(() => {
		window.removeEventListener('keydown', handleWindowKeyDown)
		window.removeEventListener('keyup', handleWindowKeyUp)
		window.removeEventListener('blur', clearPressedKeys)
	})

	return {
		pressedKeys,
		isKeyPressed,
		clearPressedKeys,
	}
}
