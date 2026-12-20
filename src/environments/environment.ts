export const environment = {
  production: true, // Enciende optimizaciones estrictas de producción en Angular
  debug:  import.meta.env['NG_APP_DEBUG'], // Desactiva la depuración en producción

  apiUrl: import.meta.env['NG_APP_API_URL'],

  environmentName: import.meta.env['NG_APP_ENV_NAME'],
  environmentProfile: import.meta.env['NG_APP_ENV'], // 'production'

  basicAuth: {
    username: import.meta.env['NG_APP_BASIC_AUTH_USERNAME'],
    password: import.meta.env['NG_APP_BASIC_AUTH_PASSWORD']
  },

  palette: {
    enable: true,
    default: 'indigo',
    appPalette: import.meta.env['NG_APP_PALETTE']
  }
};
