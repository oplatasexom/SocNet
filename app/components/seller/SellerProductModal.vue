<script setup lang="ts">
import type { ProductDetail, SellerProductInput } from '~/types/domain'

const props = defineProps<{ productId: string; startEditing?: boolean }>()
const emit = defineEmits<{ close: []; changed: [] }>()

const open = ref(true)
const product = ref<ProductDetail | null>(null)
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})

const { ensureLoaded, pathOf } = useCategoryTitles()
const header = computed(() => pathOf(product.value?.category, product.value?.subcategory))

const uploadOpen = ref(false)
const exportOpen = ref(false)

const editing = ref<Set<string>>(new Set())
const draft = ref<Partial<SellerProductInput>>({})

const isAuto = computed(() => product.value?.deliveryMode === 'auto')
const dirty = computed(() => Object.keys(draft.value).length > 0)
const commission = computed(() => product.value?.commissionPercent ?? DEFAULT_COMMISSION_PERCENT)

// Shop price follows the seller price live while editing
const shopPrice = computed(() =>
  draft.value.sellerPrice != null
    ? toShopPrice(draft.value.sellerPrice, commission.value)
    : (product.value?.price?.amount ?? 0),
)

watch(open, (v) => !v && emit('close'))

async function load() {
  loading.value = true
  try {
    product.value = await useApi().get<ProductDetail>(`/seller/products/${props.productId}`).then((r) => r.data)
    if (props.startEditing) edit('title')
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось загрузить товар')
  } finally {
    loading.value = false
  }
}
onMounted(() => {
  load()
  ensureLoaded()
})

function edit(field: string) {
  editing.value = new Set(editing.value).add(field)
  const p = product.value
  if (!p) return
  const seed: Partial<SellerProductInput> = {
    title: p.title,
    description: p.description ?? '',
    sellerPrice: p.sellerPrice?.amount ?? 0,
    warrantyHours: p.warrantyHours ?? 24,
    deliveryTimeHours: p.deliveryTimeHours ?? 3,
    quantity: p.stock ?? 0,
    deliveryMode: p.deliveryMode ?? 'manual',
  }
  const key = field as keyof SellerProductInput
  if (draft.value[key] == null) draft.value = { ...draft.value, [key]: seed[key] }
}

function cancel() {
  editing.value = new Set()
  draft.value = {}
  fieldErrors.value = {}
  error.value = ''
}

async function save() {
  if (!dirty.value || saving.value) return
  saving.value = true
  error.value = ''
  fieldErrors.value = {}
  try {
    product.value = await useApi()
      .patch<ProductDetail>(`/seller/products/${props.productId}`, { ...draft.value })
      .then((r) => r.data)
    cancel()
    emit('changed')
  } catch (e) {
    fieldErrors.value = errorFields(e)
    error.value = errorMessage(e, 'Не удалось сохранить изменения')
  } finally {
    saving.value = false
  }
}

const money = (n?: number) => `$${(n ?? 0).toFixed(2)}`
</script>

