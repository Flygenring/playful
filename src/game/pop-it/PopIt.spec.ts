import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createAppRouter} from '@/router'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {useGameResume} from '@/composable/state/useGameResume'
import {STAGE_MINIMUM_SCALE_FACTOR} from '@/constant/interface'
import {installAnimationFrameMock, type AnimationFrameController} from '@/test/animationFrameMock'
import {usePopItSettings} from './composable/usePopItSettings'
import {LEVEL_CELEBRATION_DURATION_SECONDS} from './constant/entity'
import {computeTargetActiveCount} from './engine/spawner'
import PopIt from './PopIt.vue'

function dispatchStagePointerEvent(
	element: Element,
	type: string,
	options: {pointerId: number; clientX: number; clientY: number},
): void {
	const pointerEvent = new Event(type, {bubbles: true, cancelable: true}) as PointerEvent
	Object.defineProperties(pointerEvent, {
		pointerId: {value: options.pointerId},
		clientX: {value: options.clientX},
		clientY: {value: options.clientY},
	})
	element.dispatchEvent(pointerEvent)
}

function readEntityCenter(entityElement: HTMLElement): {x: number; y: number} {
	const radius = Number.parseFloat(entityElement.style.width) / 2
	const coordinates = entityElement.style.transform
		.replace('translate3d(', '')
		.split(',')
		.map((part) => Number.parseFloat(part))
	return {
		x: (coordinates.at(0) ?? 0) + radius,
		y: (coordinates.at(1) ?? 0) + radius,
	}
}

