
import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PaginationItem } from '@shared/components/pagination/types/page-item.type';

/**
 * Componente compartido encargado de representar los controles
 * de paginación de los listados de la aplicación.
 *
 * <p>Permite visualizar el rango de registros, seleccionar el
 * tamaño de página y navegar entre las páginas disponibles.</p>
 *
 * <p>El componente no gestiona peticiones HTTP ni mantiene el
 * estado de paginación. Recibe los datos mediante inputs y
 * comunica las interacciones mediante outputs.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'shared-pagination',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './pagination.component.html'
})
export class PaginationComponent {

  // ============================================================
  // INPUTS
  // ============================================================

  /** Página actual, utilizando índice basado en cero. */
  readonly currentPage = input.required<number>();

  /** Número de elementos por página. */
  readonly pageSize = input.required<number>();

  /** Número total de elementos disponibles. */
  readonly totalItems = input.required<number>();

  /** Número total de páginas disponibles. */
  readonly totalPages = input.required<number>();

  /** Indica si existe una página anterior. */
  readonly hasPrevious = input.required<boolean>();

  /** Indica si existe una página siguiente. */
  readonly hasNext = input.required<boolean>();

  /** Indica si hay una petición en curso. */
  readonly loading = input<boolean>(false);

  /** Opciones disponibles para seleccionar el tamaño de página. */
  readonly pageSizeOptions = input<number[]>([5, 10, 20, 50, 100]);


  // ============================================================
  // OUTPUTS
  // ============================================================

  /** Emite el índice de la página a la que se desea navegar. */
  readonly pageChange = output<number>();

  /** Emite el nuevo tamaño de página seleccionado. */
  readonly pageSizeChange = output<number>();


  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Número máximo de botones numéricos que se muestran en la navegación. */
  private readonly MAX_VISIBLE_PAGES = 5;


  // ============================================================
  // COMPUTED
  // ============================================================

  /**
   * Calcula el primer registro mostrado en la página actual.
   *
   * @returns Índice del primer registro o cero si no hay resultados.
   */
  readonly firstItem = computed(() =>
    this.totalItems() === 0
      ? 0
      : this.currentPage() * this.pageSize() + 1
  );

  /**
   * Calcula el último registro mostrado en la página actual.
   *
   * @returns Índice del último registro mostrado.
   */
  readonly lastItem = computed(() =>
    Math.min(
      (this.currentPage() + 1) * this.pageSize(),
      this.totalItems()
    )
  );

  /**
   * Genera los botones numéricos y separadores de la navegación.
   *
   * <p>Cuando existen muchas páginas, muestra las páginas iniciales,
   * finales y las más próximas a la página actual, utilizando
   * separadores cuando sea necesario.</p>
   *
   * @returns Elementos que deben representarse en la navegación.
   */
  readonly paginationItems = computed<PaginationItem[]>(() => {
    const total = this.totalPages();

    if (total <= 0) {
      return [];
    }

    const current = this.currentPage() + 1;

    if (total <= this.MAX_VISIBLE_PAGES + 2) {
      return Array.from({ length: total }, (_, index) => ({
        type: 'page' as const,
        value: index + 1
      }));
    }

    const pages = new Set<number>([1, total]);

    let start = Math.max(2, current - 1);
    let end = Math.min(total - 1, current + 1);

    // Mantener una ventana de páginas equilibrada en los extremos.
    if (current <= 3) {
      start = 2;
      end = Math.min(total - 1, 4);
    } else if (current >= total - 2) {
      start = Math.max(2, total - 3);
      end = total - 1;
    }

    for (let page = start; page <= end; page++) {
      pages.add(page);
    }

    const orderedPages = [...pages].sort((a, b) => a - b);
    const items: PaginationItem[] = [];

    orderedPages.forEach((page, index) => {
      if (index > 0) {
        const previousPage = orderedPages[index - 1];

        if (page - previousPage > 1) {
          items.push({
            type: 'ellipsis',
            value: `ellipsis-${previousPage}`
          });
        }
      }

      items.push({
        type: 'page',
        value: page
      });
    });

    return items;
  });


  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Solicita navegar a una página determinada.
   *
   * @param page Página de destino, utilizando índice basado en cero.
   */
  onPageChange(page: number): void {
    if (
      this.loading() ||
      page < 0 ||
      page >= this.totalPages() ||
      page === this.currentPage()
    ) {
      return;
    }

    this.pageChange.emit(page);
  }

  /**
   * Solicita navegar a la página anterior.
   */
  onPrevious(): void {
    if (!this.hasPrevious() || this.loading()) {
      return;
    }

    this.onPageChange(this.currentPage() - 1);
  }

  /**
   * Solicita navegar a la página siguiente.
   */
  onNext(): void {
    if (!this.hasNext() || this.loading()) {
      return;
    }

    this.onPageChange(this.currentPage() + 1);
  }

  /**
   * Solicita modificar el tamaño de página.
   *
   * @param size Nuevo tamaño seleccionado.
   */
  onPageSizeChange(size: number): void {
    if (
      this.loading() ||
      !Number.isInteger(size) ||
      size < 1 ||
      !this.pageSizeOptions().includes(size) ||
      size === this.pageSize()
    ) {
      return;
    }

    this.pageSizeChange.emit(size);
  }
}
