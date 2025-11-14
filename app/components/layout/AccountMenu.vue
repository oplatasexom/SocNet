<script setup lang="ts">

const auth = useAuthStore()
const localePath = useLocalePath()
const { openTopUp } = useBalanceModals()

const open = ref(false)
const root = ref<HTMLElement | null>(null)
onClickOutside(root, () => (open.value = false))

const balance = computed(() => `$${(auth.user?.balance?.amount ?? 0).toFixed(2).replace('.', ',')}`)
const isSeller = computed(() => auth.role === 'seller')

const roleLabel = computed(() => (isSeller.value ? 'Продавец' : 'Покупатель'))

interface MenuItem { to: string; label: string; icon: string }
const items = computed<MenuItem[]>(() =>
  isSeller.value
    ? [
        { to: '/sell/products', label: 'Управление товаром', icon: 'products' },
        { to: '/sell/orders/active', label: 'История заказов', icon: 'orders' },
        { to: '/chats-history', label: 'История чатов', icon: 'chats' },
        { to: '/sell/promotions', label: 'Платные возможности', icon: 'promotions' },
        { to: '/settings/security', label: 'Безопасность', icon: 'security' },
        { to: '/settings', label: 'Настройки профиля', icon: 'settings' },
      ]
    : [
        { to: '/orders', label: 'История заказов', icon: 'orders' },
        { to: '/chats-history', label: 'История чатов', icon: 'chats' },
        { to: '/favorites', label: 'Избранное', icon: 'favorite' },
        { to: '/settings/security', label: 'Безопасность', icon: 'security' },
        { to: '/settings', label: 'Настройки профиля', icon: 'settings' },
      ],
)

/**
 * The balance row used to be an inert '<a href="#">' the topup flow existed
 * but was only reachable from the "+" in the account sidebar. Both now drive
 * the same dialog through useBalanceModals()
 */
function topUp() {
  open.value = false
  openTopUp()
}

async function logout() {
  open.value = false
  await auth.logout()
  await navigateTo(localePath('/'))
}
</script>

<template>
  <div ref="root" class="account-menu-root">
    <button class="userBtn" :class="{ active: open }" @click="open = !open">
      <img
        class="user-avatar_img"
        :src="auth.user?.avatarUrl || '/img/avatars/default.svg'"
        alt=""
        @error="($event.target as HTMLImageElement).src = '/img/avatars/default.svg'"
      >
      <span class="nav-arrow_down">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g opacity="0.32">
            <path d="M12 15.4961C11.7374 15.4966 11.4772 15.4451 11.2346 15.3447C10.9919 15.2443 10.7715 15.097 10.586 14.9111L5.29297 9.61713L6.70697 8.20312L12 13.4961L17.293 8.20312L18.707 9.61713L13.414 14.9101C13.2285 15.0962 13.0081 15.2437 12.7655 15.3443C12.5228 15.4448 12.2626 15.4965 12 15.4961Z" fill="currentColor" />
          </g>
        </svg>
      </span>
    </button>

    <div v-if="open" class="buyer-menu">
      <div class="buy-sell_slider-menu">
        <div class="buy-sell_slider-container">
          <label for="switch">{{ roleLabel }}</label>
          <div class="buy-sell_slider">
            <!-- Role indicator: reflects the account, not a switch. -->
            <input id="switch" type="checkbox" :checked="isSeller" disabled>
            <span class="toggle" />
          </div>
        </div>
      </div>

      <div class="buyer-menu-items">
        <a href="#" @click.prevent="topUp">
          <div class="buyer-menu-item">
            <div class="buyer-menu-item_border">
              <svg class="buyer-menu-item_svg" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g opacity="0.32">
                  <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0Zm0 18.333A8.333 8.333 0 1 1 10 1.667a8.333 8.333 0 0 1 0 16.666ZM10.833 9.167h3.334v1.666h-3.334v3.334H9.167v-3.334H5.833V9.167h3.334V5.833h1.666v3.334Z" fill="currentColor" />
                </g>
              </svg>
              <h3 class="buyer-menu-item_text">Баланс: <span class="balance-value">{{ balance }}</span></h3>
            </div>
          </div>
        </a>

        <NuxtLinkLocale v-for="item in items" :key="item.to" :to="item.to" @click="open = false">
          <div class="buyer-menu-item">
            <div class="buyer-menu-item_border">
              <SidebarIcon :name="item.icon" class="buyer-menu-item_svg" />
              <h3 class="buyer-menu-item_text">{{ item.label }}</h3>
            </div>
          </div>
        </NuxtLinkLocale>

        <a href="#" @click.prevent="logout">
          <div class="buyer-menu-item sign-out">
            <div class="buyer-menu-item_border">
              <svg class="buyer-menu-item_svg" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.971 8.523 14.846 4.398l-1.178 1.182 3.584 3.583H5.516v1.667h11.736l-3.584 3.583 1.178 1.178 4.125-4.125a2 2 0 0 0 0-2.923Z" fill="#FF3A3A" />
                <path d="M8.73 17.5c0 .22-.088.433-.244.589a.833.833 0 0 1-.589.244H2.5a.833.833 0 0 1-.833-.833v-15c0-.221.088-.433.244-.589A.833.833 0 0 1 2.5 1.667h5.397c.22 0 .433.088.589.244.156.156.244.368.244.589v4.444h1.667V2.5A2.5 2.5 0 0 0 7.897 0H2.5A2.5 2.5 0 0 0 0 2.5v15A2.5 2.5 0 0 0 2.5 20h5.397a2.5 2.5 0 0 0 2.5-2.5v-4.444H8.73V17.5Z" fill="#FF3A3A" />
              </svg>
              <h3 class="sign-out-text">Выйти из аккаунта</h3>
            </div>
          </div>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>

