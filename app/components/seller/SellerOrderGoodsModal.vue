<script setup lang="ts">
import type { Order } from '~/types/domain'
import { WARRANTY_STATUS } from '~/utils/status'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ order: Order }>()

const PAGE = 3
const shown = ref(PAGE)
const notice = ref('')

watch(open, (v) => {
  if (v) shown.value = PAGE
})

const files = computed(() => props.order.deliveredFiles ?? [])
const visible = computed(() => files.value.slice(0, shown.value))
const hasMore = computed(() => files.value.length > shown.value)

const payload = computed(() =>
  props.order.items.map((i) => i.deliveredPayload).filter(Boolean).join('\n'),
)

const title = computed(() => (props.order.deliveryMode === 'auto' ? 'Файлы заказа' : 'Выданный товар'))

function flash(m: string) {
  notice.value = m
  setTimeout(() => (notice.value = ''), 2000)
}

async function copyPayload() {
  try {
    await navigator.clipboard.writeText(payload.value)
    flash('Скопировано в буфер обмена')
  } catch {
    flash('Браузер запретил доступ к буферу обмена')
  }
}

function downloadFile(name: string, url?: string) {
  const a = document.createElement('a')
  a.href = url || '#'
  a.download = name
  a.click()
}
</script>

<template>
  <PopupModal v-model:open="open" :width="520" :bordered="false">
    <h2 class="gd-title">{{ title }} · {{ order.orderNo }}</h2>

    <div v-if="files.length" class="gd-table">
      <div class="gd-head">
        <span class="gd-col-n">№</span>
        <span class="gd-col-name">Название</span>
        <span class="gd-col-w">Гарантия</span>
        <span class="gd-col-a">Управление</span>
      </div>

      <div v-for="(f, i) in visible" :key="f.id" class="gd-row">
        <span class="gd-col-n gd-num">{{ i + 1 }}</span>
        <span class="gd-col-name gd-name">
          <SellerFileIcon :name="f.name" />
          {{ f.name }}
        </span>
        <span class="gd-col-w gd-warranty">
          <StatusBadge :meta="WARRANTY_STATUS[f.warrantyStatus]" size="sm" />
          <span v-if="f.warrantyStatus === 'active' && remainingLabel(f.warrantyEndsAt)" class="gd-left">
            ({{ remainingLabel(f.warrantyEndsAt) }})
          </span>
        </span>
        <span class="gd-col-a">
          <button type="button" class="gd-dl" @click="downloadFile(f.name, f.url)">Скачать файл</button>
        </span>
      </div>

      <button v-if="hasMore" type="button" class="gd-more" @click="shown += PAGE">Показать ещё</button>
    </div>

    <template v-else-if="payload">
      <p class="gd-label">Товар, выданный покупателю:</p>
      <pre class="gd-payload">{{ payload }}</pre>
      <div class="gd-actions">
        <button type="button" class="btn-dark" @click="copyPayload">Копировать</button>
      </div>
    </template>

    <p v-else class="gd-empty">По этому заказу товар ещё не выдан.</p>

    <p v-if="notice" class="gd-notice">{{ notice }}</p>
  </PopupModal>
</template>

<style scoped>
.gd-title {
  margin: 0 0 22px;
  padding-right: 34px;
  font-size: 17px;
  font-weight: 700;
}

.gd-table {
  border-radius: 20px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.03));
  padding: 6px 14px 14px;
}
.gd-head,
.gd-row {
  display: grid;
  grid-template-columns: 34px 1fr 150px 118px;
  align-items: center;
  gap: 8px;
}
.gd-head {
  padding: 12px 4px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.gd-row {
  padding: 12px 4px;
  border-top: 1px solid var(--color-line, rgba(37, 39, 41, 0.06));
}
.gd-col-w,
.gd-col-a {
  justify-self: center;
  text-align: center;
}
.gd-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.1));
  border-radius: 50%;
  font-size: 11px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.gd-name {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 15px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gd-warranty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.gd-left {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.gd-dl {
  padding: 9px 14px;
  border: none;
  border-radius: 12px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.gd-more {
  display: block;
  margin: 16px auto 0;
  padding: 12px 26px;
  border: none;
  border-radius: 16px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.gd-label {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.gd-payload {
  max-height: 220px;
  overflow: auto;
  margin: 0;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
}
.gd-actions {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
.btn-dark {
  padding: 13px 26px;
  border: none;
  border-radius: 16px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.gd-empty,
.gd-notice {
  margin: 12px 0 0;
  font-size: 14px;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.gd-notice {
  color: var(--color-success, #04bd6c);
  font-weight: 600;
}
</style>
