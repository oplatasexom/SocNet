<script setup lang="ts">
import type { ProductDetail, StockExportResult, StockItem, StockPage } from '~/types/domain'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ product: ProductDetail }>()
const emit = defineEmits<{ changed: [] }>()

type Tab = 'line' | 'file'
const tab = ref<Tab>('line')
const items = ref<StockItem[]>([])
const selected = ref<string[]>([])
const loading = ref(false)
const busy = ref(false)
const error = ref('')
const notice = ref('')
const confirmOpen = ref(false)

watch(open, (v) => {
  if (v) {
    tab.value = 'line'
    load()
  }
})
watch(tab, () => {
  selected.value = []
  load()
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await useApi().get<StockPage>(`/seller/products/${props.product.id}/stock`, {
      params: { type: tab.value, pageSize: 200 },
    })
    items.value = data.items
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось загрузить склад')
  } finally {
    loading.value = false
  }
}

const allSelected = computed(() => items.value.length > 0 && selected.value.length === items.value.length)
function toggleAll() {
  selected.value = allSelected.value ? [] : items.value.map((i) => i.id)
}

function flash(msg: string) {
  notice.value = msg
  setTimeout(() => (notice.value = ''), 2200)
}

async function copy(text?: string) {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    flash('Скопировано в буфер обмена')
  } catch {
    error.value = 'Браузер запретил доступ к буферу обмена'
  }
}

function download(list: StockItem[]) {
  const lines = list.map((i) => (i.type === 'line' ? i.content : i.fileName)).filter(Boolean)
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.product.title}-${tab.value === 'line' ? 'строки' : 'файлы'}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

async function exportItems(ids: string[], deleteAfter: boolean) {
  if (!ids.length || busy.value) return
  busy.value = true
  error.value = ''
  try {
    const { data } = await useApi().post<StockExportResult>(
      `/seller/products/${props.product.id}/stock/export`,
      { ids, deleteAfter },
    )
    download(data.items)
    if (deleteAfter) {
      await load()
      selected.value = []
      emit('changed')
      flash('Выгружено и удалено из магазина')
    } else {
      flash('Выгружено без удаления из магазина')
    }
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось выгрузить товар')
  } finally {
    busy.value = false
  }
}

