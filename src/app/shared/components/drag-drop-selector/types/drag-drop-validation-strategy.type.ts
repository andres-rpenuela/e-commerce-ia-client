import { Observable } from 'rxjs';

import { DragDropItem } from '../models/drag-drop-item.model';
import { DragDropValidationContext } from '../models/drag-drop-validation-context.model';
import { DragDropValidationResult } from '../models/drag-drop-validation-result.model';

/**
 * Define la estrategia encargada de validar operaciones Drag & Drop.
 *
 * Permite implementar validaciones síncronas o asíncronas,
 * independientemente de su origen.
 *
 * @template T Tipo de elemento gestionado por el selector.
 * @since 1.0.0
 */
export type DragDropValidationStrategy<T extends DragDropItem> = (
  context: DragDropValidationContext<T>,
) =>
  | DragDropValidationResult
  | Observable<DragDropValidationResult>
  | Promise<DragDropValidationResult>;
