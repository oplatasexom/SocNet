<script setup lang="ts">
import type { Order, SellerActionLogEntry } from '~/types/domain'
import { ORDER_STATUS, warrantyLabel } from '~/utils/status'

const props = defineProps<{ order: Order }>()
const emit = defineEmits<{ close: []; changed: [] }>()

const open = ref(true)
watch(open, (v) => !v && emit('close'))

const deliverOpen = ref(false)
const cancelOpen = ref(false)
const refundOpen = ref(false)
const goodsOpen = ref(false)
const logOpen = ref(false)
const descOpen = ref(false)

const log = ref<SellerActionLogEntry[]>([])
const logLoading = ref(false)

const item = computed(() => props.order.items[0])
const status = computed(() => props.order.status)
const isAuto = computed(() => props.order.deliveryMode === 'auto')
const quantity = computed(() => props.order.items.reduce((s, i) => s + i.quantity, 0))

// --- what this state may do
const canDeliver = computed(() => status.value === 'delivering')
const canCancel = computed(() => ['created', 'paid', 'delivering'].includes(status.value))
const canRefund = computed(() => status.value === 'disputed')
const isTerminal = computed(() => ['cancelled', 'refunded'].includes(status.value))
const hasGoods = computed(() => ['delivered', 'completed', 'disputed'].includes(status.value))
const showChat = computed(() => !!props.order.chatId && !isTerminal.value && (!isAuto.value || status.value === 'disputed'))
const showLog = computed(() => hasGoods.value && !(isAuto.value && status.value === 'completed'))
const showWarranty = computed(() => hasGoods.value || isTerminal.value)

const warranty = computed(() => warrantyLabel(props.order.warrantyEndsAt))
const warrantyLeft = computed(() => remainingLabel(props.order.warrantyEndsAt))
const deliverLeft = computed(() => remainingLabel(props.order.deliverBy))

const createdAt = computed(() =>
  new Date(props.order.createdAt).toLocaleString('ru', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).replace(',', ''),
)

async function openLog() {
  logOpen.value = true
  logLoading.value = true
  try {
    log.value = await useApi().get<SellerActionLogEntry[]>(`/seller/orders/${props.order.id}/log`).then((r) => r.data)
  } catch {
    log.value = []
  } finally {
    logLoading.value = false
  }
}

function done() {
  emit('changed')
}
</script>

<template>
  <PopupModal v-model:open="open" :width="500" :bordered="false">
    <header class="oc-head">
      <span class="oc-date">{{ createdAt }}</span>
      <span class="oc-no">{{ order.orderNo }}</span>
    </header>

    <div class="oc-product">
      <img class="oc-icon" :src="item?.iconUrl || '/img/logos/vk.svg'" alt="">
      <div class="oc-product-text">
        <div class="oc-chips">
          <span v-if="item?.category" class="oc-chip">{{ item.category }}</span>
          <span v-if="item?.subcategory" class="oc-chip">{{ item.subcategory }}</span>
        </div>
        <h2 class="oc-title">{{ item?.title }}</h2>
      </div>
    </div>

    <button v-if="item?.description" type="button" class="oc-desc-toggle" :class="{ on: descOpen }" @click="descOpen = !descOpen">
      Описание товара
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <p v-if="descOpen" class="oc-desc">{{ item?.description }}</p>

    <dl class="oc-list">
      <div class="oc-row">
        <dt>Статус заказа:</dt>
        <dd><StatusBadge :meta="ORDER_STATUS[status]" size="sm" /></dd>
      </div>
      <div class="oc-row">
        <dt>Способ выдачи:</dt>
        <dd>{{ isAuto ? 'Автоматический' : 'Ручная выдача' }}</dd>
      </div>
      <div class="oc-row">
        <dt>Сумма заказа:</dt>
        <dd>${{ order.total.amount.toFixed(2).replace(/\.00$/, '') }}</dd>
      </div>
      <div v-if="showWarranty" class="oc-row">
        <dt>Гарантия:</dt>
        <dd>
          {{ warranty }}
          <span v-if="warrantyLeft" class="oc-muted">({{ warrantyLeft }})</span>
        </dd>
      </div>
      <div class="oc-row">
        <dt>Количество товара:</dt>
        <dd>{{ quantity }} шт.</dd>
      </div>
      <!-- Only while the seller still owes the goods. -->
      <div v-if="canDeliver && deliverLeft" class="oc-row">
        <dt>Выдать до:</dt>
        <dd class="oc-urgent">{{ deliverLeft }}</dd>
      </div>
      <div v-if="order.cancelReason" class="oc-row">
        <dt>Причина отмены:</dt>
        <dd class="oc-wrap">{{ order.cancelReason }}</dd>
      </div>
      <div v-if="order.disputeReason && status === 'disputed'" class="oc-row">
        <dt>Причина спора:</dt>
        <dd class="oc-wrap">{{ order.disputeReason }}</dd>
      </div>
      <div v-if="order.refund" class="oc-row">
        <dt>Возвращено:</dt>
        <dd>${{ order.refund.amount.amount.toFixed(2) }}{{ order.refund.full ? ' (полностью)' : '' }}</dd>
      </div>
    </dl>

    <template v-if="!canDeliver && order.buyer">
      <p class="oc-buyer-label">Информация о покупателе:</p>
      <div class="oc-buyer">
        <img class="oc-buyer-avatar" :src="order.buyer.avatarUrl || '/img/avatars/default.svg'" alt="">
        <span class="oc-buyer-name">{{ order.buyer.nickname }}</span>
        <span v-if="order.buyer.online" class="oc-online" title="В сети" />
      </div>
    </template>

    <div v-if="!isTerminal" class="oc-actions">
      <button v-if="canCancel" type="button" class="oc-icon-btn danger" aria-label="Отменить заказ" @click="cancelOpen = true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>

      <button v-if="canDeliver" type="button" class="oc-primary" @click="deliverOpen = true">Доставить заказ</button>

      <NuxtLinkLocale
        v-if="showChat"
        :to="`/chat/${order.chatId}`"
        class="oc-icon-btn"
        :aria-label="`Чат с покупателем ${order.buyer?.nickname ?? ''}`"
        :title="`Написать покупателю`"
      >
        <svg v-if="canDeliver" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </NuxtLinkLocale>

      <button v-if="hasGoods" type="button" class="oc-primary" @click="goodsOpen = true">
        {{ isAuto ? 'Скачать заказ' : 'Посмотреть заказ' }}
      </button>

      <button v-if="canRefund" type="button" class="oc-secondary" @click="refundOpen = true">Вернуть средства</button>
    </div>

    <button v-if="showLog" type="button" class="oc-log-link" @click="openLog">История действий продавца</button>

    <SellerDeliverModal v-model:open="deliverOpen" :order="order" @changed="done" />
    <SellerCancelOrderModal v-model:open="cancelOpen" :order="order" @changed="done" />
    <SellerRefundModal v-model:open="refundOpen" :order="order" @changed="done" />
    <SellerOrderGoodsModal v-model:open="goodsOpen" :order="order" />

    <PopupModal v-model:open="logOpen" title="История действий продавца" :width="460" :bordered="false">
      <p v-if="logLoading" class="oc-log-empty">Загрузка…</p>
      <p v-else-if="!log.length" class="oc-log-empty">Действий пока нет.</p>
      <ul v-else class="oc-log">
        <li v-for="entry in log" :key="entry.id" class="oc-log-item">
          <span class="oc-log-action">{{ entry.action }}</span>
          <span class="oc-log-at">{{ new Date(entry.at).toLocaleString('ru') }}</span>
          <span v-if="entry.note" class="oc-log-note">{{ entry.note }}</span>
        </li>
      </ul>
    </PopupModal>
  </PopupModal>
