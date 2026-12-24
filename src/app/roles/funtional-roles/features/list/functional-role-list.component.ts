
import {
  Component,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';

import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { JsonPipe } from '@angular/common';

import { FunctionalRoleBasic } from '../../models/functional-role.model';

import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';
import { PaginationService } from '@shared/servicies/pagination/pagination.service';

import { PageResponse } from '@shared/components/pagination/models/page-response.model';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';
import { FORM_MODE } from '@shared/types/form-mode.type';

import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';

import { AclPageHeaderComponent } from '@shared/components/acl-page-header/acl-page-header.component';
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';
import { FunctionalRoleService } from '../../servicies/functional-role.service';

/**
 * Componente encargado de mostrar y gestionar el listado
 * paginado de roles funcionales.
 *
 * Permite consultar los roles funcionales mediante paginación
 * en servidor, modificar el tamaño de página y navegar entre
 * las páginas disponibles.
 *
 * También sincroniza la información del listado con la cabecera
 * compartida mediante {@link PageHeaderService}.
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
  providers: [PaginationService],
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

  /** Servicio encargado de gestionar la paginación. */
  protected readonly paginationService = inject(PaginationService);

  /** Servicio compartido encargado de gestionar los errores HTTP. */
  private readonly httpErrorHandler = inject(HttpErrorHandlerService);

  /** Servicio de enrutamiento para navegar entre vistas. */
  private readonly router = inject(Router);

  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);

  /** Servicio encargado de gestionar los diálogos de confirmación. */
  private readonly confirmDialogService = inject(ConfirmDialogService);


  // ============================================================
  // STATE
  // ============================================================

  /** Roles funcionales correspondientes a la página actual. */
  readonly functionalRoleBasicList = signal<FunctionalRoleBasic[]>([]);

  /** Número de página actual. La primera página corresponde al índice 0. */
  readonly currentPage = signal<number>(0);

  /** Número total de páginas disponibles. */
  readonly totalPages = signal<number>(0);

  /** Indica si existe una página anterior. */
  readonly hasPrevious = signal<boolean>(false);

  /** Indica si existe una página siguiente. */
  readonly hasNext = signal<boolean>(false);

  /** Indica si existe una petición HTTP en curso. */
  readonly loading = signal<boolean>(false);


  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Catálogo de iconos utilizados en el componente. */
  protected readonly ICON_SOLID = ICON_SOLID;

  /** Modos de formulario disponibles en la aplicación. */
  protected readonly FormMode = FORM_MODE;

  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {

    /**
     * Sincroniza los datos de paginación y el estado de carga
     * con la cabecera compartida.
     *
     * El total mostrado corresponde al número total de registros
     * del backend, no al número de elementos de la página actual.
     */
    effect(() => {
      const totalItems = this.paginationService.totalItems();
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
     * La acción REFRESH fuerza una nueva consulta al backend,
     * conservando la página y el tamaño seleccionados.
     */
    this.pageHeaderService.actionTriggered$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((action) => {
        switch (action.type) {

          case PageHeaderActionType.REFRESH:
            this.loadFunctionalRoles(true);
            break;

          case PageHeaderActionType.DELETE:
            // TODO: Implementar la eliminación desde la cabecera
            // si esta acción forma parte de las acciones disponibles.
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
   * Solicita la primera página de roles funcionales al backend.
   *
   * @returns void
   */
  ngOnInit(): void {
    this.loadFunctionalRoles();
  }


  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Navega a la vista de detalle de un rol funcional.
   *
   * @param id Identificador del rol funcional.
   */
  protected onShow(id: number): void {
    this.router.navigate(['/functional-role/show', id]);
  }

  /**
   * Navega a la vista de edición de un rol funcional.
   *
   * @param id Identificador del rol funcional.
   */
  protected onEdit(id: number): void {
    this.router.navigate(['/functional-role/edit', id]);
  }

  /**
   * Solicita confirmación antes de eliminar un rol funcional.
   *
   * @param id Identificador del rol funcional.
   * @returns Promise que finaliza cuando se completa la confirmación.
   */
  protected async onDelete(id: number): Promise<void> {

    const confirmed = await this.confirmDialogService.confirm({
      title: 'functionalRole.confirm.delete.title',
      message: 'functionalRole.confirm.delete.message',
      confirmLabel: 'common.actions.delete',
      cancelLabel: 'common.actions.cancel',
      confirmVariant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    this.functionalRoleService.delete(id).subscribe({
      next: () => {
        this.loadFunctionalRoles(true);
      },
      error: (error) => this.httpErrorHandler.handle(error),
    });
  }


  // ============================================================
  // NAVIGATION
  // ============================================================

  /**
   * Navega al formulario de creación de un rol funcional.
   *
   * @returns void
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
        this.loading()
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
   * Al modificar el tamaño, se vuelve a la primera página
   * para evitar solicitar una página que ya no exista.
   *
   * @param size Nuevo tamaño de página.
   */
  protected changePageSize(size: number): void {

    if (
      !this.paginationService.canChangePageSize(
        size,
        this.paginationService.pageSize(),
        this.loading()
      )
    ) {
      return;
    }

    this.paginationService.setPageSize(size);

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
   * La respuesta del backend contiene tanto los elementos de
   * la página actual como los metadatos de paginación.
   *
   * Cuando forceRefresh es true, se solicita al servicio
   * que omita la caché y consulte nuevamente el backend.
   *
   * @param forceRefresh Indica si debe forzarse una consulta HTTP.
   */
  private loadFunctionalRoles(forceRefresh: boolean = false): void {

    // Evitar solicitudes simultáneas desde el componente.
    if (this.loading()) {
      return;
    }

    this.loading.set(true);

    this.functionalRoleService
      .findFunctionalRoleBasicPage(
        forceRefresh,
        this.currentPage(),
        this.paginationService.pageSize()
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        /**
         * Actualiza el listado y los metadatos de paginación
         * con la respuesta recibida del backend.
         */
        next: (response: PageResponse<FunctionalRoleBasic>) => {

          // Actualizar los elementos de la página actual.
          this.functionalRoleBasicList.set(response.content);

          // Actualizar la página actual.
          this.currentPage.set(response.page);

          // Actualizar el estado centralizado de paginación.
          this.paginationService.setPageSize(response.size);
          this.paginationService.setTotalItems(response.totalElements);

          // Actualizar los metadatos de navegación.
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
