import { DragDropItem } from './drag-drop-item.model';
import { DragDropOperation } from '../types/drag-drop-operation.type';

/**
 * Contexto utilizado para validar una operación Drag & Drop.
 *
 * Proporciona información sobre el elemento afectado, las listas
 * involucradas y la operación que se desea ejecutar.
 *
 * @template T Tipo de elemento gestionado por el selector.
 * @since 1.0.0
 */
export interface DragDropValidationContext<T extends DragDropItem> {

  /** Elemento sobre el que se realiza la operación. */
  readonly item: T;

  /** Elementos disponibles antes de ejecutar la operación. */
  readonly sourceItems: readonly T[];

  /** Elementos seleccionados antes de ejecutar la operación. */
  readonly targetItems: readonly T[];

  /** Lista de origen de la operación. */
  readonly source: 'available' | 'selected';

  /** Lista de destino de la operación. */
  readonly target: 'available' | 'selected';

  /** Operación que se desea ejecutar. */
  readonly operation: DragDropOperation;
}
