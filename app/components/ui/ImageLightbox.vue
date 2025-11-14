<script setup lang="ts">

const { src, close } = useLightbox()
onKeyStroke('Escape', () => src.value && close())

const route = useRoute()
watch(() => route.fullPath, () => src.value && close())
</script>

<template>
  <Teleport to="body">
    <div v-if="src" class="lb-overlay lb-anim" @click="close">
      <button class="lb-close" aria-label="Закрыть" @click.stop="close">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
      <!-- Stop propagation so clicking the image itself doesnt close -->
      <img :src="src" class="lb-img" alt="" @click.stop>
    </div>
  </Teleport>
</template>

<style scoped>
.lb-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: rgba(0, 0, 0, 0.88);
  cursor: zoom-out;
}
.lb-anim { animation: lb-in 0.15s ease; }
@keyframes lb-in { from { opacity: 0; } to { opacity: 1; } }
.lb-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  cursor: default;
}
.lb-close {
  position: fixed;
  top: 24px;
  right: 28px;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  cursor: pointer;
  transition: background 0.2s ease;
}
.lb-close:hover { background: rgba(255, 255, 255, 0.24); }
</style>
