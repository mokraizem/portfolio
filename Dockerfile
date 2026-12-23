FROM node:26-slim AS base
WORKDIR /app
ENV ASTRO_TELEMETRY_DISABLED=1
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci
COPY --chown=node:node . .
EXPOSE 4321

FROM base AS dev
CMD ["npm", "run", "dev"]

FROM base AS preview
RUN npm run check && npm run build
CMD ["npm", "run", "preview"]
