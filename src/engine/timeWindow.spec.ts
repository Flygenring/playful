import {describe, expect, it} from 'vitest'
import {
	formatDurationSeconds,
	getMinutesOfDay,
	isTimeWithinNightWindow,
	isValidTimeString,
	parseTimeToMinutes,
	resolveTimeOfDayFromHour,
} from './timeWindow'

describe('timeWindow engine', () => {
	it('validates and parses HH:MM clock strings into minutes since midnight', () => {
		expect(isValidTimeString('19:30')).toBe(true)
		expect(isValidTimeString('07:00')).toBe(true)
		expect(isValidTimeString('24:00')).toBe(false)
		expect(isValidTimeString('invalid')).toBe(false)

		expect(parseTimeToMinutes('19:30', 0)).toBe(19 * 60 + 30)
		expect(parseTimeToMinutes('07:00', 0)).toBe(7 * 60)
		expect(parseTimeToMinutes('bad', 420)).toBe(420)
	})

	it('evaluates overnight and same-day bedtime windows accurately', () => {
		const overnightStart = 19 * 60 + 30
		const overnightEnd = 7 * 60

		expect(isTimeWithinNightWindow(21 * 60, overnightStart, overnightEnd)).toBe(true)
		expect(isTimeWithinNightWindow(3 * 60, overnightStart, overnightEnd)).toBe(true)
		expect(isTimeWithinNightWindow(7 * 60, overnightStart, overnightEnd)).toBe(false)
		expect(isTimeWithinNightWindow(14 * 60, overnightStart, overnightEnd)).toBe(false)

		// Same-day quiet window (13:00 -> 15:00)
		expect(isTimeWithinNightWindow(14 * 60, 13 * 60, 15 * 60)).toBe(true)
		expect(isTimeWithinNightWindow(15 * 60, 13 * 60, 15 * 60)).toBe(false)

		// Equal start and end disables window
		expect(isTimeWithinNightWindow(12 * 60, 12 * 60, 12 * 60)).toBe(false)
	})

	it('formats durations as MM:SS and extracts minutes of day from timestamps', () => {
		expect(formatDurationSeconds(125)).toBe('02:05')
		expect(formatDurationSeconds(0)).toBe('00:00')

		const timestamp = new Date(2026, 5, 1, 8, 45).getTime()
		expect(getMinutesOfDay(timestamp)).toBe(8 * 60 + 45)

		expect(resolveTimeOfDayFromHour(7)).toBe('morning')
		expect(resolveTimeOfDayFromHour(14)).toBe('day')
		expect(resolveTimeOfDayFromHour(18)).toBe('evening')
		expect(resolveTimeOfDayFromHour(22)).toBe('night')
	})
})
