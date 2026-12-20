/**
 * Define las restricciones aplicables a las transferencias
 * de elementos del selector Drag & Drop.
 *
 * @since 1.0.0
 */
export interface DragDropTransferConstraints {

  /** Número máximo de elementos que pueden seleccionarse. */
  readonly maxSelectedItems?: number;

  /** Número mínimo de elementos que deben permanecer seleccionados. */
  readonly minSelectedItems?: number;

  /** Indica si se permite transferir todos los elementos simultáneamente. */
  readonly allowTransferAll: boolean;
}
