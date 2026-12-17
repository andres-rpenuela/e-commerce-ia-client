import { ConfirmDialogVariant } from '@shared/types/confirm-dialog.type';

/**
 * Configuración de una ventana de confirmación.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface ConfirmDialogConfig {

  /** Título de la ventana. */
  readonly title: string;

  /** Mensaje que se mostrará al usuario. */
  readonly message: string;

  /** Texto del botón de confirmación. */
  readonly confirmLabel?: string;

  /** Texto del botón de cancelación. */
  readonly cancelLabel?: string;

  /** Variante visual del botón de confirmación. */
  readonly confirmVariant?: ConfirmDialogVariant;
}
