<script setup lang="ts">
import type { ChatMessage } from '~/types/domain'

const auth = useAuthStore()
const localePath = useLocalePath()

type View = 'menu' | 'chat' | 'review'
const open = useSupportChat()
const orderContext = useSupportOrderContext()
const view = ref<View>('menu')

watch(open, async (isOpen) => {
  if (!isOpen || !orderContext.value) return
  const orderNo = orderContext.value
  orderContext.value = null
  if (!auth.isAuthenticated) {
    open.value = false
    await navigateTo(localePath('/auth/login'))
    return
  }
  view.value = 'chat'
  await loadMessages()
  if (!text.value) text.value = `Здравствуйте! У меня вопрос по заказу №${orderNo}. `
})

const messages = ref<ChatMessage[]>([])
const text = ref('')
const sending = ref(false)

const rating = ref(0)
const reviewText = ref('')

const links = [
  { label: 'FAQ | База знаний', to: '/faq' },
  { label: 'Для продавцов', to: '/for-sellers' },
  { label: 'Правила магазина', to: '/rules' },
]

async function contactSupport() {
  if (!auth.isAuthenticated) {
    open.value = false
    await navigateTo(localePath('/auth/login'))
    return
  }
  view.value = 'chat'
  await loadMessages()
}

async function loadMessages() {
  messages.value = await useApi().get<ChatMessage[]>('/support/chat/messages').then((r) => r.data)
  await nextTick()
  scrollBottom()
}

const listEl = ref<HTMLElement | null>(null)
function scrollBottom() {
  if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
}

async function send() {
  const body = text.value.trim()
  if (!body || sending.value) return
  sending.value = true
  try {
    text.value = ''
    await useApi().post('/support/chat/messages', { text: body })
    await loadMessages()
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
  await useApi().post('/support/chat/messages', { imageUploadId: upload.id })
  await loadMessages()
})

async function submitReview() {
  if (!rating.value) return
  await useApi().post('/support/review', { rating: rating.value, text: reviewText.value })
  rating.value = 0
  reviewText.value = ''
  view.value = 'menu'
}

function closeWidget() {
  open.value = false
  view.value = 'menu'
}
</script>

<template>
  <div class="sc-widget">
    <!-- Floating button -->
    <button v-if="!open" class="sc-fab" aria-label="Чат с поддержкой" @click="open = true">
      <span class="sc-fab-tooltip">Есть вопрос? <br> Свяжитесь с нами</span>
      <img src="/img/support-chat/support.svg" alt="" @error="($event.target as HTMLImageElement).src = '/img/catigories/support.svg'">
    </button>

    <!-- Panel -->
    <div v-else class="sc-panel">
      <div class="sc-header">
        <div class="sc-header-title">
          <img src="/img/support-chat/support.svg" alt="">
          <span>Чат с поддержкой</span>
        </div>
        <button class="sc-header-close" aria-label="Закрыть" @click="closeWidget">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>

      <!-- Menu view -->
      <template v-if="view === 'menu'">
        <div class="sc-body">
          <NuxtLinkLocale v-for="l in links" :key="l.to" :to="l.to" class="sc-item" @click="closeWidget">
            {{ l.label }}
          </NuxtLinkLocale>
          <a href="#" class="sc-item" @click.prevent>Поддержка в Telegram</a>
          <button class="sc-item" @click="view = 'review'">Прочитать / Оставить отзыв</button>
        </div>
        <div class="sc-footer">
          <button class="btn btn-black sc-primary" @click="contactSupport">Связаться с поддержкой</button>
        </div>
      </template>

      <!-- Chat view -->
      <template v-else-if="view === 'chat'">
        <div ref="listEl" class="sc-messages">
          <template v-for="m in messages" :key="m.id">
            <!-- Photos render frameless (no bubble) and open fullscreen. -->
            <ChatImage v-if="m.imageUrl" :src="m.imageUrl" :align="m.author === 'me' ? 'me' : 'them'" />
            <div
              v-if="m.text"
              class="sc-msg"
              :class="m.author === 'me' ? 'sc-msg--me' : 'sc-msg--them'"
            >
              <span>{{ m.text }}</span>
            </div>
          </template>
        </div>
        <form class="sc-input" @submit.prevent="send">
          <button type="button" class="sc-attach" aria-label="Прикрепить" @click="pickFile()"><IconAttach /></button>
          <input v-model="text" type="text" placeholder="Введите сообщение">
          <button type="submit" class="sc-send" :disabled="sending" aria-label="Отправить">➤</button>
        </form>
      </template>

      <!-- Review view -->
      <template v-else>
        <div class="sc-review">
          <div class="sc-review-title">Ваш отзыв</div>
          <textarea v-model="reviewText" class="sc-review-textarea" placeholder="Напишите отзыв..." />
          <div class="sc-review-rating">
            <img
              v-for="n in 5"
              :key="n"
              class="sc-review-star"
              :class="{ active: n <= rating }"
              src="/img/reviews_about_service/star.svg"
              alt=""
              @error="($event.target as HTMLImageElement).src = '/img/reviews/star.svg'"
              @click="rating = n"
            >
          </div>
          <button class="btn btn-black sc-primary" @click="submitReview">Отправить</button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.sc-widget {
  position: fixed;
  right: 32px;
  bottom: 32px;
  z-index: 9000;
}

