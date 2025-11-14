<script setup lang="ts">

const open = defineModel<boolean>('open', { default: false })
defineProps<{ busy?: boolean }>()
const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <PopupModal v-model:open="open" :width="620" :bordered="false">
    <p class="ocm-text">
      Вы уверены, что товар доставлен к вам полностью, а содержимое товара
      соответствует его описанию?
      <br>
      После вашего подтверждения данное действие отменить невозможно!
    </p>
    <div class="ocm-btns">
      <button type="button" class="ocm-btn ocm-no" :disabled="busy" @click="open = false">Нет</button>
      <button type="button" class="ocm-btn ocm-yes" :disabled="busy" @click="emit('confirm')">
        {{ busy ? '…' : 'Да' }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.ocm-text {
  margin: 0 0 32px;
  text-align: center;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--color-ink, #252729);
}
.ocm-btns { display: flex; justify-content: center; gap: 20px; }
.ocm-btn {
  min-width: 96px;
  height: 56px;
  border: none;
  border-radius: 20px;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}
.ocm-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.ocm-no {
  background: var(--color-surface-2, rgba(37, 39, 41, 0.08));
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.ocm-no:hover { color: var(--color-ink, #252729); }
.ocm-yes {
  background: var(--color-inverse, #252729);
  color: var(--color-inverse-fg, #f8faff);
}
</style>
