import type { Order } from '~/types/domain'

export interface OrderActions {
  /** Leave a review for the seller */
  review: boolean
  /** Open the buyer -> seller chat */
  chat: boolean
  /** Download the delivered goods (.txt for lines, the file otherwise) */
  download: boolean
  /** Open a dispute over the order */
  dispute: boolean
  /** Confirm receipt releases the seller escrow */
  confirm: boolean
  /** "Есть проблемы по заказу?" opens the support thread for this order */
  supportLink: boolean
}

/** A warranty that still covers the delivered goods right now */
export function warrantyActive(order: Pick<Order, 'warrantyEndsAt'>): boolean {
  return !!order.warrantyEndsAt && new Date(order.warrantyEndsAt).getTime() > Date.now()
}

/** Whether the order actually carries something to download yet */
export function hasDeliverable(order: Order): boolean {
  return (
    !!order.deliveredFiles?.length ||
    order.items.some((i) => !!i.deliveredPayload?.trim())
  )
}

export function orderActions(order: Order): OrderActions {
  const isReturn = order.status === 'refunded' || order.status === 'cancelled'
  const manual = order.deliveryMode === 'manual'
  const delivered = order.status === 'delivered'
  const completed = order.status === 'completed'
  const disputed = order.status === 'disputed'
  const warranty = warrantyActive(order)

  return {
    // Everything but a returned/cancelled order can be reviewed and downloaded
    review: !isReturn,
    download: !isReturn,
    // Chat with the seller once they had to act (manual, now completed) or while
    // an order is delivered/under dispute. A yet-to-be-delivered auto order has
    // no seller to talk to
    chat: (completed && manual) || delivered || disputed,
    // A dispute needs live warranty cover, or a just-delivered order awaiting
    // confirmation. Never offer a second dispute on an already-disputed order
    dispute: !disputed && (warranty || delivered),
    // Only a delivered order can be confirmed; that is what completes it
    confirm: delivered,
    // Support is reachable exactly where a dispute is (plus during one)
    supportLink: warranty || delivered || disputed,
  }
}