<template>
  <PopupModal v-model:open="open" :width="520" :bordered="false">
    <p v-if="loading" class="pm-loading">Загрузка…</p>

    <template v-else-if="product">
      <header class="pm-head">
        <h2 class="pm-title">{{ header }}</h2>
      </header>

      <div class="pm-product">
        <img class="pm-icon" :src="product.iconUrl || '/img/logos/facebook.svg'" alt="">
        <div class="pm-name-wrap">
          <div class="pm-name-row">
            <input v-if="editing.has('title')" v-model="draft.title" class="pm-inline-input" type="text">
            <span v-else class="pm-name">{{ product.title }}</span>
            <button v-if="!editing.has('title')" type="button" class="pm-pencil" aria-label="Изменить название" @click="edit('title')">
              <SellerPencil />
            </button>
          </div>
          <span class="pm-seller">Продавец: {{ product.sellerName }}</span>
        </div>
      </div>
      <p v-if="fieldErrors.title" class="pm-field-error">{{ fieldErrors.title }}</p>

      <!-- Описание товара -->
      <div class="pm-block">
        <div class="pm-row">
          <span class="pm-label">Описание товара:</span>
          <button v-if="!editing.has('description')" type="button" class="pm-pencil" aria-label="Изменить описание" @click="edit('description')">
            <SellerPencil />
          </button>
        </div>
        <textarea v-if="editing.has('description')" v-model="draft.description" class="pm-textarea" rows="3" />
        <p v-else class="pm-desc">{{ product.description }}</p>
      </div>

      <dl class="pm-list">
        <div class="pm-item">
          <dt>Минимальный заказ:</dt>
          <dd>{{ product.minOrder }} шт.</dd>
        </div>

        <div class="pm-item">
          <dt>Количество товара:</dt>
          <dd>
            <template v-if="editing.has('quantity')">
              <input v-model.number="draft.quantity" class="pm-inline-input sm" type="number" min="0"> шт.
            </template>
            <template v-else>
              {{ product.stock ?? 0 }} шт.
              <!-- Auto stock is the uploaded goods count, so it is not editable here. -->
              <button v-if="!isAuto" type="button" class="pm-pencil" aria-label="Изменить количество" @click="edit('quantity')">
                <SellerPencil />
              </button>
            </template>
          </dd>
        </div>

        <div class="pm-item">
          <dt>Брак товара:</dt>
          <dd>{{ product.defectRate }}%</dd>
        </div>

        <div class="pm-item">
          <dt>Способ выдачи:</dt>
          <dd>
            <select v-if="editing.has('deliveryMode')" v-model="draft.deliveryMode" class="pm-inline-input pm-select">
              <option value="manual">Ручная выдача</option>
              <option value="auto">Автоматический</option>
            </select>
            <template v-else>
              {{ product.deliveryMethod }}
              <button type="button" class="pm-pencil" aria-label="Изменить способ выдачи" @click="edit('deliveryMode')">
                <SellerPencil />
              </button>
            </template>
          </dd>
        </div>

        <div class="pm-item">
          <dt>Гарантия после покупки:</dt>
          <dd>
            <template v-if="editing.has('warrantyHours')">
              <SellerDurationInput v-model="draft.warrantyHours" />
            </template>
            <template v-else>
              {{ product.warranty }}
              <button type="button" class="pm-pencil" aria-label="Изменить гарантию" @click="edit('warrantyHours')">
                <SellerPencil />
              </button>
            </template>
          </dd>
        </div>
        <p v-if="fieldErrors.warrantyHours" class="pm-field-error">{{ fieldErrors.warrantyHours }}</p>

        <div v-if="!isAuto" class="pm-item">
          <dt>Время доставки:</dt>
          <dd>
            <template v-if="editing.has('deliveryTimeHours')">
              <SellerDurationInput v-model="draft.deliveryTimeHours" />
            </template>
            <template v-else>
              {{ product.deliveryTime }}
              <button type="button" class="pm-pencil" aria-label="Изменить время доставки" @click="edit('deliveryTimeHours')">
                <SellerPencil />
              </button>
            </template>
          </dd>
        </div>
        <p v-if="fieldErrors.deliveryTimeHours" class="pm-field-error">{{ fieldErrors.deliveryTimeHours }}</p>

        <div class="pm-item">
          <dt>Число продаж:</dt>
          <dd>{{ product.soldCount }} шт.</dd>
        </div>

        <div class="pm-item">
          <dt>Цена:</dt>
          <dd>
            <template v-if="editing.has('sellerPrice')">
              <span class="pm-cur">$</span>
              <input v-model.number="draft.sellerPrice" class="pm-inline-input sm" type="number" min="0" step="0.01">
              <span class="pm-hint">в магазине: {{ money(shopPrice) }} (комиссия {{ commission }}%)</span>
            </template>
            <template v-else>
              {{ money(product.price?.amount) }}
              <button type="button" class="pm-pencil" aria-label="Изменить цену" @click="edit('sellerPrice')">
                <SellerPencil />
              </button>
            </template>
          </dd>
        </div>
        <p v-if="fieldErrors.sellerPrice" class="pm-field-error">{{ fieldErrors.sellerPrice }}</p>
      </dl>

      <p v-if="error" class="pm-error">{{ error }}</p>

      <div v-if="dirty" class="pm-actions">
        <button type="button" class="btn-ghost" @click="cancel">Отмена</button>
        <button type="button" class="btn-dark" :disabled="saving" @click="save">
          {{ saving ? 'Сохраняем…' : 'Сохранить' }}
        </button>
      </div>
      <div v-else-if="isAuto" class="pm-actions start">
        <button type="button" class="btn-dark" @click="uploadOpen = true">Загрузить товар</button>
        <button type="button" class="btn-light" @click="exportOpen = true">Выгрузить товар</button>
      </div>

      <SellerStockUploadModal v-model:open="uploadOpen" :product="product" @changed="emit('changed'); load()" />
      <SellerStockExportModal v-model:open="exportOpen" :product="product" @changed="emit('changed'); load()" />
    </template>
  </PopupModal>
</template>

<style scoped>
.pm-loading {
  padding: 30px 0;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.pm-head {
  margin-bottom: 22px;
}
.pm-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.pm-product {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
}
.pm-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  flex: none;
  object-fit: contain;
}
.pm-name-wrap {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.pm-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pm-name {
  font-size: 17px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.pm-seller {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}

.pm-block {
  margin-bottom: 16px;
}
.pm-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pm-label,
.pm-list dt {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.pm-desc {
  margin: 6px 0 0;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.04));
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--color-ink, #252729);
  word-break: break-word;
}

.pm-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0 0 22px;
}
.pm-item {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pm-list dd {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.pm-cur {
  font-weight: 700;
}
.pm-hint {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}

.pm-pencil {
  display: inline-flex;
  padding: 2px;
  border: none;
  background: none;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  cursor: pointer;
  transition: color 0.2s ease;
}
.pm-pencil:hover {
  color: var(--color-ink, #252729);
}

.pm-inline-input {
  min-width: 0;
  padding: 7px 12px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 12px;
  background: var(--color-surface, #fff);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
}
.pm-inline-input.sm {
  width: 92px;
}
.pm-select {
  width: auto;
  min-width: 160px;
  padding-right: 10px;
  cursor: pointer;
}
.pm-textarea {
  width: 100%;
  margin-top: 6px;
  padding: 12px 14px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 14px;
  background: var(--color-surface, #fff);
  font: inherit;
  font-size: 13px;
  color: var(--color-ink, #252729);
  resize: vertical;
}

.pm-field-error,
.pm-error {
  margin: 4px 0 8px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-danger-alt, #ff3a3a);
}

.pm-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}
.pm-actions.start {
  justify-content: flex-start;
}
.btn-ghost,
.btn-dark,
.btn-light {
  padding: 13px 24px;
  border: none;
  border-radius: 16px;
  font-size: 15px;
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
.btn-light {
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
}
.btn-light:hover {
  background: var(--color-line, rgba(37, 39, 41, 0.12));
}
</style>
