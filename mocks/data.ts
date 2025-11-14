import type {
  ActivePromotion,
  ApiKey,
  BuyerSummary,
  Cart,
  Category,
  ChatMessage,
  ChatSummary,
  DeliveryMode,
  Notification,
  Order,
  OrderItem,
  PayoutMethod,
  PayoutRequest,
  ProductDetail,
  ProductListItem,
  ProductStatus,
  PromoValidation,
  PromotionOffer,
  Review,
  SellerActionLogEntry,
  SellerPrivilege,
  SellerProfile,
  StockItem,
  Transaction,
  User,
} from '../app/types/domain'
import { toSellerPrice } from '../app/utils/pricing'
import { formatDuration } from '../app/utils/duration'

const now = () => new Date().toISOString()
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()
const daysAhead = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString()
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()
const hoursAhead = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString()

const usd = (amount: number) => ({ amount, currency: 'USD' })

export const demoBuyer: User = {
  id: 'u_buyer',
  nickname: 'Покупатель',
  email: 'buyer@socnet.dev',
  role: 'buyer',
  avatarUrl: '/img/avatars/default.svg',
  rating: 5,
  balance: usd(234.32),
  warnings: { count: 0 },
  twoFactorEnabled: false,
  createdAt: daysAgo(120),
}

export const demoSeller: User = {
  id: 's_nickname',
  nickname: 'Никнейм',
  email: 'seller@socnet.dev',
  role: 'seller',
  avatarUrl: '/img/avatars/seller1.svg',
  rating: 5,
  balance: usd(234.32),
  hold: usd(24),
  warnings: { count: 2, expiresAt: daysAhead(3) },
  twoFactorEnabled: false,
  createdAt: daysAgo(300),
}

export const demoSeller2: User = {
  id: 's_delai',
  nickname: 'DELAI SOLANA',
  email: 'seller2@socnet.dev',
  role: 'seller',
  avatarUrl: '/img/avatars/seller2.svg',
  rating: 4.9,
  balance: usd(1875.4),
  hold: usd(0),
  warnings: { count: 0 },
  twoFactorEnabled: false,
  createdAt: daysAgo(210),
}

export const demoAdmin: User = {
  id: 'a_admin',
  nickname: 'Администратор',
  email: 'admin@socnet.dev',
  role: 'admin',
  avatarUrl: '/img/avatars/default.svg',
  rating: 5,
  warnings: { count: 2, expiresAt: daysAhead(3) },
  twoFactorEnabled: false,
  createdAt: daysAgo(400),
}

export interface StoredUser {
  password: string
  user: User
}

export const DEMO_PASSWORD = 'test1234'

const seedUsers = (): StoredUser[] => [
  { password: DEMO_PASSWORD, user: structuredClone(demoBuyer) },
  { password: DEMO_PASSWORD, user: structuredClone(demoSeller) },
  { password: DEMO_PASSWORD, user: structuredClone(demoSeller2) },
  { password: DEMO_PASSWORD, user: structuredClone(demoAdmin) },
]

export interface SellerMeta {
  privilege: SellerPrivilege
  holdDays: number
}

const defaultRules = { minWarrantyHours: 12, maxDeliveryHours: 12, minQuantity: 1, commissionPercent: 24 }

const sub = (parent: string, slug: string, title: string, rules?: Partial<typeof defaultRules>): Category => ({
  id: `c_${parent}_${slug}`,
  slug: `${parent}-${slug}`,
  title,
  rules: { ...defaultRules, ...rules },
})

const LOGO_SLUGS = new Set([
  'avito', 'discord', 'facebook', 'google', 'instagram', 'linkedin',
  'microsoft', 'reddit', 'steam',
])

const TILE_ALIAS: Record<string, string> = { vkontakte: 'vk' }

export function iconFor(slug: string): string {
  if (LOGO_SLUGS.has(slug)) return `/img/logos/${slug}.svg`
  return `/img/catigories/${TILE_ALIAS[slug] ?? slug}.svg`
}

type SubSeed = [slug: string, title: string]
function cat(slug: string, title: string, subs: SubSeed[], productCount = 0, rules?: Partial<typeof defaultRules>): Category {
  return {
    id: `c_${slug}`,
    slug,
    title,
    iconUrl: iconFor(slug),
    productCount,
    rules: { ...defaultRules, ...rules },
    children: subs.map(([s, t]) => sub(slug, s, t)),
  }
}

export const categories: Category[] = [
  cat('avito', 'Avito', [['accounts', 'Аккаунты']], 64),
  cat('discord', 'Discord', [['accounts', 'Аккаунты'], ['servers', 'Серверы']], 76),
  cat('facebook', 'Facebook', [['accounts', 'Аккаунты'], ['pages', 'Страницы'], ['groups', 'Группы']], 214),
  cat('google', 'Google', [['accounts', 'Аккаунты'], ['mails', 'Почты']], 132),
  cat('instagram', 'Instagram', [['accounts', 'Аккаунты'], ['channels', 'Каналы']], 152),
  cat('linkedin', 'Linkedin', [['accounts', 'Аккаунты']], 48),
  cat('microsoft', 'Microsoft', [['accounts', 'Аккаунты'], ['mails', 'Почты']], 90),
  cat('reddit', 'Reddit', [['accounts', 'Аккаунты']], 57),
  cat('steam', 'Steam', [['accounts', 'Аккаунты']], 73),
  cat('telegram', 'Telegram', [['accounts', 'Аккаунты'], ['channels', 'Каналы'], ['chats', 'Чаты']], 128),
  cat('tiktok', 'TikTok', [['accounts', 'Аккаунты'], ['channels', 'Каналы']], 96),
  cat('twitter', 'X', [['accounts', 'Аккаунты'], ['channels', 'Каналы']], 64),
  cat('whatsapp', 'Whatsapp', [['accounts', 'Аккаунты']], 41),
  cat('vkontakte', 'VK', [['accounts', 'Аккаунты'], ['communities', 'Сообщества']], 91, { minWarrantyHours: 24 }),
  cat('vpn', 'VPN', [['keys', 'Ключи'], ['subscriptions', 'Подписки']], 39),
]

