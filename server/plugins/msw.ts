export default defineNitroPlugin(async () => {
  const config = useRuntimeConfig()
  if (!config.public.useMocks) return

  const { server } = await import('../../mocks/server')
  server.listen({ onUnhandledRequest: 'bypass' })
})
