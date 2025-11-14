<script setup lang="ts">
import type { OrderActions } from '~/utils/order-actions'

defineProps<{
  actions: OrderActions
  busy?: boolean
  downloadable?: boolean
}>()
const emit = defineEmits<{
  review: []
  chat: []
  download: []
  dispute: []
  confirm: []
  support: []
  history: []
}>()
</script>

<template>
  <div class="oab">
    <div class="oab-row">
      <button
        v-if="actions.review"
        type="button"
        class="oab-icon"
        title="Оставить отзыв"
        aria-label="Оставить отзыв"
        @click="emit('review')"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
          <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" />
        </svg>
      </button>

      <button
        v-if="actions.chat"
        type="button"
        class="oab-icon"
        title="Чат с продавцом"
        aria-label="Чат с продавцом"
        @click="emit('chat')"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z" />
        </svg>
      </button>

      <button
        v-if="actions.download"
        type="button"
        class="oab-download"
        :disabled="busy || !downloadable"
        :title="downloadable ? 'Скачать заказ' : 'Товар ещё не выдан'"
        @click="emit('download')"
      >
        Скачать заказ
      </button>

      <button
        v-if="actions.dispute"
        type="button"
        class="oab-icon oab-danger"
        title="Открыть спор"
        aria-label="Открыть спор"
        @click="emit('dispute')"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 9v4M12 17h.01" />
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
        </svg>
      </button>

      <button
        v-if="actions.confirm"
        type="button"
        class="oab-icon oab-ok"
        :disabled="busy"
        title="Подтвердить получение"
        aria-label="Подтвердить получение"
        @click="emit('confirm')"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </button>
    </div>

    <div class="oab-links">
      <button v-if="actions.supportLink" type="button" class="oab-link" @click="emit('support')">
        Есть проблемы по заказу?
      </button>
      <span v-if="actions.supportLink" class="oab-sep">|</span>
      <button type="button" class="oab-link" @click="emit('history')">
        История действий продавца
      </button>
    </div>
  </div>
</template>

<style scoped>
.oab { display: flex; flex-direction: column; gap: 16px; }
.oab-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }

.oab-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  border: none;
  border-radius: 18px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease;
}
.oab-icon:hover { transform: translateY(-1px); }
.oab-icon:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

.oab-danger {
  background: transparent;
  border: 2px solid var(--color-danger-alt, #ff3a3a);
  color: var(--color-danger-alt, #ff3a3a);
}
.oab-danger:hover { background: var(--color-danger-alt, #ff3a3a); color: #fff; }

.oab-ok {
  background: transparent;
  border: 2px solid var(--color-success, #04bd6c);
  color: var(--color-success, #04bd6c);
}
.oab-ok:hover { background: var(--color-success, #04bd6c); color: #fff; }

.oab-download {
  height: 54px;
  padding: 0 34px;
  border: none;
  border-radius: 18px;
  background: var(--color-inverse, #252729);
  color: var(--color-inverse-fg, #f8faff);
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, opacity 0.2s ease;
}
.oab-download:hover:not(:disabled) { background: var(--color-inverse-hover, #313436); }
.oab-download:disabled { opacity: 0.5; cursor: not-allowed; }

.oab-links { display: flex; align-items: center; gap: 14px; }
.oab-link {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  transition: color 0.2s ease;
}
.oab-link:hover { color: var(--color-ink, #252729); text-decoration: underline; }
.oab-sep { color: var(--color-line, rgba(37, 39, 41, 0.25)); }
</style>
