<script setup lang="ts">

import {
  PRICE_MAX, QTY_MAX, RATING_MAX, DEFECT_MAX, emptyFilters,
  type MarketFilterValues,
} from '~/utils/market-filters'

const model = defineModel<MarketFilterValues>({ required: true })
const emit = defineEmits<{ apply: []; reset: [] }>()
const { tree, ensureLoaded } = useCategoryTitles()
onMounted(ensureLoaded)

const categories = computed(() => [
  { slug: '', label: 'Все категории' },
  ...tree.value.map((c) => ({ slug: c.slug, label: c.title })),
])

const subcategories = computed(() => {
  const parent = tree.value.find((c) => c.slug === model.value.category)
  const children = parent?.children ?? []
  return [
    { slug: '', label: 'Все подкатегории' },
    ...children.map((s) => ({ slug: s.slug, label: s.title })),
  ]
})

watch(() => model.value.category, () => {
  if (!subcategories.value.some((s) => s.slug === model.value.subcategory)) {
    model.value.subcategory = ''
  }
})

function setMinPrice(v: number) {
  model.value.minPrice = Math.min(Math.max(0, v), model.value.maxPrice)
}
function setMaxPrice(v: number) {
  model.value.maxPrice = Math.max(Math.min(PRICE_MAX, v), model.value.minPrice)
}

const pct = (v: number, max: number) => `${Math.min(100, Math.max(0, (v / max) * 100))}%`
const priceLeft = computed(() => pct(model.value.minPrice, PRICE_MAX))
const priceWidth = computed(
  () => `${((model.value.maxPrice - model.value.minPrice) / PRICE_MAX) * 100}%`,
)

const qtyFill = computed(() => pct(model.value.minQuantity, QTY_MAX))
const ratingFill = computed(() => pct(model.value.minRating, RATING_MAX))
const defectFill = computed(() => pct(model.value.maxDefectRate, DEFECT_MAX))

function reset() {
  model.value = emptyFilters()
  emit('reset')
}
</script>

<template>
  <div class="mf">
    <h2 class="mf-title">Фильтры</h2>

    <!-- Category + subcategory -->
    <div class="mf-row">
      <label class="mf-field">
        <span class="mf-label">Категория</span>
        <div class="mf-select">
          <select v-model="model.category">
            <option v-for="c in categories" :key="c.slug" :value="c.slug">{{ c.label }}</option>
          </select>
          <svg class="mf-select-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </label>
      <label class="mf-field">
        <span class="mf-label">Подкатегория</span>
        <div class="mf-select">
          <select v-model="model.subcategory">
            <option v-for="s in subcategories" :key="s.slug" :value="s.slug">{{ s.label }}</option>
          </select>
          <svg class="mf-select-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </label>
    </div>

    <!-- Price + min quantity -->
    <div class="mf-row">
      <div class="mf-field">
        <span class="mf-label">Цена товара</span>
        <div class="mf-money">
          <span class="mf-money-box"><i>От</i>${{ model.minPrice }}</span>
          <span class="mf-money-box"><i>До</i>${{ model.maxPrice }}</span>
        </div>
        <div class="mf-range">
          <div class="mf-range-track" />
          <div class="mf-range-fill" :style="{ left: priceLeft, width: priceWidth }" />
          <input
            class="mf-range-input"
            type="range"
            :min="0" :max="PRICE_MAX"
            :value="model.minPrice"
            @input="setMinPrice(Number(($event.target as HTMLInputElement).value))"
          >
          <input
            class="mf-range-input"
            type="range"
            :min="0" :max="PRICE_MAX"
            :value="model.maxPrice"
            @input="setMaxPrice(Number(($event.target as HTMLInputElement).value))"
          >
        </div>
      </div>

      <div class="mf-field">
        <span class="mf-label">Минимальное количество товара</span>
        <div class="mf-money mf-money--single">
          <span class="mf-money-box"><i>От</i>{{ model.minQuantity }} шт.</span>
        </div>
        <div class="mf-range mf-range--single">
          <div class="mf-range-track" />
          <div class="mf-range-fill" :style="{ left: '0%', width: qtyFill }" />
          <input v-model.number="model.minQuantity" class="mf-range-input" type="range" :min="0" :max="QTY_MAX">
        </div>
      </div>
    </div>

    <!-- Supplier -->
    <div class="mf-field mf-field--full">
      <span class="mf-label">Выбор поставщика</span>
      <div class="mf-search">
        <input v-model="model.seller" type="text" placeholder="Введите имя поставщика">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
      </div>
    </div>

    <!-- Rating + defect -->
    <div class="mf-row">
      <div class="mf-field">
        <span class="mf-label">Минимальный рейтинг поставщика</span>
        <div class="mf-money mf-money--single">
          <span class="mf-money-box"><i>От</i>{{ model.minRating }}</span>
        </div>
        <div class="mf-range mf-range--single">
          <div class="mf-range-track" />
          <div class="mf-range-fill" :style="{ left: '0%', width: ratingFill }" />
          <input v-model.number="model.minRating" class="mf-range-input" type="range" :min="0" :max="RATING_MAX" :step="0.1">
        </div>
      </div>

      <div class="mf-field">
        <span class="mf-label">Процент брака товара</span>
        <div class="mf-money mf-money--single">
          <span class="mf-money-box"><i>До</i>{{ model.maxDefectRate }} %</span>
        </div>
        <div class="mf-range mf-range--single">
          <div class="mf-range-track" />
          <div class="mf-range-fill" :style="{ left: '0%', width: defectFill }" />
          <input v-model.number="model.maxDefectRate" class="mf-range-input" type="range" :min="0" :max="DEFECT_MAX">
        </div>
      </div>
    </div>

    <div class="mf-actions">
      <button type="button" class="mf-btn mf-btn--ghost" @click="reset">Сбросить</button>
      <button type="button" class="mf-btn mf-btn--solid" @click="emit('apply')">Найти</button>
    </div>
  </div>
