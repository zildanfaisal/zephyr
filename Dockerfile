FROM node:22-bookworm-slim AS base

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
RUN apt-get update \
    && apt-get install --no-install-recommends -y ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies

COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma7.config.ts tsconfig.json ./
RUN npm ci

FROM dependencies AS migrator

COPY . .
RUN npm run db:generate

CMD ["npx", "prisma7", "migrate", "deploy"]

FROM dependencies AS builder

COPY . .
RUN npm run db:generate
RUN DATABASE_URL=mysql://build:build@127.0.0.1:3306/build \
    SITE_URL=https://build.invalid \
    AUTH_SECRET=build-only-placeholder \
    npm run build

FROM base AS runner

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

RUN mkdir -p /app/uploads && chown node:node /app/uploads

USER node

EXPOSE 3000

CMD ["node", "server.js"]
