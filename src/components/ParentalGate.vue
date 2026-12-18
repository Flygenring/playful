<script setup lang="ts">
import {ref} from 'vue'
import {useLocale} from '@/composables/useLocale'
import {ARITHMETIC_MAXIMUM_OPERAND, ARITHMETIC_MINIMUM_OPERAND} from '@/constants/interface'
import type {ArithmeticChallenge} from '@/types/parental'

const emit = defineEmits<{
	unlocked: []
	cancelled: []
}>()

const {messages, formatText} = useLocale()

function generateArithmeticChallenge(): ArithmeticChallenge {
	const span = ARITHMETIC_MAXIMUM_OPERAND - ARITHMETIC_MINIMUM_OPERAND + 1
	const firstNumber = Math.floor(Math.random() * span) + ARITHMETIC_MINIMUM_OPERAND
	const secondNumber = Math.floor(Math.random() * span) + ARITHMETIC_MINIMUM_OPERAND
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

const challenge = ref<ArithmeticChallenge>(generateArithmeticChallenge())
const userAnswerInput = ref<string | number>('')
const showIncorrectFeedback = ref(false)

function submitArithmeticAnswer(): void {
	const numericAnswer = Number.parseInt(String(userAnswerInput.value).trim(), 10)
	if(numericAnswer === challenge.value.expectedAnswer) {
		showIncorrectFeedback.value = false
		emit('unlocked')
		return
	}
	showIncorrectFeedback.value = true
	userAnswerInput.value = ''
	challenge.value = generateArithmeticChallenge()
}

function closeGate(): void {
	emit('cancelled')
}
</script>

<template>
	<div class="parental-gate-overlay" role="dialog" aria-modal="true" :aria-label="messages.parentalGate.title">
		<div class="parental-gate-card">
			<h2 class="parental-gate-title">{{ messages.parentalGate.title }}</h2>

			<p class="parental-gate-instruction">
				{{ messages.parentalGate.instructionArithmetic }}
			</p>

			<form class="arithmetic-section" @submit.prevent="submitArithmeticAnswer">
				<label class="arithmetic-prompt" for="parental-arithmetic-input">
					{{
						formatText(messages.parentalGate.arithmeticLabel, {
							first: challenge.firstOperand,
							operator: challenge.operator,
							second: challenge.secondOperand,
						})
					}}
				</label>

				<div class="arithmetic-controls">
					<input
						id="parental-arithmetic-input"
						v-model="userAnswerInput"
						type="number"
						inputmode="numeric"
						pattern="[0-9]*"
						class="arithmetic-input"
						required
					/>
					<button type="submit" class="submit-button">
						{{ messages.parentalGate.submitButton }}
					</button>
				</div>

				<p v-if="showIncorrectFeedback" class="feedback-error" role="alert">
					{{ messages.parentalGate.incorrectAnswerFeedback }}
				</p>
			</form>

			<button type="button" class="cancel-button" @click="closeGate">
				{{ messages.parentalGate.cancelButton }}
			</button>
		</div>
	</div>
</template>

<style scoped>
.parental-gate-overlay {
	position: fixed;
	inset: 0;
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 1.5rem;
	background: rgba(15, 23, 42, 0.78);
}

.parental-gate-card {
	width: 100%;
	max-width: 26rem;
	padding: 1.75rem;
	border-radius: 1.25rem;
	background: #ffffff;
	color: #0f172a;
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
}

.parental-gate-title {
	margin: 0;
	font-size: 1.375rem;
	text-align: center;
}

.parental-gate-instruction {
	margin: 0;
	font-size: 0.95rem;
	color: #475569;
	text-align: center;
}

.arithmetic-section {
	display: flex;
	flex-direction: column;
	gap: 0.65rem;
}

.arithmetic-prompt {
	font-weight: 600;
	font-size: 1.05rem;
}

.arithmetic-controls {
	display: flex;
	gap: 0.65rem;
}

.arithmetic-input {
	flex: 1;
	min-width: 0;
	min-height: 3rem;
	padding: 0 0.875rem;
	border: 2px solid #cbd5e1;
	border-radius: 0.75rem;
	font-size: 1.15rem;
	user-select: text;
	-webkit-user-select: text;
}

.submit-button,
.cancel-button {
	min-height: 3rem;
	padding: 0 1.15rem;
	border: none;
	border-radius: 0.75rem;
	font-size: 1rem;
	font-weight: 600;
	cursor: pointer;
}

.submit-button {
	background: #0284c7;
	color: #ffffff;
}

.cancel-button {
	background: #f1f5f9;
	color: #334155;
}

.feedback-error {
	margin: 0;
	font-size: 0.9rem;
	color: #b91c1c;
}
</style>
