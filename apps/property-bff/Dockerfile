# Build it from the root of the repository. Node runs the TypeScript as it is.
FROM node:24-alpine AS dependencies
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/property-bff/package.json apps/property-bff/
COPY libs/property/server/http-server/package.json libs/property/server/http-server/
COPY libs/property/shared/api-contract/package.json libs/property/shared/api-contract/
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter @property/bff...

FROM node:24-alpine
WORKDIR /repo/apps/property-bff
ENV NODE_ENV=production APP_FOLDER=/app
COPY --from=dependencies /repo /repo
COPY apps/property-bff/src /repo/apps/property-bff/src
COPY libs/property/server/http-server/src /repo/libs/property/server/http-server/src
COPY libs/property/shared/api-contract/src /repo/libs/property/shared/api-contract/src
# From `nx run @property/inspections:build-bff`
COPY apps/property-inspections/dist-bff/browser /app
USER node
CMD ["node", "src/main.ts"]
