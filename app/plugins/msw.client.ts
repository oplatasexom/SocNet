export default defineNuxtPlugin({
  name: 'msw',
  async setup() {
    const { public: config } = useRuntimeConfig()
    if (!config.useMocks) return

    const { worker } = await import('~~/mocks/browser')
    await worker.start({
      onUnhandledRequest: 'bypass',
      quiet: true,
      serviceWorker: { url: '/mockServiceWorker.js' },
    })
    
    const { persistDb } = await import('~~/mocks/data')
    worker.events.on('response:mocked', () => persistDb())
  },
})
