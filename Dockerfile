# syntax=docker/dockerfile:1.7
# Used for local development, CI and as a container fallback. Production runs on AWS Amplify
# Hosting, which builds from source (research.md R8).
FROM node:22-bookworm-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

FROM deps AS dev
# Playwright browsers for CI test runs inside the image
RUN pnpm exec playwright install --with-deps chromium webkit
COPY . .
EXPOSE 3000
CMD ["pnpm", "dev", "--hostname", "0.0.0.0"]

FROM deps AS build
COPY . .
# Pages are generated from the database at build time: provide DATABASE_URL_* etc. as a BuildKit
# secret, e.g. docker build --target runner --secret id=env,src=.env --network host .
RUN --mount=type=secret,id=env,target=/app/.env pnpm build

FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
RUN useradd --system --uid 1001 nextjs
COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs /app/.next/standalone ./
COPY --from=build --chown=nextjs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
