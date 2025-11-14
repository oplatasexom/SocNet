<script setup lang="ts">
import type { Order, Upload } from '~/types/domain'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ order: Order }>()
const emit = defineEmits<{ changed: [] }>()

const ordered = computed(() => props.order.items.reduce((s, i) => s + i.quantity, 0))
const quantity = ref(0)
const files = ref<File[]>([])
const submitting = ref(false)
const error = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

watch(open, (v) => {
  if (v) {
    quantity.value = ordered.value
    files.value = []
    error.value = ''
  }
})

function clamp() {
  const n = Math.floor(Number(quantity.value) || 0)
  quantity.value = Math.min(Math.max(n, 0), ordered.value)
}

function pick(e: Event) {
  const list = (e.target as HTMLInputElement).files
  if (list) files.value = [...files.value, ...Array.from(list)]
}

async function uploadOne(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await useApi().post<Upload>('/uploads', form)
  return data.id
}

async function submit() {
  if (quantity.value < 1 || submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    const uploadIds = files.value.length ? await Promise.all(files.value.map(uploadOne)) : undefined
    await useApi().post(`/seller/orders/${props.order.id}/deliver`, { quantity: quantity.value, uploadIds })
    emit('changed')
    open.value = false
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось доставить заказ')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" :width="470" :bordered="false">
    <h2 class="dv-title">Укажите количество товара для доставки:</h2>

    <div class="dv-row">
      <input
        v-model.number="quantity"
        class="dv-slider"
        type="range"
        min="0"
        :max="ordered"
        step="1"
        aria-label="Количество товара для доставки"
      >
      <input v-model.number="quantity" class="dv-num" type="number" min="0" :max="ordered" @input="clamp">
      <button type="button" class="dv-upload" @click="fileInput?.click()">Загрузить файлы</button>
      <input ref="fileInput" type="file" multiple accept=".txt,.zip,.rar" hidden @change="pick">
    </div>

    <div class="dv-scale">
      <span>0</span>
      <span>{{ ordered }}</span>
    </div>

    <p class="dv-hint">
      Для загрузки товара принимаются файлы с расширениями: .txt, .zip, .rar
    </p>

    <ul v-if="files.length" class="dv-files">
      <li v-for="(f, i) in files" :key="f.name + i" class="dv-file">
        <SellerFileIcon :name="f.name" />
        <span class="dv-file-name">{{ f.name }}</span>
        <button type="button" class="dv-file-x" aria-label="Убрать файл" @click="files = files.filter((_, j) => j !== i)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </li>
    </ul>

    <p v-if="error" class="dv-error">{{ error }}</p>

    <div class="dv-actions">
      <button type="button" class="btn-ghost" @click="open = false">Отменить</button>
      <button type="button" class="btn-dark" :disabled="quantity < 1 || submitting" @click="submit">
        {{ submitting ? 'Отправляем…' : 'Подтвердить' }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.dv-title {
  margin: 0 0 22px;
  padding-right: 30px;
  font-size: 17px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.dv-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.dv-slider {
  flex: 1;
  min-width: 0;
  appearance: none;
  height: 6px;
  border-radius: 3px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.1));
  cursor: pointer;
}
.dv-slider::-webkit-slider-thumb {
  appearance: none;
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 50%;
  background: var(--color-ink, #252729);
  cursor: pointer;
}
.dv-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 50%;
  background: var(--color-ink, #252729);
  cursor: pointer;
}
.dv-num {
  width: 72px;
  flex: none;
  padding: 8px 6px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.12));
  border-radius: 12px;
  background: var(--color-surface, #fff);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
  text-align: center;
}
.dv-num::-webkit-outer-spin-button,
.dv-num::-webkit-inner-spin-button {
  appearance: none;
  margin: 0;
}
.dv-num {
  appearance: textfield;
  -moz-appearance: textfield;
}
.dv-upload {
  flex: none;
  padding: 11px 18px;
  border: none;
  border-radius: 14px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.dv-scale {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  padding-right: 190px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.dv-hint {
  margin: 14px 0 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.5;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}

.dv-files {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}
.dv-file {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 12px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.04));
}
.dv-file-name {
  flex: 1;
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dv-file-x {
  display: inline-flex;
  border: none;
  background: none;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  cursor: pointer;
}
.dv-file-x svg {
  width: 14px;
  height: 14px;
}

.dv-error {
  margin: 14px 0 0;
  font-size: 13px;
  text-align: center;
  color: var(--color-danger-alt, #ff3a3a);
}
.dv-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}
.btn-ghost,
.btn-dark {
  padding: 13px 26px;
  border: none;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s ease, color 0.2s ease;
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
.btn-dark:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
