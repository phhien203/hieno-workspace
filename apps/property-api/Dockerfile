# Build it from the root of the repository. Node runs the TypeScript as it is.
FROM node:24-alpine AS dependencies
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/property-api/package.json apps/property-api/
COPY libs/property/server/http-server/package.json libs/property/server/http-server/
COPY libs/property/shared/api-contract/package.json libs/property/shared/api-contract/
COPY libs/property/shared/checklist-rules/package.json libs/property/shared/checklist-rules/
COPY libs/property/shared/demo-data/package.json libs/property/shared/demo-data/
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter @property/api...

FROM node:24-alpine
WORKDIR /repo/apps/property-api
ENV NODE_ENV=production
COPY --from=dependencies /repo /repo
COPY apps/property-api/src /repo/apps/property-api/src
COPY libs/property/server/http-server/src /repo/libs/property/server/http-server/src
COPY libs/property/shared/api-contract/src /repo/libs/property/shared/api-contract/src
COPY libs/property/shared/checklist-rules/src /repo/libs/property/shared/checklist-rules/src
COPY libs/property/shared/demo-data/src /repo/libs/property/shared/demo-data/src
USER node
CMD ["node", "src/main.ts"]
