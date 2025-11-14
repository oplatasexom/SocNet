<script setup lang="ts">
import type { AdminSellerDetail, AdminSellerUpdate, SellerPrivilege } from '~/types/domain'

const props = defineProps<{ sellerId: string }>()
const emit = defineEmits<{ close: []; changed: [] }>()

const localePath = useLocalePath()

const open = ref(true)
const seller = ref<AdminSellerDetail | null>(null)
const loading = ref(true)
const saving = ref(false)
const error = ref('')

const editing = ref<Set<string>>(new Set())
const draft = ref<AdminSellerUpdate>({})
const dirty = computed(() => Object.keys(draft.value).length > 0)

// StarRating's model is a non-optional number; bridge it to the optional draft.
const ratingModel = computed<number>({
  get: () => draft.value.rating ?? 0,
  set: (v) => {
    draft.value = { ...draft.value, rating: v }
  },
})

const PRIVILEGES: { value: SellerPrivilege; label: string }[] = [
  { value: 'none', label: 'Нет' },
  { value: 'vip', label: 'VIP' },
  { value: 'premium', label: 'Премиум' },
  { value: 'god', label: 'Бог' },
]
const privilegeLabel = (p?: SellerPrivilege) => PRIVILEGES.find((x) => x.value === p)?.label ?? 'Нет'

watch(open, (v) => !v && emit('close'))

async function load() {
  loading.value = true
  try {
    seller.value = await useApi().get<AdminSellerDetail>(`/admin/sellers/${props.sellerId}`).then((r) => r.data)
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось загрузить продавца')
  } finally {
    loading.value = false
  }
}
onMounted(load)

function edit(field: string) {
  editing.value = new Set(editing.value).add(field)
  const s = seller.value
  if (!s) return
  const seed: AdminSellerUpdate = {
    balance: s.balance?.amount ?? 0,
    privilege: s.privilege ?? 'none',
    holdDays: s.holdDays ?? 3,
    rating: Math.round(s.rating ?? 5),
  }
  const key = field as keyof AdminSellerUpdate
  if (draft.value[key] == null) draft.value = { ...draft.value, [key]: seed[key] }
}

function cancel() {
  editing.value = new Set()
  draft.value = {}
  error.value = ''
}

async function save() {
  if (!dirty.value || saving.value) return
  saving.value = true
  error.value = ''
  try {
    seller.value = await useApi()
      .patch<AdminSellerDetail>(`/admin/sellers/${props.sellerId}`, { ...draft.value })
      .then((r) => r.data)
    cancel()
    emit('changed')
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось сохранить')
  } finally {
    saving.value = false
  }
}

function openReviews() {
  navigateTo(localePath(`/seller/${props.sellerId}`))
}

const money = (n?: number) => `$${Number.isInteger(n ?? 0) ? (n ?? 0) : (n ?? 0).toFixed(2)}`
</script>

