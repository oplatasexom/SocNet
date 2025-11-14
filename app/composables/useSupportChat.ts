export function useSupportChat() {
  return useState<boolean>('support:open', () => false)
}

export function useSupportOrderContext() {
  return useState<string | null>('support:order', () => null)
}
