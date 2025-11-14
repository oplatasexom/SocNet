<script setup lang="ts">
import type { Order, OrderStatus } from '~/types/domain'
import { ORDER_STATUS } from '~/utils/status'
import { orderActions, hasDeliverable } from '~/utils/order-actions'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const route = useRoute()
const localePath = useLocalePath()
const supportOpen = useSupportChat()
const supportOrder = useSupportOrderContext()

const { data: order, refresh } = await useAsyncData(
  `order-${route.params.id}`,
  () => useApi().get<Order>(`/orders/${route.params.id}`).then((r) => r.data),
  { server: false },
)

const STEPS: OrderStatus[] = ['created', 'paid', 'delivering', 'delivered', 'completed']
const steps = computed(() =>
  STEPS.filter((s) => s !== 'delivering' || order.value?.deliveryMode !== 'auto'),
)

const warranty = computed(() => warrantyLabel(order.value?.warrantyEndsAt))
const warrantyLeft = computed(() => remainingLabel(order.value?.warrantyEndsAt))

const actions = computed(() => (order.value ? orderActions(order.value) : null))
const downloadable = computed(() => (order.value ? hasDeliverable(order.value) : false))
const seller = computed(() => order.value?.seller)
const isReturn = computed(() => order.value?.status === 'refunded' || order.value?.status === 'cancelled')
const acting = ref(false)
const error = ref('')
const disputeOpen = ref(false)
const disputeReason = ref('')
const reviewOpen = ref(false)
const confirmOpen = ref(false)
const historyOpen = ref(false)

async function confirmOrder() {
  if (acting.value) return
  acting.value = true
  error.value = ''
  try {
    await useApi().post(`/orders/${route.params.id}/confirm`)
    confirmOpen.value = false
    await refresh()
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось подтвердить заказ')
  } finally {
    acting.value = false
  }
}

async function openDispute() {
  if (!disputeReason.value.trim() || acting.value) return
  acting.value = true
  error.value = ''
  try {
    await useApi().post(`/orders/${route.params.id}/dispute`, { reason: disputeReason.value.trim() })
    disputeOpen.value = false
    disputeReason.value = ''
    await refresh()
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось открыть спор')
  } finally {
    acting.value = false
  }
}

function openChat() {
  if (order.value?.chatId) navigateTo(localePath(`/chat/${order.value.chatId}`))
}

function openSupport() {
  supportOrder.value = order.value?.orderNo ?? null
  supportOpen.value = true
}

function downloadOrder() {
  const o = order.value
  if (!o) return
  const lines = o.items.map((i) => i.deliveredPayload).filter(Boolean).join('\n\n')
  if (lines) {
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' })
    triggerDownload(URL.createObjectURL(blob), `order-${o.orderNo || o.id}.txt`, true)
  }
  for (const f of o.deliveredFiles ?? []) {
    if (f.url) triggerDownload(f.url, f.name, false)
  }
}

function triggerDownload(href: string, name: string, revoke: boolean) {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  if (revoke) setTimeout(() => URL.revokeObjectURL(href), 1000)
}

function copy(text?: string) {
  if (text) navigator.clipboard?.writeText(text)
}
</script>

