<script setup lang="ts">
import type { ProductListItem, ProductPage } from '~/types/domain'

const props = defineProps<{ sellerId: string; sellerName?: string }>()
const emit = defineEmits<{ close: []; changed: [] }>()

const open = ref(true)
watch(open, (v) => !v && emit('close'))

const { ensureLoaded, pathOf } = useCategoryTitles()

const { data: page, refresh, pending } = await useAsyncData(
  `admin-seller-products-${props.sellerId}`,
  () => useApi().get<ProductPage>(`/admin/sellers/${props.sellerId}/products`).then((r) => r.data),
  { server: false, default: () => null },
)
const items = computed(() => page.value?.items ?? [])

onMounted(ensureLoaded)

const productModalId = ref<string | null>(null)
const productStartEditing = ref(false)
const deleteId = ref<string | null>(null)

function openProduct(id: string, startEditing = false) {
  productStartEditing.value = startEditing
  productModalId.value = id
}

async function onProductChanged() {
  await refresh()
  emit('changed')
}

async function confirmDelete(reason: string) {
  const id = deleteId.value
  if (!id) return
  await useApi().delete(`/admin/products/${id}`, { data: { reason } })
  deleteId.value = null
  await refresh()
  emit('changed')
}

const displayId = (id: string) => id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase()
const money = (n?: number) => `$${(n ?? 0).toFixed(2).replace('.', ',')}`
function catLabel(p: ProductListItem) {
  return [pathOf(p.category), p.subcategory ? pathOf(p.subcategory) : ''].filter(Boolean).join(' | ')
}
</script>

<template>
  <PopupModal v-model:open="open" :width="760" :bordered="false">
    <header class="sc-head">
      <h2 class="sc-title">Товары продавца</h2>
      <span v-if="sellerName" class="sc-seller">{{ sellerName }}</span>
    </header>

    <p v-if="pending" class="sc-empty">Загрузка…</p>

    <template v-else-if="items.length">
      <div class="sc-table">
        <div class="sc-row sc-row--head">
          <span>Название</span>
          <span>ID</span>
          <span>Категория</span>
          <span>Цена</span>
          <span>Кол-во</span>
          <span class="sc-ctrl-h">Управление</span>
        </div>

        <button v-for="p in items" :key="p.id" type="button" class="sc-row" @click="openProduct(p.id)">
          <span class="sc-product">
            <img :src="p.iconUrl || '/img/logos/facebook.svg'" alt="" @error="($event.target as HTMLImageElement).src = '/img/logos/facebook.svg'">
            <span class="sc-name">{{ p.title }}</span>
          </span>
          <span class="sc-cell">{{ displayId(p.id) }}</span>
          <span class="sc-cell">{{ catLabel(p) || '—' }}</span>
          <span class="sc-cell sc-price">{{ money(p.price?.amount) }}</span>
          <span class="sc-cell">{{ p.stock ?? 0 }} шт.</span>
          <span class="sc-actions" @click.stop>
            <button type="button" class="sc-btn" aria-label="Редактировать" @click="openProduct(p.id, true)">
              <SellerPencil />
            </button>
            <button type="button" class="sc-btn" aria-label="Подробнее" @click="openProduct(p.id)">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-5M12 8h.01" /></svg>
            </button>
            <button type="button" class="sc-btn sc-btn--danger" aria-label="Удалить" @click="deleteId = p.id">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6M14 11v6" /></svg>
            </button>
          </span>
        </button>
      </div>
    </template>

    <p v-else class="sc-empty">У продавца нет товаров.</p>

    <AdminProductModal
      v-if="productModalId"
      :product-id="productModalId"
      :start-editing="productStartEditing"
      @close="productModalId = null"
      @changed="onProductChanged"
    />

    <AdminReasonModal
      :open="!!deleteId"
      title="Удаление товара"
      placeholder="Введите причину удаления"
      submit-label="Отправить"
      @confirm="confirmDelete"
      @close="deleteId = null"
    />
  </PopupModal>
</template>

<style scoped>
.sc-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 20px; }
.sc-title { font-size: 22px; font-weight: 700; }
.sc-seller { font-size: 14px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); font-weight: 600; }

.sc-table { display: flex; flex-direction: column; gap: 8px; }
.sc-row {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) 84px minmax(90px, 1.2fr) 78px 74px 120px;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 14px;
  background: var(--color-surface, #fff);
  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.05);
  text-align: left;
  cursor: pointer;
}
.sc-row--head {
  background: transparent;
  box-shadow: none;
  padding: 0 16px 4px;
  cursor: default;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.sc-ctrl-h { text-align: left; }

.sc-product { display: flex; align-items: center; gap: 12px; min-width: 0; }
.sc-product img { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; flex: none; }
.sc-name { font-size: 14px; font-weight: 700; color: var(--color-ink, #252729); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-cell { font-size: 13px; font-weight: 600; color: var(--color-ink, #252729); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-price { font-weight: 700; }

.sc-actions { display: inline-flex; align-items: center; gap: 6px; }
.sc-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 30px; height: 30px; border-radius: 9px;
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.14));
  background: var(--color-surface, #fff); color: var(--color-muted, rgba(37, 39, 41, 0.55));
  cursor: pointer; transition: color 0.15s ease, border-color 0.15s ease;
}
.sc-btn:hover { color: var(--color-ink, #252729); border-color: var(--color-ink, #252729); }
.sc-btn--danger:hover { color: #ff3a3a; border-color: #ff3a3a; }

.sc-empty { padding: 40px 0; text-align: center; color: var(--color-muted, rgba(37, 39, 41, 0.5)); }

@media (max-width: 720px) {
  .sc-row { grid-template-columns: 1fr auto; }
  .sc-row--head { display: none; }
  .sc-cell:not(.sc-price) { display: none; }
}
</style>
