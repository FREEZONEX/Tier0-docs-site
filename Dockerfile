ARG NODE_DEBIAN_BUILD_IMAGE=public.ecr.aws/docker/library/node:22-bookworm-slim
ARG NGINX_UNPRIVILEGED_IMAGE=public.ecr.aws/nginx/nginx-unprivileged:stable-alpine
ARG PLAYWRIGHT_IMAGE=mcr.microsoft.com/playwright:v1.61.1-noble

FROM ${NODE_DEBIAN_BUILD_IMAGE} AS build
WORKDIR /app
ENV ASTRO_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
COPY patches ./patches
RUN npm ci --no-audit --no-fund
COPY . .
RUN SITE_URL=https://tier0.app BASE_PATH=/docs npm run build

FROM ${NGINX_UNPRIVILEGED_IMAGE} AS static
USER root
RUN apk upgrade --no-cache
COPY --chown=101:101 deploy/nginx.conf /etc/nginx/nginx.conf
COPY --from=build --chown=101:101 /app/dist/ /usr/share/nginx/html/
USER 101:101
EXPOSE 8080

FROM ${PLAYWRIGHT_IMAGE} AS pdf
ENV NODE_ENV=production \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    HOME=/tmp \
    TMPDIR=/tmp \
    HOST=0.0.0.0 \
    PORT=4321 \
    BASE_PATH=/docs
WORKDIR /app
COPY package.json package-lock.json ./
COPY --from=build /app/node_modules/ ./node_modules/
RUN npm prune --omit=dev --ignore-scripts --offline --no-audit --no-fund
COPY --from=build /app/dist/ ./dist/
COPY scripts/serve-docs.mjs scripts/export-pdf.mjs ./scripts/
COPY src/lib/manual-locales.js src/lib/manual-pdf.js ./src/lib/
COPY public/pdf/ ./public/pdf/
USER 1000:1000
EXPOSE 4321
CMD ["npm", "run", "serve"]
