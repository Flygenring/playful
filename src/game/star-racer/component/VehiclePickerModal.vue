<script setup lang="ts">
import ModalBase from '@/component/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {useStarRacerSettings} from '../composable/useStarRacerSettings'
import {STAR_RACER_PALETTE} from '../constant/palette'
import {createVehiclePreviewState, STAR_RACER_VEHICLES} from '../constant/vehicles'
import {useStarRacerLocale} from '../locale'
import type {RacerVehicleType} from '../types'

const emit = defineEmits<{
	closed: []
}>()

const {copy} = useStarRacerLocale()
const {preferences} = useStarRacerSettings()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const previewState = createVehiclePreviewState()

function chooseVehicle(vehicleId: RacerVehicleType): void {
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	preferences.vehicle = vehicleId
	emit('closed')
}
</script>

<template>
	<ModalBase
		class="vehicle-picker-overlay"
		max-width="32rem"
		:z-index="950"
		:aria-label="copy.vehiclePicker.title"
		@closed="emit('closed')"
	>
		<header class="picker-header">
			<h2 class="picker-title" :style="{color: STAR_RACER_PALETTE.hillBorder}">
				{{ copy.vehiclePicker.title }}
			</h2>
			<button
				type="button"
				class="dismiss-action"
				:aria-label="copy.vehiclePicker.closeAria"
				@click="emit('closed')"
			>
				✕
			</button>
		</header>

		<div class="vehicle-grid">
			<button
				v-for="vehicle in STAR_RACER_VEHICLES"
				:key="vehicle.id"
				type="button"
				class="vehicle-card"
				:class="{'is-selected': preferences.vehicle === vehicle.id}"
				:aria-pressed="preferences.vehicle === vehicle.id"
				@click="chooseVehicle(vehicle.id)"
			>
				<svg
					class="vehicle-preview-svg"
					:viewBox="vehicle.previewViewBox"
					aria-hidden="true"
				>
					<component :is="vehicle.component" :car="previewState" :screen-x="0"/>
				</svg>
				<span class="vehicle-name">{{ copy.vehiclePicker.names[vehicle.id] }}</span>
			</button>
		</div>

		<footer class="picker-footer">
			<ActionTrigger @activate="emit('closed')">
				{{ copy.play.done }}
			</ActionTrigger>
		</footer>
	</ModalBase>
</template>

<style scoped>
.picker-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-bottom: 0.75rem;
	border-bottom: 1px solid #e2e8f0;
}

.picker-title {
	margin: 0;
	font-size: 1.25rem;
	font-weight: 800;
}

.dismiss-action {
	width: 2.25rem;
	height: 2.25rem;
	border: none;
	border-radius: 999px;
	background: #f1f5f9;
	color: #475569;
	font-weight: 800;
	cursor: pointer;
}

.vehicle-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
	gap: 0.9rem;
}

.vehicle-card {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0.65rem;
	padding: 1rem 0.75rem;
	border: 3.5px solid #cbd5e1;
	border-bottom-width: 7px;
	border-radius: 1.25rem;
	background: linear-gradient(180deg, #e0f2fe 0%, #dcfce7 100%);
	color: #0f172a;
	cursor: pointer;
	touch-action: manipulation;
	transition: transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 140ms ease;
}

.vehicle-card:active {
	transform: scale(0.95) translateY(3px);
}

.vehicle-card.is-selected {
	border-color: #15803d;
	background: linear-gradient(180deg, #bae6fd 0%, #bbf7d0 100%);
	box-shadow: 0 8px 18px rgba(21, 128, 61, 0.22);
}

.vehicle-preview-svg {
	width: 100%;
	max-width: 11rem;
	height: 7.5rem;
	overflow: visible;
}

.vehicle-name {
	font-size: 1.1rem;
	font-weight: 800;
}

.picker-footer {
	display: flex;
	justify-content: flex-end;
	padding-top: 0.75rem;
	border-top: 1px solid #e2e8f0;
}
</style>
