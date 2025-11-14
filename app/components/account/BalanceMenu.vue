<script setup lang="ts">

const auth = useAuthStore()
const { openTopUp, openPromo, openTransactions } = useBalanceModals()

const open = ref(false)
const plusRef = ref<HTMLElement | null>(null)
const popRef = ref<HTMLElement | null>(null)
const popStyle = ref<Record<string, string>>({})

const balance = computed(() => auth.user?.balance?.amount ?? 0)
const formatted = computed(() => `$${balance.value.toFixed(2).replace('.', ',')}`)

const hold = computed(() => auth.user?.hold?.amount ?? 0)
const showHold = computed(() => auth.role === 'seller' && hold.value > 0)
const holdFormatted = computed(() => `$${hold.value.toFixed(2).replace('.', ',').replace(',00', '')}`)

const HOLD_TIP_WIDTH = 240
const holdRef = ref<HTMLElement | null>(null)
const holdTipOpen = ref(false)
const holdTipStyle = ref<Record<string, string>>({})
function showHoldTip() {
  const el = holdRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const left = Math.min(Math.max(r.left, 12), window.innerWidth - HOLD_TIP_WIDTH - 12)
  holdTipStyle.value = {
    top: `${Math.round(r.bottom + 8)}px`,
    left: `${Math.round(left)}px`,
    width: `${HOLD_TIP_WIDTH}px`,
  }
  holdTipOpen.value = true
}
function hideHoldTip() {
  holdTipOpen.value = false
}

const POP_WIDTH = 236

function place() {
  const el = plusRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  let left = r.left - 8
  const maxLeft = window.innerWidth - POP_WIDTH - 12
  left = Math.min(Math.max(left, 12), Math.max(maxLeft, 12))
  const caret = Math.min(Math.max(r.left + r.width / 2 - left - 7, 12), POP_WIDTH - 24)
  popStyle.value = {
    top: `${Math.round(r.bottom + 10)}px`,
    left: `${Math.round(left)}px`,
    width: `${POP_WIDTH}px`,
    '--caret-left': `${Math.round(caret)}px`,
  }
}

function toggle() {
  open.value = !open.value
  if (open.value) nextTick(place)
}
function close() {
  open.value = false
}

onClickOutside(popRef, close, { ignore: [plusRef] })
useEventListener('scroll', () => open.value && close(), true)
useEventListener('resize', () => open.value && place())

function choose(which: 'topup' | 'promo' | 'tx') {
  close()
  if (which === 'topup') openTopUp()
  else if (which === 'promo') openPromo()
  else openTransactions()
}
</script>

<template>
  <div class="bal">
    <span class="bal-amount">{{ formatted }}</span>

    <span
      v-if="showHold"
      ref="holdRef"
      class="bal-hold"
      tabindex="0"
      @mouseenter="showHoldTip"
      @mouseleave="hideHoldTip"
      @focus="showHoldTip"
      @blur="hideHoldTip"
    >
      / {{ holdFormatted }}
      <span class="bal-hold-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4v.3M12 16.5h.01" /></svg>
      </span>
    </span>

    <Teleport to="body">
      <span v-if="holdTipOpen" class="bal-hold-tip" role="tooltip" :style="holdTipStyle">
        <b>Задержанные средства — {{ holdFormatted }}.</b>
        Это деньги по оплаченным, но ещё не завершённым заказам. Они удержаны
        и поступят на баланс после того, как покупатель подтвердит заказ.
      </span>
    </Teleport>

    <button ref="plusRef" class="bal-plus" :class="{ active: open }" aria-label="Действия с балансом" @click="toggle">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    </button>

    <Teleport to="body">
      <div v-if="open" ref="popRef" class="bal-pop" :style="popStyle">
        <button type="button" class="bal-pop-item" @click="choose('topup')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M2 10h20" /></svg>
          Пополнить баланс
        </button>
        <button type="button" class="bal-pop-item" @click="choose('promo')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7" /><path d="M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z" /></svg>
          Активировать промокод
        </button>
        <button type="button" class="bal-pop-item" @click="choose('tx')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l3 2" /><circle cx="12" cy="12" r="9" /></svg>
          История транзакций
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.bal {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.bal-amount {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}

/* Escrowed funds, muted next to the spendable balance */
.bal-hold {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  cursor: help;
}
.bal-hold-icon { display: inline-flex; }
.bal-hold svg {
  width: 13px;
  height: 13px;
}

.bal-hold-tip {
  position: fixed;
  z-index: 1300;
  padding: 12px 14px;
  border-radius: 14px;
  border-left: 3px solid var(--color-brand, #3abcff);
  background: var(--color-surface, #fff);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.22);
  color: var(--color-ink, #252729);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
  white-space: normal;
  animation: hold-tip-in 0.16s ease;
}
.bal-hold-tip b { display: block; margin-bottom: 3px; font-weight: 700; }
@keyframes hold-tip-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
.bal-plus {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: var(--color-ink, #252729);
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s ease;
}
.bal-plus:hover,
.bal-plus.active { opacity: 1; }

.bal-pop {
  position: fixed;
  z-index: 1150;
  padding: 4px 16px;
  border-radius: 18px;
  background: var(--color-surface-2, #eff2f7);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.18);
}
.bal-pop::before {
  content: '';
  position: absolute;
  top: -6px;
  left: var(--caret-left, 16px);
  width: 12px;
  height: 12px;
  background: var(--color-surface-2, #eff2f7);
  transform: rotate(45deg);
  border-radius: 3px;
}
.bal-pop-item {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 13px 2px;
  border: none;
  background: none;
  text-align: left;
  font-size: 15px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
  cursor: pointer;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.12));
  transition: color 0.2s ease;
}
.bal-pop-item:last-child { border-bottom: none; }
.bal-pop-item:hover { color: var(--color-ink, #252729); }
.bal-pop-item svg { width: 19px; height: 19px; flex-shrink: 0; }
</style>
