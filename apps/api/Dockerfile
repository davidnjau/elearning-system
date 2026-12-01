# Phase 1 scaffold image: simple, single-stage, dev-oriented. Not
# production-hardened (no multi-stage slimming, no non-root user) — that
# hardening is explicitly Phase 9 scope per the build spec.
FROM node:24-slim

WORKDIR /repo

RUN corepack enable

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/config/package.json ./packages/config/package.json
COPY packages/db/package.json ./packages/db/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY apps/api/package.json ./apps/api/package.json

RUN pnpm install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages/config ./packages/config
COPY packages/db ./packages/db
COPY packages/contracts ./packages/contracts
COPY apps/api ./apps/api

# Placeholder so prisma.config.ts's env(DATABASE_URL) resolves at build
# time; docker-compose's `environment:` block supplies the real value at
# run time, overriding this default.
ENV DATABASE_URL=postgresql://centop:centop@postgres:5432/centop
RUN pnpm --filter @centop/db db:generate
RUN pnpm --filter @centop/contracts build
RUN pnpm --filter @centop/api build

WORKDIR /repo/apps/api
EXPOSE 3001
CMD ["node", "dist/main.js"]
