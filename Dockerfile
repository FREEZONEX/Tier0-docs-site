FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY patches ./patches
RUN npm ci --no-audit --no-fund
COPY . .
RUN SITE_URL=https://tier0.app BASE_PATH=/docs npm run build

FROM public.ecr.aws/nginx/nginx-unprivileged:stable-alpine AS static
COPY --from=build --chown=101:101 /app/dist/ /usr/share/nginx/html/

FROM mcr.microsoft.com/playwright:v1.61.1-noble AS pdf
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
