import { http, HttpResponse } from 'msw'
import type {
  ActivePromotion,
  AddCartItem,
  AdminModerationItem,
  AdminSellerDetail,
  AdminSellerListItem,
  AdminSellerUpdate,
  ApiKey,
  CancelOrderRequest,
  Cart,
  ChatMessage,
  ChatMessageAuthor,
  ChatSummary,
  CheckoutRequest,
  DeliverOrderRequest,
  DeliveredFile,
  DisputeOrderRequest,
  LoginRequest,
  ModerateUserRequest,
  Notification,
  Order,
  OrderStatus,
  PayoutMethodInput,
  PayoutRequest,
  ProductDetail,
  ProductPage,
  PromoValidation,
  PromotionStatus,
  ReasonRequest,
  RefundOrderRequest,
  RegisterRequest,
  ReviewInput,
  SearchResults,
  SellerProductInput,
  Session,
  StockItem,
  StockExportRequest,
  StockUploadRequest,
  TransactionType,
  TwoFactorRequest,
  UpdateProfile,
  User,
} from '../app/types/domain'
import type { MockChat, MockNotification } from './data'
import {
  balancePromos,
  categories,
  categoryTitle,
  cartFor,
  db,
  demoBuyer,
  favoritesFor,
  findUserById,
  findUserByLogin,
  isEmailTaken,
  isNicknameTaken,
  itemFor,
  products,
  promos,
  promotionOffers,
  resetCart,
  reviewsBySeller,
  rulesFor,
  sellers,
  toListItem,
  usd,
  now,
} from './data'
import { DEFAULT_COMMISSION_PERCENT, toSellerPrice, toShopPrice } from '../app/utils/pricing'
import { formatDuration } from '../app/utils/duration'

/** Originagnostic matcher, works for client (/api/..) and SSR (http://host/api/..) */
const url = (path: string) => `*/api${path}`
const round = (n: number) => Math.round(n * 100) / 100

let seq = 0
const uid = () => `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`

const hoursFromNow = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString()
const daysFromNow = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString()

// ------------------------------------------------------------------ auth utils
function sessionFor(user: User): Session {
  const accessToken = `mock-${user.id}-${Math.random().toString(36).slice(2)}`
  const refreshToken = `refresh-${accessToken}`
  db.sessions.set(accessToken, user)
  db.sessions.set(refreshToken, user)
  return { user, tokens: { accessToken, refreshToken, expiresIn: 3600 } }
}


function userFromToken(token: string): User | null {
  const known = db.sessions.get(token)
  if (known) return known
  const id = /^(?:refresh-)?mock-(.+?)-/.exec(token)?.[1]
  if (!id) return null
  return findUserById(id)?.user ?? null
}

/** Turn uploaded bytes into a base64 string in both browser and Node MSW */
function bytesToBase64(bytes: Uint8Array): string {
  const g = globalThis as unknown as {
    btoa?: (s: string) => string
    Buffer?: { from(b: Uint8Array): { toString(enc: string): string } }
  }
  if (g.Buffer) return g.Buffer.from(bytes).toString('base64')
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!)
  return g.btoa ? g.btoa(binary) : ''
}

/** Resolve an uploadId to the stored data URL (so attachments actually render) */
function resolveUpload(id?: string): string | undefined {
  if (!id) return undefined
  return db.uploads.get(id) ?? `/uploads/${id}`
}

function currentUser(request: Request): User | null {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return null
  return userFromToken(auth.slice(7))
}

/** Resolves the caller only when they are a seller, every /seller/** route gates on this */
function currentSeller(request: Request): User | null {
  const user = currentUser(request)
  return user?.role === 'seller' ? user : null
}

/** Resolves the caller only when they are an admin, every /admin/** route gates on this */
function currentAdmin(request: Request): User | null {
  const user = currentUser(request)
  return user?.role === 'admin' ? user : null
}

function unauthorized() {
  return HttpResponse.json({ message: 'Требуется авторизация' }, { status: 401 })
}

function forbidden() {
  return HttpResponse.json({ message: 'Доступно только продавцам', code: 'forbidden' }, { status: 403 })
}

function notFound(message = 'Не найдено') {
  return HttpResponse.json({ message }, { status: 404 })
}

function badRequest(message: string, fields?: Record<string, string>) {
  return HttpResponse.json({ message, code: 'validation', fields }, { status: 400 })
}

// ------------------------------------------------------------------ money

const HELD_STATUSES: OrderStatus[] = ['created', 'paid', 'delivering', 'delivered', 'disputed']
/** Активные */
const ACTIVE_STATUSES: OrderStatus[] = ['created', 'paid', 'delivering', 'delivered', 'disputed']
/** Завершенные */
const DONE_STATUSES: OrderStatus[] = ['completed', 'cancelled', 'refunded']

function computeHold(sellerId: string): number {
  return round(
    db.orders
      .filter((o) => o.sellerId === sellerId && HELD_STATUSES.includes(o.status))
      .reduce((sum, o) => sum + o.total.amount, 0),
  )
}

function projectUser(user: User): User {
  return user.role === 'seller' ? { ...user, hold: usd(computeHold(user.id)) } : user
}

const commissionFor = (o: Order) =>
  products.find((p) => p.id === o.items[0]?.productId)?.commissionPercent ?? DEFAULT_COMMISSION_PERCENT

const sellerShareOf = (o: Order) => toSellerPrice(o.total.amount, commissionFor(o))

function creditBalance(user: User, amount: number, type: TransactionType, description: string) {
  const next = round((user.balance?.amount ?? 0) + amount)
  user.balance = usd(next)
  db.transactions.unshift({
    id: `t_${uid()}`, userId: user.id, type, amount: usd(round(amount)),
    description, balanceAfter: usd(next), createdAt: now(),
  })
}

function notify(userId: string, n: Pick<Notification, 'type' | 'title'> & Partial<Notification>) {
  db.notifications.unshift({ id: `n_${uid()}`, userId, read: false, createdAt: now(), ...n } as MockNotification)
}

function ownSide(viewer: User, chat: MockChat): ChatMessageAuthor {
  if (viewer.role === 'admin') return 'support'
  if (chat.sellerId === viewer.id) return 'seller'
  if (chat.buyerId === viewer.id) return viewer.role === 'seller' ? 'seller' : 'buyer'
  return 'buyer'
}

const isSellerSide = (viewer: User, chat: MockChat) => chat.sellerId === viewer.id && viewer.role === 'seller'

function visibleChats(viewer: User): MockChat[] {
  return db.chatSummaries.filter((c) => c.buyerId === viewer.id || c.sellerId === viewer.id)
}

function accessibleChat(viewer: User, id: string): MockChat | null {
  const chat = db.chatSummaries.find((c) => c.id === id)
  if (!chat) return null
  if (chat.buyerId === viewer.id || chat.sellerId === viewer.id) return chat
  if (viewer.role === 'admin' && chat.kind === 'support') return chat
  return null
}

function projectChat(viewer: User, c: MockChat): ChatSummary {
  const { buyerId: _b, sellerId: _s, sellerTitle, sellerAvatarUrl, unreadForSeller, ...rest } = c
  void _b
  void _s
  return isSellerSide(viewer, c)
    ? { ...rest, title: sellerTitle ?? rest.title, avatarUrl: sellerAvatarUrl ?? rest.avatarUrl, unread: unreadForSeller ?? 0 }
    : rest
}

function projectMessage(viewer: User, chat: MockChat, m: ChatMessage): ChatMessage {
  return m.author === ownSide(viewer, chat) ? { ...m, author: 'me' } : m
}

function touchChat(chat: MockChat, from: ChatMessageAuthor, preview: string) {
  chat.lastMessage = preview
  chat.updatedAt = now()
  if (chat.kind === 'support') {
    if (from === 'support') chat.unread = (chat.unread ?? 0) + 1
    else chat.unreadForAdmin = (chat.unreadForAdmin ?? 0) + 1
    return
  }
  if (from === 'seller') chat.unread = (chat.unread ?? 0) + 1
  else chat.unreadForSeller = (chat.unreadForSeller ?? 0) + 1
}

function ensureSellerChat(buyer: User, sellerId: string, order: Order): MockChat {
  const existing = db.chatSummaries.find(
    (c) => c.kind === 'seller' && c.buyerId === buyer.id && c.sellerId === sellerId,
  )
  if (existing) {
    existing.orderNo = order.orderNo
    existing.orderId = order.id
    return existing
  }
  const seller = sellers.find((s) => s.id === sellerId)
  const chat: MockChat = {
    id: `chat_${uid()}`,
    kind: 'seller',
    buyerId: buyer.id,
    sellerId,
    title: seller?.nickname ?? 'Продавец',
    avatarUrl: seller?.avatarUrl,
    sellerTitle: buyer.nickname,
    sellerAvatarUrl: buyer.avatarUrl,
    lastMessage: '',
    unread: 0,
    unreadForSeller: 0,
    orderNo: order.orderNo,
    orderId: order.id,
    online: seller?.online,
    updatedAt: now(),
  }
  db.chatSummaries.unshift(chat)
  return chat
}

function pushMessage(chatId: string, m: Omit<ChatMessage, 'id' | 'createdAt'>) {
  const list = db.chatMessages.get(chatId) ?? []
  list.push({ id: `m_${uid()}`, createdAt: now(), ...m })
  db.chatMessages.set(chatId, list)
}

// ------------------------------------------------------------------ orders

const logAction = (orderId: string, action: string, note?: string) => {
  db.actionLogs[orderId] = [{ id: `al_${uid()}`, action, at: now(), note }, ...(db.actionLogs[orderId] ?? [])]
}

const warrantyStatusOf = (f: DeliveredFile): DeliveredFile['warrantyStatus'] => {
  const t = Date.now()
  if (f.warrantyStartsAt && new Date(f.warrantyStartsAt).getTime() > t) return 'not_started'
  if (f.warrantyEndsAt && new Date(f.warrantyEndsAt).getTime() <= t) return 'expired'
  return 'active'
}

function projectOrder(o: Order): Order {
  if (!o.deliveredFiles?.length) return o
  return { ...o, deliveredFiles: o.deliveredFiles.map((f) => ({ ...f, warrantyStatus: warrantyStatusOf(f) })) }
}

