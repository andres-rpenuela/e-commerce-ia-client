# ==============================================================================
# STAGE 1: DEPENDENCIES AND TESTS
# ==============================================================================

FROM node:24.21.0-alpine AS base

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy application source
COPY . .

# Run automated tests
RUN npm run test:ci


# ==============================================================================
# STAGE 2: ANGULAR BUILD
# ==============================================================================

FROM base AS builder

# ------------------------------------------------------------------------------
# Angular build configuration
# Must match a configuration declared in angular.json:
# development | preproduction | production
# ------------------------------------------------------------------------------

ARG ENV_CONFIG=production

# ------------------------------------------------------------------------------
# Application environment
# ------------------------------------------------------------------------------

ARG NG_APP_ENV=production
ARG NG_APP_ENV_NAME=Producción
ARG NG_APP_DEBUG=false

# ------------------------------------------------------------------------------
# Backend API configuration
# ------------------------------------------------------------------------------

ARG NG_APP_API_URL

# ------------------------------------------------------------------------------
# Basic Authentication (LOCAL TESTING ONLY)
# WARNING: These values are exposed in the compiled frontend bundle.
# ------------------------------------------------------------------------------

ARG NG_APP_BASIC_AUTH_USERNAME
ARG NG_APP_BASIC_AUTH_PASSWORD

# ------------------------------------------------------------------------------
# Palette configuration
# ------------------------------------------------------------------------------

ARG NG_APP_ENABLE_PALETTE=true
ARG NG_APP_PALETTE=indigo

# ------------------------------------------------------------------------------
# Verify environment variables without exposing credentials
# ------------------------------------------------------------------------------

RUN node -e "\
console.log('ENV_CONFIG:', process.env.ENV_CONFIG); \
console.log('NG_APP_ENV:', process.env.NG_APP_ENV); \
console.log('NG_APP_ENV_NAME configured:', Boolean(process.env.NG_APP_ENV_NAME)); \
console.log('NG_APP_API_URL configured:', Boolean(process.env.NG_APP_API_URL)); \
console.log('NG_APP_DEBUG:', process.env.NG_APP_DEBUG); \
console.log('NG_APP_ENABLE_PALETTE:', process.env.NG_APP_ENABLE_PALETTE); \
console.log('NG_APP_PALETTE:', process.env.NG_APP_PALETTE); \
console.log('Basic Auth configured:', Boolean(process.env.NG_APP_BASIC_AUTH_USERNAME && process.env.NG_APP_BASIC_AUTH_PASSWORD)); \
"

# ------------------------------------------------------------------------------
# Generate Angular application
# ------------------------------------------------------------------------------

RUN npm run build -- --configuration=${ENV_CONFIG}


# ==============================================================================
# STAGE 3: NGINX PRODUCTION SERVER
# ==============================================================================

FROM nginx:1.25-alpine AS runner

WORKDIR /usr/share/nginx/html

# Remove default Nginx configuration
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy Angular production build
COPY --from=builder /app/dist/e-commerce-ia-client/browser ./

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose HTTP port
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
