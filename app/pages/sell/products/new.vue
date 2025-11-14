<script setup lang="ts">
import type { Category, ProductDetail, SellerProductInput } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const router = useRouter()
const localePath = useLocalePath()
const seller = useSellerStore()

const { data: categories } = await useAsyncData(
  'categories-for-new-product',
  () => useCatalogApi().categories(),
  { server: false, default: () => [] as Category[] },
)

const form = reactive<{
  title: string
  categoryId: string
  subcategoryId: string
  description: string
  warrantyHours: number | undefined
  sellerPrice: number | null
  deliveryMode: 'auto' | 'manual'
  deliveryTimeHours: number | undefined
  quantity: number | null
}>({
  title: '',
  categoryId: '',
  subcategoryId: '',
  description: '',
  warrantyHours: undefined,
  sellerPrice: null,
  deliveryMode: 'manual',
  deliveryTimeHours: undefined,
  quantity: null,
})

const category = computed(() => categories.value.find((c) => c.id === form.categoryId))
const subcategories = computed(() => category.value?.children ?? [])
const subcategory = computed(() => subcategories.value.find((c) => c.id === form.subcategoryId))

const rules = computed(() => ({
  minWarrantyHours: 12,
  maxDeliveryHours: 12,
  minQuantity: 1,
  commissionPercent: DEFAULT_COMMISSION_PERCENT,
  ...category.value?.rules,
  ...subcategory.value?.rules,
}))

watch(() => form.categoryId, () => (form.subcategoryId = ''))

const isAuto = computed(() => form.deliveryMode === 'auto')

const shopPrice = ref<number | null>(null)
let syncing = false

watch(() => form.sellerPrice, (v) => {
  if (syncing) return
  syncing = true
  shopPrice.value = v == null ? null : toShopPrice(v, rules.value.commissionPercent)
  nextTick(() => (syncing = false))
})
watch(shopPrice, (v) => {
  if (syncing) return
  syncing = true
  form.sellerPrice = v == null ? null : toSellerPrice(v, rules.value.commissionPercent)
  nextTick(() => (syncing = false))
})

watch(() => rules.value.commissionPercent, (c) => {
  if (form.sellerPrice != null) shopPrice.value = toShopPrice(form.sellerPrice, c)
})

const submitting = ref(false)
const serverError = ref('')
const fieldErrors = ref<Record<string, string>>({})

const errors = computed(() => {
  const e: Record<string, string> = {}
  if (!form.title.trim()) e.title = 'Введите название товара'
  if (!form.categoryId) e.categoryId = 'Выберите категорию товара'
  if (!form.subcategoryId) e.subcategoryId = 'Выберите подкатегорию товара'
  if (!form.warrantyHours || form.warrantyHours < rules.value.minWarrantyHours) {
    e.warrantyHours = `Минимальное время гарантии: ${formatDuration(rules.value.minWarrantyHours)}`
  }
  if (!form.sellerPrice || form.sellerPrice <= 0) e.sellerPrice = 'Укажите вашу цену'
  if (!isAuto.value) {
    if (!form.deliveryTimeHours || form.deliveryTimeHours > rules.value.maxDeliveryHours) {
      e.deliveryTimeHours = `Максимальное время выдачи: ${formatDuration(rules.value.maxDeliveryHours)}`
    }
    if (!form.quantity || form.quantity < rules.value.minQuantity) {
      e.quantity = `Минимальное кол-во товара: ${rules.value.minQuantity} шт.`
    }
  }
  return e
})

const touched = ref(false)
const showError = (k: string) => (touched.value && errors.value[k]) || fieldErrors.value[k]

