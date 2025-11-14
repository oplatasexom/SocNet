<script setup lang="ts">

useHead({ title: 'SocNet | Новости' })

const news = [
  { date: '12.07.2026', title: 'Обновление баланса и промокодов', text: 'Добавили пополнение баланса, промокоды на пополнение и полную историю транзакций прямо в профиле — всё в пару кликов.', gradient: 'linear-gradient(135deg, #3abcff, #6a8bff)' },
  { date: '05.07.2026', title: 'Центр уведомлений', text: 'Теперь уведомления можно тонко настроить и получать в Telegram. Загляните в настройки уведомлений в личном кабинете.', gradient: 'linear-gradient(135deg, #8b5cf6, #d946ef)' },
  { date: '28.06.2026', title: 'Новые продавцы и категории', text: 'Каталог пополнился новыми проверенными продавцами и площадками — теперь их 15, от Avito и Google до Telegram и VPN.', gradient: 'linear-gradient(135deg, #04bd6c, #3abcff)' },
  { date: '20.06.2026', title: 'Кабинет продавца', text: 'Запустили полноценный кабинет: управление товаром, заказы, платные привилегии, вывод средств и работа с API.', gradient: 'linear-gradient(135deg, #ff8a3a, #ff3a7a)' },
  { date: '14.06.2026', title: 'Живой поиск', text: 'Поиск подсказывает подходящие товары и продавцов ещё до нажатия Enter — сгруппированные по категориям.', gradient: 'linear-gradient(135deg, #f5b301, #ff6a3a)' },
  { date: '02.06.2026', title: 'Тёмная тема', text: 'Причесали тёмную тему по всему сайту: иконки, графики и карточки теперь одинаково читаются в обеих темах.', gradient: 'linear-gradient(135deg, #0ea5e9, #22d3ee)' },
]

const perView = ref(3)
const page = ref(0)
const pageCount = computed(() => Math.max(1, Math.ceil(news.length / perView.value)))
const slideBasis = computed(() => `${100 / perView.value}%`)

const viewportEl = ref<HTMLElement | null>(null)
const offset = ref(0)
function applyOffset() {
  const w = viewportEl.value?.getBoundingClientRect().width ?? 0
  offset.value = page.value * w
}
const trackStyle = computed(() => ({ transform: `translateX(-${offset.value}px)` }))

function move(dir: number) {
  page.value = (page.value + dir + pageCount.value) % pageCount.value
  applyOffset()
}
function goTo(p: number) {
  page.value = p
  applyOffset()
}

function onResize() {
  const w = window.innerWidth
  perView.value = w <= 640 ? 1 : w <= 980 ? 2 : 3
  if (page.value > pageCount.value - 1) page.value = pageCount.value - 1
  applyOffset()
}

onMounted(() => {
  onResize()
})
useEventListener(window, 'resize', onResize)
</script>

<template>
  <div class="news">
    <h1 class="news-heading">Новости</h1>

    <div class="news-carousel">
      <button class="news-arrow" aria-label="Предыдущие" @click="move(-1)">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg>
      </button>

      <div ref="viewportEl" class="news-viewport">
        <div class="news-track" :style="trackStyle">
          <div v-for="(n, i) in news" :key="i" class="news-slide" :style="{ flexBasis: slideBasis }">
            <article class="news-card">
              <div class="news-card-img" :style="{ backgroundImage: n.gradient }" />
              <div class="news-card-body">
                <div class="news-card-head">
                  <h2 class="news-card-title">{{ n.title }}</h2>
                  <span class="news-card-date">{{ n.date }}</span>
                </div>
                <p class="news-card-text">{{ n.text }}</p>
              </div>
            </article>
          </div>
        </div>
      </div>

      <button class="news-arrow" aria-label="Следующие" @click="move(1)">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </div>

    <div class="news-dots">
      <button
        v-for="p in pageCount"
        :key="p"
        class="news-dot"
        :class="{ active: p - 1 === page }"
        :aria-label="`Страница ${p}`"
        @click="goTo(p - 1)"
      />
    </div>
  </div>
</template>

<style scoped>
.news {
  margin: 30px 0 60px;
}
.news-heading {
  font-size: clamp(30px, 3.4vw, 44px);
  font-weight: 700;
  color: var(--color-ink, #252729);
  margin-bottom: 34px;
}
.news-carousel {
  display: flex;
  align-items: center;
  gap: 20px;
}
.news-viewport {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.news-track {
  display: flex;
  transition: transform 0.4s ease;
}
@media (prefers-reduced-motion: reduce) {
  .news-track { transition: none; }
}
.news-slide {
  flex-grow: 0;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 0 12px;
}
.news-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  overflow: hidden;
  background: var(--color-surface, #fff);
  box-shadow: 0 18px 44px rgba(37, 39, 41, 0.08);
}
.news-card-img {
  height: 190px;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}
.news-card-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px 24px 26px;
}
.news-card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.news-card-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--color-ink, #252729);
  line-height: 1.25;
}
.news-card-date {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.news-card-text {
  font-size: 15px;
  line-height: 1.6;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
.news-arrow {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 50%;
  background: transparent;
  color: var(--color-ink, #252729);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}
.news-arrow:hover {
  border-color: var(--color-ink, #252729);
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
}

.news-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}
.news-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--color-line, rgba(37, 39, 41, 0.2));
  cursor: pointer;
  transition: background 0.2s ease, width 0.2s ease;
}
.news-dot.active {
  width: 22px;
  border-radius: 4px;
  background: var(--color-ink, #252729);
}
</style>