export function categoryTitle(slug?: string): string | undefined {
  if (!slug) return undefined
  for (const c of categories) {
    if (c.slug === slug) return c.title
    const child = c.children?.find((x) => x.slug === slug)
    if (child) return child.title
  }
  return undefined
}

export function rulesFor(categorySlug?: string, subcategorySlug?: string) {
  const parent = categories.find((c) => c.slug === categorySlug)
  const child = parent?.children?.find((x) => x.slug === subcategorySlug)
  return { ...defaultRules, ...parent?.rules, ...child?.rules }
}

// ---------------------------------------------------------------- Sellers
export const sellers: SellerProfile[] = [
  {
    id: 's_nickname',
    nickname: 'Никнейм',
    avatarUrl: '/img/avatars/seller1.svg',
    rating: 5,
    online: true,
    salesCount: 1240,
    avgDeliveryTime: '12 часов',
    workingHours: '10:00-22:00 (GMT +3)',
    reviewCount: 320,
    lastSeenAt: now(),
  },
  {
    id: 's_delai',
    nickname: 'DELAI SOLANA',
    avatarUrl: '/img/avatars/seller2.svg',
    rating: 4.9,
    online: false,
    salesCount: 860,
    avgDeliveryTime: '2 часа',
    workingHours: '09:00-21:00 (GMT +3)',
    reviewCount: 210,
    lastSeenAt: daysAgo(1),
  },
]

const descr = 'Excellent quality. Login:Pass:Email:EmailPass:Auth_token Confirmation by email + mail included | Format:'

interface ListingSeed {
  id: string
  title: string
  category: string
  subcategory: string
  /** Row icon */
  icon?: string
  /** Shop price the buyer pays */
  price: number
  sellerId: string
  sellerName: string
  stock: number
  soldCount: number
  status: ProductStatus
  deliveryMode: DeliveryMode
  warrantyHours: number
  /** Manual delivery only */
  deliveryTimeHours?: number
  format?: string
  minOrder?: number
  defectRate?: number
  description?: string
}

function listing(s: ListingSeed): ProductDetail {
  const commission = rulesFor(s.category, s.subcategory).commissionPercent
  return {
    id: s.id,
    title: s.title,
    description: s.description ?? descr,
    price: usd(s.price),
    sellerPrice: usd(toSellerPrice(s.price, commission)),
    commissionPercent: commission,
    iconUrl: iconFor(s.category),
    category: s.category,
    subcategory: s.subcategory,
    sellerId: s.sellerId,
    sellerName: s.sellerName,
    stock: s.stock,
    soldCount: s.soldCount,
    status: s.status,
    gallery: [],
    minOrder: s.minOrder ?? 12,
    defectRate: s.defectRate ?? 1,
    format: s.format ?? 'Login:Pass:Email:EmailPass:Auth_token',
    deliveryMode: s.deliveryMode,
    deliveryMethod: s.deliveryMode === 'auto' ? 'Автовыдача' : 'Ручная выдача',
    warrantyHours: s.warrantyHours,
    warranty: formatDuration(s.warrantyHours),
    deliveryTimeHours: s.deliveryTimeHours,
    deliveryTime: s.deliveryTimeHours ? formatDuration(s.deliveryTimeHours) : 'Моментально',
  }
}

const NICK = { sellerId: 's_nickname', sellerName: 'Никнейм' }
const DELAI = { sellerId: 's_delai', sellerName: 'DELAI SOLANA' }

