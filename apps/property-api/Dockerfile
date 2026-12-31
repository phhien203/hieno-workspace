# Build it from the root of the repository. Node runs the TypeScript as it is.
FROM node:24-alpine AS dependencies
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/property-api/package.json apps/property-api/
COPY libs/property/http-server/package.json libs/property/http-server/
COPY libs/property/api-contract/package.json libs/property/api-contract/
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter @property/api...

FROM node:24-alpine
WORKDIR /repo/apps/property-api
ENV NODE_ENV=production
COPY --from=dependencies /repo /repo
COPY apps/property-api/src /repo/apps/property-api/src
COPY libs/property/http-server/src /repo/libs/property/http-server/src
COPY libs/property/api-contract/src /repo/libs/property/api-contract/src
USER node
CMD ["node", "src/main.ts"]
