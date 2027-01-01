import {
	DAY_START_HOUR,
	EVENING_START_HOUR,
	MINUTES_PER_HOUR,
	MORNING_START_HOUR,
	NIGHT_START_HOUR,
	SECONDS_PER_MINUTE,
} from '@/constant/time'
import type {TimeOfDay} from '@/type/graphics'

const TIME_STRING_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

export function resolveTimeOfDayFromHour(hour: number): TimeOfDay {
	if(hour >= MORNING_START_HOUR && hour < DAY_START_HOUR) {
		return 'morning'
	}
	if(hour >= DAY_START_HOUR && hour < EVENING_START_HOUR) {
		return 'day'
	}
	if(hour >= EVENING_START_HOUR && hour < NIGHT_START_HOUR) {
		return 'evening'
	}
	return 'night'
}

export function isValidTimeString(timeValue: unknown): timeValue is string {
	return typeof timeValue === 'string' && TIME_STRING_PATTERN.test(timeValue)
}

/**
 * Formats a duration in seconds as a zero-padded `MM:SS` string.
 */
export function formatDurationSeconds(totalSeconds: number): string {
	const safeSeconds = Math.max(0, Math.ceil(totalSeconds))
	const minutes = Math.floor(safeSeconds / SECONDS_PER_MINUTE)
	const seconds = safeSeconds % SECONDS_PER_MINUTE
	return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/**
 * Parses an `HH:MM` 24-hour clock string into total minutes since midnight.
 */
export function parseTimeToMinutes(timeValue: string, fallbackMinutes: number): number {
	const match = TIME_STRING_PATTERN.exec(timeValue.trim())
	if(!match) {
		return fallbackMinutes
	}
	const hours = Number(match[1])
	const minutes = Number(match[2])
	return hours * MINUTES_PER_HOUR + minutes
}

/**
 * Determines whether `currentMinutes` falls within `[startMinutes, endMinutes)`,
 * supporting overnight windows where `startMinutes > endMinutes`.
 */
export function isTimeWithinNightWindow(
	currentMinutes: number,
	startMinutes: number,
	endMinutes: number,
): boolean {
	if(startMinutes === endMinutes) {
		return false
	}
	if(startMinutes > endMinutes) {
		// Overnight range (e.g. 19:30 -> 07:00)
		return currentMinutes >= startMinutes || currentMinutes < endMinutes
	}
	// Same-day range (e.g. 13:00 -> 15:00)
	return currentMinutes >= startMinutes && currentMinutes < endMinutes
}

/**
 * Converts a timestamp (in milliseconds) to local minutes since midnight.
 */
export function getMinutesOfDay(timestampMilliseconds: number): number {
	const date = new Date(timestampMilliseconds)
	return date.getHours() * MINUTES_PER_HOUR + date.getMinutes()
}
