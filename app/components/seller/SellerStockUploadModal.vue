<script setup lang="ts">
import type { ProductDetail, StockUploadRequest, Upload } from '~/types/domain'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ product: ProductDetail }>()
const emit = defineEmits<{ changed: [] }>()

type Mode = 'lines' | 'files' | 'text_file'
const mode = ref<Mode>('lines')

const text = ref('')
const files = ref<File[]>([])
const selectedFiles = ref<number[]>([])
const textFile = ref<File | null>(null)
const textFileLines = ref<string[]>([])
const selectedLines = ref<number[]>([])

const uploading = ref(false)
const error = ref('')

const fileInput = ref<HTMLInputElement | null>(null)
const textFileInput = ref<HTMLInputElement | null>(null)
const lineCount = computed(() => text.value.split(/\r?\n/).filter((l) => l.trim()).length)

const canSubmit = computed(() => {
  if (uploading.value) return false
  if (mode.value === 'lines') return lineCount.value > 0
  if (mode.value === 'files') return files.value.length > 0
  return textFileLines.value.length > 0
})

watch(open, (v) => {
  if (v) reset()
})

function reset() {
  mode.value = 'lines'
  text.value = ''
  files.value = []
  selectedFiles.value = []
  textFile.value = null
  textFileLines.value = []
  selectedLines.value = []
  error.value = ''
}

function pickFiles(e: Event) {
  const list = (e.target as HTMLInputElement).files
  if (list) files.value = [...files.value, ...Array.from(list)]
}

async function pickTextFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  textFile.value = file
  textFileLines.value = (await file.text()).split(/\r?\n/).filter((l) => l.trim())
  selectedLines.value = []
}

const allFilesSelected = computed(() => files.value.length > 0 && selectedFiles.value.length === files.value.length)
const allLinesSelected = computed(() => textFileLines.value.length > 0 && selectedLines.value.length === textFileLines.value.length)

function toggleAllFiles() {
  selectedFiles.value = allFilesSelected.value ? [] : files.value.map((_, i) => i)
}
function toggleAllLines() {
  selectedLines.value = allLinesSelected.value ? [] : textFileLines.value.map((_, i) => i)
}
/** The bin removes the checked rows from this staged batch, before upload. */
function removeFiles() {
  files.value = files.value.filter((_, i) => !selectedFiles.value.includes(i))
  selectedFiles.value = []
}
function removeLines() {
  textFileLines.value = textFileLines.value.filter((_, i) => !selectedLines.value.includes(i))
  selectedLines.value = []
}

async function uploadOne(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await useApi().post<Upload>('/uploads', form)
  return data.id
}

