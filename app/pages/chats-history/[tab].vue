<script setup lang="ts">
import type { ChatMessage, ChatSummary } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const route = useRoute()
const localePath = useLocalePath()

const TABS = {
  sellers: { kind: 'seller', title: 'Диалоги с продавцами', peer: 'Продавец' },
  admins: { kind: 'support', title: 'Обращения к администрации', peer: 'Администрация' },
  disputes: { kind: 'dispute', title: 'Споры', peer: 'Спор' },
} as const
type TabKey = keyof typeof TABS

const tabKey = computed<TabKey>(() => {
  const t = String(route.params.tab)
  return (t in TABS ? t : 'sellers') as TabKey
})
const meta = computed(() => TABS[tabKey.value])

const search = ref('')

const { data: allChats, refresh: refreshChats } = await useAsyncData(
  'chats-all',
  () => useApi().get<ChatSummary[]>('/chats').then((r) => r.data),
  { server: false },
)

const chats = computed(() => {
  const list = (allChats.value ?? []).filter((c) => c.kind === meta.value.kind)
  const q = search.value.trim().toLowerCase()
  return q
    ? list.filter((c) => c.title.toLowerCase().includes(q) || (c.orderNo ?? '').toLowerCase().includes(q))
    : list
})

const selectedId = ref<string | null>(null)
const selected = computed(() => chats.value.find((c) => c.id === selectedId.value) ?? null)

const messages = ref<ChatMessage[]>([])
const text = ref('')
const sending = ref(false)
const listEl = ref<HTMLElement | null>(null)

watch(chats, (list) => {
  if (!list.some((c) => c.id === selectedId.value)) selectedId.value = list[0]?.id ?? null
}, { immediate: true })

watch(selectedId, loadMessages)

async function loadMessages() {
  if (!selectedId.value) {
    messages.value = []
    return
  }
  messages.value = await useApi()
    .get<ChatMessage[]>(`/chats/${selectedId.value}/messages`)
    .then((r) => r.data)
  await nextTick()
  scrollBottom()
}

function scrollBottom() {
  if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
}

const guardOpen = ref(false)
const guardMatches = ref<string[]>([])

function trySend() {
  const body = text.value.trim()
  if (!body || sending.value || !selectedId.value) return
  const matches = inspectMessage(body)
  if (matches.length) {
    guardMatches.value = matches
    guardOpen.value = true
    return
  }
  send()
}

async function send() {
  const body = text.value.trim()
  if (!body || sending.value || !selectedId.value) return
  sending.value = true
  try {
    text.value = ''
    await useApi().post(`/chats/${selectedId.value}/messages`, { text: body })
    await loadMessages()
    await refreshChats()
  } finally {
    sending.value = false
  }
}

const { open: pickFile, onChange } = useFileDialog({ accept: 'image/*', multiple: false })
onChange(async (files) => {
  const file = files?.[0]
  if (!file || !selectedId.value) return
  const form = new FormData()
  form.append('file', file)
  const upload = await useApi().post<{ id: string }>('/uploads', form).then((r) => r.data)
  await useApi().post(`/chats/${selectedId.value}/messages`, { imageUploadId: upload.id })
  await loadMessages()
  await refreshChats()
})

function copy(value?: string) {
  if (value) navigator.clipboard?.writeText(value)
}

