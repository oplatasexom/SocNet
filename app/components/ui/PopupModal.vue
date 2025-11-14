<script lang="ts">

const Z_BASE = 1200
const Z_STEP = 10
let modalOpenCount = 0
let modalStackTop = Z_BASE
</script>

<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })
const props = withDefaults(
  defineProps<{
    title?: string
    width?: number | string
    bordered?: boolean
  }>(),
  { width: 460, bordered: true },
)

const cardStyle = computed(() => ({ maxWidth: `${props.width}px` }))

const zIndex = ref(Z_BASE)
function claimTop() {
  if (modalOpenCount === 0) modalStackTop = Z_BASE // fresh stack
  modalOpenCount++
  modalStackTop += Z_STEP
  zIndex.value = modalStackTop
}
function release() {
  if (modalOpenCount > 0) modalOpenCount--
}

onMounted(() => open.value && claimTop())
watch(open, (v) => (v ? claimTop() : release()))
onBeforeUnmount(() => open.value && release())

function close() {
  open.value = false
}
onKeyStroke('Escape', () => open.value && close())
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="pu-overlay pu-anim" :style="{ zIndex }" @click.self="close">
      <div class="pu-card" :class="{ plain: !bordered }" :style="cardStyle" role="dialog" aria-modal="true">
        <button class="pu-close" aria-label="Закрыть" @click="close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <h2 v-if="title" class="pu-title">{{ title }}</h2>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.pu-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.55);
}
.pu-anim { animation: pu-in 0.15s ease; }
@keyframes pu-in { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
.pu-card {
  position: relative;
  width: 100%;
  max-height: 88vh;
  overflow-y: auto;
  padding: 40px;
  border-radius: 32px;
  border: 3px solid var(--color-ink, #252729);
  background: var(--color-surface, #f8faff);
  color: var(--color-ink, #252729);
}
.pu-card.plain {
  border: none;
  background: var(--color-canvas, #f8faff);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
}
.pu-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  cursor: pointer;
}
.pu-title {
  font-size: 30px;
  font-weight: 800;
  text-align: center;
  margin-bottom: 26px;
}
@media (max-width: 520px) {
  .pu-card { padding: 30px 22px; }
  .pu-title { font-size: 24px; }
}
</style>
