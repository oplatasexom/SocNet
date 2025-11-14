<script setup lang="ts">

import type { ProductListItem, SearchResults, SellerProfile } from '~/types/domain'

const localePath = useLocalePath()
const router = useRouter()
const { ensureLoaded, titleOf } = useCategoryTitles()
onMounted(ensureLoaded)

const query = ref('')
const open = ref(false)
const loading = ref(false)
const results = ref<SearchResults | null>(null)

const rootEl = ref<HTMLElement | null>(null)
onClickOutside(rootEl, () => (open.value = false))

const MIN = 2
let handle: ReturnType<typeof setTimeout> | undefined
watch(query, (q) => {
  const term = q.trim()
  if (handle) clearTimeout(handle)
  if (term.length < MIN) {
    results.value = null
    open.value = false
    return
  }
  open.value = true
  handle = setTimeout(() => run(term), 220)
})

async function run(term: string) {
  loading.value = true
  try {
    results.value = await useApi()
      .get<SearchResults>('/search', { params: { q: term } })
      .then((r) => r.data)
  } catch {
    results.value = null
  } finally {
    loading.value = false
  }
}

interface Group { key: string; label: string; items: ProductListItem[] }
const productGroups = computed<Group[]>(() => {
  const map = new Map<string, Group>()
  for (const p of results.value?.products ?? []) {
    const key = `${p.category ?? ''}|${p.subcategory ?? ''}`
    const label = [titleOf(p.category), titleOf(p.subcategory)].filter(Boolean).join(' — ') || 'Товары'
    if (!map.has(key)) map.set(key, { key, label, items: [] })
    map.get(key)!.items.push(p)
  }
  return [...map.values()]
})
const sellers = computed<SellerProfile[]>(() => results.value?.sellers ?? [])
const hasResults = computed(() => productGroups.value.length > 0 || sellers.value.length > 0)
const canSuggest = computed(() => open.value && query.value.trim().length >= MIN)

function submit() {
  const term = query.value.trim()
  if (!term) return
  open.value = false
  router.push({ path: localePath('/search'), query: { q: term } })
}
function goProduct(p: ProductListItem) {
  open.value = false
  query.value = ''
  router.push({
    path: localePath('/catalog'),
    query: { category: p.category, ...(p.subcategory && { subcategory: p.subcategory }) },
  })
}
function goSeller(s: SellerProfile) {
  open.value = false
  query.value = ''
  router.push(localePath(`/seller/${s.id}`))
}
const iconOf = (p: ProductListItem) => p.iconUrl || `/img/catigories/${p.category ?? 'facebook'}.svg`
</script>

<template>
  <div ref="rootEl" class="ss">
    <form class="search" role="search" @submit.prevent="submit">
      <img class="search-img" src="/img/nav/search.svg" alt="search">
      <input
        v-model="query"
        class="search-input"
        type="text"
        placeholder="Поиск"
        aria-label="Поиск"
        @focus="query.trim().length >= MIN && (open = true)"
        @keydown.esc="open = false"
      >
      <a href="#" aria-label="Фильтры" @click.prevent>
        <img class="filter-img" src="/img/nav/filter.svg" alt="filter">
      </a>
    </form>

    <div v-if="canSuggest" class="ss-panel">
      <div v-if="!hasResults" class="ss-empty">
        {{ loading ? 'Ищем…' : `Ничего не найдено по «${query.trim()}»` }}
      </div>

      <template v-else>
        <div v-for="g in productGroups" :key="g.key" class="ss-group">
          <div class="ss-group-title">{{ g.label }}</div>
          <button
            v-for="p in g.items"
            :key="p.id"
            type="button"
            class="ss-item"
            @click="goProduct(p)"
          >
            <img class="ss-icon" :src="iconOf(p)" alt="">
            <span class="ss-main">
              <span class="ss-name">{{ p.title }}</span>
              <span class="ss-desc">{{ p.description }}</span>
            </span>
            <span class="ss-price">${{ p.price.amount }}</span>
            <svg class="ss-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>

        <div v-if="sellers.length" class="ss-group">
          <div class="ss-group-title">Пользователи</div>
          <button
            v-for="s in sellers"
            :key="s.id"
            type="button"
            class="ss-item ss-item--user"
            @click="goSeller(s)"
          >
            <img class="ss-avatar" :src="s.avatarUrl || '/img/avatars/default.svg'" alt="">
            <span class="ss-main">
              <span class="ss-name">{{ s.nickname }}</span>
              <span class="ss-desc ss-desc--status">
                <span class="ss-dot" :class="{ on: s.online }" />
                {{ s.online ? 'В сети' : 'Не в сети' }}
              </span>
            </span>
            <svg class="ss-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ss {
  position: relative;
  width: 100%;
}

.search {
  width: 100%;
}

.search-img,
.search > a {
  flex-shrink: 0;
}
.search-input {
  flex: 1;
  min-width: 0;
  width: auto;
}
.filter-img {
  display: block;
}

.ss-panel {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 12px);
  z-index: 1200;
  max-height: 70vh;
  overflow-y: auto;
  padding: 12px;
  border-radius: 24px;
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.08));
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
}
.ss-empty {
  padding: 22px 16px;
  text-align: center;
  font-size: 15px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.ss-group + .ss-group {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--color-line, rgba(37, 39, 41, 0.06));
}
.ss-group-title {
  padding: 10px 12px 6px;
  font-size: 15px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.ss-item {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  border-radius: 16px;
  background: none;
  text-align: left;
  cursor: pointer;
  color: var(--color-ink, #252729);
  transition: background-color 0.15s ease;
}
.ss-item:hover {
  background: var(--color-surface-2, #eff2f7);
}
.ss-icon,
.ss-avatar {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  object-fit: cover;
}
.ss-avatar {
  border-radius: 50%;
}
.ss-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.ss-name {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ss-desc {
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ss-desc--status {
  display: flex;
  align-items: center;
  gap: 7px;
}
.ss-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #c4c9d2;
  flex-shrink: 0;
}
.ss-dot.on {
  background: #04bd6c;
}
.ss-price {
  flex-shrink: 0;
  padding: 6px 14px;
  border-radius: 12px;
  background: var(--color-surface-2, #eff2f7);
  font-size: 15px;
  font-weight: 700;
}
.ss-item:hover .ss-price {
  background: var(--color-surface, #fff);
}
.ss-arrow {
  flex-shrink: 0;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
</style>
