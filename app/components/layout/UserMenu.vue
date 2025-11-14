<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const auth = useAuthStore()

const open = ref(false)
const root = ref<HTMLElement | null>(null)
onClickOutside(root, () => (open.value = false))

const links = computed(() => [
  { to: '/settings', label: t('nav.profile') },
  { to: '/orders', label: t('nav.orders') },
  { to: '/settings', label: t('nav.settings') },
])

async function logout() {
  open.value = false
  await auth.logout()
  await navigateTo(localePath('/'))
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex items-center gap-2 rounded-pill border border-line bg-surface py-1 pl-1 pr-3 transition-colors hover:bg-surface-2"
      :aria-expanded="open"
      @click="open = !open"
    >
      <BaseAvatar :src="auth.user?.avatarUrl" :name="auth.user?.nickname" :size="32" />
      <span class="max-w-28 truncate text-sm font-semibold text-ink">{{ auth.user?.nickname }}</span>
    </button>

    <ul
      v-if="open"
      class="absolute right-0 z-30 mt-2 min-w-44 overflow-hidden rounded-2xl border border-line bg-surface py-1 shadow-lg"
    >
      <li v-for="l in links" :key="l.label">
        <NuxtLinkLocale
          :to="l.to"
          class="block px-4 py-2 text-sm text-ink transition-colors hover:bg-surface-2"
          @click="open = false"
        >
          {{ l.label }}
        </NuxtLinkLocale>
      </li>
      <li>
        <button
          type="button"
          class="block w-full px-4 py-2 text-left text-sm text-danger transition-colors hover:bg-surface-2"
          @click="logout"
        >
          {{ t('nav.logout') }}
        </button>
      </li>
    </ul>
  </div>
</template>