<template>
  <div class="main">
    <div class="header">
      <h1 class="main-title">Заказ #{{ order?.id?.slice(-6) }}</h1>
      <NuxtLinkLocale to="/orders" class="clear-cart">Все заказы</NuxtLinkLocale>
    </div>

    <div v-if="order" class="order-body">
      <div class="order-head">
        <StatusBadge :meta="ORDER_STATUS[order.status]" />
        <span class="order-no">№ {{ order.orderNo || order.id.slice(-6) }}</span>
        <span v-if="order.warrantyEndsAt" class="order-warranty">
          Гарантия: <b>{{ warranty }}</b>
          <span v-if="warrantyLeft" class="order-warranty-left">({{ warrantyLeft }})</span>
        </span>
      </div>

      <NuxtLinkLocale v-if="seller" :to="`/seller/${seller.id}`" class="order-seller">
        <BaseAvatar :src="seller.avatarUrl" :name="seller.nickname" :size="52" />
        <div class="order-seller-info">
          <div class="order-seller-top">
            <span class="order-seller-name">{{ seller.nickname }}</span>
            <span class="order-seller-status" :class="{ online: seller.online }">
              {{ seller.online ? 'в сети' : 'не в сети' }}
            </span>
          </div>
          <div class="order-seller-rating">
            <StarRating :model-value="Math.round(seller.rating)" readonly :size="15" />
            <span class="order-seller-rating-num">{{ seller.rating.toFixed(1) }}</span>
          </div>
        </div>
        <span class="order-seller-go">Профиль →</span>
      </NuxtLinkLocale>

      <p v-if="order.cancelReason" class="order-note">Причина отмены: {{ order.cancelReason }}</p>
      <p v-if="order.refund" class="order-note">
        Возвращено ${{ order.refund.amount.amount.toFixed(2) }}{{ order.refund.full ? ' (полный возврат)' : '' }}
      </p>
      <p v-if="order.disputeReason && order.status === 'disputed'" class="order-note">
        Причина спора: {{ order.disputeReason }}
      </p>

      <div class="order-timeline">
        <div
          v-for="(s, i) in steps"
          :key="s"
          class="timeline-step"
          :class="{ done: order.timeline?.some((e) => e.status === s) }"
        >
          <span class="dot">{{ i + 1 }}</span>
          <span class="label">{{ ORDER_STATUS[s].label }}</span>
        </div>
      </div>

      <div class="order-items">
        <div v-for="(it, i) in order.items" :key="i" class="order-item">
          <div class="order-item-head">
            <span class="order-item-title">{{ it.title }}</span>
            <span class="order-item-price">${{ it.price.amount.toFixed(2) }} × {{ it.quantity }}</span>
          </div>
          <div v-if="it.deliveredPayload" class="order-payload">
            <code>{{ it.deliveredPayload }}</code>
            <button class="copy-btn" @click="copy(it.deliveredPayload)">Копировать</button>
          </div>
        </div>
      </div>

      <!-- Delivered files, when the goods were handed over as attachments -->
      <div v-if="order.deliveredFiles?.length" class="order-files">
        <a v-for="f in order.deliveredFiles" :key="f.id" :href="f.url" :download="f.name" class="order-file">
          <SellerFileIcon /> <span>{{ f.name }}</span>
        </a>
      </div>

      <div class="order-total">
        <span>Итого</span><span>${{ order.total.amount.toFixed(2) }}</span>
      </div>

      <p v-if="error" class="order-error">{{ error }}</p>

      <OrderActionBar
        v-if="actions && !isReturn"
        :actions="actions"
        :busy="acting"
        :downloadable="downloadable"
        class="order-action-bar"
        @review="reviewOpen = true"
        @chat="openChat"
        @download="downloadOrder"
        @dispute="disputeOpen = true"
        @confirm="confirmOpen = true"
        @support="openSupport"
        @history="historyOpen = true"
      />

      <OrderReviewModal
        v-model:open="reviewOpen"
        :seller-id="order.sellerId"
        :order-id="order.id"
        :product-id="order.items[0]?.productId"
        @submitted="refresh"
      />

      <OrderConfirmModal v-model:open="confirmOpen" :busy="acting" @confirm="confirmOrder" />

      <!-- Dispute -->
      <PopupModal v-model:open="disputeOpen" title="Открыть спор" :width="440">
        <textarea
          v-model="disputeReason"
          class="dispute-input"
          rows="3"
          placeholder="Опишите, что не так с заказом"
        />
        <div class="dispute-btns">
          <button type="button" class="ghost-btn" @click="disputeOpen = false">Отмена</button>
          <button type="button" class="pay-btn" :disabled="!disputeReason.trim() || acting" @click="openDispute">
            Отправить
          </button>
        </div>
      </PopupModal>

      <PopupModal v-model:open="historyOpen" title="История действий продавца" :width="480">
        <ul class="order-history">
          <li v-for="(e, i) in [...(order.timeline ?? [])].reverse()" :key="i" class="order-history-row">
            <span class="order-history-dot" :class="ORDER_STATUS[e.status].tone" />
            <div class="order-history-body">
              <div class="order-history-label">{{ ORDER_STATUS[e.status].label }}</div>
              <div v-if="e.note" class="order-history-note">{{ e.note }}</div>
              <div class="order-history-at">{{ new Date(e.at).toLocaleString('ru') }}</div>
            </div>
          </li>
          <li v-if="!order.timeline?.length" class="order-history-empty">Событий пока нет.</li>
        </ul>
      </PopupModal>
    </div>

    <p v-else class="cart-empty">Заказ не найден.</p>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.order-body { max-width: 640px; }
