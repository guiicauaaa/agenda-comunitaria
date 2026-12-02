FROM node:24-slim

# o Prisma precisa do OpenSSL para aplicar as migrations
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN chown node:node /app
USER node

# as dependências entram antes do código: quando só o código muda, o Docker reaproveita esta parte.
# o schema vai junto porque o npm ci gera o cliente do Prisma
COPY --chown=node:node package.json package-lock.json prisma.config.ts ./
COPY --chown=node:node prisma ./prisma
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node tsconfig.json ./
COPY --chown=node:node src ./src

ENV NODE_ENV=production
EXPOSE 3333

# aplica as migrations que faltam e sobe a API
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
