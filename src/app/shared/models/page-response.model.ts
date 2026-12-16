/**
 * Representa una respuesta paginada del backend.
 *
 * @template T Tipo de los elementos contenidos en la página.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface PageResponse<T> {

  /** Elementos correspondientes a la página actual. */
  content: T[];

  /** Indica si es la primera página. */
  first: boolean;

  /** Indica si existe una página posterior. */
  hasNext: boolean;

  /** Indica si existe una página anterior. */
  hasPrevious: boolean;

  /** Indica si es la última página. */
  last: boolean;

  /** Índice de la página actual (base cero). */
  page: number;

  /** Número máximo de elementos por página. */
  size: number;

  /** Número total de elementos disponibles. */
  totalElements: number;

  /** Número total de páginas disponibles. */
  totalPages: number;
}
