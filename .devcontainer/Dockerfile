FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y \
    curl \
    git \
    postgresql-client \
    openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /workspace

RUN npm install -g tsx typescript

USER node