<template>
  <PopupModal v-model:open="open" :width="440" :bordered="false">
    <p v-if="loading" class="sm-loading">Загрузка…</p>

    <template v-else-if="seller">
      <div class="sm-head">
        <img :src="seller.avatarUrl || '/img/avatars/default.svg'" alt="" @error="($event.target as HTMLImageElement).src = '/img/avatars/default.svg'">
        <div>
          <div class="sm-name">{{ seller.nickname }}<span class="sm-dot" :class="{ on: seller.online }" /></div>
          <div class="sm-role">Продавец</div>
        </div>
      </div>

      <dl class="sm-list">
        <!-- Баланс -->
        <div class="sm-item">
          <dt>Баланс:</dt>
          <dd>
            <template v-if="editing.has('balance')">
              <span class="sm-cur">$</span>
              <input v-model.number="draft.balance" class="sm-input sm" type="number" min="0" step="0.01">
              <span class="sm-hold">/ {{ money(seller.hold?.amount) }}</span>
            </template>
            <template v-else>
              {{ money(seller.balance?.amount) }} <span class="sm-hold">/ {{ money(seller.hold?.amount) }}</span>
              <button type="button" class="sm-pencil" aria-label="Изменить баланс" @click="edit('balance')"><SellerPencil /></button>
            </template>
          </dd>
        </div>

        <!-- Платные привилегии -->
        <div class="sm-item">
          <dt>Платные привилегии:</dt>
          <dd>
            <select v-if="editing.has('privilege')" v-model="draft.privilege" class="sm-input sm-select">
              <option v-for="p in PRIVILEGES" :key="p.value" :value="p.value">{{ p.label }}</option>
            </select>
            <template v-else>
              <span class="sm-pill">{{ privilegeLabel(seller.privilege) }}</span>
              <button type="button" class="sm-pencil" aria-label="Изменить привилегии" @click="edit('privilege')"><SellerPencil /></button>
            </template>
          </dd>
        </div>

        <!-- Холд на вывод средств -->
        <div class="sm-item">
          <dt>Холд на вывод средств:</dt>
          <dd>
            <template v-if="editing.has('holdDays')">
              <input v-model.number="draft.holdDays" class="sm-input sm" type="number" min="0"> дн.
            </template>
            <template v-else>
              {{ seller.holdDays ?? 0 }} дн.
              <button type="button" class="sm-pencil" aria-label="Изменить холд" @click="edit('holdDays')"><SellerPencil /></button>
            </template>
          </dd>
        </div>

        <!-- Рейтинг -->
        <div class="sm-item">
          <dt>Рейтинг:</dt>
          <dd>
            <template v-if="editing.has('rating')">
              <StarRating v-model="ratingModel" :size="20" />
            </template>
            <template v-else>
              <span class="sm-stars">
                <img v-for="n in 5" :key="n" class="sm-star" :class="{ active: n <= Math.round(seller.rating ?? 0) }" src="/img/reviews/star.svg" alt="">
              </span>
              <button type="button" class="sm-eye" aria-label="Отзывы продавца" @click="openReviews">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" /><circle cx="12" cy="12" r="3" /></svg>
              </button>
              <button type="button" class="sm-pencil" aria-label="Изменить рейтинг" @click="edit('rating')"><SellerPencil /></button>
            </template>
          </dd>
        </div>
      </dl>

      <p v-if="error" class="sm-error">{{ error }}</p>

      <div v-if="dirty" class="sm-actions">
        <button type="button" class="btn-ghost" @click="cancel">Отмена</button>
        <button type="button" class="btn-dark" :disabled="saving" @click="save">
          {{ saving ? 'Сохраняем…' : 'Сохранить' }}
        </button>
      </div>
    </template>
  </PopupModal>
</template>

<style scoped>
.sm-loading { padding: 30px 0; text-align: center; color: var(--color-muted, rgba(37, 39, 41, 0.5)); }

.sm-head { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.sm-head img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; }
.sm-name { font-size: 18px; font-weight: 700; display: inline-flex; align-items: center; gap: 8px; }
.sm-dot { width: 8px; height: 8px; border-radius: 50%; background: #c4c9d2; }
.sm-dot.on { background: #04bd6c; }
.sm-role { font-size: 13px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); margin-top: 2px; }

.sm-list { display: flex; flex-direction: column; gap: 14px; margin: 0 0 20px; }
.sm-item { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.sm-list dt { font-size: 14px; color: var(--color-muted, rgba(37, 39, 41, 0.55)); }
.sm-list dd { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 15px; font-weight: 700; color: var(--color-ink, #252729); }
.sm-hold { color: var(--color-muted, rgba(37, 39, 41, 0.5)); font-weight: 600; }
.sm-cur { font-weight: 700; }
.sm-pill {
  padding: 4px 12px; border-radius: 999px; background: var(--color-surface-2, #eff2f7);
  font-size: 14px; font-weight: 700; color: var(--color-ink, #252729);
}
.sm-stars { display: inline-flex; gap: 2px; }
.sm-star { width: 18px; height: 18px; opacity: 0.25; }
.sm-star.active { opacity: 1; }

.sm-pencil, .sm-eye {
  display: inline-flex; padding: 2px; border: none; background: none;
  color: var(--color-muted, rgba(37, 39, 41, 0.4)); cursor: pointer; transition: color 0.2s ease;
}
.sm-pencil:hover, .sm-eye:hover { color: var(--color-ink, #252729); }

.sm-input {
  min-width: 0; padding: 7px 12px; border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 12px; background: var(--color-surface, #fff);
  font: inherit; font-size: 14px; font-weight: 600; color: var(--color-ink, #252729);
}
.sm-input.sm { width: 90px; }
.sm-select { min-width: 130px; cursor: pointer; }

.sm-error { font-size: 12px; font-weight: 500; color: #ff3a3a; margin: 0 0 12px; }

.sm-actions { display: flex; justify-content: center; gap: 14px; }
.btn-ghost, .btn-dark {
  padding: 12px 26px; border: none; border-radius: 14px; font-size: 15px; font-weight: 600; cursor: pointer;
}
.btn-ghost { background: var(--color-surface-2, rgba(37, 39, 41, 0.08)); color: var(--color-muted, rgba(37, 39, 41, 0.45)); }
.btn-ghost:hover { color: var(--color-ink, #252729); }
.btn-dark { background: var(--color-ink, #252729); color: var(--color-surface, #fff); }
.btn-dark:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