async function submit() {
  touched.value = true
  serverError.value = ''
  fieldErrors.value = {}
  if (Object.keys(errors.value).length || submitting.value) return

  submitting.value = true
  try {
    const body: SellerProductInput = {
      title: form.title.trim(),
      categoryId: form.categoryId,
      subcategoryId: form.subcategoryId,
      description: form.description.trim() || undefined,
      warrantyHours: form.warrantyHours!,
      sellerPrice: form.sellerPrice!,
      deliveryMode: form.deliveryMode,
      // Auto listings take their stock from uploaded goods, not a number here.
      deliveryTimeHours: isAuto.value ? undefined : form.deliveryTimeHours,
      quantity: isAuto.value ? undefined : form.quantity!,
    }
    const { data } = await useApi().post<ProductDetail>('/seller/products', body)
    await seller.loadCategories()
    await router.push(localePath(`/sell/products?category=${data.category}&subcategory=${data.subcategory}`))
  } catch (e) {
    fieldErrors.value = errorFields(e)
    serverError.value = errorMessage(e, 'Не удалось отправить товар на модерацию')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="main">
    <NuxtLinkLocale to="/sell/products" class="back-link">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg>
      Назад
    </NuxtLinkLocale>

    <form class="np" @submit.prevent="submit">
      <div class="np-block">
        <label class="np-label" for="np-title">Название товара</label>
        <input id="np-title" v-model="form.title" class="np-input" type="text" placeholder="Введите название товара">
        <p v-if="showError('title')" class="np-err">{{ showError('title') }}</p>
      </div>

      <div class="np-cols">
        <div class="np-block">
          <label class="np-label" for="np-cat">Категория товара</label>
          <select id="np-cat" v-model="form.categoryId" class="np-input np-select" :class="{ empty: !form.categoryId }">
            <option value="" disabled>Выберите категорию товара</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.title }}</option>
          </select>
          <p v-if="showError('categoryId')" class="np-err">{{ showError('categoryId') }}</p>
        </div>

        <div class="np-block">
          <label class="np-label" for="np-sub">Подкатегория товара</label>
          <select
            id="np-sub"
            v-model="form.subcategoryId"
            class="np-input np-select"
            :class="{ empty: !form.subcategoryId }"
            :disabled="!form.categoryId"
          >
            <option value="" disabled>Выберите подкатегорию товара</option>
            <option v-for="s in subcategories" :key="s.id" :value="s.id">{{ s.title }}</option>
          </select>
          <p v-if="showError('subcategoryId')" class="np-err">{{ showError('subcategoryId') }}</p>
        </div>
      </div>

      <div class="np-block">
        <label class="np-label" for="np-desc">Описание товара</label>
        <textarea id="np-desc" v-model="form.description" class="np-input np-textarea" rows="2" placeholder="Напишите описание товара" />
      </div>

      <div class="np-row">
        <span class="np-row-label">Гарантия после покупки:</span>
        <SellerDurationInput v-model="form.warrantyHours" :invalid="!!showError('warrantyHours')" />
        <span class="np-rule">
          Минимальное время гарантии на данный товар: {{ formatDurationShort(rules.minWarrantyHours) }} <span class="np-star">*</span>
        </span>
      </div>

      <div class="np-row">
        <span class="np-row-label">Ваша цена:</span>
        <span class="np-money">
          <span class="np-cur">$</span>
          <input v-model.number="form.sellerPrice" class="np-line-input" type="number" min="0" step="0.01" :class="{ invalid: !!showError('sellerPrice') }">
        </span>
        <span v-if="showError('sellerPrice')" class="np-rule">{{ showError('sellerPrice') }} <span class="np-star">*</span></span>
      </div>

      <div class="np-row">
        <span class="np-row-label">Цена в магазине:</span>
        <span class="np-money">
          <span class="np-cur">$</span>
          <input v-model.number="shopPrice" class="np-line-input" type="number" min="0" step="0.01">
        </span>
        <span class="np-hint">(Комиссия магазина {{ rules.commissionPercent }}%)</span>
      </div>

      <h2 class="np-label np-section">Способ выдачи:</h2>

      <div class="np-row">
        <span class="np-row-label" :class="{ dim: !isAuto }">Автоматический</span>
        <BaseCheckbox
          :model-value="isAuto"
          aria-label="Автоматическая выдача"
          @update:model-value="form.deliveryMode = 'auto'"
        />
        <span class="np-hint">(Требуется загрузка товара после одобрения модерации)</span>
      </div>

      <div class="np-row">
        <span class="np-row-label" :class="{ dim: isAuto }">Ручная выдача</span>
        <BaseCheckbox
          :model-value="!isAuto"
          aria-label="Ручная выдача"
          @update:model-value="form.deliveryMode = 'manual'"
        />
        <NuxtLinkLocale
          to="/sell/rules/manual-delivery"
          class="np-what"
          title="Правила и обязанности продавца при ручной выдаче"
          aria-label="Что такое ручная выдача"
        >?</NuxtLinkLocale>
      </div>

      <template v-if="!isAuto">
        <div class="np-row">
          <span class="np-row-label">Время доставки товара:</span>
          <SellerDurationInput v-model="form.deliveryTimeHours" :invalid="!!showError('deliveryTimeHours')" />
          <span class="np-rule">
            Максимальное время выдачи данного товара: {{ formatDurationShort(rules.maxDeliveryHours) }} <span class="np-star">*</span>
          </span>
        </div>

        <div class="np-row">
          <span class="np-row-label">Количество товара для продажи:</span>
          <span class="np-money">
            <input v-model.number="form.quantity" class="np-line-input" type="number" min="1" step="1" :class="{ invalid: !!showError('quantity') }">
            <span class="np-cur">шт.</span>
          </span>
          <span class="np-rule">
            Минимальное кол-во товара для продажи: {{ rules.minQuantity }} шт. <span class="np-star">*</span>
          </span>
        </div>
      </template>

      <p v-if="serverError" class="np-server-err">{{ serverError }}</p>

      <div class="np-actions">
        <NuxtLinkLocale to="/sell/products" class="btn-ghost">Отменить</NuxtLinkLocale>
        <button type="submit" class="btn-dark" :disabled="submitting">
          {{ submitting ? 'Отправляем…' : 'Отправить на модерацию' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 26px;
  font-size: 19px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  text-decoration: none;
  transition: color 0.2s ease;
}
.back-link:hover {
  color: var(--color-ink, #252729);
}
.back-link svg {
  width: 18px;
  height: 18px;
}

.np {
  max-width: 760px;
  padding-bottom: 40px;
}
.np-block {
  margin-bottom: 20px;
  flex: 1;
  min-width: 0;
}
.np-cols {
  display: flex;
  gap: 28px;
}
.np-label {
  display: block;
  margin-bottom: 12px;
  font-size: 25px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.np-section {
  margin-top: 14px;
  margin-bottom: 16px;
}
.np-input {
  width: 100%;
  padding: 16px 22px;
  border: none;
  border-radius: 18px;
  background: #e8eaee;
  font: inherit;
  font-size: 17px;
  font-weight: 500;
  color: var(--color-ink, #252729);
}
.np-input::placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
.np-textarea {
  resize: vertical;
}
.np-select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23252729' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' opacity='.4'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 20px center;
  background-size: 18px;
  padding-right: 48px;
}
.np-select.empty {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
.np-select:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Inline rows */
.np-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.np-row-label {
  font-size: 17px;
  font-weight: 600;
  color: var(--color-ink, #252729);
}
.np-row-label.dim {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
.np-money {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.np-cur {
  font-size: 17px;
  font-weight: 600;
}
.np-line-input {
  width: 96px;
  padding: 4px 6px;
  border: none;
  border-bottom: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.3));
  background: none;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  text-align: center;
}
.np-line-input:focus {
  outline: none;
  border-bottom-color: var(--color-ink, #252729);
}
.np-line-input.invalid {
  border-bottom-color: var(--color-danger-alt, #ff3a3a);
}
.np-line-input::-webkit-outer-spin-button,
.np-line-input::-webkit-inner-spin-button {
  appearance: none;
  margin: 0;
}
.np-line-input {
  appearance: textfield;
  -moz-appearance: textfield;
}
.np-rule {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-danger-alt, #ff3a3a);
}
.np-star {
  font-weight: 700;
}
.np-hint {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.np-what {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 8px;
  background: var(--color-surface, #fff);
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  text-decoration: none;
  cursor: help;
  transition: border-color 0.2s ease, color 0.2s ease;
}
.np-what:hover {
  border-color: var(--color-ink, #252729);
  color: var(--color-ink, #252729);
}

.np-err,
.np-server-err {
  margin: 8px 0 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-danger-alt, #ff3a3a);
}
.np-server-err {
  margin: 18px 0;
}

.np-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 34px;
}
.btn-ghost,
.btn-dark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 17px 34px;
  border: none;
  border-radius: 20px;
  font-size: 17px;
  font-weight: 600;
  text-decoration: none;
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

@media (max-width: 900px) {
  .np-cols {
    flex-direction: column;
    gap: 0;
  }
}
</style>
