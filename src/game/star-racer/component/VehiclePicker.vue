<script setup lang="ts">
import ModalBase from '@/component/modal/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useSoundEffects} from '@/composable/media/useSoundEffects.ts'
import {useStarRacerSettings} from '../composable/useStarRacerSettings'
import {STAR_RACER_PALETTE} from '../constant/palette'
import {createVehiclePreviewState, STAR_RACER_VEHICLES} from '../constant/vehicles'
import {useStarRacerLocale} from '../locale'
import type {VehicleType} from '../types'

const emit = defineEmits<{
	closed: []
}>()

const {copy} = useStarRacerLocale()
const {preferences} = useStarRacerSettings()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const previewState = createVehiclePreviewState()

function chooseVehicle(vehicleId: VehicleType): void {
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	preferences.vehicle = vehicleId
	emit('closed')
}
</script>

<template>
	<ModalBase
		class="vehicle-picker-overlay"
		max-width="min(46rem, 94vw)"
		:z-index="950"
		:title="copy.vehiclePicker.title"
		:title-color="STAR_RACER_PALETTE.hillBorder"
		:close-aria-text="copy.vehiclePicker.closeAria"
		@closed="emit('closed')"
	>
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
					<component :is="vehicle.component" :vehicle="previewState" :screen-x="0"/>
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
.vehicle-grid {
	flex: 1 1 auto;
	min-height: 0;
	overflow-y: auto;
	-webkit-overflow-scrolling: touch;
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.25rem), 1fr));
	gap: clamp(0.65rem, 2vw, 1rem);
	padding: 0.15rem 0.25rem 0.35rem;
}

.vehicle-card {
	min-width: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: clamp(0.45rem, 1.5vh, 0.7rem);
	padding: clamp(0.75rem, 2vh, 1.1rem) 0.65rem;
	border: 3.5px solid var(--color-border-control);
	border-bottom-width: 7px;
	border-radius: 1.25rem;
	background: linear-gradient(180deg, #e0f2fe 0%, #dcfce7 100%);
	color: var(--color-text-primary);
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
	max-width: clamp(8.5rem, 22vw, 11.5rem);
	height: clamp(5.5rem, 16vh, 7.75rem);
	overflow: visible;
}

.vehicle-name {
	font-size: clamp(0.98rem, 2.2vw, 1.15rem);
	font-weight: 800;
	text-align: center;
}

.picker-footer {
	flex-shrink: 0;
	display: flex;
	justify-content: flex-end;
	padding-top: 0.75rem;
	border-top: 1px solid var(--color-border-subtle);
}
</style>
