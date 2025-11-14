# syntax=docker/dockerfile:1

# ---------- Build stage ----------
FROM node:22-slim AS build
WORKDIR /app

# Debian (glibc) base for solid native-module support. We copy only package.json
# and do a fresh `npm install`: the committed package-lock.json is generated on
# another OS and triggers npm's optional-dependency bug (npm/cli#4828), which
# leaves platform-specific native bindings (oxc-parser, rollup) uninstalled.
# --ignore-scripts skips `nuxt prepare`, which `nuxt build` runs itself.
COPY package.json ./
RUN npm install --ignore-scripts

# Build the Nitro server output (self-contained in .output).
COPY . .
RUN npm run build

# ---------- Runtime stage ----------
FROM node:22-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

# Only the self-contained server output is needed at runtime.
COPY --from=build /app/.output ./.output

EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