describe('PopIt Mini-Game', () => {
	let mountedWrapper: VueWrapper | null = null
	let animationFrames!: AnimationFrameController

	beforeEach(() => {
		localStorage.clear()
		animationFrames = installAnimationFrameMock()

		const parentalSession = useParentalSession()
		parentalSession.resetParentalSettings()
		parentalSession.settings.locale = 'en-GB'
		parentalSession.settings.isMuted = true
		parentalSession.settings.reducedMotion = true

		useGameResume().clearGameSnapshot()

		const {preferences, resetPreferences} = usePopItSettings()
		resetPreferences()
		preferences.showConfetti = false
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
	})

	function mountPopIt(): VueWrapper {
		const router = createAppRouter(true)
		mountedWrapper = mount(PopIt, {
			props: {gameId: 'pop-it'},
			global: {
				plugins: [router],
				stubs: {
					Teleport: true,
				},
			},
		})
		return mountedWrapper
	}

	it('maintains min(level + 3, (15 * level) - 1) active balloons on start', async() => {
		expect(computeTargetActiveCount(1)).toBe(4)
		expect(computeTargetActiveCount(2)).toBe(5)
		expect(computeTargetActiveCount(10)).toBe(13)

		const wrapper = mountPopIt()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.findAll('.balloon-entity')).toHaveLength(4)
		expect(wrapper.text()).toContain('0 / 15')
	})

	it('pops a balloon on tap, increments progress and score, and replenishes active balloons', async() => {
		const wrapper = mountPopIt()
		const stage = wrapper.get('.pop-it-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 1024,
			height: 768,
			right: 1024,
			bottom: 768,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		await wrapper.get('button.start-action').trigger('click')

		const center = readEntityCenter(wrapper.get('.balloon-entity').element as HTMLElement)
		dispatchStagePointerEvent(stage.element, 'pointerdown', {
			pointerId: 1,
			clientX: center.x,
			clientY: center.y,
		})
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('1 / 15')
		expect(wrapper.findAll('.balloon-entity')).toHaveLength(4)
	})

	it('pops soap bubbles along an active swipe gesture while ignoring hovering moves', async() => {
		const {preferences} = usePopItSettings()
		preferences.gameMode = 'bubbles'

		const wrapper = mountPopIt()
		const stage = wrapper.get('.pop-it-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 1024,
			height: 768,
			right: 1024,
			bottom: 768,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		await wrapper.get('button.start-action').trigger('click')
		const bubbles = wrapper.findAll('.bubble-entity')
		expect(bubbles).toHaveLength(4)

		const firstCenter = readEntityCenter(bubbles.at(0)!.element as HTMLElement)
		const secondCenter = readEntityCenter(bubbles.at(1)!.element as HTMLElement)

		// Moving without pointerdown does not pop bubbles
		dispatchStagePointerEvent(stage.element, 'pointermove', {
			pointerId: 1,
			clientX: firstCenter.x,
			clientY: firstCenter.y,
		})
		await wrapper.vm.$nextTick()
		expect(wrapper.text()).toContain('0 / 15')

		// Starting a swipe on the first bubble and dragging across the second pops both
		dispatchStagePointerEvent(stage.element, 'pointerdown', {
			pointerId: 1,
			clientX: firstCenter.x,
			clientY: firstCenter.y,
		})
		dispatchStagePointerEvent(stage.element, 'pointermove', {
			pointerId: 1,
			clientX: secondCenter.x,
			clientY: secondCenter.y,
		})
		await wrapper.vm.$nextTick()

		const progressMatch = /(\d+) \/ 15/.exec(wrapper.text())
		expect(Number(progressMatch?.at(1) ?? 0)).toBeGreaterThanOrEqual(2)
	})

	it('spawns the giant finale target on the 15th pop and advances to Level 2 after celebration', async() => {
		const wrapper = mountPopIt()
		const stage = wrapper.get('.pop-it-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 1024,
			height: 768,
			right: 1024,
			bottom: 768,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		await wrapper.get('button.start-action').trigger('click')

		// Pop 14 standard balloons -> spawns 1 giant finale balloon
		for(const _step of Array.from({length: 14})) {
			const center = readEntityCenter(wrapper.get('.balloon-entity').element as HTMLElement)
			dispatchStagePointerEvent(stage.element, 'pointerdown', {
				pointerId: 1,
				clientX: center.x,
				clientY: center.y,
			})
			await wrapper.vm.$nextTick()
		}

		expect(wrapper.text()).toContain('14 / 15')
		expect(wrapper.findAll('.balloon-entity')).toHaveLength(1)

		// Pop the giant finale balloon -> enters level-complete phase
		const finaleCenter = readEntityCenter(wrapper.get('.balloon-entity').element as HTMLElement)
		dispatchStagePointerEvent(stage.element, 'pointerdown', {
			pointerId: 1,
			clientX: finaleCenter.x,
			clientY: finaleCenter.y,
		})
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('Level 1 Complete!')

		// Advance frames past LEVEL_CELEBRATION_DURATION_SECONDS -> Level 2 starts with 0 / 30 quota
		animationFrames.advanceFrame(1000)
		const steps = Math.ceil((LEVEL_CELEBRATION_DURATION_SECONDS + 0.2) / 0.1)
		for(let step = 1; step <= steps; step += 1) {
			animationFrames.advanceFrame(1000 + step * 100)
		}
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('Level 2')
		expect(wrapper.text()).toContain('0 / 30')
	})

	it('scales the playfield on narrow mobile screens and maps scaled tap coordinates accurately', async() => {
		const wrapper = mountPopIt()
		const stage = wrapper.get('.pop-it-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 360,
			height: 800,
			right: 360,
			bottom: 800,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		await wrapper.get('button.start-action').trigger('click')

		const playfield = wrapper.get('.pop-it-playfield').element as HTMLElement
		expect(playfield.style.transform).toBe(`scale(${STAGE_MINIMUM_SCALE_FACTOR})`)

		const virtualCenter = readEntityCenter(wrapper.get('.balloon-entity').element as HTMLElement)
		dispatchStagePointerEvent(stage.element, 'pointerdown', {
			pointerId: 1,
			clientX: virtualCenter.x * STAGE_MINIMUM_SCALE_FACTOR,
			clientY: virtualCenter.y * STAGE_MINIMUM_SCALE_FACTOR,
		})
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('1 / 15')
	})

	it('offers a resume orb when re-entered within 30 seconds of exiting mid-round', async() => {
		const firstWrapper = mountPopIt()
		const stage = firstWrapper.get('.pop-it-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 1024,
			height: 768,
			right: 1024,
			bottom: 768,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		await firstWrapper.get('button.start-action').trigger('click')
		const center = readEntityCenter(firstWrapper.get('.balloon-entity').element as HTMLElement)
		dispatchStagePointerEvent(stage.element, 'pointerdown', {
			pointerId: 1,
			clientX: center.x,
			clientY: center.y,
		})
		await firstWrapper.vm.$nextTick()

		// Unmount mid-round to trigger snapshot auto-save
		firstWrapper.unmount()
		mountedWrapper = null

		const resumedWrapper = mountPopIt()
		const resumeOrb = resumedWrapper.get('button.resume-orb')
		await resumeOrb.trigger('click')

		expect(resumedWrapper.text()).toContain('1 / 15')
	})
})