function completeOrder(o: Order, note: string) {
  if (o.status === 'completed') return
  o.status = 'completed'
  o.timeline = [...(o.timeline ?? []), { status: 'completed', at: now(), note }]
  const seller = o.sellerId ? findUserById(o.sellerId)?.user : undefined
  if (seller) {
    creditBalance(seller, sellerShareOf(o), 'sale', `Продажа: ${o.items[0]?.title ?? 'Заказ'}`)
    notify(seller.id, {
      type: 'order', title: 'Заказ завершён',
      body: `Заказ ${o.orderNo}: $${sellerShareOf(o).toFixed(2)} зачислено на баланс.`,
      link: `/sell/orders/completed?order=${o.id}`,
    })
  }
}

function sweep() {
  const t = Date.now()
  for (const o of db.orders) {
    if (o.status === 'delivered' && o.warrantyEndsAt && new Date(o.warrantyEndsAt).getTime() <= t) {
      completeOrder(o, 'Гарантия истекла')
    }
  }
}

// ------------------------------------------------------------------ catalog

const isPublic = (p: ProductDetail) => p.status === 'in_stock' && (p.stock ?? 0) > 0

/** Storefront ranking bought via "Платные возможности". */
function promoRank(p: { promotions?: string[] }): number {
  const k = p.promotions ?? []
  return (k.includes('top') ? 2 : 0) + (k.includes('category_top') ? 1 : 0)
}

/** Auto-delivery: hand over uploaded goods and mark them sold. */
function takeStock(productId: string, quantity: number): StockItem[] {
  const list = db.stock.get(productId) ?? []
  const free = list.filter((i) => !i.sold).slice(0, quantity)
  for (const i of free) i.sold = true
  return free
}

// ------------------------------------------------------------------ seller misc

function promotionStatus(expiresAt: string): PromotionStatus {
  const ms = new Date(expiresAt).getTime() - Date.now()
  if (ms <= 0) return 'expired'
  return Math.ceil(ms / 86_400_000) < 7 ? 'expiring_soon' : 'active'
}

const defaultMethodLabel = (type: PayoutMethodInput['type']) =>
  type === 'card' ? 'Банковская карта' : type === 'crypto' ? 'Криптокошелёк' : 'Электронный кошелёк'

// ------------------------------------------------------------------ cart utils
function recomputeCart(cart: Cart, promo?: PromoValidation) {
  const subtotal = cart.items.reduce((s, it) => s + it.lineTotal.amount, 0)
  let discount = 0
  if (promo?.valid) {
    discount =
      promo.discountType === 'percent'
        ? subtotal * ((promo.discountValue ?? 0) / 100)
        : (promo.discountValue ?? 0)
  }
  cart.subtotal = usd(round(subtotal))
  cart.discount = usd(round(discount))
  cart.total = usd(round(Math.max(0, subtotal - discount)))
  cart.promo = promo?.valid ? promo : undefined
}

// ------------------------------------------------------------------ product edit

function applyProductPatch(
  p: ProductDetail,
  body: Partial<SellerProductInput>,
  opts: { allowCategory?: boolean } = {},
): Response | null {
  if (opts.allowCategory && (body.categoryId !== undefined || body.subcategoryId !== undefined)) {
    const parent = body.categoryId !== undefined
      ? categories.find((c) => c.id === body.categoryId)
      : categories.find((c) => c.slug === p.category)
    if (!parent) return badRequest('Проверьте правильность данных', { categoryId: 'Выберите категорию товара' })
    const child = body.subcategoryId !== undefined
      ? parent.children?.find((c) => c.id === body.subcategoryId)
      : parent.children?.find((c) => c.slug === p.subcategory)
    if (body.subcategoryId !== undefined && !child) {
      return badRequest('Проверьте правильность данных', { subcategoryId: 'Выберите подкатегорию товара' })
    }
    p.category = parent.slug
    if (child) p.subcategory = child.slug
    p.iconUrl = parent.iconUrl ?? p.iconUrl
    const newRules = rulesFor(p.category, p.subcategory)
    p.commissionPercent = newRules.commissionPercent
    p.price = usd(toShopPrice(p.sellerPrice?.amount ?? 0, newRules.commissionPercent))
  }

  const rules = rulesFor(p.category, p.subcategory)
  if (body.title !== undefined) p.title = body.title.trim()
  if (body.description !== undefined) p.description = body.description.trim()
  if (body.warrantyHours !== undefined) {
    if (body.warrantyHours < rules.minWarrantyHours) {
      return badRequest('Проверьте правильность данных', { warrantyHours: `Минимальное время гарантии: ${formatDuration(rules.minWarrantyHours)}` })
    }
    p.warrantyHours = body.warrantyHours
    p.warranty = formatDuration(body.warrantyHours)
  }
  if (body.sellerPrice !== undefined) {
    if (body.sellerPrice <= 0) return badRequest('Проверьте правильность данных', { sellerPrice: 'Укажите вашу цену' })
    p.sellerPrice = usd(round(body.sellerPrice))
    p.price = usd(toShopPrice(body.sellerPrice, p.commissionPercent ?? rules.commissionPercent))
  }
  if (body.deliveryMode !== undefined) {
    p.deliveryMode = body.deliveryMode
    p.deliveryMethod = body.deliveryMode === 'auto' ? 'Автовыдача' : 'Ручная выдача'
  }
  if (body.deliveryTimeHours !== undefined) {
    if (body.deliveryTimeHours > rules.maxDeliveryHours) {
      return badRequest('Проверьте правильность данных', { deliveryTimeHours: `Максимальное время выдачи: ${formatDuration(rules.maxDeliveryHours)}` })
    }
    p.deliveryTimeHours = body.deliveryTimeHours
    p.deliveryTime = formatDuration(body.deliveryTimeHours)
  }
  if (body.quantity !== undefined && p.deliveryMode === 'manual') {
    p.stock = body.quantity
    if (p.status === 'out_of_stock' && body.quantity > 0) p.status = 'in_stock'
    if (p.status === 'in_stock' && body.quantity === 0) p.status = 'out_of_stock'
  }
  return null
}

// ------------------------------------------------------------------ admin panel

function adminSellers(): User[] {
  return db.users.map((u) => u.user).filter((u) => u.role === 'seller')
}


function adminSellerListItem(user: User): AdminSellerListItem {
  const profile = sellers.find((s) => s.id === user.id)
  return {
    id: user.id,
    nickname: user.nickname,
    avatarUrl: profile?.avatarUrl ?? user.avatarUrl,
    rating: user.rating ?? profile?.rating ?? 5,
    online: profile?.online ?? false,
    lastSeenAt: profile?.lastSeenAt,
    blocked: user.blocked ?? false,
  }
}

function adminSellerDetail(user: User): AdminSellerDetail {
  const meta = db.sellerMeta[user.id] ?? { privilege: 'none' as const, holdDays: 3 }
  return {
    ...adminSellerListItem(user),
    balance: user.balance ?? usd(0),
    hold: usd(computeHold(user.id)),
    privilege: meta.privilege,
    holdDays: meta.holdDays,
    productCount: products.filter((p) => p.sellerId === user.id).length,
    warnings: user.warnings ?? { count: 0 },
  }
}

/** A moderation queue row  */
function moderationItem(p: ProductDetail): AdminModerationItem {
  return {
    id: p.id,
    displayId: p.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase(),
    title: p.title,
    iconUrl: p.iconUrl,
    sellerId: p.sellerId,
    sellerName: p.sellerName,
    categoryLabel: [categoryTitle(p.category), categoryTitle(p.subcategory)].filter(Boolean).join(' | '),
    price: p.price,
    createdAt: db.moderationSubmittedAt[p.id] ?? now(),
  }
}

function projectSupportForAdmin(c: MockChat): ChatSummary {
  const client = findUserById(c.buyerId)?.user
  return {
    id: c.id,
    kind: c.kind,
    title: client?.nickname ?? c.title,
    avatarUrl: client?.avatarUrl ?? c.avatarUrl,
    lastMessage: c.lastMessage,
    unread: c.unreadForAdmin ?? 0,
    orderNo: c.orderNo,
    orderId: c.orderId,
    online: c.online,
    updatedAt: c.updatedAt,
  }
}

