
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { IconSolid } from '@shared/types/icon-font-awesome.type';

/**
 * Página mostrada cuando el usuario intenta acceder
 * a un recurso para el que no dispone de permisos.
 *
 * @since 1.0.0
 */
@Component({
  selector: 'app-access-denied',
  imports: [RouterLink],
  templateUrl: './access-denied.page.html',
  styleUrl: './access-denied.page.css'
})
export default class AccessDeniedPage {

  // ============================================================
  // CONSTANTS
  // ============================================================

  /** Catálogo de iconos sólidos. */
  protected readonly ICON_SOLID : IconSolid = ICON_SOLID;

}
