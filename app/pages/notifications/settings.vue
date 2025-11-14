<script setup lang="ts">
definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const prefs = useLocalStorage('socnet-notif-prefs', {
  orderUpdates: true,
  chatMessages: true,
  promos: false,
  email: true,
  telegramEnabled: false,
  telegramUser: '',
})

const channels = [
  { key: 'orderUpdates', label: 'Обновления заказов' },
  { key: 'chatMessages', label: 'Сообщения в чатах' },
  { key: 'promos', label: 'Промокоды и акции' },
  { key: 'email', label: 'Дублировать на email' },
] as const

const telegramConnected = computed(
  () => prefs.value.telegramEnabled && !!prefs.value.telegramUser.trim(),
)
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Настройки уведомлений</h1></div>

    <section class="settings-card">
      <h2 class="card-title">Что присылать</h2>
      <label v-for="c in channels" :key="c.key" class="pref-row">
        <span>{{ c.label }}</span>
        <span class="switch">
          <input v-model="prefs[c.key]" type="checkbox">
          <span class="switch-slider" />
        </span>
      </label>
    </section>

    <section class="settings-card">
      <h2 class="card-title">Уведомления в Telegram</h2>
      <p class="card-hint">Получайте уведомления в Telegram. Укажите ваш @username и включите канал.</p>

      <label class="pref-row">
        <span>Присылать в Telegram</span>
        <span class="switch">
          <input v-model="prefs.telegramEnabled" type="checkbox">
          <span class="switch-slider" />
        </span>
      </label>

      <div v-if="prefs.telegramEnabled" class="tg-connect">
        <input v-model="prefs.telegramUser" class="tg-input" type="text" placeholder="@username">
        <span class="tg-status" :class="{ ok: telegramConnected }">
          {{ telegramConnected ? '✓ Подключено' : 'Укажите @username' }}
        </span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.settings-card { background: var(--color-surface, #fff); border-radius: 24px; padding: 14px 28px 24px; max-width: 560px; margin-bottom: 20px; }
.card-title { font-size: 18px; font-weight: 700; padding: 14px 0; }
.card-hint { font-size: 14px; color: var(--color-muted, rgba(37,39,41,.6)); margin-bottom: 6px; }
.pref-row {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 16px 0; border-bottom: 1px solid var(--color-line, rgba(37,39,41,.1)); font-size: 16px; cursor: pointer;
}
.pref-row:last-child { border-bottom: none; }

/* Toggle switch */
.switch { position: relative; display: inline-block; width: 44px; height: 24px; flex-shrink: 0; }
.switch input { position: absolute; opacity: 0; width: 0; height: 0; }
.switch-slider {
  position: absolute; inset: 0; border-radius: 24px; cursor: pointer;
  background: var(--color-line, rgba(37,39,41,.25)); transition: background 0.2s ease;
}
.switch-slider::before {
  content: ''; position: absolute; width: 18px; height: 18px; left: 3px; top: 3px;
  border-radius: 50%; background: #fff; transition: transform 0.2s ease;
}
.switch input:checked + .switch-slider { background: var(--color-ink, #252729); }
.switch input:checked + .switch-slider::before { transform: translateX(20px); }

/* Telegram connect */
.tg-connect { display: flex; align-items: center; gap: 14px; padding-top: 16px; flex-wrap: wrap; }
.tg-input {
  flex: 1; min-width: 200px; height: 46px; border-radius: 14px; padding: 0 16px; font-size: 15px; color: inherit;
  background: var(--color-surface-2, #eff2f7); border: none; outline: none;
}
.tg-status { font-size: 14px; font-weight: 600; color: var(--color-muted, rgba(37,39,41,.5)); }
.tg-status.ok { color: #04bd6c; }
</style>