.order-head { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
.order-no { font-size: 14px; font-weight: 600; color: var(--color-muted, rgba(37,39,41,.6)); }
.order-warranty { font-size: 14px; color: var(--color-muted, rgba(37,39,41,.6)); }
.order-warranty-left { margin-left: 4px; }
.order-seller {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 18px; margin-bottom: 20px;
  background: var(--color-surface, #fff); border-radius: 20px;
  color: inherit; text-decoration: none;
  transition: box-shadow 0.2s ease;
}
.order-seller:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.08); }
.order-seller-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.order-seller-top { display: flex; align-items: center; gap: 10px; }
.order-seller-name { font-size: 17px; font-weight: 700; }
.order-seller-status { font-size: 12px; color: var(--color-muted, rgba(37,39,41,.5)); }
.order-seller-status.online { color: var(--color-success, #04bd6c); }
.order-seller-rating { display: flex; align-items: center; gap: 8px; color: #ffc700; }
.order-seller-rating-num { font-size: 13px; font-weight: 600; color: var(--color-muted, rgba(37,39,41,.6)); }
.order-seller-go { font-size: 13px; font-weight: 600; color: var(--color-brand, #3abcff); white-space: nowrap; }

.order-note {
  margin: 0 0 16px; padding: 12px 16px; border-radius: 14px;
  background: var(--color-surface-2, #eff2f7); font-size: 14px; font-weight: 500;
}
.order-error { margin: 12px 0; font-size: 14px; color: var(--color-danger-alt, #ff3a3a); }
.order-action-bar { margin-top: 26px; }
.pay-btn:disabled, .ghost-btn:disabled { opacity: .6; cursor: not-allowed; }
.ghost-btn {
  border: none; border-radius: 20px; padding: 18px 28px; cursor: pointer;
  background: var(--color-surface-2, rgba(37,39,41,.08)); color: var(--color-muted, rgba(37,39,41,.5));
  font-size: 16px; font-weight: 600; transition: color .2s ease;
}
.ghost-btn:hover { color: var(--color-ink, #252729); }
.dispute-input {
  width: 100%; padding: 14px 16px; border: none; border-radius: 16px;
  background: var(--color-surface-2, rgba(37,39,41,.05)); font: inherit; font-size: 15px;
  color: var(--color-ink, #252729); resize: vertical; margin-bottom: 22px;
}
.dispute-btns { display: flex; justify-content: center; gap: 16px; }

.order-history { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.order-history-row { display: flex; align-items: flex-start; gap: 12px; }
.order-history-dot { width: 12px; height: 12px; margin-top: 4px; border-radius: 50%; flex-shrink: 0; background: var(--color-line, #ccc); }
.order-history-dot.done { background: var(--color-state-done, #22b242); }
.order-history-dot.dispute { background: var(--color-state-dispute, #ff3a3a); }
.order-history-dot.delivered { background: var(--color-state-delivered, #ff6600); }
.order-history-dot.delivering { background: var(--color-state-delivering, #ffc700); }
.order-history-body { flex: 1; min-width: 0; }
.order-history-label { font-size: 15px; font-weight: 600; }
.order-history-note {
  margin-top: 3px; font-size: 14px; font-weight: 400;
  color: var(--color-muted, rgba(37,39,41,.7)); line-height: 1.4;
  overflow-wrap: anywhere; white-space: pre-wrap;
}
.order-history-at { font-size: 13px; color: var(--color-muted, rgba(37,39,41,.5)); margin-top: 3px; }
.order-history-empty { color: var(--color-muted, rgba(37,39,41,.5)); }

.order-files { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.order-file {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 12px 16px; border-radius: 14px; background: var(--color-surface-2, #eff2f7);
  color: inherit; text-decoration: none; font-size: 14px; font-weight: 500;
}
.order-file:hover { text-decoration: underline; }

.order-timeline { display: flex; gap: 8px; margin-bottom: 28px; }
.timeline-step { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; opacity: .4; }
.timeline-step.done { opacity: 1; }
.timeline-step .dot {
  width: 34px; height: 34px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
  background: #eff2f7; font-weight: 700;
}
.timeline-step.done .dot { background: #3abcff; color: #fff; }
.timeline-step .label { font-size: 13px; }
.order-items { display: flex; flex-direction: column; gap: 12px; }
.order-item { background: var(--color-surface, #fff); border-radius: 20px; padding: 18px 22px; }
.order-item-head { display: flex; justify-content: space-between; font-weight: 600; }
.order-payload {
  margin-top: 12px; display: flex; align-items: center; gap: 12px;
  background: var(--color-surface-2, #eff2f7); border-radius: 12px; padding: 12px 14px;
}
.order-payload code { flex: 1; font-size: 13px; word-break: break-all; }
.copy-btn { cursor: pointer; background: #252729; color: #fff; border-radius: 8px; padding: 6px 12px; font-size: 13px; }
.order-total { display: flex; justify-content: space-between; font-size: 20px; font-weight: 700; margin: 24px 0; }
.cart-empty { font-size: 18px; color: var(--color-muted, rgba(37,39,41,.5)); }
</style>
