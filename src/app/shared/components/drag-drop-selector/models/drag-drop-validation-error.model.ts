/**
 * Representa un error producido durante la validación Drag & Drop.
 *
 * @since 1.0.0
 */
export interface DragDropValidationError {

  /** Código identificativo del error. */
  readonly code: string;

  /** Mensaje descriptivo del error. */
  readonly message: string;
}