function callAdmin() {
  navigateTo(localePath('/chats-history/admins'))
}

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">{{ meta.title }}</h1></div>

    <div class="ch-search">
      <input v-model="search" type="text" placeholder="Введите имя продавца или номер заказа">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
    </div>

    <div class="ch-pane">
      <div class="ch-list">
        <button
          v-for="c in chats"
          :key="c.id"
          class="ch-row"
          :class="{ active: c.id === selectedId }"
          @click="selectedId = c.id"
        >
          <img :src="c.avatarUrl || '/img/profile/avatar.svg'" alt="">
          <div class="ch-row-main">
            <div class="ch-row-top">
              <span class="ch-row-name">{{ c.title }}<span v-if="c.online" class="ch-online" /></span>
              <span class="ch-row-time">{{ c.updatedAt ? timeOf(c.updatedAt) : '' }}</span>
            </div>
            <div class="ch-row-last">{{ c.lastMessage }}</div>
            <div v-if="c.orderNo" class="ch-row-order">Заказ №{{ c.orderNo }}</div>
          </div>
          <span v-if="c.unread" class="ch-row-unread">{{ c.unread }}</span>
        </button>

        <p v-if="!chats.length" class="ch-empty">Здесь пока нет диалогов.</p>
      </div>

      <div class="ch-conv">
        <template v-if="selected">
          <div class="ch-conv-head">
            <div class="ch-conv-peer">
              <img :src="selected.avatarUrl || '/img/profile/avatar.svg'" alt="">
              <div>
                <div class="ch-conv-name">{{ selected.title }}<span v-if="selected.online" class="ch-online" /></div>
                <div class="ch-conv-role">{{ meta.peer }}</div>
              </div>
            </div>
            <div class="ch-conv-order">
              <div v-if="selected.orderNo" class="ch-conv-order-no">ЗАКАЗ №{{ selected.orderNo }}</div>
              <button v-if="tabKey !== 'admins'" type="button" class="ch-call-admin" @click="callAdmin">Позвать администратора</button>
            </div>
          </div>

          <div ref="listEl" class="ch-messages">
            <template v-for="m in messages" :key="m.id">
              <div v-if="m.productPayload" class="ch-delivered">
                <div class="ch-delivered-title">🎁 Ваш товар</div>
                <code>{{ m.productPayload }}</code>
                <button class="ch-copy" @click="copy(m.productPayload)">Копировать</button>
              </div>
              <template v-else>
                <ChatImage v-if="m.imageUrl" :src="m.imageUrl" :align="m.author === 'me' ? 'me' : 'them'" />
                <div v-if="m.text" class="ch-msg" :class="m.author === 'me' ? 'ch-msg--me' : 'ch-msg--them'">
                  <span>{{ m.text }}</span>
                  <span class="ch-msg-time">{{ timeOf(m.createdAt) }}</span>
                </div>
              </template>
            </template>
            <p v-if="!messages.length" class="ch-empty ch-empty--center">Сообщений пока нет.</p>
          </div>

          <form class="ch-input" @submit.prevent="trySend">
            <button type="button" class="ch-attach" aria-label="Прикрепить файл" @click="pickFile()">
              <IconAttach />
            </button>
            <input v-model="text" type="text" placeholder="Введите сообщение">
            <button type="submit" class="ch-send" :disabled="sending" aria-label="Отправить">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4 20-7z" /></svg>
            </button>
          </form>
        </template>

        <div v-else class="ch-conv-empty">Выберите диалог слева.</div>
      </div>
    </div>

    <ChatGuardModal v-model:open="guardOpen" :matches="guardMatches" @confirm="send" />
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; margin-bottom: 20px; }

/* Search */
.ch-search {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 22px;
  border-radius: 18px;
  background: var(--color-surface, #fff);
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  margin-bottom: 18px;
}
.ch-search input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-ink, #252729);
  font-size: 16px;
}
.ch-search input::placeholder { color: var(--color-muted, rgba(37, 39, 41, 0.4)); }

/* Two-pane */
.ch-pane {
  display: grid;
  grid-template-columns: minmax(280px, 380px) 1fr;
  gap: 18px;
  height: 62vh;
  min-height: 460px;
}