async function remove(ids: string[]) {
  if (!ids.length || busy.value) return
  busy.value = true
  error.value = ''
  try {
    await useApi().delete(`/seller/products/${props.product.id}/stock`, { data: { ids } })
    await load()
    selected.value = []
    confirmOpen.value = false
    emit('changed')
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось удалить товар')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" :width="520" :bordered="false">
    <div class="ex-tabs">
      <button type="button" class="ex-tab" :class="{ on: tab === 'line' }" @click="tab = 'line'">Строки</button>
      <span class="ex-sep" />
      <button type="button" class="ex-tab" :class="{ on: tab === 'file' }" @click="tab = 'file'">Файлы</button>
    </div>

    <div class="ex-actions">
      <button type="button" class="ex-select-all" :class="{ on: allSelected }" @click="toggleAll">Выбрать все</button>

      <button v-if="tab === 'line'" type="button" class="icon-btn" :disabled="!selected.length" aria-label="Копировать выбранные" @click="copy(items.filter(i => selected.includes(i.id)).map(i => i.content).join('\n'))">
        <SellerCopyIcon />
      </button>
      <button type="button" class="icon-btn" :disabled="!selected.length" title="Выгрузить без удаления из магазина" aria-label="Выгрузить без удаления из магазина" @click="exportItems(selected, false)">
        <SellerDownloadIcon />
      </button>
      <button type="button" class="icon-btn" :disabled="!selected.length" title="Выгрузить с удалением из магазина" aria-label="Выгрузить с удалением из магазина" @click="exportItems(selected, true)">
        <SellerDownloadIcon with-delete />
      </button>
      <button type="button" class="icon-btn danger" :disabled="!selected.length" aria-label="Удалить выбранные" @click="confirmOpen = true">
        <SellerTrashIcon />
      </button>
    </div>

    <p v-if="notice" class="ex-notice">{{ notice }}</p>
    <p v-if="error" class="ex-error">{{ error }}</p>

    <div class="ex-table">
      <div class="ex-thead">
        <span>{{ tab === 'line' ? 'Загруженные строки' : 'Загруженные файлы' }}</span>
        <span>Управление</span>
      </div>

      <p v-if="loading" class="ex-empty">Загрузка…</p>
      <p v-else-if="!items.length" class="ex-empty">
        {{ tab === 'line' ? 'Строк на складе нет.' : 'Файлов на складе нет.' }}
      </p>

      <div v-for="item in items" :key="item.id" class="ex-row">
        <BaseCheckbox v-model="selected" :value="item.id" aria-label="Выбрать товар" />

        <span v-if="item.type === 'line'" class="ex-line">{{ item.content }}</span>
        <span v-else class="ex-file"><SellerFileIcon :name="item.fileName" />{{ item.fileName }}</span>

        <div class="ex-row-actions">
          <button v-if="item.type === 'line'" type="button" class="icon-btn" aria-label="Копировать строку" @click="copy(item.content)">
            <SellerCopyIcon />
          </button>
          <template v-else>
            <button type="button" class="icon-btn" title="Выгрузить без удаления" aria-label="Выгрузить без удаления" @click="exportItems([item.id], false)">
              <SellerDownloadIcon />
            </button>
            <button type="button" class="icon-btn" title="Выгрузить с удалением" aria-label="Выгрузить с удалением" @click="exportItems([item.id], true)">
              <SellerDownloadIcon with-delete />
            </button>
          </template>
          <button type="button" class="icon-btn danger" aria-label="Удалить" @click="remove([item.id])">
            <SellerTrashIcon />
          </button>
        </div>
      </div>
    </div>

    <PopupModal v-model:open="confirmOpen" :width="440">
      <p class="confirm-text">Вы уверены, что хотите удалить выбранный(е) товар(ы)?</p>
      <div class="confirm-btns">
        <button type="button" class="btn-ghost" @click="confirmOpen = false">Нет</button>
        <button type="button" class="btn-dark" :disabled="busy" @click="remove(selected)">Да</button>
      </div>
    </PopupModal>
  </PopupModal>
</template>

<style scoped>
.ex-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 24px;
}
.ex-tab {
  border: none;
  background: none;
  font-size: 25px;
  font-weight: 800;
  color: var(--color-muted, rgba(37, 39, 41, 0.25));
  cursor: pointer;
  transition: color 0.2s ease;
}
.ex-tab.on {
  color: var(--color-ink, #252729);
}
.ex-sep {
  width: 1px;
  height: 26px;
  background: var(--color-line, rgba(37, 39, 41, 0.18));
}

.ex-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.ex-select-all {
  padding: 9px 16px;
  border: none;
  border-radius: 12px;
  background: var(--color-surface, #fff);
  font-size: 13px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  cursor: pointer;
}
.ex-select-all.on {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}

.ex-notice {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-success, #04bd6c);
}
.ex-error {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--color-danger-alt, #ff3a3a);
}

.ex-table {
  max-height: 300px;
  overflow-y: auto;
  border-radius: 18px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.04));
  padding: 6px 16px 12px;
}
.ex-thead {
  display: flex;
  justify-content: space-between;
  padding: 10px 4px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.ex-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.06));
}
.ex-row:last-child {
  border-bottom: none;
}
.ex-line {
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
.ex-file {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  min-width: 0;
}
.ex-row-actions {
  display: inline-flex;
  gap: 6px;
}
.ex-empty {
  padding: 16px 4px;
  font-size: 14px;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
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
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: border-color 0.2s ease, opacity 0.2s ease;
}
.icon-btn:hover:not(:disabled) {
  border-color: var(--color-ink, #252729);
}
.icon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.icon-btn.danger {
  border-color: rgba(255, 58, 58, 0.24);
  color: var(--color-danger-alt, #ff3a3a);
}
.icon-btn.danger:hover:not(:disabled) {
  border-color: var(--color-danger-alt, #ff3a3a);
}

.confirm-text {
  margin: 0 0 26px;
  font-size: 19px;
  font-weight: 600;
  text-align: center;
}
.confirm-btns {
  display: flex;
  justify-content: center;
  gap: 18px;
}
.btn-ghost,
.btn-dark {
  min-width: 88px;
  padding: 13px 22px;
  border: none;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.btn-ghost {
  background: var(--color-surface-2, rgba(37, 39, 41, 0.08));
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.btn-dark {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
</style>
