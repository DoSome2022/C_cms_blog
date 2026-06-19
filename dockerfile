FROM node:20-alpine

WORKDIR /src/app

COPY package.json ./    

RUN npm config set fetch-retry-maxtimeout 600000 \
    && npm config set fetch-retry-mintimeout 10000 \
    && npm install

COPY . .

ENV AUTH_SECRET="KHZFcM0Fqu3FQycxqtSpF1n6QANne8rl17eo1n22ii8="
ENV AUTH_TRUST_HOST="true"

RUN npx prisma generate

RUN npm run build

EXPOSE 3000

CMD ["sh", "start.sh"]
