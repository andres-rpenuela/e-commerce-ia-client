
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
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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

import { TechnicalRoleService } from '../../../technical-roles/servicies/technical-role-service';
import { FunctionalRoleService } from '../../servicies/functional-role-service';

import { FunctionalRoleForm } from '../../models/functional-role-edit-response.model';
import { TranslationInput } from '@shared/models/translation-input.model';
import { TechnicalRoleBasic } from '../../../technical-roles/models/technical-role.model';

import { PageHeaderAction } from '@shared/models/page-header.model';
import { PageHeaderActionType } from '@shared/types/page-header-action.type';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { HttpErrorResponse } from '@angular/common/http';
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { TranslatePipe } from '@ngx-translate/core';
import { LabelFormComponent } from '@shared/components/label-form/label-form.component';
import { TranslationInputFormComponent } from '@shared/components/translation-form/translation-input-form.component';

/**
 * Componente encargado de crear y editar roles funcionales.
 *
 * Gestiona el modo de visualización, el identificador obtenido
 * de la ruta, el estado del formulario y los roles técnicos
 * asociados al rol funcional.
 *
 * Prepara la estructura necesaria para la futura integración
 * del selector de roles técnicos mediante Drag & Drop.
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
  protected readonly loadingService = inject(LoadingService);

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

        return Object.values(FormMode).includes(mode) ? (mode as FormMode) : undefined;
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

    return value !== null && Number.isInteger(value) && value > 0 ? value : null;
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
    this.isCreateMode() ? 'common.actions.create' : 'common.actions.save',
  );

  // ============================================================
  // FORM
  // ============================================================

  /**
   * Formulario de creación y edición de roles funcionales.
   *
   * technicalRoleIds mantiene los identificadores de los roles
   * técnicos asociados, preparando la futura integración
   * con el selector Drag & Drop.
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

    technicalRoleIds: this.fb.control<number[]>([], [Validators.required, Validators.minLength(1)]),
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
   * Procesa el envío del formulario.
   */
  onSubmit(): void {
    // TODO Implementar creación y actualización.
  }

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
   * Elimina el rol funcional actual.
   */
  async onDelete(): Promise<void> {
    // TODO Implementar eliminación.
  }

  // ============================================================
  // INITIALIZATION
  // ============================================================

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
      technicalRoleBasicList: this.technicalRoleService.findAllTechnicalRolesBasic(forceRefresh),

      functionalRole: roleRequest,
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({ technicalRoleBasicList, functionalRole }) => {
          if (functionalRole !== null) {
            this.loadFunctionalRole(functionalRole);
          }

          this.initializeTechnicalRoles(technicalRoleBasicList);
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
   * Mantiene la lista de roles técnicos disponible para la futura
   * integración del selector Drag & Drop.
   *
   * Los identificadores seleccionados se cargan directamente
   * en el formulario mediante loadFunctionalRole().
   *
   * @param roles roles técnicos disponibles en el sistema.
   */
  private initializeTechnicalRoles(roles: TechnicalRoleBasic[]): void {
    this.technicalRoleBasicList.set(roles);
  }

  // ============================================================
  // FUNCTIONAL ROLE
  // ============================================================

  /**
   * Carga los datos de un rol funcional en el formulario.
   *
   * Incluye los identificadores de los roles técnicos asociados,
   * que posteriormente utilizará el selector Drag & Drop.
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
}
