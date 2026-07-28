# ---- Build (Vite) ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=http://localhost:8080
ARG VITE_APP_NAME=SystemCommerce
ENV VITE_API_URL=$VITE_API_URL \
    VITE_APP_NAME=$VITE_APP_NAME

RUN npm run build \
    && API_ORIGIN="$(printf '%s' "$VITE_API_URL" | sed -E 's#(https?://[^/]+).*#\1#')" \
    && sed "s|__API_CONNECT_SRC__|${API_ORIGIN}|g" /app/nginx/default.conf.template \
         > /app/nginx/default.conf

# ---- Runtime (Nginx não-root) ----
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

COPY --from=build /app/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# Imagem unprivileged escuta em 8080
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
