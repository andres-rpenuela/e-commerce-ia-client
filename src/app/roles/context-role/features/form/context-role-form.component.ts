
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
  Signal,
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { ActivatedRoute, Data, ParamMap, Router } from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';

import {
  finalize,
  forkJoin,
  map,
  Observable,
  of,
} from 'rxjs';

// ============================================================
// SERVICES
// ============================================================

import { ContextRoleService } from '../../servicies/context-role.service';
import { FunctionalRoleService } from '../../../funtional-roles/servicies/functional-role.service';

import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';
import { LoadingService } from '@shared/servicies/loading/loading.service';
import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';

// ============================================================
// MODELS
// ============================================================

import { FunctionalRoleBasic } from '../../../funtional-roles/models/functional-role.model';
import { TranslationInput } from '@shared/models/translation-input.model';
import { ContextRoleForm } from '../../models/context-role-edit-response.model';
import { ContextOption } from '../../models/context-option.model';

import { DragDropSelectorConfig } from '@shared/components/drag-drop-selector/models/drag-drop-selector-config.model';
import { DragDropItem } from '@shared/components/drag-drop-selector/models/drag-drop-item.model';
import { DragDropTransfer } from '@shared/components/drag-drop-selector/models/drag-drop-transfer.model';

import { PageHeaderAction } from '@core/components/app-header/models/page-header.model';

// ============================================================
// TYPES AND CONSTANTS
// ============================================================

import { FORM_MODE } from '@shared/types/form-mode.type';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';
import { IconSolid } from '@shared/types/icon-font-awesome.type';
import { ContextType } from '../../types/context.type';

import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { CONTEXT_TYPE_OPTIONS } from '../../data/context-type-options.data';

// ============================================================
// COMPONENTS
// ============================================================

import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { LabelFormComponent } from '@shared/components/label-form/label-form.component';
import { TranslationInputFormComponent } from '@shared/components/translation-form/translation-input-form.component';
import { DragDropSelectorComponent } from '@shared/components/drag-drop-selector/drag-drop-selector.component';

import { TranslatePipe } from '@ngx-translate/core';
import { JsonPipe, NgTemplateOutlet } from '@angular/common';

import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-form',
  imports: [
    SpinnerComponent,
    TranslatePipe,
    FormsModule,
    ReactiveFormsModule,
    JsonPipe,
    NgTemplateOutlet,
    LabelFormComponent,
    TranslationInputFormComponent,
    DragDropSelectorComponent,
  ],
  styleUrl: './context-role-form.component.css',
  templateUrl: './context-role-form.component.html',
})
export default class ContextRoleFormComponent implements OnInit {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Constructor de formularios reactivos. */
  protected readonly fb = inject(FormBuilder).nonNullable;

  /** Servicio de consulta y gestión de roles de contexto. */
  protected readonly contextRoleService = inject(ContextRoleService);

  /** Servicio de gestión de roles funcionales. */
  protected readonly functionalRoleService = inject(FunctionalRoleService);

  /** Servicio encargado de gestionar la cabecera compartida. */
  private readonly _pageHeaderService = inject(PageHeaderService);

  /** Servicio de confirmación de operaciones. */
  private readonly _confirmDialogService = inject(ConfirmDialogService);

  /** Ruta activa del componente. */
  private readonly _route = inject(ActivatedRoute);

  /** Servicio de navegación del router. */
  private readonly _router = inject(Router);

  /** Servicio centralizado de carga. */
  private readonly _loadingService = inject(LoadingService);

  /** Servicio centralizado de gestión de errores HTTP. */
  private readonly _httpErrorHandler = inject(HttpErrorHandlerService);

  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly _destroyRef = inject(DestroyRef);


  // ============================================================
  // ROUTE STATE
  // ============================================================

