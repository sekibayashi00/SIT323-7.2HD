FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY *.html ./
COPY *.css ./
COPY *.js ./
COPY *.jpg ./

EXPOSE 3000

CMD ["npm", "start"]