export const handlers = [
  // ------------------------------------------------------------ auth

  http.post(url('/auth/login'), async ({ request }) => {
    const body = (await request.json()) as LoginRequest
    if (body.login === '2fa@socnet.dev') {
      return HttpResponse.json({ twoFactorRequired: true as const, challengeId: 'chg_demo' })
    }
    const stored = findUserByLogin(body.login ?? '')
    if (!stored || stored.password !== body.password) {
      return HttpResponse.json(
        { message: 'Неверный логин или пароль', code: 'invalid_credentials', fields: { password: 'Неверный логин или пароль' } },
        { status: 401 },
      )
    }
    // An admin block bars signin entirely
    if (stored.user.blocked) {
      return HttpResponse.json(
        { message: 'Аккаунт заблокирован администрацией', code: 'blocked' },
        { status: 403 },
      )
    }
    return HttpResponse.json(sessionFor(stored.user))
  }),

  http.post(url('/auth/2fa/verify'), async ({ request }) => {
    const body = (await request.json()) as TwoFactorRequest
    if (body.code !== '123456') {
      return HttpResponse.json({ message: 'Неверный код' }, { status: 401 })
    }
    const stored = findUserById(demoBuyer.id)
    if (!stored) return notFound('Аккаунт не найден')
    return HttpResponse.json(sessionFor(stored.user))
  }),

  http.post(url('/auth/register'), async ({ request }) => {
    const body = (await request.json()) as RegisterRequest
    const fields: Record<string, string> = {}
    if (!body.nickname?.trim()) fields.nickname = 'Введите логин'
    else if (isNicknameTaken(body.nickname)) fields.nickname = 'Логин уже занят'
    if (!body.email?.trim()) fields.email = 'Введите email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) fields.email = 'Некорректный email'
    else if (isEmailTaken(body.email)) fields.email = 'Email уже зарегистрирован'
    if (!body.password || body.password.length < 8) fields.password = 'Минимум 8 символов'
    if (Object.keys(fields).length) {
      return HttpResponse.json({ message: 'Проверьте правильность данных', code: 'validation', fields }, { status: 409 })
    }
    const user: User = {
      ...demoBuyer,
      id: `u_${Date.now()}`,
      nickname: body.nickname,
      email: body.email,
      role: body.role ?? 'buyer',
      balance: usd(0),
      createdAt: now(),
    }
    db.users.push({ password: body.password, user })
    notify(user.id, {
      type: 'system',
      title: 'Добро пожаловать в SocNet!',
      body: user.role === 'seller'
        ? 'Аккаунт продавца создан. Добавьте первый товар в разделе «Управление товаром».'
        : 'Регистрация завершена. Найдите нужные аккаунты в каталоге товаров.',
      link: user.role === 'seller' ? '/sell/products' : '/catalog',
    })
    notify(user.id, {
      type: 'promo',
      title: 'Промокод SOCNET10',
      body: 'Скидка 10% на первый заказ — примените его при оформлении.',
      link: '/cart',
    })
    return HttpResponse.json(sessionFor(user), { status: 201 })
  }),

  http.post(url('/auth/refresh'), async ({ request }) => {
    const body = (await request.json()) as { refreshToken: string }
    const user = userFromToken(body.refreshToken)
    if (!user) return unauthorized()
    return HttpResponse.json(sessionFor(user).tokens)
  }),

  http.post(url('/auth/logout'), () => new HttpResponse(null, { status: 204 })),

  http.get(url('/auth/me'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    sweep()
    return HttpResponse.json(projectUser(user))
  }),

  http.post(url('/auth/password/reset-request'), () => new HttpResponse(null, { status: 202 })),
  http.post(url('/auth/password/reset-confirm'), () => new HttpResponse(null, { status: 204 })),

  // ------------------------------------------------------------ catalog

  http.get(url('/categories'), () => HttpResponse.json(categories)),

  http.get(url('/catalog'), ({ request }) => {
    const q = new URL(request.url).searchParams
    const page = Number(q.get('page') ?? 1)
    const pageSize = Number(q.get('pageSize') ?? 20)

    let full = products.filter(isPublic)

    const category = q.get('category')
    if (category) full = full.filter((p) => p.category === category)
    const subcategory = q.get('subcategory')
    if (subcategory) full = full.filter((p) => p.subcategory === subcategory)
    const term = q.get('q')?.toLowerCase()
    if (term) full = full.filter((p) => p.title.toLowerCase().includes(term))
    const min = q.get('minPrice')
    if (min) full = full.filter((p) => p.price.amount >= Number(min))
    const max = q.get('maxPrice')
    if (max) full = full.filter((p) => p.price.amount <= Number(max))
    if (q.get('inStock') === 'true') full = full.filter((p) => p.status === 'in_stock')

    const minQty = q.get('minQuantity')
    if (minQty) full = full.filter((p) => (p.stock ?? 0) >= Number(minQty))
    const maxDefect = q.get('maxDefectRate')
    if (maxDefect) full = full.filter((p) => (p.defectRate ?? 0) <= Number(maxDefect))
    const seller = q.get('seller')?.toLowerCase()
    if (seller) full = full.filter((p) => (p.sellerName ?? '').toLowerCase().includes(seller))
    const minRating = q.get('minRating')
    if (minRating) {
      full = full.filter((p) => {
        const s = sellers.find((x) => x.id === p.sellerId)
        return (s?.rating ?? 0) >= Number(minRating)
      })
    }

    let list = full.map(toListItem)
    switch (q.get('sort')) {
      case 'price_asc': list = list.sort((a, b) => a.price.amount - b.price.amount); break
      case 'price_desc': list = list.sort((a, b) => b.price.amount - a.price.amount); break
      case 'rating': list = list.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0)); break
    }
    list = list.sort((a, b) => promoRank(b) - promoRank(a))

    const start = (page - 1) * pageSize
    const items = list.slice(start, start + pageSize)
    const body: ProductPage = {
      items,
      pagination: { page, pageSize, total: list.length, totalPages: Math.ceil(list.length / pageSize) },
    }
    return HttpResponse.json(body)
  }),

  http.get(url('/search'), ({ request }) => {
    const q = new URL(request.url).searchParams
    const term = (q.get('q') ?? '').trim().toLowerCase()
    if (!term) return HttpResponse.json({ query: term, products: [], sellers: [] } satisfies SearchResults)
    const matches = (p: ProductDetail) =>
      [p.title, p.description, categoryTitle(p.category), categoryTitle(p.subcategory), p.category, p.subcategory]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term)
    const matchedProducts = products.filter(isPublic).filter(matches).map(toListItem)
    const matchedSellers = sellers.filter((s) => s.nickname.toLowerCase().includes(term))
    const body: SearchResults = { query: term, products: matchedProducts, sellers: matchedSellers }
    return HttpResponse.json(body)
  }),

  http.get(url('/products/:id'), ({ params }) => {
    const product = products.find((p) => p.id === params.id)
    if (!product) return HttpResponse.json({ message: 'Товар не найден' }, { status: 404 })
    const seller = sellers.find((s) => s.id === product.sellerId)
    return HttpResponse.json({ ...product, seller })
  }),

  // ------------------------------------------------------------ favorites

  http.get(url('/favorites/ids'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    return HttpResponse.json({ ids: [...favoritesFor(user.id)] })
  }),

  http.get(url('/favorites'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const ids = favoritesFor(user.id)
    const items = products.filter((p) => ids.includes(p.id)).map(toListItem)
    return HttpResponse.json(items)
  }),

  http.post(url('/favorites'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const ids = favoritesFor(user.id)
    const { productId } = (await request.json()) as { productId: string }
    if (!ids.includes(productId)) ids.push(productId)
    return HttpResponse.json({ ids: [...ids] })
  }),

  http.delete(url('/favorites/:productId'), ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const list = favoritesFor(user.id)
    const idx = list.indexOf(params.productId as string)
    if (idx !== -1) list.splice(idx, 1)
    return HttpResponse.json({ ids: [...list] })
  }),

  // ------------------------------------------------------------ sellers

  http.get(url('/sellers/:id'), ({ params }) => {
    const seller = sellers.find((s) => s.id === params.id)
    return seller
      ? HttpResponse.json(seller)
      : HttpResponse.json({ message: 'Продавец не найден' }, { status: 404 })
  }),

  http.get(url('/sellers/:id/products'), ({ params, request }) => {
    const q = new URL(request.url).searchParams
    const term = q.get('q')?.toLowerCase()
    let list = products.filter((p) => p.sellerId === params.id && isPublic(p)).map(toListItem)
    if (term) list = list.filter((p) => p.title.toLowerCase().includes(term))
    const body: ProductPage = {
      items: list,
      pagination: { page: 1, pageSize: list.length || 1, total: list.length, totalPages: 1 },
    }
    return HttpResponse.json(body)
  }),

  http.get(url('/sellers/:id/reviews'), ({ params }) => {
    const items = reviewsBySeller[params.id as string] ?? []
    return HttpResponse.json({
      items,
      pagination: { page: 1, pageSize: items.length || 1, total: items.length, totalPages: 1 },
    })
  }),

  http.post(url('/sellers/:id/reviews'), async ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const body = (await request.json()) as ReviewInput
    const review = {
      id: `r_${Date.now()}`,
      author: { id: user.id, nickname: user.nickname, avatarUrl: user.avatarUrl, rating: user.rating ?? 5 },
      rating: body.rating,
      text: body.text,
      productId: body.productId,
      createdAt: now(),
    }
    const key = params.id as string
    reviewsBySeller[key] = [review, ...(reviewsBySeller[key] ?? [])]
    return HttpResponse.json(review, { status: 201 })
  }),

  // ------------------------------------------------------------ cart

  http.get(url('/cart'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    return HttpResponse.json(cartFor(user.id))
  }),

  http.post(url('/cart/items'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const cart = cartFor(user.id)
    const { productId, quantity } = (await request.json()) as AddCartItem
    const product = products.find((p) => p.id === productId)
    if (!product) return HttpResponse.json({ message: 'Товар не найден' }, { status: 404 })
    const existing = cart.items.find((i) => i.product.id === productId)
    if (existing) {
      existing.quantity += quantity
      existing.lineTotal = usd(round(existing.quantity * product.price.amount))
    } else {
      cart.items.push({
        id: `ci_${Date.now()}`,
        product: toListItem(product),
        quantity,
        lineTotal: usd(round(quantity * product.price.amount)),
      })
    }
    recomputeCart(cart, cart.promo)
    return HttpResponse.json(cart)
  }),

  http.patch(url('/cart/items/:itemId'), async ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const cart = cartFor(user.id)
    const { quantity } = (await request.json()) as { quantity: number }
    const item = cart.items.find((i) => i.id === params.itemId)
    if (item) {
      item.quantity = quantity
      item.lineTotal = usd(round(quantity * item.product.price.amount))
      recomputeCart(cart, cart.promo)
    }
    return HttpResponse.json(cart)
  }),

  http.delete(url('/cart/items/:itemId'), ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const cart = cartFor(user.id)
    cart.items = cart.items.filter((i) => i.id !== params.itemId)
    recomputeCart(cart, cart.promo)
    return HttpResponse.json(cart)
  }),

  http.post(url('/promo/validate'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const cart = cartFor(user.id)
    const { code } = (await request.json()) as { code: string }
    const promo = promos[code.toUpperCase()] ?? { code, valid: false, message: 'Промокод неверный' }
    recomputeCart(cart, promo.valid ? promo : cart.promo)
    return HttpResponse.json(promo)
  }),

  // ------------------------------------------------------------ orders

  http.get(url('/orders'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    sweep()
    return HttpResponse.json(db.orders.filter((o) => o.buyerId === user.id).map(projectOrder))
  }),

  http.post(url('/orders'), async ({ request }) => {
    const buyer = currentUser(request)
    if (!buyer) return unauthorized()
    const body = (await request.json()) as CheckoutRequest

    let lines: { product: ProductDetail; quantity: number }[]
    if (body.productId) {
      const product = products.find((p) => p.id === body.productId)
      if (!product) return notFound('Товар не найден')
      lines = [{ product, quantity: Math.max(1, body.quantity ?? 1) }]
    } else {
      const cart = cartFor(buyer.id)
      if (cart.items.length === 0) return badRequest('Корзина пуста')
      lines = cart.items.flatMap((ci) => {
        const product = products.find((p) => p.id === ci.product.id)
        return product ? [{ product, quantity: ci.quantity }] : []
      })
      if (!lines.length) return badRequest('Корзина пуста')
    }

    const own = lines.find((l) => l.product.sellerId === buyer.id)
    if (own) return badRequest('Нельзя купить собственный товар', { productId: own.product.title })

    const short = lines.find((l) => l.product.status !== 'in_stock' || (l.product.stock ?? 0) < l.quantity)
    if (short) {
      return badRequest(`Товара «${short.product.title}» недостаточно в наличии`, {
        quantity: `Доступно ${short.product.stock ?? 0} шт.`,
      })
    }

    const grandSubtotal = round(lines.reduce((s, l) => s + l.product.price.amount * l.quantity, 0))
    const promo = body.promoCode ? promos[body.promoCode.toUpperCase()] : undefined
    const grandDiscount = promo?.valid
      ? round(Math.max(0, promo.discountType === 'percent'
          ? grandSubtotal * ((promo.discountValue ?? 0) / 100)
          : (promo.discountValue ?? 0)))
      : 0
    const grandTotal = round(Math.max(0, grandSubtotal - grandDiscount))

    const paysFromBalance = (body.paymentMethod ?? 'balance') === 'balance'
    const funds = buyer.balance?.amount ?? 0
    if (paysFromBalance && funds < grandTotal) {
      return badRequest('Недостаточно средств на балансе', {
        balance: `Не хватает $${round(grandTotal - funds).toFixed(2)} — пополните баланс.`,
      })
    }

    const bySeller = new Map<string, typeof lines>()
    for (const l of lines) {
      const key = l.product.sellerId
      bySeller.set(key, [...(bySeller.get(key) ?? []), l])
    }

    const created: Order[] = []
    for (const [sellerId, sellerLines] of bySeller) {
      const subtotal = round(sellerLines.reduce((s, l) => s + l.product.price.amount * l.quantity, 0))
      const discount = grandDiscount > 0 && grandSubtotal > 0
        ? round(grandDiscount * (subtotal / grandSubtotal))
        : 0
      const total = round(Math.max(0, subtotal - discount))
      const auto = sellerLines.every((l) => l.product.deliveryMode === 'auto')
      const sellerProfile = sellers.find((s) => s.id === sellerId)

      const order: Order = {
        id: `o_${uid()}`,
        orderNo: `D${Math.random().toString(36).slice(2, 6).toUpperCase()}P${Math.floor(Math.random() * 90 + 10)}`,
        status: auto ? 'delivered' : 'delivering',
        items: sellerLines.map((l) => itemFor(l.product.id, l.quantity, false)),
        seller: sellerProfile,
        sellerId,
        buyer: { id: buyer.id, nickname: buyer.nickname, avatarUrl: buyer.avatarUrl, rating: buyer.rating, online: true },
        buyerId: buyer.id,
        deliveryMode: auto ? 'auto' : 'manual',
        subtotal: usd(subtotal),
        discount: usd(discount),
        total: usd(total),
        promoCode: discount > 0 ? body.promoCode : undefined,
        createdAt: now(),
        timeline: [{ status: 'created', at: now() }, { status: 'paid', at: now() }],
      }

      const chat = ensureSellerChat(buyer, sellerId, order)
      order.chatId = chat.id

      if (auto) {
        const files: DeliveredFile[] = []
        const payloads: string[] = []
        const warrantyHours = Math.max(...sellerLines.map((l) => l.product.warrantyHours ?? 24))
        sellerLines.forEach((l, i) => {
          const taken = takeStock(l.product.id, l.quantity)
          const linePayloads: string[] = []
          for (const item of taken) {
            if (item.type === 'line' && item.content) linePayloads.push(item.content)
            else if (item.type === 'file') {
              files.push({
                id: `df_${uid()}`, name: item.fileName ?? 'Архив.zip', url: item.url, sizeBytes: item.sizeBytes,
                warrantyStatus: 'active', warrantyStartsAt: now(), warrantyEndsAt: hoursFromNow(warrantyHours),
              })
            }
          }
          if (linePayloads.length && order.items[i]) order.items[i]!.deliveredPayload = linePayloads.join('\n')
          payloads.push(...linePayloads)
          l.product.stock = Math.max(0, (l.product.stock ?? 0) - l.quantity)
          l.product.soldCount = (l.product.soldCount ?? 0) + l.quantity
          if (l.product.stock === 0 && l.product.status === 'in_stock') l.product.status = 'out_of_stock'
        })
        order.deliveredAt = now()
        order.deliveredQuantity = sellerLines.reduce((s, l) => s + l.quantity, 0)
        order.warrantyEndsAt = hoursFromNow(warrantyHours)
        if (files.length) order.deliveredFiles = files
        order.timeline!.push({ status: 'delivered', at: now(), note: 'Автоматическая выдача' })

        pushMessage(chat.id, { chatId: chat.id, author: 'seller', text: 'Спасибо за покупку! Ваш товар ниже:' })
        pushMessage(chat.id, {
          chatId: chat.id,
          author: 'seller',
          productPayload: payloads.length ? payloads.join('\n') : order.items.map((i) => i.deliveredPayload).join('\n'),
        })
        touchChat(chat, 'seller', 'Ваш товар выдан')
        notify(buyer.id, {
          type: 'order', title: 'Заказ оплачен и выдан',
          body: `Заказ ${order.orderNo} выполнен. Товар доступен в чате.`, link: `/orders/${order.id}`,
        })
      } else {
        const deliveryHours = Math.max(...sellerLines.map((l) => l.product.deliveryTimeHours ?? 12))
        order.deliverBy = hoursFromNow(deliveryHours)
        order.timeline!.push({ status: 'delivering', at: now(), note: 'Ожидает выдачи продавцом' })

        pushMessage(chat.id, {
          chatId: chat.id, author: 'system',
          text: `Заказ ${order.orderNo} оплачен. Продавец выдаст товар в течение ${formatDuration(deliveryHours)}.`,
        })
        touchChat(chat, 'buyer', `Новый заказ ${order.orderNo}`)
        notify(buyer.id, {
          type: 'order', title: 'Заказ оплачен',
          body: `Заказ ${order.orderNo} ожидает выдачи продавцом.`, link: `/orders/${order.id}`,
        })
        notify(sellerId, {
          type: 'order', title: 'Новый заказ на выдачу',
          body: `Заказ ${order.orderNo} оплачен: ${order.items.map((i) => `${i.quantity} шт. «${i.title}»`).join(', ')}.`,
          link: `/sell/orders/active?order=${order.id}`,
        })
      }

      db.orders.unshift(order)
      created.push(order)
      if (paysFromBalance) {
        creditBalance(buyer, -total, 'purchase', `Покупка: ${order.items[0]?.title ?? 'Заказ'}`)
      }
    }

    if (!body.productId) resetCart(buyer.id)
    return HttpResponse.json(created[0], { status: 201 })
  }),

  http.get(url('/orders/:id'), ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    sweep()
    const order = db.orders.find((o) => o.id === params.id && o.buyerId === user.id)
    return order ? HttpResponse.json(projectOrder(order)) : notFound('Заказ не найден')
  }),

  http.post(url('/orders/:id/confirm'), ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const order = db.orders.find((o) => o.id === params.id && o.buyerId === user.id)
    if (!order) return notFound('Заказ не найден')
    if (order.status !== 'delivered') return badRequest('Подтвердить можно только доставленный заказ')
    completeOrder(order, 'Покупатель подтвердил получение')
    logAction(order.id, 'Покупатель подтвердил получение заказа')
    return HttpResponse.json(projectOrder(order))
  }),

  http.post(url('/orders/:id/dispute'), async ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const order = db.orders.find((o) => o.id === params.id && o.buyerId === user.id)
    if (!order) return notFound('Заказ не найден')
    if (!['delivered', 'delivering'].includes(order.status)) return badRequest('По этому заказу нельзя открыть спор')
    const { reason } = (await request.json()) as DisputeOrderRequest
    order.status = 'disputed'
    order.disputeReason = reason
    order.timeline = [...(order.timeline ?? []), { status: 'disputed', at: now(), note: reason }]
    logAction(order.id, 'Открыт спор покупателем', reason)

    const chat: MockChat = {
      id: `chat_${uid()}`, kind: 'dispute', buyerId: user.id, sellerId: order.sellerId,
      title: 'Спор по заказу', avatarUrl: order.seller?.avatarUrl,
      sellerTitle: 'Спор по заказу', sellerAvatarUrl: user.avatarUrl,
      lastMessage: reason, unread: 0, unreadForSeller: 1,
      orderNo: order.orderNo, orderId: order.id, updatedAt: now(),
    }
    db.chatSummaries.unshift(chat)
    pushMessage(chat.id, { chatId: chat.id, author: 'system', text: `Открыт спор по заказу №${order.orderNo}.` })
    pushMessage(chat.id, { chatId: chat.id, author: 'buyer', text: reason })
    if (order.sellerId) {
      notify(order.sellerId, {
        type: 'order', title: 'Открыт спор по заказу',
        body: `Заказ ${order.orderNo}: ${reason}`, link: `/sell/orders/active?order=${order.id}`,
      })
    }
    return HttpResponse.json(projectOrder(order))
  }),

  // ------------------------------------------------------------ chat

  http.get(url('/chats'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    return HttpResponse.json(visibleChats(user).map((c) => projectChat(user, c)))
  }),

  http.get(url('/chats/:id/messages'), ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const chat = accessibleChat(user, params.id as string)
    if (!chat) return notFound('Чат не найден')
    if (user.role === 'admin') chat.unreadForAdmin = 0
    else if (isSellerSide(user, chat)) chat.unreadForSeller = 0
    else chat.unread = 0
    const list = db.chatMessages.get(chat.id) ?? []
    return HttpResponse.json(list.map((m) => projectMessage(user, chat, m)))
  }),

  http.post(url('/chats/:id/messages'), async ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const chat = accessibleChat(user, params.id as string)
    if (!chat) return notFound('Чат не найден')
    const body = (await request.json()) as { text?: string; imageUploadId?: string }
    const author = ownSide(user, chat)
    const message: ChatMessage = {
      id: `m_${uid()}`,
      chatId: chat.id,
      author,
      text: body.text,
      imageUrl: resolveUpload(body.imageUploadId),
      createdAt: now(),
    }
    const list = db.chatMessages.get(chat.id) ?? []
    list.push(message)
    db.chatMessages.set(chat.id, list)
    touchChat(chat, author, body.text || '📎 Вложение')
    return HttpResponse.json({ ...message, author: 'me' }, { status: 201 })
  }),

  http.get(url('/support/chat/messages'), ({ request }) => {
    if (!currentUser(request)) return unauthorized()
    return HttpResponse.json(db.supportMessages)
  }),

  http.post(url('/support/chat/messages'), async ({ request }) => {
    if (!currentUser(request)) return unauthorized()
    const body = (await request.json()) as { text?: string; imageUploadId?: string }
    const message = {
      id: `sm_${Date.now()}`,
      author: 'me' as const,
      text: body.text,
      imageUrl: resolveUpload(body.imageUploadId),
      createdAt: now(),
    }
    db.supportMessages.push(message)
    // Auto reply from support to simulate two way sync
    db.supportMessages.push({
      id: `sm_${Date.now() + 1}`,
      author: 'support',
      text: 'Спасибо за обращение! Оператор скоро ответит.',
      createdAt: now(),
    })
    return HttpResponse.json(message, { status: 201 })
  }),

  http.post(url('/support/review'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const body = (await request.json()) as ReviewInput
    return HttpResponse.json(
      {
        id: `sr_${Date.now()}`,
        author: { id: user.id, nickname: user.nickname, avatarUrl: user.avatarUrl, rating: 5 },
        rating: body.rating,
        text: body.text,
        createdAt: now(),
      },
      { status: 201 },
    )
  }),

  http.post(url('/uploads'), async ({ request }) => {
    const id = `up_${uid()}`
    try {
      const form = await request.formData()
      const file = form.get('file')
      if (file && typeof file !== 'string') {
        const bytes = new Uint8Array(await file.arrayBuffer())
        const mimeType = file.type || 'application/octet-stream'
        const name = file.name || 'file'
        db.uploads.set(id, `data:${mimeType};base64,${bytesToBase64(bytes)}`)
        db.uploadMeta.set(id, { name, size: bytes.byteLength, mimeType })
        if (/\.txt$/i.test(name) || mimeType.startsWith('text/')) {
          db.uploadText.set(id, new TextDecoder().decode(bytes))
        }
        return HttpResponse.json({ id, url: db.uploads.get(id)!, mimeType }, { status: 201 })
      }
    } catch {
      /* fall through to placeholder */
    }
    return HttpResponse.json({ id, url: '/img/placeholder-upload.png', mimeType: 'image/png' }, { status: 201 })
  }),

  // ------------------------------------------------------------ notifications

  http.get(url('/notifications'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    sweep()
    const mine = db.notifications.filter((n) => n.userId === user.id)
    return HttpResponse.json(mine.map(({ userId: _u, ...n }) => n))
  }),

  http.post(url('/notifications/:id/read'), ({ params, request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const n = db.notifications.find((x) => x.id === params.id && x.userId === user.id)
    if (n) n.read = true
    return new HttpResponse(null, { status: 204 })
  }),

  // ------------------------------------------------------------ account

  http.patch(url('/me'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const body = (await request.json()) as UpdateProfile
    if (body.nickname) user.nickname = body.nickname
    if (body.email) user.email = body.email
    if (body.avatarUploadId) user.avatarUrl = `/uploads/${body.avatarUploadId}`
    return HttpResponse.json(user)
  }),

  http.post(url('/me/password'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const stored = findUserById(user.id)
    if (!stored) return notFound('Аккаунт не найден')
    const body = (await request.json()) as { currentPassword?: string; newPassword?: string }
    const current = body.currentPassword ?? ''
    const next = body.newPassword ?? ''
    if (stored.password !== current) {
      return badRequest('Неверный текущий пароль', { currentPassword: 'Неверный текущий пароль' })
    }
    if (next.length < 8) {
      return badRequest('Минимум 8 символов', { newPassword: 'Минимум 8 символов' })
    }
    if (next === current) {
      return badRequest('Новый пароль совпадает с текущим', { newPassword: 'Новый пароль должен отличаться от текущего' })
    }
    stored.password = next
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(url('/me/2fa'), ({ request }) => {
    if (!currentUser(request)) return unauthorized()
    return HttpResponse.json({
      secret: 'JBSWY3DPEHPK3PXP',
      otpauthUrl: 'otpauth://totp/SocNet:buyer@socnet.dev?secret=JBSWY3DPEHPK3PXP&issuer=SocNet',
    })
  }),

  http.post(url('/me/2fa'), () => new HttpResponse(null, { status: 204 })),

  // ------------------------------------------------------------ balance

  http.get(url('/me/transactions'), ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const mine = db.transactions.filter((t) => t.userId === user.id)
    return HttpResponse.json(mine.map(({ userId: _u, ...t }) => t))
  }),

  http.post(url('/me/balance/topup'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const { amount } = (await request.json()) as { amount?: number }
    const amt = round(Number(amount) || 0)
    if (amt <= 0) {
      return HttpResponse.json({ message: 'Введите корректную сумму', fields: { amount: 'Введите корректную сумму' } }, { status: 400 })
    }
    creditBalance(user, amt, 'topup', 'Пополнение баланса')
    return HttpResponse.json(projectUser(user))
  }),

  http.post(url('/me/balance/promo'), async ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()
    const { code } = (await request.json()) as { code?: string }
    const key = (code ?? '').trim().toUpperCase()
    const value = balancePromos[key]
    if (!value) {
      return HttpResponse.json({ valid: false, message: 'Промокод неверный или истёк' })
    }
    creditBalance(user, value, 'promo', `Промокод ${key}`)
    return HttpResponse.json({ valid: true, message: `На баланс зачислено $${value}`, amount: usd(value), balance: user.balance })
  }),

  // ============================================================ seller cabinet

  http.get(url('/seller/categories'), ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    sweep()
    const mine = products.filter((p) => p.sellerId === seller.id)
    const tree = categories
      .map((c) => {
        const inCategory = mine.filter((p) => p.category === c.slug)
        return {
          ...c,
          productCount: inCategory.length,
          children: (c.children ?? [])
            .map((child) => ({ ...child, productCount: inCategory.filter((p) => p.subcategory === child.slug).length }))
            .filter((child) => child.productCount > 0),
        }
      })
      .filter((c) => c.productCount > 0)
    return HttpResponse.json(tree)
  }),

  http.get(url('/seller/products'), ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    sweep()
    const q = new URL(request.url).searchParams
    const page = Number(q.get('page') ?? 1)
    const pageSize = Number(q.get('pageSize') ?? 20)

    let list = products.filter((p) => p.sellerId === seller.id)
    const category = q.get('category')
    if (category) list = list.filter((p) => p.category === category)
    const subcategory = q.get('subcategory')
    if (subcategory) list = list.filter((p) => p.subcategory === subcategory)
    const status = q.get('status')
    if (status) list = list.filter((p) => p.status === status)
    const term = q.get('q')?.toLowerCase()
    if (term) list = list.filter((p) => p.title.toLowerCase().includes(term))

    const items = list.map(toListItem)
    const start = (page - 1) * pageSize
    const body: ProductPage = {
      items: items.slice(start, start + pageSize),
      pagination: { page, pageSize, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / pageSize)) },
    }
    return HttpResponse.json(body)
  }),

  http.post(url('/seller/products'), async ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const body = (await request.json()) as SellerProductInput

    const parent = categories.find((c) => c.id === body.categoryId)
    const child = parent?.children?.find((c) => c.id === body.subcategoryId)
    const fields: Record<string, string> = {}
    if (!body.title?.trim()) fields.title = 'Введите название товара'
    if (!parent) fields.categoryId = 'Выберите категорию товара'
    if (!child) fields.subcategoryId = 'Выберите подкатегорию товара'

    const rules = rulesFor(parent?.slug, child?.slug)
    if (!body.warrantyHours || body.warrantyHours < rules.minWarrantyHours) {
      fields.warrantyHours = `Минимальное время гарантии: ${formatDuration(rules.minWarrantyHours)}`
    }
    if (!body.sellerPrice || body.sellerPrice <= 0) fields.sellerPrice = 'Укажите вашу цену'
    if (body.deliveryMode === 'manual') {
      if (!body.deliveryTimeHours || body.deliveryTimeHours > rules.maxDeliveryHours) {
        fields.deliveryTimeHours = `Максимальное время выдачи: ${formatDuration(rules.maxDeliveryHours)}`
      }
      if (!body.quantity || body.quantity < rules.minQuantity) {
        fields.quantity = `Минимальное кол-во товара для продажи: ${rules.minQuantity} шт.`
      }
    }
    if (Object.keys(fields).length) return badRequest('Проверьте правильность данных', fields)

    const shopPrice = toShopPrice(body.sellerPrice, rules.commissionPercent)
    const stock = body.deliveryMode === 'manual' ? (body.quantity ?? 0) : 0
    const product: ProductDetail = {
      id: `p_${uid()}`,
      title: body.title.trim(),
      description: body.description?.trim(),
      price: usd(shopPrice),
      sellerPrice: usd(round(body.sellerPrice)),
      commissionPercent: rules.commissionPercent,
      iconUrl: parent!.iconUrl,
      category: parent!.slug,
      subcategory: child!.slug,
      sellerId: seller.id,
      sellerName: seller.nickname,
      stock,
      soldCount: 0,
      status: 'on_moderation',
      gallery: [],
      minOrder: 1,
      defectRate: 0,
      format: 'Login:Pass:Email',
      deliveryMode: body.deliveryMode,
      deliveryMethod: body.deliveryMode === 'auto' ? 'Автовыдача' : 'Ручная выдача',
      warrantyHours: body.warrantyHours,
      warranty: formatDuration(body.warrantyHours),
      deliveryTimeHours: body.deliveryTimeHours,
      deliveryTime: body.deliveryTimeHours ? formatDuration(body.deliveryTimeHours) : 'Моментально',
    }
    products.unshift(product)
    db.moderationSubmittedAt[product.id] = now()
    notify(seller.id, {
      type: 'system', title: 'Товар отправлен на модерацию',
      body: `«${product.title}» проверяется модератором.`,
      link: `/sell/products?category=${product.category}&subcategory=${product.subcategory}`,
    })
    return HttpResponse.json(product, { status: 201 })
  }),

  http.post(url('/seller/products/bulk-delete'), async ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const { ids } = (await request.json()) as { ids: string[] }
    for (const id of ids) {
      const i = products.findIndex((p) => p.id === id && p.sellerId === seller.id)
      if (i >= 0) {
        products.splice(i, 1)
        db.stock.delete(id)
        db.promotions = db.promotions.filter((pr) => pr.productId !== id)
      }
    }
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(url('/seller/products/:id'), ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const p = products.find((x) => x.id === params.id && x.sellerId === seller.id)
    return p ? HttpResponse.json(p) : notFound('Товар не найден')
  }),

  http.patch(url('/seller/products/:id'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const p = products.find((x) => x.id === params.id && x.sellerId === seller.id)
    if (!p) return notFound('Товар не найден')
    const body = (await request.json()) as Partial<SellerProductInput>
    const err = applyProductPatch(p, body)
    if (err) return err
    return HttpResponse.json(p)
  }),

  http.delete(url('/seller/products/:id'), ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const i = products.findIndex((p) => p.id === params.id && p.sellerId === seller.id)
    if (i < 0) return notFound('Товар не найден')
    products.splice(i, 1)
    db.stock.delete(params.id as string)
    db.promotions = db.promotions.filter((pr) => pr.productId !== params.id)
    return new HttpResponse(null, { status: 204 })
  }),

  // ------------------------------------------------------------ stock

  http.get(url('/seller/products/:id/stock'), ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const product = products.find((p) => p.id === params.id && p.sellerId === seller.id)
    if (!product) return notFound('Товар не найден')
    const q = new URL(request.url).searchParams
    const type = q.get('type')
    const page = Number(q.get('page') ?? 1)
    const pageSize = Number(q.get('pageSize') ?? 50)
    let items = (db.stock.get(product.id) ?? []).filter((i) => !i.sold)
    if (type) items = items.filter((i) => i.type === type)
    const start = (page - 1) * pageSize
    return HttpResponse.json({
      items: items.slice(start, start + pageSize),
      pagination: { page, pageSize, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / pageSize)) },
    })
  }),

  http.post(url('/seller/products/:id/stock'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const product = products.find((p) => p.id === params.id && p.sellerId === seller.id)
    if (!product) return notFound('Товар не найден')
    const body = (await request.json()) as StockUploadRequest
    const list = db.stock.get(product.id) ?? []

    const addLines = (lines: string[]) => {
      for (const content of lines.map((l) => l.trim()).filter(Boolean)) {
        list.push({ id: `st_${uid()}`, type: 'line', content, sold: false, createdAt: now() })
      }
    }

    if (body.mode === 'lines') {
      if (!body.lines?.length) return badRequest('Введите хотя бы одну строку товара')
      addLines(body.lines)
    } else if (body.mode === 'files') {
      if (!body.uploadIds?.length) return badRequest('Выберите файлы для загрузки')
      // Each file is one sellable unit
      for (const id of body.uploadIds) {
        const meta = db.uploadMeta.get(id)
        list.push({
          id: `st_${uid()}`, type: 'file', fileName: meta?.name ?? 'Архив.zip',
          url: db.uploads.get(id) ?? `/uploads/${id}`, sizeBytes: meta?.size, sold: false, createdAt: now(),
        })
      }
    } else {
      if (!body.textFileUploadId) return badRequest('Выберите файл загрузки')
      const text = db.uploadText.get(body.textFileUploadId) ?? ''
      const lines = text.split(/\r?\n/)
      if (!lines.some((l) => l.trim())) return badRequest('Файл пуст')
      addLines(lines)
    }

    db.stock.set(product.id, list)
    const available = list.filter((i) => !i.sold)
    // Uploaded goods are what an auto listing actually sells
    if (product.deliveryMode === 'auto') {
      product.stock = available.length
      if (available.length > 0 && product.status === 'out_of_stock') product.status = 'in_stock'
    }
    return HttpResponse.json({
      items: available,
      pagination: { page: 1, pageSize: available.length || 1, total: available.length, totalPages: 1 },
    }, { status: 201 })
  }),

  http.delete(url('/seller/products/:id/stock'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const product = products.find((p) => p.id === params.id && p.sellerId === seller.id)
    if (!product) return notFound('Товар не найден')
    const { ids } = (await request.json()) as { ids: string[] }
    const list = (db.stock.get(product.id) ?? []).filter((i) => !ids.includes(i.id))
    db.stock.set(product.id, list)
    const available = list.filter((i) => !i.sold)
    if (product.deliveryMode === 'auto') {
      product.stock = available.length
      if (!available.length && product.status === 'in_stock') product.status = 'out_of_stock'
    }
    return HttpResponse.json({
      items: available,
      pagination: { page: 1, pageSize: available.length || 1, total: available.length, totalPages: 1 },
    })
  }),

  http.post(url('/seller/products/:id/stock/export'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const product = products.find((p) => p.id === params.id && p.sellerId === seller.id)
    if (!product) return notFound('Товар не найден')
    const body = (await request.json()) as StockExportRequest
    const list = db.stock.get(product.id) ?? []
    const exported = list.filter((i) => body.ids.includes(i.id))
    if (!exported.length) return badRequest('Выберите товар для выгрузки')
    if (body.deleteAfter) {
      const rest = list.filter((i) => !body.ids.includes(i.id))
      db.stock.set(product.id, rest)
      const available = rest.filter((i) => !i.sold)
      if (product.deliveryMode === 'auto') {
        product.stock = available.length
        if (!available.length && product.status === 'in_stock') product.status = 'out_of_stock'
      }
    }
    return HttpResponse.json({ items: exported, deleted: !!body.deleteAfter })
  }),

  // ------------------------------------------------------------ seller orders

  http.get(url('/seller/orders'), ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    sweep()
    const scope = new URL(request.url).searchParams.get('scope')
    const wanted = scope === 'completed' ? DONE_STATUSES : scope === 'active' ? ACTIVE_STATUSES : null
    const list = db.orders
      .filter((o) => o.sellerId === seller.id && (!wanted || wanted.includes(o.status)))
      .map(projectOrder)
    return HttpResponse.json(list)
  }),

  http.get(url('/seller/orders/:id'), ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    sweep()
    const o = db.orders.find((x) => x.id === params.id && x.sellerId === seller.id)
    return o ? HttpResponse.json(projectOrder(o)) : notFound('Заказ не найден')
  }),

  http.post(url('/seller/orders/:id/deliver'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const order = db.orders.find((x) => x.id === params.id && x.sellerId === seller.id)
    if (!order) return notFound('Заказ не найден')
    if (order.status !== 'delivering') return badRequest('Этот заказ уже нельзя доставить')
    const body = (await request.json()) as DeliverOrderRequest

    const ordered = order.items.reduce((s, i) => s + i.quantity, 0)
    const quantity = Math.floor(Number(body.quantity) || 0)
    if (quantity < 1) return badRequest('Укажите количество товара для доставки', { quantity: 'Минимум 1 шт.' })
    if (quantity > ordered) {
      return badRequest('Количество больше заказанного', { quantity: `Максимум ${ordered} шт.` })
    }

    const product = products.find((p) => p.id === order.items[0]?.productId)
    const warrantyHours = product?.warrantyHours ?? 24
    order.status = 'delivered'
    order.deliveredAt = now()
    order.deliveredQuantity = quantity
    order.warrantyEndsAt = hoursFromNow(warrantyHours)
    order.timeline = [...(order.timeline ?? []), { status: 'delivered', at: now(), note: `Товар выдан (${quantity} шт.)` }]

    if (body.uploadIds?.length) {
      order.deliveredFiles = body.uploadIds.map((id) => {
        const meta = db.uploadMeta.get(id)
        return {
          id: `df_${uid()}`, name: meta?.name ?? 'Архив.zip', url: db.uploads.get(id) ?? `/uploads/${id}`,
          sizeBytes: meta?.size, warrantyStatus: 'active' as const,
          warrantyStartsAt: now(), warrantyEndsAt: hoursFromNow(warrantyHours),
        }
      })
    }
    const payload = body.lines?.filter((l) => l.trim()).join('\n')
    if (payload && order.items[0]) order.items[0].deliveredPayload = payload

    if (order.chatId) {
      const chat = db.chatSummaries.find((c) => c.id === order.chatId)
      if (chat) {
        pushMessage(chat.id, { chatId: chat.id, author: 'seller', text: `Заказ ${order.orderNo} выдан (${quantity} шт.). Спасибо за покупку!` })
        if (payload) pushMessage(chat.id, { chatId: chat.id, author: 'seller', productPayload: payload })
        if (order.deliveredFiles?.length) {
          pushMessage(chat.id, { chatId: chat.id, author: 'seller', text: `Файлы заказа: ${order.deliveredFiles.map((f) => f.name).join(', ')}` })
        }
        touchChat(chat, 'seller', 'Ваш товар выдан')
      }
    }
    logAction(order.id, `Заказ доставлен (${quantity} шт.)`)
    notify(order.buyerId!, {
      type: 'order', title: 'Заказ доставлен',
      body: `Продавец выдал заказ ${order.orderNo}. Гарантия действует ${formatDuration(warrantyHours)}.`,
      link: `/orders/${order.id}`,
    })
    return HttpResponse.json(projectOrder(order))
  }),

  /** "Отмена заказа": reason is mandatory and the buyer is made whole. */
  http.post(url('/seller/orders/:id/cancel'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const order = db.orders.find((x) => x.id === params.id && x.sellerId === seller.id)
    if (!order) return notFound('Заказ не найден')
    if (!['delivering', 'created', 'paid'].includes(order.status)) return badRequest('Этот заказ уже нельзя отменить')
    const { reason } = (await request.json()) as CancelOrderRequest
    if (!reason?.trim()) return badRequest('Введите причину отмены заказа', { reason: 'Введите причину отмены заказа' })

    order.status = 'cancelled'
    order.cancelReason = reason.trim()
    order.timeline = [...(order.timeline ?? []), { status: 'cancelled', at: now(), note: reason.trim() }]

    const buyer = order.buyerId ? findUserById(order.buyerId)?.user : undefined
    if (buyer) creditBalance(buyer, order.total.amount, 'refund', `Возврат за отменённый заказ ${order.orderNo}`)
    if (order.chatId) {
      const chat = db.chatSummaries.find((c) => c.id === order.chatId)
      if (chat) {
        pushMessage(chat.id, { chatId: chat.id, author: 'system', text: `Заказ ${order.orderNo} отменён продавцом. Причина: ${reason.trim()}. Средства возвращены на баланс.` })
        touchChat(chat, 'seller', 'Заказ отменён')
      }
    }
    logAction(order.id, 'Заказ отменён продавцом', reason.trim())
    notify(order.buyerId!, {
      type: 'order', title: 'Заказ отменён продавцом',
      body: `Заказ ${order.orderNo}: ${reason.trim()}. $${order.total.amount.toFixed(2)} возвращены на баланс.`,
      link: `/orders/${order.id}`,
    })
    return HttpResponse.json(projectOrder(order))
  }),

  http.post(url('/seller/orders/:id/refund'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const order = db.orders.find((x) => x.id === params.id && x.sellerId === seller.id)
    if (!order) return notFound('Заказ не найден')
    if (!['disputed', 'delivered'].includes(order.status)) return badRequest('По этому заказу нельзя оформить возврат')
    const body = (await request.json()) as RefundOrderRequest

    const amount = body.full ? order.total.amount : round(Number(body.amount) || 0)
    if (amount <= 0) return badRequest('Укажите сумму возврата', { amount: 'Укажите сумму возврата' })
    if (amount > order.total.amount) {
      return badRequest('Сумма больше суммы заказа', { amount: `Максимум $${order.total.amount.toFixed(2)}` })
    }

    const full = amount >= order.total.amount
    order.status = 'refunded'
    order.refund = { amount: usd(amount), full, at: now() }
    order.timeline = [...(order.timeline ?? []), { status: 'refunded', at: now(), note: full ? 'Полный возврат средств покупателю' : `Частичный возврат $${amount.toFixed(2)}` }]

    const buyer = order.buyerId ? findUserById(order.buyerId)?.user : undefined
    if (buyer) creditBalance(buyer, amount, 'refund', `Возврат по заказу ${order.orderNo}`)
    // Escrow covers the refund, the seller keeps their share of what is left
    const kept = round(order.total.amount - amount)
    if (kept > 0) creditBalance(seller, toSellerPrice(kept, commissionFor(order)), 'sale', `Продажа (после возврата): ${order.items[0]?.title ?? 'Заказ'}`)

    if (order.chatId) {
      const chat = db.chatSummaries.find((c) => c.id === order.chatId)
      if (chat) {
        pushMessage(chat.id, { chatId: chat.id, author: 'system', text: `Продавец вернул $${amount.toFixed(2)} по заказу ${order.orderNo}.` })
        touchChat(chat, 'seller', 'Оформлен возврат средств')
      }
    }
    logAction(order.id, `${full ? 'Полный' : 'Частичный'} возврат средств покупателю ($${amount.toFixed(2)})`)
    notify(order.buyerId!, {
      type: 'order', title: full ? 'Оформлен полный возврат' : 'Оформлен частичный возврат',
      body: `По заказу ${order.orderNo} возвращено $${amount.toFixed(2)}.`, link: `/orders/${order.id}`,
    })
    return HttpResponse.json(projectOrder(order))
  }),

  http.get(url('/seller/orders/:id/log'), ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const order = db.orders.find((x) => x.id === params.id && x.sellerId === seller.id)
    if (!order) return notFound('Заказ не найден')
    return HttpResponse.json(db.actionLogs[order.id] ?? [])
  }),

  // ------------------------------------------------------------ promotions

  http.get(url('/seller/promotions/offers'), ({ request }) => {
    if (!currentSeller(request)) return forbidden()
    return HttpResponse.json(promotionOffers)
  }),

  http.get(url('/seller/promotions'), ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const mine = new Set(products.filter((p) => p.sellerId === seller.id).map((p) => p.id))
    return HttpResponse.json(
      db.promotions.filter((p) => mine.has(p.productId)).map((p) => ({ ...p, status: promotionStatus(p.expiresAt) })),
    )
  }),

  http.post(url('/seller/promotions'), async ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const body = (await request.json()) as { productId: string; kind: ActivePromotion['kind']; days: number }
    const product = products.find((p) => p.id === body.productId && p.sellerId === seller.id)
    if (!product) return notFound('Товар не найден')
    const offer = promotionOffers.find((o) => o.kind === body.kind)
    const price = offer?.prices.find((p) => p.days === body.days)
    if (!offer || !price) return badRequest('Услуга недоступна')
    if ((seller.balance?.amount ?? 0) < price.price.amount) {
      return badRequest('Недостаточно средств на балансе', { balance: 'Пополните баланс' })
    }
    const existing = db.promotions.find((p) => p.productId === product.id && p.kind === body.kind && new Date(p.expiresAt).getTime() > Date.now())
    if (existing) return badRequest('Эта привилегия уже активна для товара')

    creditBalance(seller, -price.price.amount, 'promotion', `Привилегия: ${offer.title} (${body.days} дн.)`)
    const promotion: ActivePromotion = {
      id: `pr_${uid()}`, kind: body.kind, title: offer.title,
      productId: product.id, productTitle: product.title, productIconUrl: product.iconUrl,
      startedAt: now(), expiresAt: daysFromNow(body.days), status: 'active',
    }
    promotion.status = promotionStatus(promotion.expiresAt)
    db.promotions.unshift(promotion)
    return HttpResponse.json(promotion, { status: 201 })
  }),

  http.post(url('/seller/promotions/:id/extend'), async ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const promotion = db.promotions.find((p) => p.id === params.id)
    if (!promotion) return notFound('Привилегия не найдена')
    const product = products.find((p) => p.id === promotion.productId && p.sellerId === seller.id)
    if (!product) return forbidden()
    const { days } = (await request.json()) as { days: number }
    const offer = promotionOffers.find((o) => o.kind === promotion.kind)
    const price = offer?.prices.find((p) => p.days === days)
    if (!price) return badRequest('Срок продления недоступен')
    if ((seller.balance?.amount ?? 0) < price.price.amount) {
      return badRequest('Недостаточно средств на балансе', { balance: 'Пополните баланс' })
    }
    creditBalance(seller, -price.price.amount, 'promotion', `Продление: ${promotion.title} (${days} дн.)`)
    const from = Math.max(Date.now(), new Date(promotion.expiresAt).getTime())
    promotion.expiresAt = new Date(from + days * 86_400_000).toISOString()
    promotion.status = promotionStatus(promotion.expiresAt)
    return HttpResponse.json(promotion)
  }),

  // ------------------------------------------------------------ payouts

  http.get(url('/seller/payout-methods'), ({ request }) => {
    if (!currentSeller(request)) return forbidden()
    return HttpResponse.json(db.payoutMethods)
  }),

  http.post(url('/seller/payout-methods'), async ({ request }) => {
    if (!currentSeller(request)) return forbidden()
    const body = (await request.json()) as PayoutMethodInput
    if (!body.details?.trim()) return badRequest('Введите реквизиты', { details: 'Введите реквизиты' })
    const method = {
      id: `pm_${uid()}`,
      type: body.type,
      label: body.label?.trim() || defaultMethodLabel(body.type),
      details: body.details.trim(),
      isDefault: body.isDefault ?? db.payoutMethods.length === 0,
      createdAt: now(),
    }
    if (method.isDefault) db.payoutMethods.forEach((m) => (m.isDefault = false))
    db.payoutMethods.push(method)
    return HttpResponse.json(method, { status: 201 })
  }),

  http.patch(url('/seller/payout-methods/:id'), async ({ params, request }) => {
    if (!currentSeller(request)) return forbidden()
    const method = db.payoutMethods.find((m) => m.id === params.id)
    if (!method) return notFound('Реквизиты не найдены')
    const body = (await request.json()) as Partial<PayoutMethodInput>
    if (body.type) method.type = body.type
    if (body.label !== undefined) method.label = body.label.trim() || defaultMethodLabel(method.type)
    if (body.details !== undefined) {
      if (!body.details.trim()) return badRequest('Введите реквизиты', { details: 'Введите реквизиты' })
      method.details = body.details.trim()
    }
    if (body.isDefault) {
      db.payoutMethods.forEach((m) => (m.isDefault = false))
      method.isDefault = true
    }
    return HttpResponse.json(method)
  }),

  http.delete(url('/seller/payout-methods/:id'), ({ params, request }) => {
    if (!currentSeller(request)) return forbidden()
    const i = db.payoutMethods.findIndex((m) => m.id === params.id)
    if (i < 0) return notFound('Реквизиты не найдены')
    const [removed] = db.payoutMethods.splice(i, 1)
    // Never leave the list without a default
    if (removed?.isDefault && db.payoutMethods[0]) db.payoutMethods[0].isDefault = true
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(url('/seller/payouts'), ({ request }) => {
    if (!currentSeller(request)) return forbidden()
    return HttpResponse.json(db.payouts)
  }),

  http.post(url('/seller/payouts'), async ({ request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const body = (await request.json()) as { methodId: string; amount: number }
    const method = db.payoutMethods.find((m) => m.id === body.methodId)
    if (!method) return badRequest('Выберите платёжные реквизиты', { methodId: 'Выберите реквизиты' })
    const amount = round(Number(body.amount) || 0)
    if (amount <= 0) return badRequest('Укажите сумму вывода', { amount: 'Укажите сумму вывода' })
    if (amount > (seller.balance?.amount ?? 0)) {
      return badRequest('Недостаточно средств на балансе', { amount: `Доступно $${(seller.balance?.amount ?? 0).toFixed(2)}` })
    }
    creditBalance(seller, -amount, 'payout', `Вывод средств на ${method.label}`)
    const payout: PayoutRequest = {
      id: `D${Math.random().toString(36).slice(2, 6).toUpperCase()}P${Math.floor(Math.random() * 90 + 10)}`,
      methodId: method.id, methodLabel: method.label, amount: usd(amount),
      status: 'processing', createdAt: now(),
    }
    db.payouts.unshift(payout)
    return HttpResponse.json(payout, { status: 201 })
  }),

  http.post(url('/seller/payouts/:id/cancel'), ({ params, request }) => {
    const seller = currentSeller(request)
    if (!seller) return forbidden()
    const payout = db.payouts.find((p) => p.id === params.id)
    if (!payout) return notFound('Заявка не найдена')
    if (payout.status !== 'processing') return badRequest('Заявку уже нельзя отозвать')
    db.payouts = db.payouts.filter((p) => p.id !== payout.id)
    creditBalance(seller, payout.amount.amount, 'refund', `Отозвана заявка на вывод ${payout.id}`)
    return new HttpResponse(null, { status: 204 })
  }),

  // ------------------------------------------------------------ api keys

  http.get(url('/seller/api-keys'), ({ request }) => {
    if (!currentSeller(request)) return forbidden()
    return HttpResponse.json(db.apiKeys)
  }),

  http.post(url('/seller/api-keys'), async ({ request }) => {
    if (!currentSeller(request)) return forbidden()
    const { label } = (await request.json()) as { label: string }
    if (!label?.trim()) return badRequest('Введите название ключа', { label: 'Введите название ключа' })
    const secret = `sk_live_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
    const key: ApiKey = { id: `ak_${uid()}`, label: label.trim(), token: secret, createdAt: now() }
    db.apiKeys.push({ ...key, token: `sk_live_••••••••••••${secret.slice(-4)}` })
    return HttpResponse.json(key, { status: 201 })
  }),

  http.delete(url('/seller/api-keys/:id'), ({ params, request }) => {
    if (!currentSeller(request)) return forbidden()
    db.apiKeys = db.apiKeys.filter((k) => k.id !== params.id)
    return new HttpResponse(null, { status: 204 })
  }),

  // ============================================================ admin panel

  http.get(url('/admin/chats'), ({ request }) => {
    if (!currentAdmin(request)) return forbidden()
    const q = new URL(request.url).searchParams.get('q')?.trim().toLowerCase()
    const list = db.chatSummaries
      .filter((c) => c.kind === 'support')
      .slice()
      .sort((a, b) => new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime())
      .map(projectSupportForAdmin)
    const filtered = q
      ? list.filter((c) => c.title.toLowerCase().includes(q) || (c.orderNo ?? '').toLowerCase().includes(q))
      : list
    return HttpResponse.json(filtered)
  }),

  // ------------------------------------------------------------ moderation

  http.get(url('/admin/moderation'), ({ request }) => {
    if (!currentAdmin(request)) return forbidden()
    const params = new URL(request.url).searchParams
    const q = params.get('q')?.trim().toLowerCase()
    const page = Number(params.get('page') ?? 1)
    const pageSize = Number(params.get('pageSize') ?? 20)
    let items = products.filter((p) => p.status === 'on_moderation').map(moderationItem)
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    if (q) {
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.sellerName ?? '').toLowerCase().includes(q) ||
          (i.displayId ?? '').toLowerCase().includes(q),
      )
    }
    const start = (page - 1) * pageSize
    return HttpResponse.json({
      items: items.slice(start, start + pageSize),
      pagination: { page, pageSize, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / pageSize)) },
    })
  }),

  http.get(url('/admin/moderation/:id'), ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const p = products.find((x) => x.id === params.id)
    return p ? HttpResponse.json(p) : notFound('Товар не найден')
  }),

  /** Fix a mis-submitted listing before approving it (category, price, …) */
  http.patch(url('/admin/moderation/:id'), async ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const p = products.find((x) => x.id === params.id)
    if (!p) return notFound('Товар не найден')
    const body = (await request.json()) as Partial<SellerProductInput>
    const err = applyProductPatch(p, body, { allowCategory: true })
    if (err) return err
    return HttpResponse.json(p)
  }),

  http.post(url('/admin/moderation/:id/approve'), ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const p = products.find((x) => x.id === params.id)
    if (!p) return notFound('Товар не найден')
    p.status = (p.stock ?? 0) > 0 ? 'in_stock' : 'out_of_stock'
    delete db.moderationSubmittedAt[p.id]
    notify(p.sellerId, {
      type: 'system', title: 'Товар одобрен модерацией',
      body: `«${p.title}» прошёл модерацию и опубликован в каталоге.`,
      link: `/sell/products?category=${p.category}&subcategory=${p.subcategory}`,
    })
    return HttpResponse.json(p)
  }),

  http.post(url('/admin/moderation/:id/reject'), async ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const p = products.find((x) => x.id === params.id)
    if (!p) return notFound('Товар не найден')
    const body = (await request.json()) as ReasonRequest
    if (!body.reason?.trim()) return badRequest('Укажите причину отказа', { reason: 'Укажите причину отказа' })
    p.status = 'blocked'
    delete db.moderationSubmittedAt[p.id]
    notify(p.sellerId, {
      type: 'system', title: 'Товар отклонён модерацией',
      body: `«${p.title}» отклонён. Причина: ${body.reason.trim()}`,
      link: `/sell/products?category=${p.category}&subcategory=${p.subcategory}`,
    })
    return HttpResponse.json(p)
  }),

  // ------------------------------------------------------------ sellers
  
  http.get(url('/admin/sellers'), ({ request }) => {
    if (!currentAdmin(request)) return forbidden()
    const q = new URL(request.url).searchParams.get('q')?.trim().toLowerCase()
    let list = adminSellers().map(adminSellerListItem)
    if (q) list = list.filter((s) => s.nickname.toLowerCase().includes(q))
    return HttpResponse.json(list)
  }),

  http.get(url('/admin/sellers/:id'), ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const stored = findUserById(params.id as string)
    if (!stored || stored.user.role !== 'seller') return notFound('Продавец не найден')
    return HttpResponse.json(adminSellerDetail(stored.user))
  }),

  http.patch(url('/admin/sellers/:id'), async ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const stored = findUserById(params.id as string)
    if (!stored || stored.user.role !== 'seller') return notFound('Продавец не найден')
    const user = stored.user
    const body = (await request.json()) as AdminSellerUpdate
    if (body.balance !== undefined) user.balance = usd(round(body.balance))
    if (body.rating !== undefined) {
      user.rating = body.rating
      const profile = sellers.find((s) => s.id === user.id)
      if (profile) profile.rating = body.rating
    }
    if (body.privilege !== undefined || body.holdDays !== undefined) {
      const meta = (db.sellerMeta[user.id] ??= { privilege: 'none', holdDays: 3 })
      if (body.privilege !== undefined) meta.privilege = body.privilege
      if (body.holdDays !== undefined) meta.holdDays = body.holdDays
    }
    return HttpResponse.json(adminSellerDetail(user))
  }),

  http.post(url('/admin/sellers/:id/warn'), async ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const stored = findUserById(params.id as string)
    if (!stored || stored.user.role !== 'seller') return notFound('Продавец не найден')
    const user = stored.user
    const body = (await request.json()) as ModerateUserRequest
    if (!body.reason?.trim()) return badRequest('Укажите причину предупреждения', { reason: 'Укажите причину предупреждения' })
    const days = body.days || 3
    user.warnings = { count: (user.warnings?.count ?? 0) + 1, expiresAt: daysFromNow(days) }
    notify(user.id, {
      type: 'system', title: 'Вынесено предупреждение',
      body: `Причина: ${body.reason.trim()}. Действует ${days} дн.`,
    })
    return HttpResponse.json(adminSellerDetail(user))
  }),

  http.post(url('/admin/sellers/:id/block'), async ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const stored = findUserById(params.id as string)
    if (!stored || stored.user.role !== 'seller') return notFound('Продавец не найден')
    const user = stored.user
    const body = (await request.json()) as ModerateUserRequest
    if (!body.reason?.trim()) return badRequest('Укажите причину блокировки', { reason: 'Укажите причину блокировки' })
    user.blocked = true
    notify(user.id, {
      type: 'system', title: 'Аккаунт заблокирован',
      body: `Причина: ${body.reason.trim()}. Срок: ${body.days || 3} дн.`,
    })
    return HttpResponse.json(adminSellerDetail(user))
  }),

  http.get(url('/admin/sellers/:id/products'), ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const q = new URL(request.url).searchParams.get('q')?.trim().toLowerCase()
    let items = products.filter((p) => p.sellerId === params.id)
    if (q) items = items.filter((p) => p.title.toLowerCase().includes(q))
    const list = items.map(toListItem)
    return HttpResponse.json({ items: list, pagination: { page: 1, pageSize: list.length || 1, total: list.length, totalPages: 1 } })
  }),

  http.get(url('/admin/products/:id'), ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const p = products.find((x) => x.id === params.id)
    return p ? HttpResponse.json(p) : notFound('Товар не найден')
  }),

  http.patch(url('/admin/products/:id'), async ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const p = products.find((x) => x.id === params.id)
    if (!p) return notFound('Товар не найден')
    const body = (await request.json()) as Partial<SellerProductInput>
    const err = applyProductPatch(p, body, { allowCategory: true })
    if (err) return err
    return HttpResponse.json(p)
  }),

  http.delete(url('/admin/products/:id'), async ({ params, request }) => {
    if (!currentAdmin(request)) return forbidden()
    const i = products.findIndex((p) => p.id === params.id)
    if (i < 0) return notFound('Товар не найден')
    const body = (await request.json()) as ReasonRequest
    if (!body.reason?.trim()) return badRequest('Укажите причину удаления', { reason: 'Укажите причину удаления' })
    const [removed] = products.splice(i, 1)
    db.stock.delete(params.id as string)
    db.promotions = db.promotions.filter((pr) => pr.productId !== params.id)
    delete db.moderationSubmittedAt[params.id as string]
    if (removed) {
      notify(removed.sellerId, {
        type: 'system', title: 'Товар удалён администрацией',
        body: `«${removed.title}» удалён. Причина: ${body.reason.trim()}`,
      })
    }
    return new HttpResponse(null, { status: 204 })
  }),
]
