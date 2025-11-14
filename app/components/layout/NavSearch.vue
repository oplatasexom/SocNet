<script setup lang="ts">

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

const q = ref((route.query.q as string) ?? '')

async function submit() {
  const term = q.value.trim()
  if (!term) return
  await navigateTo({ path: localePath('/search'), query: { q: term } })
}
</script>

<template>
  <form class="relative w-full" role="search" @submit.prevent="submit">
    <input
      v-model="q"
      type="search"
      :placeholder="t('nav.searchPlaceholder')"
      :aria-label="t('common.search')"
      class="h-11 w-full rounded-pill border border-line bg-surface pl-11 pr-4 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/30"
    >
    <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    </span>
  </form>
</template>
