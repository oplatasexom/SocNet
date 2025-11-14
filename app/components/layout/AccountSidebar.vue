<script setup lang="ts">

const auth = useAuthStore()
const notifications = useNotificationsStore()
const seller = useSellerStore()
const localePath = useLocalePath()
const route = useRoute()

interface MenuLink { kind: 'link'; to: string; label: string; icon: string; exact?: boolean }
interface MenuChild { to: string; label: string; exact?: boolean }
interface MenuGroup { kind: 'group'; base: string; label: string; icon: string; children: MenuChild[] }
type MenuEntry = MenuLink | MenuGroup

const isSeller = computed(() => auth.role === 'seller')
const isAdmin = computed(() => auth.role === 'admin')
const roleLabel = computed(() =>
  isAdmin.value ? 'Администратор' : isSeller.value ? 'Продавец' : 'Покупатель',
)

const notificationsGroup: MenuGroup = {
  kind: 'group', base: '/notifications', label: 'Центр уведомлений', icon: 'bell',
  children: [
    { to: '/notifications', label: 'Основная', exact: true },
    { to: '/notifications/settings', label: 'Настройки уведомлений' },
  ],
}

const chatsGroup = computed<MenuGroup>(() => ({
  kind: 'group', base: '/chats-history', label: 'История чатов', icon: 'chats',
  children: [
    { to: '/chats-history/sellers', label: isSeller.value ? 'Диалоги с покупателями' : 'Диалоги с продавцами' },
    { to: '/chats-history/admins', label: 'Обращения к администрации' },
    { to: '/chats-history/disputes', label: 'Споры' },
  ],
}))

const buyerMenu = computed<MenuEntry[]>(() => [
  { kind: 'link', to: '/orders', label: 'История заказов', icon: 'orders' },
  chatsGroup.value,
  { kind: 'link', to: '/favorites', label: 'Избранное', icon: 'favorite' },
  { kind: 'link', to: '/cart', label: 'Корзина', icon: 'cart' },
  { kind: 'link', to: '/settings/security', label: 'Безопасность', icon: 'security' },
  notificationsGroup,
  { kind: 'link', to: '/settings', label: 'Настройки профиля', icon: 'settings', exact: true },
  { kind: 'link', to: '/partner', label: 'Парт. программа', icon: 'partner' },
])

const sellerMenu = computed<MenuEntry[]>(() => [
  { kind: 'link', to: '/sell/products', label: 'Управление товаром', icon: 'products' },
  {
    kind: 'group', base: '/sell/orders', label: 'История заказов', icon: 'orders',
    children: [
      { to: '/sell/orders/active', label: 'Активные' },
      { to: '/sell/orders/completed', label: 'Завершенные' },
    ],
  },
  chatsGroup.value,
  {
    kind: 'group', base: '/sell/promotions', label: 'Платные возможности', icon: 'promotions',
    children: [
      { to: '/sell/promotions', label: 'Магазин услуг', exact: true },
      ...(seller.hasPromotions ? [{ to: '/sell/promotions/active', label: 'Активные' }] : []),
    ],
  },
  { kind: 'link', to: '/orders', label: 'Мои покупки', icon: 'orders' },
  { kind: 'link', to: '/favorites', label: 'Избранное', icon: 'favorite' },
  { kind: 'link', to: '/cart', label: 'Корзина', icon: 'cart' },
  { kind: 'link', to: '/settings/security', label: 'Безопасность', icon: 'security' },
  notificationsGroup,
  { kind: 'link', to: '/sell/api', label: 'Работа с API', icon: 'api' },
  {
    kind: 'group', base: '/settings', label: 'Настройки профиля', icon: 'settings',
    children: [
      { to: '/settings', label: 'Основная', exact: true },
      { to: '/settings/payment', label: 'Платежные реквизиты' },
    ],
  },
])

