
/**
 * Opciones para personalizar el tratamiento de errores HTTP.
 *
 * Permite configurar mensajes alternativos y definir el comportamiento
 * de navegación ante determinados códigos de error.
 *
 * @since 1.0.0
 */
export interface HttpErrorHandlerOptions {

  /**
   * Mensaje alternativo que se utilizará cuando el backend no proporcione
   * información descriptiva sobre el error.
   *
   * @default 'Ha ocurrido un error inesperado.'
   */
  fallbackMessage?: string;

  /**
   * Configuración de navegación para errores HTTP generales.
   *
   * Cuando se proporciona, el servicio redirige a la página indicada
   * en lugar de mostrar el error mediante una notificación Toast.
   *
   * @see ErrorRedirectOptions
   */
  redirectTo?: ErrorRedirectOptions;

  /**
   * Indica si se debe redirigir a una página de acceso denegado
   * cuando se recibe una respuesta HTTP 403 (Forbidden).
   *
   * Si es false, se muestra una notificación Toast informando
   * de la falta de permisos.
   *
   * @default false
   */
  redirectOnForbidden?: boolean;

  /**
   * Ruta de destino para los errores HTTP 403 cuando la redirección
   * está habilitada.
   *
   * Si no se especifica, se utiliza '/access-denied'.
   *
   * @default '/access-denied'
   */
  redirectOnForbiddenPath?: string;


  /** Configuración de la redirección cuando el servidor no está disponible. */
  redirectOnServerUnavailable?: boolean;

  /** Ruta de destino cuando el servidor no está disponible. */
  redirectOnServerUnavailablePath?: string;
}

/**
 * Opciones de navegación hacia una página de error.
 *
 * Permite definir la ruta de destino y personalizar el título
 * y el mensaje que se mostrarán al usuario.
 *
 * @since 1.0.0
 */
export interface ErrorRedirectOptions {

  /**
   * Segmentos que componen la ruta de destino.
   *
   * Angular utiliza un array de segmentos para construir la URL
   * mediante Router.navigate(). Cada elemento representa una parte
   * de la ruta y permite combinar segmentos estáticos y dinámicos.
   *
   * Ejemplos:
   * - ['/error']
   * - ['/technical-role', 'edit', id]
   * - ['/access-denied']
   *
   * @see Router.navigate
   */
  path: string[];

  /**
   * Título que se mostrará en la página de error.
   *
   * Si no se especifica, se utilizará el título predeterminado
   * definido en dicha página.
   */
  title?: string;

  /**
   * Mensaje descriptivo que se mostrará en la página de error.
   *
   * Si no se especifica, se utilizará el mensaje obtenido del backend
   * o el mensaje alternativo configurado en fallbackMessage.
   *
   * Cuando se proporciona, tiene prioridad sobre ambos mensajes.
   */
  message?: string;
}
