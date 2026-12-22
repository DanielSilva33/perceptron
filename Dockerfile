FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts index.html ./
COPY LICENSE LICENSE-CONTENT.md ./
COPY THIRD_PARTY THIRD_PARTY
COPY public public
COPY src src
# The commit in /version.json; .git is not in the build context, so it is told.
ARG COMMIT_SHA
RUN npm run build

# nginx 1.29, unprivileged: uid 101, port 8080, its pid and temp files in /tmp.
FROM nginxinc/nginx-unprivileged:1.29-alpine-slim@sha256:59678856b05324b7f6371f26eb1520be7fcd8bdc8ab380fc4913db8503e5a842
COPY docker/security-headers.conf /etc/nginx/security-headers.conf
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# Not the image's entrypoint: its scripts edit the config at start, and the container is read-only.
ENTRYPOINT ["nginx", "-g", "daemon off;"]
