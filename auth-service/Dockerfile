FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY server.js .env ./

EXPOSE 5000

CMD ["npm", "run", "start"]
