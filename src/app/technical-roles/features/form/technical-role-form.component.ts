import { Component, computed, DestroyRef, effect, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { JsonPipe, Location, NgTemplateOutlet } from '@angular/common';
import { TechnicalRoleService } from '../../servicies/technical-role-service';
import { PermissionService } from '../../../permissions/services/permission.service';
import { FormMode } from '@shared/types/form-mode.type';
import { TECHNICAL_ROLE_TRANSLATION } from '@shared/contants/technical-role-translation.enum';
import { forkJoin, Observable, of } from 'rxjs';
import { AclTreeNode } from '@shared/models/acl-tree-node.model';
import { PermissionTree } from '../../../permissions/models/permission-tree.model';
import { AclNodeType } from '@shared/types/acl-node.type';
import { TechnicalRoleForm } from '../../models/technical-role-edit-response.model';
import { TranslationInput } from '@shared/models/translation-input.model';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { IconSolid } from '@shared/types/icon-font-awesome.type';
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { TranslatePipe } from '@ngx-translate/core';
import { LabelFormComponent } from '@shared/components/label-form/label-form.component';
import { TranslationInputFormComponent } from '@shared/components/translation-form/translation-input-form.component';
import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';
import { AclTreeComponent } from '@shared/components/acl-panel/components/acl-tree/acl-tree.component';
import { AclTreeNodeComponent } from '@shared/components/acl-panel/components/acl-tree/acl-tree-node/acl-tree-node.component';
import { AclDetailComponent } from '@shared/components/acl-panel/components/acl-detail/acl-detail.component';
import { AclPanelComponent } from '@shared/components/acl-panel/acl-panel.component';
import { environment } from '../../../../environments/environment';
import { LoadingService } from '@shared/servicies/loading/loading.service';
import { AclPageHeaderComponent } from '@shared/components/acl-page-header/acl-page-header.component';
import { PageHeaderActionType } from '@shared/types/page-header-action.type';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';

@Component({
  imports: [
    SpinnerComponent,
    TranslatePipe,
    ReactiveFormsModule,
    LabelFormComponent,
    NgTemplateOutlet,
    TranslationInputFormComponent,
    JsonPipe,
    AclTreeComponent,
    AclTreeNodeComponent,
    AclDetailComponent,
    AclPanelComponent,
    AclPageHeaderComponent,
  ],
  selector: 'technical-role-form.components-form',
  styleUrl: './technical-role-form.component.css',
  templateUrl: './technical-role-form.component.html',
})
export default class TechnicalRoleFormComponent implements OnInit {
  // ---------------------------------------------------------
  // Dependenciase
  // ---------------------------------------------------------
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly location: Location = inject(Location);
  private readonly router = inject(Router);

  private readonly technicalRoleService: TechnicalRoleService = inject(TechnicalRoleService);
  private readonly permissionService: PermissionService = inject(PermissionService);


  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly _loadingService: LoadingService = inject(LoadingService);

  protected readonly ICON_SOLID: IconSolid = ICON_SOLID;

  /** Servicio encargado de manejar los errores en peticiones http **/
  private readonly httpErrorHandler = inject(HttpErrorHandlerService);

  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  protected readonly debugOn: boolean = environment?.debug ?? true;

  // ---------------------------------------------------------
  // Estado del componente
  // ---------------------------------------------------------
  /** Identificador del rol técnico obtenido de la ruta. */
  readonly id = signal<number | null>(null);

  /** Modo de funcionamiento del formulario. */
  readonly mode = computed<FormMode>(() => (this.id() === null ? FormMode.CREATE : FormMode.EDIT));

  /** Estado de carga del formulario. */
  readonly loading: WritableSignal<boolean> = signal(false);

  /** Servicio encargado de gestionar la información de la cabecera. */
  protected readonly pageHeaderService = inject(PageHeaderService);
  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);

  // ---------------------------------------------------------
  // Acciones
  // ---------------------------------------------------------
  readonly isReadOnly = computed(() => this.mode() === FormMode.SHOW);
  readonly isCreating = computed(() => this.mode() === FormMode.CREATE);
  readonly isEdit = computed(() => this.mode() === FormMode.EDIT);

  // ---------------------------------------------------------
  // Mensajes de traduccion dinamios
  // ---------------------------------------------------------
  readonly titleKey = computed(() => {
    switch (this.mode()) {
      case FormMode.CREATE:
        return TECHNICAL_ROLE_TRANSLATION.TITLE_CREATE;

      case FormMode.EDIT:
        return TECHNICAL_ROLE_TRANSLATION.TITLE_EDIT;

      default:
        throw new Error(`Unsupported form mode: ${this.mode()}`);
    }
  });

  readonly submitKey = computed(() => {
    return this.isCreating() ? 'common.actions.create' : 'common.actions.save';
  });

  // ---------------------------------------------------------
  // Variables
  // ---------------------------------------------------------
  /** Árbol adaptado al modelo visual del componente ACL. */
  readonly aclNodes: WritableSignal<AclTreeNode[]> = signal<AclTreeNode[]>([]);

  /** IDs de los permisos actualmente seleccionados. */
  readonly selectedPermissionIds: WritableSignal<number[]> = signal<number[]>([]);

  // ---------------------------------------------------------
  // Formulario
  // ---------------------------------------------------------
  readonly form = this.fb.group({
    id: this.fb.control<number | null>(null),

    code: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100),
    ]),

    translations: this.fb.nonNullable.control<TranslationInput[]>(
      [],
      [Validators.required, Validators.minLength(2)],
    ),

    permissionIds: this.fb.nonNullable.control<number[]>(
      [],
      [Validators.required, Validators.minLength(1)],
    ),
  });

  // ---------------------------------------------------------
  // Effects
  // ---------------------------------------------------------

  constructor() {
    effect(() => {
      const id = this.id();
      this.updateFormState();
      console.debug(`[TechnicalRole] Form mode: ${id === null ? 'CREATE' : 'EDIT'}`);

      if( this.isEdit() && this.id()! ){
        this.pageHeaderService.setHeader({
          icon: ICON_SOLID.SHIELD_HALVED,
          title: 'technical-role.create.title',
          subtitle: 'technical-role.create.subtitle',
          formMode: this.mode(),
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
              variant: 'outline',
            }
          ],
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

      }else{
        this.pageHeaderService.setHeader({
          icon: ICON_SOLID.SHIELD_HALVED,
          title: 'technical-role.create.title',
          subtitle: 'technical-role.create.subtitle',
          formMode: this.mode(),
          loading: this.loading(),
          actions: [
            {
              type: PageHeaderActionType.BACK,
              label: 'common.actions.back',
              route: '/technical-role/list',
              variant: 'outline',
            }
          ],
        });
      }

      /**
       * Limpia la información de la cabecera cuando se destruye
       * el componente para evitar conservar datos de esta vista.
       */
      this.destroyRef.onDestroy(() => {
        this.pageHeaderService.clear();
      });
    });
  }

  // ---------------------------------------------------------
  // Inicialización
  // ---------------------------------------------------------
  ngOnInit() {
    this.initialize();
  }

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

  async onDelete(): Promise<void> {
    if( !this.id() ){
      return ;
    }
    const confirmed = await this.confirmDialogService.confirm({
      title: 'technical-role.confirm.delete.title',
      message: 'technical-role.confirm.delete.message',
      confirmLabel: 'common.actions.delete',
      cancelLabel: 'common.actions.cancel',
      confirmVariant: 'danger'
    });

    if (!confirmed) {
      return;
    }

    this.technicalRoleService.delete( this.id()! ).subscribe({
      next: () => {
        this.router.navigate(["/technical-role/list"])
      },
      error: (error) => this.httpErrorHandler.handle(error),
    });
  }

  // ---------------------------------------------------------
  // Acciones
  // ---------------------------------------------------------
  /**
   * Valida el formulario antes de iniciar el guardado.
   *
   * La llamada al servicio de creación o actualización debe
   * incorporarse aquí según el contrato de tu API.
   */
  onSubmit(): void {
    // Cuando un control está deshabilitado, Angular lo excluye de form.value.
    // const formData = this.form.value;
    // incluye tanto los controles habilitados como los deshabilitados.  (RECOMENDADO)
    // const formData = this.form.getRawValue();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData: TechnicalRoleForm = this.form.getRawValue();

    //this.loading.set(true);
    this._loadingService.show();

    const data = this.form.getRawValue();

    this.technicalRoleService.updatedAndCreated(data).subscribe({
      next: (response) => {
        this.router.navigate(['/technical-role/show', response.id]);
      },
      error: (error) => {
        console.error('[TechnicalRole] Error al guardar/editar:', error);
        this.httpErrorHandler.handle(error);
        //this.loading.set(false);
      },
      complete: () => {
        //this.loading.set(false);
        this._loadingService.hide();
      },
    });
    this.technicalRoleService.updatedAndCreated(formData);
  }
  readonly selectedNode = signal<AclTreeNode | null>(null);

  /**
   * Actualiza el nodo seleccionado para mostrar sus detalles.
   *
   * @param node Nodo seleccionado.
   */
  onNodeSelected(node: AclTreeNode): void {
    this.selectedNode.set(node);
  }

  /**
   * Actualiza los permisos seleccionados en el formulario.
   *
   * @param nodesId Identificadores de los permisos seleccionados.
   */
  onNodeSelectionChange(nodesId: number[]): void {
    this.selectedPermissionIds.set(nodesId);

    this.form.controls.permissionIds.setValue(nodesId);
    this.form.controls.permissionIds.markAsTouched();

    console.debug('[TechnicalRole] Permisos seleccionados:', nodesId);
  }

  // ---------------------------------------------------------
  // Metodos privados
  // ---------------------------------------------------------
  /**
   * Obtiene el modo de funcionamiento y carga los datos
   * necesarios para mostrar el detalle.
   */

  // private initialize(): void {
  //   // Step 1. Obtener el modo desde la configuración de la ruta.
  //   const mode = this.route.snapshot.data['mode'] as FormMode;
  //
  //   console.debug(`[TechnicalRole] Inicializando el formulario en modo: ${mode}`);
  //
  //   // Step 2. Establecer el modo del formulario.
  //   this.mode.set(mode ?? FormMode.CREATE);
  //
  //   // Step 3. Actualizar el estado del campo code.
  //   this.updateFormState();
  //
  //   // Step 4. Cargar los datos necesarios.
  //   this.loadData();
  // }
  private initialize(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    const id = idParam === null ? null : Number(idParam);

    if (id !== null && (!Number.isInteger(id) || id <= 0)) {
      throw new Error(`Invalid technical role ID: ${idParam}`);
    }

    this.id.set(id);

    this.loadData();
  }

  // /**
  //  * Actualiza el estado de los controles según el modo del formulario.
  //  *
  //  * - CREATE: permite editar el código.
  //  * - EDIT: bloquea la edición del código.
  //  * - SHOW: bloquea todos los campos.
  //  */
  // private updateFormState(): void {
  //   // Step 1. Gestionar el campo code.
  //   if (this.isCreating()) {
  //     this.form.controls.code.enable();
  //   } else {
  //     this.form.controls.code.disable();
  //   }
  //
  //   // Step 2. Gestionar el formulario de solo lectura.
  //   if (this.isReadOnly()) {
  //     this.form.disable();
  //   }
  // }
  /**
   * Actualiza el estado de los controles según el modo del formulario.
   *
   * - CREATE: permite editar el código.
   * - EDIT: bloquea la edición del código.
   */
  private updateFormState(): void {
    if (this.isCreating()) {
      this.form.controls.code.enable();
    } else {
      this.form.controls.code.disable();
    }
  }
  /**
   * Carga el árbol de permisos y, cuando corresponde,
   * los datos del rol técnico.
   */
  // private loadData(): void {
  //   // Step 1. Get optional ID from route
  //   const idParam: string | null = this.route.snapshot.paramMap.get('id');
  //
  //   const maybeId: number | null =
  //     idParam !== null && idParam.trim() !== '' ? Number(idParam) : null;
  //
  //   if (maybeId !== null && (!Number.isInteger(maybeId) || maybeId <= 0)) {
  //     throw new Error(`Invalid technical role ID: ${idParam}`);
  //   }
  //
  //   this.loading.set(true);
  //
  //   // Step 2. Get technical role information when editing
  //   const roleRequest: Observable<null | TechnicalRoleEditResponse> =
  //     maybeId === null ? of(null) : this.technicalRoleService.editById(maybeId);
  //
  //   // Step 3. Load ACL tree and combine it with the technical role
  //   forkJoin({
  //     permissions: this.permissionService.findPermissionTree(),
  //     technicalRoleEdit: roleRequest,
  //   }).subscribe({
  //     next: ({ permissions, technicalRoleEdit }) => {
  //       // Recuperamos los permisos y lo adatpamos al componente del nodo
  //       this.aclNodes.set(permissions.map((permission) => this.toAclNode(permission)));
  //
  //       // Adaptamos el node
  //       if (technicalRoleEdit) {
  //         this.loadTechnicalRole(technicalRoleEdit);
  //       } else {
  //         this.resetSelection();
  //       }
  //
  //       if (this.isReadOnly()) {
  //         this.form.disable();
  //       }
  //     },
  //     error: (error) => {
  //       console.error('Error al cargar el rol técnico:', error);
  //       // TODO: camibar por key translations
  //       this.httpErrorHandler.handle(error, {
  //         redirectTo: {
  //           path: ['/error'],
  //           title: 'Error al cargar los permisos',
  //           message: 'No ha sido posible recuperar la información. Inténtalo de nuevo.',
  //         },
  //       });
  //     },
  //     complete: () => {
  //       this.loading.set(false);
  //     },
  //   });
  // }
  private loadData(): void {
    const id = this.id();

    this.loading.set(true);

    const roleRequest: Observable<TechnicalRoleForm | null> =
      id === null ? of(null) : this.technicalRoleService.editById(id);

    forkJoin({
      permissions: this.permissionService.findPermissionTree(),
      technicalRole: roleRequest,
    }).subscribe({
      next: ({ permissions, technicalRole }) => {
        this.aclNodes.set(permissions.map((permission) => this.toAclNode(permission)));

        if (technicalRole) {
          this.loadTechnicalRole(technicalRole);
        } else {
          this.resetSelection();
        }
      },
      error: (error) => {
        // TODO: camibar por key translations
        this.httpErrorHandler.handle(error, {
          redirectTo: {
            path: ['/error'],
            title: 'Error al cargar los permisos',
            message: 'No ha sido posible recuperar la información. Inténtalo de nuevo.',
          },
        });

        this.loading.set(false);
      },
      complete: () => {
        this.loading.set(false);
      },
    });
  }

  // ---------------------------------------------------------
  // Conversión del árbol
  // ---------------------------------------------------------

  /**
   * Carga los datos del rol y marca sus permisos asociados.
   */
  private loadTechnicalRole(role: TechnicalRoleForm): void {
    console.debug('[TechnicalRole] Cargando los datos al formulario');
    this.form.patchValue({
      id: role.id,
      code: role.code,
      translations: role.translations,
      permissionIds: role.permissionIds,
    } as TechnicalRoleForm);

    this.selectedPermissionIds.set(role.permissionIds);
  }

  /**
   * Inicializa la selección para un rol nuevo.
   */
  private resetSelection(): void {
    console.debug('[TechnicalRole] Restableciendo la selección de permisos');
    this.selectedPermissionIds.set([]);
    this.form.controls.permissionIds.setValue([]);
  }

  /**
   * Convierte un permiso del backend al modelo visual
   * utilizado por el árbol ACL.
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

  /**
   * Methods services form
   */
  isValidForm(): boolean {
    return this.form.valid;
  }

  fieldForm(nameField: string): AbstractControl<any, any, any> | null {
    return this.form.get(nameField);
  }

  ifTouchField(nameField: string): boolean | undefined {
    return this.fieldForm(nameField!)?.touched;
  }

  hasError(nameField: string, errorCode: string): boolean | undefined {
    return this.fieldForm(nameField!)?.hasError(errorCode);
  }

  protected readonly FormMode = FormMode;
}
