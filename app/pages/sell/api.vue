<script setup lang="ts">
import type { ApiKey } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const { data: keys, refresh } = await useAsyncData(
  'api-keys',
  () => useApi().get<ApiKey[]>('/seller/api-keys').then((r) => r.data),
  { server: false, default: () => [] as ApiKey[] },
)

const createOpen = ref(false)
const label = ref('')
const creating = ref(false)
const error = ref('')
const created = ref<ApiKey | null>(null)
const copied = ref(false)

const revoking = ref<ApiKey | null>(null)

function openCreate() {
  label.value = ''
  error.value = ''
  created.value = null
  createOpen.value = true
}

async function create() {
  if (!label.value.trim() || creating.value) return
  creating.value = true
  error.value = ''
  try {
    const { data } = await useApi().post<ApiKey>('/seller/api-keys', { label: label.value.trim() })
    created.value = data
    await refresh()
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось создать ключ')
  } finally {
    creating.value = false
  }
}

async function copyToken() {
  if (!created.value) return
  try {
    await navigator.clipboard.writeText(created.value.token)
    copied.value = true
    setTimeout(() => (copied.value = false), 1800)
  } catch {
    error.value = 'Браузер запретил доступ к буферу обмена'
  }
}

async function confirmRevoke() {
  if (!revoking.value) return
  try {
    await useApi().delete(`/seller/api-keys/${revoking.value.id}`)
    await refresh()
  } finally {
    revoking.value = null
  }
}

const fmt = (d?: string) => (d ? new Date(d).toLocaleString('ru') : '—')
</script>

<template>
  <div class="main">
    <div class="header">
      <h1 class="main-title">Работа с API</h1>
      <button type="button" class="ak-add" @click="openCreate">Создать ключ</button>
    </div>

    <p class="ak-lead">
      Ключи дают доступ к вашему магазину из внешних систем: загрузка товара, статусы заказов и выдача.
      Храните их в секрете — ключ равнозначен паролю от магазина.
    </p>

    <p v-if="!keys.length" class="ak-empty">Ключей пока нет.</p>

    <div v-else class="ak-list">
      <article v-for="k in keys" :key="k.id" class="ak-card">
        <div class="ak-main">
          <span class="ak-label">{{ k.label }}</span>
          <code class="ak-token">{{ k.token }}</code>
        </div>
        <div class="ak-meta">
          <span>Создан: {{ fmt(k.createdAt) }}</span>
          <span>Использован: {{ fmt(k.lastUsedAt) }}</span>
        </div>
        <button type="button" class="ak-revoke" @click="revoking = k">Отозвать</button>
      </article>
    </div>

    <PopupModal v-model:open="createOpen" :title="created ? 'Ключ создан' : 'Новый ключ'" :width="460" :bordered="false">
      <template v-if="!created">
        <label class="ak-field-label" for="ak-label">Название ключа</label>
        <input id="ak-label" v-model="label" class="ak-input" type="text" placeholder="Например: интеграция с ботом" @keyup.enter="create">
        <p v-if="error" class="ak-error">{{ error }}</p>
        <div class="ak-actions">
          <button type="button" class="btn-ghost" @click="createOpen = false">Отменить</button>
          <button type="button" class="btn-dark" :disabled="!label.trim() || creating" @click="create">
            {{ creating ? 'Создаём…' : 'Создать' }}
          </button>
        </div>
      </template>

      <template v-else>
        <p class="ak-warn">Скопируйте ключ сейчас — больше он не будет показан полностью.</p>
        <code class="ak-secret">{{ created.token }}</code>
        <p v-if="error" class="ak-error">{{ error }}</p>
        <div class="ak-actions">
          <button type="button" class="btn-dark" @click="copyToken">{{ copied ? 'Скопировано' : 'Копировать' }}</button>
          <button type="button" class="btn-ghost" @click="createOpen = false">Готово</button>
        </div>
      </template>
    </PopupModal>

    <PopupModal :open="!!revoking" :width="420" @update:open="revoking = null">
      <p class="ak-confirm">Отозвать ключ «{{ revoking?.label }}»? Интеграции, использующие его, перестанут работать.</p>
      <div class="ak-actions">
        <button type="button" class="btn-ghost" @click="revoking = null">Нет</button>
        <button type="button" class="btn-dark" @click="confirmRevoke">Да</button>
      </div>
    </PopupModal>
  </div>
</template>

<style scoped>
.header {
  align-items: center;
}
.main-title {
  margin-bottom: 0;
}
.ak-add {
  padding: 14px 26px;
  border: none;
  border-radius: 18px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.ak-lead {
  max-width: 640px;
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.ak-empty {
  font-size: 16px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.ak-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 900px;
}
.ak-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 24px;
  border-radius: 20px;
  background: var(--color-surface, #fff);
}
.ak-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 0;
}
.ak-label {
  font-size: 16px;
  font-weight: 700;
}
.ak-token {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
}
.ak-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  white-space: nowrap;
}
.ak-revoke {
  flex: none;
  padding: 10px 18px;
  border: 1.5px solid rgba(255, 58, 58, 0.24);
  border-radius: 12px;
  background: none;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-danger-alt, #ff3a3a);
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.ak-revoke:hover {
  border-color: var(--color-danger-alt, #ff3a3a);
}

.ak-field-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.ak-input {
  width: 100%;
  margin-bottom: 20px;
  padding: 14px 18px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
  font: inherit;
  font-size: 15px;
  color: var(--color-ink, #252729);
}
.ak-warn {
  margin: 0 0 14px;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  color: var(--color-danger-alt, #ff3a3a);
}
.ak-secret {
  display: block;
  margin-bottom: 20px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.06));
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  word-break: break-all;
}
.ak-error {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--color-danger-alt, #ff3a3a);
}
.ak-confirm {
  margin: 0 0 24px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  line-height: 1.5;
}
.ak-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}
.btn-ghost,
.btn-dark {
  min-width: 110px;
  padding: 13px 24px;
  border: none;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.btn-ghost {
  background: var(--color-surface-2, rgba(37, 39, 41, 0.08));
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.btn-dark {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
.btn-dark:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
