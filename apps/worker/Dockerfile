# Phase 1 scaffold image: simple, single-stage, dev-oriented. See
# apps/api/Dockerfile for the rationale (hardening is Phase 9 scope).
FROM node:24-slim

WORKDIR /repo

RUN corepack enable

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/config/package.json ./packages/config/package.json
COPY apps/worker/package.json ./apps/worker/package.json

RUN pnpm install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages/config ./packages/config
COPY apps/worker ./apps/worker

RUN pnpm --filter @centop/worker build

WORKDIR /repo/apps/worker
CMD ["node", "dist/main.js"]
