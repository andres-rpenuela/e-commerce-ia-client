
import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NAVIGATION_SECTIONS } from '@core/components/app-sidebar/data/navigation.data';
import { TranslatePipe } from '@ngx-translate/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { NavigationSection } from '@core/components/app-sidebar/models/navigation-section.model';
import { NavigationItem } from '@core/components/app-sidebar/models/navigation-item.model';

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
    RouterLinkActive,
    TranslatePipe,
    NgClass,
    NgTemplateOutlet
  ],
  templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {

  /** Indica si se muestran las etiquetas del menú. */
  readonly expanded = input<boolean>(true);

  /** Indica si el sidebar se representa en móvil. */
  readonly mobile = input<boolean>(false);

  /** Evento emitido al seleccionar una opción de navegación. */
  readonly navigate = output<void>();

  /** Secciones disponibles en el menú lateral. */
  protected readonly navigationSections: NavigationSection[] = NAVIGATION_SECTIONS;

  /**
   * Returns the navigation items belonging to a section.
   *
   * @param section Navigation section.
   * @returns Navigation items or an empty array.
   *
   * @author Andrés Ruiz Peñuela
   * @since 1.0.0
   */
  protected getItems(section: NavigationSection): NavigationItem[] {
    return Array.isArray(section.items)
      ? section.items as NavigationItem[]
      : [];
  }
}
