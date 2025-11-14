<script setup lang="ts">
import type { AdminModerationPage } from '~/types/domain'

definePageMeta({ layout: 'admin', middleware: 'role', roles: ['admin'] })

const { data: page, refresh } = await useAsyncData(
  'admin-moderation',
  () => useApi().get<AdminModerationPage>('/admin/moderation', { params: { pageSize: 100 } }).then((r) => r.data),
  { server: false, default: () => null },
)
const items = computed(() => page.value?.items ?? [])
const modalId = ref<string | null>(null)
const rejectId = ref<string | null>(null)
const busy = ref<string | null>(null)

async function approve(id: string) {
  if (busy.value) return
  busy.value = id
  try {
    await useApi().post(`/admin/moderation/${id}/approve`)
    if (modalId.value === id) modalId.value = null
    await refresh()
  } finally {
    busy.value = null
  }
}

function askReject(id: string) {
  rejectId.value = id
}

async function confirmReject(reason: string) {
  const id = rejectId.value
  if (!id) return
  await useApi().post(`/admin/moderation/${id}/reject`, { reason })
  rejectId.value = null
  if (modalId.value === id) modalId.value = null
  await refresh()
}

function fmtDate(iso: string) {
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
const usd = (n?: number) => `$${(n ?? 0).toFixed(2).replace('.', ',')}`
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Заявки на модерацию товара</h1></div>

    <div v-if="items.length" class="mod-table">
      <div class="mod-head">
        <span class="mod-col-product" />
        <span class="mod-col-id">ID</span>
        <span class="mod-col-cat">Категория</span>
        <span class="mod-col-price">Цена</span>
        <span class="mod-col-ctrl">Управление</span>
      </div>

      <div v-for="it in items" :key="it.id" class="mod-entry">
        <div class="mod-date">{{ fmtDate(it.createdAt) }}</div>
        <div class="mod-row">
          <button type="button" class="mod-product" @click="modalId = it.id">
            <img :src="it.iconUrl || '/img/logos/facebook.svg'" alt="" @error="($event.target as HTMLImageElement).src = '/img/logos/facebook.svg'">
            <span class="mod-product-text">
              <span class="mod-title">{{ it.title }}</span>
              <span class="mod-seller">{{ it.sellerName }}</span>
            </span>
          </button>
          <span class="mod-col-id mod-cell">{{ it.displayId }}</span>
          <span class="mod-col-cat mod-cell">{{ it.categoryLabel || '—' }}</span>
          <span class="mod-col-price mod-cell mod-price">{{ usd(it.price?.amount) }}</span>
          <span class="mod-col-ctrl mod-actions">
            <button type="button" class="mod-btn mod-btn--info" aria-label="Подробнее" @click="modalId = it.id">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-5M12 8h.01" /></svg>
            </button>
            <button type="button" class="mod-btn mod-btn--reject" aria-label="Отклонить" :disabled="busy === it.id" @click="askReject(it.id)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
            <button type="button" class="mod-btn mod-btn--approve" aria-label="Одобрить" :disabled="busy === it.id" @click="approve(it.id)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
            </button>
          </span>
        </div>
      </div>
    </div>

    <p v-else class="mod-empty">Заявок на модерацию нет.</p>

    <AdminModerationModal
      v-if="modalId"
      :product-id="modalId"
      :created-at="items.find((i) => i.id === modalId)?.createdAt"
      @close="modalId = null"
      @approve="approve"
      @reject="askReject"
      @changed="refresh"
    />

    <AdminReasonModal
      :open="!!rejectId"
      title="Причина отказа"
      placeholder="Введите причину отказа"
      submit-label="Отправить"
      @confirm="confirmReject"
      @close="rejectId = null"
    />
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; margin-bottom: 20px; }

.mod-table {
  background: var(--color-surface, #fff);
  border-radius: 22px;
  padding: 22px 26px;
}
.mod-head,
.mod-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 96px minmax(120px, 1fr) 90px 128px;
  align-items: center;
  gap: 16px;
}
.mod-head {
  padding: 0 18px 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.mod-entry { margin-bottom: 10px; }
.mod-date { font-size: 13px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); margin: 6px 4px 6px 18px; }
.mod-row {
  padding: 14px 18px;
  border-radius: 18px;
  background: var(--color-surface, #fff);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.06));
}

.mod-product {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
}
.mod-product img { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex: none; }
.mod-product-text { display: flex; flex-direction: column; min-width: 0; }
.mod-title { font-size: 15px; font-weight: 700; color: var(--color-ink, #252729); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mod-seller { font-size: 13px; font-weight: 500; color: var(--color-muted, rgba(37, 39, 41, 0.5)); }

.mod-cell { font-size: 14px; font-weight: 600; color: var(--color-ink, #252729); }
.mod-price { font-weight: 700; }

.mod-actions { display: inline-flex; align-items: center; gap: 8px; justify-content: flex-start; }
.mod-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.14));
  background: var(--color-surface, #fff);
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.mod-btn:disabled { opacity: 0.5; cursor: default; }
.mod-btn--info:hover { color: var(--color-ink, #252729); border-color: var(--color-ink, #252729); }
.mod-btn--reject { color: #ff3a3a; border-color: rgba(255, 58, 58, 0.35); }
.mod-btn--reject:hover:not(:disabled) { background: #ff3a3a; color: #fff; border-color: #ff3a3a; }
.mod-btn--approve { color: #04bd6c; border-color: rgba(4, 189, 108, 0.35); }
.mod-btn--approve:hover:not(:disabled) { background: #04bd6c; color: #fff; border-color: #04bd6c; }

.mod-empty {
  padding: 60px 0;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  font-size: 16px;
}

@media (max-width: 860px) {
  .mod-head { display: none; }
  .mod-row { grid-template-columns: 1fr auto; grid-row-gap: 10px; }
  .mod-col-id, .mod-col-cat { display: none; }
}
</style>
