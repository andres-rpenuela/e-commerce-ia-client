import { Injectable, signal } from '@angular/core';

import { ConfirmDialogConfig } from
    '@shared/models/confirm-dialog.model';

/**
 * Gestiona las ventanas de confirmación de la aplicación.
 *
 * Permite solicitar confirmación desde cualquier componente
 * y obtener el resultado mediante una Promise<boolean>.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class ConfirmDialogService {

  // ============================================================
  // STATE
  // ============================================================

  /** Configuración de la confirmación actualmente activa. */
  readonly dialog = signal<ConfirmDialogConfig | null>(null);

  // ============================================================
  // PRIVATE PROPERTIES
  // ============================================================

  /** Función encargada de resolver la promesa pendiente. */
  private resolveConfirmation?: (confirmed: boolean) => void;

  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Abre un diálogo de confirmación.
   *
   * @param config Configuración del diálogo.
   * @returns true si se confirma; false si se cancela.
   */
  confirm(config: ConfirmDialogConfig): Promise<boolean> {

    // Resuelve una posible confirmación anterior.
    this.resolveConfirmation?.(false);

    return new Promise<boolean>((resolve) => {

      this.resolveConfirmation = resolve;

      this.dialog.set({
        confirmLabel: 'Confirmar',
        cancelLabel: 'Cancelar',
        confirmVariant: 'primary',
        ...config
      });

    });
  }

  /**
   * Confirma la acción actual.
   */
  accept(): void {
    this.close(true);
  }

  /**
   * Cancela la acción actual.
   */
  cancel(): void {
    this.close(false);
  }

  // ============================================================
  // PRIVATE METHODS
  // ============================================================

  /**
   * Cierra el diálogo y resuelve la promesa pendiente.
   *
   * @param confirmed Resultado de la confirmación.
   */
  private close(confirmed: boolean): void {

    const resolve = this.resolveConfirmation;

    this.resolveConfirmation = undefined;

    this.dialog.set(null);

    resolve?.(confirmed);
  }
}