/* List */
.ch-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  padding-right: 4px;
}
.ch-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  width: 100%;
  padding: 14px 16px;
  border: 2px solid transparent;
  border-radius: 18px;
  background: var(--color-surface, #fff);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.ch-row:hover { border-color: var(--color-line, rgba(37, 39, 41, 0.14)); }
.ch-row.active { border-color: var(--color-ink, #252729); }
.ch-row img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.ch-row-main { flex: 1; min-width: 0; }
.ch-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ch-row-name { font-weight: 700; font-size: 16px; display: inline-flex; align-items: center; gap: 6px; }
.ch-row-time { font-size: 12px; color: var(--color-muted, rgba(37, 39, 41, 0.45)); flex-shrink: 0; }
.ch-row-last {
  font-size: 14px; color: var(--color-muted, rgba(37, 39, 41, 0.55)); margin-top: 3px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ch-row-order { font-size: 12px; font-weight: 600; color: var(--color-muted, rgba(37, 39, 41, 0.5)); margin-top: 4px; }
.ch-row-unread {
  min-width: 22px; height: 22px; padding: 0 7px; border-radius: 11px; background: #ff3a3a; color: #fff;
  font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.ch-online { width: 8px; height: 8px; border-radius: 50%; background: #04bd6c; display: inline-block; }

/* Conversation */
.ch-conv {
  display: flex;
  flex-direction: column;
  background: var(--color-surface, #fff);
  border-radius: 22px;
  overflow: hidden;
}
.ch-conv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.08));
}
.ch-conv-peer { display: flex; align-items: center; gap: 12px; }
.ch-conv-peer img { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; }
.ch-conv-name { font-weight: 700; font-size: 17px; display: inline-flex; align-items: center; gap: 6px; }
.ch-conv-role { font-size: 13px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); margin-top: 2px; }
.ch-conv-order { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.ch-conv-order-no { font-size: 13px; font-weight: 700; letter-spacing: 0.02em; }
.ch-call-admin {
  padding: 8px 16px; border: 1px solid var(--color-line, rgba(37, 39, 41, 0.2)); border-radius: 12px;
  background: transparent; color: var(--color-ink, #252729); font-size: 13px; font-weight: 600; cursor: pointer;
  transition: border-color 0.2s ease;
}
.ch-call-admin:hover { border-color: var(--color-ink, #252729); }

.ch-messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.ch-msg { max-width: 72%; padding: 10px 15px; border-radius: 18px; font-size: 15px; line-height: 1.4; position: relative; }
.ch-msg--me { align-self: flex-end; background: #252729; color: #fff; }
.ch-msg--them { align-self: flex-start; background: var(--color-surface-2, #eff2f7); color: var(--color-ink, #252729); }
.ch-msg-time { display: block; font-size: 10px; opacity: 0.6; text-align: right; margin-top: 4px; }
.ch-delivered {
  align-self: stretch; background: rgba(4, 189, 108, 0.1); border: 1px solid #04bd6c;
  border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 10px;
}
.ch-delivered-title { font-weight: 700; color: #04bd6c; }
.ch-delivered code { font-size: 14px; word-break: break-all; }
.ch-copy { align-self: flex-start; cursor: pointer; background: #252729; color: #fff; border-radius: 8px; padding: 6px 14px; font-size: 13px; }

.ch-input { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-top: 1px solid var(--color-line, rgba(37, 39, 41, 0.1)); }
.ch-input input { flex: 1; border: none; outline: none; background: transparent; color: inherit; font-size: 15px; }
.ch-attach, .ch-send {
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
  border: none; background: none; cursor: pointer; color: var(--color-ink, #252729);
}
.ch-send {
  width: 42px; height: 42px; border-radius: 50%; background: #252729; color: #fff;
}
.ch-send:disabled { opacity: 0.5; cursor: default; }
.ch-attach { color: var(--color-muted, rgba(37, 39, 41, 0.55)); }
.ch-attach:hover { color: var(--color-ink, #252729); }

.ch-empty { color: var(--color-muted, rgba(37, 39, 41, 0.5)); font-size: 15px; padding: 20px 8px; }
.ch-empty--center { margin: auto; }
.ch-conv-empty { margin: auto; color: var(--color-muted, rgba(37, 39, 41, 0.5)); font-size: 16px; }

@media (max-width: 900px) {
  .ch-pane { grid-template-columns: 1fr; height: auto; }
  .ch-conv { min-height: 420px; }
}
</style>
