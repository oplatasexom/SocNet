<script setup lang="ts">
const props = withDefaults(
  defineProps<{ src?: string; name?: string; size?: number }>(),
  { size: 40 },
)

const failed = ref(false)
watch(() => props.src, () => (failed.value = false))
const initials = computed(() => (props.name ?? '?').trim().charAt(0).toUpperCase() || '?')
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2 font-semibold text-ink"
    :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.4)}px` }"
  >
    <img
      v-if="src && !failed"
      :src="src"
      :alt="name"
      class="h-full w-full object-cover"
      @error="failed = true"
    >
    <span v-else>{{ initials }}</span>
  </span>
</template>
