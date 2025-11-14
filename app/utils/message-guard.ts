const word = (alternatives: string) => new RegExp(`(?<![\\p{L}\\d])(?:${alternatives})(?![\\p{L}\\d])`, 'iu')

const PATTERNS: { name: string; re: RegExp }[] = [
  // http(s):// or a bare domain
  { name: 'ссылка', re: /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|ru|io|me|xyz|shop|site|online)\b/i },
  { name: 'телефон', re: /(?:\+?\d[\s\-()]?){10,}/ },
  { name: 'почта', re: /[\w.+-]+@[\w-]+\.[\w.]+/ },
  { name: 'мессенджер', re: word('telegram|телеграм|тг|whatsapp|вотсап|viber|вайбер|discord|дискорд|skype|скайп|вконтакте|вк') },
  { name: 'ник в мессенджере', re: /(?:^|\s)@[a-z0-9_]{4,}/i },
  { name: 'платёжные данные', re: /\b(?:\d[ -]?){13,19}\b|\b(?:0x[a-f0-9]{40}|T[a-z0-9]{33})\b/i },
]

export function inspectMessage(text: string | undefined): string[] {
  if (!text?.trim()) return []
  return PATTERNS.filter((p) => p.re.test(text)).map((p) => p.name)
}

export const messageNeedsWarning = (text?: string) => inspectMessage(text).length > 0