async function submit() {
  if (!canSubmit.value) return
  uploading.value = true
  error.value = ''
  try {
    let body: StockUploadRequest
    if (mode.value === 'lines') {
      body = { mode: 'lines', lines: text.value.split(/\r?\n/) }
    } else if (mode.value === 'files') {
      const uploadIds = await Promise.all(files.value.map(uploadOne))
      body = { mode: 'files', uploadIds }
    } else {
      body = { mode: 'lines', lines: textFileLines.value }
    }
    await useApi().post(`/seller/products/${props.product.id}/stock`, body)
    emit('changed')
    open.value = false
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось загрузить товар')
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" :width="560" :bordered="false">
    <div class="up-tabs">
      <button type="button" class="up-tab" :class="{ on: mode === 'lines' }" @click="mode = 'lines'">Загрузить товар строками</button>
      <button type="button" class="up-tab" :class="{ on: mode === 'files' }" @click="mode = 'files'">Загрузить товар через файл(ы)</button>
      <button type="button" class="up-tab wide" :class="{ on: mode === 'text_file' }" @click="mode = 'text_file'">Загрузить товар через текстовый файл</button>
    </div>

    <!-- Строками -->
    <template v-if="mode === 'lines'">
      <textarea v-model="text" class="up-textarea" rows="5" placeholder="Введите каждый товар с новой строки" />
      <p class="up-count">Загружено строк: {{ lineCount }}</p>
    </template>

    <!-- Через файл(ы) -->
    <template v-else-if="mode === 'files'">
      <p class="up-warn">Предупреждение: каждый файл будет загружен как 1 товарная позиция!</p>
      <div class="up-center">
        <button type="button" class="btn-dark" @click="fileInput?.click()">Выбрать файлы для загрузки</button>
        <input ref="fileInput" type="file" multiple accept=".txt,.zip,.rar" hidden @change="pickFiles">
      </div>

      <template v-if="files.length">
        <div class="up-actions">
          <button type="button" class="up-select-all" :class="{ on: allFilesSelected }" @click="toggleAllFiles">Выбрать все</button>
          <button type="button" class="icon-btn danger" :disabled="!selectedFiles.length" aria-label="Удалить выбранные" @click="removeFiles">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>
          </button>
        </div>
        <div class="up-table">
          <div class="up-thead"><span>Загруженные файлы</span><span>Управление</span></div>
          <div v-for="(f, i) in files" :key="f.name + i" class="up-row">
            <BaseCheckbox v-model="selectedFiles" :value="i" :aria-label="`Выбрать ${f.name}`" />
            <span class="up-file"><SellerFileIcon :name="f.name" />{{ f.name }}</span>
            <button type="button" class="icon-btn danger" aria-label="Удалить файл" @click="files = files.filter((_, j) => j !== i)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>
            </button>
          </div>
        </div>
      </template>
    </template>

    <!-- Текстовым файлом -->
    <template v-else>
      <p class="up-warn">Предупреждение: каждая строка файла будет загружена как 1 товарная позиция!</p>
      <div class="up-center">
        <button type="button" class="btn-dark" @click="textFileInput?.click()">Выбрать файл загрузки</button>
        <input ref="textFileInput" type="file" accept=".txt" hidden @change="pickTextFile">
      </div>

      <template v-if="textFileLines.length">
        <div class="up-actions">
          <button type="button" class="up-select-all" :class="{ on: allLinesSelected }" @click="toggleAllLines">Выбрать все</button>
          <button type="button" class="icon-btn danger" :disabled="!selectedLines.length" aria-label="Удалить выбранные" @click="removeLines">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>
          </button>
        </div>
        <div class="up-table">
          <div class="up-thead"><span>Загруженные строки</span><span>Управление</span></div>
          <div v-for="(line, i) in textFileLines" :key="i" class="up-row">
            <BaseCheckbox v-model="selectedLines" :value="i" aria-label="Выбрать строку" />
            <span class="up-line">{{ line }}</span>
            <button type="button" class="icon-btn danger" aria-label="Удалить строку" @click="textFileLines = textFileLines.filter((_, j) => j !== i)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>
            </button>
          </div>
        </div>
      </template>
    </template>

    <p v-if="error" class="up-error">{{ error }}</p>

    <div class="up-submit">
      <button type="button" class="btn-ghost" @click="open = false">Отменить</button>
      <button type="button" class="btn-dark" :disabled="!canSubmit" @click="submit">
        {{ uploading ? 'Загружаем…' : 'Загрузить' }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.up-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-bottom: 22px;
}
.up-tab {
  padding: 13px 20px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.12));
  border-radius: 16px;
  background: var(--color-surface, #fff);
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}
.up-tab:hover {
  border-color: var(--color-ink, #252729);
}
.up-tab.on {
  background: var(--color-ink, #252729);
  border-color: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}

.up-warn {
  margin: 0 0 20px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.up-center {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}
.up-textarea {
  width: 100%;
  padding: 16px 18px;
  border: none;
  border-radius: 18px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
  font: inherit;
  font-size: 14px;
  color: var(--color-ink, #252729);
  resize: vertical;
}
.up-textarea::placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
.up-count {
  margin: 8px 0 20px;
  font-size: 13px;
  font-weight: 600;
  text-align: right;
  color: var(--color-ink, #252729);
}

.up-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.up-select-all {
  padding: 8px 16px;
  border: none;
  border-radius: 12px;
  background: var(--color-surface, #fff);
  font-size: 13px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  cursor: pointer;
}
.up-select-all.on {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}

.up-table {
  max-height: 220px;
  overflow-y: auto;
  border-radius: 18px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.04));
  padding: 6px 16px 10px;
  margin-bottom: 22px;
}
.up-thead {
  display: flex;
  justify-content: space-between;
  padding: 10px 4px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.up-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.06));
}
.up-row:last-child {
  border-bottom: none;
}
.up-file {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.up-line {
  flex: 1;
  padding: 9px 14px;
  border-radius: 12px;
  background: var(--color-surface, #fff);
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.up-error {
  margin: 0 0 14px;
  font-size: 13px;
  text-align: center;
  color: var(--color-danger-alt, #ff3a3a);
}
.up-submit {
  display: flex;
  justify-content: center;
  gap: 18px;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex: none;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.08));
  border-radius: 10px;
  background: var(--color-surface, #fff);
  cursor: pointer;
  transition: border-color 0.2s ease, opacity 0.2s ease;
}
.icon-btn svg {
  width: 14px;
  height: 14px;
}
.icon-btn.danger {
  border-color: rgba(255, 58, 58, 0.24);
  color: var(--color-danger-alt, #ff3a3a);
}
.icon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.icon-btn:hover:not(:disabled) {
  border-color: var(--color-danger-alt, #ff3a3a);
}

.btn-ghost,
.btn-dark {
  padding: 13px 26px;
  border: none;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, opacity 0.2s ease;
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
