FROM node:22-alpine
RUN apk add --no-cache util-linux
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY public ./public
COPY server ./server
COPY assets-source ./assets-source
ENV NODE_ENV=production
EXPOSE 10000
CMD ["npm", "start"]
