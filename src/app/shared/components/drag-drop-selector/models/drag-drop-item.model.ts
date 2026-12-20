import { DragDropItemIdentity } from '@shared/components/drag-drop-selector/types/drag-drop-item-identity.type';

/**
 * Representa un elemento gestionable mediante el selector Drag & Drop.
 *
 * Define la información mínima necesaria para identificar y presentar
 * un elemento dentro del selector.
 *
 * No debe ser implementado directamente por los modelos de dominio.
 *
 * @since 1.0.0
 */
export interface DragDropItem {
  /** Identificador único del elemento. */
  readonly  id:  DragDropItemIdentity;

  /** Nombre descriptivo del elemento. */
  readonly label: string;

  /* Descripcion del eleemento */
  readonly description?: string;
}
