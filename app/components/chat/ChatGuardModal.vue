<script setup lang="ts">

const open = defineModel<boolean>('open', { default: false })
defineProps<{ matches?: string[] }>()
const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <PopupModal v-model:open="open" :width="640" :bordered="false">
    <h2 class="cg-title">Предупреждение!</h2>

    <p class="cg-text">
      Кажется, ваше сообщение содержит запрещенные слова, словосочетания или ссылки, пожалуйста,
      убедитесь перед отправкой данного сообщения, что вы не пытаетесь поделиться
      своими контактами, платежными данными, сторонними ссылками или прочей личной информацией
      со своим собеседником! Это может быть небезопасно!
    </p>
    <p class="cg-text">
      В случае выявления нарушения с вашей стороны вы понесете наказание от администрации нашего сервиса!
      Благодарим за понимание!
    </p>

    <p v-if="matches?.length" class="cg-matches">Найдено: {{ matches.join(', ') }}</p>

    <p class="cg-ask">Вы уверены что хотите отправить данное сообщение?</p>

    <div class="cg-actions">
      <button type="button" class="btn-ghost" @click="open = false">Отмена</button>
      <button type="button" class="btn-dark" @click="emit('confirm'); open = false">Отправить</button>
    </div>
  </PopupModal>
</template>

<style scoped>
.cg-title {
  margin: 0 0 22px;
  font-size: 26px;
  font-weight: 800;
  text-align: center;
  color: var(--color-ink, #252729);
}
.cg-text {
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.65;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.cg-matches {
  margin: 0 0 14px;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  color: var(--color-danger-alt, #ff3a3a);
}
.cg-ask {
  margin: 22px 0 26px;
  font-size: 15px;
  font-weight: 500;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
.cg-actions {
  display: flex;
  justify-content: center;
  gap: 18px;
}
.btn-ghost,
.btn-dark {
  min-width: 118px;
  padding: 14px 26px;
  border: none;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease;
}
.btn-ghost {
  background: var(--color-surface-2, rgba(37, 39, 41, 0.08));
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.btn-ghost:hover {
  color: var(--color-ink, #252729);
}
.btn-dark {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
</style>
