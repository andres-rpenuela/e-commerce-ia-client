
import { Injectable } from '@angular/core';

/**
 * Servicio con operaciones comunes para la gestión de paginación.
 *
 * Centraliza las validaciones y los cambios de página y tamaño,
 * delegando en el componente consumidor la actualización de datos.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class PaginationService {

  // ============================================================
  // PAGE VALIDATION
  // ============================================================

  /**
   * Comprueba si una página puede seleccionarse.
   *
   * @param page Página solicitada (base cero).
   * @param currentPage Página actualmente seleccionada.
   * @param totalPages Número total de páginas.
   * @param loading Indica si existe una petición en curso.
   * @returns true si la página es válida y puede seleccionarse.
   */
  canChangePage(
    page: number,
    currentPage: number,
    totalPages: number,
    loading: boolean
  ): boolean {
    return (
      Number.isInteger(page) &&
      page >= 0 &&
      page < totalPages &&
      page !== currentPage &&
      !loading
    );
  }

  /**
   * Comprueba si un tamaño de página es válido.
   *
   * @param size Tamaño solicitado.
   * @param currentSize Tamaño actualmente seleccionado.
   * @param loading Indica si existe una petición en curso.
   * @param maxSize Tamaño máximo permitido.
   * @returns true si el tamaño puede modificarse.
   */
  canChangePageSize(
    size: number,
    currentSize: number,
    loading: boolean,
    maxSize = 100
  ): boolean {
    return (
      Number.isInteger(size) &&
      size >= 1 &&
      size <= maxSize &&
      size !== currentSize &&
      !loading
    );
  }
}
