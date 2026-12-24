
import { JsonPipe } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { EMPTY, catchError, finalize, map } from 'rxjs';

import { PermissionService } from '../../services/permission.service';
import { PermissionTree } from '../../models/permission-tree.model';

import { AclPanelComponent } from '@shared/components/acl-panel/acl-panel.component';
import { AclDetailComponent } from '@shared/components/acl-panel/components/acl-detail/acl-detail.component';
import { AclTreeComponent } from '@shared/components/acl-panel/components/acl-tree/acl-tree.component';
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';

import { AclTreeNode } from '@shared/models/acl-tree-node.model';

import { ToastService } from '@shared/servicies/toast/toast-service';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';

import { AclNodeType } from '@shared/types/acl-node.type';
import { FORM_MODE } from '@shared/types/form-mode.type';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';

import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';

/**
 * Componente encargado de mostrar y gestionar el árbol de permisos ACL.
 *
 * Permite consultar la estructura jerárquica de permisos, seleccionar
 * nodos, visualizar sus detalles y gestionar la selección de elementos.
 *
 * También sincroniza el estado del árbol con la cabecera compartida
 * mediante {@link PageHeaderService}.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'app-list-permission',
  standalone: true,
  imports: [
    JsonPipe,
    AclPanelComponent,
    AclDetailComponent,
    AclTreeComponent,
    SpinnerComponent,
  ],
  templateUrl: './list-permission.component.html',
  styleUrl: './list-permission.component.css',
})
export class ListPermissionComponent implements OnInit {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Servicio encargado de consultar la estructura de permisos. */
  private readonly permissionService = inject(PermissionService);

  /** Servicio encargado de mostrar notificaciones al usuario. */
  private readonly toastService = inject(ToastService);

  /** Servicio encargado de gestionar la información de la cabecera. */
  protected readonly pageHeaderService = inject(PageHeaderService);

  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);


  // ============================================================
  // STATE
  // ============================================================

  /** Nodo ACL actualmente seleccionado. */
  readonly selectedNode = signal<AclTreeNode | null>(null);

  /** Árbol jerárquico de permisos ACL. */
  readonly aclNodes = signal<AclTreeNode[]>([]);

  /** Identificadores de los nodos seleccionados en el árbol. */
  readonly selectedIds = signal<number[]>([]);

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
  // COMPUTED
  // ============================================================

  /**
   * Número total de nodos ACL del árbol.
   *
   * Incluye los nodos del primer nivel y todos sus descendientes,
   * independientemente de la profundidad de la jerarquía.
   */
  readonly totalAclNodes = computed<number>(() =>
    this.countAclNodes(this.aclNodes())
  );


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {

    /**
     * Sincroniza la información del árbol y el estado de carga
     * con la cabecera compartida.
     *
     * El total mostrado incluye todos los nodos ACL y sus
     * respectivos descendientes.
     */
    effect(() => {
      const totalItems = this.totalAclNodes();
      const loading = this.loading();

      this.pageHeaderService.setHeader({
        icon: ICON_SOLID.KEY,
        title: 'permissions.list.title',
        subtitle: 'permissions.list.subtitle',
        totalItems,
        loading: this.loading(),
        actions: [
          {
            type: PageHeaderActionType.CREATE,
            label: 'common.actions.create',
            icon: ICON_SOLID.PLUS,
            route: '/permissions/create',
            variant: 'outline',
          },
          {
            type: PageHeaderActionType.REFRESH,
            label: 'common.actions.refresh',
            route: '/permissions/list',
            variant: 'outline',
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

          case PageHeaderActionType.REFRESH:
            this.getPermissions(true);
            break;

          case PageHeaderActionType.DELETE:
            // TODO: Implementar la eliminación desde la cabecera
            // si esta acción forma parte de las acciones disponibles.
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


  // ============================================================
  // LIFECYCLE
  // ============================================================

  /**
   * Inicializa el componente.
   *
   * Solicita al backend la estructura jerárquica de permisos ACL.
   *
   * @returns void
   */
  ngOnInit(): void {
    this.getPermissions();
  }


  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Actualiza el nodo seleccionado en el árbol ACL.
   *
   * El nodo seleccionado se utiliza para mostrar su información
   * en el panel de detalles.
   *
   * @param node Nodo ACL seleccionado.
   * @returns void
   */
  protected onNodeSelected(node: AclTreeNode): void {
    this.selectedNode.set(node);
  }

  /**
   * Actualiza los identificadores de los nodos seleccionados.
   *
   * La selección jerárquica ya ha sido procesada por
   * {@link AclTreeComponent}.
   *
   * @param selectedIds Identificadores de los nodos seleccionados.
   * @returns void
   */
  protected onSelectionChange(selectedIds: number[]): void {
    this.selectedIds.set(selectedIds);
  }


  // ============================================================
  // DATA
  // ============================================================

  /**
   * Recupera la estructura jerárquica de permisos ACL.
   *
   * Transforma los elementos recibidos del servicio al modelo
   * utilizado por los componentes compartidos del árbol.
   *
   * Cuando forceRefresh es true, solicita una actualización
   * de los datos omitiendo la caché, según la implementación
   * del servicio.
   *
   * @param forceRefresh Indica si debe forzarse una consulta HTTP.
   * @returns void
   */
  protected getPermissions(forceRefresh: boolean = false): void {

    // Evitar solicitudes simultáneas.
    if (this.loading()) {
      return;
    }

    this.loading.set(true);

    this.permissionService
      .findPermissionTree(forceRefresh)
      .pipe(
        // Transformar la respuesta al modelo del árbol ACL.
        map((permissions) =>
          permissions.map((permission) => this.toAclTreeNode(permission))
        ),

        // Cancelar la suscripción al destruir el componente.
        takeUntilDestroyed(this.destroyRef),

        // Gestionar los errores de consulta.
        catchError((error) => {
          console.error('Error al obtener los permisos:', error);

          this.toastService.error('error.get-permission-tree.title');

          return EMPTY;
        }),

        // Restablecer el estado de carga al finalizar la petición.
        finalize(() => this.loading.set(false)),
      )
      .subscribe((nodes) => {

        // Actualizar el árbol de permisos.
        this.aclNodes.set(nodes);

        // Seleccionar el primer nodo disponible.
        this.selectedNode.set(nodes[0] ?? null);

        // Reiniciar la selección al actualizar el árbol.
        this.selectedIds.set([]);
      });
  }


  // ============================================================
  // MAPPERS
  // ============================================================

  /**
   * Convierte un permiso del modelo de dominio de la aplicación
   * al modelo utilizado por los componentes del árbol ACL.
   *
   * La conversión se realiza recursivamente para conservar
   * toda la jerarquía de permisos y sus descendientes.
   *
   * @param permission Permiso recibido del servicio.
   * @returns Nodo ACL adaptado al componente de árbol.
   */
  private toAclTreeNode(permission: PermissionTree): AclTreeNode {
    return {
      id: permission.id,
      code: permission.code,
      name: permission.name,
      description: permission.description,
      nodeType: AclNodeType.PERMISSION,
      children: (permission.children ?? []).map(
        (child) => this.toAclTreeNode(child)
      ),
    };
  }


  // ============================================================
  // PRIVATE METHODS
  // ============================================================

  /**
   * Calcula el número total de nodos de un árbol ACL.
   *
   * Recorre recursivamente todos los niveles de la jerarquía,
   * contabilizando cada nodo y todos sus descendientes.
   *
   * @param nodes Nodos ACL que se desean contabilizar.
   * @returns Número total de nodos, incluidos sus descendientes.
   */
  private countAclNodes(nodes: AclTreeNode[]): number {
    return nodes.reduce(
      (total, node) =>
        total + 1 + this.countAclNodes(node.children ?? []),
      0
    );
  }
}