export const products: ProductDetail[] = [
  // -- Facebook (s_nickname)
  listing({ ...NICK, id: 'p_fb_1', title: 'Facebook Autoreg', category: 'facebook', subcategory: 'facebook-accounts', icon: '/img/logos/facebook.svg', price: 2.3, stock: 54135, soldCount: 1313341, status: 'in_stock', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 3 }),
  listing({ ...NICK, id: 'p_fb_2', title: 'Facebook Autoreg (aged)', category: 'facebook', subcategory: 'facebook-accounts', icon: '/img/logos/facebook.svg', price: 3.1, stock: 140, soldCount: 33, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 48, minOrder: 10, defectRate: 2 }),

  // -- Telegram
  listing({ ...NICK, id: 'p_tg_1', title: 'Telegram offers', category: 'telegram', subcategory: 'telegram-accounts', icon: '/img/logos/telegram.svg', price: 2.3, stock: 512, soldCount: 190, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24, minOrder: 5, defectRate: 0.5 }),
  listing({ ...DELAI, id: 'p_tg_2', title: 'Telegram channels', category: 'telegram', subcategory: 'telegram-channels', icon: '/img/logos/telegram.svg', price: 5.0, stock: 0, soldCount: 88, status: 'out_of_stock', deliveryMode: 'manual', warrantyHours: 12, deliveryTimeHours: 6, format: 'Login:Pass:Email', minOrder: 1, defectRate: 3 }),
  listing({ ...NICK, id: 'p_tg_3', title: 'Telegram premium аккаунты', category: 'telegram', subcategory: 'telegram-accounts', icon: '/img/logos/telegram.svg', price: 7.5, stock: 64, soldCount: 12, status: 'in_stock', deliveryMode: 'manual', warrantyHours: 48, deliveryTimeHours: 4 }),
  listing({ ...NICK, id: 'p_tg_4', title: 'Telegram каналы (RU)', category: 'telegram', subcategory: 'telegram-channels', icon: '/img/logos/telegram.svg', price: 12.0, stock: 8, soldCount: 4, status: 'on_moderation', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 12 }),
  listing({ ...NICK, id: 'p_tg_5', title: 'Telegram чаты (SMM)', category: 'telegram', subcategory: 'telegram-chats', icon: '/img/logos/telegram.svg', price: 4.4, stock: 0, soldCount: 51, status: 'out_of_stock', deliveryMode: 'auto', warrantyHours: 24 }),

  // -- Discord (s_delai)
  listing({ ...DELAI, id: 'p_dc_1', title: 'Discord accounts', category: 'discord', subcategory: 'discord-accounts', icon: '/img/logos/discord.svg', price: 1.5, stock: 300, soldCount: 120, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24, format: 'Login:Pass:Token', minOrder: 8, defectRate: 1.5 }),

  // -- Instagram (s_nickname)
  listing({ ...NICK, id: 'p_ig_1', title: 'Instagram accounts', category: 'instagram', subcategory: 'instagram-accounts', icon: '/img/logos/instagram.svg', price: 2.8, stock: 96, soldCount: 41, status: 'in_stock', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 2, format: 'Login:Pass:Email:EmailPass', minOrder: 6 }),
  listing({ ...NICK, id: 'p_ig_2', title: 'Instagram аккаунты (аged 2019)', category: 'instagram', subcategory: 'instagram-accounts', icon: '/img/logos/instagram.svg', price: 9.9, stock: 23, soldCount: 7, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 48 }),
  listing({ ...NICK, id: 'p_ig_3', title: 'Instagram каналы', category: 'instagram', subcategory: 'instagram-channels', icon: '/img/logos/instagram.svg', price: 6.2, stock: 0, soldCount: 0, status: 'blocked', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 8 }),

  // -- Twitter (s_nickname): 2 аккаунта + 2 канала, as in the mockup
  listing({ ...NICK, id: 'p_tw_1', title: 'Twitter Autoreg', category: 'twitter', subcategory: 'twitter-accounts', icon: '/img/logos/twitter.svg', price: 3.4, stock: 820, soldCount: 233, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...NICK, id: 'p_tw_2', title: 'Twitter аккаунты (aged)', category: 'twitter', subcategory: 'twitter-accounts', icon: '/img/logos/twitter.svg', price: 8.8, stock: 44, soldCount: 19, status: 'on_moderation', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 6 }),
  listing({ ...NICK, id: 'p_tw_3', title: 'Twitter каналы (крипто)', category: 'twitter', subcategory: 'twitter-channels', icon: '/img/logos/twitter.svg', price: 15.0, stock: 6, soldCount: 3, status: 'in_stock', deliveryMode: 'manual', warrantyHours: 48, deliveryTimeHours: 12 }),
  listing({ ...NICK, id: 'p_tw_4', title: 'Twitter каналы (NFT)', category: 'twitter', subcategory: 'twitter-channels', icon: '/img/logos/twitter.svg', price: 11.5, stock: 0, soldCount: 9, status: 'out_of_stock', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 10 }),

  // -- Vkontakte (s_nickname): the product behind the seeded order cards
  listing({ ...NICK, id: 'p_vk_1', title: 'Авторег аккаунты ВКонтакте', category: 'vkontakte', subcategory: 'vkontakte-communities', icon: '/img/logos/vk.svg', price: 2.0, stock: 8400, soldCount: 4120, status: 'in_stock', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 12 }),
  listing({ ...NICK, id: 'p_vk_2', title: 'ВКонтакте аккаунты (авто)', category: 'vkontakte', subcategory: 'vkontakte-accounts', icon: '/img/logos/vk.svg', price: 2.6, stock: 1200, soldCount: 610, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),

  // -- The other 
  listing({ ...NICK, id: 'p_av_1', title: 'Avito аккаунты (с рейтингом)', category: 'avito', subcategory: 'avito-accounts', price: 3.2, stock: 210, soldCount: 84, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...DELAI, id: 'p_go_1', title: 'Google аккаунты (USA)', category: 'google', subcategory: 'google-accounts', price: 1.9, stock: 340, soldCount: 160, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...NICK, id: 'p_go_2', title: 'Gmail почты (отлежка)', category: 'google', subcategory: 'google-mails', price: 2.4, stock: 120, soldCount: 33, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...NICK, id: 'p_li_1', title: 'LinkedIn аккаунты (aged)', category: 'linkedin', subcategory: 'linkedin-accounts', price: 6.5, stock: 60, soldCount: 21, status: 'in_stock', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 6 }),
  listing({ ...DELAI, id: 'p_ms_1', title: 'Microsoft аккаунты', category: 'microsoft', subcategory: 'microsoft-accounts', price: 2.7, stock: 90, soldCount: 40, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...NICK, id: 'p_ms_2', title: 'Outlook почты', category: 'microsoft', subcategory: 'microsoft-mails', price: 1.6, stock: 300, soldCount: 205, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...DELAI, id: 'p_rd_1', title: 'Reddit аккаунты (с кармой)', category: 'reddit', subcategory: 'reddit-accounts', price: 2.2, stock: 150, soldCount: 77, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...NICK, id: 'p_st_1', title: 'Steam аккаунты', category: 'steam', subcategory: 'steam-accounts', price: 4.1, stock: 75, soldCount: 26, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...NICK, id: 'p_tt_1', title: 'TikTok аккаунты', category: 'tiktok', subcategory: 'tiktok-accounts', price: 2.9, stock: 210, soldCount: 118, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...DELAI, id: 'p_tt_2', title: 'TikTok каналы', category: 'tiktok', subcategory: 'tiktok-channels', price: 9.5, stock: 18, soldCount: 6, status: 'in_stock', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 8 }),
  listing({ ...DELAI, id: 'p_wa_1', title: 'WhatsApp аккаунты', category: 'whatsapp', subcategory: 'whatsapp-accounts', price: 3.6, stock: 130, soldCount: 59, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...NICK, id: 'p_vpn_1', title: 'VPN ключи (12 мес.)', category: 'vpn', subcategory: 'vpn-keys', price: 5.5, stock: 500, soldCount: 240, status: 'in_stock', deliveryMode: 'auto', warrantyHours: 24 }),

  // Awaiting moderation (the admin panel queue). Together with p_tg_4 /
  // p_tw_2 above, this spans both sellers and both delivery modes
  listing({ ...NICK, id: 'p_fb_mod', title: 'Facebook Autoreg (BM)', category: 'facebook', subcategory: 'facebook-accounts', icon: '/img/logos/facebook.svg', price: 3.32, stock: 120, soldCount: 0, status: 'on_moderation', deliveryMode: 'auto', warrantyHours: 24 }),
  listing({ ...DELAI, id: 'p_dc_mod', title: 'Discord accounts (aged)', category: 'discord', subcategory: 'discord-accounts', icon: '/img/logos/discord.svg', price: 2.5, stock: 60, soldCount: 0, status: 'on_moderation', deliveryMode: 'manual', warrantyHours: 24, deliveryTimeHours: 4 }),
]

export const toListItem = (p: ProductDetail): ProductListItem => ({
  id: p.id, title: p.title, description: p.description, price: p.price, iconUrl: p.iconUrl,
  category: p.category, subcategory: p.subcategory, sellerId: p.sellerId, sellerName: p.sellerName,
  stock: p.stock, soldCount: p.soldCount, status: p.status, deliveryMode: p.deliveryMode,
  promotions: activePromotionKinds(p.id),
})

export function activePromotionKinds(productId: string) {
  const t = Date.now()
  return db.promotions
    .filter((p) => p.productId === productId && new Date(p.expiresAt).getTime() > t)
    .map((p) => p.kind)
}

// ---------------------------------------------------------------- Reviews
const reviewText =
  'Как будешь делать правки по дизайну, напиши там в комментарии готово, чтобы я посмотрел, что оно соответствует тому.'

export const reviewsBySeller: Record<string, Review[]> = {
  s_nickname: Array.from({ length: 6 }, (_, i) => ({
    id: `r_nick_${i}`,
    author: { id: 's_delai', nickname: 'DELAI SOLANA', avatarUrl: '/img/avatars/seller2.svg', rating: 5 },
    rating: 5,
    text: reviewText,
    productId: 'p_fb_1',
    productTitle: 'Facebook auto registration',
    createdAt: daysAgo(i + 1),
  })),
  s_delai: Array.from({ length: 3 }, (_, i) => ({
    id: `r_delai_${i}`,
    author: { id: 's_nickname', nickname: 'Никнейм', avatarUrl: '/img/avatars/seller1.svg', rating: 5 },
    rating: 4,
    text: reviewText,
    productId: 'p_dc_1',
    productTitle: 'Discord accounts',
    createdAt: daysAgo(i + 2),
  })),
}

// ---------------------------------------------------------------- Promos
export const promos: Record<string, PromoValidation> = {
  SOCNET10: { code: 'SOCNET10', valid: true, discountType: 'percent', discountValue: 10, message: 'Промокод успешно применён' },
  WELCOME: { code: 'WELCOME', valid: true, discountType: 'fixed', discountValue: 1, message: 'Промокод успешно применён' },
}

/** Promo codes that top up the balance (separate from cart discount promos). */
export const balancePromos: Record<string, number> = {
  BONUS10: 10,
  START5: 5,
  SOCNET25: 25,
}

// ---------------------------------------------------------------- Seed chats

export interface MockNotification extends Notification {
  userId: string
}
export interface MockTransaction extends Transaction {
  userId: string
}

export interface MockChat extends ChatSummary {
  buyerId: string
  sellerId?: string
  sellerTitle?: string
  sellerAvatarUrl?: string
  unreadForSeller?: number
  unreadForAdmin?: number
}

function seedChatSummaries(): MockChat[] {
  return [
    { id: 'chat_s1', kind: 'seller', buyerId: 'u_buyer', sellerId: 's_nickname', title: 'Никнейм', avatarUrl: '/img/avatars/seller1.svg', sellerTitle: 'Покупатель', sellerAvatarUrl: '/img/avatars/default.svg', lastMessage: 'В течение часа, ожидайте 🙌', unread: 2, unreadForSeller: 0, orderNo: 'D3146P13', orderId: 'o_seed_1', online: true, updatedAt: daysAgo(1) },
    { id: 'chat_s2', kind: 'seller', buyerId: 'u_buyer', sellerId: 's_delai', title: 'DELAI SOLANA', avatarUrl: '/img/avatars/seller2.svg', sellerTitle: 'Покупатель', sellerAvatarUrl: '/img/avatars/default.svg', lastMessage: 'Готов помочь с выбором аккаунтов.', unread: 0, unreadForSeller: 0, orderNo: 'D3146P14', online: false, updatedAt: daysAgo(2) },
    { id: 'chat_a1', kind: 'support', buyerId: 'u_buyer', title: 'Администрация', avatarUrl: '/img/avatars/seller1.svg', lastMessage: 'Не пришёл товар по заказу.', unread: 1, unreadForAdmin: 1, orderNo: 'S31434A1232', online: true, updatedAt: daysAgo(3) },
    { id: 'chat_d1', kind: 'dispute', buyerId: 'u_buyer', sellerId: 's_nickname', title: 'Спор по заказу', avatarUrl: '/img/avatars/seller2.svg', sellerTitle: 'Спор по заказу', sellerAvatarUrl: '/img/avatars/default.svg', lastMessage: 'Ожидается решение администратора.', unread: 0, unreadForSeller: 1, orderNo: 'D3146P17', orderId: 'o_seed_5', online: false, updatedAt: daysAgo(4) },
    // The seller's own support thread.
    { id: 'chat_a2', kind: 'support', buyerId: 's_nickname', title: 'Администрация', avatarUrl: '/img/avatars/seller1.svg', lastMessage: 'Товар отклонён модерацией, помогите разобраться.', unread: 1, unreadForAdmin: 1, orderNo: 'S31434A1801', online: true, updatedAt: daysAgo(2) },
  ]
}

function seedChatMessages(): Map<string, ChatMessage[]> {
  return new Map<string, ChatMessage[]>([
    ['chat_s1', [
      { id: 'm_s1_1', chatId: 'chat_s1', author: 'seller', text: 'Здравствуйте! Спасибо за заказ 🙏', createdAt: daysAgo(1) },
      { id: 'm_s1_2', chatId: 'chat_s1', author: 'buyer', text: 'Здравствуйте! Когда будет выдача?', createdAt: daysAgo(1) },
      { id: 'm_s1_3', chatId: 'chat_s1', author: 'seller', text: 'В течение часа, ожидайте 🙌', createdAt: daysAgo(1) },
    ]],
    ['chat_s2', [
      { id: 'm_s2_1', chatId: 'chat_s2', author: 'seller', text: 'Готов помочь с выбором аккаунтов.', createdAt: daysAgo(2) },
    ]],
    ['chat_a1', [
      { id: 'm_a1_1', chatId: 'chat_a1', author: 'support', text: 'Здравствуйте! Опишите вашу проблему.', createdAt: daysAgo(3) },
      { id: 'm_a1_2', chatId: 'chat_a1', author: 'buyer', text: 'Не пришёл товар по заказу.', createdAt: daysAgo(3) },
      { id: 'm_a1_3', chatId: 'chat_a1', author: 'support', text: 'Приняли обращение, разбираемся.', createdAt: daysAgo(3) },
    ]],
    ['chat_a2', [
      { id: 'm_a2_1', chatId: 'chat_a2', author: 'seller', text: 'Здравствуйте! Товар отклонён модерацией, помогите разобраться.', createdAt: daysAgo(2) },
      { id: 'm_a2_2', chatId: 'chat_a2', author: 'support', text: 'Проверим товар в течение суток.', createdAt: daysAgo(2) },
    ]],
    ['chat_d1', [
      { id: 'm_d1_1', chatId: 'chat_d1', author: 'system', text: 'Открыт спор по заказу №D3146P17.', createdAt: daysAgo(4) },
      { id: 'm_d1_2', chatId: 'chat_d1', author: 'buyer', text: 'Товар не соответствует описанию.', createdAt: daysAgo(4) },
      { id: 'm_d1_3', chatId: 'chat_d1', author: 'support', text: 'Ожидается решение администратора.', createdAt: daysAgo(4) },
    ]],
  ])
}

// ---------------------------------------------------------------- Seed orders
const buyerSummary = (): BuyerSummary => ({
  id: demoBuyer.id, nickname: demoBuyer.nickname, avatarUrl: demoBuyer.avatarUrl, rating: demoBuyer.rating, online: true,
})

export const payloadFor = (id: string) => `login_${id}:pass:email@mail.com:emailpass:token`

export function itemFor(productId: string, quantity: number, withPayload = true): OrderItem {
  const p = products.find((x) => x.id === productId)!
  return {
    productId: p.id,
    title: p.title,
    description: p.description,
    iconUrl: p.iconUrl,
    category: categoryTitle(p.category),
    subcategory: categoryTitle(p.subcategory),
    quantity,
    price: p.price,
    deliveredPayload: withPayload ? payloadFor(p.id) : undefined,
  }
}

const orderTotal = (items: OrderItem[]) =>
  Math.round(items.reduce((s, i) => s + i.price.amount * i.quantity, 0) * 100) / 100

function seedOrders(): Order[] {
  const seller = sellers[0]! // s_nickname
  const base = (id: string, orderNo: string, items: OrderItem[], createdAt: string) => {
    const total = orderTotal(items)
    return {
      id, orderNo, items, seller, sellerId: seller.id, buyer: buyerSummary(), buyerId: demoBuyer.id,
      subtotal: usd(total), discount: usd(0), total: usd(total), createdAt,
    }
  }

  return [
    {
      ...base('o_seed_1', 'D3146P13', [itemFor('p_vk_1', 12, false)], hoursAgo(2)),
      status: 'delivering', deliveryMode: 'manual', chatId: 'chat_s1', deliverBy: hoursAhead(10),
      timeline: [{ status: 'created', at: hoursAgo(2) }, { status: 'paid', at: hoursAgo(2) }, { status: 'delivering', at: hoursAgo(2), note: 'Ожидает выдачи продавцом' }],
    },
    {
      ...base('o_seed_2', 'D3146P14', [itemFor('p_vk_1', 6)], hoursAgo(6)),
      status: 'delivered', deliveryMode: 'manual', chatId: 'chat_s2', deliveredAt: hoursAgo(3), deliveredQuantity: 6,
      warrantyEndsAt: hoursAhead(21),
      timeline: [{ status: 'created', at: hoursAgo(6) }, { status: 'paid', at: hoursAgo(6) }, { status: 'delivering', at: hoursAgo(6) }, { status: 'delivered', at: hoursAgo(3), note: 'Товар выдан покупателю' }],
    },
    {
      ...base('o_seed_3', 'D3146P15', [itemFor('p_tg_3', 2)], daysAgo(5)),
      status: 'completed', deliveryMode: 'manual', chatId: 'chat_s1', deliveredAt: daysAgo(5), deliveredQuantity: 2, warrantyEndsAt: daysAgo(3),
      timeline: [{ status: 'created', at: daysAgo(5) }, { status: 'paid', at: daysAgo(5) }, { status: 'delivered', at: daysAgo(5) }, { status: 'completed', at: daysAgo(3), note: 'Гарантия истекла' }],
    },
    {
      ...base('o_seed_4', 'D3146P16', [itemFor('p_fb_2', 3)], daysAgo(1)),
      status: 'completed', deliveryMode: 'auto', deliveredAt: daysAgo(1), deliveredQuantity: 3, warrantyEndsAt: hoursAhead(3),
      deliveredFiles: [
        { id: 'df_1', name: 'Архив.rar', url: '/uploads/df_1.rar', sizeBytes: 245_760, warrantyStatus: 'expired', warrantyStartsAt: daysAgo(1), warrantyEndsAt: hoursAgo(2) },
        { id: 'df_2', name: 'Архив.zip', url: '/uploads/df_2.zip', sizeBytes: 512_000, warrantyStatus: 'active', warrantyStartsAt: daysAgo(1), warrantyEndsAt: hoursAhead(3) },
        { id: 'df_3', name: 'Архив.txt', url: '/uploads/df_3.txt', sizeBytes: 4_096, warrantyStatus: 'not_started', warrantyStartsAt: hoursAhead(5), warrantyEndsAt: hoursAhead(29) },
      ],
      timeline: [{ status: 'created', at: daysAgo(1) }, { status: 'paid', at: daysAgo(1) }, { status: 'delivered', at: daysAgo(1), note: 'Автоматическая выдача' }, { status: 'completed', at: hoursAgo(4) }],
    },
    {
      ...base('o_seed_5', 'D3146P17', [itemFor('p_ig_1', 6)], daysAgo(4)),
      status: 'disputed', deliveryMode: 'manual', chatId: 'chat_d1', deliveredAt: daysAgo(4), deliveredQuantity: 6,
      warrantyEndsAt: hoursAhead(8), disputeReason: 'Товар не соответствует описанию',
      timeline: [{ status: 'created', at: daysAgo(4) }, { status: 'paid', at: daysAgo(4) }, { status: 'delivered', at: daysAgo(4) }, { status: 'disputed', at: daysAgo(4), note: 'Товар не соответствует описанию' }],
    },
    {
      ...base('o_seed_6', 'D3146P18', [itemFor('p_tw_3', 1, false)], daysAgo(8)),
      status: 'cancelled', deliveryMode: 'manual', cancelReason: 'Товар закончился на складе, приносим извинения',
      timeline: [{ status: 'created', at: daysAgo(8) }, { status: 'paid', at: daysAgo(8) }, { status: 'cancelled', at: daysAgo(8), note: 'Товар закончился на складе, приносим извинения' }],
    },
    {
      ...base('o_seed_7', 'D3146P19', [itemFor('p_tw_1', 5)], daysAgo(10)),
      status: 'refunded', deliveryMode: 'auto', deliveredAt: daysAgo(10), deliveredQuantity: 5,
      refund: { amount: usd(17), full: true, at: daysAgo(9) },
      timeline: [{ status: 'created', at: daysAgo(10) }, { status: 'paid', at: daysAgo(10) }, { status: 'delivered', at: daysAgo(10) }, { status: 'disputed', at: daysAgo(9) }, { status: 'refunded', at: daysAgo(9), note: 'Полный возврат средств покупателю' }],
    },
  ]
}

function seedActionLogs(): Record<string, SellerActionLogEntry[]> {
  return {
    o_seed_2: [
      { id: 'al_1', action: 'Заказ доставлен (6 шт.)', at: hoursAgo(3) },
      { id: 'al_2', action: 'Продавец открыл заказ', at: hoursAgo(5) },
    ],
    o_seed_3: [{ id: 'al_3', action: 'Заказ доставлен (2 шт.)', at: daysAgo(5) }],
    o_seed_5: [
      { id: 'al_4', action: 'Открыт спор покупателем', at: daysAgo(4), note: 'Товар не соответствует описанию' },
      { id: 'al_5', action: 'Заказ доставлен (6 шт.)', at: daysAgo(4) },
    ],
    o_seed_6: [{ id: 'al_6', action: 'Заказ отменён продавцом', at: daysAgo(8), note: 'Товар закончился на складе, приносим извинения' }],
    o_seed_7: [{ id: 'al_7', action: 'Полный возврат средств покупателю ($17)', at: daysAgo(9) }],
  }
}

// ---------------------------------------------------------------- Seed stock

function seedStock(): Map<string, StockItem[]> {
  const lines = (productId: string, n: number): StockItem[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `st_${productId}_l${i}`, type: 'line' as const,
      content: `login_${productId}_${i}:pass${i}:mail${i}@mail.com:mailpass:token_${i}`,
      sold: false, createdAt: daysAgo(3),
    }))
  return new Map<string, StockItem[]>([
    ['p_fb_2', [
      ...lines('p_fb_2', 6),
      { id: 'st_fb2_f1', type: 'file', fileName: 'Архив.rar', url: '/uploads/stock_fb2_1.rar', sizeBytes: 245_760, sold: false, createdAt: daysAgo(2) },
      { id: 'st_fb2_f2', type: 'file', fileName: 'Архив.zip', url: '/uploads/stock_fb2_2.zip', sizeBytes: 512_000, sold: false, createdAt: daysAgo(2) },
    ]],
    ['p_tg_1', lines('p_tg_1', 8)],
    ['p_tw_1', lines('p_tw_1', 5)],
    ['p_ig_2', lines('p_ig_2', 4)],
    ['p_vk_2', lines('p_vk_2', 10)],
  ])
}

