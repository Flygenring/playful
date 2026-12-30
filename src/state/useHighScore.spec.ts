import {nextTick, ref} from 'vue'
import {beforeEach, describe, expect, it} from 'vitest'
import {useHighScore} from './useHighScore.ts'

describe('useHighScore', () => {
	beforeEach(() => {
		localStorage.clear()
	})

	it('loads existing scores, persists higher scores, and ignores lower or equal scores', () => {
		localStorage.setItem('playful.testGame.highScore.v1', '25')

		const {highScore, recordScore} = useHighScore('playful.testGame.highScore.v1')
		expect(highScore.value).toBe(25)

		expect(recordScore(20)).toBe(false)
		expect(recordScore(25)).toBe(false)
		expect(highScore.value).toBe(25)

		expect(recordScore(40)).toBe(true)
		expect(highScore.value).toBe(40)
		expect(localStorage.getItem('playful.testGame.highScore.v1')).toBe('40')
	})

	it('reloads automatically when a reactive storage key changes', async() => {
		localStorage.setItem('playful.testGame.highScore.5.v1', '18')
		localStorage.setItem('playful.testGame.highScore.10.v1', '64')

		const activeKey = ref('playful.testGame.highScore.5.v1')
		const {highScore, recordScore} = useHighScore(activeKey)
		expect(highScore.value).toBe(18)

		activeKey.value = 'playful.testGame.highScore.10.v1'
		await nextTick()
		expect(highScore.value).toBe(64)

		recordScore(70)
		expect(localStorage.getItem('playful.testGame.highScore.10.v1')).toBe('70')
		expect(localStorage.getItem('playful.testGame.highScore.5.v1')).toBe('18')
	})
})
