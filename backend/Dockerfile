FROM node:20-alpine

WORKDIR /app

# Dependencies erst (besseres Layer-Caching)
COPY package*.json ./
RUN npm install --omit=dev && npm install tsx typescript

COPY tsconfig.json ./
COPY src ./src

# Daten-Verzeichnis für Cache-Persistierung
RUN mkdir -p /app/data

ENV NODE_ENV=production
ENV PORT=3030

EXPOSE 3030

CMD ["npx", "tsx", "src/server.ts"]
