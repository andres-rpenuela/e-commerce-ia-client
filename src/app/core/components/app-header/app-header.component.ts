
import { Component, inject, input, output } from '@angular/core';
import { ThemeService } from '@shared/servicies/theme/theme.service';

/**
 * Cabecera global de la aplicación.
 *
 * Gestiona las acciones generales de navegación,
 * configuración visual y acceso al perfil.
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

  /** Servicio encargado de gestionar el tema visual. */
  protected readonly themeService = inject(ThemeService);

  /** Estado de expansión del sidebar de escritorio. */
  readonly sidebarExpanded = input<boolean>(true);

  /** Evento para alternar el sidebar de escritorio. */
  readonly toggleSidebar = output<void>();

  /** Evento para alternar el sidebar móvil. */
  readonly toggleMobileSidebar = output<void>();
}
