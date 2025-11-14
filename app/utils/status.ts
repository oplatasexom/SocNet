import type { OrderStatus, PayoutStatus, ProductStatus, PromotionStatus, WarrantyStatus } from '~/types/domain'

export type StatusTone = 'dispute' | 'done' | 'neutral' | 'refund' | 'delivering' | 'delivered' | 'muted'

export interface StatusMeta {
  label: string
  tone: StatusTone
}

export const ORDER_STATUS: Record<OrderStatus, StatusMeta> = {
  created: { label: 'Создан', tone: 'muted' },
  paid: { label: 'Оплачен', tone: 'delivering' },
  delivering: { label: 'Доставляется', tone: 'delivering' },
  delivered: { label: 'Доставлен', tone: 'delivered' },
  disputed: { label: 'Идет спор', tone: 'dispute' },
  refunded: { label: 'Возврат', tone: 'refund' },
  completed: { label: 'Завершен', tone: 'done' },
  cancelled: { label: 'Отменен', tone: 'neutral' },
}

export const PRODUCT_STATUS: Record<ProductStatus, StatusMeta> = {
  in_stock: { label: 'Активен', tone: 'done' },
  on_moderation: { label: 'На модерации', tone: 'delivering' },
  blocked: { label: 'Заблокирован', tone: 'dispute' },
  out_of_stock: { label: 'Закончился товар', tone: 'neutral' },
  hidden: { label: 'Скрыт', tone: 'muted' },
}

export const PAYOUT_STATUS: Record<PayoutStatus, StatusMeta> = {
  paid: { label: 'Выплачено', tone: 'done' },
  processing: { label: 'В обработке', tone: 'delivering' },
  rejected: { label: 'Отклонено', tone: 'dispute' },
}

export const WARRANTY_STATUS: Record<WarrantyStatus, StatusMeta> = {
  active: { label: 'Действует', tone: 'done' },
  expired: { label: 'Истекла', tone: 'dispute' },
  not_started: { label: 'Не началась', tone: 'muted' },
}

export const PROMOTION_STATUS: Record<PromotionStatus, StatusMeta> = {
  active: { label: 'Активна', tone: 'done' },
  expiring_soon: { label: 'Скоро истекает', tone: 'delivering' },
  expired: { label: 'Истекла', tone: 'neutral' },
}

export const isActiveOrder = (s: OrderStatus) =>
  s === 'created' || s === 'paid' || s === 'delivering' || s === 'delivered' || s === 'disputed'

export const warrantyLabel = (warrantyEndsAt?: string) =>
  warrantyEndsAt && new Date(warrantyEndsAt).getTime() > Date.now() ? 'Действует' : 'Не действует'
