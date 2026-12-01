# Phase 1 scaffold image: simple, single-stage, dev-oriented. See
# apps/api/Dockerfile for the rationale (hardening is Phase 9 scope).
FROM node:24-slim

WORKDIR /repo

RUN corepack enable

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/config/package.json ./packages/config/package.json
COPY packages/ui/package.json ./packages/ui/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN pnpm install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages/config ./packages/config
COPY packages/ui ./packages/ui
COPY packages/contracts ./packages/contracts
COPY apps/web ./apps/web

ENV API_URL=http://api:3001
RUN pnpm --filter @centop/contracts build
RUN pnpm --filter @centop/web build

WORKDIR /repo/apps/web
EXPOSE 3000
# `vite preview` serves the production build directly; TanStack Start's own
# SSR bundle is a request-handler module meant for a deployment adapter
# (Cloudflare/Vercel/Node), which is Phase-9+ infra scope, not Phase 1.
CMD ["pnpm", "start"]