/* Floating button */
.sc-fab {
  position: relative;
  width: 64px;
  height: 64px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: #252729;
  cursor: pointer;
  box-shadow: 0 12px 30px rgba(37, 39, 41, 0.35);
  transition: transform 0.2s ease;
}
.sc-fab:hover {
  transform: translateY(-2px);
}
.sc-fab img {
  width: 28px;
  height: 28px;
  filter: brightness(0) invert(1);
}
.sc-fab-tooltip {
  position: absolute;
  right: 76px;
  bottom: 8px;
  white-space: nowrap;
  background: #252729;
  color: #f8faff;
  padding: 10px 14px;
  border-radius: 16px 16px 0 16px;
  font-size: 13px;
  line-height: 1.3;
  opacity: 0;
  transform: translateX(6px);
  transition: opacity 0.2s ease, transform 0.2s ease;
  pointer-events: none;
}
.sc-fab:hover .sc-fab-tooltip {
  opacity: 1;
  transform: translateX(0);
}

/* Panel */
.sc-panel {
  width: 360px;
  max-width: calc(100vw - 48px);
  max-height: 72vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 24px;
  background: var(--color-surface, #fff);
  box-shadow: 0 24px 60px rgba(37, 39, 41, 0.28);
}
.sc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
  background: #252729;
  color: #f8faff;
}
.sc-header-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 17px;
  font-weight: 600;
}
.sc-header-title img {
  width: 22px;
  height: 22px;
  filter: brightness(0) invert(1);
}
.sc-header-close {
  display: inline-flex;
  border: none;
  background: none;
  color: #f8faff;
  cursor: pointer;
  opacity: 0.8;
  transition: opacity 0.2s ease;
}
.sc-header-close:hover {
  opacity: 1;
}

/* Menu */
.sc-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px;
  overflow-y: auto;
}
.sc-item {
  display: block;
  width: 100%;
  padding: 15px 18px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.16));
  border-radius: 18px;
  background: none;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}
.sc-item:hover {
  border-color: var(--color-ink, #252729);
  color: var(--color-ink, #252729);
}
.sc-footer {
  display: flex;
  justify-content: center;
  padding: 0 22px 22px;
}
.sc-primary {
  margin: 0;
  width: 100%;
  max-width: 260px;
  height: 52px;
  border-radius: 18px;
  font-size: 16px;
}

/* Chat */
.sc-messages {
  flex: 1;
  min-height: 220px;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sc-msg {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.35;
}
.sc-msg--me {
  align-self: flex-end;
  background: var(--color-brand, #3abcff);
  color: #fff;
}
.sc-msg--them {
  align-self: flex-start;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
}
.sc-input {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line, rgba(37, 39, 41, 0.1));
}
.sc-input input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-ink, #252729);
  font-size: 14px;
}
.sc-attach,
.sc-send {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 18px;
  color: var(--color-ink, #252729);
}
.sc-send:disabled {
  opacity: 0.5;
  cursor: default;
}

/* Review */
.sc-review {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.sc-review-title {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
}
.sc-review-textarea {
  min-height: 120px;
  resize: vertical;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.13));
  border-radius: 18px;
  padding: 14px 16px;
  background: transparent;
  color: var(--color-ink, #252729);
  font-size: 15px;
  outline: none;
}
.sc-review-textarea:focus {
  border-color: var(--color-ink, #252729);
}
.sc-review-rating {
  display: flex;
  justify-content: center;
  gap: 6px;
}
.sc-review-star {
  width: 26px;
  height: 26px;
  cursor: pointer;
  opacity: 0.32;
  transition: opacity 0.15s ease;
}
.sc-review-star.active {
  opacity: 1;
}
</style>
