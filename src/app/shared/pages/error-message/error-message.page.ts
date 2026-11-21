import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { IconSolid } from '@shared/types/icon-font-awesome.type';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Página compartida para mostrar errores al usuario.
 *
 * Recupera el título y el mensaje enviados mediante
 * el estado de navegación.
 *
 * @since 1.0.0
 */
@Component({
  selector: 'app-error-message',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './error-message.page.html',
  styleUrl: './error-message.page.css',
})
export default class ErrorMessagePage {
  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Servicio de navegación. */
  private readonly router = inject(Router);

  // ============================================================
  // STATE
  // ============================================================

  /** Estado recibido durante la navegación. */
  private readonly state = this.router.currentNavigation()?.extras.state ?? history.state;

  // ============================================================
  // INPUTS
  // ============================================================

  /** Título del error. */
  protected readonly title: string = this.state['title'] ?? 'Ha ocurrido un error';

  /** Descripción del error. */
  protected readonly message: string =
    this.state['message'] ?? 'Se ha producido un error inesperado.';

  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Catálogo de iconos sólidos. */
  protected readonly ICON_SOLID: IconSolid = ICON_SOLID;
}
