import {defineComponent} from 'vue'
import {flushPromises, mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useParentalSession} from '@/composable/useParentalSession'
import {createAppRouter} from '@/router'
import {ROUTE_NAMES} from '@/router/routes'
import {REGISTERED_GAMES} from '@/game/registry'
import {LOBBY_SWIPE_THRESHOLD_PIXELS, LOBBY_TILES_PER_PAGE, PARENTAL_HOLD_DURATION_MILLISECONDS} from '@/constant/interface'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import '@/view/Game.vue'
import Home from './Home.vue'

function solveRenderedPrompt(promptText: string): number {
	const match = /What is (\d+) ([+-]) (\d+)\?/.exec(promptText)
	if(!match) {
		throw new Error(`Unexpected challenge prompt format: ${promptText}`)
	}

	const firstOperand = Number.parseInt(match.at(1) ?? '0', 10)
	const operator = match.at(2)
	const secondOperand = Number.parseInt(match.at(3) ?? '0', 10)

	return operator === '+' ? firstOperand + secondOperand : firstOperand - secondOperand
}

describe('Home Lobby Settings Trigger', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		vi.useFakeTimers()
		useParentalSession().settings.hiddenGameIds = new Array<string>()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		useParentalSession().settings.hiddenGameIds = new Array<string>()
		vi.useRealTimers()
	})

	async function mountLobbyView(): Promise<VueWrapper> {
		const router = createAppRouter(true)
		await router.push('/')
		await router.isReady()

		mountedWrapper = mount(Home, {
			global: {
				plugins: [router],
				stubs: {
					Teleport: true,
				},
			},
		})
		return mountedWrapper
	}

	it('opens ModalSettingsGeneral on a quick tap of the gear button', async() => {
		const wrapper = await mountLobbyView()
		const gearButton = wrapper.find('button.gear-trigger-action')

		await gearButton.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		vi.advanceTimersByTime(PARENTAL_HOLD_DURATION_MILLISECONDS - 500)
		await gearButton.trigger('pointerup', {isPrimary: true, pointerId: 1})

		const dialog = wrapper.find('[role="dialog"]')
		expect(dialog.exists()).toBe(true)
		expect(dialog.attributes('aria-label')).toBe(ENGLISH_BRITISH_DICTIONARY.user.settings.title)
	})

	it('opens ParentalGate after holding the gear button for 5 seconds and unlocks ModalSettingsParental', async() => {
		const wrapper = await mountLobbyView()
		const gearButton = wrapper.find('button.gear-trigger-action')

		await gearButton.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS)

		const gateDialog = wrapper.find('[role="dialog"]')
		expect(gateDialog.exists()).toBe(true)
		expect(gateDialog.attributes('aria-label')).toBe(ENGLISH_BRITISH_DICTIONARY.parental.gate.title)

		// Releasing the pointer after the gate opens should not open ModalSettingsGeneral
		await gearButton.trigger('pointerup', {isPrimary: true, pointerId: 1})
		expect(wrapper.findAll('[role="dialog"]')).toHaveLength(1)

		// Solve the challenge to unlock ModalSettingsParental
		const expectedAnswer = solveRenderedPrompt(wrapper.find('.challenge-prompt').text())
		await wrapper.find('#parental-challenge-input').setValue(String(expectedAnswer))
		await wrapper.find('form.challenge-section').trigger('submit')

		const settingsDialog = wrapper.find('[role="dialog"]')
		expect(settingsDialog.attributes('aria-label')).toBe(
			ENGLISH_BRITISH_DICTIONARY.parental.settings.title,
		)
	})

	it('cancels the parental hold timer if the pointer interaction is cancelled', async() => {
		const wrapper = await mountLobbyView()
		const gearButton = wrapper.find('button.gear-trigger-action')

		await gearButton.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS / 2)
		await gearButton.trigger('pointercancel', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS)

		expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
	})

	it('advances carousel pages on upward vertical swipe when more than one page of games exists', async() => {
		const mutableRegistry = REGISTERED_GAMES as Array<(typeof REGISTERED_GAMES)[number]>
		const StubGame = defineComponent({template: '<div />'})
		const addedCount = LOBBY_TILES_PER_PAGE

		for(let index = 0; index < addedCount; index += 1) {
			mutableRegistry.push({
				id: `extra-game-${index + 1}`,
				accentColor: '#38bdf8',
				borderColor: '#0369a1',
				component: async() => ({default: StubGame}),
			})
		}

		try {
			const wrapper = await mountLobbyView()
			const viewport = wrapper.find('.carousel-viewport')
			const firstTile = wrapper.find('button.game-tile-card')

			expect(wrapper.find('.vertical-scroll-controls').exists()).toBe(true)

			await viewport.trigger('pointerdown', {isPrimary: true, pointerId: 1, clientY: 300})
			await viewport.trigger('pointermove', {
				isPrimary: true,
				pointerId: 1,
				clientY: 300 - LOBBY_SWIPE_THRESHOLD_PIXELS - 20,
			})
			await viewport.trigger('pointerup', {
				isPrimary: true,
				pointerId: 1,
				clientY: 300 - LOBBY_SWIPE_THRESHOLD_PIXELS - 20,
			})

			await firstTile.trigger('click')
			expect(wrapper.vm.$route.name).toBe(ROUTE_NAMES.home)
			expect(wrapper.findAll('button.game-tile-card')).toHaveLength(3)
		} finally {
			mutableRegistry.splice(mutableRegistry.length - addedCount, addedCount)
		}
	})

	it('snaps back without changing pages for drags below threshold', async() => {
		const wrapper = await mountLobbyView()
		const viewport = wrapper.find('.carousel-viewport')

		await viewport.trigger('pointerdown', {isPrimary: true, pointerId: 1, clientY: 300})
		await viewport.trigger('pointermove', {
			isPrimary: true,
			pointerId: 1,
			clientY: 300 - (LOBBY_SWIPE_THRESHOLD_PIXELS - 10),
		})
		await viewport.trigger('pointerup', {
			isPrimary: true,
			pointerId: 1,
			clientY: 300 - (LOBBY_SWIPE_THRESHOLD_PIXELS - 10),
		})

		expect(wrapper.vm.$route.name).toBe(ROUTE_NAMES.home)
	})

	it('opens the selected game on a normal tap with minimal finger jitter', async() => {
		const wrapper = await mountLobbyView()
		const viewport = wrapper.find('.carousel-viewport')
		const firstTile = wrapper.find('button.game-tile-card')

		// Normal tap with minimal finger jitter opens the selected game
		await viewport.trigger('pointerdown', {isPrimary: true, pointerId: 1, clientY: 300})
		await viewport.trigger('pointermove', {isPrimary: true, pointerId: 1, clientY: 298})
		await viewport.trigger('pointerup', {isPrimary: true, pointerId: 1, clientY: 298})

		await firstTile.trigger('click')
		await vi.advanceTimersByTimeAsync(500)
		await flushPromises()
		await vi.waitFor(() => {
			expect(wrapper.vm.$route.name).toBe(ROUTE_NAMES.game)
		})
	})

	it('filters out games listed in hiddenGameIds from the lobby', async() => {
		useParentalSession().settings.hiddenGameIds = Array.of('speed-tap')

		const wrapper = await mountLobbyView()
		const remainingTiles = wrapper.findAll('button.game-tile-card')
		expect(remainingTiles).toHaveLength(2)
		expect(remainingTiles.at(0)?.attributes('aria-label')).toContain('Pop It')
		expect(remainingTiles.at(1)?.attributes('aria-label')).toContain('Star Racer')
	})
})
