import { DragDropItem } from './drag-drop-item.model';

/**
 * Representa el estado interno del selector Drag & Drop.
 *
 * Mantiene las listas de elementos disponibles y seleccionados,
 * así como el estado de las operaciones en curso.
 *
 * @template T Tipo de elemento gestionado por el selector.
 * @since 1.0.0
 */
export interface DragDropSelectorState<T extends DragDropItem> {

  /** Elementos disponibles para su selección. */
  readonly availableItems: readonly T[];

  /** Elementos seleccionados. */
  readonly selectedItems: readonly T[];

  /** Identificadores de los elementos seleccionados visualmente. */
  readonly selectedItemIds: readonly (string | number)[];

  /** Indica si existe una operación de validación en curso. */
  readonly validating: boolean;

  /** Indica si el selector está deshabilitado. */
  readonly disabled: boolean;

  /** Mensaje de error general del selector. */
  readonly errorMessage?: string;
}
