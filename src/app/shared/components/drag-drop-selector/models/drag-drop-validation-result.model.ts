import { DragDropValidationError } from './drag-drop-validation-error.model';

/**
 * Resultado de una validación Drag & Drop.
 *
 * @since 1.0.0
 */
export interface DragDropValidationResult {

  /** Indica si la operación puede ejecutarse. */
  readonly valid: boolean;

  /** Errores encontrados durante la validación. */
  readonly errors: readonly DragDropValidationError[];
}
