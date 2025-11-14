// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    // Not part of the Nuxt app: the vanilla reference sources, the Python backend
    // (its virtualenv ships third-party .js), and MSW's generated service worker.
    ignores: ['legacy/**', 'backend/**', 'public/mockServiceWorker.js'],
  },
  // Project-level overrides go here.
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      // `delete record[key]` is how entries leave a Record<string, T> dictionary
      // (form error maps, the mock db); the rule targets class-like objects.
      '@typescript-eslint/no-dynamic-delete': 'off',
    },
  },
)
