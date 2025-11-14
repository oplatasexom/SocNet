export function useLightbox() {
  const src = useState<string | null>('lightbox:src', () => null)

  function open(url?: string) {
    if (url) src.value = url
  }
  function close() {
    src.value = null
  }

  return { src, open, close }
}
