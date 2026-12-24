import { Component, computed, DestroyRef, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { forkJoin } from 'rxjs';

import { TranslatePipe } from '@ngx-translate/core';
import { AclTreeNode } from '@shared/models/acl-tree-node.model';
import { AclNodeType } from '@shared/types/acl-node.type';

import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { AclTreeComponent } from '@shared/components/acl-panel/components/acl-tree/acl-tree.component';
import { TranslationInputFormComponent } from '@shared/components/translation-form/translation-input-form.component';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { TechnicalRole } from '../../models/technical-role.model';
import { TechnicalRoleService } from '../../servicies/technical-role-service';
import { PermissionService } from '../../../permissions/services/permission.service';
import { PermissionTree } from '../../../permissions/models/permission-tree.model';
import { AclDetailComponent } from '@shared/components/acl-panel/components/acl-detail/acl-detail.component';
import { AclPanelComponent } from '@shared/components/acl-panel/acl-panel.component';
import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';
import { AclPageHeaderComponent } from '@shared/components/acl-page-header/acl-page-header.component';
import { FORM_MODE } from '@shared/types/form-mode.type';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-technical-role-detail',
  standalone: true,
  imports: [
    TranslatePipe,
    AclTreeComponent,
    SpinnerComponent,
    TranslationInputFormComponent,
    AclDetailComponent,
    AclPanelComponent,
    AclPageHeaderComponent,
  ],
  templateUrl: './technical-role-detail.component.html',
})
export default class TechnicalRoleDetailComponent implements OnInit {
  // ---------------------------------------------------------
  // Dependencias
  // ---------------------------------------------------------

  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  private readonly technicalRoleService = inject(TechnicalRoleService);
  private readonly permissionService = inject(PermissionService);

  protected readonly confirmDialogService = inject(ConfirmDialogService);

