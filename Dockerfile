# Build the Angular app
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

# Serve it with nginx, proxying /api to secure-payments-api
FROM nginx:1.27-alpine
ENV API_UPSTREAM=http://host.docker.internal:8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/secure-payments-web/browser /usr/share/nginx/html
EXPOSE 80
