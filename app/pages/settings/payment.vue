<script setup lang="ts">
import type { PayoutMethod, PayoutMethodInput, PayoutMethodType, PayoutRequest } from '~/types/domain'
import { PAYOUT_STATUS } from '~/utils/status'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const auth = useAuthStore()
const balance = computed(() => auth.user?.balance?.amount ?? 0)

const { data: methods, refresh: refreshMethods } = await useAsyncData(
  'payout-methods',
  () => useApi().get<PayoutMethod[]>('/seller/payout-methods').then((r) => r.data),
  { server: false, default: () => [] as PayoutMethod[] },
)
const { data: payouts, refresh: refreshPayouts } = await useAsyncData(
  'payouts',
  () => useApi().get<PayoutRequest[]>('/seller/payouts').then((r) => r.data),
  { server: false, default: () => [] as PayoutRequest[] },
)

const TYPES: { value: PayoutMethodType; label: string; placeholder: string }[] = [
  { value: 'card', label: 'Банковская карта', placeholder: '0000 0000 0000 0000' },
  { value: 'crypto', label: 'Криптокошелёк', placeholder: 'Адрес кошелька (USDT TRC-20)' },
  { value: 'wallet', label: 'Электронный кошелёк', placeholder: 'Номер кошелька' },
]

// -- requisite form (doubles as add + edit)
const editing = ref<PayoutMethod | null>(null)
const formOpen = ref(false)
const form = reactive<PayoutMethodInput>({ type: 'card', label: '', details: '', isDefault: false })
const saving = ref(false)
const formError = ref('')

const typeMeta = computed(() => TYPES.find((t) => t.value === form.type) ?? TYPES[0]!)

function openAdd() {
  editing.value = null
  Object.assign(form, { type: 'card', label: '', details: '', isDefault: methods.value.length === 0 })
  formError.value = ''
  formOpen.value = true
}

function openEdit(m: PayoutMethod) {
  editing.value = m
  Object.assign(form, { type: m.type, label: m.label, details: m.details, isDefault: !!m.isDefault })
  formError.value = ''
  formOpen.value = true
}

async function save() {
  if (!form.details.trim() || saving.value) return
  saving.value = true
  formError.value = ''
  try {
    if (editing.value) await useApi().patch(`/seller/payout-methods/${editing.value.id}`, { ...form })
    else await useApi().post('/seller/payout-methods', { ...form })
    await refreshMethods()
    formOpen.value = false
  } catch (e) {
    formError.value = errorMessage(e, 'Не удалось сохранить реквизиты')
  } finally {
    saving.value = false
  }
}

const removing = ref<PayoutMethod | null>(null)
async function confirmRemove() {
  if (!removing.value) return
  try {
    await useApi().delete(`/seller/payout-methods/${removing.value.id}`)
    await refreshMethods()
  } finally {
    removing.value = null
  }
}

async function makeDefault(m: PayoutMethod) {
  await useApi().patch(`/seller/payout-methods/${m.id}`, { isDefault: true })
  await refreshMethods()
}

// -- withdrawal
const payoutOpen = ref(false)
const payoutAmount = ref<number | null>(null)
const payoutMethodId = ref('')
const payoutBusy = ref(false)
const payoutError = ref('')

function openPayout() {
  payoutAmount.value = null
  payoutMethodId.value = methods.value.find((m) => m.isDefault)?.id ?? methods.value[0]?.id ?? ''
  payoutError.value = ''
  payoutOpen.value = true
}

async function requestPayout() {
  if (!payoutMethodId.value || !payoutAmount.value || payoutBusy.value) return
  payoutBusy.value = true
  payoutError.value = ''
  try {
    await useApi().post('/seller/payouts', { methodId: payoutMethodId.value, amount: payoutAmount.value })
    await Promise.all([refreshPayouts(), auth.fetchMe()])
    payoutOpen.value = false
  } catch (e) {
    payoutError.value = errorMessage(e, 'Не удалось создать заявку')
  } finally {
    payoutBusy.value = false
  }
}

async function cancelPayout(p: PayoutRequest) {
  try {
    await useApi().post(`/seller/payouts/${p.id}/cancel`)
    await Promise.all([refreshPayouts(), auth.fetchMe()])
  } catch (e) {
    payoutError.value = errorMessage(e, 'Не удалось отозвать заявку')
  }
}

