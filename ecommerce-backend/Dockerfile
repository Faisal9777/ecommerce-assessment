FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src
COPY tsconfig.json ./
COPY eslint.config.js ./
COPY jest.config.cjs ./

RUN npm run build

EXPOSE 3000
CMD ["node", "dist/server.js"]