</template>

<style scoped>
.mf {
  display: flex;
  flex-direction: column;
  gap: 24px;
  color: var(--color-ink, #252729);
}
.mf-title {
  font-size: 26px;
  font-weight: 700;
}
.mf-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
}
.mf-field {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.mf-field--full {
  width: 100%;
}
.mf-label {
  font-size: 18px;
  font-weight: 600;
}

/* Selects */
.mf-select {
  position: relative;
}
.mf-select select {
  width: 100%;
  height: 52px;
  padding: 0 44px 0 20px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font-size: 16px;
  font-weight: 500;
  appearance: none;
  cursor: pointer;
}
.mf-select-chev {
  position: absolute;
  right: 18px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  opacity: 0.4;
}

/* Value boxes */
.mf-money {
  display: flex;
  gap: 16px;
}
.mf-money--single {
  justify-content: flex-start;
}
.mf-money-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 160px;
  padding: 10px 16px;
  border-radius: 14px;
  background: var(--color-surface-2, #eff2f7);
  font-size: 16px;
  font-weight: 600;
}
.mf-money-box i {
  font-style: normal;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  font-weight: 500;
}

/* Sliders */
.mf-range {
  position: relative;
  height: 20px;
}
.mf-range-track {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 8px;
  transform: translateY(-50%);
  border-radius: 12px;
  background: var(--color-line, rgba(37, 39, 41, 0.14));
}
.mf-range-fill {
  position: absolute;
  top: 50%;
  height: 8px;
  transform: translateY(-50%);
  border-radius: 12px;
  background: var(--color-ink, #252729);
}
.mf-range-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 20px;
  margin: 0;
  background: transparent;
  -webkit-appearance: none;
  appearance: none;
  pointer-events: none;
}
.mf-range--single .mf-range-input {
  pointer-events: auto;
}
.mf-range-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--color-ink, #252729);
  border: 2px solid var(--color-surface, #fff);
  cursor: pointer;
  pointer-events: auto;
}
.mf-range-input::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-ink, #252729);
  border: 2px solid var(--color-surface, #fff);
  cursor: pointer;
  pointer-events: auto;
}

/* Supplier search */
.mf-search {
  position: relative;
  max-width: 420px;
}
.mf-search input {
  width: 100%;
  height: 52px;
  padding: 0 44px 0 20px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font-size: 16px;
  font-weight: 500;
}
.mf-search input::placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.mf-search svg {
  position: absolute;
  right: 18px;
  top: 50%;
  transform: translateY(-50%);
  opacity: 0.4;
  pointer-events: none;
}

/* Footer */
.mf-actions {
  display: flex;
  gap: 16px;
  margin-top: 8px;
}
.mf-btn {
  height: 52px;
  padding: 0 34px;
  border: none;
  border-radius: 16px;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}
.mf-btn--ghost {
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
}
.mf-btn--ghost:hover {
  color: var(--color-ink, #252729);
}
.mf-btn--solid {
  background: var(--color-ink, #252729);
  color: var(--color-canvas, #f8faff);
}
.mf-btn--solid:hover {
  opacity: 0.88;
}

@media (max-width: 900px) {
  .mf-row {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
</style>
