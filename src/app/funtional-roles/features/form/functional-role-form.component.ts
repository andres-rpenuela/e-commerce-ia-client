
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { JsonPipe, Location, NgTemplateOutlet } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, map, Observable, of } from 'rxjs';

import { environment } from '../../../../environments/environment';

import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { IconSolid } from '@shared/types/icon-font-awesome.type';
import { FormMode } from '@shared/types/form-mode.type';

import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';
import { LoadingService } from '@shared/servicies/loading/loading.service';
import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';

import { PageHeaderAction } from '@shared/models/page-header.model';
import { PageHeaderActionType } from '@shared/types/page-header-action.type';

import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { LabelFormComponent } from '@shared/components/label-form/label-form.component';
import { TranslationInputFormComponent } from '@shared/components/translation-form/translation-input-form.component';

import { DragDropSelectorComponent } from '@shared/components/drag-drop-selector/drag-drop-selector.component';
import { DragDropItem } from '@shared/components/drag-drop-selector/models/drag-drop-item.model';
import { DragDropSelectorConfig } from '@shared/components/drag-drop-selector/models/drag-drop-selector-config.model';
import { DragDropSelectionChange } from '@shared/components/drag-drop-selector/models/drag-drop-selection-change.model';

import { TranslatePipe } from '@ngx-translate/core';

import { TechnicalRoleService } from '../../../technical-roles/servicies/technical-role-service';
import { FunctionalRoleService } from '../../servicies/functional-role-service';

import { FunctionalRoleForm } from '../../models/functional-role-edit-response.model';
import { TechnicalRoleBasic } from '../../../technical-roles/models/technical-role.model';
import { TranslationInput } from '@shared/models/translation-input.model';
import { DragDropTransfer } from '@shared/components/drag-drop-selector/models/drag-drop-transfer.model';

