<script setup lang="ts">
import type { StatusMeta } from '~/utils/status'

const props = withDefaults(defineProps<{ meta: StatusMeta; size?: 'sm' | 'md' }>(), { size: 'md' })

const darkInk = computed(() => props.meta.tone === 'delivering')
</script>

<template>
  <span class="badge" :class="[`tone-${meta.tone}`, `size-${size}`, { ink: darkInk }]">{{ meta.label }}</span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-weight: 700;
  white-space: nowrap;
  color: #fff;
  line-height: 1;
}
.size-md {
  padding: 7px 14px;
  font-size: 13px;
}
.size-sm {
  padding: 5px 10px;
  font-size: 11px;
}
.badge.ink {
  color: #252729;
}

.tone-dispute { background: var(--color-state-dispute, #ff3a3a); }
.tone-done { background: var(--color-state-done, #22b242); }
.tone-neutral { background: var(--color-state-neutral, #9e9e9e); }
.tone-refund { background: var(--color-state-refund, #3abcff); }
.tone-delivering { background: var(--color-state-delivering, #ffc700); }
.tone-delivered { background: var(--color-state-delivered, #ff6600); }
.tone-muted {
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
</style>
