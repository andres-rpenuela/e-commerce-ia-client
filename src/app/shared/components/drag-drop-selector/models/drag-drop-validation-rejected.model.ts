import { DragDropItem } from './drag-drop-item.model';
import { DragDropOperation } from '../types/drag-drop-operation.type';
import { DragDropValidationResult } from './drag-drop-validation-result.model';

/**
 * Representa una operación Drag & Drop rechazada por la validación.
 *
 * @template T Tipo de elemento gestionado por el selector.
 * @since 1.0.0
 */
export interface DragDropValidationRejected<T extends DragDropItem> {

  /** Elemento sobre el que se intentó realizar la operación. */
  readonly item: T;

  /** Operación que se intentó ejecutar. */
  readonly operation: DragDropOperation;

  /** Resultado de la validación que provocó el rechazo. */
  readonly validation: DragDropValidationResult;
}