// ---------------------------------------------------------------- Seed promotions

export const promotionOffers: PromotionOffer[] = [
  {
    kind: 'highlight', title: 'Выделение товара цветом',
    description: 'Товар подсвечивается на главной странице и в каталоге — заметно выделяется среди остальных предложений.',
    prices: [{ days: 7, price: usd(3) }, { days: 14, price: usd(5) }, { days: 30, price: usd(9) }],
  },
  {
    kind: 'top', title: 'Поднятие товара в ТОП главной',
    description: 'Товар показывается в самом верху главной страницы, выше всех остальных предложений категории.',
    prices: [{ days: 7, price: usd(8) }, { days: 14, price: usd(14) }, { days: 30, price: usd(25) }],
  },
  {
    kind: 'category_top', title: 'Поднятие в ТОП категории',
    description: 'Товар занимает первые позиции внутри своей категории при любой сортировке покупателя.',
    prices: [{ days: 7, price: usd(5) }, { days: 14, price: usd(9) }, { days: 30, price: usd(16) }],
  },
  {
    kind: 'badge', title: 'Значок «Рекомендуем»',
    description: 'Рядом с товаром появляется значок доверия — повышает конверсию у новых покупателей.',
    prices: [{ days: 7, price: usd(2) }, { days: 14, price: usd(3) }, { days: 30, price: usd(5) }],
  },
]

