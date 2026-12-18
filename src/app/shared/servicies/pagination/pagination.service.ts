
import { Injectable, computed, signal } from '@angular/core';

/**
 * Servicio con operaciones comunes para la gestión de paginación.
 *
 * Centraliza las opciones, validaciones y cambios de tamaño de página,
 * delegando en el componente consumidor la navegación y actualización
 * de los datos.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class PaginationService {

  /** Tamaños de página disponibles por defecto. */
  private readonly DEFAULT_PAGE_SIZE_OPTIONS: number[] = [5, 10, 20, 50];

  /** Tamaño máximo de página permitido. */
  readonly MAX_PAGE_SIZE = 100;

  /** Número total de registros. */
  readonly totalItems = signal<number>(0);

  /** Tamaño de página seleccionado. */
  readonly pageSize = signal<number>(10);

  // ============================================================
  // PAGE SIZE OPTIONS
  // ============================================================

  /**
   * Opciones disponibles para seleccionar el tamaño de página.
   *
   * Se calculan dinámicamente en función del número total de registros.
   *
   * Cuando el total de registros es inferior al máximo permitido,
   * se ofrece también la posibilidad de mostrar todos los elementos.
   *
   * Se conserva siempre el tamaño actualmente seleccionado para
   * evitar que desaparezca del selector durante las actualizaciones.
   */
  readonly pageSizeOptions = computed<number[]>(() => {
    const total = this.totalItems();
    const currentSize = this.pageSize();

    const options = this.DEFAULT_PAGE_SIZE_OPTIONS.filter(
      size => size <= this.MAX_PAGE_SIZE && size < total
    );

    if (total > 0 && total <= this.MAX_PAGE_SIZE) {
      options.push(total);
    }

    options.push(currentSize);

    return [...new Set(options)].sort((a, b) => a - b);
  });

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
   * Comprueba si un tamaño de página puede seleccionarse.
   *
   * @param size Tamaño solicitado.
   * @param currentSize Tamaño actualmente seleccionado.
   * @param loading Indica si existe una petición en curso.
   * @returns true si el tamaño puede modificarse.
   */
  canChangePageSize(
    size: number,
    currentSize: number,
    loading: boolean
  ): boolean {
    return (
      Number.isInteger(size) &&
      size >= 1 &&
      size <= this.MAX_PAGE_SIZE &&
      size !== currentSize &&
      !loading
    );
  }

  // ============================================================
  // STATE MANAGEMENT
  // ============================================================

  /**
   * Actualiza el número total de registros.
   *
   * @param total Número total de registros.
   */
  setTotalItems(total: number): void {
    this.totalItems.set(Math.max(0, total));
  }

  /**
   * Actualiza el tamaño de página seleccionado.
   *
   * @param size Nuevo tamaño de página.
   * @returns true si el tamaño se ha actualizado.
   */
  setPageSize(size: number): boolean {
    if (
      !Number.isInteger(size) ||
      size < 1 ||
      size > this.MAX_PAGE_SIZE
    ) {
      return false;
    }

    this.pageSize.set(size);
    return true;
  }
}
