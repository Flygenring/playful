import {defineComponent, nextTick, ref} from 'vue'
import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {useKeyboardState} from './useKeyboardState'

describe('useKeyboardState', () => {
	let mountedWrapper: VueWrapper | null = null

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
	})

	it('tracks allowed keys, ignores repeats/disallowed keys, and clears on blur or disable', async() => {
		const isEnabled = ref(true)
		const onKeyDown = vi.fn((event: KeyboardEvent) => event.code === 'Space')
		const onKeyUp = vi.fn()
		let exposed!: ReturnType<typeof useKeyboardState>

		const Harness = defineComponent({
			setup() {
				exposed = useKeyboardState({
					keys: Array.of('ArrowLeft', 'KeyD', 'Space'),
					isEnabled,
					onKeyDown,
					onKeyUp,
				})
				return {}
			},
			template: '<div />',
		})

		mountedWrapper = mount(Harness)

		// Disallowed key is ignored
		window.dispatchEvent(new KeyboardEvent('keydown', {code: 'Enter', key: 'Enter'}))
		expect(exposed.pressedKeys.value.size).toBe(0)

		// Allowed key is tracked and repeat events are ignored
		window.dispatchEvent(new KeyboardEvent('keydown', {code: 'ArrowLeft', key: 'ArrowLeft'}))
		window.dispatchEvent(
			new KeyboardEvent('keydown', {code: 'ArrowLeft', key: 'ArrowLeft', repeat: true}),
		)
		expect(exposed.isKeyPressed('ArrowLeft')).toBe(true)
		expect(onKeyDown).toHaveBeenCalledTimes(1)

		// One-shot action returning true from onKeyDown is not held in pressedKeys
		window.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space', key: ' '}))
		expect(exposed.isKeyPressed('Space')).toBe(false)
		expect(onKeyDown).toHaveBeenCalledTimes(2)

		// Releasing key removes it and invokes onKeyUp
		window.dispatchEvent(new KeyboardEvent('keyup', {code: 'ArrowLeft', key: 'ArrowLeft'}))
		expect(exposed.isKeyPressed('ArrowLeft')).toBe(false)
		expect(onKeyUp).toHaveBeenCalledTimes(1)

		// Window blur and disabling input clear any held keys
		window.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyD', key: 'd'}))
		expect(exposed.isKeyPressed('KeyD')).toBe(true)
		window.dispatchEvent(new Event('blur'))
		expect(exposed.pressedKeys.value.size).toBe(0)

		window.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyD', key: 'd'}))
		isEnabled.value = false
		await nextTick()
		expect(exposed.pressedKeys.value.size).toBe(0)
	})
})
