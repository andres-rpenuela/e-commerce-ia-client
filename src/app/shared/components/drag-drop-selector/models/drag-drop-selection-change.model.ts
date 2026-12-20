import { DragDropItem } from './drag-drop-item.model';

/**
 * Representa un cambio en la selección de elementos.
 *
 * @template T Tipo de elemento gestionado por el selector.
 * @since 1.0.0
 */
export interface DragDropSelectionChange<T extends DragDropItem> {

  /** Elementos seleccionados actualmente. */
  readonly selectedItems: readonly T[];

  /** Identificadores de los elementos seleccionados. */
  readonly selectedIds: readonly (string | number)[];
}
