/// <reference types="@ngx-env/builder" />
// Esto permite que TypeScript reconozca los tipos de las variables de entorno proporcionados por @ngx-env/builder.
/**
 * Defines the environment variables available to the application.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */

interface Env {
  readonly NG_APP_API_URL: string;
  readonly NG_APP_BASIC_AUTH_USERNAME: string;
  readonly NG_APP_BASIC_AUTH_PASSWORD: string;
  readonly NG_APP_PALETTE: string;

  [key: string]: string | undefined;
}

interface ImportMeta {
  readonly env: Env;
}
