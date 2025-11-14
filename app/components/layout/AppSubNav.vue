<script setup lang="ts">

withDefaults(defineProps<{ promo?: boolean }>(), { promo: true })

const { toggle, isDark } = useTheme()
const { locale, setLocale } = useI18n()
const localePath = useLocalePath()
const supportOpen = useSupportChat()

function openSupport() {
  helpOpen.value = false
  supportOpen.value = true
}

const catalogOpen = ref(false)
const langOpen = ref(false)
const helpOpen = ref(false)
const catalogRoot = ref<HTMLElement | null>(null)
const langRoot = ref<HTMLElement | null>(null)
const helpRoot = ref<HTMLElement | null>(null)
onClickOutside(catalogRoot, () => (catalogOpen.value = false))
onClickOutside(langRoot, () => (langOpen.value = false))
onClickOutside(helpRoot, () => (helpOpen.value = false))

const lightVar = computed(() => (isDark.value ? '' : 'light'))

const { tree, ensureLoaded } = useCategoryTitles()
onMounted(ensureLoaded)
const platforms = computed(() =>
  tree.value.map((c) => ({
    letter: c.title.charAt(0).toUpperCase(),
    name: c.title,
    logo: c.iconUrl || `/img/catigories/${c.slug}.svg`,
    slug: c.slug,
  })),
)

const langs = [
  { code: 'ru' as const, label: 'Русский', flag: '/img/support/RU.png' },
  { code: 'en' as const, label: 'English', flag: '/img/support/eng.svg' },
]
const currentLang = computed(() => langs.find((l) => l.code === locale.value) ?? langs[0]!)

async function chooseLang(code: 'ru' | 'en') {
  langOpen.value = false
  if (code !== locale.value) await setLocale(code)
}
function goCatalog(slug: string) {
  catalogOpen.value = false
  navigateTo({ path: localePath('/catalog'), query: slug ? { category: slug } : {} })
}
</script>

