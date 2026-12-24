
import { Injectable, signal } from '@angular/core';
import { ToastMessage } from '@shared/components/toast/models/toast.model';
import { ToastComponent } from '@shared/components/toast/toast.component';
import {
  TOAST_TYPE,
  TOAST_TYPE_KEYS,
  ToastType
} from '@shared/components/toast/types/toast.type';



/**
 * Servicio compartido para gestionar las notificaciones Toast
 * de la aplicación.
 *
 * Permite mostrar notificaciones de diferentes tipos:
 * - SUCCESS: operación realizada correctamente.
 * - ERROR: se ha producido un error.
 * - INFO: información relevante para el usuario.
 * - WARNING: advertencia sobre una operación o situación.
 *
 * Utiliza Angular Signals para mantener el estado de la notificación
 * y facilitar su comunicación con ToastComponent.
 *
 * Las notificaciones se muestran mediante ToastComponent, que
 * admite la traducción de los mensajes utilizando los archivos
 * de internacionalización almacenados en public/i18n/.
 *
 * Cada notificación permanece visible durante 4 segundos.
 * Si se muestra una nueva notificación, el temporizador anterior
 * se reinicia.
 *
 * @see ToastComponent
 * @see ToastMessage
 * @see ToastType
 * @see TOAST_TYPE_KEYS
 * @see {@link ../public/i18n}
 * @see https://ngx-translate.org/
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root',
})
export class ToastService {

  // ============================================================
  // STATE
  // ============================================================

  /**
   * Estado privado de la notificación actual.
   *
   * Contiene los datos del Toast que debe mostrarse o null
   * cuando no existe ninguna notificación activa.
   */
  private readonly _toast = signal<ToastMessage | null>(null);

  /**
   * Signal de solo lectura que expone la notificación actual.
   *
   * Permite que los componentes consumidores consulten los
   * cambios de estado sin poder modificar directamente el signal.
   */
  readonly toast = this._toast.asReadonly();

  /**
   * Identificador del temporizador encargado de cerrar
   * automáticamente la notificación.
   *
   * Se conserva para poder cancelar el temporizador anterior
   * cuando se muestra una nueva notificación o se cierra
   * manualmente el Toast.
   */
  private timeout?: ReturnType<typeof setTimeout>;


  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Muestra una notificación de tipo SUCCESS.
   *
   * Se utiliza para informar al usuario de que una operación
   * se ha completado correctamente.
   *
   * @param message Mensaje que se mostrará en la notificación.
   *
   * @example
   * this.toastService.success('Rol técnico creado correctamente.');
   */
  success(message: string): void {
    this.show(TOAST_TYPE.success, message);
  }

  /**
   * Muestra una notificación de tipo ERROR.
   *
   * Se utiliza para informar al usuario de que una operación
   * no se ha podido completar correctamente.
   *
   * @param message Mensaje que se mostrará en la notificación.
   *
   * @example
   * this.toastService.error('No ha sido posible guardar los cambios.');
   */
  error(message: string): void {
    this.show(TOAST_TYPE.error, message);
  }

  /**
   * Muestra una notificación de tipo INFO.
   *
   * Se utiliza para proporcionar información relevante
   * al usuario sin indicar necesariamente un error o advertencia.
   *
   * @param message Mensaje que se mostrará en la notificación.
   *
   * @example
   * this.toastService.info('La operación se está procesando.');
   */
  info(message: string): void {
    this.show(TOAST_TYPE.info, message);
  }

  /**
   * Muestra una notificación de tipo WARNING.
   *
   * Se utiliza para advertir al usuario sobre una situación
   * que requiere su atención.
   *
   * @param message Mensaje que se mostrará en la notificación.
   *
   * @example
   * this.toastService.warning('Algunos campos están pendientes de revisar.');
   */
  warning(message: string): void {
    this.show(TOAST_TYPE.warning, message);
  }

  /**
   * Cierra la notificación actual y cancela el temporizador
   * asociado a su cierre automático.
   *
   * Si no existe ninguna notificación activa, simplemente
   * mantiene el estado del Toast a null.
   *
   * @example
   * this.toastService.dismiss();
   */
  dismiss(): void {
    clearTimeout(this.timeout);
    this._toast.set(null);
  }


  // ============================================================
  // PRIVATE METHODS
  // ============================================================

  /**
   * Crea y muestra una notificación Toast.
   *
   * Flujo de ejecución:
   *
   * 1. Cancela el temporizador de la notificación anterior.
   * 2. Actualiza el estado con el tipo y el mensaje recibidos.
   * 3. Programa el cierre automático de la notificación
   *    después de 4 segundos.
   *
   * Si ya existe una notificación visible, esta se sustituye
   * por la nueva y comienza un nuevo periodo de visualización.
   *
   * @param type Tipo de notificación que se desea mostrar.
   * @param message Mensaje que se mostrará al usuario.
   *
   * @example
   * this.show(TOAST_TYPE.success, 'Operación completada.');
   */
  private show(type: ToastType, message: string): void {

    // Step 1. Cancelar el temporizador anterior.
    clearTimeout(this.timeout);

    // Step 2. Actualizar el estado de la notificación.
    this._toast.set({ type, message });

    // Step 3. Programar el cierre automático después de 4 segundos.
    this.timeout = setTimeout(() => {
      this.dismiss();
    }, 4000);
  }
}
