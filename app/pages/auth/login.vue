<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useI18n()
const auth = useAuthStore()
const route = useRoute()
const localePath = useLocalePath()

const login = ref('')
const password = ref('')
const remember = ref(true)
const loading = ref(false)
const error = ref('')
const fieldErrors = reactive<Record<string, string>>({})
const challengeId = useState<string | null>('auth:challengeId', () => null)

function clearField(key: string) {
  delete fieldErrors[key]
  error.value = ''
}

async function onSubmit() {
  error.value = ''
  for (const k of Object.keys(fieldErrors)) delete fieldErrors[k]
  if (!login.value.trim()) fieldErrors.login = 'Введите логин'
  if (!password.value) fieldErrors.password = 'Введите пароль'
  if (Object.keys(fieldErrors).length) return

  loading.value = true
  try {
    const outcome = await auth.login({ login: login.value, password: password.value })
    if (outcome.twoFactor) {
      challengeId.value = outcome.challengeId
      await navigateTo(localePath('/auth/2fa'))
      return
    }
    const redirect = route.query.redirect as string | undefined
    await navigateTo(redirect?.startsWith('/') ? redirect : localePath(auth.homePath))
  } catch (e) {
    if (isNormalizedError(e)) {
      error.value = e.message
      if (e.code === 'invalid_credentials') {
        fieldErrors.login = ''
        fieldErrors.password = ''
      } else if (e.fields) {
        Object.assign(fieldErrors, e.fields)
      }
    } else {
      error.value = t('auth.errorGeneric')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-content">
    <div v-if="error" class="auth-incorrect-message show">
      <div class="auth-incorrect-text">{{ error }}</div>
    </div>

    <div class="auth-title">Авторизация</div>

    <form class="auth-inputs" novalidate @submit.prevent="onSubmit">
      <div class="auth-field">
        <input
          v-model="login"
          class="auth-input"
          :class="{ 'auth-input--invalid': 'login' in fieldErrors }"
          type="text"
          placeholder="Логин"
          @input="clearField('login')"
        >
        <span v-if="fieldErrors.login" class="auth-field-error">{{ fieldErrors.login }}</span>
      </div>

      <div class="auth-field">
        <input
          v-model="password"
          class="auth-input"
          :class="{ 'auth-input--invalid': 'password' in fieldErrors }"
          type="password"
          placeholder="Пароль"
          @input="clearField('password')"
        >
        <span v-if="fieldErrors.password" class="auth-field-error">{{ fieldErrors.password }}</span>
      </div>

      <label class="checkbox-label">
        <input v-model="remember" type="checkbox" class="checkbox">
        <span class="custom-checkbox">
          <svg width="9" height="7" viewBox="0 0 8 6" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 1L2.80001 5L1 3.28571" stroke="#252729" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        Запомнить меня
      </label>

      <div class="auth-btn">
        <button class="btn nav-btn" type="submit" :disabled="loading">
          {{ loading ? '…' : 'Войти' }}
        </button>
      </div>
    </form>

    <div class="another-variants">
      <NuxtLinkLocale class="another-variant" to="/auth/register">Регистрация</NuxtLinkLocale>
      <img class="separation" src="/img/modals/separation.svg" alt="">
      <NuxtLinkLocale class="another-variant" to="/auth/reset-password">Забыл пароль</NuxtLinkLocale>
    </div>
  </div>
</template>

<style scoped>
.auth-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-basis: 100%;
  margin-bottom: 24px;
}
.auth-field .auth-input {
  min-width: 0;
  width: 100%;
  margin-bottom: 0;
}
.auth-input--invalid {
  border-color: #ff3a3a !important;
}
.auth-field-error {
  padding-left: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #ff3a3a;
}
</style>