const adminMenu = computed<MenuEntry[]>(() => [
  { kind: 'link', to: '/admin/chats', label: 'Диалоги с клиентами', icon: 'chats' },
  {
    kind: 'group', base: '/admin/sellers', label: 'Работа с продавцами', icon: 'sellers',
    children: [
      { to: '/admin/sellers/moderation', label: 'Заявки на модерацию товара' },
      { to: '/admin/sellers', label: 'Список продавцов', exact: true },
      { to: '/admin/sellers/disputes', label: 'Споры' },
      { to: '/admin/sellers/payouts', label: 'Заявки на вывод средств' },
    ],
  },
  { kind: 'link', to: '/admin/buyers', label: 'Работа с покупателями', icon: 'buyers' },
  { kind: 'link', to: '/admin/suspicious', label: 'Подозрительные сообщения', icon: 'suspicious' },
  { kind: 'link', to: '/admin/moderators', label: 'Работа с модераторами', icon: 'moderators' },
  { kind: 'link', to: '/admin/shop-settings', label: 'Настройки магазина', icon: 'shop-settings' },
  { kind: 'link', to: '/admin/security', label: 'Безопасность', icon: 'security' },
  { kind: 'link', to: '/admin/notifications', label: 'Центр уведомлений', icon: 'bell' },
  { kind: 'link', to: '/admin/settings', label: 'Настройки профиля', icon: 'settings' },
])

const menu = computed(() =>
  isAdmin.value ? adminMenu.value : isSeller.value ? sellerMenu.value : buyerMenu.value,
)

function pathActive(to: string, exact = false) {
  const p = localePath(to)
  return exact ? route.path === p : route.path === p || route.path.startsWith(`${p}/`)
}

function groupActive(item: MenuGroup): boolean {
  return pathActive(item.base, true) || item.children.some((c) => pathActive(c.to, c.exact))
}

/** "Предупреждения: 2 (осталось 3 дня)" */
const warnCount = computed(() => auth.user?.warnings?.count ?? 0)
const warnLeft = computed(() => remainingLabel(auth.user?.warnings?.expiresAt))

onMounted(() => {
  if (auth.isAuthenticated && !notifications.items.length) notifications.load()
  if (isSeller.value) seller.loadPromotions()
})
watch(isSeller, (v) => v && seller.loadPromotions())

async function logout() {
  await auth.logout()
  seller.reset()
  await navigateTo(localePath('/'))
}
</script>

<template>
  <div class="sidebar">
    <div class="user-info">
      <div class="back-btn">
        <NuxtLinkLocale to="/" class="back">
          <img class="arrow-left" src="/img/profile/arrow-left.svg" alt=""> Назад
        </NuxtLinkLocale>
      </div>

      <div class="user">
        <div class="user-profile">
          <img :src="auth.user?.avatarUrl || '/img/profile/avatar.svg'" class="user-avatar" alt="">
          <div class="user-stats">
            <div class="user-name">
              <span class="user-nick">{{ auth.user?.nickname || 'Никнейм' }}</span>
              <span class="bell-wrap">
                <NuxtLinkLocale to="/notifications" aria-label="Уведомления">
                  <img class="notification" src="/img/profile/bell.svg" alt="">
                </NuxtLinkLocale>
                <span v-if="notifications.unreadCount" class="bell-dot">{{ notifications.unreadCount }}</span>
              </span>
            </div>
            <BalanceMenu v-if="!isAdmin" />
          </div>
        </div>

        <div v-if="!isAdmin" class="user-rating">
          <div class="rating-stars">
            <img v-for="n in 5" :key="n" class="rating-star active" src="/img/profile/star.svg" alt="">
          </div>
          <div class="rating-count">
            {{ (auth.user?.rating ?? 5).toFixed(2) }}
            <NuxtLinkLocale :to="`/seller/${auth.user?.id ?? ''}`" aria-label="Мои отзывы"><img src="/img/profile/eye.svg" alt="" class="see-reviews"></NuxtLinkLocale>
          </div>
        </div>

        <div class="warns">
          Предупреждения: <span class="black-text">{{ warnCount }}</span>
          <span v-if="warnCount && warnLeft" class="warns-left">({{ warnLeft }})</span>
        </div>
      </div>
    </div>

    <div class="user-status">
      {{ roleLabel }}
      <label v-if="!isAdmin" class="disabled-toggle" :title="`Ваша роль: ${roleLabel.toLowerCase()}`">
        <input type="checkbox" class="disabled-toggle-input" :checked="isSeller" disabled>
        <span class="disabled-toggle-slider"></span>
      </label>
    </div>

    <nav class="acc-menu">
      <template v-for="item in menu" :key="item.label">
        <NuxtLinkLocale
          v-if="item.kind === 'link'"
          :to="item.to"
          class="acc-item"
          :class="{ active: pathActive(item.to, item.exact) }"
        >
          <SidebarIcon :name="item.icon" class="acc-item-icon" />
          <span class="acc-item-label">{{ item.label }}</span>
        </NuxtLinkLocale>

        <div v-else class="acc-group">
          <NuxtLinkLocale
            :to="item.children[0]!.to"
            class="acc-item"
            :class="{ active: groupActive(item) }"
          >
            <SidebarIcon :name="item.icon" class="acc-item-icon" />
            <span class="acc-item-label">{{ item.label }}</span>
          </NuxtLinkLocale>

          <div v-if="groupActive(item)" class="acc-submenu">
            <NuxtLinkLocale
              v-for="c in item.children"
              :key="c.to"
              :to="c.to"
              class="acc-subitem"
              :class="{ active: pathActive(c.to, c.exact) }"
            >
              {{ c.label }}
            </NuxtLinkLocale>
          </div>
        </div>
      </template>

      <button type="button" class="acc-item acc-logout" @click="logout">
        <SidebarIcon name="logout" class="acc-item-icon" />
        <span class="acc-item-label">Выйти из аккаунта</span>
      </button>
    </nav>
  </div>
