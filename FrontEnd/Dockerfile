FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci
RUN npm i @rollup/rollup-linux-x64-gnu
COPY . .
RUN npm run build

