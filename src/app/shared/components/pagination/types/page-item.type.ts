/**
 * Representa un elemento de la navegación por páginas.
 *
 * Puede ser un número de página o un separador visual.
 */
export type PaginationItem =
  | { type: 'page'; value: number }
  | { type: 'ellipsis'; value: string };
