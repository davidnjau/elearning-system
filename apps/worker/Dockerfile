# Phase 1 scaffold image: simple, single-stage, dev-oriented. See
# apps/api/Dockerfile for the rationale (hardening is Phase 9 scope).
FROM node:24-slim

WORKDIR /repo

RUN corepack enable

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/config/package.json ./packages/config/package.json
COPY packages/db/package.json ./packages/db/package.json
COPY apps/worker/package.json ./apps/worker/package.json

RUN pnpm install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages/config ./packages/config
COPY packages/db ./packages/db
COPY apps/worker ./apps/worker

# Placeholder so prisma.config.ts's env(DATABASE_URL) resolves at build
# time; docker-compose's `environment:` block supplies the real value at
# run time, overriding this default. Same pattern as apps/api/Dockerfile.
ENV DATABASE_URL=postgresql://centop:centop@postgres:5432/centop
RUN pnpm --filter @centop/db db:generate
RUN pnpm --filter @centop/worker build

WORKDIR /repo/apps/worker
CMD ["node", "dist/main.js"]
