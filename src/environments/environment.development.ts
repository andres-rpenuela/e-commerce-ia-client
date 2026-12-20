export const environment = {
  production: false, // Se mantiene en false para permitir depuración rápida en staging
  debug:  import.meta.env['NG_APP_DEBUG'], // Desactiva la depuración en producción

  apiUrl: import.meta.env['NG_APP_API_URL'],

  environmentName: import.meta.env['NG_APP_ENV_NAME'],
  environmentProfile: import.meta.env['NG_APP_ENV'], // 'local'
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
