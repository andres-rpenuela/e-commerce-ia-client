import { Component, input, output } from '@angular/core';

/**
 * Cabecera global de la aplicación.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './app-header.component.html'
})
export class AppHeaderComponent {

  /** Estado de expansión del sidebar de escritorio. */
  readonly sidebarExpanded = input<boolean>(true);

  /** Evento para alternar el sidebar de escritorio. */
  readonly toggleSidebar = output<void>();

  /** Evento para alternar el sidebar móvil. */
  readonly toggleMobileSidebar = output<void>();
}