</template>

<style scoped>
.oc-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
  padding-right: 40px;
}
.oc-date {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.oc-no {
  padding: 5px 12px;
  border-radius: 10px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.06));
  font-size: 12px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}

.oc-product {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}
.oc-icon {
  width: 46px;
  height: 46px;
  flex: none;
  border-radius: 12px;
  object-fit: contain;
}
.oc-product-text {
  min-width: 0;
}
.oc-chips {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
}
.oc-chip {
  padding: 3px 9px;
  border-radius: 8px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.06));
  font-size: 11px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
}
.oc-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}

.oc-desc-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
  border: none;
  background: none;
  padding: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  cursor: pointer;
}
.oc-desc-toggle svg {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}
.oc-desc-toggle.on svg {
  transform: rotate(180deg);
}
.oc-desc {
  margin: 0 0 14px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.04));
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
}

.oc-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin: 0 0 18px;
}
.oc-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.oc-list dt {
  min-width: 150px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.oc-list dd {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
}
.oc-wrap {
  word-break: break-word;
}
.oc-muted {
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.oc-urgent {
  color: var(--color-danger-alt, #ff3a3a);
}

.oc-buyer-label {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.oc-buyer {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 22px;
}
.oc-buyer-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}
.oc-buyer-name {
  font-size: 15px;
  font-weight: 700;
}
.oc-online {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-success, #04bd6c);
}

.oc-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}
.oc-primary {
  padding: 14px 26px;
  border: none;
  border-radius: 16px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.oc-secondary {
  padding: 14px 22px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.16));
  border-radius: 16px;
  background: none;
  color: var(--color-ink, #252729);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.oc-secondary:hover {
  border-color: var(--color-ink, #252729);
}
.oc-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex: none;
  border: none;
  border-radius: 14px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.06));
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: background 0.2s ease;
}
.oc-icon-btn svg {
  width: 18px;
  height: 18px;
}
.oc-icon-btn:hover {
  background: var(--color-line, rgba(37, 39, 41, 0.12));
}
.oc-icon-btn.danger {
  background: rgba(255, 58, 58, 0.1);
  color: var(--color-danger-alt, #ff3a3a);
}
.oc-icon-btn.danger:hover {
  background: rgba(255, 58, 58, 0.2);
}

.oc-log-link {
  display: block;
  margin: 16px auto 0;
  border: none;
  background: none;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  text-decoration: underline;
  cursor: pointer;
}
.oc-log-link:hover {
  color: var(--color-ink, #252729);
}

.oc-log {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.oc-log-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.08));
}
.oc-log-item:last-child {
  border-bottom: none;
}
.oc-log-action {
  font-size: 14px;
  font-weight: 600;
}
.oc-log-at {
  font-size: 12px;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.oc-log-note {
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
.oc-log-empty {
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
</style>
