<script setup lang="ts">
import type { User } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const auth = useAuthStore()

const nickname = ref(auth.user?.nickname ?? '')
const email = ref(auth.user?.email ?? '')
const savingProfile = ref(false)
const profileMsg = ref('')

watchEffect(() => {
  if (auth.user) {
    nickname.value = auth.user.nickname
    email.value = auth.user.email
  }
})

async function saveProfile() {
  savingProfile.value = true
  profileMsg.value = ''
  try {
    const user = await useApi()
      .patch<User>('/me', { nickname: nickname.value, email: email.value })
      .then((r) => r.data)
    auth.user = user
    profileMsg.value = 'Профиль обновлён ✓'
  } catch {
    profileMsg.value = 'Не удалось сохранить'
  } finally {
    savingProfile.value = false
  }
}

// Avatar upload
const { open: pickAvatar, onChange } = useFileDialog({ accept: 'image/*', multiple: false })
onChange(async (files) => {
  const file = files?.[0]
  if (!file) return
  const form = new FormData()
  form.append('file', file)
  const upload = await useApi().post<{ id: string }>('/uploads', form).then((r) => r.data)
  const user = await useApi().patch<User>('/me', { avatarUploadId: upload.id }).then((r) => r.data)
  auth.user = user
})
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Настройки профиля</h1></div>

    <div class="settings-grid">
      <section class="settings-card">
        <h2 class="settings-card-title">Профиль</h2>

        <div class="settings-avatar">
          <img :src="auth.user?.avatarUrl || '/img/profile/avatar.svg'" alt="">
          <button class="btn btn-black" @click="pickAvatar()">Сменить аватар</button>
        </div>

        <label class="settings-field">
          <span>Никнейм</span>
          <input v-model="nickname" type="text">
        </label>
        <label class="settings-field">
          <span>Email</span>
          <input v-model="email" type="email">
        </label>

        <button class="btn btn-black settings-save" :disabled="savingProfile" @click="saveProfile">
          {{ savingProfile ? 'Сохранение…' : 'Сохранить' }}
        </button>
        <p v-if="profileMsg" class="settings-msg">{{ profileMsg }}</p>

        <NuxtLinkLocale to="/settings/security" class="settings-link">Смена пароля и 2FA — в разделе «Безопасность» →</NuxtLinkLocale>
      </section>
    </div>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 22px; }
.settings-card { background: var(--color-surface, #fff); border-radius: 24px; padding: 28px; }
.settings-card-title { font-size: 20px; font-weight: 700; margin-bottom: 20px; }
.settings-avatar { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
.settings-avatar img { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; }
.settings-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
.settings-field span { font-size: 13px; color: var(--color-muted, rgba(37,39,41,.55)); }
.settings-field input {
  height: 46px; border-radius: 14px; padding: 0 16px; font-size: 15px; color: inherit;
  background: var(--color-surface-2, #eff2f7); border: none; outline: none;
}
.settings-save { margin-top: 6px; }
.settings-msg { margin-top: 12px; color: #04bd6c; font-size: 14px; }
.settings-link { display: inline-block; margin-top: 18px; color: #3abcff; }
</style>
