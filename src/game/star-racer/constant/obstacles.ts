import type {Component} from 'vue'
import HayBale from '../component/obstacle/HayBale.vue'
import Haystack from '../component/obstacle/Haystack.vue'
import TrafficCone from '../component/obstacle/TrafficCone.vue'
import TyreMound from '../component/obstacle/TyreMound.vue'
import OilDrum from '../component/obstacle/OilDrum.vue'
import DirtRamp from '../component/obstacle/DirtRamp.vue'
import type {ObstacleThemeDefinition, VehicleType, TrackObstacleKind} from '../types'
import {
	OBSTACLE_BIG_HEIGHT_PIXELS,
	OBSTACLE_BIG_WIDTH_PIXELS,
	OBSTACLE_SMALL_HEIGHT_PIXELS,
	OBSTACLE_SMALL_WIDTH_PIXELS,
} from './physics'

export const VEHICLE_OBSTACLE_THEMES: Record<VehicleType, ObstacleThemeDefinition> = {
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
	'monster-truck': {
		small: {
			kind: 'oil-drum',
			component: OilDrum,
			widthPixels: OBSTACLE_SMALL_WIDTH_PIXELS,
			heightPixels: OBSTACLE_SMALL_HEIGHT_PIXELS,
		},
		big: {
			kind: 'dirt-ramp',
			component: DirtRamp,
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
	'oil-drum': OilDrum,
	'dirt-ramp': DirtRamp,
}

export function resolveObstacleComponent(kind: TrackObstacleKind): Component {
	return OBSTACLE_COMPONENTS_BY_KIND[kind]
}
