<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useI18n()
const auth = useAuthStore()
const localePath = useLocalePath()

const nickname = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const loading = ref(false)
const error = ref('')
const fieldErrors = reactive<Record<string, string>>({})

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function clearField(key: string) {
  delete fieldErrors[key]
}

function clientValidate(): boolean {
  error.value = ''
  for (const k of Object.keys(fieldErrors)) delete fieldErrors[k]
  if (!nickname.value.trim()) fieldErrors.nickname = 'Введите логин'
  if (!email.value.trim()) fieldErrors.email = 'Введите email'
  else if (!EMAIL_RE.test(email.value)) fieldErrors.email = 'Некорректный email'
  if (password.value.length < 8) fieldErrors.password = t('auth.passwordTooShort')
  if (confirm.value !== password.value) fieldErrors.confirm = t('auth.passwordMismatch')
  return Object.keys(fieldErrors).length === 0
}

async function onSubmit() {
  if (!clientValidate()) return
  loading.value = true
  try {
    await auth.register({ nickname: nickname.value, email: email.value, password: password.value, role: 'buyer' })
    await navigateTo(localePath(auth.homePath))
  } catch (e) {
    if (isNormalizedError(e)) {
      error.value = e.message
      if (e.fields) Object.assign(fieldErrors, e.fields)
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

    <div class="auth-title">Регистрация</div>

    <form class="auth-inputs" novalidate @submit.prevent="onSubmit">
      <div class="auth-field">
        <input
          v-model="nickname"
          class="auth-input"
          :class="{ 'auth-input--invalid': fieldErrors.nickname }"
          type="text"
          placeholder="Логин"
          @input="clearField('nickname')"
        >
        <span v-if="fieldErrors.nickname" class="auth-field-error">{{ fieldErrors.nickname }}</span>
      </div>

      <div class="auth-field">
        <input
          v-model="email"
          class="auth-input"
          :class="{ 'auth-input--invalid': fieldErrors.email }"
          type="email"
          placeholder="Email"
          @input="clearField('email')"
        >
        <span v-if="fieldErrors.email" class="auth-field-error">{{ fieldErrors.email }}</span>
      </div>

      <div class="auth-field">
        <input
          v-model="password"
          class="auth-input"
          :class="{ 'auth-input--invalid': fieldErrors.password }"
          type="password"
          placeholder="Пароль"
          @input="clearField('password')"
        >
        <span v-if="fieldErrors.password" class="auth-field-error">{{ fieldErrors.password }}</span>
      </div>

      <div class="auth-field">
        <input
          v-model="confirm"
          class="auth-input"
          :class="{ 'auth-input--invalid': fieldErrors.confirm }"
          type="password"
          placeholder="Подтвердите пароль"
          @input="clearField('confirm')"
        >
        <span v-if="fieldErrors.confirm" class="auth-field-error">{{ fieldErrors.confirm }}</span>
      </div>

      <div class="auth-btn">
        <button class="btn nav-btn" type="submit" :disabled="loading">
          {{ loading ? '…' : 'Зарегистрироваться' }}
        </button>
      </div>
    </form>

    <div class="another-variants">
      <h1 class="another-variant another-variant-tdn">Уже зарегистрированы?</h1>
      <NuxtLinkLocale class="variant-black-text" to="/auth/login"> Войти в аккаунт</NuxtLinkLocale>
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