</template>

<style scoped>

.sidebar {
  padding: 44px 0 44px 48px;
  scrollbar-width: none;
}
.sidebar::-webkit-scrollbar {
  display: none;
}

.user-profile {
  align-items: center;
  margin-bottom: 12px;
}
.user-avatar {
  width: 72px;
  height: 72px;
  object-fit: cover;
  margin-right: 14px;
}
.user-stats {
  min-width: 0;
}
.user-name {
  font-size: 19px;
  gap: 8px;
  min-width: 0;
  margin-bottom: 3px;
  margin-top: 0;
  padding-right: 14px; /* room for the bell + its unread badge before the sidebar edge */
}
.user-nick {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.user-rating {
  margin-bottom: 10px;
}
.warns {
  font-size: 15px;
  margin-bottom: 16px;
}
.warns-left {
  margin-left: 4px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.user-status {
  font-size: 19px;
  margin-bottom: 22px;
}

.disabled-toggle-input:checked + .disabled-toggle-slider::before {
  transform: translateX(16px);
}

/* Unread bell dot on the profile bell */
.bell-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: none;
}
.bell-dot {
  position: absolute;
  top: -7px;
  right: -6px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #ff3a3a;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
  border: 2px solid var(--color-surface, #fff);
}

/* Menu */
.acc-menu {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.acc-item {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 12px 8px;
  border: none;
  background: none;
  border-radius: 12px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  font-size: 18px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease;
}
.acc-item-icon {
  flex-shrink: 0;
  opacity: 0.75;
}
.acc-item:hover {
  color: var(--color-ink, #252729);
}
.acc-item.active {
  color: var(--color-ink, #252729);
  font-weight: 700;
}
.acc-item.active .acc-item-icon {
  opacity: 1;
}

/* Submenu (chat kinds / notification center) */
.acc-submenu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 2px 0 6px 44px;
}
.acc-subitem {
  padding: 9px 8px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
  transition: color 0.2s ease;
}
.acc-subitem:hover {
  color: var(--color-ink, #252729);
}
.acc-subitem.active {
  color: var(--color-ink, #252729);
  font-weight: 700;
}

/* Log out (danger) */
.acc-logout {
  margin-top: 8px;
  color: #ff3a3a;
}
.acc-logout:hover {
  color: #ff3a3a;
  background: rgba(255, 58, 58, 0.08);
}
.acc-logout .acc-item-icon {
  opacity: 1;
}
</style>
