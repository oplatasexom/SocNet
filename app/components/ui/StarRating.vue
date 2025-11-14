<script setup lang="ts">
const model = defineModel<number>({ default: 0 })

const props = withDefaults(
  defineProps<{ readonly?: boolean; max?: number; size?: number }>(),
  { max: 5, size: 20 },
)

const hover = ref(0)
function set(v: number) {
  if (!props.readonly) model.value = v
}
</script>

<template>
  <div class="inline-flex items-center gap-0.5" @mouseleave="hover = 0">
    <button
      v-for="i in max"
      :key="i"
      type="button"
      :disabled="readonly"
      :aria-label="`${i}`"
      :class="!readonly && 'cursor-pointer'"
      @mouseenter="!readonly && (hover = i)"
      @click="set(i)"
    >
      <svg
        :width="size"
        :height="size"
        viewBox="0 0 24 24"
        :fill="(hover || model) >= i ? 'currentColor' : 'none'"
        class="text-amber-400"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linejoin="round"
      >
        <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" />
      </svg>
    </button>
  </div>
</template>
