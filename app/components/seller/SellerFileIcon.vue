<script setup lang="ts">

const props = defineProps<{ name?: string }>()

const ext = computed(() => (props.name?.split('.').pop() ?? '').toUpperCase().slice(0, 3))
</script>

<template>
  <span class="fi" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
    <span class="fi-ext">{{ ext }}</span>
  </span>
</template>

<style scoped>
.fi {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex: none;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.fi svg {
  width: 26px;
  height: 26px;
}
.fi-ext {
  position: absolute;
  bottom: 3px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 6px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--color-ink, #252729);
}
</style>
