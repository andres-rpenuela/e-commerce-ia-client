import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { HttpErrorHandlerOptions } from '@shared/models/http-error-handler-options.interface';
import { ToastService } from '@shared/servicies/toast/toast-service';

/**
 * Servicio compartido para gestionar errores HTTP.
 *
 * Responsabilidades:
 * - Registrar los errores HTTP en consola.
 * - Gestionar errores de autenticación y autorización.
 * - Obtener los mensajes de error devueltos por el backend.
 * - Utilizar un mensaje alternativo cuando sea necesario.
 * - Mostrar notificaciones mediante ToastService.
 * - Gestionar redirecciones cuando sea necesario.
 *
 * Comportamiento:
 * - 401: redirige al login.
 * - 403: muestra un mensaje de acceso denegado o redirige
 *   a la página correspondiente si está configurado.
 * - Otros errores: muestra una notificación o redirige
 *   a una página de error si está configurado.
 *
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root',
})
export class HttpErrorHandlerService {
  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Servicio encargado de mostrar notificaciones. */
  private readonly _toastService = inject(ToastService);

  /** Servicio encargado de gestionar la navegación. */
  private readonly _router = inject(Router);

  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Gestiona un error producido durante una petición HTTP.
   *
   * Registra el error, obtiene el mensaje descriptivo y muestra una
   * notificación Toast. Cuando corresponde, realiza una redirección
   * según el código HTTP o las opciones configuradas.
   *
   * Flujo de ejecución:
   *
   * 1. Registra el error en consola.
   *
   * 2. Comprueba si se ha producido un error de conexión (status 0):
   *    - Si la redirección está activada, navega a la página de
   *      servidor no disponible.
   *    - En caso contrario, muestra una notificación Toast con el
   *      mensaje alternativo configurado o uno predeterminado.
   *
   * 3. Obtiene el mensaje descriptivo del error HTTP:
   *    - Prioriza los detalles específicos devueltos por el backend.
   *    - Si no existen detalles, utiliza el mensaje general del backend.
   *    - Si el backend no proporciona información, utiliza el fallback.
   *    - Si tampoco existe un fallback, utiliza un mensaje genérico.
   *
   * 4. Muestra una notificación Toast con el mensaje obtenido.
   *
   * 5. Comprueba si es un error de autenticación (401):
   *    - Redirige al usuario a la página de login.
   *
   * 6. Comprueba si es un error de autorización (403):
   *    - Si la redirección está activada, navega a la página de acceso denegado.
   *    - En caso contrario, mantiene la notificación Toast sin redirigir.
   *
   * 7. Para el resto de errores HTTP:
   *    - Si existe una redirección personalizada, navega a la página configurada.
   *    - Envía el título y el mensaje mediante el estado de navegación.
   *    - Si no existe redirección, mantiene únicamente la notificación Toast.
   *
   * @param error Error HTTP recibido durante la petición.
   * @param options Opciones para personalizar el tratamiento del error.
   *
   * @example
   * // Caso 1. Error general con notificación:
   * error: error => this.httpErrorHandler.handle(error, {
   *   fallbackMessage: 'No ha sido posible eliminar el rol técnico.'
   * })
   *
   * @example
   * // Caso 2. Error 403 con notificación:
   * error: error => this.httpErrorHandler.handle(error)
   *
   * @example
   * // Caso 3. Error 403 con notificación y redirección:
   * error: error => this.httpErrorHandler.handle(error, {
   *   redirectOnForbidden: true
   * })
   *
   * @example
   * // Caso 4. Error general con notificación y redirección personalizada:
   * error: error => this.httpErrorHandler.handle(error, {
   *   fallbackMessage: 'No ha sido posible obtener los permisos.',
   *   redirectTo: {
   *     path: ['/error-message'],
   *     title: 'Error al cargar los permisos',
   *     message: 'No ha sido posible recuperar la información.'
   *   }
   * })
   *
   * @example
   * // Caso 5. Error de conexión con notificación:
   * error: error => this.httpErrorHandler.handle(error, {
   *   fallbackMessage: 'No se ha podido conectar con el servidor.'
   * })
   *
   * @example
   * // Caso 6. Error de conexión con redirección:
   * error: error => this.httpErrorHandler.handle(error, {
   *   redirectOnServerUnavailable: true
   * })
   *
   * @since 1.0.0
   *
   * @remarks
   * La notificación Toast se invoca antes de cualquier redirección HTTP,
   * excepto cuando se activa la redirección por error de conexión (status 0).
   * En este último caso, se muestra la página de servidor no disponible
   * en lugar de la notificación.
   *
   * Para garantizar que las notificaciones permanezcan visibles durante
   * la navegación, el componente Toast debe estar alojado en un componente
   * global que no se destruya al cambiar de ruta.
   *
   * Nota: En el futuro se puede incorporar soporte para claves de
   * traducción mediante un servicio de internacionalización.
   */
  public handle(
    error: HttpErrorResponse,
    options: HttpErrorHandlerOptions = {}
  ): void {

    // Step 1. Registrar el error.
    console.error('Error en la petición HTTP', error);

    // Step 2. Gestionar errores de conexión.
    if (error.status === 0) {

      // Redirigir si se ha solicitado una página específica.
      if (options.redirectOnServerUnavailable) {
        this._router.navigate([
          options.redirectOnServerUnavailablePath ?? '/server-unavailable'
        ]);

        return;
      }

      // Mostrar una notificación si no se ha configurado la redirección.
      this._toastService.error(
        options.fallbackMessage ??
        'No se ha podido establecer conexión con el servidor.'
      );

      this._router.navigate(['/error']);

      return;
    }

    // Step 3. Obtener el mensaje descriptivo del error.
    const message = this._getErrorMessage(
      error.error,
      options.fallbackMessage
    );

    // Step 4. Mostrar la notificación.
    this._toastService.error(message);

    // Step 5. Gestionar errores de autenticación.
    if (error.status === 401) {
      this._router.navigate(['/login']);
      return;
    }

    // Step 6. Gestionar errores de autorización.
    if (error.status === 403) {
      this._handleForbidden(options);
      return;
    }

    // Step 7. Gestionar redirecciones personalizadas.
    if (options.redirectTo) {
      const {
        path,
        title,
        message: redirectMessage
      } = options.redirectTo;

      this._router.navigate(path, {
        state: {
          title,
          message: redirectMessage ?? message
        }
      });
    }
  }

  // ============================================================
  // PRIVATE METHODS
  // ============================================================

  /**
   * Gestiona los errores de autorización (403).
   *
   * Si la redirección está activada, navega a la página
   * configurada. En caso contrario, muestra una notificación.
   *
   * @param options Opciones de tratamiento del error.
   */
  private _handleForbidden(options: HttpErrorHandlerOptions): void {
    // Step 1. Comprobar si la redirección está activada.
    if (options.redirectOnForbidden) {
      this._router.navigate([options.redirectOnForbiddenPath ?? '/access-denied']);

      return;
    }

    // Step 2. Mostrar notificación.
    this._toastService.error('No tienes permisos para realizar esta acción.');
  }

  /**
   * Obtiene el mensaje que debe mostrarse al usuario a partir
   * de la respuesta de error HTTP.
   *
   * Prioridad de los mensajes:
   * 1. Detalles específicos del error devueltos por el backend.
   * 2. Mensaje general del error devuelto por el backend.
   * 3. Mensaje alternativo configurado mediante fallbackMessage.
   * 4. Mensaje genérico predeterminado.
   *
   * @param body Cuerpo de la respuesta HTTP.
   * @param fallbackMessage Mensaje alternativo cuando el backend
   *                        no proporciona información del error.
   * @returns Mensaje descriptivo que debe mostrarse al usuario.
   */
  private _getErrorMessage(body: unknown, fallbackMessage?: string): string {
    // Step 1. Comprobar si el cuerpo tiene la estructura de error esperada.
    if (this._isApiErrorBody(body)) {
      // Step 1.1. Priorizar los detalles específicos del error.
      if (body.details?.length) {
        return body.details.map((detail) => `${detail.field}: ${detail.message}`).join('\n');
      }

      // Step 1.2. Utilizar el mensaje general del backend.
      if (body.message?.trim()) {
        return body.message;
      }
    }

    // Step 2. Utilizar el mensaje alternativo si está configurado.
    if (fallbackMessage?.trim()) {
      return fallbackMessage;
    }

    // Step 3. Utilizar el mensaje genérico como último recurso.
    return 'Ha ocurrido un error inesperado.';
  }

  /**
   * Comprueba si el cuerpo de la respuesta tiene la estructura
   * esperada para los errores devueltos por el backend.
   *
   * @param body Cuerpo de la respuesta HTTP.
   * @returns true si contiene un objeto de error válido.
   */
  private _isApiErrorBody(body: unknown): body is {
    message?: string;
    details?: {
      field: string;
      message: string;
    }[];
  } {
    // Step 1. Comprobar que sea un objeto.
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return false;
    }

    const candidate = body as Record<string, unknown>;

    // Step 2. Validar el mensaje general.
    if (candidate['message'] !== undefined && typeof candidate['message'] !== 'string') {
      return false;
    }

    // Step 3. Validar los detalles del error.
    if (candidate['details'] !== undefined) {
      if (!Array.isArray(candidate['details'])) {
        return false;
      }

      return candidate['details'].every(
        (detail) =>
          typeof detail === 'object' &&
          detail !== null &&
          !Array.isArray(detail) &&
          typeof detail['field'] === 'string' &&
          typeof detail['message'] === 'string',
      );
    }

    return true;
  }
}

/**
 * Flujo de ejecucion
 * ```
 *             Error HTTP
 *                   |
 *                   v
 *           ¿Código de estado?
 *                   |
 *        +----------+----------+
 *        |          |          |
 *       401        403       Otros
 *        |          |          |
 *        v          v          v
 *      Login    ¿Redirigir?  Obtener mensaje
 *                   |          |
 *              +----+----+     v
 *              |         |  ¿redirectTo?
 *             Sí         No     |
 *              |         |   +--+--+
 *              v         v   |     |
 *        AccessDenied   Toast Sí    No
 *                          |     |
 *                          v     v
 *                       Error  Toast
 *                       Page
 * ```
 */
