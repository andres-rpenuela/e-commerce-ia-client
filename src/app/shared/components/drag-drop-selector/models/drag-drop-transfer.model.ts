import { DragDropItem } from './drag-drop-item.model';
import { DragDropPosition } from './drag-drop-position.model';
import { DragDropOperation } from '../types/drag-drop-operation.type';

/**
 * Representa una transferencia o reordenación de elementos
 * dentro del selector Drag & Drop.
 *
 * @template T Tipo de elemento gestionado por el selector.
 * @since 1.0.0
 */
export interface DragDropTransfer<T extends DragDropItem> {

  /** Elemento afectado por la operación. */
  readonly item: T;

  /** Tipo de operación realizada. */
  readonly operation: DragDropOperation;

  /** Posición del elemento antes y después del movimiento. */
  readonly position: DragDropPosition;

  /** Elementos disponibles después de la operación. */
  readonly availableItems: readonly T[];

  /** Elementos seleccionados después de la operación. */
  readonly selectedItems: readonly T[];
}
