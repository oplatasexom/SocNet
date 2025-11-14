<script setup lang="ts">
import type { Category, ProductDetail, SellerProductInput } from '~/types/domain'

const props = defineProps<{ productId: string; createdAt?: string }>()
const emit = defineEmits<{
  close: []
  changed: []
  approve: [id: string]
  reject: [id: string]
}>()

const open = ref(true)
const product = ref<ProductDetail | null>(null)
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})

const { tree, ensureLoaded, pathOf } = useCategoryTitles()
const header = computed(() => pathOf(product.value?.category, product.value?.subcategory))

const editing = ref<Set<string>>(new Set())
const draft = ref<Partial<SellerProductInput>>({})

const isAuto = computed(() => (draft.value.deliveryMode ?? product.value?.deliveryMode) === 'auto')
const dirty = computed(() => Object.keys(draft.value).length > 0)
const commission = computed(() => product.value?.commissionPercent ?? DEFAULT_COMMISSION_PERCENT)

const shopPrice = computed(() =>
  draft.value.sellerPrice != null
    ? toShopPrice(draft.value.sellerPrice, commission.value)
    : (product.value?.price?.amount ?? 0),
)

const categoryOptions = computed<Category[]>(() => tree.value)
const subcategoryOptions = computed<Category[]>(
  () => tree.value.find((c) => c.id === draft.value.categoryId)?.children ?? [],
)

watch(open, (v) => !v && emit('close'))

