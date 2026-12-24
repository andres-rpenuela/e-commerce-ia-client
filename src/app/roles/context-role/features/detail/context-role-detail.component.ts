import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';

import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { finalize, map } from 'rxjs';

import { TranslatePipe } from '@ngx-translate/core';

// Models
import { ContextRole } from '../../models/context-role.model';
import { FunctionalRoleBasic } from '../../../funtional-roles/models/functional-role.model';
import { PageHeaderAction } from '@core/components/app-header/models/page-header.model';

// Types
import { FORM_MODE } from '@shared/types/form-mode.type';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';

// Constants
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';

// Services
import { ContextRoleService } from '../../servicies/context-role.service';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';
import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';

// Components
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { JsonPipe } from '@angular/common';

/**
 * Componente encargado de mostrar el detalle de un rol de contexto.
 *
 * Permite consultar la información del rol de contexto y visualizar
 * los roles funcionales asociados.
 *
 * También permite navegar a la edición, volver al listado y eliminar
 * el rol de contexto mediante el sistema global de confirmaciones.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'app-context-role-detail',
  standalone: true,
  imports: [
    JsonPipe,
    TranslatePipe,
    SpinnerComponent,
  ],
  templateUrl: './context-role-detail.component.html',
  styleUrl: './context-role-detail.component.css',
})
export default class ContextRoleDetailComponent implements OnInit {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Ruta activa del componente. */
  private readonly route = inject(ActivatedRoute);

  /** Servicio de navegación. */
  private readonly router = inject(Router);

  /** Servicio encargado de gestionar los roles de contexto. */
  private readonly contextRoleService = inject(ContextRoleService);

  /** Servicio encargado de gestionar la cabecera compartida. */
  private readonly pageHeaderService = inject(PageHeaderService);

  /** Servicio centralizado para gestionar errores HTTP. */
  private readonly httpErrorHandler = inject(HttpErrorHandlerService);

  /** Servicio global de confirmación de acciones. */
  protected readonly confirmDialogService = inject(ConfirmDialogService);

  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);


  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Iconos disponibles en la aplicación. */
  protected readonly ICON_SOLID = ICON_SOLID;

  /** Modos de funcionamiento de los formularios. */
  protected readonly FormMode = FORM_MODE;


  // ============================================================
  // ROUTE PARAMETERS
  // ============================================================

  /**
   * Identificador recibido desde los parámetros de la ruta.
   *
   * Se convierte en una señal para poder utilizarlo de forma
   * reactiva dentro del componente.
   */
  private readonly routeId = toSignal(
    this.route.paramMap.pipe(
      map(params => {
        const value = params.get('id');
        return value !== null ? Number(value) : null;
      }),
    ),
    { initialValue: null },
  );

  /**
   * Identificador válido del rol de contexto.
   *
   * Devuelve null cuando el identificador no existe o no es válido.
   */
  readonly id = computed(() => {
    const id = this.routeId();

    return id !== null && Number.isInteger(id) && id > 0
      ? id
      : null;
  });

  /** Indica si existe un identificador válido. */
  readonly hasValidId = computed(() => this.id() !== null);


  // ============================================================
  // STATE
  // ============================================================

  /** Estado de carga de la información del rol de contexto. */
  protected readonly loading = signal(false);

  /** Estado de eliminación del rol de contexto. */
  protected readonly deleting = signal(false);

  /** Información del rol de contexto consultado. */
  protected readonly contextRole = signal<ContextRole | null>(null);


  // ============================================================
  // COMPUTED
  // ============================================================

  /**
   * Roles funcionales asociados al rol de contexto.
   *
   * Devuelve una colección vacía cuando todavía no existe
   * información del rol de contexto.
   *
   * @since 1.0.0
   */
  readonly functionalRoles = computed<FunctionalRoleBasic[]>(
    () => this.contextRole()?.functionalRoles ?? [],
  );

  /**
   * Número total de roles funcionales asociados al rol de contexto.
   *
   * @since 1.0.0
   */
  readonly totalFunctionalRoles = computed(
    () => this.functionalRoles().length,
  );


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {

    /**
     * Configura reactivamente la cabecera compartida.
     *
     * Las acciones disponibles se adaptan al identificador
     * recibido desde la ruta.
     */
    effect(() => {
      const id = this.id();

      const actions: PageHeaderAction[] = [
        {
          type: PageHeaderActionType.BACK,
          label: 'common.actions.back',
          route: '/context-role/list',
          variant: 'outline',
        },
        ...(id !== null
          ? [
            {
              type: PageHeaderActionType.EDIT,
              label: 'common.actions.edit',
              route: `/context-role/edit/${id}`,
              variant: 'outline',
            } as PageHeaderAction,
          ]
          : []),
        {
          type: PageHeaderActionType.DELETE,
          label: 'common.actions.delete',
          variant: 'danger',
        },
      ];

      this.pageHeaderService.setHeader({
        icon: ICON_SOLID.LAYER_GROUP,
        title: 'contextRole.show.title',
        subtitle: 'contextRole.show.subtitle',
        formMode: FORM_MODE.SHOW,
        actions,
      });
    });

    /**
     * Escucha las acciones emitidas desde la cabecera compartida.
     *
     * Actualmente gestiona la eliminación del rol de contexto.
     */
    this.pageHeaderService.actionTriggered$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(action => {
        switch (action.type) {
          case PageHeaderActionType.DELETE:
            void this.onDelete();
            break;
        }
      });

    /**
     * Limpia la cabecera cuando se destruye el componente para
     * evitar conservar información de esta vista.
     */
    this.destroyRef.onDestroy(() => {
      this.pageHeaderService.clear();
    });
  }


  // ============================================================
  // LIFECYCLE
  // ============================================================

  /**
   * Inicializa la información del rol de contexto.
   *
   * Si la navegación solicita una actualización forzada,
   * se evita utilizar la información almacenada en caché.
   */
  ngOnInit(): void {
    const forceRefresh = history.state?.refresh === true;

    this.loadData(forceRefresh);
  }


  // ============================================================
  // DATA
  // ============================================================

  /**
   * Recupera la información del rol de contexto.
   *
   * @param forceRefresh Indica si debe forzarse una consulta al backend.
   * @since 1.0.0
   */
  private loadData(forceRefresh = false): void {

    const id = this.id();

    // Comprueba que existe un identificador válido.
    if (id === null) {
      const error = new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: {
          message: 'No se ha proporcionado un identificador válido.',
        },
      });

      this.httpErrorHandler.handle(error, {
        redirectTo: {
          path: ['/error'],
          title: 'Error al cargar el rol de contexto',
          message: 'No ha sido posible recuperar la información. Inténtalo de nuevo.',
        },
      });

      return;
    }

    this.loading.set(true);

    this.contextRoleService
      .findById(id, forceRefresh)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: contextRole => {
          this.contextRole.set(contextRole);
        },
        error: error => {
          this.httpErrorHandler.handle(error);
        },
      });
  }


  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Solicita confirmación y elimina el rol de contexto.
   *
   * Tras completar correctamente la eliminación en el backend,
   * redirige al listado de roles de contexto solicitando
   * la actualización de los datos.
   *
   * @since 1.0.0
   */
  protected async onDelete(): Promise<void> {

    const id = this.contextRole()?.id;

    // Comprueba que existe un rol de contexto cargado.
    if (id == null || this.deleting()) {
      return;
    }

    // Solicita confirmación antes de eliminar.
    const confirmed = await this.confirmDialogService.confirm({
      title: 'contextRole.confirm.delete.title',
      message: 'contextRole.confirm.delete.message',
      confirmLabel: 'common.actions.delete',
      cancelLabel: 'common.actions.cancel',
      confirmVariant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    this.deleting.set(true);

    this.contextRoleService
      .delete(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.deleting.set(false)),
      )
      .subscribe({
        next: () => {
          void this.router.navigate(['/context-role/list'], {
            state: { refresh: true },
          });
        },
        error: error => {
          this.httpErrorHandler.handle(error);
        },
      });
  }

}
