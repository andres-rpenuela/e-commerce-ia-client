/**
 * Representa la posición de un elemento dentro de una lista Drag & Drop.
 *
 * @since 1.0.0
 */
export interface DragDropPosition {

  /** Índice original del elemento. */
  readonly previousIndex: number;

  /** Índice de destino del elemento. */
  readonly currentIndex: number;
}
