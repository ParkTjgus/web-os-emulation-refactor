ARG DB_POOL_SIZE

FROM node:22-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json

RUN pnpm install --frozen-lockfile --shamefully-hoist

ENV DB_POOL_SIZE=$DB_POOL_SIZE

COPY . .
RUN pnpm build:server

RUN CI=true pnpm prune --prod

FROM node:22-alpine AS runner

WORKDIR /app

RUN npm install -g pnpm

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/package.json ./server/package.json

ENV DB_POOL_SIZE=$DB_POOL_SIZE

EXPOSE 3000

CMD ["node", "server/dist/main"]