<template>
  <div class="info">
    <div class="container">
      <div class="btns-info">
        <div class="btn-left">
          <div ref="catalogRoot" class="dropdown">
            <button class="btn btn-info btn-dropdown catalog-btn" :class="{ active: catalogOpen }" @click="catalogOpen = !catalogOpen">
              Каталог
              <img class="arrowDown" src="/img/support/arrowDown.svg" alt="">
            </button>

            <ul class="catalog-list" :class="[{ show: catalogOpen }, lightVar]">
              <li v-for="p in platforms" :key="p.slug" class="catalog-list-item" @click="goCatalog(p.slug)">
                <div class="first-letter">{{ p.letter }}</div>
                <a href="#" @click.prevent>
                  <div class="catalog-item">
                    <div class="item-info">
                      <img class="catalog-logo" :src="p.logo" alt="">
                      <div class="catalog-item-text">{{ p.name }}</div>
                    </div>
                    <img class="arrowRight" src="/img/support/arrowRight.svg" alt="">
                  </div>
                </a>
              </li>
              <li class="catalog-list-item" @click="goCatalog('')">
                <div class="catalog-item">
                  <div class="item-info">
                    <div class="catalog-item-text">Посмотреть все...</div>
                  </div>
                  <img class="arrowRight" src="/img/support/arrowRight.svg" alt="">
                </div>
              </li>
            </ul>
          </div>

          <button class="btn btn-info theme" :aria-label="isDark ? 'Светлая тема' : 'Тёмная тема'" @click="toggle">
            <IconTheme :dark="isDark" />
          </button>

          <!-- Language switcher: flag + code + chevron -->
          <div ref="langRoot" class="dropdown lang">
            <button class="btn btn-info lang-btn" :class="{ active: langOpen }" aria-label="Сменить язык" @click="langOpen = !langOpen">
              <img class="lang-flag" :src="currentLang.flag" alt="">
              <span class="lang-code">{{ currentLang.code.toUpperCase() }}</span>
              <span class="lang-chev">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </button>

            <ul class="lang-menu" :class="{ show: langOpen, light: !isDark }">
              <li
                v-for="l in langs"
                :key="l.code"
                class="lang-item"
                :class="{ selected: l.code === locale }"
                @click="chooseLang(l.code)"
              >
                <img class="lang-flag" :src="l.flag" alt="">
                <span class="lang-label">{{ l.label }}</span>
                <span class="lang-tag">{{ l.code.toUpperCase() }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="btn-middle">
          <NuxtLinkLocale to="/news"><button class="btn btn-info btn-light btn-sm">Новости</button></NuxtLinkLocale>
          <NuxtLinkLocale to="/rules"><button class="btn btn-info btn-light btn-sm">Правила</button></NuxtLinkLocale>

          <div ref="helpRoot" class="dropdown">
            <button class="btn btn-info btn-light btn-sm btn-dropdown btn-lastchild df help-btn" :class="{ active: helpOpen }" @click="helpOpen = !helpOpen">
              Помощь
              <svg class="help-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
            </button>

            <ul class="dropdown-list dropdown-help" :class="[{ show: helpOpen }, lightVar]">
              <li class="dropdown-list-item" :class="lightVar" @click="openSupport">
                <a href="#" @click.prevent><div class="list-item-text">Написать в поддержку</div></a>
              </li>
              <li class="dropdown-list-item" :class="lightVar">
                <NuxtLinkLocale to="/faq"><div class="list-item-text">О Нас</div></NuxtLinkLocale>
              </li>
            </ul>
          </div>
        </div>

        <NuxtLinkLocale to="/for-sellers">
          <div class="btn-last">
            <button class="btn btn-info df">
              Для продавцов
              <img class="cube-img" src="/img/support/cube.svg" alt="">
            </button>
          </div>
        </NuxtLinkLocale>
      </div>

      <div v-if="promo" class="support-promo">
        <div class="support-block">
          <div class="support-block-text">
            <h1 class="support-block-title">Контакты поддержки</h1>
            <p class="support-block-subtitle">На связи каждый день! <br>
              Поможем и ответим на любые вопросы!</p>
          </div>
          <div class="support-block-img">
            <img src="/img/support/support.png" alt="">
          </div>
        </div>

        <div class="promo-block">
          <div class="promo-block-text">
            <h1 class="promo-block-title">Промокоды и акции</h1>
            <p class="promo-block-subtitle">Также актуальные новости о нашем проекте <br>
              прямо из Telegram! Подписывайтесь!</p>
          </div>
          <div class="promo-block-img">
            <img class="QR-promo_img" src="/img/support/QR-promo.svg" alt="">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

.df {
  display: flex;
}

.help-btn {
  align-items: center;
  gap: 6px;
}
.help-chev {
  transition: transform 0.2s ease;
}
.help-btn.active .help-chev {
  transform: rotate(180deg);
}

.btn-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.btn-left > .dropdown,
.btn-left > .btn {
  margin: 0;
}
.btn-left .catalog-btn,
.btn-left .theme,
.btn-left .lang-btn {
  height: 56px;
  display: inline-flex;
  align-items: center;
}
.btn-left .theme {
  width: 56px;
  justify-content: center;
  padding: 0;
  color: var(--color-inverse-fg, #f8faff);
}
.btn-left .theme :deep(svg),
.btn-left .theme img {
  width: 24px;
  height: 24px;
}

/* Language button */
.lang-btn {
  gap: 10px;
  padding: 0 18px;
  justify-content: center;
}
.lang-flag {
  width: 26px;
  height: 18px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
}
.lang-code {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.lang-chev {
  display: inline-flex;
  align-items: center;
  transition: transform 0.25s ease;
}
.lang-btn.active .lang-chev {
  transform: rotate(180deg);
}

/* Language dropdown */
.lang-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 1000;
  display: none;
  min-width: 190px;
  margin: 0;
  padding: 8px;
  list-style: none;
  border-radius: 18px;
  background: #252729;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);
}
.lang-menu.light {
  background: #f8faff;
  border: 2px solid rgba(37, 39, 41, 0.12);
}
.lang-menu.show {
  display: block;
}
.lang-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  cursor: pointer;
  color: #f8faff;
  transition: background-color 0.2s ease;
}
.lang-menu.light .lang-item {
  color: #252729;
}
.lang-item:hover {
  background: rgba(248, 250, 255, 0.1);
}
.lang-menu.light .lang-item:hover {
  background: rgba(37, 39, 41, 0.06);
}
.lang-item.selected {
  background: rgba(58, 188, 255, 0.16);
}
.lang-label {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
}
.lang-tag {
  font-size: 13px;
  font-weight: 700;
  opacity: 0.5;
}
</style>