  /** Servicio encargado de gestionar la información de la cabecera. */
  protected readonly pageHeaderService = inject(PageHeaderService);
  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);

  /** Servicio encargado de manejar los errores en peticiones http **/
  private readonly httpErrorHandler = inject(HttpErrorHandlerService);
  // ---------------------------------------------------------
  // Permissions
  // ---------------------------------------------------------
  readonly selectedNode = signal<AclTreeNode | null>(null);

  // ---------------------------------------------------------
  // Estado del componente
  // ---------------------------------------------------------

  /** Indica si se están cargando los datos. */
  readonly loading = signal(true);

  /** Rol técnico que se está mostrando. */
  readonly technicalRole = signal<TechnicalRole | null>(null);

  /** Árbol original de permisos recibido del backend. */
  readonly permissionTree = signal<PermissionTree[]>([]);

  /** Árbol adaptado al modelo visual del componente ACL. */
  readonly aclNodes = signal<AclTreeNode[]>([]);

  /** Identificadores de los permisos asociados al rol. */
  readonly selectedPermissionIds = signal<number[]>([]);

  /** Título de la vista según el modo de funcionamiento. */
  readonly titleKey = computed(() => {
    return 'technicalRole.detail.title';
  });

  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Catálogo de iconos utilizados en el componente. */
  protected readonly ICON_SOLID = ICON_SOLID;

  /** Modos de formulario disponibles en la aplicación. */
  protected readonly FormMode = FORM_MODE;

  constructor() {
    effect(() => {
      this.pageHeaderService.setHeader({
        icon: ICON_SOLID.USER_SHIELD,
        title: 'technical-role.create.title',
        subtitle: 'technical-role.create.subtitle',
        formMode: FORM_MODE.SHOW,
        loading: this.loading(),
        actions: [
          {
            type: PageHeaderActionType.BACK,
            label: 'common.actions.back',
            route: '/technical-role/list',
            variant: 'outline',
          },
          {
            type: PageHeaderActionType.DELETE,
            label: 'common.actions.delete',
            variant: 'danger',
          },
        ],
      });
    });

    /**
     * Escucha las acciones emitidas desde la cabecera compartida.
     *
     * La acción REFRESH fuerza una nueva consulta al backend,
     * solicitando la actualización de la estructura de permisos.
     */
    this.pageHeaderService.actionTriggered$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((action) => {
        switch (action.type) {
          case PageHeaderActionType.DELETE:
            this.onDelete()
            break;
        }
      });

    /**
     * Limpia la información de la cabecera cuando se destruye
     * el componente para evitar conservar datos de esta vista.
     */
    this.destroyRef.onDestroy(() => {
      this.pageHeaderService.clear();
    });
  }

  // ---------------------------------------------------------
  // Inicialización
  // ---------------------------------------------------------

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Actualiza el nodo seleccionado para mostrar sus detalles.
   *
   * @param node Nodo seleccionado.
   */
  onNodeSelected(node: AclTreeNode): void {
    this.selectedNode.set(node);
  }

  /**
   * Carga el árbol de permisos y los datos del rol técnico.
   */
  private loadData(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      this.loading.set(false);
      return;
    }

    this.loading.set(true);

    forkJoin({
      permissions: this.permissionService.findPermissionTree(),
      technicalRole: this.technicalRoleService.findById(id),
    }).subscribe({
      next: ({ permissions, technicalRole }) => {
        this.technicalRole.set(technicalRole);

        this.aclNodes.set(permissions.map((permission) => this.toAclNode(permission)));

        this.selectedPermissionIds.set(this.getPermissionIds(technicalRole.permissions));
      },
      error: (error) => {
        console.error('Error al cargar el detalle del rol técnico:', error);
      },
      complete: () => {
        this.loading.set(false);
      },
    });
  }

  // ---------------------------------------------------------
  // Conversión del árbol ACL
  // ---------------------------------------------------------

  /**
   * Convierte un permiso del backend al modelo visual utilizado
   * por el componente del árbol ACL.
   */
  private toAclNode(permission: PermissionTree): AclTreeNode {
    return {
      id: permission.id,
      code: permission.code,
      name: permission.name,
      description: permission.description,
      nodeType: AclNodeType.PERMISSION,
      children: (permission.children ?? []).map((child) => this.toAclNode(child)),
    };
  }

  // ---------------------------------------------------------
  // Permisos asociados
  // ---------------------------------------------------------

  /**
   * Obtiene recursivamente los identificadores de los permisos
   * asociados al rol técnico.
   */
  private getPermissionIds(permissions: PermissionTree[]): number[] {
    return permissions.flatMap((permission) => [
      permission.id,
      ...this.getPermissionIds(permission.children ?? []),
    ]);
  }

  // ---------------------------------------------------------
  // Acciones
  // ---------------------------------------------------------

  // /**
  //  * Vuelve a la pantalla anterior.
  //  */
  // onCancel(): void {
  //   this.location.back();
  // }

  /**
   * Cancela la operación actual y vuelve al listado de roles técnicos.
   *
   * @returns void
   * @since 1.0.0
   */
  onCancel(): void {
    this.router.navigate(['/technical-role/list']);
  }

  /**
   * Elimina un rol técnico por su identificador.
   *
   * <p>Tras completar correctamente la eliminación en el backend,
   * redirige al usuario al listado de roles técnicos.</p>
   *
   * @returns void
   * @since 1.0.0
   */
  async onDelete(): Promise<void> {
    if (this.technicalRole()?.id == null) {
      return;
    }
    const confirmed = await this.confirmDialogService.confirm({
      title: 'technical-role.confirm.delete.title',
      message: 'technical-role.confirm.delete.message',
      confirmLabel: 'common.actions.delete',
      cancelLabel: 'common.actions.cancel',
      confirmVariant: 'danger',
    });

    if (!confirmed) {
      return;
    }
    this.technicalRoleService.delete(this.technicalRole()!.id).subscribe({
      next: () => {
        this.router.navigate(['/technical-role/list']);
      },
      error: (error) => this.httpErrorHandler.handle(error),
    });
  }
}
