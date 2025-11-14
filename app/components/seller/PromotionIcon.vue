<script setup lang="ts">
import type { PromotionKind } from '~/types/domain'

// One glyph per paid feature, drawn with currentColor
defineProps<{ kind: PromotionKind }>()
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <!-- Выделение цветом -->
    <template v-if="kind === 'highlight'">
      <path d="M12 3 9.5 8.5 3.5 9.4l4.4 4.2-1 6 5.1-2.7 5.1 2.7-1-6 4.4-4.2-6-.9z" />
    </template>
    <!-- ТОП главной -->
    <template v-else-if="kind === 'top'">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </template>
    <!-- ТОП категории -->
    <template v-else-if="kind === 'category_top'">
      <rect x="3" y="4" width="18" height="4" rx="1.5" />
      <rect x="3" y="12" width="11" height="3.5" rx="1.2" opacity=".5" />
      <rect x="3" y="18" width="11" height="3.5" rx="1.2" opacity=".5" />
    </template>
    <!-- Значок Рекомендуем -->
    <template v-else>
      <path d="M9 12l2 2 4-4" />
      <path d="M12 3l2.5 1.7 3-.2.9 2.9 2.4 1.8-1.3 2.7 1.3 2.7-2.4 1.8-.9 2.9-3-.2L12 21l-2.5-1.7-3 .2-.9-2.9L3.2 14.8l1.3-2.7-1.3-2.7 2.4-1.8.9-2.9 3 .2z" />
    </template>
  </svg>
</template>
