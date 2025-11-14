<script setup lang="ts">
import type { TwoFactorSetup } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const { data: setup } = await useAsyncData(
  'twofa-setup',
  () => useApi().get<TwoFactorSetup>('/me/2fa').then((r) => r.data),
  { server: false },
)

const currentPassword = ref('')
const newPassword = ref('')
const savingPassword = ref(false)
const passwordMsg = ref('')
const passwordOk = ref(false)
const passwordFields = ref<Record<string, string>>({})

async function changePassword() {
  passwordMsg.value = ''
  passwordOk.value = false
  passwordFields.value = {}
  if (!currentPassword.value) {
    passwordFields.value = { currentPassword: 'Введите текущий пароль' }
    return
  }
  if (newPassword.value.length < 8) {
    passwordFields.value = { newPassword: 'Минимум 8 символов' }
    return
  }
  if (newPassword.value === currentPassword.value) {
    passwordFields.value = { newPassword: 'Новый пароль должен отличаться от текущего' }
    return
  }
  savingPassword.value = true
  try {
    await useApi().post('/me/password', {
      currentPassword: currentPassword.value,
      newPassword: newPassword.value,
    })
    currentPassword.value = ''
    newPassword.value = ''
    passwordOk.value = true
    passwordMsg.value = 'Пароль изменён ✓'
  } catch (e) {
    passwordFields.value = errorFields(e)
    passwordMsg.value = Object.keys(passwordFields.value).length ? '' : errorMessage(e, 'Не удалось изменить пароль')
  } finally {
    savingPassword.value = false
  }
}

// -- 2FA
const code = ref('')
const enabling = ref(false)
const msg = ref('')

async function enable() {
  if (code.value.length !== 6) {
    msg.value = 'Введите 6-значный код'
    return
  }
  enabling.value = true
  msg.value = ''
  try {
    await useApi().post('/me/2fa', { code: code.value })
    msg.value = '2FA включена ✓'
    code.value = ''
  } catch {
    msg.value = 'Неверный код'
  } finally {
    enabling.value = false
  }
}
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Безопасность</h1></div>

    <div class="settings-grid">
      <section class="settings-card">
        <h2 class="settings-card-title">Смена пароля</h2>

        <label class="settings-field">
          <span>Текущий пароль</span>
          <input v-model="currentPassword" type="password" autocomplete="current-password" :class="{ invalid: passwordFields.currentPassword }">
          <small v-if="passwordFields.currentPassword" class="field-error">{{ passwordFields.currentPassword }}</small>
        </label>

        <label class="settings-field">
          <span>Новый пароль</span>
          <input v-model="newPassword" type="password" autocomplete="new-password" :class="{ invalid: passwordFields.newPassword }">
          <small v-if="passwordFields.newPassword" class="field-error">{{ passwordFields.newPassword }}</small>
        </label>

        <button class="btn btn-black settings-save" :disabled="savingPassword" @click="changePassword">
          {{ savingPassword ? 'Сохранение…' : 'Изменить пароль' }}
        </button>
        <p v-if="passwordMsg" class="settings-msg" :class="{ ok: passwordOk }">{{ passwordMsg }}</p>
      </section>

      <section class="settings-card">
        <h2 class="settings-card-title">Двухфакторная аутентификация</h2>
        <p class="twofa-hint">
          Просканируйте QR-код в приложении Google Authenticator или введите ключ вручную,
          затем подтвердите 6-значным кодом.
        </p>

        <div class="twofa-secret">
          <span class="twofa-label">Секретный ключ</span>
          <code>{{ setup?.secret }}</code>
        </div>

        <div class="twofa-verify">
          <input v-model="code" type="text" inputmode="numeric" maxlength="6" placeholder="000000">
          <button class="btn btn-black" :disabled="enabling" @click="enable">
            {{ enabling ? '…' : 'Включить 2FA' }}
          </button>
        </div>
        <p v-if="msg" class="settings-msg ok">{{ msg }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 22px; align-items: start; }
.settings-card { background: var(--color-surface, #fff); border-radius: 24px; padding: 28px; }
.settings-card-title { font-size: 20px; font-weight: 700; margin-bottom: 20px; }

.settings-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
.settings-field span { font-size: 13px; color: var(--color-muted, rgba(37,39,41,.55)); }
.settings-field input {
  height: 46px; border-radius: 14px; padding: 0 16px; font-size: 15px; color: inherit;
  background: var(--color-surface-2, #eff2f7); border: 2px solid transparent; outline: none;
  transition: border-color 0.2s ease;
}
.settings-field input.invalid { border-color: var(--color-danger-alt, #ff3a3a); }
.field-error { font-size: 12px; color: var(--color-danger-alt, #ff3a3a); }
.settings-save { margin-top: 6px; }
.settings-msg { margin-top: 12px; font-size: 14px; color: var(--color-danger-alt, #ff3a3a); }
.settings-msg.ok { color: #04bd6c; }

.twofa-hint { color: var(--color-muted, rgba(37,39,41,.6)); font-size: 15px; line-height: 1.5; margin-bottom: 20px; }
.twofa-secret { display: flex; flex-direction: column; gap: 6px; margin-bottom: 20px; }
.twofa-label { font-size: 13px; color: var(--color-muted, rgba(37,39,41,.55)); }
.twofa-secret code {
  font-size: 18px; letter-spacing: 2px; font-weight: 700;
  background: var(--color-surface-2, #eff2f7); border-radius: 12px; padding: 12px 16px;
}
.twofa-verify { display: flex; gap: 12px; }
.twofa-verify input {
  width: 160px; height: 48px; border-radius: 14px; padding: 0 16px; font-size: 20px; letter-spacing: 6px; text-align: center;
  background: var(--color-surface-2, #eff2f7); border: none; outline: none; color: inherit;
}
</style>
