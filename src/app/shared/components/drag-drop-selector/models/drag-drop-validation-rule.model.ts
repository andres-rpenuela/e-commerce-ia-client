/**
 * Define las operaciones permitidas para un elemento Drag & Drop.
 *
 * @since 1.0.0
 */
export interface DragDropValidationRule {

  /** Indica si necesita una validación adicional. */
  readonly requiresValidation: boolean;

  /** Indica si permite asignar el elemento. */
  readonly canAssign: boolean;

  /** Indica si permite eliminar el elemento de la selección. */
  readonly canRemove: boolean;

  /** Indica si permite modificar su posición. */
  readonly canReorder: boolean;
}
