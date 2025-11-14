<script setup lang="ts">
import type { AdminSellerListItem } from '~/types/domain'

const props = defineProps<{
  open: boolean
  seller: AdminSellerListItem | null
  mode: 'warn' | 'block'
}>()
const emit = defineEmits<{ confirm: [payload: { reason: string; days: number }]; close: [] }>()

const shown = computed({
  get: () => props.open,
  set: (v: boolean) => {
    if (!v) emit('close')
  },
})

const reason = ref('')
const days = ref(3)
const error = ref('')
const submitting = ref(false)

watch(
  () => props.open,
  (v) => {
    if (v) {
      reason.value = ''
      days.value = 3
      error.value = ''
      submitting.value = false
    }
  },
)

const copy = computed(() =>
  props.mode === 'block'
    ? { placeholder: 'Напишите причину блокировки', periodLabel: 'Период блокировки:', submit: 'Заблокировать' }
    : { placeholder: 'Напишите причину предупреждения', periodLabel: 'Период предупреждения:', submit: 'Отправить' },
)

const PERIODS = [3, 7, 14, 30]
function daysLabel(n: number) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return `${n} день`
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return `${n} дня`
  return `${n} дней`
}

async function submit() {
  if (submitting.value) return
  if (!reason.value.trim()) {
    error.value = 'Заполните причину'
    return
  }
  submitting.value = true
  emit('confirm', { reason: reason.value.trim(), days: days.value })
}
</script>

<template>
  <PopupModal v-model:open="shown" :width="420" :bordered="false">
    <div v-if="seller" class="mm">
      <div class="mm-head">
        <img :src="seller.avatarUrl || '/img/avatars/default.svg'" alt="" @error="($event.target as HTMLImageElement).src = '/img/avatars/default.svg'">
        <div>
          <div class="mm-name">{{ seller.nickname }}<span class="mm-dot" :class="{ on: seller.online }" /></div>
          <div class="mm-role">Продавец</div>
        </div>
      </div>

      <textarea v-model="reason" class="mm-input" :placeholder="copy.placeholder" rows="3" />
      <p v-if="error" class="mm-error">{{ error }}</p>

      <div class="mm-period">
        <span class="mm-period-label">{{ copy.periodLabel }}</span>
        <select v-model.number="days" class="mm-period-select">
          <option v-for="d in PERIODS" :key="d" :value="d">{{ daysLabel(d) }}</option>
        </select>
      </div>

      <button
        type="button"
        class="mm-submit"
        :class="{ danger: mode === 'block' }"
        :disabled="submitting"
        @click="submit"
      >
        {{ copy.submit }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.mm { display: flex; flex-direction: column; gap: 16px; align-items: stretch; }
.mm-head { display: flex; align-items: center; gap: 12px; }
.mm-head img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; }
.mm-name { font-size: 17px; font-weight: 700; display: inline-flex; align-items: center; gap: 8px; }
.mm-dot { width: 8px; height: 8px; border-radius: 50%; background: #c4c9d2; }
.mm-dot.on { background: #04bd6c; }
.mm-role { font-size: 13px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); margin-top: 2px; }

.mm-input {
  width: 100%; padding: 14px 16px; border-radius: 16px; border: none;
  background: var(--color-surface-2, #eff2f7); color: var(--color-ink, #252729);
  font: inherit; font-size: 15px; resize: vertical; outline: none;
}
.mm-input::placeholder { color: var(--color-muted, rgba(37, 39, 41, 0.45)); }
.mm-error { font-size: 12px; font-weight: 500; color: #ff3a3a; margin: -6px 0 0; }

.mm-period { display: flex; align-items: center; justify-content: center; gap: 10px; }
.mm-period-label { font-size: 14px; color: var(--color-muted, rgba(37, 39, 41, 0.6)); }
.mm-period-select {
  padding: 8px 14px; border-radius: 12px; border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14));
  background: var(--color-surface, #fff); color: var(--color-ink, #252729); font: inherit; font-weight: 600; cursor: pointer;
}

.mm-submit {
  align-self: center;
  padding: 13px 34px; border: none; border-radius: 14px;
  background: var(--color-ink, #252729); color: var(--color-surface, #fff);
  font-size: 15px; font-weight: 600; cursor: pointer; transition: opacity 0.2s ease;
}
.mm-submit:hover { opacity: 0.92; }
.mm-submit:disabled { opacity: 0.6; cursor: default; }
.mm-submit.danger { background: #ff3a3a; }
</style>
