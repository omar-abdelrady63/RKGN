# =============================================================================
# Base Stage - Common dependencies for all stages
# =============================================================================
FROM node:22-alpine AS base

# Set working directory
WORKDIR /app

# Copy package files for better layer caching
COPY package*.json ./

# =============================================================================
# Development Dependencies Stage
# =============================================================================
FROM base AS development-deps

# Install all dependencies (including devDependencies)
RUN npm ci

# =============================================================================
# Development Stage - For hot-reloading during development
# =============================================================================
FROM base AS development

# Enable polling for file watching in Docker
ENV WATCHPACK_POLLING=true

# Copy dependencies from development-deps stage
COPY --from=development-deps /app/node_modules ./node_modules

# Copy application source
COPY . .

# Create a non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

# Expose Vite dev server port
EXPOSE 5173

# Health check for development
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:5173 || exit 1

# Start Vite development server with host flag to allow external connections
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# =============================================================================
# Build Stage - Build the production bundle
# =============================================================================
FROM base AS build

# Copy dependencies from development-deps stage
COPY --from=development-deps /app/node_modules ./node_modules

# Copy application source
COPY . .

# Set production environment
ENV NODE_ENV=production

# Build the application
RUN npm run build

# =============================================================================
# Production Stage - Serve with nginx
# =============================================================================
FROM nginx:alpine AS production

# Create custom nginx configuration
RUN echo "server { \
    listen 80; \
    server_name _; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
    try_files \$uri \$uri/ /index.html; \
    } \
    location /api { \
    proxy_pass http://server:5000; \
    proxy_http_version 1.1; \
    proxy_set_header Upgrade \$http_upgrade; \
    proxy_set_header Connection 'upgrade'; \
    proxy_set_header Host \$host; \
    proxy_cache_bypass \$http_upgrade; \
    } \
    }" > /etc/nginx/conf.d/default.conf


# Copy built application from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Create non-root user for nginx
RUN addgroup -g 1001 -S nginx-app && \
    adduser -S nginx-app -u 1001

# Expose port 80
EXPOSE 80

# Health check for production
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80 || exit 1

# Metadata labels
LABEL maintainer="Omar Abdelrady <abdelradyomar7@gmail.com>"
LABEL description="RKGN Frontend Client - AI-powered code generation platform"
LABEL version="1.0.0"

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
