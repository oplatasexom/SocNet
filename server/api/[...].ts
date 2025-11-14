export default defineEventHandler(async (event) => {
  const { apiProxyTarget } = useRuntimeConfig(event)

  if (!apiProxyTarget) {
    throw createError({
      statusCode: 502,
      statusMessage:
        'Backend not configured. Set NUXT_API_PROXY_TARGET, or enable mocks with NUXT_PUBLIC_USE_MOCKS=true.',
    })
  }

  // Strip the /api prefix, keep the rest (including query string).
  const subpath = event.path.replace(/^\/api/, '') || '/'
  const target = apiProxyTarget.replace(/\/$/, '') + subpath

  return proxyRequest(event, target)
})
