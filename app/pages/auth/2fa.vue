<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useI18n()
const auth = useAuthStore()
const localePath = useLocalePath()

const challengeId = useState<string | null>('auth:challengeId', () => null)
onMounted(() => {
  if (!challengeId.value) navigateTo(localePath('/auth/login'))
})

const digits = ref<string[]>(['', '', '', '', '', ''])
const inputs = ref<HTMLInputElement[]>([])
const loading = ref(false)
const error = ref('')

function onInput(i: number, e: Event) {
  const v = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(-1)
  digits.value[i] = v
  if (v && i < 5) inputs.value[i + 1]?.focus()
  if (digits.value.every((d) => d)) submit()
}
function onKeydown(i: number, e: KeyboardEvent) {
  if (e.key === 'Backspace' && !digits.value[i] && i > 0) inputs.value[i - 1]?.focus()
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.verifyTwoFactor({ challengeId: challengeId.value ?? undefined, code: digits.value.join('') })
    challengeId.value = null
    await navigateTo(localePath(auth.homePath))
  } catch (e) {
    error.value = isNormalizedError(e) ? e.message : t('auth.errorGeneric')
    digits.value = ['', '', '', '', '', '']
    inputs.value[0]?.focus()
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-content">
    <div v-if="error" class="code-incorrect-message show">
      <div class="code-incorrect-text">Неверный код. Попробуйте еще раз</div>
    </div>

    <div class="auth-text">
      Введите код из вашего приложения двухфакторной аутентификации:
    </div>

    <div class="code-inputs">
      <input
        v-for="(d, i) in digits"
        :key="i"
        :ref="(el) => { if (el) inputs[i] = el as HTMLInputElement }"
        :value="d"
        class="code-input"
        type="text"
        inputmode="numeric"
        maxlength="1"
        @input="onInput(i, $event)"
        @keydown="onKeydown(i, $event)"
      >
    </div>

    <div class="auth-btn">
      <button class="btn nav-btn" :disabled="loading" @click="submit">
        {{ loading ? '…' : 'Далее' }}
      </button>
    </div>
  </div>
</template>
