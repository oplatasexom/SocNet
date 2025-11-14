<script setup lang="ts">
import type { ActivePromotion, PromotionOffer } from '~/types/domain'
import { PROMOTION_STATUS } from '~/utils/status'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const seller = useSellerStore()
const localePath = useLocalePath()

const promotions = computed<ActivePromotion[]>(() => seller.promotions)

const { data: offers } = await useAsyncData(
  'promotion-offers-active',
  () => useApi().get<PromotionOffer[]>('/seller/promotions/offers').then((r) => r.data),
  { server: false, default: () => [] as PromotionOffer[] },
)

await seller.loadPromotions(true)
onMounted(async () => {
  await seller.loadPromotions(true)
  if (!seller.hasPromotions) await navigateTo(localePath('/sell/promotions'), { replace: true })
})

const extending = ref<ActivePromotion | null>(null)
const days = ref(7)
const submitting = ref(false)
const error = ref('')

const offerFor = (kind: string) => offers.value.find((o) => o.kind === kind)
const priceFor = (p: ActivePromotion, d: number) =>
  offerFor(p.kind)?.prices.find((x) => x.days === d)?.price.amount ?? 0

function startExtend(p: ActivePromotion) {
  extending.value = p
  days.value = 7
  error.value = ''
}

async function confirmExtend() {
  if (!extending.value || submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    await useApi().post(`/seller/promotions/${extending.value.id}/extend`, { days: days.value })
    await Promise.all([seller.loadPromotions(true), useAuthStore().fetchMe()])
    extending.value = null
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось продлить привилегию')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Платные возможности</h1></div>

    <nav class="pr-tabs">
      <NuxtLinkLocale to="/sell/promotions" class="pr-tab">Магазин услуг</NuxtLinkLocale>
      <NuxtLinkLocale to="/sell/promotions/active" class="pr-tab on">Активные</NuxtLinkLocale>
    </nav>

    <div class="ap-list">
      <article v-for="p in promotions" :key="p.id" class="ap-card">
        <PromotionIcon :kind="p.kind" class="ap-icon" />

        <div class="ap-main">
          <div class="ap-head">
            <h2 class="ap-title">{{ p.title }}</h2>
            <StatusBadge :meta="PROMOTION_STATUS[p.status]" size="sm" />
          </div>
          <div class="ap-product">
            <img class="ap-product-icon" :src="p.productIconUrl || '/img/logos/facebook.svg'" alt="">
            {{ p.productTitle }}
          </div>
          <p class="ap-left">
            До {{ new Date(p.expiresAt).toLocaleDateString('ru') }}
            <span v-if="remainingLabel(p.expiresAt)" class="ap-left-em">· {{ remainingLabel(p.expiresAt) }}</span>
          </p>
        </div>

        <button type="button" class="ap-extend" @click="startExtend(p)">Продлить</button>
      </article>
    </div>

    <PopupModal :open="!!extending" :width="440" :bordered="false" @update:open="extending = null">
      <template v-if="extending">
        <h2 class="ex-title">Продлить: {{ extending.title }}</h2>
        <p class="ex-sub">{{ extending.productTitle }} · {{ remainingLabel(extending.expiresAt) || 'истекает' }}</p>

        <div class="ex-terms">
          <button
            v-for="d in [7, 14, 30]"
            :key="d"
            type="button"
            class="ex-term"
            :class="{ on: days === d }"
            @click="days = d"
          >
            <span class="ex-term-days">{{ d }} дней</span>
            <span class="ex-term-price">${{ priceFor(extending, d) }}</span>
          </button>
        </div>

        <p v-if="error" class="ex-error">{{ error }}</p>

        <div class="ex-actions">
          <button type="button" class="btn-ghost" @click="extending = null">Отменить</button>
          <button type="button" class="btn-dark" :disabled="submitting" @click="confirmExtend">
            {{ submitting ? 'Продлеваем…' : `Продлить за $${priceFor(extending, days)}` }}
          </button>
        </div>
      </template>
    </PopupModal>
  </div>
</template>

<style scoped>
.main-title {
  margin-bottom: 18px;
}
.pr-tabs {
  display: flex;
  gap: 26px;
  margin-bottom: 26px;
}
.pr-tab {
  font-size: 17px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.35));
  text-decoration: none;
  transition: color 0.2s ease;
}
.pr-tab:hover,
.pr-tab.on {
  color: var(--color-ink, #252729);
}

.ap-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 860px;
}
.ap-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 20px 24px;
  border-radius: 22px;
  background: var(--color-surface, #fff);
}
.ap-icon {
  width: 30px;
  height: 30px;
  flex: none;
  color: var(--color-ink, #252729);
}
.ap-main {
  flex: 1;
  min-width: 0;
}
.ap-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}
.ap-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
}
.ap-product {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
}
.ap-product-icon {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  object-fit: contain;
}
.ap-left {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.ap-left-em {
  font-weight: 600;
}
.ap-extend {
  flex: none;
  padding: 12px 22px;
  border: none;
  border-radius: 14px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.ex-title {
  margin: 0 0 6px;
  padding-right: 34px;
  font-size: 19px;
  font-weight: 700;
}
.ex-sub {
  margin: 0 0 20px;
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.ex-terms {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.ex-term {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  flex: 1;
  padding: 12px 8px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.12));
  border-radius: 14px;
  background: none;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.ex-term.on {
  border-color: var(--color-ink, #252729);
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
.ex-term-days {
  font-size: 13px;
  font-weight: 600;
}
.ex-term-price {
  font-size: 15px;
  font-weight: 700;
}
.ex-error {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--color-danger-alt, #ff3a3a);
}
.ex-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}
.btn-ghost,
.btn-dark {
  padding: 13px 24px;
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
.btn-dark:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