  /**
   * Identificador original obtenido de los parámetros de ruta.
   */
  private readonly routeId = toSignal(
    this._route.paramMap.pipe(
      map((params: ParamMap) => {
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
    this._route.data.pipe(
      map((data: Data) => {
        const mode = data['mode'];

        return Object.values(FORM_MODE).includes(mode)
          ? (mode as FORM_MODE)
          : undefined;
      }),
    ),
    { initialValue: undefined },
  );


  // ============================================================
  // COMPUTED
  // ============================================================

  /** Indica si el identificador de ruta es válido. */
  readonly hasValidId = computed(() => this.id() !== null);

  /** Identificador válido del rol de contexto. */
  readonly id: Signal<number | null> = computed(() => {
    const value = this.routeId();

    return value !== null && Number.isInteger(value) && value > 0
      ? value
      : null;
  });

  /** Modo actual del formulario. */
  readonly mode = computed(() => this.routeMode() ?? FORM_MODE.CREATE);

  /** Indica si el formulario está en modo creación. */
  readonly isCreateMode = computed(() => this.mode() === FORM_MODE.CREATE);

  /** Indica si el formulario está en modo edición. */
  readonly isEditMode = computed(() => this.mode() === FORM_MODE.EDIT);

  /** Clave de traducción del botón de envío. */
  readonly submitKey = computed(() =>
    this.isCreateMode()
      ? 'common.actions.create'
      : 'common.actions.save',
  );

  /**
   * Acciones disponibles en la cabecera según el identificador de ruta.
   */
  readonly actions = computed<PageHeaderAction[]>(() => [
    {
      type: PageHeaderActionType.BACK,
      label: 'common.actions.back',
      route: '/context-role/list',
      variant: 'outline',
    },
    ...(this.id() !== null
      ? [
        {
          type: PageHeaderActionType.DELETE,
          label: 'common.actions.delete',
          variant: 'danger',
        } satisfies PageHeaderAction,
      ]
      : []),
  ]);


  // ============================================================
  // STATE
  // ============================================================

  /** Indica si se están cargando los datos del formulario. */
  protected readonly loading = signal(false);

  /** Indica si se está eliminando el rol de contexto. */
  protected readonly deleting = signal(false);

  /** Indica si el usuario ha intentado enviar el formulario. */
  protected readonly submitted = signal(false);

  /** Listado de roles funcionales disponibles. */
  private readonly functionalRoleBasicList = signal<FunctionalRoleBasic[]>([]);


  // ============================================================
  // FORM
  // ============================================================

  /**
   * Formulario reactivo de gestión de roles de contexto.
   */
  protected readonly form = this.fb.group({
    id: this.fb.control<number | null>(null),

    code: this.fb.control('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100),
    ]),

    contextType: this.fb.control<ContextType | null>(
      null,
      [Validators.required],
    ),

    translations: this.fb.control<TranslationInput[]>(
      [],
      [
        Validators.required,
        Validators.minLength(2),
      ],
    ),

    functionalRoleIds: this.fb.control<number[]>(
      [],
      [
        Validators.required,
        Validators.minLength(1),
      ],
    ),
  });


  // ============================================================
  // FORM STATE
  // ============================================================

  /**
   * Convierte los cambios del control functionalRoleIds
   * en una señal reactiva.
   */
  protected readonly selectFunctionalRoleIds = toSignal(
    this.form.controls.functionalRoleIds.valueChanges,
    {
      initialValue: this.form.controls.functionalRoleIds.value,
    },
  );


  // ============================================================
  // DRAG & DROP
  // ============================================================

  /** Configuración del selector Drag & Drop. */
  protected readonly dragDropConfig: DragDropSelectorConfig = {
    available: {
      title: 'drag-drop.panel.available.title',
      emptyText: 'drag-drop.panel.available.emptyText',
    },
    selected: {
      title: 'drag-drop.panel.available.selected.title',
      emptyText: 'drag-drop.panel.selected.emptyText',
    },
    allowReorder: true,
    allowMultipleSelection: false,
    showSearch: true,
  };

  /**
   * Roles funcionales seleccionados.
   *
   * Mapea los identificadores seleccionados a elementos del selector.
   */
  protected readonly selectedFunctionalRoles = computed<DragDropItem[]>(() => {
    const selectedIds = new Set(this.selectFunctionalRoleIds());

    return this.functionalRoleBasicList()
      .filter(role => selectedIds.has(role.id))
      .map(role => ({
        id: role.id,
        label: role.name,
      }));
  });

  /**
   * Roles funcionales disponibles.
   *
   * Excluye los roles que ya están seleccionados.
   */
  protected readonly availableFunctionalRoles = computed<DragDropItem[]>(() => {
    const selectedIds = new Set(this.selectFunctionalRoleIds());

    return this.functionalRoleBasicList()
      .filter(role => !selectedIds.has(role.id))
      .map(role => ({
        id: role.id,
        label: role.name,
      }));
  });


  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Iconos disponibles en la aplicación. */
  protected readonly ICON_SOLID: IconSolid = ICON_SOLID;

  /** Modos de visualización del formulario. */
  protected readonly FORM_MODE = FORM_MODE;

  /** Tipos de contexto disponibles en la aplicación. */
  protected readonly contextTypeOptions: ContextOption[] = CONTEXT_TYPE_OPTIONS;

  /** Indica si está habilitado el modo de depuración. */
  protected readonly debugOn = signal(
    String(environment?.debug).toLowerCase() === 'true'
  );

  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {

    /**
     * Configura la cabecera en función del modo, identificador y estado actuales.
     */
    effect(() => {
      this._pageHeaderService.setHeader({
        icon: ICON_SOLID.LAYER_GROUP,
        title: `context-role.${this.mode().toLowerCase()}.title`,
        subtitle: `context-role.${this.mode().toLowerCase()}.subtitle`,
        formMode: this.mode(),
        loading: this.loading(),
        actions: this.actions(),
      });
    });

    /**
     * Escucha las acciones emitidas desde la cabecera compartida.
     */
    this._pageHeaderService.actionTriggered$
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe(action => {
        switch (action.type) {
          case PageHeaderActionType.DELETE:
            void this.onDelete();
            break;
        }
      });

    /**
     * Limpia la cabecera cuando se destruye el componente.
     */
    this._destroyRef.onDestroy(() => {
      this._pageHeaderService.clear();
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
   * Actualiza los roles funcionales seleccionados en el formulario.
   *
   * Sincroniza los identificadores del formulario con los elementos
   * seleccionados devueltos por el selector Drag & Drop.
   *
   * @param change Resultado de la operación realizada en el selector.
   * @since 1.0.0
   */
  protected onFunctionalRolesChange(
    change: DragDropTransfer<DragDropItem>,
  ): void {
    const functionalRoleIds = change.selectedItems
      .map(item => item.id)
      .filter((id): id is number => typeof id === 'number');

    this.form.controls.functionalRoleIds.setValue(functionalRoleIds);

    this.form.controls.functionalRoleIds.markAsDirty();
    this.form.controls.functionalRoleIds.markAsTouched();
    this.form.controls.functionalRoleIds.updateValueAndValidity();
  }

  /**
   * Envía el formulario si todos los controles son válidos.
   *
   * Marca todos los controles como tocados para mostrar los errores
   * de validación cuando el usuario intenta enviar un formulario inválido.
   */
  protected onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();

    if (this.form.invalid || this.form.pending) {
      return;
    }

    const formData: ContextRoleForm = this.form.getRawValue();

    this._loadingService.show();

    this.contextRoleService.updatedAndCreated(formData)
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        finalize(() => this._loadingService.hide()),
      )
      .subscribe({
        next: response => {
          this._router.navigate([
            '/context-role/show',
            response.id,
          ]);
        },
        error: error => {
          console.error('[ContextRole] Error al guardar:', error);
          this._httpErrorHandler.handle(error);
        },
      });
  }

  /**
   * Cancela la operación y vuelve al listado.
   */
  protected onCancel(): void {
    this._router.navigate(['/context-role/list']);
  }

  /**
   * Elimina el rol de contexto.
   */
  protected async onDelete(): Promise<void> {
    // Pendiente de implementar.
  }


  // ============================================================
  // FORM VALIDATION
  // ============================================================

  /**
   * Comprueba si un control tiene configurado el validador required.
   *
   * Permite determinar dinámicamente si un campo es obligatorio.
   *
   * @param controlName Nombre del control del formulario.
   * @returns true si el control tiene el validador required.
   */
  protected isRequired(controlName: string): boolean {
    const control = this.fieldForm(controlName);

    return control?.hasValidator(Validators.required) ?? false;
  }

  /**
   * Determina si deben mostrarse los errores de un control.
   *
   * Los errores se muestran cuando:
   * - El formulario ha sido modificado.
   * - El control ha sido tocado.
   * - El usuario ha intentado enviar el formulario.
   *
   * @param controlName Nombre del control del formulario.
   * @returns true si deben mostrarse los errores.
   */
  protected shouldShowErrors(controlName: string): boolean {
    const control = this.fieldForm(controlName);

    return (
      control !== null &&
      control.invalid &&
      (
        this.form.dirty ||
        control.touched ||
        this.submitted()
      )
    );
  }

  /**
   * Comprueba si el formulario es válido.
   */
  protected isValidForm(): boolean {
    return this.form.valid;
  }

  /**
   * Recupera un control del formulario por su nombre.
   *
   * @param nameField Nombre del control.
   * @returns Control encontrado o null.
   */
  protected fieldForm(
    nameField: string,
  ): AbstractControl | null {
    return this.form.get(nameField);
  }

  /**
   * Comprueba si un control presenta un error determinado.
   *
   * @param nameField Nombre del control.
   * @param errorCode Código del error.
   * @returns true si existe el error.
   */
  protected hasError(
    nameField: string,
    errorCode: string,
  ): boolean {
    return this.fieldForm(nameField)?.hasError(errorCode) ?? false;
  }


  // ============================================================
  // INITIALIZATION
  // ============================================================

  /**
   * Actualiza el estado de los controles según el modo del formulario.
   *
   * - CREATE: permite editar el código y el tipo.
   * - EDIT: bloquea la edición del código y el tipo.
   */
  private updateFormState(): void {
    if (this.isCreateMode()) {
      this.form.controls.code.enable();
      this.form.controls.contextType.enable();
    } else {
      this.form.controls.code.disable();
      this.form.controls.contextType.disable();
    }
  }

  /**
   * Inicializa los datos necesarios para el formulario.
   *
   * Recupera los datos del rol de contexto en modo edición
   * y el listado de roles funcionales.
   *
   * @param forceRefresh Indica si debe forzarse la actualización de datos.
   */
  private initialize(forceRefresh: boolean = false): void {

    // Comprueba que exista un identificador válido en modo edición.
    if (this.isEditMode() && this.id() === null) {
      const error = new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: {
          message: `Invalid context role ID: ${this.routeId()}`,
        },
      });

      this._httpErrorHandler.handle(error, {
        redirectTo: {
          path: ['/error'],
          title: 'error.functional-role.load.title',
          message: 'error.functional-role.load.subtitle',
        },
      });

      return;
    }

    // Recupera los datos del rol de contexto únicamente en modo edición.
    const roleRequest: Observable<ContextRoleForm | null> =
      this.isEditMode() && this.id() !== null
        ? this.contextRoleService.editById(this.id()!, forceRefresh)
        : of(null);

    this.loading.set(true);

    forkJoin({
      recoverContextRoleForm: roleRequest,
      functionalRoleList:
        this.functionalRoleService.findAllFunctionalRoleBasic(forceRefresh),
    })
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        finalize(() => {
          this.loading.set(false);
          this.updateFormState();
        }),
      )
      .subscribe({
        next: ({ recoverContextRoleForm, functionalRoleList }) => {

          // Inicializa primero los roles funcionales disponibles.
          this.initializeContextRoles(functionalRoleList);

          // Recupera los datos del formulario en modo edición.
          if (recoverContextRoleForm !== null) {
            this.loadContextRoleForm(recoverContextRoleForm);
          }

          // Mantiene el formulario limpio después de cargar los datos.
          this.form.markAsPristine();
          this.form.markAsUntouched();

          // Reinicia el estado de envío.
          this.submitted.set(false);
        },
        error: error => {
          this._httpErrorHandler.handle(error, {
            redirectTo: {
              path: ['/error'],
              title: 'error.context-role.load.title',
              message: 'error.context-role.load.subtitle',
            },
          });
        },
      });
  }


  // ============================================================
  // LOAD DATA
  // ============================================================

  /**
   * Inicializa el listado de roles funcionales.
   *
   * @param roles Roles funcionales recuperados del servicio.
   */
  private initializeContextRoles(
    roles: FunctionalRoleBasic[],
  ): void {
    this.functionalRoleBasicList.set(roles);
  }

  /**
   * Carga los datos recuperados en el formulario.
   *
   * @param role Datos del rol de contexto.
   */
  private loadContextRoleForm(role: ContextRoleForm): void {
    this.form.patchValue({
      id: role.id,
      code: role.code,
      contextType: role.contextType,
      translations: role.translations,
      functionalRoleIds: role.functionalRoleIds,
    });

    console.log('ContextType recuperado:', role.contextType);
    console.log(
      'ContextType del formulario:',
      this.form.controls.contextType.value,
    );
    console.log('Opciones disponibles:', this.contextTypeOptions);
  }
}