function seedPromotions(): ActivePromotion[] {
  return [
    { id: 'pr_1', kind: 'highlight', title: 'Выделение товара цветом', productId: 'p_fb_1', productTitle: 'Facebook Autoreg', productIconUrl: iconFor('facebook'), startedAt: daysAgo(11), expiresAt: daysAhead(3), status: 'expiring_soon' },
    { id: 'pr_2', kind: 'top', title: 'Поднятие товара в ТОП главной', productId: 'p_vk_1', productTitle: 'Авторег аккаунты ВКонтакте', productIconUrl: iconFor('vkontakte'), startedAt: daysAgo(4), expiresAt: daysAhead(10), status: 'active' },
  ]
}

// ---------------------------------------------------------------- Seed payouts
function seedPayoutMethods(): PayoutMethod[] {
  return [
    { id: 'pm_1', type: 'card', label: 'Банковская карта', details: '**** **** **** 4242', isDefault: true, createdAt: daysAgo(60) },
    { id: 'pm_2', type: 'crypto', label: 'USDT TRC-20', details: 'TJ****...****9k2', isDefault: false, createdAt: daysAgo(20) },
  ]
}

function seedPayouts(): PayoutRequest[] {
  return [
    { id: 'D3146P13', methodId: 'pm_1', methodLabel: 'Банковская карта', amount: usd(2.3), status: 'paid', createdAt: daysAgo(30), paidAt: daysAgo(30) },
    { id: 'D3146P14', methodId: 'pm_1', methodLabel: 'Банковская карта', amount: usd(2.3), status: 'processing', createdAt: daysAgo(1) },
    { id: 'D3146P15', methodId: 'pm_1', methodLabel: 'Банковская карта', amount: usd(2.3), status: 'rejected', createdAt: daysAgo(3), rejectionReason: 'Реквизиты не прошли проверку: карта выпущена на другое имя.' },
    { id: 'D3146P16', methodId: 'pm_1', methodLabel: 'Банковская карта', amount: usd(2.3), status: 'rejected', createdAt: daysAgo(6), rejectionReason: 'Превышен лимит выплат за сутки.' },
  ]
}