.account-menu-root {
  position: relative;
  display: inline-flex;
}

/* Trigger */
.userBtn {
  position: relative;
  display: flex;
  align-items: center;
  border: none;
  background: none;
  cursor: pointer;
}
.user-avatar_img {
  width: 56px;
  height: 56px;
  border-radius: 20px;
  object-fit: cover;
}
.nav-arrow_down {
  display: inline-flex;
  align-items: center;
  margin-left: 12px;
  color: var(--color-ink, #252729);
  transition: transform 0.25s ease;
}
.nav-arrow_down g {
  opacity: 0.32;
  transition: opacity 0.25s ease;
}
.userBtn:hover .nav-arrow_down g {
  opacity: 1;
}
.userBtn.active .nav-arrow_down {
  transform: rotate(180deg);
}

/* Dropdown panel */
.buyer-menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 262px;
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.08));
  border-radius: 20px;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.18);
  overflow: hidden;
  z-index: 1000;
}

/* Role switch */
.buy-sell_slider-menu {
  display: flex;
  padding: 6px 0;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.08));
}
.buy-sell_slider-container {
  display: flex;
  align-items: center;
  padding: 10px 20px;
}
.buy-sell_slider-container label {
  margin-right: 12px;
  font-size: 18px;
  font-weight: 600;
  color: var(--color-ink, #252729);
}
.buy-sell_slider {
  position: relative;
  display: inline-block;
  width: 34px;
  height: 20px;
  flex-shrink: 0;
}
.buy-sell_slider input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.buy-sell_slider .toggle {
  position: absolute;
  inset: 0;
  cursor: not-allowed;
  background: var(--color-ink, #252729);
  border-radius: 34px;
  transition: 0.3s;
}
.buy-sell_slider .toggle::before {
  content: '';
  position: absolute;
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background: var(--color-surface, #fff);
  border-radius: 50%;
  transition: 0.3s;
}
/* Seller: knob to the right (mockup screen 1). */
.buy-sell_slider input:checked + .toggle::before {
  transform: translateX(14px);
}

/* Menu items */
.buyer-menu-items {
  display: flex;
  flex-direction: column;
}
.buyer-menu-items > a {
  text-decoration: none;
}
.buyer-menu-item {
  display: flex;
  align-items: center;
  padding: 14px 0 0 16px;
}
.buyer-menu-item_border {
  display: flex;
  align-items: center;
  width: 88%;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.08));
}
.buyer-menu-items > a:last-child .buyer-menu-item_border {
  border-bottom: none;
}

.buyer-menu-item_svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: var(--color-ink, #252729);
  opacity: 0.32;
  transition: opacity 0.25s ease;
}
.buyer-menu-item:hover .buyer-menu-item_svg {
  opacity: 1;
}
.buyer-menu-item_svg g {
  transition: opacity 0.25s ease;
}
.buyer-menu-item_text {
  margin-left: 10px;
  font-size: 17px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  transition: color 0.25s ease;
}
.balance-value {
  margin-left: 4px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.buyer-menu-item:hover .buyer-menu-item_text {
  color: var(--color-ink, #252729);
}
.buyer-menu-item:hover .buyer-menu-item_svg g {
  opacity: 1;
}

/* Sign out (danger) */
.sign-out-text {
  margin-left: 10px;
  font-size: 17px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--color-danger-alt, #ff3a3a);
  transition: opacity 0.25s ease;
  opacity: 0.75;
}
.sign-out:hover .sign-out-text {
  opacity: 1;
}
</style>