/**
 * Componente encargado de crear y editar roles funcionales.
 *
 * Gestiona el formulario reactivo, la carga de los datos
 * del rol funcional y la asignación de roles técnicos
 * mediante un selector Drag & Drop.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'app-functional-role-form',
  standalone: true,
  imports: [
    SpinnerComponent,
    TranslatePipe,
    FormsModule,
    ReactiveFormsModule,
    LabelFormComponent,
    NgTemplateOutlet,
    TranslationInputFormComponent,
    JsonPipe,
    DragDropSelectorComponent,
  ],
  templateUrl: './functional-role-form.component.html',
  styleUrl: './functional-role-form.component.css',
})
export default class FunctionalRoleFormComponent implements OnInit {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Constructor de formularios reactivos. */
  protected readonly fb = inject(FormBuilder).nonNullable;

  /** Ruta activa del componente. */
  private readonly route = inject(ActivatedRoute);

  /** Servicio de navegación del router. */
  protected readonly router = inject(Router);

  /** Servicio de navegación hacia atrás. */
  protected readonly location = inject(Location);

  /** Servicio de gestión de roles funcionales. */
  protected readonly functionalRoleService = inject(FunctionalRoleService);

  /** Servicio de consulta y gestión de roles técnicos. */
  protected readonly technicalRoleService = inject(TechnicalRoleService);

  /** Servicio encargado de gestionar la cabecera compartida. */
  private readonly pageHeaderService = inject(PageHeaderService);

  /** Servicio de confirmación de operaciones. */
  protected readonly confirmDialogService = inject(ConfirmDialogService);

  /** Servicio centralizado de carga. */
  protected readonly _loadingService = inject(LoadingService);

  /** Servicio centralizado de gestión de errores HTTP. */
  protected readonly httpErrorHandler = inject(HttpErrorHandlerService);

  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);


  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Iconos disponibles en la aplicación. */
  protected readonly ICON_SOLID: IconSolid = ICON_SOLID;

  /** Modos de visualización del formulario. */
  protected readonly FORM_MODE = FormMode;

  /** Indica si está habilitado el modo de depuración. */
  protected readonly debugOn: boolean = environment?.debug ?? true;


  // ============================================================
  // ROUTE STATE
  // ============================================================

  /**
   * Identificador original obtenido de los parámetros de ruta.
   *
   * Conserva el valor numérico incluso cuando no es válido,
   * permitiendo detectar identificadores incorrectos.
   */
  private readonly routeId = toSignal(
    this.route.paramMap.pipe(
      map((params) => {
        const value = params.get('id');

        return value !== null ? Number(value) : null;
      }),
    ),
    { initialValue: null },
  );

  /**
   * Modo de formulario definido en los datos de la ruta.
   */
  private readonly routeMode = toSignal(
    this.route.data.pipe(
      map((data) => {
        const mode = data['mode'];

        return Object.values(FormMode).includes(mode)
          ? (mode as FormMode)
          : undefined;
      }),
    ),
    { initialValue: undefined },
  );


  // ============================================================
  // COMPUTED
  // ============================================================

  /**
   * Identificador válido del rol funcional.
   *
   * Devuelve null cuando no existe un identificador válido.
   */
  readonly id = computed(() => {
    const value = this.routeId();

    return value !== null && Number.isInteger(value) && value > 0
      ? value
      : null;
  });

  /** Indica si existe un identificador válido. */
  readonly hasValidId = computed(() => this.id() !== null);

  /**
   * Modo actual del formulario.
   *
   * Utiliza CREATE cuando la ruta no especifica ningún modo.
   */
  readonly mode = computed(() => this.routeMode() ?? FormMode.CREATE);

  /** Indica si el formulario está en modo creación. */
  readonly isCreateMode = computed(() => this.mode() === FormMode.CREATE);

  /** Indica si el formulario está en modo edición. */
  readonly isEditMode = computed(() => this.mode() === FormMode.EDIT);


  // ============================================================
  // STATE
  // ============================================================

  /** Estado de carga de la información del rol funcional. */
  protected readonly loading = signal(false);

  /** Estado de eliminación del rol funcional. */
  protected readonly deleting = signal(false);

  /** Lista de roles técnicos disponibles en el sistema. */
  protected readonly technicalRoleBasicList = signal<TechnicalRoleBasic[]>([]);

  /** Clave de traducción para la acción principal del formulario. */
  readonly submitKey = computed(() =>
    this.isCreateMode()
      ? 'common.actions.create'
      : 'common.actions.save',
  );


  // ============================================================
  // FORM
  // ============================================================

  /**
   * Formulario de creación y edición de roles funcionales.
   *
   * technicalRoleIds contiene los identificadores de los roles
   * técnicos asociados al rol funcional.
   */
  readonly form = this.fb.group({
    id: this.fb.control<number | null>(null),

    code: this.fb.control('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100),
    ]),

    translations: this.fb.control<TranslationInput[]>(
      [],
      [Validators.required, Validators.minLength(2)],
    ),

    technicalRoleIds: this.fb.control<number[]>(
      [],
      [Validators.required, Validators.minLength(1)],
    ),
  });

  /**
   * Convierte los cambios del control technicalRoleIds
   * en una señal reactiva.
   *
   * Permite que las listas calculadas del selector se actualicen
   * cuando se asignan o retiran roles técnicos.
   */
  protected readonly technicalRoleIds = toSignal(
    this.form.controls.technicalRoleIds.valueChanges,
    {
      initialValue: this.form.controls.technicalRoleIds.value,
    },
  );


  // ============================================================
  // DRAG & DROP
  // ============================================================

  /**
   * Configuración visual y funcional del selector de roles técnicos.
   */
  protected readonly dragDropConfig: DragDropSelectorConfig = {
    available: {
      title: 'Roles técnicos disponibles',
      emptyText: 'No hay roles técnicos disponibles.',
    },
    selected: {
      title: 'Roles técnicos asignados',
      emptyText: 'Todavía no hay roles técnicos asignados.',
    },
    allowReorder: true,
    allowMultipleSelection: true,
    showSearch: true,
  };

  /**
   * Roles técnicos actualmente asignados al rol funcional.
   *
   * La selección se obtiene a partir de los identificadores
   * almacenados en el formulario reactivo.
   */
  protected readonly selectedTechnicalRoles = computed<DragDropItem[]>(() => {
    const selectedIds = new Set(this.technicalRoleIds());

    return this.technicalRoleBasicList()
      .filter((role) => selectedIds.has(role.id))
      .map((role) => ({
        id: role.id,
        label: role.name,
      }));
  });

  /**
   * Roles técnicos que todavía no están asignados.
   */
  protected readonly availableTechnicalRoles = computed<DragDropItem[]>(() => {
    const selectedIds = new Set(this.technicalRoleIds());

    return this.technicalRoleBasicList()
      .filter((role) => !selectedIds.has(role.id))
      .map((role) => ({
        id: role.id,
        label: role.name,
      }));
  });


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {

    /**
     * Configura la cabecera en función del modo y del identificador
     * actuales de la ruta.
     */
    effect(() => {
      const mode = this.mode();
      const id = this.id();

      this.updateFormState();

      const actions: PageHeaderAction[] = [
        {
          type: PageHeaderActionType.BACK,
          label: 'common.actions.back',
          route: '/functional-role/list',
          variant: 'outline',
        },
        ...(id !== null
          ? [
            {
              type: PageHeaderActionType.DELETE,
              label: 'common.actions.delete',
              variant: 'danger',
            } as PageHeaderAction,
          ]
          : []),
      ];

      this.pageHeaderService.setHeader({
        icon: ICON_SOLID.SHIELD_HALVED,
        title: `functional-role.${mode.toLowerCase()}.title`,
        subtitle: `functional-role.${mode.toLowerCase()}.subtitle`,
        formMode: mode,
        loading: this.loading(),
        actions,
      });
    });

    /**
     * Escucha las acciones emitidas desde la cabecera compartida.
     */
    this.pageHeaderService.actionTriggered$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((action) => {
        switch (action.type) {
          case PageHeaderActionType.DELETE:
            void this.onDelete();
            break;
        }
      });

    /**
     * Limpia la cabecera cuando se destruye el componente.
     */
    this.destroyRef.onDestroy(() => {
      this.pageHeaderService.clear();
    });
  }


  // ============================================================
  // LIFECYCLE
  // ============================================================

  /**
   * Inicializa los datos necesarios para el formulario.
   */
  ngOnInit(): void {
    this.initialize();
  }


  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Valida el formulario y gestiona la creación o actualización
   * de un rol funcional.
   *
   * @author Andrés Ruiz Peñuela
   * @since 1.0.0
   */
  onSubmit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData: FunctionalRoleForm = this.form.getRawValue();

    this._loadingService.show();

    this.functionalRoleService.updatedAndCreated(formData)
      .pipe(
        finalize(() => this._loadingService.hide())
      )
      .subscribe({
        next: (response) => {
          this.router.navigate([
            '/functional-role/show',
            response.id
          ]);
        },
        error: (error) => {
          console.error('[FunctionalRole] Error al guardar:', error);
          this.httpErrorHandler.handle(error);
        }
      });
  }

  /**
   * Cancela la operación actual y vuelve al listado de roles funcionales.
   */
  onCancel(): void {
    this.router.navigate(['/functional-role/list']);
  }

  /**
   * Elimina el rol funcional actual.
   */
  async onDelete(): Promise<void> {
    // TODO Implementar eliminación.
  }


  // ============================================================
  // INITIALIZATION
  // ============================================================

  /**
   * Actualiza el estado de los controles según el modo del formulario.
   *
   * - CREATE: permite editar el código.
   * - EDIT: bloquea la edición del código.
   */
  private updateFormState(): void {
    if (this.isCreateMode() ) {
      this.form.controls.code.enable();
    } else {
      this.form.controls.code.disable();
    }
  }

  /**
   * Inicializa el formulario del rol funcional.
   *
   * Recupera los roles técnicos disponibles y, cuando se encuentra
   * en modo edición, los datos del rol funcional correspondiente.
   *
   * @param forceRefresh indica si debe forzarse la actualización de la caché.
   */
  private initialize(forceRefresh: boolean = false): void {
    const id = this.id();

    // Comprueba que exista un identificador válido en modo edición.
    if (this.isEditMode() && id === null) {
      const error = new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: {
          message: `Invalid functional role ID: ${this.routeId()}`,
        },
      });

      this.httpErrorHandler.handle(error, {
        redirectTo: {
          path: ['/error'],
          title: 'error.functional-role.load.title',
          message: 'error.functional-role.load.subtitle',
        },
      });

      return;
    }

    // Recupera los datos del rol funcional únicamente en modo edición.
    const roleRequest: Observable<FunctionalRoleForm | null> =
      this.isEditMode() && id !== null
        ? this.functionalRoleService.editById(id, forceRefresh)
        : of(null);

    this.loading.set(true);

    forkJoin({
      technicalRoleBasicList:
        this.technicalRoleService.findAllTechnicalRolesBasic(forceRefresh),

      functionalRole: roleRequest,
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({ technicalRoleBasicList, functionalRole }) => {
          this.initializeTechnicalRoles(technicalRoleBasicList);

          if (functionalRole !== null) {
            this.loadFunctionalRole(functionalRole);
          }
        },
        error: (error) => {
          this.httpErrorHandler.handle(error, {
            redirectTo: {
              path: ['/error'],
              title: 'error.functional-role.load.title',
              message: 'error.functional-role.load.subtitle',
            },
          });
        },
      });
  }


  // ============================================================
  // TECHNICAL ROLES
  // ============================================================

  /**
   * Prepara los roles técnicos disponibles.
   *
   * @param roles roles técnicos disponibles en el sistema.
   */
  private initializeTechnicalRoles(roles: TechnicalRoleBasic[]): void {
    this.technicalRoleBasicList.set(roles);
  }

  /**
   * Actualiza los roles técnicos seleccionados en el formulario.
   *
   * Sincroniza los identificadores del formulario con los elementos
   * seleccionados devueltos por el selector Drag & Drop.
   *
   * @param change Resultado de la operación realizada en el selector.
   * @since 1.0.0
   */
  protected onTechnicalRolesChange(
    change: DragDropTransfer<DragDropItem>,
  ): void {
    const technicalRoleIds = change.selectedItems
      .map(item => item.id)
      .filter((id): id is number => typeof id === 'number');

    this.form.controls.technicalRoleIds.setValue(technicalRoleIds);
    this.form.controls.technicalRoleIds.markAsDirty();
    this.form.controls.technicalRoleIds.markAsTouched();
    this.form.controls.technicalRoleIds.updateValueAndValidity();
  }


  // ============================================================
  // FUNCTIONAL ROLE
  // ============================================================

  /**
   * Carga los datos de un rol funcional en el formulario.
   *
   * Incluye los identificadores de los roles técnicos asociados.
   *
   * @param functionalRoleForm datos del rol funcional recuperados del backend.
   */
  private loadFunctionalRole(functionalRoleForm: FunctionalRoleForm): void {
    console.debug('[FunctionalRole] Cargando los datos del formulario');

    this.form.patchValue({
      id: functionalRoleForm.id,
      code: functionalRoleForm.code,
      translations: functionalRoleForm.translations,
      technicalRoleIds: functionalRoleForm.technicalRoleIds,
    });
  }


  // ============================================================
  // FORM SERVICE METHODS
  // ============================================================

  /**
   * Comprueba si el formulario es válido.
   */
  isValidForm(): boolean {
    return this.form.valid;
  }

  /**
   * Recupera un control del formulario por su nombre.
   */
  fieldForm(nameField: string): AbstractControl<any, any, any> | null {
    return this.form.get(nameField);
  }

  /**
   * Comprueba si un control ha sido tocado.
   */
  ifTouchField(nameField: string): boolean | undefined {
    return this.fieldForm(nameField)?.touched;
  }

  /**
   * Comprueba si un control presenta un error determinado.
   */
  hasError(nameField: string, errorCode: string): boolean | undefined {
    return this.fieldForm(nameField)?.hasError(errorCode);
  }
}