function seedApiKeys(): ApiKey[] {
  return [{ id: 'ak_1', label: 'Основной ключ', token: 'sk_live_••••••••••••7f3a', createdAt: daysAgo(40), lastUsedAt: hoursAgo(5) }]
}

// ---------------------------------------------------------------- Mutable state
interface MockDb {
  /** token -> user */
  sessions: Map<string, User>
  /** registered accounts (login/email + password) for real auth validation */
  users: StoredUser[]
  /** userId -> that user's cart (carts must not be shared across accounts) */
  carts: Record<string, Cart>
  orders: Order[]
  /** userId -> that user's favorited product ids */
  favoritesByUser: Record<string, string[]>
  notifications: MockNotification[]
  transactions: MockTransaction[]
  /** uploadId -> data URL; in-memory only (resolved into message.imageUrl on send) */
  uploads: Map<string, string>
  /** uploadId -> original file name/size, so stock and deliveries show "Архив.rar" */
  uploadMeta: Map<string, { name: string; size: number; mimeType: string }>
  /** uploadId -> decoded text of a .txt upload ("Загрузить товар через текстовый файл") */
  uploadText: Map<string, string>
  supportMessages: ChatMessage[]
  chatMessages: Map<string, ChatMessage[]>
  chatSummaries: MockChat[]
  // -- seller cabinet
  /** productId -> uploaded goods */
  stock: Map<string, StockItem[]>
  promotions: ActivePromotion[]
  payoutMethods: PayoutMethod[]
  payouts: PayoutRequest[]
  apiKeys: ApiKey[]
  /** orderId -> seller action log ("История действий продавца") */
  actionLogs: Record<string, SellerActionLogEntry[]>
  /** sellerId -> admin-only settings (paid privilege, withdrawal hold) */
  sellerMeta: Record<string, SellerMeta>
  /**
   * productId -> when the listing was submitted for moderation. Moderation is
   * admin-driven: a listing stays on_moderation until an admin approves or
   * rejects it (there is no auto-clear timer). Drives the queue's date column
   * and ordering
   */
  moderationSubmittedAt: Record<string, string>
}

