FROM node:22-alpine
WORKDIR /app
COPY package.json index.mjs tools-manifest.json ./
ENTRYPOINT ["node", "index.mjs"]
