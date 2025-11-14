<script setup lang="ts">
import type { ChatMessage } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const route = useRoute()
const chatId = computed(() => route.params.id as string)

const messages = ref<ChatMessage[]>([])
const text = ref('')
const sending = ref(false)
const listEl = ref<HTMLElement | null>(null)

async function load() {
  messages.value = await useApi()
    .get<ChatMessage[]>(`/chats/${chatId.value}/messages`)
    .then((r) => r.data)
  await nextTick()
  if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
}

const guardOpen = ref(false)
const guardMatches = ref<string[]>([])

function trySend() {
  const body = text.value.trim()
  if (!body || sending.value) return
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
  if (!body || sending.value) return
  sending.value = true
  try {
    text.value = ''
    await useApi().post(`/chats/${chatId.value}/messages`, { text: body })
    await load()
  } finally {
    sending.value = false
  }
}

const { open: pickFile, onChange } = useFileDialog({ accept: 'image/*', multiple: false })
onChange(async (files) => {
  const file = files?.[0]
  if (!file) return
  const form = new FormData()
  form.append('file', file)
  const upload = await useApi().post<{ id: string }>('/uploads', form).then((r) => r.data)
  await useApi().post(`/chats/${chatId.value}/messages`, { imageUploadId: upload.id })
  await load()
})

function copy(text?: string) {
  if (text) navigator.clipboard?.writeText(text)
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  load()
  timer = setInterval(load, 4000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="main">
    <div class="header">
      <h1 class="main-title">Чат с продавцом</h1>
      <NuxtLinkLocale to="/chats-history" class="clear-cart">Все чаты</NuxtLinkLocale>
    </div>

    <div class="seller-chat">
      <div ref="listEl" class="seller-chat-messages">
        <template v-for="m in messages" :key="m.id">
          <!-- Delivered goods -->
          <div v-if="m.productPayload" class="delivered-card">
            <div class="delivered-title">🎁 Ваш товар</div>
            <code>{{ m.productPayload }}</code>
            <button class="copy-btn" @click="copy(m.productPayload)">Копировать</button>
          </div>
          <!-- Normal message -->
          <template v-else>
            <!-- Photos render frameless (no bubble) and open fullscreen. -->
            <ChatImage v-if="m.imageUrl" :src="m.imageUrl" :align="m.author === 'me' ? 'me' : 'them'" />
            <div v-if="m.text" class="chat-msg" :class="m.author === 'me' ? 'chat-msg--me' : 'chat-msg--them'">
              <span>{{ m.text }}</span>
            </div>
          </template>
        </template>

        <p v-if="!messages.length" class="seller-chat-empty">Сообщений пока нет.</p>
      </div>

      <form class="seller-chat-input" @submit.prevent="trySend">
        <button type="button" class="attach" aria-label="Прикрепить фото" @click="pickFile()"><IconAttach /></button>
        <input v-model="text" type="text" placeholder="Введите сообщение">
        <button type="submit" class="send" :disabled="sending" aria-label="Отправить">➤</button>
      </form>
    </div>

    <ChatGuardModal v-model:open="guardOpen" :matches="guardMatches" @confirm="send" />
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.seller-chat {
  display: flex; flex-direction: column;
  height: 62vh; background: var(--color-surface, #fff); border-radius: 24px; overflow: hidden;
}
.seller-chat-messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.chat-msg { max-width: 70%; padding: 12px 16px; border-radius: 18px; font-size: 15px; line-height: 1.4; }
.chat-msg--me { align-self: flex-end; background: #3abcff; color: #fff; }
.chat-msg--them { align-self: flex-start; background: var(--color-surface-2, #eff2f7); color: var(--color-ink, #252729); }
.delivered-card {
  align-self: stretch; background: rgba(4, 189, 108, 0.1); border: 1px solid #04bd6c;
  border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 10px;
}
.delivered-title { font-weight: 700; color: #04bd6c; }
.delivered-card code { font-size: 14px; word-break: break-all; }
.copy-btn { align-self: flex-start; cursor: pointer; background: #252729; color: #fff; border-radius: 8px; padding: 6px 14px; font-size: 13px; }
.seller-chat-input { display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-top: 1px solid var(--color-line, rgba(37,39,41,.1)); }
.seller-chat-input input { flex: 1; border: none; outline: none; background: transparent; color: inherit; font-size: 15px; }
.seller-chat-input .attach, .seller-chat-input .send { cursor: pointer; font-size: 20px; background: none; }
.seller-chat-empty { text-align: center; color: var(--color-muted, rgba(37,39,41,.5)); margin: auto; }
</style>
