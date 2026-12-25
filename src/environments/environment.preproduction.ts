export const environment = {
  production: import.meta.env['NG_APP_ENV'] ?? 'preproduction', // Enciende optimizaciones estrictas de producción en Angular
  debug:  import.meta.env['NG_APP_DEBUG']  ?? false, // Desactiva la depuración en producción

  apiUrl: import.meta.env['NG_APP_API_URL'] ?? 'https://e-commerce-ia.onrender.com/api/v1',

  environmentName: import.meta.env['NG_APP_ENV_NAME'],
  environmentProfile: import.meta.env['NG_APP_ENV'], // 'production'

  // Esto dejaría de ser secreto cuando se carga en enviromantes, solo para pruebas
  basicAuth: {
    username: import.meta.env['NG_APP_BASIC_AUTH_USERNAME'],
    password: import.meta.env['NG_APP_BASIC_AUTH_PASSWORD']
  },

  palette: {
    enable: import.meta.env['NG_APP_ENABLE_PALETTE'] ?? false,
    default: 'indigo',
    appPalette: import.meta.env['NG_APP_PALETTE'] ?? 'indigo'
  }
};
