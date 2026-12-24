/// <reference types="@ngx-env/builder" />
// Esto permite que TypeScript reconozca los tipos de las variables de entorno proporcionados por @ngx-env/builder.
import { bo } from 'vitest/dist/chunks/config.d.BxjInJat';

/**
 * Defines the environment variables available to the application.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */

interface Env {
  readonly NG_APP_ENV: string;
  readonly NG_APP_ENV_NAME: string;

  readonly NG_APP_API_URL: string;

  readonly NG_APP_BASIC_AUTH_USERNAME: string;
  readonly NG_APP_BASIC_AUTH_PASSWORD: string;

  readonly NG_APP_FIREBASE_API_KEY: string;
  readonly NG_APP_FIREBASE_AUTH_DOMAIN: string;

  readonly NG_APP_STRIPE_PUBLIC_KEY: string;

  readonly NG_APP_ENABLE_PALETTE: string;
  readonly NG_APP_PALETTE: string;

  readonly NG_APP_DEBUG: string;

  [key: string]: string | boolean | undefined;
}

interface ImportMeta {
  readonly env: Env;
}
