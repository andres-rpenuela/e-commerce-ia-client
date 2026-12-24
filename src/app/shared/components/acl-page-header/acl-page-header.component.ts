// import { Component, computed, input, output } from '@angular/core';
// import { FormMode } from '@shared/types/form-mode.type';
// import { TranslatePipe } from '@ngx-translate/core';
// import { PageHeaderAction } from '@shared/models/page-header.models';
// /**
//  * Componente compartido para mostrar las cabeceras
//  * de las páginas de administración ACL.
//  *
//  * <p>Permite configurar el icono, título, descripción y modo
//  * de visualización, así como proyectar acciones específicas.</p>
//  *
//  * @author Andrés Ruiz Peñuela
//  * @since 1.0.0
//  */
// @Component({
//   imports: [TranslatePipe],
//   selector: 'shared-acl-page-header',
//   styleUrl: './acl-page-header.component.css',
//   templateUrl: './acl-page-header.component.html',
// })
// export class AclPageHeaderComponent {
//   /** Título de la página. */
//   readonly title = input.required<string>();
//
//   /** Icono de la cabecera. */
//   readonly icon = input.required<string>();
//
//   /** Descripción de la página. */
//   readonly description = input<string | null>(null);
//
//   /** Modo de visualización de la página. */
//   readonly mode = input<FormMode | null>(null);
//
//   /** Indica si se deben ocultar las acciones durante la carga. */
//   readonly loading = input(false);
//
//   readonly totalItems = input<number>(0);
//   // readonly refresh = output<void>();
//   // readonly delete = output<void>();
//
//   /** Indica si debe mostrarse la etiqueta del modo. */
//   readonly showMode = computed(() => this.mode() !== null);
//   protected readonly FormMode = FormMode;
//
//   /**
//    * Devuelve las clases CSS correspondientes a la variante de una acción.
//    *
//    * Si no se especifica ninguna variante, utiliza outline como valor
//    * predeterminado.
//    *
//    * @param action Acción configurada en la cabecera.
//    * @returns Clases CSS correspondientes a la variante.
//    * @since 1.0.0
//    */
//   protected getActionClasses(action: PageHeaderAction): string {
//     const variants: Record<string, string> = {
//       primary: 'btn-primary',
//       secondary: 'btn-outline',
//       outline: 'btn-outline',
//       ghost: 'btn-ghost',
//       danger: 'btn-outline btn-error',
//     };
//
//     return `btn btn-sm ${variants[action.variant ?? 'outline'] ?? 'btn-outline'}`;
//   }
// }

import { Component, computed, input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { PageHeaderAction } from '@core/components/app-header/models/page-header.model';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { FORM_MODE } from '@shared/types/form-mode.type';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';

/**
 * Componente compartido para mostrar las cabeceras
 * de las páginas de administración ACL.
 *
 * Centraliza la presentación de títulos, descripciones,
 * iconos, modos de formulario, contadores y acciones.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'shared-acl-page-header',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
  ],
  templateUrl: './acl-page-header.component.html',
  styleUrl: './acl-page-header.component.css',
})
export class AclPageHeaderComponent {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Servicio compartido para gestionar las acciones de cabecera. */
  protected readonly pageHeaderService = inject(PageHeaderService);

  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Tipos de acciones disponibles en la cabecera. */
  protected readonly PageHeaderActionType = PageHeaderActionType;

  /** Modos de visualización disponibles. */
  protected readonly FormMode = FORM_MODE;

  // ============================================================
  // INPUTS
  // ============================================================

  /** Título de la página. */
  readonly title = input.required<string>();

  /** Icono de la cabecera. */
  readonly icon = input.required<string>();

  /** Descripción de la página. */
  readonly description = input<string | null>(null);

  /** Modo de visualización de la página. */
  readonly mode = input<FORM_MODE | null>(null);

  /** Indica si se deben ocultar las acciones durante la carga. */
  readonly loading = input(false);

  /** Número total de elementos asociados a la página. */
  readonly totalItems = input(0);

  /** Acciones disponibles en la cabecera. */
  readonly actions = input<readonly PageHeaderAction[]>([]);

  // ============================================================
  // COMPUTED
  // ============================================================

  /** Indica si debe mostrarse la etiqueta del modo. */
  readonly showMode = computed(() => this.mode() !== null);

  // ============================================================
  // METHODS
  // ============================================================

  /**
   * Obtiene las clases CSS correspondientes a la variante
   * visual de una acción.
   *
   * Si no se especifica ninguna variante, utiliza outline
   * como valor predeterminado.
   *
   * @param action Acción configurada en la cabecera.
   * @returns Clases CSS correspondientes a la variante.
   * @since 1.0.0
   */
  protected getActionClasses(action: PageHeaderAction): string {
    const variants: Record<string, string> = {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      outline: 'btn-outline',
      ghost: 'btn-ghost',
      danger: 'btn-error',
    };

    const variant = action.variant ?? 'outline';

    return `btn btn-sm ${variants[variant] ?? variants['outline']}`;
  }
}