const reasonOf = ref<PayoutRequest | null>(null)
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
function fmtDate(d?: string): string | null {
  if (!d) return null
  const date = new Date(d)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} год`
}

function maskDetails(details: string): string {
  const d = (details ?? '').trim()
  if (/[*•]/.test(d)) return d
  const tail = d.replace(/\s+/g, '').slice(-4)
  return tail ? `•••• ${tail}` : d
}
</script>

<template>
  <div class="main">
    <div class="header">
      <h1 class="main-title">Платежные реквизиты</h1>
      <button type="button" class="pay-out-btn" :disabled="!methods.length" @click="openPayout">
        Вывести средства
      </button>
    </div>

    <p class="pm-balance">Доступно к выводу: <b>${{ balance.toFixed(2) }}</b></p>

    <section class="pm-section">
      <div class="pm-section-head">
        <h2 class="pm-h2">Ваши реквизиты</h2>
        <button type="button" class="pm-add" @click="openAdd">Добавить реквизиты</button>
      </div>

      <p v-if="!methods.length" class="pm-empty">Реквизитов пока нет — добавьте, чтобы выводить средства.</p>

      <div v-else class="pm-cards">
        <article v-for="m in methods" :key="m.id" class="pm-card">
          <div class="pm-card-main">
            <span class="pm-card-label">
              {{ m.label }}
              <span v-if="m.isDefault" class="pm-default">по умолчанию</span>
            </span>
            <span class="pm-card-details">{{ maskDetails(m.details) }}</span>
          </div>
          <div class="pm-card-actions">
            <button v-if="!m.isDefault" type="button" class="pm-link" @click="makeDefault(m)">Сделать основным</button>
            <button type="button" class="pm-icon" aria-label="Изменить реквизиты" @click="openEdit(m)">
              <SellerPencil />
            </button>
            <button type="button" class="pm-icon danger" aria-label="Удалить реквизиты" @click="removing = m">
              <SellerTrashIcon />
            </button>
          </div>
        </article>
      </div>
    </section>

    <section class="pm-section">
      <h2 class="pm-h2">История выплат</h2>
      <p v-if="payoutError" class="pm-error">{{ payoutError }}</p>

      <p v-if="!payouts.length" class="pm-empty">Заявок на выплату пока не было.</p>

      <div v-else class="pt-scroll">
        <table class="pt">
          <thead>
            <tr>
              <th>ID платежа</th>
              <th>Платежный метод</th>
              <th>Сумма</th>
              <th>Статус</th>
              <th>Дата создания заявки</th>
              <th>Дата выплаты</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in payouts" :key="p.id">
              <td class="pt-id">{{ p.id }}</td>
              <td class="pt-muted">{{ p.methodLabel }}</td>
              <td class="pt-sum">${{ p.amount.amount.toFixed(2).replace(/\.00$/, '').replace('.', ',') }}</td>
              <td><StatusBadge :meta="PAYOUT_STATUS[p.status]" size="sm" /></td>
              <td class="pt-muted">{{ fmtDate(p.createdAt) }}</td>
              <td>
                <!-- Not paid yet: the mock's dashed placeholder. -->
                <span v-if="p.paidAt" class="pt-muted">{{ fmtDate(p.paidAt) }}</span>
                <span v-else class="pt-pending">--.--.----</span>
              </td>
              <td>
                <button
                  v-if="p.status === 'processing'"
                  type="button"
                  class="pt-act"
                  aria-label="Отозвать заявку"
                  title="Отозвать заявку"
                  @click="cancelPayout(p)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                </button>
                <button
                  v-else-if="p.status === 'rejected'"
                  type="button"
                  class="pt-act"
                  aria-label="Причина отклонения"
                  title="Почему отклонено?"
                  @click="reasonOf = p"
                >?</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Add / edit requisites -->
    <PopupModal v-model:open="formOpen" :title="editing ? 'Изменить реквизиты' : 'Новые реквизиты'" :width="440" :bordered="false">
      <label class="fm-label" for="fm-type">Тип</label>
      <select id="fm-type" v-model="form.type" class="fm-input">
        <option v-for="t in TYPES" :key="t.value" :value="t.value">{{ t.label }}</option>
      </select>

      <label class="fm-label" for="fm-details">Реквизиты</label>
      <input id="fm-details" v-model="form.details" class="fm-input" type="text" :placeholder="typeMeta.placeholder">

      <label class="fm-label" for="fm-name">Название <span class="fm-opt">(необязательно)</span></label>
      <input id="fm-name" v-model="form.label" class="fm-input" type="text" :placeholder="typeMeta.label">

      <label class="fm-check">
        <BaseCheckbox v-model="form.isDefault" aria-label="Использовать по умолчанию" />
        Использовать по умолчанию
      </label>

      <p v-if="formError" class="pm-error">{{ formError }}</p>

      <div class="fm-actions">
        <button type="button" class="btn-ghost" @click="formOpen = false">Отменить</button>
        <button type="button" class="btn-dark" :disabled="!form.details.trim() || saving" @click="save">
          {{ saving ? 'Сохраняем…' : 'Сохранить' }}
        </button>
      </div>
    </PopupModal>

    <!-- Withdraw -->
    <PopupModal v-model:open="payoutOpen" title="Вывести средства" :width="420" :bordered="false">
      <label class="fm-label" for="po-method">Реквизиты</label>
      <select id="po-method" v-model="payoutMethodId" class="fm-input">
        <option v-for="m in methods" :key="m.id" :value="m.id">{{ m.label }} — {{ maskDetails(m.details) }}</option>
      </select>

      <label class="fm-label" for="po-amount">Сумма</label>
      <input id="po-amount" v-model.number="payoutAmount" class="fm-input" type="number" min="1" :max="balance" placeholder="0.00">
      <p class="fm-hint">Доступно ${{ balance.toFixed(2) }}</p>

      <p v-if="payoutError" class="pm-error">{{ payoutError }}</p>

      <div class="fm-actions">
        <button type="button" class="btn-ghost" @click="payoutOpen = false">Отменить</button>
        <button type="button" class="btn-dark" :disabled="!payoutAmount || payoutBusy" @click="requestPayout">
          {{ payoutBusy ? 'Отправляем…' : 'Создать заявку' }}
        </button>
      </div>
    </PopupModal>

    <PopupModal :open="!!reasonOf" title="Причина отклонения" :width="420" :bordered="false" @update:open="reasonOf = null">
      <p class="rs-text">{{ reasonOf?.rejectionReason }}</p>
    </PopupModal>

    <PopupModal :open="!!removing" :width="420" @update:open="removing = null">
      <p class="rs-confirm">Удалить эти реквизиты?</p>
      <div class="fm-actions">
        <button type="button" class="btn-ghost" @click="removing = null">Нет</button>
        <button type="button" class="btn-dark" @click="confirmRemove">Да</button>
      </div>
    </PopupModal>
  </div>
</template>

<style scoped>
.header {
  align-items: center;
}
.main-title {
  margin-bottom: 0;
}
.pay-out-btn {
  padding: 14px 26px;
  border: none;
  border-radius: 18px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.pay-out-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.pm-balance {
  margin: 0 0 30px;
  font-size: 15px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.pm-balance b {
  font-size: 18px;
  color: var(--color-ink, #252729);
}

.pm-section {
  margin-bottom: 40px;
  max-width: 1000px;
}
.pm-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.pm-h2 {
  margin: 0 0 16px;
  font-size: 20px;
  font-weight: 700;
}
.pm-section-head .pm-h2 {
  margin-bottom: 0;
}
.pm-add {
  padding: 11px 20px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 14px;
  background: none;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.pm-add:hover {
  border-color: var(--color-ink, #252729);
}
.pm-empty {
  font-size: 15px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.pm-error {
  margin: 10px 0;
  font-size: 13px;
  color: var(--color-danger-alt, #ff3a3a);
}

.pm-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pm-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  border-radius: 20px;
  background: var(--color-surface, #fff);
}
.pm-card-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.pm-card-label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
}
.pm-default {
  padding: 3px 9px;
  border-radius: 8px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.06));
  font-size: 11px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.pm-card-details {
  font-size: 14px;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
}
.pm-card-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}
.pm-link {
  border: none;
  background: none;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  text-decoration: underline;
  cursor: pointer;
}
.pm-link:hover {
  color: var(--color-ink, #252729);
}
.pm-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.1));
  border-radius: 10px;
  background: none;
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.pm-icon svg {
  width: 14px;
  height: 14px;
}
.pm-icon:hover {
  border-color: var(--color-ink, #252729);
}
.pm-icon.danger {
  border-color: rgba(255, 58, 58, 0.24);
  color: var(--color-danger-alt, #ff3a3a);
}

/* Payout history table */
.pt-scroll {
  overflow-x: auto;
  border-radius: 24px;
  background: var(--color-surface, #fff);
  padding: 6px 22px 16px;
}
.pt {
  width: 100%;
  min-width: 820px;
  border-collapse: collapse;
}
.pt th {
  padding: 14px 10px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  text-align: center;
  white-space: nowrap;
}
.pt td {
  padding: 12px 10px;
  border-top: 1px solid var(--color-line, rgba(37, 39, 41, 0.06));
  font-size: 14px;
  text-align: center;
  vertical-align: middle;
}
.pt-id {
  font-weight: 700;
}
.pt-sum {
  font-weight: 700;
}
.pt-muted {
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
/* Awaiting payout — matches the mock's dashed placeholder box. */
.pt-pending {
  display: inline-block;
  min-width: 108px;
  padding: 7px 12px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.12));
  border-radius: 12px;
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.35));
}
.pt-act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.12));
  border-radius: 9px;
  background: none;
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}
.pt-act svg {
  width: 12px;
  height: 12px;
}
.pt-act:hover {
  border-color: var(--color-ink, #252729);
  color: var(--color-ink, #252729);
}

/* Forms */
.fm-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.fm-opt {
  font-weight: 500;
  opacity: 0.7;
}
.fm-input {
  width: 100%;
  margin-bottom: 18px;
  padding: 14px 18px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
  font: inherit;
  font-size: 15px;
  color: var(--color-ink, #252729);
}
.fm-input::placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
.fm-hint {
  margin: -12px 0 18px;
  font-size: 12px;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.fm-check {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 22px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.fm-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}
.rs-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.7));
}
.rs-confirm {
  margin: 0 0 24px;
  font-size: 18px;
  font-weight: 600;
  text-align: center;
}
.btn-ghost,
.btn-dark {
  min-width: 110px;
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
.btn-ghost:hover {
  color: var(--color-ink, #252729);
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
