FROM node:22-alpine AS base

# Install pnpm
RUN npm install -g pnpm

WORKDIR /usr/src/app

COPY package.json pnpm-lock.yaml ./

# Development stage
FROM base AS development
RUN pnpm install --frozen-lockfile
COPY . .
CMD ["pnpm", "run", "start:debug"]

# Build stage
FROM base AS build
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

# Production stage
FROM base AS production
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

RUN pnpm install --prod --frozen-lockfile

COPY --from=build /usr/src/app/dist ./dist

CMD ["node", "dist/main"]
