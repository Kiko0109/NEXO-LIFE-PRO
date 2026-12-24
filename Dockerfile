FROM node:20-alpine
RUN apk add --no-cache git && git clone --depth 1 https://github.com/Kiko0109/NEXO-LIFE-PRO.git /app
WORKDIR /app
RUN npm install --omit=dev
ENV PORT=7860
EXPOSE 7860
CMD ["node","server.js"]