const emptyCart = (): Cart => ({
  items: [],
  subtotal: usd(0),
  discount: usd(0),
  total: usd(0),
})

export const db: MockDb = {
  sessions: new Map(),
  users: seedUsers(),
  carts: {},
  orders: seedOrders(),
  favoritesByUser: {},
  notifications: [
    { id: 'n_1', userId: 'u_buyer', type: 'system', title: 'Добро пожаловать в SocNet', body: 'Начните с поиска нужных аккаунтов.', read: false, createdAt: daysAgo(1) },
    { id: 'n_2', userId: 'u_buyer', type: 'promo', title: 'Промокод SOCNET10', body: 'Скидка 10% на первый заказ.', read: false, link: '/cart', createdAt: daysAgo(2) },
    { id: 'n_3', userId: 's_nickname', type: 'order', title: 'Новый заказ на выдачу', body: 'Заказ D3146P13 оплачен: 12 шт. «Авторег аккаунты ВКонтакте». Выдайте товар до истечения срока.', read: false, link: '/sell/orders/active?order=o_seed_1', createdAt: hoursAgo(2) },
    { id: 'n_4', userId: 's_nickname', type: 'system', title: 'Товар отклонён модерацией', body: '«Instagram каналы» заблокирован: описание нарушает правила площадки.', read: false, link: '/sell/products?category=instagram', createdAt: daysAgo(2) },
    { id: 'n_5', userId: 's_nickname', type: 'promo', title: 'Привилегия скоро истекает', body: 'Выделение цветом для «Facebook Autoreg» истекает через 3 дня.', read: false, link: '/sell/promotions/active', createdAt: daysAgo(1) },
  ],
  transactions: [
    { id: 't_1', userId: 'u_buyer', type: 'topup', amount: usd(200), description: 'Пополнение картой', balanceAfter: usd(234.32), createdAt: daysAgo(5) },
    { id: 't_2', userId: 'u_buyer', type: 'purchase', amount: usd(-2.3), description: 'Покупка: Facebook Autoreg', balanceAfter: usd(34.32), createdAt: daysAgo(3) },
    { id: 't_3', userId: 'u_buyer', type: 'promo', amount: usd(10), description: 'Промокод BONUS10', balanceAfter: usd(44.32), createdAt: daysAgo(2) },
    { id: 't_s1', userId: 's_nickname', type: 'sale', amount: usd(11.4), description: 'Продажа: Telegram premium аккаунты', balanceAfter: usd(234.32), createdAt: daysAgo(3) },
    { id: 't_s2', userId: 's_nickname', type: 'promotion', amount: usd(-3), description: 'Привилегия: Выделение товара цветом (7 дней)', balanceAfter: usd(222.92), createdAt: daysAgo(11) },
    { id: 't_s3', userId: 's_nickname', type: 'payout', amount: usd(-2.3), description: 'Вывод средств на Банковская карта', balanceAfter: usd(225.92), createdAt: daysAgo(30) },
  ],
  uploads: new Map(),
  uploadMeta: new Map(),
  uploadText: new Map(),
  supportMessages: [
    { id: 'sm_1', author: 'support', text: 'Здравствуйте! Чем можем помочь?', createdAt: daysAgo(1) },
  ],
  chatMessages: seedChatMessages(),
  chatSummaries: seedChatSummaries(),
  stock: seedStock(),
  promotions: seedPromotions(),
  payoutMethods: seedPayoutMethods(),
  payouts: seedPayouts(),
  apiKeys: seedApiKeys(),
  actionLogs: seedActionLogs(),
  sellerMeta: {
    s_nickname: { privilege: 'god', holdDays: 3 },
    s_delai: { privilege: 'premium', holdDays: 5 },
  },
  moderationSubmittedAt: {
    p_tg_4: hoursAgo(5),
    p_tw_2: hoursAgo(20),
    p_fb_mod: hoursAgo(2),
    p_dc_mod: daysAgo(1),
  },
}