async function load() {
  loading.value = true
  try {
    product.value = await useApi().get<ProductDetail>(`/admin/moderation/${props.productId}`).then((r) => r.data)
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

function currentCategoryId() {
  return tree.value.find((c) => c.slug === product.value?.category)?.id
}
function currentSubcategoryId() {
  const cat = tree.value.find((c) => c.slug === product.value?.category)
  return cat?.children?.find((x) => x.slug === product.value?.subcategory)?.id
}

function edit(field: string) {
  editing.value = new Set(editing.value).add(field)
  const p = product.value
  if (!p) return
  const seed: Partial<SellerProductInput> = {
    title: p.title,
    description: p.description ?? '',
    categoryId: currentCategoryId(),
    subcategoryId: currentSubcategoryId(),
    sellerPrice: p.sellerPrice?.amount ?? 0,
    warrantyHours: p.warrantyHours ?? 24,
    deliveryTimeHours: p.deliveryTimeHours ?? 3,
    deliveryMode: p.deliveryMode ?? 'manual',
  }
  const key = field as keyof SellerProductInput
  if (draft.value[key] == null) draft.value = { ...draft.value, [key]: seed[key] }
}

function onCategoryChange() {
  const cat = tree.value.find((c) => c.id === draft.value.categoryId)
  draft.value = { ...draft.value, subcategoryId: cat?.children?.[0]?.id }
  editing.value = new Set(editing.value).add('subcategoryId')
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
      .patch<ProductDetail>(`/admin/moderation/${props.productId}`, { ...draft.value })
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
function fmtDate(iso?: string) {
  if (!iso) return '—'
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
</script>

<template>
  <PopupModal v-model:open="open" :width="540" :bordered="false">
    <p v-if="loading" class="pm-loading">Загрузка…</p>

    <template v-else-if="product">
      <div class="pm-product">
        <img class="pm-icon" :src="product.iconUrl || '/img/logos/facebook.svg'" alt="" @error="($event.target as HTMLImageElement).src = '/img/logos/facebook.svg'">
        <div class="pm-name-wrap">
          <div class="pm-name-row">
            <input v-if="editing.has('title')" v-model="draft.title" class="pm-inline-input" type="text">
            <span v-else class="pm-name">{{ product.title }}</span>
            <button v-if="!editing.has('title')" type="button" class="pm-pencil" aria-label="Изменить название" @click="edit('title')">
              <SellerPencil />
            </button>
          </div>
          <span class="pm-seller">{{ header }}</span>
        </div>
      </div>
      <p v-if="fieldErrors.title" class="pm-field-error">{{ fieldErrors.title }}</p>

      <dl class="pm-list">
        <!-- Категория -->
        <div class="pm-item">
          <dt>Категория:</dt>
          <dd>
            <select v-if="editing.has('categoryId')" v-model="draft.categoryId" class="pm-inline-input pm-select" @change="onCategoryChange">
              <option v-for="c in categoryOptions" :key="c.id" :value="c.id">{{ c.title }}</option>
            </select>
            <template v-else>
              {{ product.category ? pathOf(product.category) : '—' }}
              <button type="button" class="pm-pencil" aria-label="Изменить категорию" @click="edit('categoryId')">
                <SellerPencil />
              </button>
            </template>
          </dd>
        </div>
        <p v-if="fieldErrors.categoryId" class="pm-field-error">{{ fieldErrors.categoryId }}</p>

        <!-- Подкатегория -->
        <div class="pm-item">
          <dt>Подкатегория:</dt>
          <dd>
            <select v-if="editing.has('subcategoryId')" v-model="draft.subcategoryId" class="pm-inline-input pm-select">
              <option v-for="c in subcategoryOptions" :key="c.id" :value="c.id">{{ c.title }}</option>
            </select>
            <template v-else>
              {{ product.subcategory ? pathOf(product.subcategory) : '—' }}
              <button type="button" class="pm-pencil" aria-label="Изменить подкатегорию" @click="edit('subcategoryId')">
                <SellerPencil />
              </button>
            </template>
          </dd>
        </div>
        <p v-if="fieldErrors.subcategoryId" class="pm-field-error">{{ fieldErrors.subcategoryId }}</p>
      </dl>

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

        <div class="pm-item">
          <dt>Дата создания:</dt>
          <dd>{{ fmtDate(createdAt) }}</dd>
        </div>
      </dl>

      <p v-if="error" class="pm-error">{{ error }}</p>

      <!-- Dirty: save/cancel. Clean: the moderation decision -->
      <div v-if="dirty" class="pm-actions">
        <button type="button" class="btn-ghost" @click="cancel">Отмена</button>
        <button type="button" class="btn-dark" :disabled="saving" @click="save">
          {{ saving ? 'Сохраняем…' : 'Сохранить' }}
        </button>
      </div>
      <div v-else class="pm-actions">
        <button type="button" class="btn-reject" @click="emit('reject', product.id)">Отклонить</button>
        <button type="button" class="btn-approve" @click="emit('approve', product.id)">Одобрить</button>
      </div>
    </template>
  </PopupModal>
</template>

<style scoped>
.pm-loading { padding: 30px 0; text-align: center; color: var(--color-muted, rgba(37, 39, 41, 0.5)); }

.pm-product { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
.pm-icon { width: 44px; height: 44px; border-radius: 50%; flex: none; object-fit: cover; }
.pm-name-wrap { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.pm-name-row { display: flex; align-items: center; gap: 8px; }
.pm-name { font-size: 18px; font-weight: 700; color: var(--color-ink, #252729); }
.pm-seller { font-size: 13px; font-weight: 500; color: var(--color-muted, rgba(37, 39, 41, 0.5)); }

.pm-block { margin-bottom: 16px; }
.pm-row { display: flex; align-items: center; gap: 8px; }
.pm-label,
.pm-list dt { font-size: 13px; font-weight: 500; color: var(--color-muted, rgba(37, 39, 41, 0.45)); }
.pm-desc {
  margin: 6px 0 0; padding: 12px 14px; border-radius: 14px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.04));
  font-size: 13px; font-weight: 500; line-height: 1.5; color: var(--color-ink, #252729); word-break: break-word;
}

.pm-list { display: flex; flex-direction: column; gap: 10px; margin: 0 0 16px; }
.pm-item { display: flex; align-items: center; gap: 10px; }
.pm-list dd {
  display: flex; align-items: center; gap: 8px; margin: 0;
  font-size: 14px; font-weight: 700; color: var(--color-ink, #252729);
}
.pm-cur { font-weight: 700; }
.pm-hint { font-size: 12px; font-weight: 500; color: var(--color-muted, rgba(37, 39, 41, 0.45)); }

.pm-pencil {
  display: inline-flex; padding: 2px; border: none; background: none;
  color: var(--color-muted, rgba(37, 39, 41, 0.4)); cursor: pointer; transition: color 0.2s ease;
}
.pm-pencil:hover { color: var(--color-ink, #252729); }

.pm-inline-input {
  min-width: 0; padding: 7px 12px; border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 12px; background: var(--color-surface, #fff);
  font: inherit; font-size: 14px; font-weight: 600; color: var(--color-ink, #252729);
}
.pm-inline-input.sm { width: 92px; }
.pm-select { width: auto; min-width: 160px; padding-right: 10px; cursor: pointer; }
.pm-textarea {
  width: 100%; margin-top: 6px; padding: 12px 14px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14)); border-radius: 14px;
  background: var(--color-surface, #fff); font: inherit; font-size: 13px; color: var(--color-ink, #252729); resize: vertical;
}

.pm-field-error, .pm-error { margin: 4px 0 8px; font-size: 12px; font-weight: 500; color: #ff3a3a; }

.pm-actions { display: flex; justify-content: center; gap: 16px; margin-top: 6px; }
.btn-ghost, .btn-dark, .btn-reject, .btn-approve {
  padding: 13px 30px; border: none; border-radius: 999px;
  font-size: 15px; font-weight: 600; cursor: pointer; transition: background 0.2s ease, color 0.2s ease, opacity 0.2s ease;
}
.btn-ghost { background: var(--color-surface-2, rgba(37, 39, 41, 0.08)); color: var(--color-muted, rgba(37, 39, 41, 0.4)); }
.btn-ghost:hover { color: var(--color-ink, #252729); }
.btn-dark { background: var(--color-ink, #252729); color: var(--color-surface, #fff); }
.btn-dark:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-reject { background: #ff3a3a; color: #fff; }
.btn-reject:hover { opacity: 0.9; }
.btn-approve { background: #04bd6c; color: #fff; }
.btn-approve:hover { opacity: 0.9; }
</style>
