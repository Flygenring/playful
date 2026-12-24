import type {Component} from 'vue'
import HayBale from '../component/obstacle/HayBale.vue'
import Haystack from '../component/obstacle/Haystack.vue'
import TrafficCone from '../component/obstacle/TrafficCone.vue'
import TyreMound from '../component/obstacle/TyreMound.vue'
import type {ObstacleThemeDefinition, RacerVehicleType, TrackObstacleKind} from '../types'
import {
	OBSTACLE_BIG_HEIGHT_PIXELS,
	OBSTACLE_BIG_WIDTH_PIXELS,
	OBSTACLE_SMALL_HEIGHT_PIXELS,
	OBSTACLE_SMALL_WIDTH_PIXELS,
} from './physics'

export const VEHICLE_OBSTACLE_THEMES: Record<RacerVehicleType, ObstacleThemeDefinition> = {
	car: {
		small: {
			kind: 'traffic-cone',
			component: TrafficCone,
			widthPixels: OBSTACLE_SMALL_WIDTH_PIXELS,
			heightPixels: OBSTACLE_SMALL_HEIGHT_PIXELS,
		},
		big: {
			kind: 'tyre-mound',
			component: TyreMound,
			widthPixels: OBSTACLE_BIG_WIDTH_PIXELS,
			heightPixels: OBSTACLE_BIG_HEIGHT_PIXELS,
		},
	},
	tractor: {
		small: {
			kind: 'hay-bale',
			component: HayBale,
			widthPixels: OBSTACLE_SMALL_WIDTH_PIXELS,
			heightPixels: OBSTACLE_SMALL_HEIGHT_PIXELS,
		},
		big: {
			kind: 'haystack',
			component: Haystack,
			widthPixels: OBSTACLE_BIG_WIDTH_PIXELS,
			heightPixels: OBSTACLE_BIG_HEIGHT_PIXELS,
		},
	},
}

const OBSTACLE_COMPONENTS_BY_KIND: Record<TrackObstacleKind, Component> = {
	'traffic-cone': TrafficCone,
	'tyre-mound': TyreMound,
	'hay-bale': HayBale,
	haystack: Haystack,
}

export function resolveObstacleComponent(kind: TrackObstacleKind): Component {
	return OBSTACLE_COMPONENTS_BY_KIND[kind]
}
