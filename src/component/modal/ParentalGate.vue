<script setup lang="ts">
import {ref} from 'vue'
import ModalBase from '@/component/modal/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useLocale} from '@/composable/useLocale'
import {PARENTAL_CHALLENGE_MAXIMUM_OPERAND, PARENTAL_CHALLENGE_MINIMUM_OPERAND} from '@/constant/interface'
import type {ParentalChallenge} from '@/type/parental'

const emit = defineEmits<{
	unlocked: []
	cancelled: []
}>()

const {messages, formatText} = useLocale()

function generateParentalChallenge(): ParentalChallenge {
	const span = PARENTAL_CHALLENGE_MAXIMUM_OPERAND - PARENTAL_CHALLENGE_MINIMUM_OPERAND + 1
	const firstNumber = Math.floor(Math.random() * span) + PARENTAL_CHALLENGE_MINIMUM_OPERAND
	const secondNumber = Math.floor(Math.random() * span) + PARENTAL_CHALLENGE_MINIMUM_OPERAND
	const isAddition = Math.random() >= 0.5

	if(isAddition) {
		return {
			firstOperand: firstNumber,
			secondOperand: secondNumber,
			operator: '+',
			expectedAnswer: firstNumber + secondNumber,
		}
	}

	const largerOperand = Math.max(firstNumber, secondNumber)
	const smallerOperand = Math.min(firstNumber, secondNumber)
	return {
		firstOperand: largerOperand,
		secondOperand: smallerOperand,
		operator: '-',
		expectedAnswer: largerOperand - smallerOperand,
	}
}

const challenge = ref<ParentalChallenge>(generateParentalChallenge())
const userAnswerInput = ref<string | number>('')
const showIncorrectFeedback = ref(false)

function submitChallengeAnswer(): void {
	const numericAnswer = Number.parseInt(String(userAnswerInput.value).trim(), 10)
	if(numericAnswer === challenge.value.expectedAnswer) {
		showIncorrectFeedback.value = false
		emit('unlocked')
		return
	}
	showIncorrectFeedback.value = true
	userAnswerInput.value = ''
	challenge.value = generateParentalChallenge()
}

function closeGate(): void {
	emit('cancelled')
}
</script>

<template>
	<ModalBase
		class="parental-gate-overlay"
		:title="messages.parental.gate.title"
		:close-aria-text="messages.parental.gate.cancel"
		@closed="closeGate"
	>
		<p class="parental-gate-instruction">
			{{ messages.parental.gate.challenge.instruction }}
		</p>

		<form class="challenge-section" @submit.prevent="submitChallengeAnswer">
			<label class="challenge-prompt" for="parental-challenge-input">
				{{
					formatText(messages.parental.gate.challenge.prompt, {
						first: challenge.firstOperand,
						operator: challenge.operator,
						second: challenge.secondOperand,
					})
				}}
			</label>

			<div class="challenge-controls">
				<input
					id="parental-challenge-input"
					v-model="userAnswerInput"
					type="number"
					inputmode="numeric"
					pattern="[0-9]*"
					class="challenge-input"
					required
				/>
				<ActionTrigger type="submit">
					{{ messages.parental.gate.submit }}
				</ActionTrigger>
			</div>

			<p v-if="showIncorrectFeedback" class="feedback-error" role="alert">
				{{ messages.parental.gate.challenge.incorrectAnswer }}
			</p>
		</form>

		<ActionTrigger variant="secondary" @activate="closeGate">
			{{ messages.parental.gate.cancel }}
		</ActionTrigger>
	</ModalBase>
</template>

<style scoped>
.parental-gate-overlay {
	font-family: var(--font-family-utility), system-ui;
	font-size: var(--font-size-utility);
	letter-spacing: normal;
}

.parental-gate-instruction {
	margin: 0;
	font-size: 0.95rem;
	color: var(--color-text-secondary);
}

.challenge-section {
	display: flex;
	flex-direction: column;
	gap: 0.65rem;
}

.challenge-prompt {
	font-weight: 700;
	font-size: 1.05rem;
}

.challenge-controls {
	display: flex;
	gap: 0.65rem;
}

.challenge-input {
	flex: 1;
	min-width: 0;
	min-height: 2.75rem;
	padding: 0 0.875rem;
	border: 1.5px solid var(--color-border-control);
	border-radius: 0.75rem;
	font-size: 1.15rem;
	user-select: text;
	-webkit-user-select: text;
}

.feedback-error {
	margin: 0;
	font-size: 0.9rem;
	color: var(--color-accent-danger);
}
</style>
