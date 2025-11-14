<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useI18n()
const email = ref('')
const loading = ref(false)
const sent = ref(false)
const error = ref('')

async function onSubmit() {
  error.value = ''
  loading.value = true
  try {
    await useAuthApi().requestPasswordReset(email.value)
    sent.value = true
  } catch (e) {
    error.value = isNormalizedError(e) ? e.message : t('auth.errorGeneric')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-content">
    <div class="auth-title">Сброс пароля</div>

    <div v-if="sent" class="auth-text" style="text-align:center">
      {{ t('auth.resetSent') }}
    </div>

    <form v-else class="auth-inputs" @submit.prevent="onSubmit">
      <input v-model="email" class="auth-input" type="email" placeholder="Email">
      <h3 v-if="error" class="empty-text show">{{ error }}</h3>

      <div class="auth-btn">
        <button class="btn nav-btn" type="submit" :disabled="loading">
          {{ loading ? '…' : 'Продолжить' }}
        </button>
      </div>
    </form>

    <div class="another-variants">
      <NuxtLinkLocale class="another-variant" to="/auth/login">Вернуться ко входу</NuxtLinkLocale>
    </div>
  </div>
</template>
