<script setup lang="ts">

const reviews = [
  { name: 'Hndrx', text: 'Какой-то отзыв про то, какие мы все хорошие и замечательные', rating: 5 },
  { name: 'Никита', text: 'Какой-то отзыв про то, какие мы не оч', rating: 2 },
  { name: 'Qula', text: 'Какой-то отзыв про то, какие мы все хорошие и замечательные', rating: 4 },
  { name: 'oplatasexom', text: 'Какой-то отзыв про то, какие мы все хорошие и замечательные', rating: 4 },
  { name: 'soiltude', text: 'Какой-то отзыв про то, какие мы все хорошие и замечательные', rating: 5 },
  { name: 'hellpath', text: 'Какой-то отзыв про то, какие мы все хорошие и замечательные', rating: 3 },
]

const PER_VIEW = 2
const page = ref(0)
const pageCount = computed(() => Math.ceil(reviews.length / PER_VIEW))
const viewportEl = ref<HTMLElement | null>(null)
const offset = ref(0)
function applyOffset() {
  const w = viewportEl.value?.getBoundingClientRect().width ?? 0
  offset.value = page.value * w
}
function move(dir: number) {
  page.value = (page.value + dir + pageCount.value) % pageCount.value
  applyOffset()
}
function goTo(p: number) {
  page.value = p
  applyOffset()
}
const trackStyle = computed(() => ({ transform: `translateX(-${offset.value}px)` }))

onMounted(applyOffset)
useEventListener(window, 'resize', applyOffset)
</script>

<template>
  <div class="svc">
    <div class="svc-title">Отзывы о нашей работе</div>

    <div class="svc-carousel">
      <button class="svc-arrow" aria-label="Предыдущие" @click="move(-1)">
        <img src="/img/reviews/arrow-left.svg" alt="">
      </button>

      <div ref="viewportEl" class="svc-viewport">
        <div class="svc-track" :style="trackStyle">
          <div v-for="(r, i) in reviews" :key="i" class="svc-slide">
            <div class="svc-card">
              <img class="svc-avatar" src="/img/reviews/avatar.svg" alt="">
              <div class="svc-name">{{ r.name }}</div>
              <div class="svc-text">“{{ r.text }}”</div>
              <div class="svc-stars">
                <img
                  v-for="n in 5"
                  :key="n"
                  class="svc-star"
                  :class="{ active: n <= r.rating }"
                  src="/img/reviews/star.svg"
                  alt=""
                >
              </div>
            </div>
          </div>
        </div>
      </div>

      <button class="svc-arrow" aria-label="Следующие" @click="move(1)">
        <img src="/img/reviews/arrow-right.svg" alt="">
      </button>
    </div>

    <div class="svc-dots">
      <button
        v-for="p in pageCount"
        :key="p"
        class="svc-dot"
        :class="{ active: p - 1 === page }"
        :aria-label="`Страница ${p}`"
        @click="goTo(p - 1)"
      />
    </div>
  </div>
</template>

<style scoped>
.svc {
  margin: 40px 0 60px;
}
.svc-title {
  font-size: clamp(26px, 3vw, 40px);
  font-weight: 700;
  text-align: center;
  color: var(--color-ink, #252729);
  margin-bottom: 48px;
}
.svc-carousel {
  display: flex;
  align-items: center;
  gap: 20px;
}
.svc-viewport {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.svc-track {
  display: flex;
  transition: transform 0.4s ease;
}
@media (prefers-reduced-motion: reduce) {
  .svc-track { transition: none; }
}
.svc-slide {
  flex: 0 0 50%;
  box-sizing: border-box;
  padding: 0 12px;
}
.svc-card {
  height: 100%;
  min-height: 288px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
  padding: 30px 28px 34px;
  border-radius: 32px;
  background: var(--color-surface-2, #eff2f7);
}
.svc-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}
.svc-name {
  font-size: 22px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.svc-text {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
  margin: 0;
}
.svc-stars {
  display: flex;
  gap: 6px;
  margin-top: auto;
}
.svc-star {
  width: 20px;
  height: 20px;
  opacity: 0.28;
}
.svc-star.active {
  opacity: 1;
}
.svc-arrow {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.1));
  border-radius: 50%;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.svc-arrow:hover {
  border-color: var(--color-ink, #252729);
}
.svc-arrow img {
  width: 20px;
  height: 20px;
}
.svc-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}
.svc-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--color-line, rgba(37, 39, 41, 0.2));
  cursor: pointer;
  transition: background 0.2s ease, width 0.2s ease;
}
.svc-dot.active {
  width: 22px;
  border-radius: 4px;
  background: var(--color-ink, #252729);
}

@media (max-width: 720px) {
  .svc-slide {
    flex-basis: 100%;
  }
}
</style>
