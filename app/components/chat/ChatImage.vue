<script setup lang="ts">

defineProps<{ src: string; align?: 'me' | 'them' }>()
const { open } = useLightbox()
</script>

<template>
  <button
    type="button"
    class="ci"
    :class="align === 'me' ? 'ci--me' : 'ci--them'"
    aria-label="Открыть фото"
    @click="open(src)"
  >
    <img :src="src" alt="" loading="lazy">
  </button>
</template>

<style scoped>
.ci {
  padding: 0;
  border: none;
  background: none;
  cursor: zoom-in;
  line-height: 0;
  max-width: 260px;
}
.ci--me { align-self: flex-end; }
.ci--them { align-self: flex-start; }
.ci img {
  max-width: 100%;
  max-height: 320px;
  border-radius: 16px;
  display: block;
  object-fit: cover;
}
</style>
