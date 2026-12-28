# ---- Build stage: compiles the frontend, needs devDependencies (vite, tsc) ----
FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Runtime stage: only what the Express server needs to run ----
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY server.cjs auth.cjs ./
COPY db ./db
COPY migrations ./migrations

EXPOSE 3000
# Run pending migrations, then start the server, every time the container boots
CMD ["sh", "-c", "npm run migrate -- up && node server.cjs"]
