
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { JsonPipe } from '@angular/common';

import { FunctionalRoleService } from '../../servicies/functional-role-service';
import { FunctionalRoleBasic } from '../../models/functional-role.model';

import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';

import { PageResponse } from '@shared/models/page-response.model';
import { PageHeaderActionType } from '@shared/types/page-header-action.type';
import { FormMode } from '@shared/types/form-mode.type';

import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';

import { AclPageHeaderComponent } from '@shared/components/acl-page-header/acl-page-header.component';
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PaginationService } from '@shared/servicies/pagination/pagination';
import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';
import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';

/**
 * Componente encargado de mostrar y gestionar el listado
 * paginado de roles funcionales.
 *
 * <p>Permite consultar los roles funcionales mediante paginación
 * en servidor, modificar el tamaño de página y navegar entre
 * las páginas disponibles.</p>
 *
 * <p>También sincroniza la información del listado con la cabecera
 * compartida mediante {@link PageHeaderService}.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'functional-rol-list',
  standalone: true,
  imports: [
    TranslatePipe,
    AclPageHeaderComponent,
    SpinnerComponent,
    JsonPipe,
    PaginationComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './functional-role-list.component.html',
  styleUrl: './functional-role-list.component.css',
})
export default class FunctionalRoleListComponent implements OnInit {
  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Servicio encargado de consultar los roles funcionales. */
  private readonly functionalRoleService = inject(FunctionalRoleService);

  /** Servicio encargado de gestionar la información de la cabecera. */
  protected readonly pageHeaderService = inject(PageHeaderService);

  /** Servicio para la gestion de paginacion */
  private readonly paginationService = inject(PaginationService);

  /** Servicio compartido encargado de gestionar los errores HTTP. */
  private readonly httpErrorHandler = inject(HttpErrorHandlerService);

  /** Servicio de enrutamiento para navegar entre vistas. */
  private readonly router = inject(Router);

  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);

  // ============================================================
  // STATE
  // ============================================================

  /** Roles funcionales correspondientes a la página actual. */
  readonly functionalRoleBasicList = signal<FunctionalRoleBasic[]>([]);

  /** Número de página actual. La primera página corresponde al índice 0. */
  readonly currentPage = signal<number>(0);

  /** Número máximo de elementos que se solicitan por página. */
  readonly pageSize = signal<number>(10);

  /** Número total de roles funcionales existentes en el backend. */
  readonly totalItems = signal<number>(0);

  /** Número total de páginas disponibles. */
  readonly totalPages = signal<number>(0);

  /** Indica si existe una página anterior. */
  readonly hasPrevious = signal<boolean>(false);

  /** Indica si existe una página siguiente. */
  readonly hasNext = signal<boolean>(false);

  /** Indica si existe una petición HTTP en curso. */
  readonly loading = signal<boolean>(false);

  private readonly confirmDialogService =  inject(ConfirmDialogService);
  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Catálogo de iconos utilizados en el componente. */
  protected readonly ICON_SOLID = ICON_SOLID;

  /** Modos de formulario disponibles en la aplicación. */
  protected readonly FormMode = FormMode;

  /** Carga de la libreria de Mach */
  protected readonly Math = Math;

  /** Tamaño máximo de página admitido por la paginación del backend. */
  private readonly MAX_PAGE_SIZE = 100;

  /** Tamaños de página habituales disponibles para el usuario. */
  private readonly DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100];

  // ============================================================
  // COMPUTED
  // ============================================================

  /**
   * Opciones disponibles para seleccionar el tamaño de página.
   *
   * <p>Las opciones se calculan dinámicamente en función del número
   * total de registros.</p>
   *
   * <p>Cuando el total de registros es inferior al máximo permitido,
   * también se ofrece la posibilidad de mostrar todos los elementos
   * en una única página.</p>
   *
   * <p>Se conserva siempre el tamaño actualmente seleccionado para
   * evitar que desaparezca del selector mientras se actualizan
   * los datos.</p>
   */
  readonly pageSizeOptions = computed<number[]>(() => {
    const total = this.totalItems();
    const currentSize = this.pageSize();

    const options = this.DEFAULT_PAGE_SIZE_OPTIONS.filter(
      (size) => size <= this.MAX_PAGE_SIZE && size < total,
    );

    if (total > 0 && total <= this.MAX_PAGE_SIZE) {
      options.push(total);
    }

    options.push(currentSize);

    return [...new Set(options)].sort((a, b) => a - b);
  });

  /**
   * Primer elemento que se muestra en la página actual.
   *
   * <p>Si no existen registros, devuelve 0.</p>
   */
  readonly firstItem = computed(() =>
    this.totalItems() === 0 ? 0 : this.currentPage() * this.pageSize() + 1,
  );

  /**
   * Último elemento que se muestra en la página actual.
   *
   * <p>El resultado nunca supera el número total de registros.</p>
   */
  readonly lastItem = computed(() =>
    Math.min((this.currentPage() + 1) * this.pageSize(), this.totalItems()),
  );

  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {
    /**
     * Sincroniza los datos de paginación y el estado de carga
     * con la cabecera compartida.
     *
     * <p>El total mostrado corresponde al número total de registros
     * del backend, no al número de elementos de la página actual.</p>
     */
    effect(() => {
      const totalItems = this.totalItems();
      const loading = this.loading();

      this.pageHeaderService.setHeader({
        icon: ICON_SOLID.SHIELD_HALVED,
        title: 'functionalRole.list.title',
        subtitle: 'functionalRole.list.subtitle',
        totalItems,
        loading,

        actions: [
          {
            type: PageHeaderActionType.CREATE,
            label: 'common.actions.create',
            icon: ICON_SOLID.PLUS,
            route: '/functional-role/create',
            variant: 'primary',
          },
          {
            type: PageHeaderActionType.REFRESH,
            label: 'common.actions.refresh',
            route: '/functional-role/list',
            variant: 'outline',
          },
        ],
      });
    });

    /**
     * Escucha las acciones emitidas desde la cabecera compartida.
     *
     * <p>La acción REFRESH fuerza una nueva consulta al backend,
     * conservando la página y el tamaño seleccionados.</p>
     */
    this.pageHeaderService.actionTriggered$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((action) => {
        switch (action.type) {
          case PageHeaderActionType.REFRESH:
            this.loadFunctionalRoles(true);
            break;

          case PageHeaderActionType.DELETE:
            // TODO: Implementar la eliminación de roles funcionales.
            break;
        }
      });

    /**
     * Limpia la información de la cabecera cuando se destruye
     * el componente.
     */
    this.destroyRef.onDestroy(() => {
      this.pageHeaderService.clear();
    });
  }

  // ============================================================
  // LIFECYCLE
  // ============================================================

  /**
   * Inicializa el componente.
   *
   * <p>Solicita la primera página de roles funcionales al backend.</p>
   *
   * @returns void
   * @since 1.0.0
   */
  ngOnInit(): void {
    this.loadFunctionalRoles();
  }

  /**
   * Solicita confirmación antes de eliminar un rol funcional.
   */
  async deleteFunctionalRole(): Promise<void> {

    const confirmed = await this.confirmDialogService.confirm({
      title: 'Eliminar rol funcional',
      message: '¿Estás seguro de que deseas eliminar este rol funcional? Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
      confirmVariant: 'danger'
    });

    if (!confirmed) {
      return;
    }

    // Ejecutar eliminación mediante el servicio correspondiente.
    // this.functionalRoleService.delete(...);
  }

  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Navigates to the functional role detail page.
   *
   * @param id Functional role identifier.
   */
  onShow(id: number): void {
    this.router.navigate(['/functional-role/show', id]);
  }

  /**
   * Navigates to the functional role edit page.
   *
   * @param id Functional role identifier.
   */
  onEdit(id: number): void {
    this.router.navigate(['/functional-role/edit', id]);
  }

  /**
   * Solicita confirmación antes de eliminar un rol técnico.
   *
   * @param id Identificador del rol técnico.
   */
  async onDelete(id: number): Promise<void> {

    const confirmed = await this.confirmDialogService.confirm({
      title: 'Eliminar rol funcional',
      message: '¿Estás seguro de que deseas eliminar este rol técnico? Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
      confirmVariant: 'danger'
    });

    if (!confirmed) {
      return;
    }

    // Ejecutar eliminación.
    //this.functionalRoleService.delete(id);
  }
  // ============================================================
  // NAVIGATION
  // ============================================================

  /**
   * Navega al formulario de creación de un rol funcional.
   *
   * @returns void
   * @since 1.0.0
   */
  protected onCreate(): void {
    this.router.navigate(['/functional-role/create']);
  }

  // ============================================================
  // PAGINATION
  // ============================================================

  /**
   * Cambia a la página solicitada desde el componente de paginación.
   *
   * @param page Índice de la página de destino (base cero).
   */
  protected changePage(page: number): void {
    if (
      !this.paginationService.canChangePage(
        page,
        this.currentPage(),
        this.totalPages(),
        this.loading(),
      )
    ) {
      return;
    }

    this.currentPage.set(page);
    this.loadFunctionalRoles();
  }

  /**
   * Actualiza el tamaño de página seleccionado.
   *
   * Al modificar el tamaño, se vuelve a la primera página.
   *
   * @param size Nuevo tamaño de página.
   */
  protected changePageSize(size: number): void {
    if (!this.paginationService.canChangePageSize(size, this.pageSize(), this.loading())) {
      return;
    }

    this.pageSize.set(size);
    this.currentPage.set(0);

    this.loadFunctionalRoles();
  }

  // ============================================================
  // PRIVATE METHODS
  // ============================================================

  /**
   * Recupera los roles funcionales correspondientes a la página
   * y al tamaño actualmente seleccionados.
   *
   * <p>La respuesta del backend contiene tanto los elementos de
   * la página actual como los metadatos de paginación.</p>
   *
   * <p>Cuando {@code forceRefresh} es true, se solicita al servicio
   * que omita la caché y consulte nuevamente el backend.</p>
   *
   * @param forceRefresh indica si debe forzarse una consulta HTTP
   * @returns void
   * @since 1.0.0
   */
  private loadFunctionalRoles(forceRefresh: boolean = false): void {
    // Evitar solicitudes simultáneas desde el componente.
    if (this.loading()) {
      return;
    }

    this.loading.set(true);

    this.functionalRoleService
      .findAllFunctionalRoleBasic(forceRefresh, this.currentPage(), this.pageSize())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        /**
         * Actualiza el listado y los metadatos de paginación
         * con la respuesta recibida del backend.
         */
        next: (response: PageResponse<FunctionalRoleBasic>) => {
          console.log('PAGINATION RESPONSE', {
            requestedPageSize: this.pageSize(),
            responseSize: response.size,
            contentLength: response.content.length,
            totalElements: response.totalElements,
            totalPages: response.totalPages,
          });

          // Actualizar los elementos de la página actual.
          this.functionalRoleBasicList.set(response.content);

          // Actualizar los metadatos de paginación.
          this.currentPage.set(response.page);
          this.pageSize.set(response.size);

          this.totalItems.set(response.totalElements);
          this.totalPages.set(response.totalPages);

          this.hasPrevious.set(response.hasPrevious);
          this.hasNext.set(response.hasNext);
        },

        /**
         * Gestiona los errores producidos durante la consulta.
         */
        error: (error) => {
          this.httpErrorHandler.handle(error, {
            redirectTo: {
              path: ['/error'],
              title: 'Error al cargar roles funcionales',
              message:
                'Se ha producido un error al intentar cargar el listado de roles funcionales. Por favor, inténtelo de nuevo más tarde.',
            },
          });
        },
      });
  }
}
