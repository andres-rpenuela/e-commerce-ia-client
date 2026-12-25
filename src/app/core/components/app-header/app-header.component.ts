
import { Component, inject, input, linkedSignal, output, signal, WritableSignal } from '@angular/core';
import { ThemeService } from '@shared/servicies/theme/theme.service';
import { PaletteService } from '@shared/servicies/palette/palette.service';
import { TranslatePipe } from '@ngx-translate/core';
import { environment } from '../../../../environments/environment';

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
  imports: [TranslatePipe],
  templateUrl: './app-header.component.html',
})
export class AppHeaderComponent {
  /** Servicio encargado de gestionar el tema visual. */
  protected readonly themeService = inject(ThemeService);

  /** Servicio encargado de gestionar la paleta. */
  protected readonly paletteService = inject(PaletteService);
  /** Estado de expansión del sidebar de escritorio. */
  readonly sidebarExpanded = input<boolean>(true);

  /** Evento para alternar el sidebar de escritorio. */
  readonly toggleSidebar = output<void>();

  /** Evento para alternar el sidebar móvil. */
  readonly toggleMobileSidebar = output<void>();


  /**
   * Indica si el selector de paletas está habilitado.
   *
   * @author Andrés Ruiz Peñuela
   * @since 1.0.0
   */
  readonly enablePalette: WritableSignal<boolean> = signal(
    String(environment?.palette?.enable).toLowerCase() === 'true'
  );
}
