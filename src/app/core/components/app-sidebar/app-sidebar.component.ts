import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Menú lateral de navegación de la aplicación.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app-sidebar.component.html'
})
export class AppSidebarComponent {

  /** Indica si se muestran las etiquetas del menú. */
  readonly expanded = input<boolean>(true);

  /** Indica si el sidebar se representa en móvil. */
  readonly mobile = input<boolean>(false);

  /** Evento emitido al seleccionar una opción de navegación. */
  readonly navigate = output<void>();
}
