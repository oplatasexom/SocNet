<script setup lang="ts">
import type { LocaleObject } from '@nuxtjs/i18n'

const { locale, locales, setLocale } = useI18n()

const options = computed(() => locales.value as LocaleObject[])
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const current = computed(
  () => options.value.find((l) => l.code === locale.value) ?? options.value[0],
)

async function choose(code: string) {
  open.value = false
  if (code !== locale.value) await setLocale(code as typeof locale.value)
}

onClickOutside(root, () => (open.value = false))
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="inline-flex h-10 items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-2"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
    >
      <span class="uppercase">{{ current?.code }}</span>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        :class="['transition-transform', open && 'rotate-180']"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <ul
      v-if="open"
      class="absolute right-0 z-20 mt-2 min-w-32 overflow-hidden rounded-2xl border border-line bg-surface py-1 shadow-lg"
      role="listbox"
    >
      <li v-for="l in options" :key="l.code">
        <button
          type="button"
          role="option"
          :aria-selected="l.code === locale"
          class="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-ink transition-colors hover:bg-surface-2"
          :class="l.code === locale && 'font-semibold text-brand'"
          @click="choose(l.code)"
        >
          {{ l.name }}
          <span class="text-xs uppercase text-muted">{{ l.code }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>
