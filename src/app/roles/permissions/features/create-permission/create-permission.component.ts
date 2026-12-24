import { Component, DestroyRef, effect, inject, OnInit, Signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { TranslatePipe } from '@ngx-translate/core';
import { TranslationInput } from '@shared/models/translation-input.model';
import { LabelFormComponent } from '@shared/components/label-form/label-form.component';
import { PERMISSION_ACTIONS } from '@shared/contants/permission.data';
import { TranslationInputFormComponent } from '@shared/components/translation-form/translation-input-form.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { IconsComponent } from '@shared/components/icons/icons.component';
import { PermissionService } from '../../services/permission.service';
import { PERMISSION_ACTION_MAP, PermissionAction } from '@shared/types/permission.type';
import { distinctUntilChanged, finalize, of, startWith, switchMap } from 'rxjs';
import { PermissionBasic } from '../../models/permission-basic.model';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { ToastService } from '@shared/servicies/toast/toast-service';
import { Router } from '@angular/router';
import { LoadingService } from '@shared/servicies/loading/loading.service';
import { CreatePermissionCommand } from '../../models/create-permission-command.model';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { FORM_MODE } from '@shared/types/form-mode.type';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';

@Component({
  selector: 'app-create-permission',
  templateUrl: './create-permission.component.html',
  styleUrls: ['./create-permission.component.css'],
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    LabelFormComponent,
    TranslationInputFormComponent,
    ButtonComponent,
    IconsComponent,
    SpinnerComponent,
    //JsonPipe,
    //NgTemplateOutlet,
  ],
})
export class CreatePermissionComponent implements OnInit {
  // ============================================================
  // DEPENDENCIES
  // ============================================================

  private readonly _router = inject(Router);
  private readonly _formBuilder: FormBuilder = inject(FormBuilder);
  private readonly _toastService = inject(ToastService);
  private readonly _permissionService: PermissionService = inject(PermissionService);
  private readonly _loadingService = inject(LoadingService);

  /** Servicio encargado de gestionar la información de la cabecera. */
  protected readonly pageHeaderService = inject(PageHeaderService);
  /** Referencia utilizada para gestionar la destrucción del componente. */
  private readonly destroyRef = inject(DestroyRef);

  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Catálogo de iconos utilizados en el componente. */
  protected readonly ICON_SOLID = ICON_SOLID;

  /** Modos de formulario disponibles en la aplicación. */
  protected readonly FormMode = FORM_MODE;

  protected readonly actions: [PermissionAction, string][] = Array.from(
    PERMISSION_ACTIONS.entries(),
  );

  // ============================================================
  // FORM
  // ============================================================

  readonly permissionForm = this._formBuilder.group({
    code: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(3)]],
    parentId: [],
    action: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(3)]],
    translations: [[] as TranslationInput[], [Validators.required, Validators.minLength(2)]],
  });

  // Depends on value at action control
  readonly permissionParent: Signal<PermissionBasic[]> = toSignal(
    this.permissionForm.controls.action.valueChanges.pipe(
      startWith(this.permissionForm.controls.action.value),
      distinctUntilChanged(),
      switchMap((action) =>
        action
          ? this._permissionService
              .findPermissionCandidates(action as PermissionAction)
              .pipe(startWith([] as PermissionBasic[])) // ¡clave! startWith([]) dentro de switchMap() para vaciar inmediatamente los candidatos cada vez que cambia la acción.
          : of([]),
      ),
    ),
    { initialValue: [] },
  );

  constructor() {
    effect(() => {
      const hasCandidates = this.permissionParent().length > 0;
      const parentControl = this.permissionForm.controls.parentId;

      if (hasCandidates && parentControl.disabled) {
        parentControl.enable();
      } else if (!hasCandidates && parentControl.enabled) {
        parentControl.disable();
      }

      this.pageHeaderService.setHeader({
        icon: ICON_SOLID.KEY,
        title: 'permissions.create.title',
        subtitle: 'permissions.create.subtitle',
        formMode: FORM_MODE.CREATE,
        loading: this._loadingService.loading(),
        actions: [
          {
            type: PageHeaderActionType.BACK,
            label: 'common.actions.back',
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
            console.log('Acción REFRESH recibida');
            // no implemet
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

  ngOnInit() {}

  /**
   * Crea un permiso a partir de los datos del formulario.
   *
   * Transforma las traducciones al formato esperado por el backend
   * y gestiona los estados de carga, éxito y error.
   */
  protected onSubmit(): void {
    if (this.permissionForm.invalid) {
      this.permissionForm.markAllAsTouched();
      return;
    }

    const formValue = this.permissionForm.getRawValue();

    const request: CreatePermissionCommand = {
      code: formValue.code!,
      permissionAction: PERMISSION_ACTION_MAP.get(formValue.action!)!,
      parentId: formValue.parentId,

      translations: formValue.translations!.map((translation: any) => ({
        localeId: translation.localeId,
        fields: translation.fields.map((field: any) => ({
          field: field.field,
          value: field.value,
        })),
      })),
    };

    this._loadingService.show();

    this._permissionService
      .create(request)
      .pipe(
        finalize(() => {
          this._loadingService.hide();
        }),
      )
      .subscribe({
        next: () => {
          this._toastService.success('toast.permission.success');
          this._router.navigate(['/permissions']);
        },
        error: (error) => {
          console.error('Error creating permission', error);

          const body = error.error;

          const message = body?.details?.length
            ? body.details.map((detail: any) => `${detail.field}: ${detail.message}`).join('\n')
            : (body?.message ?? 'Ha ocurrido un error inesperado');

          this._toastService.error(message);
        },
      });
  }

  /** Methods services form */
  isValidForm(): boolean {
    return this.permissionForm.valid;
  }

  fieldForm(nameField: string): AbstractControl<any, any, any> | null {
    return this.permissionForm.get(nameField);
  }

  ifTouchField(nameField: string): boolean | undefined {
    return this.fieldForm(nameField!)?.touched;
  }

  hasError(nameField: string, errorCode: string): boolean | undefined {
    return this.fieldForm(nameField!)?.hasError(errorCode);
  }
}