export function cartFor(userId: string): Cart {
  return (db.carts[userId] ??= emptyCart())
}

export function resetCart(userId: string) {
  db.carts[userId] = emptyCart()
}

export function favoritesFor(userId: string): string[] {
  return (db.favoritesByUser[userId] ??= [])
}

// ------------------------------------------------------------ auth registry
const norm = (s: string) => s.trim().toLowerCase()

export function findUserByLogin(login: string): StoredUser | undefined {
  const key = norm(login)
  return db.users.find((u) => norm(u.user.nickname) === key || norm(u.user.email) === key)
}

export function findUserById(id: string): StoredUser | undefined {
  return db.users.find((u) => u.user.id === id)
}

export function isNicknameTaken(nickname: string) {
  return db.users.some((u) => norm(u.user.nickname) === norm(nickname))
}
export function isEmailTaken(email: string) {
  return db.users.some((u) => norm(u.user.email) === norm(email))
}

const PERSIST_KEY = 'socnet-mock-db-v7'
const getStorage = (): Storage | null => {
  const g = globalThis as unknown as { localStorage?: Storage }
  return g.localStorage ?? null
}

export function persistDb() {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.setItem(
      PERSIST_KEY,
      JSON.stringify({
        users: db.users,
        favoritesByUser: db.favoritesByUser,
        carts: db.carts,
        orders: db.orders,
        notifications: db.notifications,
        transactions: db.transactions,
        supportMessages: db.supportMessages,
        chatMessages: [...db.chatMessages.entries()],
        chatSummaries: db.chatSummaries,
        stock: [...db.stock.entries()],
        promotions: db.promotions,
        payoutMethods: db.payoutMethods,
        payouts: db.payouts,
        apiKeys: db.apiKeys,
        actionLogs: db.actionLogs,
        sellerMeta: db.sellerMeta,
        moderationSubmittedAt: db.moderationSubmittedAt,
        products,
      }),
    )
  } catch {
    /* ignore quota / serialization errors */
  }
}

export function hydrateDb() {
  const storage = getStorage()
  if (!storage) return
  try {
    const raw = storage.getItem(PERSIST_KEY)
    if (!raw) return
    const s = JSON.parse(raw)
    if (s.users) db.users = mergeSeedUsers(s.users)
    if (s.favoritesByUser) db.favoritesByUser = s.favoritesByUser
    if (s.carts) db.carts = s.carts
    if (s.orders) db.orders = s.orders
    if (s.notifications) db.notifications = s.notifications
    if (s.transactions) db.transactions = s.transactions
    if (s.supportMessages) db.supportMessages = s.supportMessages
    if (s.chatMessages) db.chatMessages = new Map(s.chatMessages)
    if (s.chatSummaries) db.chatSummaries = s.chatSummaries
    if (s.stock) db.stock = new Map(s.stock)
    if (s.promotions) db.promotions = s.promotions
    if (s.payoutMethods) db.payoutMethods = s.payoutMethods
    if (s.payouts) db.payouts = s.payouts
    if (s.apiKeys) db.apiKeys = s.apiKeys
    if (s.actionLogs) db.actionLogs = s.actionLogs
    if (s.sellerMeta) db.sellerMeta = s.sellerMeta
    if (s.moderationSubmittedAt) db.moderationSubmittedAt = s.moderationSubmittedAt
    // `products` is exported by reference, so restore it in place rather than
    // rebinding — handlers and fixtures already hold the original array.
    if (Array.isArray(s.products) && s.products.length) products.splice(0, products.length, ...s.products)
  } catch {
    /* ignore corrupt cache */
  }
}

function mergeSeedUsers(persisted: StoredUser[]): StoredUser[] {
  const merged = [...persisted]
  for (const seed of seedUsers()) {
    if (!merged.some((u) => u.user.id === seed.user.id)) merged.push(seed)
  }
  return merged
}

hydrateDb()

export { usd, now }
