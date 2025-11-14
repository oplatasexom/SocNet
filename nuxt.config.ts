import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: [
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@nuxtjs/i18n',
    '@vueuse/nuxt',
    '@nuxt/eslint',
    /*
      Nuxt's pages module pushes `vue-router/volar/sfc-route-blocks` into
      vueCompilerOptions (nuxt/dist/index.mjs, `prepare:types`), but vue-router
      5.x exposes no `volar` subpath, so @vue/language-core throws
      MODULE_NOT_FOUND and vue-tsc prints a stack trace on every run. The plugin
      only types `<route>` SFC blocks, which this app does not use — checking is
      unaffected either way, this just silences the noise.

      Must be a module (not `typescript.tsConfig`): Nuxt appends the plugin from
      its own hook, which runs after the config is merged. Hookable runs hooks in
      registration order, so the filter is registered from `modules:done` — i.e.
      after the pages module has registered its own `prepare:types` — otherwise
      it would run first and Nuxt would just append the plugin back.
    */
    (_options, nuxt) => {
      nuxt.hook('modules:done', () => {
        nuxt.hook('prepare:types', ({ tsConfig }) => {
          const plugins = tsConfig.vueCompilerOptions?.plugins
          if (!Array.isArray(plugins)) return
          tsConfig.vueCompilerOptions!.plugins = plugins.filter(
            (p) => !(typeof p === 'string' && p.startsWith('vue-router/volar/')),
          )
        })
      })
    },
  ],

  css: [
    '~/assets/css/main.css',
    // Legacy CSS tokenized to var(--color-*) (both themes resolve from
    // tokens.css); no separate dark stylesheet — the old legacy-dark.css patched
    // hardcoded selectors and drifted, which is what broke dark mode.
    '~/assets/css/legacy-main.css',
    '~/assets/css/legacy-profile.css',
    // Loaded last: overrides for chrome classes missed during migration.
    '~/assets/css/chrome.css',
  ],

  app: {
    head: {
      link: [
        { rel: 'stylesheet', href: '/fonts/gilory/stylesheet.css' },
        { rel: 'stylesheet', href: '/fonts/lack/stylesheet.css' },
      ],
    },
  },

  // Flat component names regardless of folder (e.g. <ThemeToggle>, <AppHeader>,
  // <BaseButton>). Keep names collision-free (Base*, App*, *Card).
  components: [{ path: '~/components', pathPrefix: false }],

  vite: {
    plugins: [tailwindcss()],
  },

  // Server-only secrets are overridden by NUXT_* env vars at runtime.
  runtimeConfig: {
    // Where the Nitro proxy forwards /api/** requests (the real backend).
    apiProxyTarget: '',
    public: {
      // Base path the frontend calls; goes through the Nitro proxy by default.
      apiBase: '/api',
      // When true, MSW intercepts requests so the app runs without a backend.
      useMocks: true,
    },
  },

  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'ru',
    // Absolute origin for hreflang/canonical SEO links. Override per environment
    // with NUXT_PUBLIC_SITE_URL (e.g. https://socnet.example).
    baseUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    langDir: 'locales',
    locales: [
      { code: 'ru', language: 'ru-RU', name: 'Русский', file: 'ru.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    detectBrowserLanguage: false,
  },

  typescript: {
    // Keep dev fast; type safety is enforced via `npm run typecheck`.
    typeCheck: false,
    strict: true,
    tsConfig: {
      compilerOptions: {
        paths: {
          /*
            pinia ships `types: "dist/pinia.d.ts"` but its `exports` map has no
            `types` condition:

              "exports": { ".": "./dist/pinia.mjs" }

            Under moduleResolution "Bundler" TS resolves through `exports` and
            ignores the top-level `types` field, so it finds no declarations and
            `defineStore` silently degrades to `any` — which made every store
            `any` inside components and let `typecheck` pass on real store bugs.
            (TS7016 only fires on an explicit import; the auto-imported
            `defineStore` just resolves to `any` with no diagnostic.)

            Point TS straight at the declaration file. Affects types only —
            Vite resolves the runtime module on its own.

            Still broken in pinia 4.0.2 (latest): `{ ".": "./dist/pinia.js" }`.
            Drop this once pinia ships a `types` condition — to check, remove the
            entry and confirm `useAuthStore().user` still errors when assigned to
            a `number`. If stores go back to `any`, typecheck goes quiet instead
            of failing, so the regression is invisible without that probe.

            Absolute on purpose: Nuxt rewrites absolute `paths` relative to
            .nuxt/, but passes relative ones through verbatim — where they would
            resolve against .nuxt/ and silently miss.
          */
          pinia: [fileURLToPath(new URL('./node_modules/pinia/dist/pinia.d.ts', import.meta.url))],
        },
      },
    },
  },

  eslint: {
    config: {
      stylistic: false,
    },
  },
})
