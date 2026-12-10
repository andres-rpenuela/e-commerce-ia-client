
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';

import { TechnicalRoleBasic } from '../../models/technical-role.model';
import { TechnicalRoleService } from '../../servicies/technical-role-service';
import { FormMode } from '@shared/types/form-mode.type';
import { AclPageHeaderComponent } from '@shared/components/acl-page-header/acl-page-header.component';

/**
 * Componente encargado de mostrar el listado de roles técnicos.
 *
 * Responsabilidades:
 * - Obtener los roles técnicos básicos desde el backend.
 * - Mantener el estado reactivo del listado.
 * - Controlar el indicador de carga durante las peticiones.
 * - Delegar la gestión de errores HTTP al servicio compartido.
 *
 * @since 1.0.0
 */
@Component({
  selector: 'app-technical-role-list',
  imports: [RouterLink, TranslatePipe, SpinnerComponent, AclPageHeaderComponent],
  templateUrl: './technical-role-list.component.html',
  styleUrl: './technical-role-list.component.css',
})
export default class TechnicalRoleListComponent implements OnInit {
  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Servicio encargado de consultar los roles técnicos. */
  private readonly technicalRoleService = inject(TechnicalRoleService);

  /** Servicio compartido encargado de gestionar los errores HTTP. */
  private readonly httpErrorHandler = inject(HttpErrorHandlerService);

  private readonly router = inject(Router);

  // ============================================================
  // STATE
  // ============================================================

  /**
   * Listado reactivo de roles técnicos básicos obtenidos del backend.
   *
   * Se actualiza cuando finaliza correctamente la consulta.
   */
  readonly technicalRoleBasicList = signal<TechnicalRoleBasic[]>([]);

  /**
   * Indica si se está ejecutando la petición de consulta
   * de los roles técnicos.
   *
   * Permite controlar la visualización del indicador de carga.
   */
  readonly loading = signal<boolean>(false);

  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Catálogo de iconos utilizados en las acciones del listado. */
  protected readonly ICON_SOLID = ICON_SOLID;

  // ============================================================
  // LIFECYCLE
  // ============================================================

  /**
   * Inicializa el componente.
   *
   * <p>Solicita automáticamente el listado de roles técnicos
   * cuando se inicializa el componente.</p>
   *
   * @returns void
   * @since 1.0.0
   */
  ngOnInit(): void {
    this.loadTechnicalRoles();
  }

  /**
   * Navega al formulario de creación de un rol técnico.
   *
   * @returns void
   * @since 1.0.0
   */
  onCreate(): void {
    this.router.navigate(['/technical-role/create']);
  }

  /**
   * Elimina un rol técnico por su identificador.
   *
   * <p>Tras completar correctamente la eliminación en el backend,
   * actualiza el listado local eliminando el rol correspondiente,
   * sin necesidad de realizar una nueva petición HTTP.</p>
   *
   * @param id identificador del rol técnico que se desea eliminar
   * @returns void
   * @since 1.0.0
   */
  onDelete(id: number): void {
    this.technicalRoleService.delete(id).subscribe({
      next: () => {
        this.technicalRoleBasicList.update((roles) => roles.filter((role) => role.id !== id));
      },
      error: (error) => this.httpErrorHandler.handle(error),
    });
  }

  // ============================================================
  // PRIVATE METHODS
  // ============================================================

  /**
   * Obtiene el listado de roles técnicos básicos desde el backend
   * y actualiza el estado del componente.
   *
   * Flujo de ejecución:
   * 1. Activa el indicador de carga.
   * 2. Ejecuta la petición al servicio de roles técnicos.
   * 3. Si la petición finaliza correctamente, actualiza el Signal
   *    con los roles recibidos.
   * 4. Si se produce un error HTTP, delega su tratamiento al
   *    servicio compartido HttpErrorHandlerService.
   * 5. Independientemente del resultado, desactiva el indicador
   *    de carga mediante finalize().
   *
   * Tratamiento de errores delegado:
   * - 401: redirección a la página de inicio de sesión.
   * - 403: redirección a la página de acceso denegado.
   * - Otros errores: redirección a la página de error general.
   *
   * @returns void
   */
  private loadTechnicalRoles(): void {
    // Step 1. Activar el indicador de carga.
    this.loading.set(true);

    // Step 2. Solicitar el listado de roles técnicos básicos.
    this.technicalRoleService
      .findAllTechnicalRolesBasic()
      .pipe(
        // Step 2.1. Desactivar el indicador al finalizar la petición.
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        // Step 3. Actualizar el listado con los datos recibidos.
        next: (roles) => this.technicalRoleBasicList.set(roles),

        // Step 4. Delegar el tratamiento del error HTTP.
        error: (error) =>
          this.httpErrorHandler.handle(error, {
            redirectTo: {
              path: ['/error'],
              title: 'Error al cargar los roles técnicos',
              message: 'No ha sido posible obtener los roles técnicos.',
            },
          }),
      });
  }

  protected readonly FormMode = FormMode;
}
