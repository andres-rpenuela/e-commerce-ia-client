import { Component, computed, input, output } from '@angular/core';
import { FormMode } from '@shared/types/form-mode.type';
import { TranslatePipe } from '@ngx-translate/core';
/**
 * Componente compartido para mostrar las cabeceras
 * de las páginas de administración ACL.
 *
 * <p>Permite configurar el icono, título, descripción y modo
 * de visualización, así como proyectar acciones específicas.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  imports: [TranslatePipe],
  selector: 'shared-acl-page-header',
  styleUrl: './acl-page-header.component.css',
  templateUrl: './acl-page-header.component.html',
})
export class AclPageHeaderComponent {
  /** Título de la página. */
  readonly title = input.required<string>();

  /** Icono de la cabecera. */
  readonly icon = input.required<string>();

  /** Descripción de la página. */
  readonly description = input<string | null>(null);

  /** Modo de visualización de la página. */
  readonly mode = input<FormMode | null>(null);

  /** Indica si se deben ocultar las acciones durante la carga. */
  readonly loading = input(false);

  readonly totalItems = input<number>(0);
  // readonly refresh = output<void>();
  // readonly delete = output<void>();

  /** Indica si debe mostrarse la etiqueta del modo. */
  readonly showMode = computed(() => this.mode() !== null);
  protected readonly FormMode = FormMode;

  findAll(){

  }
}
