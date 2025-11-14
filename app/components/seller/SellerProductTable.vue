<script setup lang="ts">
import type { ProductListItem } from '~/types/domain'
import { PRODUCT_STATUS } from '~/utils/status'

const props = defineProps<{ products: ProductListItem[] }>()
const emit = defineEmits<{ changed: [] }>()

const selected = ref<string[]>([])
const confirmOpen = ref(false)
const detailId = ref<string | null>(null)
const detailEditing = ref(false)
const deleting = ref(false)
const error = ref('')

watch(() => props.products, (list) => {
  const ids = new Set(list.map((p) => p.id))
  selected.value = selected.value.filter((id) => ids.has(id))
})

const allSelected = computed(() => props.products.length > 0 && selected.value.length === props.products.length)

function toggleAll() {
  selected.value = allSelected.value ? [] : props.products.map((p) => p.id)
}

function openDetail(id: string, editing = false) {
  detailId.value = id
  detailEditing.value = editing
}

function askDelete(ids: string[]) {
  selected.value = ids
  error.value = ''
  confirmOpen.value = true
}

async function confirmDelete() {
  if (!selected.value.length || deleting.value) return
  deleting.value = true
  error.value = ''
  try {
    await useApi().post('/seller/products/bulk-delete', { ids: selected.value })
    selected.value = []
    confirmOpen.value = false
    emit('changed')
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось удалить товар')
  } finally {
    deleting.value = false
  }
}

const money = (n?: number) => `$${(n ?? 0).toFixed(2).replace(/\.00$/, '')}`
</script>

<template>
  <div class="tbl-wrap">
    <div class="tbl-actions">
      <button type="button" class="tbl-select-all" :class="{ on: allSelected }" @click="toggleAll">
        Выбрать все
      </button>
      <button
        type="button"
        class="icon-btn danger"
        :disabled="!selected.length"
        aria-label="Удалить выбранные товары"
        @click="askDelete(selected)"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>
      </button>
    </div>

    <div class="tbl-scroll">
      <table class="tbl">
        <thead>
          <tr>
            <th class="col-check"></th>
            <th class="col-name">Название</th>
            <th>Статус</th>
            <th>Способ выдачи</th>
            <th>Количество</th>
            <th>Стоимость</th>
            <th>Управление</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in products" :key="p.id">
            <td class="col-check">
              <BaseCheckbox v-model="selected" :value="p.id" :aria-label="`Выбрать ${p.title}`" />
            </td>

            <td class="col-name">
              <div class="prod">
                <img class="prod-icon" :src="p.iconUrl || '/img/logos/facebook.svg'" alt="">
                <div class="prod-text">
                  <span class="prod-id">ID:{{ p.id }}</span>
                  <span class="prod-title">{{ p.title }}</span>
                </div>
              </div>
            </td>

            <td><StatusBadge :meta="PRODUCT_STATUS[p.status]" size="sm" /></td>
            <td class="muted">{{ p.deliveryMode === 'auto' ? 'Автоматический' : 'Ручная выдача' }}</td>
            <td class="muted">{{ p.stock ?? 0 }} шт.</td>
            <td class="muted">{{ money(p.price?.amount) }}</td>

            <td>
              <div class="row-actions">
                <button type="button" class="icon-btn" aria-label="Информация о товаре" @click="openDetail(p.id)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
                </button>
                <button type="button" class="icon-btn" aria-label="Редактировать товар" @click="openDetail(p.id, true)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                </button>
                <button type="button" class="icon-btn danger" aria-label="Удалить товар" @click="askDelete([p.id])">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="!products.length" class="tbl-empty">В этой подкатегории пока нет товаров.</p>
    </div>

    <PopupModal v-model:open="confirmOpen" width="460">
      <p class="confirm-text">Вы уверены, что хотите удалить выбранный(е) товар(ы)?</p>
      <p v-if="error" class="confirm-error">{{ error }}</p>
      <div class="confirm-btns">
        <button type="button" class="btn-ghost" @click="confirmOpen = false">Нет</button>
        <button type="button" class="btn-dark" :disabled="deleting" @click="confirmDelete">
          {{ deleting ? 'Удаляем…' : 'Да' }}
        </button>
      </div>
    </PopupModal>

    <SellerProductModal
      v-if="detailId"
      :product-id="detailId"
      :start-editing="detailEditing"
      @close="detailId = null"
      @changed="emit('changed')"
    />
  </div>
</template>

<style scoped>
.tbl-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.tbl-select-all {
  padding: 10px 18px;
  border: none;
  border-radius: 14px;
  background: var(--color-surface, #fff);
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
.tbl-select-all.on {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.08));
  border-radius: 10px;
  background: var(--color-surface, #fff);
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;
}
.icon-btn svg {
  width: 15px;
  height: 15px;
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

/* Table */
.tbl-scroll {
  overflow-x: auto;
  border-radius: 24px;
  background: var(--color-surface, #fff);
  padding: 8px 20px 14px;
}
.tbl {
  width: 100%;
  border-collapse: collapse;
  min-width: 860px;
}
.tbl th {
  padding: 14px 12px;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  text-align: center;
  white-space: nowrap;
}
.tbl td {
  padding: 12px;
  text-align: center;
  border-top: 1px solid var(--color-line, rgba(37, 39, 41, 0.06));
  font-size: 14px;
  font-weight: 700;
  color: var(--color-ink, #252729);
  vertical-align: middle;
}
.tbl td.muted {
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
.col-check {
  width: 44px;
}
.col-name {
  text-align: left;
}

.prod {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
}
.prod-icon {
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 8px;
  object-fit: contain;
}
.prod-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.prod-id {
  font-size: 10px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.prod-title {
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
}
.row-actions {
  display: inline-flex;
  gap: 8px;
}
.tbl-empty {
  padding: 24px 12px;
  font-size: 16px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}

/* Confirm dialog */
.confirm-text {
  margin: 0 0 28px;
  font-size: 21px;
  font-weight: 600;
  text-align: center;
  color: var(--color-ink, #252729);
}
.confirm-error {
  margin: -16px 0 20px;
  font-size: 14px;
  text-align: center;
  color: var(--color-danger-alt, #ff3a3a);
}
.confirm-btns {
  display: flex;
  justify-content: center;
  gap: 20px;
}
.btn-ghost,
.btn-dark {
  min-width: 92px;
  padding: 14px 22px;
  border: none;
  border-radius: 18px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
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
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
