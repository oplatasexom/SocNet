import type { Role } from './domain'

declare module '#app' {
  interface PageMeta {
    roles?: Role[]
  }
}

export {}
