<script setup lang="ts">
import type { AdminSellerListItem } from '~/types/domain'

definePageMeta({ layout: 'admin', middleware: 'role', roles: ['admin'] })

const q = ref('')
const { data: sellers, refresh } = await useAsyncData(
  'admin-sellers',
  () => useApi().get<AdminSellerListItem[]>('/admin/sellers', { params: { q: q.value || undefined } }).then((r) => r.data),
  { server: false, watch: [q], default: () => [] as AdminSellerListItem[] },
)

/** Open modals */
const cardId = ref<string | null>(null)
const catalogSeller = ref<AdminSellerListItem | null>(null)
const moderateSeller = ref<AdminSellerListItem | null>(null)
const moderateMode = ref<'warn' | 'block'>('warn')

function openModerate(s: AdminSellerListItem, mode: 'warn' | 'block') {
  moderateMode.value = mode
  moderateSeller.value = s
}

async function confirmModerate({ reason, days }: { reason: string; days: number }) {
  const s = moderateSeller.value
  if (!s) return
  const path = moderateMode.value === 'block' ? 'block' : 'warn'
  await useApi().post(`/admin/sellers/${s.id}/${path}`, { reason, days })
  moderateSeller.value = null
  await refresh()
}

function lastSeen(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `Был в сети ${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} в ${p(d.getHours())}:${p(d.getMinutes())}`
}
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Список продавцов</h1></div>

    <div class="sl-search">
      <input v-model="q" type="text" placeholder="Введите имя продавца">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
    </div>

    <div v-if="sellers.length" class="sl-list">
      <div v-for="s in sellers" :key="s.id" class="sl-row" :class="{ blocked: s.blocked }">
        <button type="button" class="sl-peer" @click="cardId = s.id">
          <img :src="s.avatarUrl || '/img/avatars/default.svg'" alt="" @error="($event.target as HTMLImageElement).src = '/img/avatars/default.svg'">
          <span class="sl-peer-text">
            <span class="sl-name">
              {{ s.nickname }}
              <span class="sl-dot" :class="{ on: s.online }" />
              <span v-if="s.blocked" class="sl-blocked-tag">Заблокирован</span>
            </span>
            <span class="sl-seen">{{ s.online ? 'В сети' : lastSeen(s.lastSeenAt) }}</span>
          </span>
        </button>

        <div class="sl-actions">
          <button type="button" class="sl-btn" aria-label="Каталог товаров" @click="catalogSeller = s">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
          </button>
          <button type="button" class="sl-btn" aria-label="Информация" @click="cardId = s.id">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-5M12 8h.01" /></svg>
          </button>
          <button type="button" class="sl-btn sl-btn--warn" aria-label="Выдать предупреждение" @click="openModerate(s, 'warn')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
          </button>
          <button type="button" class="sl-btn sl-btn--block" aria-label="Заблокировать" @click="openModerate(s, 'block')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6l12.8 12.8" /></svg>
          </button>
        </div>
      </div>
    </div>

    <p v-else class="sl-empty">Продавцы не найдены.</p>

    <AdminSellerModal
      v-if="cardId"
      :seller-id="cardId"
      @close="cardId = null"
      @changed="refresh"
    />

    <AdminSellerCatalog
      v-if="catalogSeller"
      :seller-id="catalogSeller.id"
      :seller-name="catalogSeller.nickname"
      @close="catalogSeller = null"
      @changed="refresh"
    />

    <AdminModerateModal
      :open="!!moderateSeller"
      :seller="moderateSeller"
      :mode="moderateMode"
      @confirm="confirmModerate"
      @close="moderateSeller = null"
    />
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; margin-bottom: 20px; }

.sl-search {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 22px;
  border-radius: 18px;
  background: var(--color-surface, #fff);
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  margin-bottom: 18px;
}
.sl-search input {
  flex: 1; border: none; outline: none; background: transparent;
  color: var(--color-ink, #252729); font-size: 16px;
}
.sl-search input::placeholder { color: var(--color-muted, rgba(37, 39, 41, 0.4)); }

.sl-list { display: flex; flex-direction: column; gap: 12px; }
.sl-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  border-radius: 18px;
  background: var(--color-surface, #fff);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
}
.sl-row.blocked { opacity: 0.7; }

.sl-peer { display: flex; align-items: center; gap: 14px; min-width: 0; border: none; background: none; text-align: left; cursor: pointer; }
.sl-peer img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; flex: none; }
.sl-peer-text { display: flex; flex-direction: column; min-width: 0; }
.sl-name { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; color: var(--color-ink, #252729); }
.sl-dot { width: 8px; height: 8px; border-radius: 50%; background: #c4c9d2; flex: none; }
.sl-dot.on { background: #04bd6c; }
.sl-blocked-tag {
  padding: 2px 9px; border-radius: 999px; background: rgba(255, 58, 58, 0.12);
  color: #ff3a3a; font-size: 11px; font-weight: 700;
}
.sl-seen { font-size: 13px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); margin-top: 2px; }

.sl-actions { display: inline-flex; align-items: center; gap: 8px; flex: none; }
.sl-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 36px; height: 36px; border-radius: 10px;
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.12));
  background: var(--color-surface, #fff); color: var(--color-muted, rgba(37, 39, 41, 0.55));
  cursor: pointer; transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}
.sl-btn:hover { color: var(--color-ink, #252729); border-color: var(--color-ink, #252729); }
.sl-btn--warn:hover { color: #f5a623; border-color: #f5a623; }
.sl-btn--block:hover { color: #ff3a3a; border-color: #ff3a3a; }

.sl-empty { padding: 60px 0; text-align: center; color: var(--color-muted, rgba(37, 39, 41, 0.5)); font-size: 16px; }

@media (max-width: 640px) {
  .sl-row { flex-direction: column; align-items: flex-start; }
}
</style>
